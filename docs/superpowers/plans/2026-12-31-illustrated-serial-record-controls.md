# Illustrated serial-record controls implementation plan

**Goal** Add the web guide to Tomatillo and verify the shared layout on CuNiFe.

**Architecture** Resolve optional illustration configuration from the serial record and its structured MDX during collection validation. Render the existing control entries beside a drawing and hydrate only marker interaction. Relay and Coupeville use local fixtures until their exact record mappings are confirmed.

**Spec** [Illustrated controls for guitar serial records](../specs/2026-12-31-illustrated-serial-record-controls-design.md).

## Work

1. Define a common drawing coordinate system, three body profiles, four ordered control templates, and supported pickup and control artwork. Use the owner-reviewed layouts and body photos as references.
2. Add optional `illustration` frontmatter with `body` and `template`. Bind control MDX elements with `slot`. Accept optional `hardware`, pickup `artwork`, and numeric `x`, `y`, `rotation`, `markerX`, and `markerY` attributes where applicable. Parse the opted-in MDX in Content Collections and resolve it to `controlIllustration`. Cover incompatible template/body pairs, missing and duplicate bindings, unsupported hardware and pickup drawings, and non-finite or out-of-bounds values.
3. Pass the resolved illustration through the web MDX `InstrumentSpec` into `ControlLayout`. Reuse server-rendered headings, control states, and pickup specifications. Render one native link per numbered slot. On activation, highlight the slot and entry, focus the heading, and scroll only when needed. Verify focus, reduced motion, unmodified page history, no-script navigation, and fallback records.
4. Annotate `STR26001` and `STR26002` with the same physical template and their existing MDX controls. Verify selector and mini-toggle callouts against each body photo, verify their distinct functions, and exercise the remaining body/control combinations with fixtures. Verify phone and desktop layouts, light and dark mode, and print output. Run the focused checks and `npm run build`.
