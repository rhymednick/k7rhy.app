import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { DocIndexCard, DocIndexItemType } from '@/components/doc/doc-index-card';
import { PageHero } from '@/components/shared/page-hero';
import { Guitar, Gauge, Zap } from 'lucide-react';
import { guitarToolsDescription, guitarToolsPath, guitarToolsTitle } from '@/config/guitar-tools';
import { pedalGuides } from '@/config/pedal-guides';
import { voiceLabPath } from '@/lib/voice-lab/model';
import { voiceLabEnabled } from '@/lib/voice-lab/preview';

export default function GuitarsPage() {
    return (
        <main className="flex min-h-screen flex-col gap-10 px-4 pb-24 pt-8 md:px-12 lg:px-20">
            <PageHero
                badge="Guitars"
                title="Instruments, platforms, and experiments in tone."
                description="Explore current and future K7RHY guitar platforms, build documentation, and available instruments."
                actions={
                    <Button asChild>
                        <Link href="/shop/guitars">Shop guitars</Link>
                    </Button>
                }
            />
            <DocIndexCard
                title="Guitar Platforms"
                description="Each platform gathers its own design story, voicings, parts, wiring, and build guidance."
                icon={Guitar}
                items={[
                    { title: 'Relay', href: '/guitars/relay', description: 'A modular 3D-printed guitar platform with distinct voicings and an open build process.', type: DocIndexItemType.Internal },
                    { title: 'Coupeville', href: '/guitars/coupeville', description: 'Hand-built instruments organized around distinct voices and playing styles.', type: DocIndexItemType.Internal },
                ]}
            />
            <DocIndexCard title="Modular Guitar Electronics" description="Independent passive controls for guitar builders and retrofits." icon={Zap} items={[{ title: 'Modular Tone Control', href: '/tone', description: 'Selectable tone capacitance, installation and wiring guide.', type: DocIndexItemType.Internal }, { title: 'Modular Volume Control', href: '/volume', description: 'Configurable treble bleed, installation and wiring guide.', type: DocIndexItemType.Internal }]} />
            <DocIndexCard title="Amplifiers" description="Guitar amplifier designs and controls." icon={Zap} items={[{ title: 'Loom', href: '/guitars/amplifiers/loom', description: 'A 5E3-inspired tube amplifier head with a three-position Response switch and Parallel / Cascade switching.', type: DocIndexItemType.Internal }]} />
            <DocIndexCard title={guitarToolsTitle} icon={Gauge} items={[{ title: 'Browse tools', href: guitarToolsPath, description: guitarToolsDescription, type: DocIndexItemType.Internal }, ...(voiceLabEnabled() ? [{ title: 'Guitar Voice Lab', href: voiceLabPath, description: 'Compare pickup and component changes against documented Relay and Coupeville circuits.' }] : [])]} />
            <DocIndexCard title="Pedals" description="Build guides for guitar effects pedals on stripboard." icon={Zap} items={pedalGuides} />
        </main>
    );
}
