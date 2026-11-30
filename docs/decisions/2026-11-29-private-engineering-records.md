# Private engineering records live in a separate private repository

Date: 2026-11-29 (owner's timezone).
Status: implemented.

This repository is public. The 5E326001 engineering handoff asked that its internal-only sections never be placed in a public repository, website build, CMS, or page payload. The owner chose a private GitHub repository as their home.

## Decision

Internal engineering and service history goes in **`rhymednick/k7rhy-private`**, one folder per serial number, never in this repository. That covers troubleshooting chronology, false starts and measurement corrections, disproven hypotheses, replaced or heat-stressed parts, raw readings and calculations, bench conditions, internal photos, marked-up schematics, and supplier or order details. A local working copy lives at `~/Projects/k7rhy-private`.

Nothing from the private repository is copied here, not even a summary, a code comment, or a forbidden string in a test, since tests are public too. A fact may appear in this repository only once it is in a public source, such as a customer Build Verification Record or a Shopify listing, and is cited from that source.

The private repository's README holds its own rules: layout, unmodified sources, evidence labels, and no promotion of hypotheses to confirmed defects.

## First use

The 5E326001 handoff (dated 2026-08-16) and the private engineering record built from its internal sections were committed there on 2026-11-29. The public side is [the reconciliation](../engineering/5e326001/handoff-reconciliation.md).

## Unresolved

- Some supplier detail is already public: the 5E326001 serial page links the full BVR page-1 photograph, and the [page-1 transcription](../engineering/5e326001/build-verification-page-1.md) repeats its supplier entry. Whether to replace them with a redacted customer copy is open item 3 in the reconciliation.
- Older engineering records in this repository were not audited against this rule.
