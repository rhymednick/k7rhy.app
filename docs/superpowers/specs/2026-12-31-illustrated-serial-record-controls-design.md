# Illustrated controls for guitar serial records

2026-12-31 · Approved. Web implementation adds the guide to Tomatillo and CuNiFe.

## What the player sees

The guitar’s serial page places a front-view drawing next to its existing voice and control guide, below the identity photo. The drawing shows the body, lower neck, installed pickups, bridge, and physical controls. Finishes and hardware details are simplified. A numbered marker and leader identify each control. The same number and control name head its entry in the guide. Each entry shows what to turn, flip, pull, or press and what changes, using the existing selector positions and control states from the serial record.

On wide screens, the drawing sits beside the guide. On narrow screens it sits above it, with the entries stacked in order and no horizontal scrolling. All entries are visible on arrival. The pickup details and the rest of the record follow the illustrated guide.

## Approaches considered

| Approach | Trade-off |
| --- | --- |
| Draw each instrument separately | Makes unusual hardware easy to depict. Each build needs its own drawing and marker placement from scratch. |
| Draw one complete map per guitar family | Easy to reuse for identical builds. Each pickup or control variation requires a separate map, even when the body and most positions match. |
| Combine body outlines, hardware artwork, and control templates | Keeps a small reusable library while allowing each serial record to describe the installed configuration. Requires explicit mapping and validation. |

The owner approved the third approach and the interaction described below. The sketches establish the visual direction.

## Body and control templates

A body definition supplies the front-view outline, lower-neck and bridge placement, and neck, middle, and bridge pickup anchors in a common coordinate system. A control template belongs to a body and defines named physical slots and their display order. Each slot includes a control center, hardware orientation when relevant, and a separate marker anchor. Leaders connect the two. The marker can sit outside the body where that makes nearby controls easier to distinguish.

| Body | Visual reference | Initial control templates and marker order |
| --- | --- | --- |
| **S-Type** | [Tomatillo body photo](../../../public/images/instruments/STR26001/body.jpg). Tall bass-side horn, shorter treble-side horn, and a slanted bridge pickup on these examples. | **Two knobs and mini-toggle.** 1 blade, 2 inner knob near the bridge pickup, 3 outer knob below it, 4 mini-toggle in the bottom control position. Tomatillo and CuNiFe share this arrangement, with their individual toggle functions taken from their records. |
| **Relay** | [Relay Flex cap](../../../public/images/relay/Cap.2.png). Compact double cutaway with two upswept horns and a rounded lower bout. | **Staggered three-control layout.** 1 selector at the outboard position, 2 upper knob beside the bridge pickup, 3 lower knob inward of the selector. The Lipstick review sketch uses the `REX26001` example's functions. Its final mounting and knob assignments need an assembled-guitar reference before use as an individual instrument guide. |
| **Coupeville** | The owner's three build photos. Asymmetric offset body, high bass-side shoulder, and broad lower bout. | **Upper toggle and three knobs** (review builds A and C). 1 upper-left toggle, 2–4 lower-right controls from top to bottom. The lowest slot also accepts a mini-toggle, as on Golden Mini ProBucker. **Lower blade and two knobs** (review build B). 1 upper rotary control, 2 blade, 3 lower rotary control, all at lower right. |
| **PRS Custom 24** | [SE Custom 24 front reference](../../../public/images/instruments/PRS26001/front.jpg). Unequal double cutaways and a rounded lower bout. | **Lower blade and two knobs.** 1 outboard blade, 2 upper volume knob, 3 lower inboard tone knob. |

Use the template's order to number occupied slots consecutively. Unused slots draw nothing. Stable slot IDs connect a physical control to its guide entry even when a record's prose or MDX child order changes. The marker number identifies a control. Within that entry, label the switch settings as positions or states, for example “Position 1 · Bridge.” A push-pull or push-push pot gets one marker with both operations explained in its entry. A rotary selector gets one marker for all its settings. Pickup illustrations are visual landmarks and have no control markers.

## Pickups, hardware, and per-record placement

- Read installed pickup positions and types from the existing `PickupConfiguration`. Render one reusable pickup drawing at each occupied position. Initial artwork covers narrow single coil, humbucker, lipstick, and Filter’Tron-style outlines, with simple covered and open variants where needed for the reviewed builds. Draw just the pickups listed for that instrument, including a middle pickup that serves as a shaper instead of a selector voice.
- Give the pickup artwork a sensible default from its recorded type. When the actual casing differs, the record can choose another drawing variant without changing the pickup's brand, model, or electrical type. The photos are the source for visible shape and placement. The installed specifications are the source for what the pickup or switch does.
- The control template supplies placement. The existing control entry supplies its label, function, and switch states. The drawing distinguishes knobs, blade selectors, toggles, and rotary selectors. Supply a simple hardware choice where a control entry does not establish the physical mechanism, such as a three-way selector that could be a blade or a toggle.
- A record can adjust the position or rotation of an installed pickup or control, and move its marker for clearance. For example, an angled pickup can override the default rotation. Coupeville A and C use the same selector and knob positions. Adjustments use the drawing's coordinate system. Reserve a new template for a recurring change in arrangement, such as moving the selector to the other side of the strings.

## When you tap a marker

1. On entry, no control is selected and every guide entry is available. Tapping or clicking a numbered marker selects that control. Its marker and matching entry get a persistent outline and emphasis visible in both light and dark mode.
2. Move focus to the matching entry heading. If the heading is already visible, leave the page at its current scroll position. If it's outside the viewport or under the site header, bring it into view. On a phone this can mean scrolling from the drawing to the guide below. Honor reduced-motion settings.
3. The highlight stays until another marker is activated or the player leaves the record. Activating the same marker again returns to its entry. The guide never collapses the other entries. The illustration locates and explains the guitar's controls. It has no audio playback or simulated switch state.

Markers work as keyboard-accessible links with names such as “2 · Master volume.” Tab follows the guide's order and Enter activates the link. Provide visible focus and touch targets at least 44 CSS pixels across. Each entry has a unique anchor derived from its slot. With JavaScript, selection stays local to the page and does not change the address or create a browser-history entry. Before scripts load or with JavaScript disabled, the native link jumps to that anchor using a URL fragment. Numbers, text labels, and outlines carry meaning alongside color. The full control descriptions remain readable as ordinary text for screen readers and people who skip the picture.

## Record authoring and rollout

Use the existing `InstrumentSpec`, `PickupConfiguration`, and `ControlLayout` as the source of truth. Illustration opt-in specifies the body and compatible control template. Each rendered control binds to one named slot. Any hardware choice or placement adjustment lives with the corresponding pickup or control in the same record. The guide reuses the existing control entries and their state descriptions so there is one place to update a function.

An opted-in record must map each guide control to a unique slot and each installed pickup to a supported position and drawing. Validate the optional illustration data during the build for published and unpublished records, and run the same checks against local preview fixtures. Report the serial or fixture name and specific mistake for unknown bodies or templates, incompatible body/template combinations, duplicate slots, unmapped controls, unsupported pickup artwork, and non-finite or out-of-bounds placement values. Review actual leader endpoints and marker spacing against the source photo since numeric validation cannot verify either. Records without illustration data render the current text guide. Keep the web illustrations out of the print case card for the first release so the existing one-page guide remains usable on Letter and A4.

Tomatillo is the first illustrated record and CuNiFe is the reuse check. The Relay layout also renders on the `REX26001` example page. Coupeville A, B, and C follow the reference photo order and preview reusable templates for future builds. Verify each future instrument’s installed pickup, knob, and switch assignments when applying a template to its serial record. Keep the serial page and print route under the [existing unlisted-record policy](../../architecture/site-organization.md#serialized-instruments).

## Review and acceptance

- Render all five control templates across the four outlines. Compare the S-Type blade and mini-toggle, Relay’s double cutaway and staggered controls, both Coupeville switch locations, and the PRS blade and knobs against their references. Verify a single marker per physical control, visible pickup variants, and clean leaders at desktop and phone widths.
- Verify each marker focuses and highlights its own entry with touch, mouse, and keyboard. Check the already-visible and off-screen cases, repeat activation, browser history, the JavaScript-disabled link, and reduced motion. Confirm all descriptions stay available after selection.
- Check that the two S-Type records can use the same physical template while describing different mini-toggle effects. Check that a switched pot and a six-position rotary selector each map to one illustrated marker with all their states listed.
- Verify invalid illustration data fails validation even on an unpublished record or a preview fixture. Verify a guitar without illustration data and an amplifier still render their guides, and confirm print cards remain readable on one page at Letter and A4.
