# AI-native Design System Proof of Concept

A proof-of-concept React design system whose source of truth is the **component contract** — not the code and not the canvas — with design tokens authored in DTCG and emitted as CSS custom properties.

## Language

### Tokens

**Design token**:
A named, typed design decision (color, spacing, type size, radius, shadow) stored as data rather than hard-coded in a component.
_Avoid_: variable, style, constant

**Token root**:
The reserved leading namespace segment shared by every token in the set (e.g. `ds.`), a placeholder for the eventual product namespace.
_Avoid_: prefix (ambiguous), brand

**DTCG**:
The W3C Design Tokens Community Group format — a JSON tree where each leaf carries a `$type` and a `$value`.
_Avoid_: tool-specific token JSON

**Primitive token**:
The base value layer of the token set (e.g. `p.color.blue.500`, `p.space.200`); raw values with no meaning attached. Every primitive lives under the `p.*` group.
_Avoid_: raw token, base token

**Semantic token**:
The meaning layer; a semantic token references primitives and names what something is *for* (e.g. `s.color.surface.background`). Every semantic token lives under the `s.*` group and always carries a variant segment.
_Avoid_: alias, functional token

**Variant segment**:
The final segment of a semantic token's name naming its level (e.g. `default`, `subtle`, `strong`, `hover`). Written explicitly on every semantic token so adding a variant never renames an existing token. Typography style tokens are the exception: the style role is the terminal segment.
_Avoid_: level (ambiguous), suffix

**Mode**:
A named dimension of a token set, e.g. light/dark. The POC ships a single light mode; the structure keeps further modes possible.
_Avoid_: theme, variant

### Components

**Primitive**:
A layout component derived from Every Layout, e.g. BlockStack, InlineStack, and Box — the structural building blocks of the system.
_Avoid_: layout component, utility

**Leaf component**:
A concrete UI component with a defined API — Button, Badge, Image, Card.
_Avoid_: component (ambiguous)

**Composite**:
A component assembled from leaf components via anatomy slots, with a locked anatomy — the POC's ProductCard. Composites are domain-named for what they are or do, never given a generic label.
_Avoid_: compound, composition

**Slot**:
A named insertion point in a component's anatomy that accepts instances of specified contracts (e.g. ProductCard's `title` slot accepts Heading).
_Avoid_: hole, placeholder

**Anatomy**:
The parts of a component and how they are laid out — a fact the contract records.
_Avoid_: structure, DOM

**Token binding**:
The mapping of a component channel to the token that paints it (e.g. `background-color` bound to `color.surface.background`).
_Avoid_: token link, style binding

**Component contract**:
A machine-readable JSON document — one per component — recording its props and their legal values, anatomy, token bindings, states, and semantics (role, ARIA, declared events). The contract generates both the code and the canvas surfaces and is the arbiter between them.
_Avoid_: spec file, component schema

**Parity**:
The property that the code and canvas surfaces both match the component contract, proven by a three-way differ.
_Avoid_: sync, in-sync

**Differ**:
The tool that proves parity by classifying every difference between contract, code, and canvas as ahead, behind, or mismatched.
_Avoid_: diff tool, referee

### Styling

**BEM**:
Block/Element/Modifier CSS naming, adopted as an authoring discipline inside CSS Modules — class names are not guaranteed to ship verbatim.
_Avoid_: naming scheme

### Standards & tooling

**DSDS**:
The Design System Documentation Spec — a draft, machine-readable format for design-system documentation (entities: component, token, theme, foundation, pattern, guide; a 17-kind document-block system).
_Avoid_: doc spec, DSD

**Tokens Studio**:
The Figma plugin whose git-sync this repo's token structure is compatible with; not installed during Phase 1.
_Avoid_: Figma Tokens (deprecated name)

**Every Layout**:
The book of layout patterns (Heydon Pickering and Andy Bell) whose primitives this library is based on.
_Avoid_: the layouts book
