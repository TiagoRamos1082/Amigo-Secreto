# Plano Técnico — Sorteador de Amigo Secreto

**Documento relacionado:** `spec.md`
**Status:** Referência técnica da v1
**Versão:** 1.0

## 1. Stack proposta

- **Framework:** Next.js com App Router.
- **Linguagem:** TypeScript.
- **Interface:** Tailwind CSS.
- **Autenticação:** Supabase Auth.
- **Banco:** Supabase PostgreSQL.
- **Hospedagem:** Vercel.
- **Testes:** Vitest para testes unitários e de integração; Playwright para fluxos essenciais de interface, se necessário.

As versões das dependências devem ser escolhidas no início da implementação e registradas no lockfile.

## 2. Arquitetura de alto nível

A aplicação será organizada em três camadas lógicas:

1. **Interface:** páginas e componentes React. Não contém regras de segurança nem acesso privilegiado ao banco.
2. **Aplicação/serviços:** casos de uso executados no servidor, validação de entrada, autorização e coordenação das operações.
3. **Persistência:** acesso ao Supabase/PostgreSQL, com RLS e operações transacionais quando necessário.

Fluxo geral:

```text
Navegador
   |
   v
Next.js (páginas e componentes)
   |
   v
Casos de uso no servidor
   |
   +------ Supabase Auth
   |
   +------ PostgreSQL / Supabase
                 |
                 +-- RLS
                 +-- Constraints
                 +-- Função transacional para concluir sorteio
```

## 3. Organização inicial sugerida

```text
src/
  app/
    (public)/
      page.tsx
      login/
      cadastro/
    (dashboard)/
      dashboard/
      sorteios/
    s/
      [token]/
    api/
      results/
  components/
  features/
    auth/
    draws/
    participants/
    restrictions/
    lottery/
    results/
  lib/
    supabase/
    security/
    validations/
  types/

supabase/
  migrations/
  seed.sql

tests/
  unit/
  integration/
  e2e/

specs/
  spec.md
  plan.md
  tasks.md
```

A estrutura poderá ser ajustada quando os primeiros componentes e casos de uso forem implementados. Evitar criar abstrações sem necessidade.

## 4. Modelo de dados proposto

### 4.1 `profiles`
Dados complementares do usuário, vinculados ao `auth.users` do Supabase.

| Coluna | Tipo sugerido | Observação |
|---|---|---|
| `id` | uuid | PK e FK para `auth.users.id` |
| `created_at` | timestamptz | Data de criação |

A tabela pode ser dispensada na primeira versão se não houver dados adicionais de perfil.

### 4.2 `draws`

| Coluna | Tipo sugerido | Observação |
|---|---|---|
| `id` | uuid | PK |
| `owner_id` | uuid | FK para usuário autenticado |
| `name` | text | Nome do sorteio |
| `status` | text/enum | `draft` ou `completed` |
| `created_at` | timestamptz | Data de criação |
| `completed_at` | timestamptz, nullable | Data de conclusão |

### 4.3 `participants`

| Coluna | Tipo sugerido | Observação |
|---|---|---|
| `id` | uuid | PK |
| `draw_id` | uuid | FK para `draws` |
| `name` | text | Nome exibido |
| `assigned_participant_id` | uuid, nullable | Pessoa que este participante tirou |
| `access_token_hash` | text, nullable | Hash SHA-256 do token individual |
| `created_at` | timestamptz | Data de criação |

Restrições recomendadas:
- FK composta ou validação equivalente para garantir que `assigned_participant_id` pertença ao mesmo sorteio.
- `assigned_participant_id` deve ser único por sorteio, garantindo que ninguém seja atribuído a duas pessoas.
- Impedir autorreferência.
- `access_token_hash` deve ser único.
- A aplicação deve validar que o participante destinatário é do mesmo sorteio.

### 4.4 `draw_restrictions`

| Coluna | Tipo sugerido | Observação |
|---|---|---|
| `id` | uuid | PK |
| `draw_id` | uuid | FK para `draws` |
| `participant_id` | uuid | Participante que está sujeito à regra |
| `target_participant_id` | uuid | Participante relacionado à regra |
| `type` | text/enum | `forbidden` ou `fixed` |

Restrições recomendadas:
- Participantes envolvidos devem pertencer ao mesmo sorteio.
- `participant_id` não pode ser igual a `target_participant_id`.
- Impedir regras duplicadas.
- A combinação de restrições deve ser validada antes da execução.

## 5. Regras de segurança e autorização

### 5.1 Supabase Auth
Usar Supabase Auth para cadastro, login, logout e sessão. Validar a sessão no servidor nas páginas e operações privadas.

### 5.2 RLS
Ativar RLS em todas as tabelas expostas pela API do Supabase.

Políticas esperadas:
- Um usuário só pode consultar e alterar sorteios cujo `owner_id` corresponda ao seu `auth.uid()`.
- Participantes e restrições só podem ser administrados pelo proprietário do sorteio enquanto ele estiver em `draft`.
- Após `completed`, bloquear alterações.
- A consulta pública do resultado não deve conceder acesso geral à tabela `participants`.

### 5.3 Consulta pública do resultado
A página `/s/[token]` deve enviar o token para uma operação no servidor. Essa operação:
1. Valida o formato e o tamanho do token.
2. Calcula SHA-256 do token.
3. Localiza o participante pelo hash.
4. Obtém somente o nome do participante atribuído.
5. Retorna um DTO mínimo, sem IDs internos, lista de participantes ou outros resultados.

A consulta deve usar uma função SQL controlada ou uma operação de servidor com privilégios mínimos. Não expor `service_role` ao navegador. Se uma função `SECURITY DEFINER` for usada, definir `search_path` explicitamente, restringir permissões de execução e retornar apenas o dado necessário.

### 5.4 Tokens
- Gerar com `crypto.randomBytes(32)` no servidor.
- Codificar em base64url.
- Armazenar somente SHA-256 do token.
- Nunca registrar o token em logs.
- Não usar UUID sequencial ou ID do participante como segredo.
- Configurar a página de resultado para não indexação por mecanismos de busca e evitar vazamento do token por referenciadores externos.

## 6. Algoritmo de sorteio

Usar backtracking com escolha da próxima pessoa com menor número de destinos válidos (heurística MRV), em vez de tentar permutações sem critério.

### Entrada
- IDs dos participantes.
- Lista de proibições.
- Lista de atribuições fixas.

### Preparação
1. Construir os destinos permitidos de cada participante.
2. Aplicar a regra de não sortear a si próprio.
3. Aplicar proibições.
4. Restringir participantes com atribuição fixa ao destino definido.
5. Validar que não existem conflitos óbvios, como dois participantes obrigados a tirar a mesma pessoa.

### Busca
1. Selecionar um participante ainda sem destino, priorizando quem possui menos destinos disponíveis.
2. Tentar um destino ainda não utilizado.
3. Verificar se a escolha preserva as regras.
4. Avançar recursivamente.
5. Se não houver destino possível, desfazer a escolha e tentar outra.
6. Se todas as opções falharem, informar que não existe solução.

### Resultado
A função deve ser pura: recebe participantes e regras e retorna uma atribuição completa ou um resultado sem solução. Não deve acessar o banco nem gerar tokens.

### Observação de desempenho
O limite de 32 participantes torna a abordagem adequada para a primeira versão, mas backtracking pode ter crescimento exponencial em cenários difíceis. Implementar poda de busca e testes com casos adversos. Se necessário, adicionar limite de tempo/iterações e uma mensagem de tentativa sem sucesso; não afirmar que não existe solução quando apenas o limite de busca foi atingido.

## 7. Persistência atômica do sorteio

A conclusão do sorteio deve ser realizada em uma única transação no PostgreSQL, preferencialmente por função RPC dedicada:
1. Confirmar que o sorteio pertence ao organizador autenticado e está em `draft`.
2. Confirmar a quantidade e integridade dos participantes.
3. Persistir as atribuições calculadas.
4. Persistir os hashes dos tokens individuais.
5. Atualizar o sorteio para `completed`.
6. Confirmar a transação.

Se qualquer etapa falhar, a transação deve sofrer rollback. A autorização do proprietário deve ser validada no banco, não apenas na interface.

O algoritmo pode calcular a solução no servidor Next.js; a operação transacional recebe a atribuição completa e os hashes, valida as invariantes e grava tudo de uma vez.

## 8. Rotas e páginas propostas

| Rota | Acesso | Responsabilidade |
|---|---|---|
| `/` | Público | Homepage |
| `/cadastro` | Público | Cadastro |
| `/login` | Público | Login |
| `/dashboard` | Autenticado | Lista de sorteios |
| `/sorteios/novo` | Autenticado | Criar sorteio |
| `/sorteios/[id]` | Proprietário | Gerenciar sorteio |
| `/sorteios/[id]/links` | Proprietário | Copiar links após conclusão |
| `/s/[token]` | Token válido | Consultar resultado |

As rotas são uma proposta inicial e podem ser consolidadas durante a implementação.

## 9. Estratégia de testes

### Testes unitários do algoritmo
- Dois participantes sem restrições.
- Vários participantes sem restrições.
- Proibição simples.
- Proibições recíprocas.
- Atribuição fixa válida.
- Atribuições fixas conflitantes.
- Participante com nenhuma opção válida.
- Participantes repetindo nomes, mas com IDs diferentes.
- Garantia de que ninguém tira a si próprio.
- Garantia de que cada destinatário aparece uma única vez.

### Testes de segurança e integração
- Usuário A não acessa sorteios do usuário B.
- Usuário não autenticado não cria sorteios.
- Participante não acessa o resultado de outro token.
- Token inválido não revela informações.
- Banco contém hash, não token original.
- Sorteio concluído deve ser reaberto antes de alterações. A reabertura descarta a distribuição e os links anteriores em uma transação.
- Falha na persistência não deixa sorteio parcialmente concluído.

### Testes de fluxo
- Cadastro/login.
- Criação e edição de sorteio em preparação.
- Execução válida.
- Distribuição dos links.
- Consulta de resultado por link.

## 10. Implantação

### Desenvolvimento local
- Criar projeto Supabase.
- Configurar variáveis em `.env.local`.
- Aplicar migrations.
- Executar aplicação e testes localmente.

### Produção
- Publicar repositório no GitHub.
- Importar repositório na Vercel.
- Configurar variáveis de ambiente de produção.
- Configurar URL de retorno do Supabase Auth.
- Aplicar migrations no projeto Supabase de produção.
- Validar RLS, autenticação e fluxo de link antes de divulgar o endereço.

Variáveis esperadas:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ou publishable key, conforme a configuração atual do Supabase)
- `SUPABASE_SERVICE_ROLE_KEY` somente se realmente necessária no servidor; nunca prefixar com `NEXT_PUBLIC_`.

## 11. Decisões a confirmar durante a implementação

- Nome e identidade visual do produto.
- Se o cadastro será somente por e-mail/senha ou também terá login social.
- Política de exclusão de sorteios concluídos.
- Se links poderão ser regenerados (regenerar deve invalidar os anteriores).
- Se será necessário registrar auditoria das alterações feitas antes do sorteio.

## 12. Estado da implementação

O painel em `/dashboard` e a edição em `/sorteios/[id]` utilizam dados do Supabase. O fluxo inclui verificação das regras, conclusão, distribuição de links e consulta individual. A recuperação de senha permanece pendente.

As seções anteriores registram o planejamento inicial. A organização efetiva está descrita no [README](../README.md). A validação no ambiente publicado está registrada em [prontidão](release-readiness.md).
