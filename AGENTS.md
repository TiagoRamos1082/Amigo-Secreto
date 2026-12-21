<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Guia de trabalho

## Projeto

Aplicação de amigo secreto com Next.js App Router, TypeScript, Tailwind CSS e Supabase. Consulte o README para configuração e navegação e `specs/` para requisitos e decisões.

## Organização

- Mantenha páginas e layouts em `src/app`.
- Agrupe componentes, operações e regras de cada funcionalidade em `src/features`.
- Mantenha o algoritmo de sorteio em `src/features/lottery`.
- Registre alterações do banco em novas migrações em `supabase/migrations`.
- Use `tests/unit` para testes unitários.

## Desenvolvimento

1. Consulte a documentação da versão instalada do Next.js em `node_modules/next/dist/docs/` antes de alterar código relacionado ao framework.
2. Preserve os fluxos de preparação, conclusão e distribuição existentes.
3. Ao alterar regras de sorteio, acrescente ou ajuste testes para os casos afetados.
4. Atualize o README e os documentos em `specs/` quando o comportamento ou a configuração mudar.
5. Mantenha arquivos locais de ambiente fora do versionamento.

## Verificação

Execute `npm run check` após alterações de código. Use `npm run build` para verificar a compilação de produção. Fluxos que dependem do Supabase exigem um ambiente configurado e migrações aplicadas.

## Convenções

Use TypeScript e os padrões existentes de componentes e ações. Prefira mudanças pequenas e preserve alterações locais de outras pessoas. Registre resultados de validação e limitações reais na documentação de publicação.
