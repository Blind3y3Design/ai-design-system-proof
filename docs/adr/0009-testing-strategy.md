# POC testing strategy: thin component layer plus token integrity tests, `pnpm test` as an independent CI gate

The POC tests in two thin layers beyond the parity gate — a component layer proving behavior and a token-build layer proving the emitted `variables.css` — both run by a single root `pnpm test` script wired as its own required CI gate alongside the parity gate (ADR 0008).

Status: accepted

## The layers

- **Component layer** — Vitest + React Testing Library in a `jsdom` environment, one test file per component. Coverage is bounded by what the contract promises plus contract-adjacent behavior the differ cannot see:
  - legal props and their rendering,
  - declared states (e.g. `disabled`, interactive variants),
  - declared semantics (ARIA attributes, heading-level mapping on `Heading`),
  - anatomy slots (ProductCard locking image/title/description/price/actions),
  - rendering rules that live in the implementation rather than the contract — e.g. a Button with a required `href` renders an `<a>` element.
- **Token-build layer** — Vitest in a `node` environment. Assert the Style Dictionary output:
  - the build succeeds,
  - every token binding referenced by any component contract resolves to a token that exists in the emitted `variables.css`,
  - `var()` references are well-formed and point at defined custom properties.

## Pipeline

- One runner, two environments: Vitest with `jsdom` for components, `node` for token output.
- Per-package `test` scripts; root `pnpm test` runs both.
- CI (added with the scaffold, per ADR 0008) runs `pnpm test` as a **required gate alongside** `pnpm parity` — tests and parity are independent, equal signals: parity proves contract↔code agreement, tests prove behavior.

## Why this shape

- The differ (ADR 0008) proves contract↔code agreement but never checks that a binding like `s.color.surface.background` exists in the token set — the token-build layer closes exactly that gap.
- Storybook proves the happy path visually; the component layer proves the states and semantics the contract declares, catching contract/code drift at the source before the differ runs.
- Keeping tests a separate gate preserves the "differ is the arbiter" story rather than subsuming it.

## Considered options

- **Differ + Storybook only** — rejected: no token-resolution check and no behavioral proof of declared states/semantics.
- **Component tests without token tests** — rejected: the one gap the differ cannot close is left open.
- **Folding tests into the parity gate** — rejected: tests and parity are different signals; an independent gate keeps each legible.

## Consequences

- The scaffold adds `vitest`/`@testing-library/react`/`jsdom` dev dependencies to `packages/components` and `vitest` to `packages/tokens`.
- The token-integrity assertion lands in both the differ's finalization gates (ADR 0008) and the test suite — the differ checks it at finalization, the test suite guards it continuously.
- Spec and implementation tickets state the test layer per component; "tests exist and pass" is a done-condition for each component ticket.
