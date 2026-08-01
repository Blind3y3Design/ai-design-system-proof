# Adopt the @ds-contracts candidate spec as the contract model

Each component's source of truth is a machine-readable JSON contract following the `@ds-contracts` candidate spec ([southleft/ds-contracts-poc](https://github.com/southleft/ds-contracts-poc)): props and their legal values, anatomy, token bindings, states, and semantics. We chose this over a hand-rolled contract vocabulary because it is the working reference implementation for component contracts — a published schema plus engine (`@ds-contracts/schema`, `@ds-contracts/cli`) — and it keeps the path open to generating a Figma surface in Phase 2.

Status: accepted

## Considered options

- **Hand-rolled minimal contracts** — rejected: reimplements a slice of the spec and can't claim to have proven the real thing.

## Consequences

- Contract vocabulary, generation, and the three-way differ are inherited from the reference implementation; components must stay expressible in its schema.
