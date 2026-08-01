# Design System Documentation Spec (DSDS)

Research for the ai-design-system-proof POC. Compiled 2026-07-31 against primary sources. This file records how the POC's documentation layer could use, leverage, or implement the DSDS format, and how mature the spec is right now.

## What DSDS is

DSDS (Design System Doc Spec) is a **JSON format for documenting design systems**. It puts every piece of docs — components, tokens, themes, foundations, patterns, guides — into one machine-readable shape that "any tool can read" (source: [https://designsystemdocspec.org/](https://designsystemdocspec.org/) — "A machine-readable format for design system documentation"; "A standard, machine-readable format for design system documentation" per the repo README).

- **The core model is small**: "A document holds one or more **entities**. Each entity has **metadata** (short facts about it) and **document blocks** (its actual documentation)." (source: [https://designsystemdocspec.org/schema-architecture](https://designsystemdocspec.org/schema-architecture) — "Start here: the core").
- **It documents the *how and why*, not the values**: "DSDS documents the *how and why* of your design system — not the token values themselves. It complements the [W3C Design Tokens Format](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/) which handles the *what*." (source: [https://designsystemdocspec.org/quickstart](https://designsystemdocspec.org/quickstart) — "What is DSDS?").
- **One document, two audiences**: every entity has a `documentBlocks` array (docs a person reads) and an optional `agentDocumentBlocks` array (agent/LLM-only rules and checks; "Tools MUST NOT show these blocks to humans. Agents SHOULD read both arrays, human docs first.") (source: [https://designsystemdocspec.org/schema-architecture](https://designsystemdocspec.org/schema-architecture) — "Agent document blocks").
- **A "document" is**: a file requiring `dsdsVersion` and one of two shapes — a single `entity` object, or an `entityGroups` array of named groups, each holding an `entities` array where kinds may be mixed freely in display order. Single-entity files can be linked into a manifest via `$ref` JSON Pointers (`{ "$ref": "./button.dsds.json#/entity" }`). Root-level `documentBlocks` carry system-wide docs (source: [https://designsystemdocspec.org/schema-architecture](https://designsystemdocspec.org/schema-architecture) — "Document structure", "Multi-file documents"; [https://designsystemdocspec.org/quickstart](https://designsystemdocspec.org/quickstart) — "Document structure").
- **Minimal component document** (the smallest valid entity, from the quickstart):

```json
{
  "$schema": "https://designsystemdocspec.org/v0.15.2/dsds.bundled.schema.json",
  "dsdsVersion": "0.15.2",
  "entity": {
    "kind": "component",
    "identifier": "button",
    "name": "Button",
    "description": "An interactive element that triggers an action.",
    "metadata": { "status": "stable" },
    "documentBlocks": []
  }
}
```

(source: [https://designsystemdocspec.org/quickstart](https://designsystemdocspec.org/quickstart) — "Single-entity files"; "A component needs kind, identifier, name, and description. Everything else is optional.")

- **How it composes with other formats** — its own positioning: "No open standard covers the whole of design-system documentation… DSDS sits in the layer above both: it documents meaning, usage, and intent, and **points at** the other formats instead of duplicating what they already own… DSDS is only ever the source of truth for the documentation itself." Token values stay in DTCG files (via `source`), code API facts stay in CEM manifests/framework typings (generatable into the `api` block), live demos stay in Storybook (via `preview` / `links`), design artifacts stay in design tool files (source: [https://designsystemdocspec.org/interoperability](https://designsystemdocspec.org/interoperability) — "What DSDS does not define", "The positioning in one sentence").
- **License**: Apache-2.0, `Copyright [2026] [PJ Onori]` (source: [https://github.com/somerandomdude/design-system-documentation-schema/blob/main/LICENSE](https://github.com/somerandomdude/design-system-documentation-schema/blob/main/LICENSE)).
- **Maintainer**: PJ Onori (current maintainer); Afyia Smith contributed the governance/docOrigin metadata schemas (0.12.1); Suleiman Ali Shakir did documentation copy-edit (source: [https://designsystemdocspec.org/](https://designsystemdocspec.org/) — "Contributors").

## Entity model

There are **eight entity kinds** (source: [https://designsystemdocspec.org/quickstart](https://designsystemdocspec.org/quickstart) — "Entity types"; [https://github.com/somerandomdude/design-system-documentation-schema](https://github.com/somerandomdude/design-system-documentation-schema) — README "What is DSDS?"). The six named in this ticket are the core; `token-group` and `chunk` complete the set.

| Kind | `kind` value | Required fields | Purpose | Accepts document blocks |
|---|---|---|---|---|
| Component | `"component"` | kind, identifier, name | A reusable UI element — buttons, inputs, modals | Component-scoped (anatomy, api, variants, states, design-specifications, imports) + all general |
| Token | `"token"` | kind, identifier, tokenType | A single design token (color, spacing, typography…); links to its DTCG definition via `source`; **no `name`** — the identifier is the label | General only |
| Token group | `"token-group"` | kind, identifier | A nested tree of related tokens (`children` may contain tokens or nested groups) | General only |
| Theme | `"theme"` | kind, identifier, name | A named set of token overrides (dark mode, high-contrast, compact density); lists which token names change, DTCG holds the values | General only |
| Foundation | `"foundation"` | kind, identifier, name | A design base — color, typography, spacing, elevation, motion | Foundation-scoped (principles, scale, motion) + general |
| Pattern | `"pattern"` | kind, identifier, name | A broad action pattern (nav, error messaging, empty states) showing how components combine | Pattern-scoped (interactions) + shared structural (anatomy, variants, states) + general |
| Guide | `"guide"` | kind, identifier, name | A long document read start to finish (getting-started, contribution, tutorial, migration) | Guide-scoped (steps) + imports + general |
| Chunk | `"chunk"` | kind, identifier, name, code | A ready-made copy-paste block of code built from the system's components | General only |

Common entity envelope (source: [https://designsystemdocspec.org/schema-architecture](https://designsystemdocspec.org/schema-architecture) — "Common entity properties", "Entity metadata"): `kind`, `identifier` (machine-readable; kebab-case enforced `^[a-z][a-z0-9-]*$` for component/foundation/pattern/theme/guide; token ids deliberately unrestricted so DTCG-style names reference as written), `name` (display name; none on tokens/groups), `description` (richText/CommonMark), `metadata`, `documentBlocks`, `agentDocumentBlocks`, `relationships` (typed directional edges — depends-on, composes, supersedes; "tools derive the reverse edges"), `$extensions` (vendor keys MUST use at least two dot-separated namespaced segments, e.g. `com.figma`; unrecognized extensions MUST be kept).

**Metadata fields** (all optional; source: schema-architecture "Entity metadata" table): `status` (string or object), `since` (version introduced), `lastUpdated` (ISO date or object), `category` (taxonomy slot), `tags` (freeform keywords), `aliases`, `summary`, `thumbnail`, `preview`, `extends` (inheritance from a parent system/entity), `links` (typed external references), `governance` (owner, lastReviewed), `docOrigin` (how the documentation came to exist — incl. `origin: "generated"`, `authorship: "machine-generated"`).

**Status** (source: schema-architecture "Status"; quickstart "Status: string or object"): a bare string (`"stable"`) or an object with `overall` plus optional `note`, `platforms` (per-platform readiness: react, ios, figma…), and `deprecationNotice` (required when overall is `deprecated`). Standard values: `draft`, `experimental`, `stable`, `deprecated`; custom values allowed. Must be lowercase kebab-case.

**Token overrides / use-cases / links** — the common models:
- `tokens` is a **purpose-keyed map, not an array**: `{ "text-color": "color-button-fg" }` (source: quickstart — "Conventions and traps"). Used in anatomy parts, states, and variants to bind tokens by purpose; references are "checked against the documented token layer to make sure they resolve" (source: interoperability).
- `use-cases` block: optional `purpose`, plus `items` each with `description`, a `stance` of `recommended` or `discouraged`, and (on discouraged) an `alternative: { identifier, rationale }` (source: quickstart — "Use cases: when to use it").
- `links` array: typed external resources by `url`; kinds include `source`, `design`, `storybook`, `documentation`, `package`, `repository` (source: schema-architecture — "External resource types"). Inter-entity references are expressed as `relationships`, not links (link inter-entity form removed in 0.14.0).
- `guidelines` entries: `guidance` + `rationale` + RFC 2119 `level` (`must`/`should`/`should-not`/`must-not`) + optional `category`, `evidence`, `criteria` (testable success criteria with `verification`: automated/assisted/manual), `references`, `examples` (source: quickstart "Guidelines: how to use it", "Criteria: how to verify it").

## Document-block system

One **document block system** with **17 block kinds**; each block is a typed object with a `kind` field, and each entity type accepts only the blocks that fit it (source: [https://designsystemdocspec.org/](https://designsystemdocspec.org/) — "Flexible and modular"; [https://designsystemdocspec.org/quickstart](https://designsystemdocspec.org/quickstart) — "The document block system"; [https://designsystemdocspec.org/schema-architecture](https://designsystemdocspec.org/schema-architecture) — "Document block types").

| Kind | Applies to | Container | Description |
|---|---|---|---|
| `accessibility` | all | named properties | Specialized, structured a11y docs: keyboard interactions, ARIA attributes, screen-reader announcements, focus behaviors, color-contrast pairs, reduced-motion entries, testable criteria |
| `checklist` | all | items | Concrete steps an agent or person works through when building/reviewing/integrating |
| `content` | all | named properties | Label dictionary and localization notes |
| `guidelines` | all | items | Usage rules — do/don't statements with rationale, RFC 2119 level, optional evidence/criteria |
| `sections` | all | items | Free-form, titled (optionally nested) documentation content in CommonMark markdown |
| `use-cases` | all | items | When to use the artifact, when to choose something else (with alternatives) |
| `imports` | component, guide | items | How to import across platforms, one entry per platform |
| `anatomy` | component, pattern | parts | Named sub-elements (parts); parts carry a `tokens` purpose-keyed map |
| `states` | component, pattern | items | Every interactive state; each may carry token overrides |
| `variants` | component, pattern | items | Configuration axes — flag (boolean) or enum (named options) variants |
| `api` | component | named properties | Code-level interface on a single platform: properties, events, slots, CSS custom properties, CSS parts, data attributes, methods |
| `design-specifications` | component | named properties | Default, baseline specs: properties, spacing, size, typography, responsive behavior |
| `motion` | foundation | items | Named easings designers/engineers pick from |
| `principles` | foundation | items | The beliefs behind a foundation's decisions and its trade-offs |
| `scale` | foundation | steps | An ordered scale — a deliberate progression |
| `steps` | guide | items | A procedure read start to finish (installation, migration) |
| `interactions` | pattern | items | The step-by-step flow of a pattern |

General blocks (available on all entity types): `checklist`, `guidelines`, `use-cases`, `accessibility`, `content`, `sections`. Structured blocks (`api`, `accessibility`, `content`, `design-specifications`) hold named fields instead of an `items` list (source: schema-architecture — "The block contract", "Scoped document block unions").

## Maturity & stability

- **Version 0.15.2, draft dated 16 July 2026.** The site banner states: "**Draft Specification — 16 July 2026:** This is a draft. It can still change. No standards body has endorsed it yet." (source: [https://designsystemdocspec.org/](https://designsystemdocspec.org/)). The README calls it "an early-stage specification (currently DSDS 0.15.2)" (source: [https://github.com/somerandomdude/design-system-documentation-schema](https://github.com/somerandomdude/design-system-documentation-schema) — "Contributing").
- **Not endorsed by any standards body** (same banner). No evidence of W3C/CG adoption was found in any primary source.
- **Published schema URLs are immutable**: "Every released version is served under its own path (https://designsystemdocspec.org/v0.15.2/…), and a released path is never edited or removed. A document that pins its `$schema` to a released URL will validate against exactly that schema forever. Adopting DSDS at any version is therefore safe in the narrow sense: your documents cannot be broken retroactively — only left behind." (source: [https://designsystemdocspec.org/stability](https://designsystemdocspec.org/stability) — "What never changes").
- **Version semantics** (stability page): documentation-only edits → no bump, unaffected; additions/loosenings (new optional fields, union members) → patch, remain valid; tightenings/behavior changes → minor, "may need edits" — and critically: "Pre-1.0, minors carry tightenings without a deprecation window — that is what pre-1.0 means here." Renames/removals → major post-1.0, batched minor pre-1.0, with migration scripts.
- **Deprecation policy** (from 0.13.0): scheduled removals are marked `deprecated: true` in the schema, flagged by a lint rule, documented with replacements, and keep validating for at least one further minor. "Nothing is currently deprecated: the 0.14.0 window removed both previously deprecated surfaces" (stability page).
- **One breaking window has already run**: the 0.14.0 window executed a 9-item breaking backlog (e.g. `useCases` → `use-cases`, `stepEntry.title` → `label`, `systemName` → `name`, removal of link's inter-entity surface, chunk top-level shorthand) with a migration script. "**The backlog is now empty.** No further breaking changes are planned before 1.0." (stability page).
- **1.0 is planned, not declared.** Criteria: (1) the breaking backlog executed and at least one subsequent minor passes without new backlog entries; (2) the draft fields `governance`/`docOrigin` survive a full review cycle in real use; (3) **"A second independent consumer exists — at least one tool not maintained by the spec author reads or writes DSDS documents in earnest"**; (4) the conformance kit (conformance classes, normative-statements index, negative-fixture suite) is published as a versioned kit. "1.0 is declared when all of the following hold, and not before." (stability page — "Criteria for declaring 1.0").
- **Post-1.0 contract**: the 1.x line is additive-only; anything breaking waits for 2.0, deprecation-first with at least two minors of lint warning (stability page).
- **Repository health signals** (snapshot at fetch, 2026-07-31): 217 commits, 80 stars, 5 forks, 2 open issues, 5 open PRs, active `main` with a versioned `site/dist/v<n>/` publishing discipline ("The versioned dist directories … are immutable public contracts") (source: [https://github.com/somerandomdude/design-system-documentation-schema](https://github.com/somerandomdude/design-system-documentation-schema)).
- **Tooling that exists today**: a bundled JSON Schema (`dsds.bundled.schema.json`), an `ajv`-based validation command, an editorial lint (`lint-docs.js`, "always exits 0"), and a docs site auto-generated from the schema. Interop examples ship for DTCG and CEM. (source: repo README — "Validate your documents"; [https://designsystemdocspec.org/interoperability](https://designsystemdocspec.org/interoperability)).

## DSDS vs @ds-contracts component contracts

The @ds-contracts POC is a "candidate reference implementation for a vendor-neutral component contract specification" — 51 component contracts and 282 DTCG tokens generate both a typed React library and a Figma library, continuously proven to match by a three-way differ (source: [https://github.com/southleft/ds-contracts-poc](https://github.com/southleft/ds-contracts-poc) — README intro). One JSON file per component; schema defined in Zod, emitted as `contracts/contract.schema.json` (source: [https://github.com/southleft/ds-contracts-poc/blob/main/docs/02-contract-spec.md](https://github.com/southleft/ds-contracts-poc/blob/main/docs/02-contract-spec.md)).

| Dimension | DSDS | @ds-contracts contract |
|---|---|---|
| **Job** | Documentation format — "the source of truth for the documentation itself"; documents meaning, usage, intent | Generative source of truth — "a machine-readable *contract* that sits between [design and code] and generates both"; generates + validates the React library and the Figma library |
| **Unit** | A document holds one or more entities (component, token, token-group, theme, foundation, pattern, guide, chunk); one component per file is idiomatic, linked by `$ref` | One file per component: `contracts/<component>.contract.json` |
| **Records** | Docs blocks: guidelines, use-cases, sections, api, anatomy, variants, states, design-specifications, accessibility, imports, interactions, etc., plus metadata, relationships, agentDocumentBlocks | Canvas-expressible facts only: `props` + legal values, `anatomy` (parts, token bindings, layout, composition slots), `states`, `semantics` (element/role), `events`, `a11y` (focusVisible/minHitArea/contrast), `anchors`, `version`, `status` |
| **Deliberately excludes** | Token values (DTCG owns them), code API facts (CEM/typings own them), live demos (Storybook owns them) — references them by pointer | "hooks, handlers, business logic", "data fetching, side effects", "anything that only exists at runtime", behavior that can't be verified on both surfaces (drag, focus trapping, animation timing) |
| **Token handling** | Token/token-group/theme entities reference DTCG via `source: { file, path }`; token-purpose maps (anatomy/states/variants) reference documented token identifiers | Token bindings embed DTCG references directly in anatomy (`"{color.action.{variant}.background}"`), integrity-gated at build: a binding to a nonexistent token "fails the build" |
| **Code API** | `api` block (properties/events/slots/cssParts/cssCustomProperties/dataAttributes/methods); explicitly generatable from a CEM manifest | `props` with per-surface `bindings` (`code.prop`, `design.kind: VARIANT`/`BOOLEAN`/`TEXT`); these *are* the generator input for the typed React component |
| **Anatomy / states / variants** | `anatomy` (parts + token map), `states`, `variants` (flag + enum) | `anatomy` (nested parts, token bindings, layout, `component`/`slot`/`content` composition), `states`, props whose enums become variants on both surfaces |
| **Docs (prose)** | First-class: guidelines with rationale/evidence/RFC 2119 levels, use-cases with alternatives, sections | Minimal: `description` "Flows into Storybook autodocs… the same sentence in both surfaces"; prose deliberately not the contract's job |
| **Status vocabulary** | `draft`, `experimental`, `stable`, `deprecated` (+ per-platform object form) | `draft`, `stable`, `deprecated` (metadata lifecycle) — clean subset mapping |
| **Direction of truth** | Read by tools/agents/humans; does not generate code or design | Bidirectional: generates both surfaces and imports from both (round-trips proven, not promised); surfaces never sync side-to-side |
| **Schema / validation** | JSON Schema (draft 2020), bundled schema, versioned `$schema` URLs; `ajv` CLI | Zod schema → `contract.schema.json`; npm `@ds-contracts/schema` 15.0.0, `@ds-contracts/cli` 0.2.0 |
| **License** | Apache-2.0 | MIT (source: [https://github.com/southleft/ds-contracts-poc/blob/main/LICENSE](https://github.com/southleft/ds-contracts-poc/blob/main/LICENSE)) |
| **Maturity** | Pre-1.0 draft (0.15.2, 16 July 2026); no standards body; 1.0 criteria defined and un-met (no second independent consumer yet) | Working POC / candidate spec; 51 contracts, 282 tokens, 176 executable evals; not standardized |

Notably, the @ds-contracts repo **makes no mention of DSDS anywhere** — its README and docs position it against DTCG and design-tool/code surfaces, not against documentation specs (searched the full README; zero DSDS references). The two were designed independently.

**Field-level mapping (contract → DSDS component document)** — each contract fact has a natural DSDS home (all sourced from the contract spec doc, [docs/02-contract-spec.md](https://github.com/southleft/ds-contracts-poc/blob/main/docs/02-contract-spec.md), and DSDS schema-architecture/interoperability pages):

| @ds-contracts field | DSDS mapping |
|---|---|
| `id` (`ds.<kebab-name>`) | DSDS component `identifier` (drop the `ds.` prefix — DSDS component identifiers must be `^[a-z][a-z0-9-]*$`; the contract `id` with its dot can't pass that pattern) |
| `name`, `description` | entity `name`, `description` |
| `status` (draft/stable/deprecated) | `metadata.status` (same vocabulary) |
| `version` | `metadata.since` (and/or `systemInfo.version`) |
| `props` (name, type enum/boolean/text, default, bindings) | `api` block → `apiProperty` (identifier, type, defaultValue); enum props also become `variants` (enum variants) |
| `states` | `states` block (state entries + per-state token overrides) |
| `anatomy` (parts + token bindings + layout + composition) | `anatomy` block (`parts`; each part carries a purpose-keyed `tokens` map) |
| `semantics` (element, role) | `api`/`accessibility` block or entity description |
| `events` | `api` block → `apiEvent` (identifier, payload) |
| `a11y` (focusVisible, minHitArea, contrast) | `accessibility` block (criteria with `verification` modes) + `guidelines` |
| (token bindings' integrity gate) | DSDS's own rule: token-purpose maps are "checked against the documented token layer to make sure they resolve" |

## How this POC could use, leverage, or implement DSDS

Context: the POC is a pnpm monorepo — `packages/tokens` (DTCG), `packages/components` (React, BEM-authored CSS Modules), `apps/storybook` (showcase) — where every component is bound to a @ds-contracts contract. The options below assume the contract remains the component's source of truth; DSDS is purely the documentation layer.

**Option A — Feed contracts INTO DSDS documents (generate DSDS as a machine-readable docs export).**
Contracts and DTCG files stay the only sources of truth; a small generator emits DSDS documents from them in CI. This is exactly the pattern DSDS itself prescribes for CEM: "The intended pipeline for web-component systems: on each release, **generate** the api block from the manifest, and mark it `docOrigin.blocks.api = {"origin": "generated", "authorship": "machine-generated"}`. Keep the human-authored layers — guidelines, use cases, accessibility, anatomy — in the same entity." (source: [https://designsystemdocspec.org/interoperability](https://designsystemdocspec.org/interoperability) — "DSDS and Custom Elements Manifest"). The same relationship holds for a @ds-contracts contract: the contract is the POC's "CEM" — a machine-readable component description the DSDS `api`/`anatomy`/`states`/`variants` blocks can be generated from, with `docOrigin` marking them machine-generated and humans layering `guidelines`/`use-cases`/`sections`/`accessibility` on top. Concretely:
- **Components**: generate one `component` entity per contract (field mapping in the table above); generated blocks carry `docOrigin` = machine-generated; hand-authored blocks live alongside.
- **Tokens**: generate `token-group`/`token` entities mirroring the DTCG tree, each with `source: { file, path }` into `packages/tokens` — no values duplicated, so nothing can fork (interoperability page: "DSDS documents never carry resolved values, so values cannot fork between the two files").
- **Themes**: generate `theme` entities for each DTCG mode/override set (`overrides` lists only the tokens that change; values live in the DTCG source file).
- **Foundations**: hand-author `foundation` entities (color, typography, spacing) using `principles`, `scale`, `motion` blocks — DSDS's own model for design bases.
- **Patterns**: document multi-component compositions as `pattern` entities with `composes` relationships to the component contracts they use (patterns "declare the components it uses as typed composes edges in its relationships array" — schema-architecture "Pattern").
- **Guides**: author getting-started/contribution docs as `guide` entities (`steps`, `sections`).
- **Storybook stays the human showcase**: DSDS integrates with Storybook "by pointer" — `preview` metadata, `presentationUrl`, `links` kind `storybook` (interoperability page — "DSDS and Storybook, design tools, and code"). No rewrite of `apps/storybook` is needed.
- **Agent payoff**: DSDS's `agentDocumentBlocks` are purpose-built for "hard must/must-not rules… and checks an agent can run" — a natural home for the @ds-contracts `catalog`/`context` constraint (the compiled generation-constraint the repo feeds agents).

**Option B — Emit DSDS FROM the docs layer (author in DSDS, render everything from it).**
Flip the direction: DSDS documents become the docs layer's source of truth and Storybook/other surfaces render from them. This is the ambition DSDS is pitched for, but today there is no DSDS→Storybook renderer, no conformance kit, and no second independent consumer exercising the format — DSDS itself says it is "the documentation layer over existing sources of truth", not a replacement for them (interoperability page). Making the POC's human-facing docs hostage to a pre-1.0 spec whose minors can tighten without a deprecation window is the riskiest of the three options.

**Option C — Defer DSDS until 1.0.**
Keep the docs layer exactly as-is (contracts → generated components → Storybook autodocs), no DSDS artifacts, and revisit when the 1.0 criteria are met (stability page). Loses the near-term upside (a portable, agent-readable docs export that today's Storybook doesn't provide) but costs nothing.

## Recommendation

**Adopt Option A now, with a defer-until-1.0 caveat: generate a DSDS documentation layer FROM the @ds-contracts contracts and DTCG tokens (one-way export), pin every file to the immutable `https://designsystemdocspec.org/v0.15.2/dsds.bundled.schema.json`, keep contracts + DTCG + Storybook as the POC's only sources of truth, and do not make DSDS an authoring input, a renderer, or a build dependency until it declares 1.0.**

Why: DSDS's interoperability model is precisely "wherever a machine-readable source of truth already exists, DSDS references it and documents around it" (interoperability page), and the contract → DSDS field mapping is near-1:1 (props→api, anatomy→anatomy, states→states, token bindings→token-purpose maps, status vocabulary identical). The export costs a small generator plus a pinned schema, is fully reversible (it's a generated artifact, so dropping it changes nothing), and buys the POC the thing Storybook cannot give it today: a portable, machine-readable, agent-consumable documentation corpus with the `agentDocumentBlocks` channel the @ds-contracts project already exploits for governed AI generation.

The **defer-until-1.0 caveat** governs how far to take it: DSDS is a pre-1.0 draft (0.15.2, 16 July 2026) endorsed by no standards body; minors can carry tightenings "without a deprecation window", and criterion 3 of its own 1.0 gate — a second independent consumer — is not yet met (stability page). So the POC should treat DSDS as an experimental *export format*, not as the docs layer's source of truth: no DSDS-authored Storybook, no DSDS-driven CI gate, no human-authored documentation living *only* in DSDS. If the spec tightens or forks pre-1.0, the POC regenerates or drops the export at near-zero cost; its contracts are untouched. A side benefit: adopting DSDS as an earnest consumer makes this POC a candidate "second independent consumer", helping satisfy one of the spec's stated 1.0 conditions.

## Sources

Primary — DSDS site (fetched 2026-07-31):
- https://designsystemdocspec.org/ — Overview; version banner "Draft Specification — 16 July 2026… no standards body has endorsed it yet"; contributors.
- https://designsystemdocspec.org/quickstart — document structure, single/multi-entity shapes, `$ref` manifests, 8 entity kinds, 17 block kinds, minimal examples, conventions, validation.
- https://designsystemdocspec.org/schema-architecture — document model, entity kinds table, common entity properties, metadata fields, status, document-block system and 17 kinds, scoped unions, agent document blocks, relationships, links, extensions, root schema.
- https://designsystemdocspec.org/stability — pre-1.0 contract: immutable published URLs, version semantics, deprecation policy, executed 0.14.0 breaking backlog, 1.0 criteria, post-1.0 additive-only contract.
- https://designsystemdocspec.org/interoperability — composition with DTCG (token `source`), CEM (api block generation + docOrigin machine-generated), Storybook/design tools/code (by pointer); "DSDS is only ever the source of truth for the documentation itself".
- https://designsystemdocspec.org/v0.15.2/dsds.bundled.schema.json — the versioned, immutable bundled schema referenced by `$schema` in every example.

Primary — DSDS GitHub repo:
- https://github.com/somerandomdude/design-system-documentation-schema — README: what DSDS is, project structure (spec/schema/common, metadata, entities, document-blocks; spec/examples), validation workflow, licensing, contributors, repo stats (217 commits, 80 stars, 5 forks, 2 issues).
- https://github.com/somerandomdude/design-system-documentation-schema/blob/main/LICENSE — Apache-2.0.
- https://github.com/somerandomdude/design-system-documentation-schema/tree/main/spec/schema — the JSON Schema files (dsds.schema.json, dsds.bundled.schema.json, common/, metadata/, entities/, document-blocks/).
- https://github.com/somerandomdude/design-system-documentation-schema/tree/main/spec/examples — example documents (starter-kit.dsds.json, minimal/, entities/, common/, metadata/, document-blocks/, interop/ incl. DTCG and CEM pairs).

Primary — @ds-contracts POC:
- https://github.com/southleft/ds-contracts-poc — README: what a contract is, one JSON file per component, props/anatomy/token bindings/states/semantics, generation + three-way differ, MIT license, repo stats.
- https://github.com/southleft/ds-contracts-poc/blob/main/docs/02-contract-spec.md — contract specification: top-level fields (id, name, version, status, description, semantics, props, states, anatomy, a11y, anchors), events, token bindings integrity gate, versioning/change policy.
- https://github.com/southleft/ds-contracts-poc/blob/main/LICENSE — MIT.
- https://ds-contracts-spec.pages.dev — the @ds-contracts spec site (link, not independently fetched).

Related (cited within sources):
- https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/ — W3C Design Tokens Format, which DSDS complements.

**Source-reliability caveats.** (1) DSDS is a pre-1.0 draft; every site claim is the spec's self-description, and while published versioned URLs are immutable, current-version behavior can still change. (2) Version numbers, dates, star/fork/issue/commit counts, and "no independent consumer" are point-in-time observations as of 2026-07-31. (3) The @ds-contracts README and spec doc are a POC's own claims (51 contracts, 282 tokens, 176 evals, round-trip identity); they were not independently verified. (4) GitHub-fetched pages were captured from the rendered README; raw source files (schema JSON, example JSON) were not individually re-downloaded, so the "spec/examples/" contents are reported from the README's own listing. (5) DSDS makes no mention of @ds-contracts and vice versa; the mapping in this document is analysis, not a stated relationship by either project.
