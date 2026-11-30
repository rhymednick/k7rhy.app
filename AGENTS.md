# AGENTS.md

Shared guidance for coding agents working in this repository. Update this file for project-wide rules; `CLAUDE.md` imports it for Claude Code.

## Workflow Preferences

- **Pull requests:** Never create PRs as drafts. The owner merges all PRs directly.

## Decisions and Project Memory

- Before changing an area, read its current spec or engineering record and check the implementation. An older approved plan may have been revised or superseded; do not treat its status as current without checking.
- When the owner makes or changes a durable decision, record it in the relevant spec or engineering record. If no such document exists, create a short dated note under `docs/decisions/`. State the decision, why it was made, its date and status (proposed, approved, implemented, or validated), what it supersedes, and any unresolved questions. Link to source evidence where it matters.
- When implementation or validation changes a decision's status, update the same record and add a pointer from any superseded document. Keep historical context, but make the current choice easy to find. Do not leave a shipped design labeled as a draft or an untested design labeled as validated.
- Use `.remember/remember.md` for a brief handoff: current state, next action, and links to durable records. Do not use chat history or a memory summary as the only record of an approved decision.
- For decisions extracted from older conversations, follow `docs/engineering/extraction/README.md`: keep candidates and source evidence in the extraction ledger until they are reviewed and promoted to a canonical document.
- Separate source facts from plans and assumptions. For technical claims, use owner-provided evidence, verified product information, or the current implementation; label unknowns and experimental results explicitly. Earlier AI-generated copy and provisional plans are leads to verify, not evidence.

## Private engineering records

This repository is public. Internal engineering and service history (troubleshooting chronology, measurement corrections, disproven hypotheses, raw readings, internal photos, supplier or order details) goes in the private `rhymednick/k7rhy-private` repository, never here. Do not copy its contents into this repository, not even in tests or code comments. See `docs/decisions/2026-11-29-private-engineering-records.md`.

## Canonical site organization

Before changing navigation, routes, publishing, commerce boundaries, or serialized instruments, read and follow `docs/architecture/site-organization.md`.

## Listing items for sale

Shopify is the hub: create and edit items in Shopify, and the site keeps Reverb in step through Shopify webhooks (opt in with the product's **List on Reverb** field). Before listing or changing a listing, follow `docs/engineering/listing-runbook.md`.

## Guitar wiring diagrams

Before creating or publishing a builder-facing guitar wiring diagram, follow `docs/engineering/wiring-diagrams.md`. Before publishing or changing a wiring page, run `scripts/typesafe/check-wiring-pages.mjs`. Resolve every priority-2 item yourself against the netlist (fix it, clear it, or escalate it), and bring the owner only what you can't settle.

## TypeSafe

The TypeSafe skill (`typesafe@typesafe-ai`) is enabled in `.claude/settings.json`. Use it when a task needs a typed judgment over natural language, such as triaging extraction candidates or checking published text against a source. Keep circuit logic, calculations and exact lookups in code. See `docs/decisions/2026-10-01-typesafe-skill.md`.

**Where Jev belongs.** Use Jev only where it replaces a step an agent does now and is cheaper, faster, and just as accurate. Do not add it as an extra check on top of an agent's work. Show "just as accurate" with a head-to-head on labeled data before relying on it.

**Standing rule: look for Jev opportunities.** This applies to every agent, not only Claude. When you create or change a workflow, skill, or recurring process, check whether a step makes many closed-choice judgments (pick-one, yes/no, or a score) over natural language that an agent would otherwise read item by item. If one does, propose it to the owner, for example as a new script or skill that does the step with Jev, with the step it replaces, the expected savings, and how you would test accuracy. Do not build it until the owner approves.

The plugin does not always install itself in cloud sessions. If the `typesafe:typesafe-ai` skill is not in the session's skill list, run `claude plugin marketplace add typesafe-ai/skills` and `claude plugin install typesafe@typesafe-ai`; the skill loads in the next session. The `scripts/typesafe/` scripts need only `TYPESAFE_API_KEY`, not the plugin.

## Project Overview

K7RHY Resonance Lab (https://k7rhy.app) — a Next.js content-driven site for ham radio electronics kits and musical instruments. Deployed on Netlify.

## Commands

- `npm run dev` — start dev server on localhost:3000
- `npm run build` — run tests then build (vitest run && next build), followed by sitemap generation
- `npm run lint` — ESLint
- `npm run format` — Prettier
- `npm test` — Vitest in watch mode
- `npx vitest run` — run all tests once
- `npx vitest run path/to/file.test.ts` — run a single test file
- `npm run test:integration` — integration tests only (skips if API keys missing)

## Architecture

**Framework:** Next.js 15 with App Router (TypeScript strict mode, React 19). Node 20 (.nvmrc).

**Routing:** Primarily App Router (`app/`). A legacy `pages/` directory still exists (contact page, some API routes) during migration.

**Content pipeline:** `content-collections.ts` validates serialized instrument MDX records. Relay and documentation also use MDX without a blog publishing pipeline.

**UI layer:** Shadcn UI components in `components/ui/` (Radix primitives + Tailwind). RSC-enabled. Tailwind with class-based dark mode and HSL CSS variable theming. Fonts: Inter (sans), JetBrains Mono (mono).

**Shopify integration:** `/shop` is generated from Shopify. `lib/shop/catalog.ts` reads public product data from the Storefront API (no token needed) and refreshes every 5 minutes; price, photos, descriptions, and availability are never hard-coded on the site. A product's Shopify category places it under Guitars, Amplifiers, or Ham Radio Kits; tag it `hide-from-k7rhy-app` to keep it off the site. See `docs/decisions/2026-11-13-shopify-driven-shop.md`.

**Custom documentation components:** DocSection (auto-formats heading levels by nesting depth), DocImage (click-to-expand), DocProcedure (renders structured procedure data), DocBreadcrumb, DocIndexCard, PageNavigation (auto-generates floating nav from page headings), PowerCalculator (voltage-to-power conversion flyout).

## Key Directories

- `app/` — pages and layouts (subject landing pages, community, docs, shop, and private serial records)
- `components/` — organized by domain: `community/`, `doc/`, `features/`, `navigation/`, `shared/`, `shop/`, `ui/`
- `content/instruments/` — private serial-number instrument MDX records
- `content/relay/` — Relay guitar platform MDX content
- `content/docs/` — MDX documentation
- `config/` — site config (`site.ts`), navigation, doc section styling
- `lib/` — utilities (utils.ts, shopify.ts, toc.ts, version.ts, fonts.ts)
- `types/` — TypeScript type definitions (content, nav, product, shopify)

## Environment Variables

- `DISCORD_BOT_TOKEN` — server-only access for Community announcements and Relay pinned messages
- `SHOPIFY_STORE_DOMAIN` — optional; defaults to `k7rhy.myshopify.com`
- `SHOPIFY_STOREFRONT_ACCESS_TOKEN` — Headless Storefront token; the shop works without it, but the Reverb link needs it
- `REVERB_API_TOKEN`, `SHOPIFY_WEBHOOK_SECRET`, `DISCORD_SALES_CHANNEL_ID` — Reverb ↔ Shopify sync; see `docs/engineering/listing-runbook.md`
- Build-time auto-injected: `NEXT_PUBLIC_GIT_COMMIT_SHA`, `NEXT_PUBLIC_BUILD_TIMESTAMP`, `NEXT_PUBLIC_GIT_COMMIT_IS_PUBLIC`

## Code Style

- Prettier: 4-space tabs, single quotes, trailing commas (es5), no print width wrapping (printWidth: 999)
- ESLint: next/core-web-vitals + jsx-a11y + prettier
- Path alias: `@/*` maps to project root

## Diagram Work

Before creating or revising any diagram, find and inspect the closest user-approved **finished diagram**, not just reusable component assets. For guitar wiring references, use [`docs/engineering/references/relay-arc-rev-1.0.png`](docs/engineering/references/relay-arc-rev-1.0.png), copied from the Relay Arc wiring page, as the visual standard: a high-resolution white reference sheet with pale-blue numbered panels, recognizable pickup illustrations, colored boxed net labels, functional contact maps, rear-view pots, operating states, and common-ground/bench checks. Copy its presentation, never its model-specific circuit. Do not substitute the older `public/wiring-diagrams/components/` artwork or a freeform wire-flow chart for this reference without a user request.

Establish a netlist and operating-state table from source notes before drawing. Before presenting or committing, render the final image at full size and compare its layout with the approved example, then verify every net label, contact state, component value, and unknown against the source. Keep unpublished engineering diagrams under `docs/engineering/`; add no site route or public asset reference unless requested. The Coupeville Velvet reference and its source generator are in `docs/engineering/coupeville-velvet/`. The Coupeville Red Lipstick Special reference, its netlist model and checker, and its generator are in `docs/engineering/coupeville-red-lipstick-special/`; that generator also verifies the drawn schematic against the netlist, which is the pattern to follow for new builder diagrams.
