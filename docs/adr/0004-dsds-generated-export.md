# DSDS as a generated one-way export, not a build dependency until 1.0

The Design System Documentation Spec ([designsystemdocspec.org](https://designsystemdocspec.org/)) is adopted as a *generated, one-way documentation export* fed by contracts and tokens — not as an authoring input, renderer, or build dependency — until the spec reaches 1.0. DSDS is a pre-1.0 draft (v0.15.2, 16 July 2026) with no standards-body endorsement and no deprecation window on minor versions. Pin the output to the immutable `v0.15.2` schema URL so the export stays stable without betting the build on a moving spec.

Status: proposed

## Consequences

- A side benefit: this POC could serve as the second independent consumer that DSDS's own 1.0 gate requires.
- Storybook remains the human-facing showcase; DSDS output is generated, never hand-authored.
