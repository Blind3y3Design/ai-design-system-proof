# Entry-agnostic contract adoption: code-first default, the differ as the gate

Component contracts are adopted with an entry-agnostic authoring model — a component may originate as code, as a contract, or (Phase 2) as a Figma set — but once a contract is finalized it becomes the source of truth, and the `@ds-contracts` differ is the gate that enforces that. The POC's default entry is code-first.

Status: accepted

## The model

- **Entry is free, finalization is not.** Any origin (hand-written React + CSS Modules, a directly authored contract, later a Figma component set) flows into a finalized contract. Finalizing means passing three gates: schema-validity, the token integrity gate (every binding resolves in `tokens/`), and the differ reporting zero mismatches.
- **After finalization the contract is truth.** A hand-edit to code without a contract change is `code AHEAD`; canvas drift is `design BEHIND`. A finalized contract re-extracts to zero mismatches — the round trip is the verification instrument regardless of entry path.
- **POC default entry is code-first** — engineers author components and BEM CSS Modules, run static extraction, review the proposed contract, and promote it to finalized. Contract-first authoring stays open where it is natural; design-first arrives with Phase 2.

## Toolchain scope

- **Run:** `@ds-contracts/schema` validation (every contract, every build), static extraction (default entry + round-trip check), generation (contract-first entries + round-trip proof), and the `diff` three-way referee.
- **Out:** computed capture (Playwright/Chromium floor) — static extraction reads the BEM CSS Modules directly; the browser floor is Journey-A fidelity, deferred to Phase 2.
- **Parity home:** a root `pnpm parity` script — schema-validate all contracts, `diff` code-vs-contract, round-trip re-extract check. Wired as a CI gate once CI exists.

## Contract vocabulary scope

Every POC contract carries `id`, `name`, `version`, `status`, `description`, `anchors.code`, and the five core fields — props, anatomy + token bindings, states, semantics. Deferred: events, a11y enforcement, `anchors.design` (Phase 2). Mode-invariant channels (space, radius, border-width) bind primitives directly; mode-varying channels (color, shadow) and style roles (typography) bind semantics.

## Considered options

- **Contract-first only** — rejected: engineers prefer authoring a component and then defining/reviewing its extracted contract; entry-agnostic is the reference implementation's own three-journey design.
- **Code-first only** — rejected: blocks contract-first authoring where it is natural and closes the Phase 2 Figma-origin door.
- **Computed capture in the POC** — rejected: static extraction already reads CSS Modules; the browser floor drags Playwright in for Journey-A fidelity the POC does not need until Phase 2.

## Consequences

- Contracts are finalized artifacts, not working documents; the differ is a gate, not a report.
- Code edits after finalization are drift, not authoring — the flow is edit, re-extract, review, re-promote.
- The model is what lets Figma-origin components join in Phase 2 without a redesign.
- Mode-invariant bindings pointing at primitives keep the POC lean; the semantic layer stays color/shadow/style-focused (ADR 0005).
