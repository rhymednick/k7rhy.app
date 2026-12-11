import type { Metadata } from 'next';
import Link from 'next/link';
import { MyBreadcrumbs } from '@/components/doc/doc-page';
import { GuitarWiringCalculator, HumbuckerSplitCalculator } from '@/components/tools/guitar-wiring-calculator';
import { PickupResistanceBenchExample } from '@/components/tools/pickup-resistance-bench-example';
import { PickupResistanceCalculator } from '@/components/tools/pickup-resistance-calculator';
import { guitarToolsPath, guitarToolsTitle, pickupResistanceLead as tool } from '@/config/guitar-tools';

const title = 'Check guitar wiring at the output jack';
const description = 'Measure each pickup on its own, then compare switch positions to check series, parallel, and split wiring.';
const canonical = `https://k7rhy.app${tool.guide}`;
export const metadata: Metadata = {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
};

// Each row traces one continuous lead from the instrument output to the meter.
const connections = [
    { source: 'Jack tip → TS plug tip', plug: 'Red plug', input: 'V/Ω input', style: 'border-red-700 text-red-800' },
    { source: 'Jack sleeve → TS plug sleeve', plug: 'Black plug', input: 'COM input', style: 'border-slate-700 text-slate-800' },
];

const clues = [
    ['Near zero at full volume', 'Check for a short or a switch position that grounds the output.'],
    ['OL or unexpectedly high', 'Check the meter range, plug seating, and any open connection. The volume pot can still give a finite reading if a pickup path is open.'],
    ['Unstable reading with controls held steady', 'Check the jack, switch, and solder joints for intermittent contact.'],
];

const faq = [
    ['Will the lead fit my meter?', 'This lead uses 4 mm banana plugs. Check the depth and clearance around the COM and V/Ω sockets on your meter.'],
    ['Why are the actual readings different?', 'The volume pots and other resistors load the pickup, and switch positions can change the load. Also check you’re comparing the same control settings. Use the estimates to spot patterns, then trace the wiring if a result is unexpected.'],
    ['Can I use it with active electronics?', 'Use the lead only with unpowered passive instruments. Disconnecting the battery by itself may leave an active circuit open or capacitor-coupled.'],
    ['Can resistance tell me whether pickups are in phase?', 'A DC resistance reading cannot tell you the polarity or phase of the pickups.'],
];

export default function PickupResistanceGuidePage() {
    return (
        <main className="mx-auto w-full max-w-4xl space-y-7 px-4 pb-24 pt-8 md:px-8">
            <MyBreadcrumbs items={[{ href: '/guitars', label: 'Guitars' }, { href: guitarToolsPath, label: guitarToolsTitle }, { href: tool.path, label: 'Test Lead' }, { label: 'Measurement guide' }]} />
            <header className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
                <p className="text-lg text-muted-foreground">{description}</p>
            </header>
            <nav aria-label="In this guide" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium underline underline-offset-4">
                <a href="#connections">Connect and measure</a>
                <a href="#calculator">Check wiring</a>
                <a href="#interpretation">Interpret readings</a>
                <a href="#faq">FAQ</a>
            </nav>

            <aside aria-label="Safety" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-50">
                <strong>Disconnect the instrument from all powered equipment.</strong> This lead is for resistance measurements on unpowered passive instruments only. Keep it away from voltage measurements, mains, amplifier servicing, and general electrical work. The assembly has no CAT measurement rating.
            </aside>

            <article className="space-y-9 leading-relaxed [&>section]:space-y-4">
                <section aria-labelledby="connections">
                    <h2 id="connections" className="scroll-mt-24 border-b pb-2 text-2xl font-semibold tracking-tight">
                        Connect and measure
                    </h2>
                    <PickupResistanceBenchExample />
                    <figure className="my-5 overflow-hidden rounded-lg border border-slate-600 bg-white text-slate-900">
                        <figcaption className="border-b border-slate-600 bg-sky-50 px-4 py-3 font-semibold">Connection diagram · Multimeter set to Ω</figcaption>
                        <div className="grid grid-cols-2 border-b border-slate-400 bg-sky-50/70 text-sm font-semibold">
                            <div className="border-r border-slate-400 px-3 py-2">1. Guitar or bass output</div>
                            <div className="px-3 py-2">2. Multimeter sockets</div>
                        </div>
                        {connections.map(({ source, plug, input, style }) => (
                            <div key={plug} className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 border-b border-slate-300 px-3 py-3 text-sm last:border-b-0 sm:gap-x-3">
                                <span className="font-medium">{source}</span>
                                <span aria-hidden="true" className="text-slate-600">
                                    →
                                </span>
                                <span className={`w-fit rounded border px-2 py-1 font-semibold ${style}`}>
                                    {plug} → {input}
                                </span>
                            </div>
                        ))}
                    </figure>
                    <ol className="list-decimal space-y-2 pl-6 marker:font-semibold">
                        <li>Disconnect the passive instrument from all other equipment.</li>
                        <li>Plug black into COM and red into V/Ω. Select resistance (Ω). If your meter is manual-ranging, start at 200 kΩ if available.</li>
                        <li>Turn volume and tone to maximum. Plug the silver connector into the guitar’s output jack.</li>
                        <li>Select one pickup at a time. Let each reading settle, then enter it below. Keep the controls in the same positions when you measure combinations.</li>
                    </ol>
                </section>

                <section aria-labelledby="calculator">
                    <h2 id="calculator" className="scroll-mt-24 border-b pb-2 text-2xl font-semibold tracking-tight">
                        Check series, parallel, and splits
                    </h2>
                    <GuitarWiringCalculator />
                    <details className="rounded-lg border p-4">
                        <summary className="cursor-pointer font-semibold">Check a humbucker split or partial split</summary>
                        <div className="mt-4">
                            <HumbuckerSplitCalculator />
                        </div>
                    </details>
                    <details className="rounded-lg border p-4">
                        <summary className="cursor-pointer font-semibold">Optional volume-pot correction</summary>
                        <div className="mt-4 space-y-3">
                            <p className="text-sm">Skip this if you’re comparing switch positions. Use it to estimate unloaded pickup resistance when volume is at maximum and you know the single parallel load, with no other DC paths.</p>
                            <PickupResistanceCalculator />
                        </div>
                    </details>
                </section>

                <section aria-labelledby="interpretation">
                    <h2 id="interpretation" className="scroll-mt-24 border-b pb-2 text-2xl font-semibold tracking-tight">
                        Interpret readings
                    </h2>
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead className="bg-muted">
                                <tr>
                                    <th scope="col" className="p-3">
                                        What you see
                                    </th>
                                    <th scope="col" className="p-3">
                                        What to check
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {clues.map(([reading, interpretation]) => (
                                    <tr key={reading}>
                                        <th scope="row" className="w-2/5 p-3 align-top font-medium">
                                            {reading}
                                        </th>
                                        <td className="p-3 align-top text-muted-foreground">{interpretation}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section aria-labelledby="faq">
                    <h2 id="faq" className="scroll-mt-24 border-b pb-2 text-2xl font-semibold tracking-tight">
                        Frequently asked questions
                    </h2>
                    {faq.map(([question, answer]) => (
                        <details key={question} className="my-2 rounded-lg border px-4 py-2">
                            <summary className="cursor-pointer font-medium">{question}</summary>
                            <p className="mt-2 text-muted-foreground">{answer}</p>
                        </details>
                    ))}
                </section>
                <p>
                    <Link href={tool.path} className="font-medium underline underline-offset-4">
                        Guitar Pickup Resistance Test Lead
                    </Link>
                </p>
            </article>
        </main>
    );
}
