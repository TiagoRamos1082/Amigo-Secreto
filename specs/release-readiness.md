# Prontidão para produção

**Estado atual** — a aplicação tem uma demonstração local navegável. A compilação e as verificações automatizadas passam. O fluxo completo de produção ainda não foi validado.

## Entregas pendentes

| Área | Estado | Critério de aceite |
| --- | --- | --- |
| Contas | Pendente | Cadastro, entrada e saída funcionam no ambiente de produção. |
| Dados | Pendente | Sorteios, participantes e regras permanecem disponíveis entre sessões e dispositivos. |
| Painel | Parcial | A lista mostra os sorteios reais do organizador e seus estados. A versão atual usa dados locais ou exemplos. |
| Conclusão | Parcial | Uma conclusão válida fica registrada integralmente. Falhas mantêm o sorteio em preparação. |
| Resultados | Parcial | Cada participante recebe seu link real e vê apenas seu resultado. Os links atuais são demonstrativos. |
| Validação | Pendente | Os fluxos completos passam em um ambiente de produção e em telas móveis e desktop. |
| Publicação | Pendente | O projeto está publicado e o endereço final foi validado. |

## Informações para a publicação

- Repositório GitHub confirmado — [TiagoRamos1082/Amigo-Secreto](https://github.com/TiagoRamos1082/Amigo-Secreto). O remoto local foi registrado como `origin`. O código ainda não foi enviado.
- Projeto de hospedagem na Vercel a utilizar, ou indicação de que será um projeto novo.
- Projeto Supabase destinado à produção.
- Domínio próprio, se desejado.

Não envie senhas, chaves ou outros dados de acesso nesta conversa.

## Evidências disponíveis

- `npm run check` valida formatação, lint, TypeScript e testes unitários.
- `npm run build` gera a compilação de produção.
- A prévia local foi testada no navegador com criação, recuperação após recarga e conclusão simulada.
- O espaço local usa o armazenamento do navegador. Seus dados não são sincronizados entre dispositivos.

A publicação deve ser considerada concluída após a validação do fluxo real descrito na tabela.
