import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MyBreadcrumbs } from '@/components/doc/doc-page';
import { voiceLabEnabled } from '@/lib/voice-lab/preview';
import { VoiceLab } from './voice-lab';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Guitar Voice Lab',
    description: 'Compare pickup, control and loading changes against the Relay Lipstick reference circuit.',
    robots: { index: false, follow: false },
};

export default function VoiceLabPage() {
    if (!voiceLabEnabled()) notFound();
    return (
        <main className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-20 pt-8 sm:px-8">
            <MyBreadcrumbs items={[{ href: '/guitars', label: 'Guitars' }, { href: '/guitars/tools', label: 'Tools' }, { label: 'Voice Lab' }]} />
            <VoiceLab />
        </main>
    );
}
