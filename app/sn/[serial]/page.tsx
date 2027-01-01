import type { Metadata } from 'next';
import type { ComponentProps } from 'react';
import { notFound, redirect } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { InstrumentRecordPage } from '@/components/instrument/instrument-record-page';
import { instrumentMdxComponents } from '@/components/instrument/instrument-mdx-components';
import { InstrumentSpec } from '@/components/instrument/instrument-spec';
import { getInstrument, getInstrumentStaticParams } from '@/lib/instruments/records';
import { resolveInstrumentRequest } from '@/lib/instruments/route-resolution';
import { instrumentUrl, normalizeInstrumentSerial } from '@/lib/instruments/serial';
import { isInstrumentPublished } from '@/lib/instruments/visibility';
import { privateInstrumentRobots } from '../instrument-metadata';

interface Props {
    params: Promise<{ serial: string }>;
}

export function generateStaticParams() {
    return getInstrumentStaticParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { serial: input } = await params;
    const serial = normalizeInstrumentSerial(input);
    const record = getInstrument(serial);

    if (!record || !isInstrumentPublished(record)) return { robots: privateInstrumentRobots };

    return {
        title: `${record.name} · ${serial} | K7RHY`,
        description: record.theme,
        alternates: { canonical: instrumentUrl(serial) },
        robots: privateInstrumentRobots,
    };
}

export default async function InstrumentPage({ params }: Props) {
    const { serial: input } = await params;
    const resolution = resolveInstrumentRequest(input, process.env.NODE_ENV, getInstrument);

    if (resolution.kind === 'redirect') redirect(resolution.location);
    if (resolution.kind === 'not-found') notFound();
    const { record } = resolution;
    const components = record.controlIllustration ? { ...instrumentMdxComponents, InstrumentSpec: (props: ComponentProps<typeof InstrumentSpec>) => <InstrumentSpec {...props} illustration={record.controlIllustration} /> } : instrumentMdxComponents;

    return (
        <InstrumentRecordPage record={record}>
            <MDXRemote source={record.content} components={components} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
        </InstrumentRecordPage>
    );
}
