import type { Metadata } from 'next';
import Link from 'next/link';
import { MyBreadcrumbs } from '@/components/doc/doc-page';
import { ShopBuyButton } from '@/components/shop/shop-buy-button';
import { ShopGallery } from '@/components/shop/shop-gallery';
import { PickupResistanceBenchExample } from '@/components/tools/pickup-resistance-bench-example';
import { Button } from '@/components/ui/button';
import { guitarToolsPath, guitarToolsTitle, pickupResistanceLead as tool } from '@/config/guitar-tools';
import { formatPriceRange, getShopProductsByHandle } from '@/lib/shop/catalog';

const canonical = `https://k7rhy.app${tool.path}`;
export const revalidate = 300;
export const metadata: Metadata = {
    title: tool.title,
    description: tool.summary,
    alternates: { canonical },
    openGraph: { title: tool.title, description: tool.summary, url: canonical, images: [{ ...tool.renders[0], url: `https://k7rhy.app${tool.renders[0].url}` }] },
};

const design = [
    ['Instrument end', '6.35 mm (¼-inch) mono TS plug'],
    ['Meter end', 'Red and black 4 mm banana plugs with retractable insulating sleeves'],
    ['Connections', 'Red plug to tip. Black plug to sleeve. Both leads use black wire.'],
    ['Cable', 'Flexible stranded wire. Target length 50–60 cm, pending final assembly.'],
    ['What’s included', 'One passive test lead. Supply your own multimeter.'],
];

export default async function PickupResistanceLeadPage() {
    const product = (await getShopProductsByHandle([tool.handle])).get(tool.handle);
    const usesShopifyImages = Boolean(product?.images.length);
    const images = product?.images.length ? product.images : tool.renders;
    const structuredData =
        product && product.priceMin === product.priceMax
            ? {
                  '@context': 'https://schema.org',
                  '@type': 'Product',
                  name: product.title,
                  description: tool.summary,
                  image: product.image?.url,
                  offers: {
                      '@type': 'Offer',
                      price: product.priceMin,
                      priceCurrency: product.currency,
                      availability: product.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                      url: product.url,
                  },
              }
            : null;

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 pb-24 pt-8 md:px-8 lg:gap-9">
            <MyBreadcrumbs items={[{ href: '/guitars', label: 'Guitars' }, { href: guitarToolsPath, label: guitarToolsTitle }, { label: tool.title }]} />
            {structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />}
            <div className="grid gap-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12">
                <header className="space-y-3">
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{tool.title}</h1>
                    <p className="max-w-md text-base leading-relaxed text-muted-foreground">Sanity-check passive pickup wiring at the output jack.</p>
                </header>
                <figure className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
                    <ShopGallery images={images} aspect="landscape" />
                    {(!usesShopifyImages || images.some(({ alt }) => /preproduction render/i.test(alt))) && <figcaption className="mt-2 text-sm text-muted-foreground">Preproduction render</figcaption>}
                </figure>
                <div className="space-y-4 lg:col-start-1">
                    <p className="max-w-md leading-relaxed text-muted-foreground">Compare switch positions after a rewire, check a coil split, or track down a short or intermittent connection.</p>
                    {product ? (
                        <p className="font-semibold">
                            {formatPriceRange(product)}
                            {!product.available && ' · Unavailable to order'}
                        </p>
                    ) : (
                        <p className="text-sm font-medium">{tool.prelaunchStatus}</p>
                    )}
                    {product?.available && <ShopBuyButton handle={product.handle} url={product.url} categoryHref="/shop/tools-test-equipment" label="Order on Shopify" />}
                    {product && !product.available && (
                        <Button asChild variant="outline">
                            <Link href={product.url}>View on Shopify</Link>
                        </Button>
                    )}
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link href={tool.guide}>Read the measurement guide</Link>
                        </Button>
                        <Button asChild variant="ghost">
                            <Link href={`${tool.guide}#calculator`}>Check your wiring</Link>
                        </Button>
                    </div>
                </div>
            </div>
            <section aria-labelledby="hookup" className="max-w-4xl space-y-3">
                <h2 id="hookup" className="scroll-mt-24 text-2xl font-semibold tracking-tight">
                    How it connects
                </h2>
                <PickupResistanceBenchExample />
                <p className="rounded-lg border bg-card p-3 text-sm leading-relaxed">
                    <strong>Check your meter’s fit.</strong> This lead uses 4 mm banana plugs. Check the depth and spacing of your meter’s COM and V/Ω sockets. Leave the A or 10A socket empty.
                </p>
            </section>
            <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                <section className="space-y-3 rounded-xl border bg-card p-5">
                    <h2 className="text-xl font-semibold">Planned specifications</h2>
                    <dl className="divide-y text-sm">
                        {design.map(([label, value]) => (
                            <div key={label} className="grid gap-1 py-2 sm:grid-cols-[9rem_1fr]">
                                <dt className="font-medium">{label}</dt>
                                <dd className="text-muted-foreground">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
                <section className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-50">
                    <h2 className="text-xl font-semibold">Safety</h2>
                    <p>
                        <strong>Use only for resistance measurements on disconnected, unpowered passive guitars and basses.</strong> Keep the lead away from mains, amplifiers, and other powered equipment. Use purpose-rated leads for general electrical work or voltage measurements. This assembly has no CAT measurement rating.
                    </p>
                </section>
            </div>
        </main>
    );
}
