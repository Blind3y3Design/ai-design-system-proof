# pnpm monorepo with a separate tokens package

The repo is a pnpm workspace with three members, scoped `@ds/*`: `packages/tokens` (`@ds/tokens`), `packages/components` (`@ds/components`), and `apps/storybook`. Tokens live in their own package so the token pipeline can feed non-React consumers — most importantly a Figma plugin in Phase 2 — without dragging in the React surface. Chosen over a single package because the contract and token layers are intended to be consumed independently.

Status: accepted

## Considered options

- **Single package** — rejected: couples the token pipeline to the React component library.

## Consequences

- Cross-package token consumption flows through `@ds/tokens`; components must declare it as a dependency rather than inlining token values.
