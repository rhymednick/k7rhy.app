import type { Metadata } from 'next';
import { ModularControlGuide } from '@/components/features/modular-control-guide';

export const metadata: Metadata = {
    title: 'Modular Tone Control | K7RHY',
    description: 'Selectable capacitance for passive guitar tone controls.',
    alternates: { canonical: 'https://k7rhy.app/tone' },
    robots: { index: false, follow: false },
};

export default function Page() {
    return <ModularControlGuide module="tone" />;
}
