# Amigo Secreto

Aplicação web para organizar sorteios de amigo secreto em grupo. O projeto usa Next.js com App Router, TypeScript, Tailwind CSS e Supabase.

## Desenvolvimento local

Instale uma versão do Node.js compatível com o Next.js definido no projeto e o npm. Na raiz do repositório, execute

```bash
npm ci
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). A página inicial fica em `src/app/(public)/page.tsx`.

Para utilizar os recursos do Supabase, copie `.env.example` para `.env.local` e preencha os valores públicos do projeto. Na Vercel, configure as mesmas variáveis em Environment Variables e faça um novo deploy.

## Comandos

```bash
npm run dev
npm run check
npm run format
npm run lint
npm run typecheck
npm test
npm run build
npm run start
```

O comando `check` verifica formatação, lint, TypeScript e testes. O comando `format` aplica a formatação do Prettier aos arquivos de código e configuração.

O comando `start` utiliza a compilação de produção gerada por `build`.

## Organização

- `src/app` contém as páginas e layouts.
- `src/features` agrupa funcionalidades da aplicação.
- `src/lib` contém integrações compartilhadas.
- `supabase/migrations` contém as migrações do banco.
- `specs` reúne a especificação, o plano e o backlog.

Consulte [a especificação](specs/spec.md), [o plano](specs/plan.md) e [as tarefas](specs/tasks.md) para acompanhar o desenvolvimento.

## Algoritmo de sorteio

A função em `src/features/lottery/assign.ts` recebe identificadores e restrições e busca uma atribuição completa. A ordem dos participantes determina o desempate da busca. A função `drawRandomLottery` sorteia permutações dos destinos livres e aceita apenas as válidas. Com valores aleatórios independentes e uniformes, cada distribuição válida tem a mesma probabilidade. A conclusão simulada usa essa função. O limite padrão é de 10 mil tentativas de permutação, além do limite da busca de viabilidade. O retorno distingue entrada inválida, ausência de solução e limite de busca.

## Prévia do painel

Com o servidor local ativo, abra [a prévia do painel](http://localhost:3000/preview/painel). A página usa dados de exemplo e permite visualizar também o estado vazio. A integração com dados reais permanece pendente.

A [prévia de preparação](http://localhost:3000/preview/sorteio) permite editar o nome e os participantes localmente. Os dados são reiniciados ao recarregar a página.

## Espaço local de demonstração

Abra [o espaço local](http://localhost:3000/preview/espaco-local) para criar e editar vários sorteios no mesmo navegador. Os rascunhos são salvos no armazenamento local do navegador e podem ser reabertos após recarregar. Cada sorteio tem um endereço de edição que funciona no navegador onde foi criado. A conclusão e os links continuam demonstrativos. Os dados não são sincronizados entre dispositivos e podem ser perdidos ao limpar os dados do navegador.

O painel em `/dashboard` permite criar e editar rascunhos no Supabase após login. A conclusão real, a distribuição de links individuais e a recuperação de senha permanecem pendentes. Valide as migrations no projeto Supabase antes de usar o painel publicado.

## Preparação para produção

Consulte [a lista de prontidão](specs/release-readiness.md) para ver as entregas pendentes, as evidências disponíveis e as informações necessárias para publicação.
