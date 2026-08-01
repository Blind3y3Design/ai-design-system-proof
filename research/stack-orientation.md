# Stack: inline vs block orientation

## The question

The POC builds a React component library whose layout primitives are inspired by Every Layout and styled with BEM-authored CSS Modules, with every component bound to a machine-readable contract (the @ds-contracts candidate spec). The question: how should the **Stack** layout primitive expose the choice between **inline (row)** and **block (column)** stacking — as a prop, as a BEM modifier only, or as a separate primitive?

The answer matters because the contract vocabulary records **props** (with legal values, defaults, and per-surface bindings) and **token bindings** and **states** — but a bare CSS class is not something a contract can record. Whatever we choose must be expressible in, verifiable against, and generatable from the contract.

## What Every Layout does

Every Layout's Stack is strictly a **block (vertical) stacking** primitive. The published implementation and intent:

- **Core rule** — spacing is injected between adjacent children via the parent, using the "lobotomized owl" selector:

  ```css
  .stack > * + * { margin-block-start: 1.5rem; }
  ```

  The page states the purpose: "The **Stack** layout primitive injects margin between elements via their common parent," and "the stack only *affects* vertical margin." (https://every-layout.dev/layouts/stack/)

- **Flexbox is optional and always `column`.** The Stack becomes a flex container only for the "splitting the stack" feature:

  ```css
  .stack { display: flex; flex-direction: column; justify-content: flex-start; }
  ```

  There is no `row` anywhere in the Stack's published CSS. (https://every-layout.dev/layouts/stack/ — "Splitting the stack")

- **The custom-element component API has no axis/direction prop.** The documented props are only `space`, `recursive`, and `splitAfter`. No inline/row variant exists. (https://every-layout.dev/layouts/stack/ — "Props API")

- **Horizontal stacking is other primitives' job.** The horizontal-axis layouts are separate primitives: **The Cluster** ("a cluster of boxes of different widths, laid out like words in a paragraph") and **The Reel** (a horizontally scrolling strip). Every Layout's philosophy is one primitive per axis — the Stack is not rotated. (https://every-layout.dev/layouts/)

- **Source availability.** The official Every Layout source is not on public GitHub: `github.com/EveryLayout` and `github.com/EveryLayout/everylayout` both return 404. The custom-element implementation ships as a downloadable `Stack.zip` from the site; a third-party unaffiliated recreation (`aprietof/every-layout`, layouts.css) reproduces the same rules with `margin-top` instead of the logical `margin-block-start`, so treat third-party copies as approximate. (https://github.com/aprietof/every-layout)

## What comparable systems do

| System | API | Notes |
|---|---|---|
| MUI (Material UI) System `Stack` | `direction` prop; default `column`; values `row`, `row-reverse`, `column-reverse`; responsive values `direction={{ xs: 'column', sm: 'row' }}` | One Stack component; "Stack is concerned with one-dimensional layouts, while Grid handles two-dimensional layouts." Spacing via `spacing` prop (margin-based by default, `gap` with `useFlexGap`). (https://mui.com/material-ui/react-stack/) |
| Chakra UI v2 `Stack` | `direction` prop (type `StackDirection`, default `column`, responsive arrays allowed), **plus** legacy `isInline` boolean ("If `true` the items will be stacked horizontally"), **plus** dedicated `HStack` / `VStack` components | Ships both a direction prop and axis-named siblings. Uses "a modified version of the CSS lobotomized owl selector" for spacing, like Every Layout. (https://v2.chakra-ui.com/docs/components/stack) |
| Grommet `Box` | `direction` prop: "The orientation to layout the child components in"; values `row`, `column`, `row-responsive`, `row-reverse`, `column-reverse` | A single container component (no separate Stack/Inline); `gap` prop for spacing. (https://v2.grommet.io/box) |
| Radix UI (primitives) | **No layout/Stack primitive at all** | Radix Primitives' "layout components" are Accordion, Collapsible, ScrollArea, Separator, AspectRatio — layout is deliberately left to the consumer. (https://www.radix-ui.com/primitives) |
| Radix Themes | `Flex` with `direction` (`Responsive<enum>`), `gap`, `align`, `justify`, `wrap` | The one-dimensional primitive is Flex + direction, not a Stack. (https://www.radix-ui.com/themes/docs/components/flex) |
| Atlaskit (Atlassian Design System) primitives | Separate primitives: **`Stack`** ("manages the vertical layout of direct children using flexbox") and **`Inline`** ("manages the horizontal layout of direct children using flexbox") | The "separate primitives per axis" model, plus a lower-level `Flex` with full control. (https://atlassian.design/components/primitives/stack, https://atlassian.design/components/primitives/inline) |
| Every Layout (reference) | Column-only Stack; Cluster/Reel as horizontal siblings | No direction flag anywhere. |

Two clusters emerge: **(1) one component + a `direction` prop** (MUI, Chakra, Grommet, Radix Themes) and **(2) separate named primitives per axis** (Atlaskit Stack/Inline, Chakra HStack/VStack, Every Layout's Cluster/Reel).

## CSS mechanics

- `flex-direction` is the axis switch. It "sets how flex items are placed in the flex container defining the main axis and the direction." `row` = the inline/text axis; `column` = the block axis. So flipping a stack from column to row is a single property change **on the flex container**. (https://developer.mozilla.org/en-US/docs/Web/CSS/flex-direction)

- **But Every Layout's Stack is not primarily a flex container.** Its spacing mechanism is the owl selector's `margin-block-start`, which only spaces in the block direction. A row variant therefore needs two coordinated changes, not one:
  1. make the root a flex container (`display: flex; flex-direction: row`), and
  2. move the spacing from `margin-block-start` to `margin-inline-start` — or drop the owl rule entirely and use flex `gap`. (Mechanics inferred from the published rules at https://every-layout.dev/layouts/stack/; a faithful third-party reproduction shows both `flex-direction: column` and the owl `margin-top` together at https://github.com/aprietof/every-layout/blob/master/layouts.css)

- **Reverse values are an accessibility caveat.** MDN notes that `row-reverse`/`column-reverse` "create a disconnect between the visual presentation of content and DOM order" that harms screen-reader users. A plain row/column choice avoids this; it is relevant only if the prop later grows reverse values. (https://developer.mozilla.org/en-US/docs/Web/CSS/flex-direction — Accessibility)

- **BEM convention.** In BEM, a variant is a modifier: `block--modifier`. So a row variant of `stack` is `stack--row`. Notably, the ds-contracts spec already emits *one CSS class per enum value* via `{prop}` substitution in token paths (e.g. `.variant-primary` for `variant: primary|secondary|danger`), so a `direction` enum value maps naturally onto a generated modifier-style class — the contract's code emitter already has this mechanism. (https://github.com/southleft/ds-contracts-poc/blob/main/docs/02-contract-spec.md — "Substitution")

## Options for this POC

### (a) A prop that maps to a BEM modifier
A `direction` prop (`enum: ["column", "row"]`, default `column`) on the Stack; the code surface renders it as a modifier class on the root (e.g. `stack--row`), and the contract binds it to a design variant axis.

**Pros**
- The only option that is fully **contract-expressible**: the contract vocabulary records exactly this — an enum prop with legal values, a default, a `design` VARIANT binding, and a `code` prop binding (https://github.com/southleft/ds-contracts-poc/blob/main/docs/02-contract-spec.md — "Props"). The differ can verify code and canvas both honor it.
- The contract spec already models **layout as prop-driven data**: anatomy parts carry a `layout` block (`display`/`direction`/`align`/`justify`) and a `layoutByProp` mechanism applies per-value layout overrides (its shipped example flips `direction` to `row-reverse` on a prop value). A direction prop is the vocabulary's native idiom, not a hack. (https://github.com/southleft/ds-contracts-poc/blob/main/docs/02-contract-spec.md — "Layout by prop")
- Matches the dominant industry API: MUI, Chakra, Grommet, and Radix Themes all use a `direction` prop.
- One component, one contract, one Figma set — no duplication.

**Cons**
- Deviates from Every Layout's one-primitive-per-axis philosophy; the row value is a "Stack with the axis turned sideways," which Every Layout deliberately does not provide.
- The row value is not a single CSS line: it must flip the owl spacing from `margin-block-start` to `margin-inline-start` (or switch to `gap`), so the modifier carries two declarations, not one.

### (b) A BEM modifier only
Authors write `stack stack--row` by hand in markup/CSS; no prop exists.

**Pros**
- Zero API surface.
- Pure CSS, in the spirit of Every Layout's own nested-variant examples, which use modifier-style classes (`.stack-large`, `.stack-small`) (https://every-layout.dev/layouts/stack/ — "Nested variants").

**Cons**
- **Not expressible in the contract.** The contract records props, token bindings, and states — not bare classes. A hand-applied modifier is invisible to the differ, cannot be bound to a Figma variant axis, and cannot be generated; it breaks the "contract generates both surfaces" round trip.
- It silently reintroduces the exact failure the contract model exists to prevent: styling knowledge living outside the agreed, machine-checkable source of truth.

### (c) A separate inline primitive
Ship `Stack` (column) and a second component for row stacking (e.g. `Inline`/`Row`), each a separate contract.

**Pros**
- Matches the strongest precedent in the "separate primitives" cluster: Atlaskit ships Stack *and* Inline (https://atlassian.design/components/primitives/stack, https://atlassian.design/components/primitives/inline); Every Layout itself routes horizontal stacking to the Cluster (https://every-layout.dev/layouts/). Each primitive stays single-axis and honest.
- Each contract is smaller and its semantics unambiguous.

**Cons**
- Doubles the contract/component/Figma-set surface and the spacing logic, or forces the two primitives to share spacing semantics by convention.
- The Every Layout precedent is weak here: the Cluster is not "a rotated Stack" (it wraps and justifies differently), so there is no direct source-inspiration for what the inline sibling of the Stack should even be — we would be inventing an API rather than borrowing one.

## Recommendation

**Option (a): a `direction` prop that maps to a BEM modifier.**

Concretely: the Stack contract declares an enum prop `direction: ["column", "row"]` with default `column`, bound on the code side to a React prop and on the design side to a Figma variant axis; the code emitter renders the value as a root modifier class (e.g. `stack--row`), and the CSS module's `.stack--row` rule sets `display: flex; flex-direction: row;` with spacing moved to `margin-inline-start` (or flex `gap`).

Why: the deciding factor is the contract. Option (b) is not expressible in the vocabulary at all, and option (c) duplicates surface area without a true Every Layout precedent. The contract spec already treats layout direction as prop-driven data — anatomy has a `layout.direction` field and a dedicated `layoutByProp` mechanism — so a direction prop is the model's own idiom, and the emitter's existing one-class-per-enum-value substitution produces the BEM modifier mechanically. It also matches the API the widest-used systems converged on (`direction` in MUI, Chakra, Grommet, Radix Themes), which minimizes surprise for consumers. The deviation from Every Layout's column-only Stack is intentional and should be documented: Every Layout keeps axes in separate primitives, while this POC's contract model favors one component with a prop-recorded axis — and the contract vocabulary is built to record exactly that.

## Sources

- Every Layout, "The Stack": https://every-layout.dev/layouts/stack/ (owl-selector margin rule; flex only for the split variant, always `column`; `space`/`recursive`/`splitAfter` props; "the stack only affects vertical margin"; nested-variant modifier classes)
- Every Layout, "Layouts" index (Cluster/Reel as horizontal primitives): https://every-layout.dev/layouts/
- Every Layout official repo — does not exist publicly (404 at https://github.com/EveryLayout and https://github.com/EveryLayout/everylayout); distribution via `Stack.zip` on the site
- Third-party Every Layout recreation (cross-check only, unaffiliated): https://github.com/aprietof/every-layout and its `layouts.css`: https://raw.githubusercontent.com/aprietof/every-layout/master/layouts.css
- MUI Stack docs (v9.2.0): https://mui.com/material-ui/react-stack/ (`direction` prop, default `column`, responsive values)
- Chakra UI v2 Stack docs: https://v2.chakra-ui.com/docs/components/stack (`direction`, `isInline`, `HStack`/`VStack`, owl selector)
- Grommet Box docs: https://v2.grommet.io/box (`direction` prop with `row`/`column`/`row-responsive`/`row-reverse`/`column-reverse`)
- Radix Primitives (no layout/Stack primitive): https://www.radix-ui.com/primitives
- Radix Themes Flex docs: https://www.radix-ui.com/themes/docs/components/flex (`direction` Responsive prop, `gap`)
- Atlaskit Stack primitive: https://atlassian.design/components/primitives/stack ("manages the vertical layout of direct children using flexbox")
- Atlaskit Inline primitive: https://atlassian.design/components/primitives/inline ("manages the horizontal layout of direct children using flexbox")
- MDN, `flex-direction`: https://developer.mozilla.org/en-US/docs/Web/CSS/flex-direction (main-axis definition; row/column values; accessibility warning on reversed values)
- ds-contracts candidate spec, contract specification: https://github.com/southleft/ds-contracts-poc/blob/main/docs/02-contract-spec.md (props + bindings; anatomy `layout` block with `direction`; `layoutByProp`; one CSS class per enum value via `{prop}` substitution)
