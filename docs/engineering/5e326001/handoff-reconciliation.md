# 5E326001 — engineering handoff reconciliation

Processed 2026-11-29. Status: public sections reconciled and logged; the serial record is unchanged. Owner answers are needed for the items under [Open items](#open-items).

## Source

The owner supplied *K7RHY Resonance Lab 5E3 Standby Amplifier — Claude implementation handoff*, dated 2026-08-16, on 2026-11-29. It predates this serial's permanent record, Shopify listing, and Discord announcement (all November 2026), so most of it was already implemented by the time it arrived. This document records what each part of the handoff now corresponds to in the repository and the live listing.

The handoff identifies this unit by its separate Power and Standby switches and its lack of a player-adjustable feedback control. Facts about any other K7RHY 5E3 build do not apply to this serial unless this amplifier's own build record proves them.

## Publication boundary

The handoff marks some sections public and others internal only, and asks that internal material never be placed in a public repository. This repository is public (`rhymednick/k7rhy.app`), so:

- The handoff's internal sections are not reproduced, summarized, or quoted here or anywhere else in this repository. The original file and the private engineering record built from those sections live in the private `rhymednick/k7rhy-private` repository (owner decision, 2026-11-29; see [the decision record](../../decisions/2026-11-29-private-engineering-records.md)).
- Nothing in this document goes beyond the handoff's public sections and evidence already in this repository.
- Tests and checks for this serial must not list internal details either, even as forbidden strings, because the test files are public too.

## What was already in place

| Handoff section | Where it lives now |
| --- | --- |
| §2–4 Product identity, description, storefront copy, feature bullets | Live Shopify listing (saved 2026-11-16 in [shopify-source.json](shopify-source.json)). Per [site organization](../../architecture/site-organization.md), the site does not hard-code listing copy. |
| §2 Independence statement | In the listing. Not on the serial record (a [candidate](#candidate-serial-record-updates-not-applied)). |
| §5 Controls and inputs | Serial record `AmplifierSpec`, rendered on the web page and print card. |
| §7 Speaker connection statement | Serial record and listing, in the handoff's physical wording (soldered at the speaker, plugged in at the amplifier). |
| §8 Safety content | Serial record ("Before switching on", "Safe use") and listing. |
| §9 What ships | Listing. |
| §11 Verification language and its qualification | Serial record and listing: builder-performed checks, not independent certification. |
| §15 Shopify listing | Live product `gid://shopify/Product/9035797790877`, handle `newly-built-5e3-tweed-deluxe-clone-2026`. On 2026-11-29 the public Storefront API reported `availableForSale: false`. |
| §16 Photographs | Four exact-unit originals in `public/images/instruments/5E326001/` ([photo manifest](photo-manifest.json)); the listing carries eight. |

## Logged on 2026-11-29

| Item | Evidence | Where it is logged |
| --- | --- | --- |
| Speaker model **Electro-Harmonix 12VR8** | Handoff §3 and §23; BVR page 1 Output load line reads "EH-12VR8"; [EHX product page](https://shop.ehx.com/item/12vr8) lists the 12VR8 as 12-inch, 75 W, 8 Ω | This document and the [BVR transcription](build-verification-page-1.md) |
| BVR page 1 re-read | Saved original image | [Transcription](build-verification-page-1.md) now records "EH-12VR8", the tube marks, and a struck-through entry |
| Standby switch orientation | Owner recollection, 2026-11-29 | [Open item 2](#open-items) (unconfirmed) |

## Candidate serial-record updates (not applied)

The owner asked for the handoff's engineering decisions to be logged, not for the serial record to change (2026-11-29). An earlier revision of this branch edited `content/instruments/5E326001.mdx`; that edit was reverted before merge, so the record is unchanged. These candidates are kept here in case the owner later asks for them. Apply them only on request.

| Candidate | Evidence | What it would change |
| --- | --- | --- |
| Speaker model 12VR8 | As above | Speaker detail and prose: "Electro-Harmonix 12VR8, 12-inch, 75 watts, 8 ohms." |
| Speaker voice | Handoff §7; EHX markets it as a vintage British-style speaker | One attributed sentence; no measured claims |
| Independence statement | Handoff §2 and the §1 accuracy rules ("followed by the independence disclaimer") | Add "It is not manufactured, licensed, sponsored, or endorsed by Fender Musical Instruments Corporation." after the record's Fender 5E3 reference |
| Tone direction | Handoff §5 (clockwise brighter) | Web control description only |
| Standby use | Handoff §5 (warm-up and brief pauses; switch Power off for long breaks) | Web control description only |

The earlier edit kept the print card one page on Letter and A4 by leaving the card's text unchanged apart from the speaker model.

## Not adopted

**Quick Start switching sequence (§6).** The handoff tells the buyer to set Standby to *STANDBY*, power on, wait about 30 seconds, then set it to *PLAY*. The panel does not show those positions: the [controls photograph](../../../public/images/instruments/5E326001/controls.jpg) shows a toggle labeled STANDBY whose switch plate reads ON and OFF. A buyer following "set to PLAY" cannot match it to the panel. The owner recalls that ON is play but has not confirmed it on the amplifier ([open item 2](#open-items)).

**`/amps` section and `/amps/[slug]` pages (§14).** This conflicts with [site organization](../../architecture/site-organization.md): public subjects are Ham Radio and Guitars; Shopify owns availability; serial records are unlisted and are never linked from catalog pages or indexes. The handoff asks for the site's existing architecture where one exists, and it does: `/shop` groups amplifiers from their Shopify category, and `/sn/5E326001` is the permanent record. A new Amps subject area would need an explicit owner decision recorded in the site-organization policy first.

**Content-model fields (§14).** `kind: amplifier` with `AmplifierSpec` covers the per-amplifier facts. `shopifyProductUrl`, `availability`, price, and similar fields stay out of the serial record by policy.

## Specification fields (§12)

| Field | Handoff | Current evidence | Serial record |
| --- | --- | --- | --- |
| Kit manufacturer / revision | TBD | BVR: "N/A" | Not stated |
| Cabinet | TBD | BVR: "Yellow Tweed"; photographs show tweed covering, leather handle, chrome top panel | Photo alt text only |
| Speaker | EHX 12VR8, 12-inch, 75 W, 8 Ω | BVR: "EH-12VR8", 8 Ω | Make, size, rating, impedance; model not stated |
| Mains | Expected 120 VAC / 60 Hz | BVR: 120 VAC / 60 Hz | Recorded |
| Fuse | 2A; time-current type TBD | BVR "2 AMP"; panel "2AMP" | 2A recorded; type and voltage rating still unknown |
| V1 | "Generally 12AY7; verify" | BVR: 12AX7 / ECC83S, JJ | Recorded (the BVR controls; the generic 12AY7 note does not apply) |
| V2 | "Generally 12AX7; verify" | BVR: 12AX7 / ECC83S, JJ | Recorded |
| V3 / V4 | 6V6 pair; record markings | BVR: 6V6GT, marked "Electron Tube 33" | Type recorded; marks in transcription only |
| Rectifier | Tube; record markings | BVR: 5Y3GT, marked "Electron Tube" | Type recorded; marks in transcription only |
| Power / output transformer | TBD | BVR: "Generic" for both | Stated as generic |
| Dimensions, net weight, packed size and weight | TBD | None | — |
| Cosmetic condition | TBD | Listing refers buyers to photographs | — |
| Warranty | TBD; imply none | Listing states none | None stated |
| Returns | Transit damage or material discrepancy | Listing matches | Excluded from record (transaction terms) |
| Shipping, price | TBD | Shopify | Excluded from site by policy |

## Deferred serial-number card (§13)

The handoff treats the card as deferred, not a sale dependency. A print card already exists at `/sn/5E326001/print`: logo, brand, serial, completion year, name, origin, the full `AmplifierSpec` map, and a QR code to `https://k7rhy.app/sn/5E326001`. Compared with §13, it does not yet show:

- the full manufacture date (it shows the year);
- the builder by name (origin reads "Individually built by K7RHY Resonance Lab.");
- the installed tube complement and marks;
- the cabinet description;
- documented deviations from the kit or schematic;
- a reference to Build Verification Record K7RHY-BVR-5E3-R1;
- a card revision identifier and generation date.

On 2026-11-29 the card printed to one page on both Letter and A4 with roughly a fifth of the page free. That is room for a few of these items, not all of them; adding the full list probably needs a dedicated amplifier card layout. Decide that when the card is scheduled.

## Customer documents (§10)

The handoff lists six files: Quick Start and Controls R3 (HTML, PDF), Safety Guide (HTML, PDF), and Build Verification Record (HTML, PDF). None is in this repository or came with the handoff. The handoff asks for the Quick Start R3 to gain the remove-internal-packing step; the live listing and serial record already carry that warning. Linking downloads from the serial record needs the files themselves and, for the BVR, a customer copy (see open items).

## §23 stop conditions, as of 2026-11-29

| Condition | Status |
| --- | --- |
| Unit identity confirmed (separate Power and Standby) | Panel photograph shows separate STANDBY and ON/OFF toggles |
| Serial 5E326001 assigned | Done |
| Speaker recorded | Done; corroborated by BVR |
| Fuse type | Open: 2A only |
| Tube complement and marks | Types recorded; marks transcribed; brands for V3–V5 unconfirmed |
| Transformer part numbers (private) | Open: BVR says "Generic" |
| As-built deviations reconciled | Open |
| Completed, signed BVR | Page 1 only; page 2 (operating measurements, release) not supplied |
| Sale price | In Shopify |
| Warranty | None stated, none implied |
| Returns | Done (listing) |
| Dimensions and weights | Open |
| Cosmetic condition | Listing defers to photographs |
| Customer documents match serial/spec data | Unknown; files not supplied |
| Unpacking warning | Done in listing and record; Quick Start R3 file not seen |
| Shopify draft reviewed by owner | Superseded: listing was published by the owner |

## Open items

Only the owner can supply or decide these:

1. ~~**Private home for the handoff's internal sections.**~~ Resolved 2026-11-29: `rhymednick/k7rhy-private` ([decision](../../decisions/2026-11-29-private-engineering-records.md)).
2. **Standby switch orientation.** Owner recollection (2026-11-29): "I don't remember, but I'm pretty sure that ON is play." **Unconfirmed.** Check it on the amplifier, or from the Quick Start R3 or the wiring, before it goes into any customer instructions.
3. **Public BVR image.** The serial record links the full page-1 photograph. It shows the supplier entry and the handwritten model description "Tweed Deluxe Clone". The handoff (§14, §22) asks for a redacted customer copy online, with supplier details kept private. Keep the current image, or replace it with a redacted copy?
4. **Listing title and handle.** The live title is "Hand-Built 5E3 Tweed Deluxe-Style 12W 1x12 Tube Combo Amp", with handle `newly-built-5e3-tweed-deluxe-clone-2026`. The handoff recommends "K7RHY Resonance Lab Hand-Built 5E3 Tweed-Style Tube Combo — Approx. 12W", without the Fender model name. This matters only if the listing is reused.
5. **BVR page 2** (operating measurements and shop release), the fuse time-current type and voltage rating, dimensions and weights, and the six customer-document files.
6. **Packing:** if the amplifier has sold and not yet shipped, use the [packing checklist](packing-checklist.md).
