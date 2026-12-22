# Prontidão para publicação

## Estado da versão v1

O código contém o fluxo de criação, preparação, conclusão e distribuição de links. A recuperação de senha permanece pendente. A disponibilidade no ambiente publicado precisa ser confirmada com o projeto Supabase de destino.

| Área | Estado |
| --- | --- |
| Contas | Cadastro, login e saída implementados |
| Painel | Criação, listagem e exclusão de sorteios em preparação ou concluídos implementadas na aplicação |
| Preparação | Participantes e restrições editáveis em rascunhos |
| Conclusão | Fluxo implementado |
| Reabertura | Implementada na aplicação e na migração 006; validação no Supabase pendente |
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

Na validação local da exclusão, lint, TypeScript e testes unitários passaram. A verificação completa de formatação encontrou quatro arquivos de autenticação fora do padrão. O build com Turbopack foi impedido pela restrição do ambiente ao abrir uma porta. A tentativa com Webpack também falhou ao ler a configuração do TypeScript. A compilação de produção e a exclusão no Supabase precisam ser validadas em ambiente configurado.

O painel agora oferece exclusão também para sorteios concluídos. A exclusão no banco ainda precisa ser validada no ambiente de destino. Alterações em migrações já aplicadas não são executadas novamente automaticamente.

Na alteração de reabertura, lint, TypeScript e testes unitários passaram. A formatação geral continua apontando os quatro arquivos de autenticação. O build com Turbopack foi impedido pela restrição de abertura de porta e a tentativa com Webpack falhou ao interpretar a configuração TypeScript. A reabertura e a invalidação dos links anteriores ainda precisam ser verificadas no Supabase após aplicar a migração 006.

## Publicação

1. Escolha o projeto Vercel e o projeto Supabase de destino.
2. Configure as variáveis descritas no README e as URLs de autenticação.
3. Aplique as migrações de `supabase/migrations` em ordem.
4. Publique a aplicação e valide cadastro, login, criação, edição, conclusão e consulta de links no endereço final.
5. Confira a navegação em telas móveis e desktop e registre o resultado da validação.

O repositório de origem é [Amigo-Secreto](https://github.com/TiagoRamos1082/Amigo-Secreto). A publicação de uma revisão anterior não confirma a disponibilidade da revisão local.
