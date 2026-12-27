import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MyBreadcrumbs } from '@/components/doc/doc-page';
import { voiceLabEnabled } from '@/lib/voice-lab/preview';
import { circuitIds } from '@/lib/voice-lab/model';
import { VoiceLab } from './voice-lab';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Guitar Voice Lab',
    description: 'Compare pickup, control and loading changes against documented Relay and Coupeville circuits.',
    robots: { index: false, follow: false },
};

export default async function VoiceLabPage({ searchParams }: { searchParams: Promise<{ circuit?: string }> }) {
    if (!voiceLabEnabled()) notFound();
    const { circuit } = await searchParams;
    const initialModel = circuitIds.find((id) => id === circuit) ?? 'relay-lipstick';
    return (
        <main className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-20 pt-8 sm:px-8">
            <MyBreadcrumbs items={[{ href: '/guitars', label: 'Guitars' }, { href: '/guitars/tools', label: 'Tools' }, { label: 'Voice Lab' }]} />
            <VoiceLab key={initialModel} initialModel={initialModel} />
        </main>
    );
}
