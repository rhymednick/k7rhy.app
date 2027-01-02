# Guitar control illustrations for serial records

2026-12-31 · Approved. Implemented for Tomatillo and CuNiFe in the web record.

Use recognizable front-view guitar body shapes, accurate control placement, and simplified finishes and hardware. The drawing helps a player find the controls described in the serial record. Check the placement against a photograph of the individual guitar or another verified source before using the drawing as an owner reference.

The first review sketches use the [Tomatillo S-Type record](../../content/instruments/STR26001.mdx) and the [Relay Lipstick example record](../../content/instruments/REX26001.mdx). The owner confirmed that Relay uses its own double-cutaway shape. Use the [Relay Flex cap](../../public/images/relay/Cap.2.png) for the Relay silhouette and as a starting point for control placement. This supersedes the first sketch, which used the Coupeville outline and angled control plate from the example record's linked Rainbow Telecaster photograph.

The [site architecture decision](../superpowers/specs/2026-07-26-site-information-architecture-design.md#instrument-serial-namespaces) identifies `REX26001` as a fictional example. Its MDX supplies the pickup configuration and control functions for the sketch. The exact selector mount and control positions for an individual Relay Lipstick still need verification.

The owner approved the corrected Relay sketch and added Coupeville as a third body family for review. Three owner photos (`IMG_3239`, `IMG_3237`, and `IMG_3236`) show the offset Coupeville outline with different pickup combinations and control arrangements. Review one shared body outline with a choice of an upper-left toggle or a lower-right blade and with the lower-right controls positioned per build. Use the photos for physical placement and verified serial records for electrical functions. The example letters in the sketches are review labels.

The owner asked to move the S-Type blade inward toward the knobs during web review. The shared S-Type template applies the correction to Tomatillo and CuNiFe. Review the Relay and Coupeville placements in the development-only `/sn/illustration-preview` guide before mapping them to serial records.

The owner accepted the revised S-Type blade location and the Relay preview. For Coupeville A and C, use one shared set of control positions. Move the upper-left selector toward the body edge and spread out the three lower-right knobs, with the middle knob staggered toward the outer edge. This supersedes the separate A and C knob offsets in the first web previews and the straight knob arrangement in the second preview. The revised Coupeville placement is ready for review.

After review, reduce that stagger to about one-third to two-fifths of a knob diameter from the line between the top and bottom knob centers. This is a visual estimate from the oblique photos of A and C, so it guides the shared drawing without setting a drilling dimension.

The owner approved the revised placement. The Relay layout is implemented on the `REX26001` example page using its documented example functions. The owner clarified that Coupeville A, B, and C are template previews for future use. This supersedes the plan to match those previews to existing serial records. Coupeville B uses volume, pickup selector, and tone as its preview functions. Bind pickup artwork and control functions from the record of each future instrument when adopting a template.

2027-01-01 · Implemented. The [Golden Mini ProBucker Coupeville](../../content/instruments/CVL26002.mdx) uses the Coupeville A mounting positions. The owner specified an upper-left pickup selector and, down the right side, volume, tone, and a three-position Gold Foil mini-toggle in the lowest slot. The [PRS SE Custom 24](../../content/instruments/PRS26001.mdx) has its own outline and template based on the [front reference photo](../../public/images/instruments/PRS26001/front.jpg). From top to bottom, the right side has volume, an outboard blade selector, and push-pull tone. The existing record supplies the functions and switch states for each drawing.

2027-01-01 · Implemented. The owner rotated the Golden Mini ProBucker Coupeville’s bridge pickup 180°. Apply that rotation to the bridge pickup in this serial record’s illustration.

This decision adds illustration guidance to the [serialized instrument design](../superpowers/specs/2026-06-19-instrument-records-design.md#web-record-experience). The [approved feature spec](../superpowers/specs/2026-12-31-illustrated-serial-record-controls-design.md) defines numbering, interaction, template coverage, and print scope.

2027-01-01 · Approved for case cards. Reuse each record’s verified control illustration and marker numbering in a static diagram with a printed legend. Keep the compact voice and control map and one-page Letter and A4 layout. This supersedes the first release’s web-only scope. Records awaiting a verified illustration continue to use their existing case-card content.
