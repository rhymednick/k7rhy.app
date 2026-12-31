import Link from 'next/link';
import Image from 'next/image';
import fs from 'node:fs';
import path from 'node:path';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { MyBreadcrumbs } from '@/components/doc/doc-page';

type Module = 'tone' | 'volume';

const toneSettings = Array.from({ length: 16 }, (_, index) => {
    const switches = index.toString(2).padStart(4, '0');
    const capacitance = 10 + [...switches].reduce((sum, bit, i) => sum + Number(bit) * [2, 3, 12, 20][i], 0);
    return { switches, capacitance };
}).sort((a, b) => a.capacitance - b.capacitance);

const commonToneValues = [10, 15, 22, 33, 47];
const resistanceSettings = [
    ['00', '330'],
    ['01', '150'],
    ['10', '248'],
    ['11', '68'],
];
const capacitanceSettings = [
    ['00', '680'],
    ['01', '1680'],
    ['10', '1000'],
    ['11', '2000'],
];
const volumeStartingPoints = [
    ['250 kΩ', '1110', '68 kΩ'],
    ['500 kΩ', '0110', '150 kΩ'],
    ['1 MΩ', '0010', '330 kΩ'],
];

function SwitchState({ value }: { value: string }) {
    return (
        <span className="inline-flex gap-1 font-mono" role="img" aria-label={[...value].map((bit) => (bit === '1' ? 'ON' : 'OFF')).join(', ')}>
            {[...value].map((bit, index) => (
                <span key={index} className={bit === '1' ? 'rounded border border-primary bg-primary px-2 py-0.5 text-primary-foreground' : 'rounded border bg-muted px-2 py-0.5 text-muted-foreground'}>
                    {bit}
                </span>
            ))}
        </span>
    );
}

function SettingsTable({ heading, rows }: { heading: string; rows: string[][] }) {
    return (
        <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-sm">
                <thead className="bg-muted">
                    <tr>
                        <th scope="col" className="px-4 py-3">Switches</th>
                        <th scope="col" className="px-4 py-3">{heading}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([state, value]) => (
                        <tr key={state} className="border-t">
                            <td className="px-4 py-2"><SwitchState value={state} /></td>
                            <td className="px-4 py-2 tabular-nums">{value}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function ToneSettings() {
    return (
        <section className="space-y-4" aria-labelledby="settings">
            <h2 id="settings" className="text-2xl font-semibold">Choose your tone capacitance</h2>
            <p className="text-muted-foreground">A 10 nF capacitor is always in circuit between CCW and CAP. Turning on T1, T2, T3 or T4 adds 2, 3, 12 or 20 nF respectively. A larger capacitance generally makes the rolled-down tone darker; the actual response depends on the pickups, pots and cable.</p>
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                {toneSettings.filter(({ capacitance }) => commonToneValues.includes(capacitance)).map(({ capacitance, switches }) => (
                    <div key={capacitance} className="space-y-2 rounded-lg border bg-card p-3">
                        <p className="text-lg font-semibold tabular-nums">{capacitance} nF</p>
                        <SwitchState value={switches} />
                    </div>
                ))}
            </div>
            <p className="text-sm text-muted-foreground">Five familiar starting values. Use 22 nF as a starting point if you are unsure.</p>
            <details className="rounded-lg border p-4">
                <summary className="cursor-pointer font-medium">All 16 capacitance settings (T1–T4)</summary>
                <div className="mt-3">
                    <SettingsTable heading="Nominal capacitance" rows={toneSettings.map(({ switches, capacitance }) => [switches, `${capacitance} nF`])} />
                </div>
            </details>
        </section>
    );
}

function VolumeSettings() {
    return (
        <section className="space-y-4" aria-labelledby="settings">
            <h2 id="settings" className="text-2xl font-semibold">Configure the treble bleed</h2>
            <p className="text-muted-foreground">The board provides a series resistor-capacitor network between W and TB. A treble bleed can help retain high frequencies when the volume is reduced. V1 and V2 select resistance; V3 and V4 select capacitance independently.</p>
            <h3 className="text-lg font-semibold">Starting settings by volume pot</h3>
            <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-sm">
                    <thead className="bg-muted">
                        <tr>
                            <th scope="col" className="px-4 py-3">Volume pot</th>
                            <th scope="col" className="px-4 py-3">V1–V4</th>
                            <th scope="col" className="px-4 py-3">Resistance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {volumeStartingPoints.map(([pot, state, resistance]) => (
                            <tr key={pot} className="border-t">
                                <th scope="row" className="px-4 py-2 font-medium">{pot}</th>
                                <td className="px-4 py-2"><SwitchState value={state} /></td>
                                <td className="px-4 py-2">{resistance}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-sm text-muted-foreground">All three starting points use 1,000 pF. These are initial settings to audition, not universal recommendations.</p>
            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <h3 className="font-semibold">V1–V2 · Resistance</h3>
                    <SettingsTable heading="Nominal resistance" rows={resistanceSettings.map(([bits, value]) => [bits, `${value} kΩ`])} />
                </div>
                <div className="space-y-2">
                    <h3 className="font-semibold">V3–V4 · Capacitance</h3>
                    <SettingsTable heading="Nominal capacitance" rows={capacitanceSettings.map(([bits, value]) => [bits, `${Number(value).toLocaleString('en-US')} pF`])} />
                </div>
            </div>
            <p className="text-sm text-muted-foreground">The four DIP switches adjust component values; they do not select treble-bleed topology or switch the network off. TB is exposed separately for the selected guitar wiring, including optional external switching.</p>
        </section>
    );
}

const diagramDescriptions = {
    'volume-direct': 'Volume terminal connection map for conventional Direct or Off treble bleed',
    'tone-direct': 'Standalone tone terminal connection map with W connected to BUS and CAP and SH grounded',
    reactive: 'Independent volume and tone modules wired to a three-position external switch for Direct, Off and Reactive',
} as const;

function WiringDiagram({ name }: { name: keyof typeof diagramDescriptions }) {
    const image = `/modular-controls/${name}.svg`;
    return (
        <figure className="not-prose space-y-2 overflow-hidden rounded-xl border bg-card">
            <Image src={image} width={1440} height={920} unoptimized alt={diagramDescriptions[name]} className="h-auto w-full" />
            <figcaption className="flex flex-wrap justify-between gap-2 border-t px-3 py-2 text-sm text-muted-foreground">
                <span>Rev 09 · terminal wiring reference</span>
                <span className="flex gap-4">
                    <a className="font-medium underline underline-offset-4" href={image} target="_blank" rel="noreferrer">Full size</a>
                    <a className="font-medium underline underline-offset-4" href={image} download>Download SVG</a>
                </span>
            </figcaption>
        </figure>
    );
}

function GuideContent({ file }: { file: 'install' | 'volume-wiring' | 'tone-wiring' | 'reactive-wiring' | 'checks' }) {
    const source = fs.readFileSync(path.join(process.cwd(), 'content', 'modular-controls', `${file}.mdx`), 'utf-8');
    return (
        <div className="prose prose-sm max-w-none dark:prose-invert sm:prose-base prose-h2:scroll-mt-24 prose-h3:scroll-mt-24 prose-table:text-sm [&_table]:w-full">
            <MDXRemote source={source} components={{ WiringDiagram }} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
        </div>
    );
}

export function ModularControlGuide({ module }: { module: Module }) {
    const tone = module === 'tone';
    const title = tone ? 'Modular Tone Control' : 'Modular Volume Control';
    const terminals = tone ? ['CW', 'W', 'W', 'CCW', 'CAP', 'SH'] : ['CW', 'CW', 'W', 'CCW', 'TB', 'SH'];
    const otherLink = tone ? '/volume' : '/tone';
    return (
        <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-9 px-4 pb-24 pt-8 sm:px-8">
            <MyBreadcrumbs items={[{ href: '/guitars', label: 'Guitars' }, { label: title }]} />
            <header className="space-y-4">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
                <p className="max-w-2xl text-lg text-muted-foreground">
                    {tone ? 'Choose the capacitance of a passive guitar tone control without replacing or resoldering capacitors.' : 'Tune the treble-bleed network of a passive guitar volume control without replacing or resoldering components.'}
                </p>
                <p className="text-sm text-muted-foreground">K7RHY modular passive electronics · Board revision 09</p>
                <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <figure className="overflow-hidden rounded-xl border bg-card">
                        <Image src={`/modular-controls/${module}-concept.jpg`} width={1400} height={1186} alt={`Concept photo of the modular ${module} control, generated from Rev 09 geometry; not a production photo`} className="h-auto w-full" priority />
                        <figcaption className="px-3 py-2 text-xs text-muted-foreground">Concept photo · not a production photograph.</figcaption>
                    </figure>
                    <div className="space-y-4">
                        <aside className="rounded-lg border bg-muted/40 p-4 text-sm" aria-label="Guide status">
                            <strong>Pre-release reference.</strong> The first production boards have not yet completed physical and electrical validation. The installation and wiring guides describe the intended design; no preorders.
                        </aside>
                        <p className="text-sm">Retrofit module with screw terminal. Potentiometer, mounting hardware and optional external switch not included.</p>
                        <Link href={`https://shop.k7rhy.app/products/modular-${module}-control`} className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">View product in shop</Link>
                        <nav aria-label="In this guide" className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium underline underline-offset-4">
                            <a href="#terminals">Terminals</a>
                            <a href="#settings">DIP settings</a>
                            <a href="#installation">Installation</a>
                            <a href="#conventional-wiring">Conventional wiring</a>
                            <a href="#reactive-wiring">Reactive wiring</a>
                            <a href="#installation-checks">Checks</a>
                        </nav>
                    </div>
                </div>
            </header>
            <section className="space-y-3" aria-labelledby="overview">
                <h2 id="overview" className="text-2xl font-semibold">About the module</h2>
                <p>Use this board independently of any other K7RHY module. It is designed for passive guitar electronics and connects to a conventional potentiometer, with solder lands for direct attachment or short hookup wires where direct fitting is impractical.</p>
                <p>{tone ? 'A permanent capacitor ensures that the tone network still has capacitance with every DIP switch off.' : 'The adjustable network is intended for 250 kΩ, 500 kΩ and 1 MΩ volume pots. Its separate TB terminal supports different guitar wiring choices, including optional external switching.'}</p>
            </section>
            <section className="space-y-4" aria-labelledby="terminals">
                <h2 id="terminals" className="text-2xl font-semibold">Identify the terminals</h2>
                <p className="text-muted-foreground">View the component side with the six-terminal row at the top and the potentiometer attachment pads at the bottom. Read the terminals left to right:</p>
                <div className="grid grid-cols-6 gap-1 rounded-xl border bg-card p-3 sm:gap-3 sm:p-5" aria-label="Six-terminal row, left to right">
                    {terminals.map((label, index) => (
                        <div key={index} className="flex min-w-0 flex-col items-center gap-2">
                            <div className="flex h-10 w-full max-w-16 items-center justify-center rounded border-2 border-emerald-700 bg-emerald-100 dark:bg-emerald-950">
                                <span className="h-4 w-4 rounded-full border-2 border-slate-500 bg-slate-200 dark:bg-slate-600" />
                            </div>
                            <span className="font-mono text-xs font-semibold sm:text-sm">{label}</span>
                        </div>
                    ))}
                </div>
                <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[5rem_1fr]">
                    <dt className="font-mono font-semibold">CW</dt><dd>Clockwise end of the potentiometer track.</dd>
                    <dt className="font-mono font-semibold">W</dt><dd>Wiper (the middle electrical terminal).</dd>
                    <dt className="font-mono font-semibold">CCW</dt><dd>Counterclockwise end of the potentiometer track.</dd>
                    <dt className="font-mono font-semibold">{tone ? 'CAP' : 'TB'}</dt><dd>{tone ? 'Free end of the selectable capacitor bank; its other end is internally connected to CCW.' : 'Free end of the treble-bleed network; its other end is internally connected to W through the series resistor and capacitor.'}</dd>
                    <dt className="font-mono font-semibold">SH</dt><dd>Separate pot-shell connection. It is not internally tied to a pot track terminal.</dd>
                </dl>
                <p className="text-sm text-muted-foreground">The two {tone ? 'W' : 'CW'} terminals are electrically common. See the full connection maps below.</p>
            </section>
            <section className="space-y-3" aria-labelledby="switches">
                <h2 id="switches" className="text-2xl font-semibold">Read the DIP switches</h2>
                <p>The four positions are numbered 1 to 4; position 1 is closest to the terminal row. Use the ON marking on the switch body to identify its on direction. The tables read left to right in position order, not as a binary number.</p>
                <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-card p-4 text-sm">
                    <span><SwitchState value="0" /> = OFF</span>
                    <span><SwitchState value="1" /> = ON</span>
                    <span className="text-muted-foreground">All values are nominal.</span>
                </div>
            </section>
            {tone ? <ToneSettings /> : <VolumeSettings />}
            <section id="installation" className="scroll-mt-24">
                <GuideContent file="install" />
            </section>
            <section id="conventional-wiring" className="scroll-mt-24">
                <GuideContent file={tone ? 'tone-wiring' : 'volume-wiring'} />
            </section>
            <section id="reactive-wiring" className="scroll-mt-24">
                <GuideContent file="reactive-wiring" />
            </section>
            <section id="installation-checks" className="scroll-mt-24">
                <GuideContent file="checks" />
            </section>
            <footer className="border-t pt-5">
                <Link className="font-medium underline underline-offset-4" href={otherLink}>{tone ? 'Modular Volume Control' : 'Modular Tone Control'}</Link>
                <p className="mt-1 text-sm text-muted-foreground">Related module · neither board requires the other.</p>
            </footer>
        </main>
    );
}
