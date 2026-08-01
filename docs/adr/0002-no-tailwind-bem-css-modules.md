# No Tailwind; BEM-authored CSS Modules

Styling is hand-written CSS Modules authored with BEM naming (block/element/modifier) — not Tailwind and not a CSS-in-JS runtime. Tailwind is banned outright (standing constraint). BEM was chosen because the `@ds-contracts` engine's static extraction reads anatomy and token bindings from co-located `.module.css` files, and because it keeps class names literal and inspectable. Class names are authored in BEM but not guaranteed to ship verbatim.

Status: accepted

## Considered options

- **Tailwind** — rejected by standing constraint (never use Tailwind).
- **vanilla-extract** — rejected: hashes class names at build, undermining the BEM authoring discipline.
- **CSS-in-JS runtime (styled-components / Emotion)** — rejected: runtime cost, no static BEM CSS to ship.
- **Plain colocated CSS** — initially chosen, then rejected when the `@ds-contracts` static extraction was shown to read CSS Modules specifically.
