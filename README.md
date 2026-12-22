# Amigo Secreto

Aplicação web para organizar sorteios de amigo secreto. O organizador cria um sorteio, cadastra participantes, define restrições opcionais e distribui os links individuais após a conclusão.

## Funcionalidades

- Cadastro, login e saída com Supabase Auth.
- Homepage com identificação da conta conectada e menu para alterar o nome ou acessar os sorteios.
- Painel com sorteios em preparação e concluídos.
- Exclusão de sorteios em preparação ou concluídos com botão de pressionamento prolongado e confirmação.
- Edição de participantes e regras de proibição ou atribuição fixa.
- Verificação das regras e execução do sorteio.
- Reabertura de sorteios concluídos para revisar e sortear novamente no mesmo evento.
- Cópia de links individuais ou de todos os links para distribuição manual.
- Página individual de resultado e interface responsiva.

Os sorteios aceitam de 2 a 32 participantes. Nomes repetidos são permitidos. Após a conclusão, use **Voltar à validação** para reabrir o mesmo sorteio. Os participantes e as regras são preservados, e os links anteriores deixam de funcionar. Ao concluir novamente, novos links são gerados.

## Requisitos

- Node.js compatível com a versão instalada do Next.js 16.
- npm.
- Projeto Supabase para usar o painel com dados persistentes.

## Executar localmente

Na raiz do projeto, execute

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Preencha `.env.local` com os valores do seu projeto Supabase e a URL local. As variáveis esperadas são `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` e `DRAW_TOKEN_ENCRYPTION_KEY`. Para desenvolvimento, a URL do site é `http://localhost:3000`.

Aplique as migrações de `supabase/migrations` em ordem no projeto Supabase escolhido antes de utilizar o painel. Configure também as URLs de autenticação no projeto. Abra [http://localhost:3000](http://localhost:3000).

## Navegação

| Caminho | Uso |
| --- | --- |
| `/` | Página inicial |
| `/cadastro` e `/login` | Acesso do organizador |
| `/perfil` | Alteração do nome do organizador |
| `/dashboard` | Lista e criação de sorteios |
| `/sorteios/[id]` | Preparação e distribuição |
| `/s/[token]` | Resultado individual |
| `/preview/espaco-local` | Demonstração com dados no navegador |
| `/preview/painel` e `/preview/sorteio` | Prévia de interface |

O espaço local é demonstrativo. Seus dados ficam no navegador e os links são simulados.

## Comandos

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run check` | Formatação, lint, TypeScript e testes unitários |
| `npm test` | Testes unitários |
| `npm run format` | Formatação dos arquivos de código |
| `npm run build` | Compilação de produção |
| `npm run start` | Executar a compilação de produção |

## Estrutura

- `src/app` — páginas e layouts do App Router.
- `src/features/auth` — fluxos de conta.
- `src/features/draws` — interface, operações e regras de sorteios.
- `src/features/lottery` — algoritmo de distribuição.
- `src/lib/supabase` — integração com Supabase.
- `supabase/migrations` — migrações do banco.
- `tests/unit` — testes unitários.
- `specs` — requisitos, plano e acompanhamento da versão.

## Publicação

O projeto pode ser hospedado na Vercel com um projeto Supabase. Configure as variáveis do ambiente, aplique as migrações e ajuste as URLs de autenticação para o domínio publicado. Execute `npm run check` e `npm run build` antes de publicar. Valide cadastro, login, criação, conclusão e consulta dos links no ambiente de destino.

A recuperação de senha ainda não está disponível na interface. O funcionamento ponta a ponta no ambiente de produção precisa ser confirmado.

Consulte a [prontidão para publicação](specs/release-readiness.md), a [especificação](specs/spec.md), o [plano](specs/plan.md) e as [tarefas](specs/tasks.md).
