# Tools & Test Equipment

**Date and status** · 2026-12-10. Approved product family and first lead. Site and Shopify release approved on 2026-12-10. The hardware design is preproduction.

The owner asked for a place to sell practical guitar electronics tools alongside independent measurement guides. Tools & Test Equipment lives under Guitars and appears in Shop. The first item measures DC resistance through the output jack of an unpowered passive guitar or bass. Shopify owns price, stock, and checkout.

The owner specified black wire for both conductors, a $24 retail price, free shipping to the 48 contiguous states, and zero initial stock. These choices supersede the retail estimate in the original handoff. The owner selected the close-up preproduction render as the sole product image for the site and Shopify. The owner approved a bench illustration of the white CuNiFe S-Type as a hookup example in the product page and measurement guide, separate from the product gallery. The displayed reading is illustrative. The owner confirmed 4 mm banana plugs and approved up to 10 preorders with anticipated shipment on January 15, 2027. Shopify handles preorder allocation and checkout. Cable length, meter fit, and finished assembly still need confirmation.

## Wiring check workflow

On 2026-12-10 the owner approved a bench-first guide for someone working on passive guitar wiring. Start with individual output-jack readings and show ballparks for one, two, or three pickups, including series and parallel comparisons and a separate split and partial-split check. Keep volume-pot correction optional. The owner will check physical meter fit when the plugs arrive.

## Packaging insert

[Print the approved envelope insert](../packaging/guitar-pickup-resistance-test-lead-insert.pdf) on US Letter paper at Actual Size (100%). Cut along the borders for three 5 × 3 inch cards.

## Add a tool

1. Create its product in Shopify with the `tools-test-equipment` tag. The Shopify collection and the site Shop category use this tag. Set up any product-specific shipping before making the listing available.
2. Add its Shopify handle, title, short description, page and guide paths, and a preview image to [the guitar tools registry](../../config/guitar-tools.ts). Use the existing tool pages as the pattern. The registry supplies the Guitars index and lets the generic shop detail route forward visitors to the dedicated page.
3. Add the public product and stable guide routes under `app/guitars/tools/`. Keep purchase controls gated by Shopify availability. Product and guide routes enter the sitemap through the existing site build.

See [site organization](../architecture/site-organization.md) and the [listing runbook](../engineering/listing-runbook.md).
