# Tarefas de Implementação — Sorteador de Amigo Secreto

**Documentos relacionados:** `spec.md`, `plan.md`
**Status:** Histórico de implementação da v1
**Versão:** 1.1

Os itens preservam o histórico do backlog e suas marcações anteriores. A conclusão e a distribuição de links já têm implementação no código. Consulte [prontidão](release-readiness.md) para o estado atual e a validação pendente.

As tarefas estão organizadas em fases. Cada item deve ser concluído e validado antes de avançar para dependências relevantes. Não implementar funcionalidades fora do escopo sem atualizar primeiro a especificação.

## Fase 1 — Inicialização do projeto

- [x] T001 Criar repositório GitHub para o projeto.
- [x] T002 Criar aplicação Next.js com App Router e TypeScript.
- [x] T003 Configurar Tailwind CSS.
- [x] T004 Configurar lint, formatação e scripts de desenvolvimento.
- [x] T005 Criar `.env.example` sem credenciais reais.
- [x] T006 Criar README inicial com objetivo, stack e instruções locais.
- [x] T007 Criar projeto Supabase para desenvolvimento.
- [x] T008 Configurar clientes Supabase para uso no servidor e no navegador, sem expor credenciais privilegiadas.

**Critério de conclusão:** aplicação inicia localmente, configuração está documentada e nenhum segredo está versionado.

## Fase 2 — Banco de dados e autenticação

- [x] T009 Criar migration para `draws`.
- [x] T010 Criar migration para `participants`.
- [x] T011 Criar migration para `draw_restrictions`.
- [x] T012 Adicionar constraints, índices e chaves estrangeiras necessárias.
- [x] T013 Ativar RLS nas tabelas.
- [x] T014 Criar políticas para que usuários acessem somente seus próprios sorteios e dados relacionados.
- [ ] T015 Configurar Supabase Auth.
- [x] T016 Implementar cadastro.
- [x] T017 Implementar login.
- [x] T018 Implementar logout.
- [ ] T019 Implementar proteção de páginas e operações autenticadas.
- [ ] T020 Testar isolamento entre dois usuários.

**Critério de conclusão:** autenticação funciona e um usuário não consegue consultar ou modificar dados de outro usuário.

## Fase 3 — Homepage e painel

- [x] T021 Criar homepage pública responsiva.
- [x] T022 Adicionar chamadas para cadastro, login e criação de sorteio.
- [x] T023 Criar layout da área autenticada.
- [x] T024 Criar painel com lista dos sorteios do usuário.
- [x] T025 Exibir estado do sorteio: em preparação ou concluído.
- [x] T026 Criar estado vazio quando o usuário ainda não possuir sorteios.

**Critério de conclusão:** visitante entende o propósito do sistema e usuário autenticado acessa seu painel.

## Fase 4 — Gerenciamento de sorteios e participantes

- [x] T027 Implementar criação de sorteio.
- [x] T028 Implementar validação do nome do sorteio.
- [x] T029 Implementar inclusão de participantes.
- [x] T030 Implementar edição de participantes.
- [x] T031 Implementar remoção de participantes.
- [x] T032 Permitir nomes repetidos, identificando participantes por UUID.
- [x] T033 Validar nome de participante não vazio.
- [x] T034 Validar limite máximo de 32 participantes.
- [x] T035 Bloquear alterações quando o sorteio estiver concluído.
- [ ] T036 Criar testes dos casos de uso de gerenciamento.

**Critério de conclusão:** o organizador administra participantes de seus próprios sorteios em preparação.

## Fase 5 — Restrições

- [x] T037 Implementar cadastro de restrição do tipo `forbidden`.
- [x] T038 Implementar cadastro de restrição do tipo `fixed`.
- [ ] T039 Completar a edição de restrições. A remoção e a inclusão estão disponíveis.
- [ ] T040 Impedir que um participante seja relacionado a si próprio.
- [ ] T041 Validar que os participantes relacionados pertencem ao mesmo sorteio.
- [ ] T042 Detectar conflitos diretos entre atribuições fixas.
- [ ] T043 Criar testes para regras válidas e inválidas.

**Critério de conclusão:** restrições podem ser configuradas e inconsistências básicas são rejeitadas com mensagens claras.

## Fase 6 — Algoritmo de sorteio

- [x] T044 Implementar função pura que recebe participantes e restrições.
- [x] T045 Construir lista de destinos permitidos por participante.
- [x] T046 Implementar busca com backtracking e heurística de menor número de opções.
- [x] T047 Garantir que ninguém tire a si próprio.
- [x] T048 Garantir que cada participante tenha exatamente um destinatário.
- [x] T049 Garantir que cada participante seja destinatário exatamente uma vez.
- [x] T050 Respeitar proibições e atribuições fixas.
- [x] T051 Tratar cenários sem solução.
- [x] T052 Adicionar poda e proteção contra busca excessivamente longa.
- [x] T053 Criar testes unitários abrangentes para o algoritmo.

**Critério de conclusão:** algoritmo retorna uma atribuição completa válida ou informa que não encontrou solução; nunca retorna resultado parcial.

## Fase 7 — IDs individuais e consulta de resultado

- [ ] T054 Implementar geração de ID aleatório e exclusivo para cada participante, utilizando gerador criptograficamente seguro.
- [ ] T055 Implementar cálculo SHA-256 do ID.
- [ ] T056 Implementar operação de servidor para consultar resultado utilizando o hash do ID.
- [ ] T057 Garantir que a consulta retorne somente o nome da pessoa sorteada.
- [ ] T058 Criar rota/página `/s/[id]`.
- [ ] T059 Implementar mensagem genérica para ID inválido.
- [ ] T060 Configurar página para não indexação.
- [ ] T061 Evitar registrar IDs em logs.
- [ ] T062 Criar testes para ID válido, inválido e isolamento entre participantes.

**Critério de conclusão:** cada ID aleatório permite consultar somente um resultado e o banco não armazena o ID original.

## Fase 8 — Conclusão atômica do sorteio

- [ ] T063 Implementar função transacional no PostgreSQL para persistir resultados e hashes.
- [ ] T064 Validar no banco que o sorteio pertence ao usuário e está em preparação.
- [ ] T065 Validar invariantes da atribuição dentro da operação transacional.
- [ ] T066 Persistir todas as atribuições e hashes na mesma transação.
- [ ] T067 Atualizar o estado do sorteio para concluído na mesma transação.
- [ ] T068 Implementar caso de uso de execução no servidor.
- [ ] T069 Garantir rollback completo em caso de falha.
- [ ] T070 Impedir execução duplicada ou alteração posterior.
- [ ] T071 Criar testes de integração para sucesso, falha e concorrência.

**Critério de conclusão:** o sorteio é concluído integralmente ou permanece em preparação sem resultados parciais.

## Fase 9 — Distribuição dos links

- [ ] T072 Criar tela com participantes e links individuais após a conclusão.
- [ ] T073 Implementar ação para copiar link individual.
- [ ] T074 Implementar ação para copiar todos os links em formato organizado.
- [ ] T075 Exibir orientação para entregar cada link somente ao participante correspondente.
- [ ] T076 Garantir que a tela não mostre quem cada participante tirou.
- [ ] T077 Testar distribuição e consulta dos links.

**Critério de conclusão:** organizador copia e distribui os links sem ter acesso aos resultados.

## Fase 10 — Revisão e publicação

- [ ] T078 Revisar políticas RLS e permissões de funções SQL.
- [ ] T079 Revisar variáveis de ambiente e garantir ausência de segredos no cliente.
- [ ] T080 Executar testes unitários, integração e fluxos principais.
- [ ] T081 Testar layout em desktop e dispositivos móveis.
- [ ] T082 Configurar projeto Vercel.
- [ ] T083 Configurar variáveis de ambiente de produção.
- [ ] T084 Configurar URLs de autenticação do Supabase.
- [ ] T085 Aplicar migrations no banco de produção.
- [ ] T086 Realizar teste ponta a ponta em produção.
- [ ] T087 Atualizar README com instalação, configuração e deploy.

**Critério de conclusão:** aplicação publicada e fluxos críticos validados em produção.

## Definition of Done

Uma tarefa só deve ser marcada como concluída quando:
- [ ] A implementação atende ao requisito relacionado.
- [ ] Validações relevantes foram implementadas.
- [ ] Testes pertinentes foram executados e passaram.
- [ ] Não há erros de lint ou TypeScript introduzidos pela tarefa.
- [ ] Não há credenciais ou dados secretos versionados.
- [ ] A documentação foi atualizada quando necessário.
- [ ] As alterações foram revisadas antes do commit.

## Regras de execução do backlog

1. Trabalhar em tarefas pequenas e verificáveis.
2. Não iniciar fases dependentes antes de cumprir seus critérios de conclusão.
3. Se uma tarefa revelar requisito ausente ou conflito, atualizar `spec.md` e/ou `plan.md` antes de implementar uma solução improvisada.
4. Não adicionar funcionalidades que não estejam especificadas.
5. Fazer commits pequenos, com mensagens que descrevam a mudança.

## Recuperação de senha

- [ ] T088 Disponibilizar solicitação de recuperação por e-mail e conclusão da troca de senha.
- [ ] T089 Validar recuperação no ambiente publicado.
