# Prontidão para publicação

## Estado da versão v1

O código contém o fluxo de criação, preparação, conclusão e distribuição de links. A recuperação de senha permanece pendente. A disponibilidade no ambiente publicado precisa ser confirmada com o projeto Supabase de destino.

| Área | Estado |
| --- | --- |
| Contas | Cadastro, login e saída implementados |
| Painel | Criação e listagem de sorteios implementadas |
| Preparação | Participantes e restrições editáveis em rascunhos |
| Conclusão | Fluxo implementado |
| Resultados | Links individuais e cópia no painel implementados |
| Recuperação de senha | Pendente |
| Validação em produção | Pendente de confirmação |

## Verificação local

```bash
npm ci
npm run check
npm run build
```

O comando `check` inclui formatação, lint, TypeScript e testes unitários. A prévia em `/preview/espaco-local` usa dados do navegador e serve para demonstração.

## Publicação

1. Escolha o projeto Vercel e o projeto Supabase de destino.
2. Configure as variáveis descritas no README e as URLs de autenticação.
3. Aplique as migrações de `supabase/migrations` em ordem.
4. Publique a aplicação e valide cadastro, login, criação, edição, conclusão e consulta de links no endereço final.
5. Confira a navegação em telas móveis e desktop e registre o resultado da validação.

O repositório de origem é [Amigo-Secreto](https://github.com/TiagoRamos1082/Amigo-Secreto). A publicação de uma revisão anterior não confirma a disponibilidade da revisão local.
