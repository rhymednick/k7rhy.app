import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { IllustratedControlGuide } from '@/components/instrument/illustrated-control-guide';
import { InstrumentControlTitle } from '@/components/instrument/instrument-control-title';
import { getInstrument } from '@/lib/instruments/records';
import { privateInstrumentRobots } from '../instrument-metadata';
import { buildLayoutPreview, layoutPreviews } from './layouts';

export const metadata: Metadata = { title: 'Guitar control layout preview', robots: privateInstrumentRobots };

export default async function IllustrationPreviewPage({ searchParams }: { searchParams: Promise<{ layout?: string | string[] }> }) {
    if (process.env.NODE_ENV !== 'development') notFound();

    const { layout = 'relay-lipstick' } = await searchParams;
    const preview = layoutPreviews.find(({ id }) => id === layout);
    if (!preview && layout !== 's-type') notFound();

    const illustration = preview ? buildLayoutPreview(preview) : getInstrument('STR26001')?.controlIllustration;
    if (!illustration) notFound();

    return (
        <main className="container mx-auto max-w-5xl space-y-5 px-4 py-8 md:px-8">
            <h1 className="text-3xl font-semibold tracking-tight">Guitar control layouts</h1>
            <nav aria-label="Layout previews" className="flex flex-wrap gap-2">
                {[...layoutPreviews, { id: 's-type', name: 'S-Type' }].map(({ id, name }) => (
                    <Link key={id} href={`?layout=${id}`} aria-current={id === layout ? 'page' : undefined} className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700 aria-[current=page]:border-sky-700 aria-[current=page]:bg-sky-100 aria-[current=page]:text-sky-950 dark:aria-[current=page]:border-sky-300 dark:aria-[current=page]:bg-sky-950 dark:aria-[current=page]:text-sky-100">
                        {name}
                    </Link>
                ))}
            </nav>
            <section className="space-y-5 rounded-2xl border bg-card p-5 md:p-6">
                <div className="space-y-1">
                    <h2 className="text-xl font-semibold">{preview?.name ?? 'S-Type · revised blade position'}</h2>
                    <p className="text-sm text-muted-foreground">{preview?.reference ?? 'The five-way blade sits farther inside the pickguard and closer to the knobs.'}</p>
                </div>
                <IllustratedControlGuide
                    key={preview?.id ?? 's-type'}
                    illustration={illustration}
                    entries={illustration.controls.map((marker) => ({
                        id: `control-${marker.slot}`,
                        content: (
                            <article className="rounded-xl border p-4">
                                <InstrumentControlTitle label={marker.label} marker={marker} />
                            </article>
                        ),
                    }))}
                />
            </section>
        </main>
    );
}
