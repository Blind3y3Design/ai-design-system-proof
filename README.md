# ai-design-system-proof

A proof-of-concept **AI-native design system** for React.

The thesis: a design system's source of truth is *neither* the design file *nor* the code — it is a machine-readable **component contract** that sits between them and generates both. This repo proves that stack end to end: DTCG tokens, Every Layout primitives, BEM-authored CSS, contract-bound components, and a Storybook showcase.

## Non-negotiables

- React component library (React 19 + TypeScript + Vite)
- **No Tailwind**, ever
- Design tokens authored in the **DTCG format**, emitted as **CSS custom properties** (via Style Dictionary)
- **BEM** as the CSS authoring discipline, written inside CSS Modules
- Layout primitives based on **Every Layout** (Stack, Box)
- Every component bound to a machine-readable **component contract** (the [`@ds-contracts`](https://github.com/southleft/ds-contracts-poc) candidate spec)
- Single light theme now; token layers structured so dark mode can slot in later

## Architecture

A pnpm monorepo, scoped `@ds/*`:

```
ai-design-system-proof/
├── packages/
│   ├── tokens/          @ds/tokens       DTCG JSON -> Style Dictionary -> CSS custom properties
│   └── components/      @ds/components   Stack, Box, Button, Badge, Image, Card, typography
└── apps/
    └── storybook/       the showcase, consuming both packages
```

## Current status

Work is planned and tracked on the **wayfinder map**: [Map: AI-native design system POC (Phase 1)](https://github.com/Blind3y3Design/ai-design-system-proof/issues/1).

**Decided:**

- Stack exposes orientation via a `direction` prop (`column`/`row`) mapped to a BEM modifier
- DSDS is adopted as a *generated, one-way* documentation export (deferred until the spec's 1.0)

**Pending (open tickets on the map):**

- Token taxonomy and pipeline (#3) — the natural next decision
- Reusable typography model (#5)
- Contract-first vs code-first adoption of `@ds-contracts` (#6)

The repo is not yet scaffolded — the open decisions shape the build, so scaffolding waits on them.

## Phase 2

Figma integration: tokens -> Figma variables and contracts -> Figma component sets (via the Sync Runner plugin), to demonstrate the full code <-> canvas loop. The contract and token layers are kept Figma-compatible so Phase 2 can land without rework.

## Docs

- `CONTEXT.md` — the domain glossary (definitions of the terms this project owns)
- `docs/agents/` — agent-facing conventions: [issue tracker](docs/agents/issue-tracker.md), [triage labels](docs/agents/triage-labels.md), [domain docs](docs/agents/domain.md)
