# Amigo Secreto

Aplicação web para organizar sorteios de amigo secreto em grupo. O projeto usa Next.js com App Router, TypeScript, Tailwind CSS e Supabase.

## Desenvolvimento local

Instale uma versão do Node.js compatível com o Next.js definido no projeto e o npm. Na raiz do repositório, execute

```bash
npm ci
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). A página inicial fica em `src/app/(public)/page.tsx`.

Para utilizar os recursos que dependem do Supabase, o ambiente local precisa estar configurado conforme o projeto de desenvolvimento. Os nomes das variáveis utilizadas estão documentados em `specs/plan.md`.

## Comandos

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm run start
```

O comando `start` utiliza a compilação de produção gerada por `build`.

## Organização

- `src/app` contém as páginas e layouts.
- `src/features` agrupa funcionalidades da aplicação.
- `src/lib` contém integrações compartilhadas.
- `supabase/migrations` contém as migrações do banco.
- `specs` reúne a especificação, o plano e o backlog.

Consulte [a especificação](specs/spec.md), [o plano](specs/plan.md) e [as tarefas](specs/tasks.md) para acompanhar o desenvolvimento.

## Algoritmo de sorteio

A função em `src/features/lottery/assign.ts` recebe identificadores e restrições e busca uma atribuição completa. A ordem dos participantes determina o desempate da busca. A função `drawRandomLottery` embaralha a ordem da busca e é usada na conclusão simulada. A busca retorna a primeira solução válida, portanto as distribuições possíveis podem ter probabilidades diferentes. O retorno distingue entrada inválida, ausência de solução e limite de busca.

## Prévia do painel

Com o servidor local ativo, abra [a prévia do painel](http://localhost:3000/preview/painel). A página usa dados de exemplo e permite visualizar também o estado vazio. A integração com dados reais permanece pendente.

A [prévia de preparação](http://localhost:3000/preview/sorteio) permite editar o nome e os participantes localmente. Os dados são reiniciados ao recarregar a página.
