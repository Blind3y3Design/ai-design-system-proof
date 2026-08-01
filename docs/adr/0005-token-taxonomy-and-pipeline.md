# Token taxonomy and pipeline

The token set is DTCG JSON authored in `packages/tokens`, organised into a primitive layer and a semantic layer under a `ds.` token root, and compiled by Style Dictionary into CSS custom properties whose references keep the layers resolvable. Every token name is the identity contracts reference, so the taxonomy is fixed before contracts are written.

Status: accepted

## The taxonomy

- **Token root `ds.`** prefixes every token (`ds.p.color.blue.500`, `ds.s.color.surface.background.default`). It is a placeholder for the product namespace and is swapped out later by renaming the single top-level segment.
- **Layer marks `p.` and `s.`** follow the root on every token: primitives live under `ds.p.*`, semantics under `ds.s.*`. Both layers are explicitly marked, so a raw token can never sit in the semantic namespace — the single-letter segments keep the resulting CSS custom properties short (`--ds-p-color-blue-500`, `--ds-s-color-surface-background-default`).
- **Primitives** are raw values with no meaning attached. **Semantic tokens** reference primitives and end in a **variant segment** — `default`, `subtle`, `strong`, `hover` — written explicitly on every semantic token, so a token gaining variants never renames existing tokens (a rename would break every contract embedding it). Typography style tokens are the one deliberate relaxation: they enumerate the style role as the terminal segment (`ds.s.font.size.body`), because the role — not a default/subtle/strong axis — is what discriminates them.
- **Per-property only. Composite tokens are deferred.** The token set is entirely simple tokens; no DTCG composite `$type`s (`typography`, `border`, `shadow`). The `@ds-contracts` engine has no composite-token expansion — contract bindings must be per CSS channel against simple tokens — so composites are a presentation-layer nicety that Style Dictionary could add later without changing the token files.
- Concrete set: color (neutral + brand ramps, feedback), space (base-4 primitives + semantic ramp `ds.s.space.xs/sm/md/lg` so contracts can substitute over gap/padding), border (width/style primitives + surface colors, bound per-property), typography (family/weight/size/line-height primitives + semantic style tokens `ds.s.font.family.sans`, `ds.s.font.size/.weight/.line.height.{display,heading,body,caption,control}`), radius (dimensions), shadow (flat tokens `ds.s.shadow.level.1/.2` carrying the full `box-shadow` string). Opacity, z-index, and motion are deliberately absent until a contract needs them.

## The pipeline

- DTCG JSON lives in `packages/tokens/tokens/` split by layer into Tokens Studio git-sync sets (`primitive/`, `semantic/`), with `$themes.json` carrying a single **Light** theme that selects both sets. Dark mode later is a `dark/` set overriding semantic tokens plus a second theme; nothing about the current files changes.
- Style Dictionary emits one `dist/variables.css` with both layers, aliases emitted as `var(--...)` references (e.g. `--ds-s-color-surface-background-default: var(--ds-p-color-gray-100);`). The references are what make dark mode a pure cascade override.
- `@ds/tokens` exports both the generated CSS and the raw DTCG JSON — the CSS for components, the JSON for the `@ds-contracts` token inventory and Tokens Studio git-sync.
- Contracts bind token channels with mid-path substitution over enum props (`{ds.s.font.size.{variant}}`), the pattern the `@ds-contracts` engine verifies.

## Considered options

- **Per-category namespaces** (`color.blue.500` vs `color.surface.background` under one `color` group) — rejected: the primitive/semantic boundary stays judgement-call, and the dark-mode set cuts across categories.
- **Only primitives marked, semantics unprefixed** — first choice, then rejected: a raw token dropped into the semantic namespace would silently read as semantic. Revising to mark both layers removes the footgun.
- **Full-word `primitive`/`semantic` layer marks** — rejected: correct, but the long prefixes bloat the CSS custom properties (`--ds-primitive-color-blue-500`); single-letter `p.`/`s.` keep the marking and the vars short.
- **Composite tokens for typography/border/shadow** — first choice, then rejected: the `@ds-contracts` engine cannot consume a composite binding (its token build stringifies object values, its CSS emitter writes the ref verbatim), so per-property tokens align with the tooling and keep the code-side binding list small. Composites are deferred, not banned.
- **Shadow as per-property x/y/blur/color tokens** — rejected: verbose for a single CSS property; flat tokens keep `box-shadow` one bindable token.
- **Implicit default variants** — rejected: contracts would have to guess whether a tail is omitted.
- **Deferring `$themes.json` until dark exists** — rejected: pre-authoring the single Light theme makes the Tokens Studio drop-in literal.
- **Emitting resolved values instead of references** — rejected: components would read primitive values directly, leaving nothing for a dark theme to override.

## Consequences

- Swapping `ds.` for the product namespace later touches the DTCG JSON, every contract embedding token names, and regenerated CSS — mechanical, but a deliberate follow-up effort.
- Contracts bind tokens by name; renaming a token after contracts exist is breaking.
- Single-letter layer marks (`p.`, `s.`) trade in-tree self-description for short CSS custom properties; the glossary keeps the words primitive/semantic as the concepts.
- Every token is simple and emitted, so the CSS file ships both layers; there is no semantic-only output.
- The taxonomy supplies the token inventory the `@ds-contracts` adoption ticket decides against.
