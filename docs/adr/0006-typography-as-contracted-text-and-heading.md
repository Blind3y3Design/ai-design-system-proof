# Typography as contracted Text and Heading components

Reusable typography is modeled as two contracted components — `Text` and `Heading` — bound to per-property semantic typography tokens, composed into the rest of the set through anatomy slots. Typography is not tokens-only and not utility classes.

Status: accepted

## The components

- **`Heading`** (id `ds.heading`) — `level` 1–6 maps to `h1`–`h6` via `semantics.elementByProp`; a separate `variant` (`display`/`heading`/`body`) drives the typography token bindings via mid-path substitution (`{ds.s.font.size.{variant}}`). `level` and `variant` are **orthogonal axes**: semantics come from `level`, appearance from `variant`. They default to a matching coupling (1→display, 2→heading, …) but may be decoupled, so a card heading can be an `h3` or an `h4` while looking identical. The token binding substitutes over `variant` only, never `level` — otherwise levels would necessarily render differently.
- **`Text`** (id `ds.text`) — `variant` (`body`/`caption`), `color` (`default`/`muted`/`strong` → `{ds.s.color.text.{color}}`), `as` (`p` default, `span`), children bound via `content`.

## Token bindings

Typography is bound as per-property semantic style tokens, not composites: `ds.s.font.family.sans`, `ds.s.font.size/.weight/.line.height.{display,heading,body,caption,control}` (the `control` role styles Button/Badge labels — the reference implementation's `font.control.*` shape). Contract bindings reference them with mid-path `{prop}` substitution over enum values — the pattern the `@ds-contracts` engine verifies.

## Composition

- `ProductCard` composes via anatomy slots (image→Image, title→Heading, description→Text, price→Text, actions→Button).
- `BlockStack`/`InlineStack`/`Box` are unconstrained layout containers; any component flows in as children. `Stack` is split into `blockStack` (column) and `inlineStack` (row) so an unused orientation can be deprecated independently rather than complicating one component.
- `Text`/`Heading` are leaves; they embed no other components.
- Nobody owns a heading level except the caller — `ProductCard` declares it takes a Heading but never fixes the `level`.

## Considered options

- **Typography tokens alone** — rejected: a composite emits no single CSS custom property, there is no API surface for the differ to verify, and contracts capture nothing about typography usage.
- **Typography utility classes** (`.ds-text-body-default`) — rejected: Tailwind-adjacent in a repo that banned it, and not component-scoped, so `@ds-contracts` static extraction cannot bind them into anatomy.
- **Level-driven styling** (one typography binding per level) — rejected: makes the accessibility case impossible; h3 and h4 would necessarily differ in appearance.

## Consequences

- Typography components carry contracts and are differ-verified like the rest of the set.
- The `level`/`variant` split is baked into the `ds.heading` contract; changing it later is a breaking contract rename.
- Typography style tokens relax the variant-tail rule (the style role is the terminal segment) — see ADR 0005.
