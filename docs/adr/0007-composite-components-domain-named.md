# Composite components are domain-named, never generic

A composite component — one assembled from leaf components with a locked anatomy — is named for what it is or does, never with a generic label. The POC's composite is **`ProductCard`**, not `Card`.

Status: accepted

## The rule

Mirroring the semantic-token rule (semantics name what something is *for*), a composition-level component names the specific composition it locks in. A generic name overclaims: a "Card" whose anatomy fixes image → title → description → price → actions is not a card, it is a product card. Naming the locked composition specifically keeps the contract honest and the anatomy self-documenting.

## Rationale

- A locked anatomy is a specific product. Generic names invite reuse in contexts the anatomy does not fit — implementers stretch a locked component instead of composing from primitives.
- Slot labels follow the same discipline: no generic `media`/`body` — the parts are `image`, `title`, `description`, `price`, `actions`.
- The flexibility lives at the primitive layer (`Stack`/`Box`); a specific composite earns a specific name.

## Considered options

- **Generic `Card` with generic slots** — rejected: ambiguous; overclaims the composition's scope and invites misuse of a locked layout.
- **Domain-specific `ProductCard`** — chosen: names exactly the composition that is locked in; the contract id is `ds.product-card`.

## Consequences

- Composite contract ids take the `ds.<domain>-<composite>` shape (`ds.product-card`); renaming after contracts exist is breaking.
- New composites must be domain-named in review; a generic composite name is a rejection reason.
- The `@ds-contracts` composition vocabulary (slots, component instances) remains unchanged — this ADR governs naming only.
