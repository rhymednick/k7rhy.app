import type { Metadata } from 'next';
import { ModularControlGuide } from '@/components/features/modular-control-guide';

export const metadata: Metadata = {
    title: 'Modular Volume Control | K7RHY',
    description: 'Configurable treble bleed for passive guitar volume controls.',
    alternates: { canonical: 'https://k7rhy.app/volume' },
    robots: { index: false, follow: false },
};

export default function Page() {
    return <ModularControlGuide module="volume" />;
}
