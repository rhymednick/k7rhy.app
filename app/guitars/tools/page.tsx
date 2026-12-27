import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { MyBreadcrumbs } from '@/components/doc/doc-page';
import { guitarTools, guitarToolsDescription, guitarToolsPath, guitarToolsTitle } from '@/config/guitar-tools';
import { formatPriceRange, getShopProductsByHandle } from '@/lib/shop/catalog';
import { voiceLabPath } from '@/lib/voice-lab/model';
import { voiceLabEnabled } from '@/lib/voice-lab/preview';

const canonical = `https://k7rhy.app${guitarToolsPath}`;
export const revalidate = 300;
export const metadata: Metadata = {
    title: guitarToolsTitle,
    description: guitarToolsDescription,
    alternates: { canonical },
    openGraph: { title: guitarToolsTitle, description: guitarToolsDescription, url: canonical },
};

export default async function GuitarToolsPage() {
    const products = await getShopProductsByHandle(guitarTools.map(({ handle }) => handle));

    return (
        <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 pb-24 pt-8 md:px-8">
            <MyBreadcrumbs items={[{ href: '/guitars', label: 'Guitars' }, { label: guitarToolsTitle }]} />
            <header className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{guitarToolsTitle}</h1>
                <p className="max-w-xl text-muted-foreground">{guitarToolsDescription}</p>
            </header>
            {voiceLabEnabled() && (
                <section className="rounded-xl border bg-card p-5" aria-labelledby="voice-lab">
                    <h2 id="voice-lab" className="text-lg font-semibold">
                        <Link className="underline underline-offset-4" href={voiceLabPath}>
                            Guitar Voice Lab
                        </Link>
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">Simulate pickup and component changes against documented Relay and Coupeville circuits.</p>
                </section>
            )}
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {guitarTools.map((tool) => {
                    const product = products.get(tool.handle);
                    const image = product?.image ?? tool.renders[0];
                    return (
                        <li key={tool.handle} className="flex flex-col overflow-hidden rounded-xl border bg-card">
                            <div className="relative aspect-[16/9] border-b bg-muted">
                                <Image src={image.url} alt={image.alt} fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-contain" />
                            </div>
                            <div className="space-y-3 p-5">
                                {(!product?.image || /preproduction render/i.test(image.alt)) && <p className="text-xs text-muted-foreground">Preproduction render</p>}
                                <h2 className="text-lg font-semibold">
                                    <Link className="underline-offset-4 hover:underline focus-visible:underline" href={tool.path}>
                                        {tool.title}
                                    </Link>
                                </h2>
                                <p className="text-sm text-muted-foreground">{tool.summary}</p>
                                {product ? (
                                    <p className="text-sm font-medium">
                                        {formatPriceRange(product)} · {product.available ? 'Available to order' : 'Unavailable to order'}
                                    </p>
                                ) : (
                                    <p className="text-sm font-medium">{tool.prelaunchStatus}</p>
                                )}
                                <Link className="text-sm font-medium underline underline-offset-4" href={tool.guide}>
                                    Measurement guide
                                </Link>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </main>
    );
}
