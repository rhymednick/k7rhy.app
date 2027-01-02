import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound, redirect } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { InstrumentCaseCard } from '@/components/instrument/instrument-case-card';
import { instrumentPrintMdxComponents } from '@/components/instrument/instrument-mdx-components';
import { PrintInstrumentSpec } from '@/components/instrument/instrument-print-spec';
import { PrintCaseCardControls } from '@/components/instrument/print-case-card-controls';
import { getInstrument, getInstrumentStaticParams } from '@/lib/instruments/records';
import { resolveInstrumentRequest } from '@/lib/instruments/route-resolution';
import { normalizeInstrumentSerial } from '@/lib/instruments/serial';
import { isInstrumentPublished } from '@/lib/instruments/visibility';
import { privateInstrumentRobots } from '../../instrument-metadata';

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

    if (!record || !isInstrumentPublished(record) || !record.completed) return { robots: privateInstrumentRobots };

    return {
        title: `Case card · ${record.name} · ${serial} | K7RHY`,
        robots: privateInstrumentRobots,
    };
}

export default async function InstrumentPrintPage({ params }: Props) {
    const { serial: input } = await params;
    const resolution = resolveInstrumentRequest(input, process.env.NODE_ENV, getInstrument);

    if (resolution.kind === 'redirect') redirect(`${resolution.location}/print`);
    if (resolution.kind === 'not-found') notFound();
    const { record } = resolution;
    if (!record.completed) notFound();
    const printComponents = {
        ...instrumentPrintMdxComponents,
        InstrumentSpec: ({ children }: { children: ReactNode }) => <PrintInstrumentSpec illustration={record.controlIllustration}>{children}</PrintInstrumentSpec>,
    };

    return (
        <main>
            <PrintCaseCardControls />
            <InstrumentCaseCard record={record}>
                <div className="instrument-print-mdx">
                    <MDXRemote source={record.content} components={printComponents} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
                </div>
            </InstrumentCaseCard>
        </main>
    );
}
