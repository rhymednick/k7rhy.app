'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { AudioLines, Download, ExternalLink, Guitar, RotateCcw, SlidersHorizontal, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { circuitIds, circuitRegistry, componentOptions, lipstick, modes, pickupFitsCircuit, pickupIds, pickups, requestSchema, scaledBleed, slots, stockRequest, type CircuitId, type Hardware, type LabRequest, type LabResult, type SelectorPosition } from '@/lib/voice-lab/model';
import { ResponseChart } from './response-chart';

const titleCase = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const ohms = (value: number) => (value >= 1e6 ? `${value / 1e6} MΩ` : `${value / 1000} kΩ`);
const farads = (value: number) => (value < 1e-9 ? `${Math.round(value * 1e12)} pF` : `${Number((value * 1e9).toFixed(2))} nF`);
const componentFields = [
    ['volumeResistance', 'Volume pot', ohms],
    ['toneResistance', 'Tone pot', ohms],
    ['toneCapacitance', 'Tone capacitor', farads],
    ['splitResistance', 'Partial-split resistor', ohms],
    ['bleedResistance', 'Bleed resistor', ohms],
    ['bleedCapacitance', 'Bleed capacitor', farads],
] as const;

const panel = 'rounded-2xl border bg-card p-5 shadow-sm sm:p-6';
const input = 'h-10 w-full min-w-0 rounded-lg border bg-background px-2.5 text-sm shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring';
const linkClass = 'font-medium underline underline-offset-4 hover:text-foreground';

function ReferenceLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link className={`inline-flex items-center gap-1 ${linkClass}`} href={href} target="_blank" rel="noopener noreferrer">
            {children}
            <ExternalLink size={12} className="shrink-0" aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
        </Link>
    );
}

function Field({ label, children, note }: { label: string; children: ReactNode; note?: string }) {
    return (
        <label className="grid min-w-0 content-start gap-1.5 text-sm font-medium">
            {label}
            {children}
            {note && <span className="text-xs font-normal text-muted-foreground">{note}</span>}
        </label>
    );
}

function Segment<T extends string>({ label, value, options, change }: { label: string; value: T; options: readonly T[]; change: (value: T) => void }) {
    return (
        <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-medium">{label}</legend>
            <div className="flex gap-1 rounded-xl border bg-muted/60 p-1">
                {options.map((option) => (
                    <label key={option} className="relative min-w-0 flex-1 cursor-pointer">
                        <input type="radio" className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0" name={label} value={option} checked={value === option} onChange={() => change(option)} />
                        <span className="block rounded-lg border border-transparent px-1 py-2 text-center text-sm font-medium text-muted-foreground peer-checked:border-border peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ring">{titleCase(option)}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function Knob({ label, value, change }: { label: string; value: number; change: (value: number) => void }) {
    return (
        <label className="block text-sm font-medium">
            <span className="flex items-center justify-between">
                {label}
                <span className="rounded-md bg-muted px-2 py-0.5 font-mono">{value.toFixed(1)}</span>
            </span>
            <input className="mt-2 block w-full accent-orange-700 dark:accent-orange-300" type="range" min={0} max={10} step={0.1} value={value} onChange={(event) => change(Number(event.target.value))} />
            <span aria-hidden="true" className="mt-1 flex justify-between text-xs text-muted-foreground">
                <span>0</span>
                <span>10</span>
            </span>
        </label>
    );
}

function download(name: string, contents: string, mime: string) {
    const url = URL.createObjectURL(new Blob([contents], { type: mime }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function changes(hardware: Hardware, factory: Hardware) {
    return [
        ...(hardware.scheme !== factory.scheme ? ['Enhanced bleed · extra switch hole'] : []),
        ...slots
            .filter((slot) => hardware.pickups[slot] !== factory.pickups[slot])
            .map((slot) => {
                const id = hardware.pickups[slot];
                return `${titleCase(slot)} · ${id ? pickups[id].name : 'unpopulated'}`;
            }),
        ...componentFields.filter(([key]) => hardware[key] !== factory[key]).map(([key, label, format]) => `${label} · ${format(hardware[key])}`),
        ...(['volumeTaper', 'toneTaper'] as const).filter((key) => hardware[key] !== factory[key]).map((key) => `${key === 'volumeTaper' ? 'Volume' : 'Tone'} taper · ${hardware[key]}`),
    ];
}

export function VoiceLab({ initialModel }: { initialModel: CircuitId }) {
    const [request, setRequest] = useState(() => stockRequest(initialModel));
    const [outcome, setOutcome] = useState<{ body: string; result?: LabResult; error?: string } | null>(null);
    const [retry, setRetry] = useState(0);
    const [fileMessage, setFileMessage] = useState('');
    const fileInput = useRef<HTMLInputElement>(null);
    const { model, hardware, player, load } = request;
    const circuit = circuitRegistry[model];
    const isLipstick = model === 'relay-lipstick';
    const branchVolumes = circuit.volumeLayout === 'branches';
    const hasTone = circuit.toneLayout !== 'none';
    const referenceLabel = circuit.referenceLabel ?? 'Stock';
    const fields = componentFields.filter(([key]) => {
        if (key === 'splitResistance') return circuit.splitSlots.length > 0;
        if (key === 'bleedResistance' || key === 'bleedCapacitance') return circuit.bleed !== 'none';
        if (key === 'toneResistance' || key === 'toneCapacitance') return hasTone;
        return true;
    });
    const selectorLabel = (value: SelectorPosition) => {
        if (branchVolumes) return value === 'both' ? 'Both lipsticks' : `${titleCase(value)} lipstick`;
        if (value === 'both') return 'Bridge + neck';
        return value.split('-').map(titleCase).join(' + ');
    };
    const checked = requestSchema.safeParse(request);
    const body = checked.success ? JSON.stringify(checked.data) : null;
    const current = body === outcome?.body ? outcome : null;
    const result = current?.result ?? null;
    const error = current?.error ?? (!checked.success ? checked.error.issues[0].message : null);
    const pending = Boolean(body && !current);
    const modifications = changes(hardware, circuit.factory);

    useEffect(() => {
        if (!body) return;
        const abort = new AbortController();
        const timer = window.setTimeout(async () => {
            try {
                const response = await fetch('/api/voice-lab', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: abort.signal });
                if (!response.ok) {
                    const payload = await response.json().catch(() => null);
                    throw new Error(payload?.error ?? 'The simulator is unavailable.');
                }
                const payload = (await response.json()) as LabResult;
                if (!abort.signal.aborted) setOutcome({ body, result: payload });
            } catch (cause) {
                if (!abort.signal.aborted) setOutcome({ body, error: cause instanceof Error ? cause.message : 'The simulator is unavailable.' });
            }
        }, 180);
        return () => {
            window.clearTimeout(timer);
            abort.abort();
        };
    }, [body, retry]);

    const updateHardware = (patch: Partial<Hardware>) => setRequest((old) => ({ ...old, hardware: { ...old.hardware, ...patch } }));
    const updatePlayer = (patch: Partial<LabRequest['player']>) => setRequest((old) => ({ ...old, player: { ...old.player, ...patch } }));
    const updateLoad = (patch: Partial<LabRequest['load']>) => setRequest((old) => ({ ...old, load: { ...old.load, ...patch } }));
    const updateScheme = (scheme: Hardware['scheme']) => {
        setRequest((old) => ({
            ...old,
            hardware: { ...old.hardware, scheme },
            player: { ...old.player, bleedMode: scheme === 'enhanced' ? 'direct' : null },
        }));
    };
    const importConfig = async (file: File) => {
        try {
            if (file.size > 4096) throw new Error('Configuration is too large.');
            const data = requestSchema.safeParse(JSON.parse(await file.text()));
            if (!data.success) throw new Error(data.error.issues[0].message);
            setRequest(data.data);
            setFileMessage('Configuration loaded.');
        } catch (cause) {
            setFileMessage(cause instanceof SyntaxError ? 'The file must contain valid JSON.' : cause instanceof Error ? cause.message : 'Could not read the configuration.');
        }
    };
    const exportCsv = () => {
        if (!result) return;
        const rows = result.samples.map(({ hz, reference, modified }) => [hz, reference.db, modified.db, reference.phase, modified.phase].join(','));
        download(`${model}-response.csv`, [`frequency_hz,${referenceLabel.toLowerCase()}_db,modified_db,${referenceLabel.toLowerCase()}_phase_deg,modified_phase_deg`, ...rows].join('\n'), 'text/csv');
    };

    return (
        <>
            <header className="my-7 flex flex-wrap items-end justify-between gap-5 sm:my-9">
                <div>
                    <div className="mb-3 flex items-center gap-2 text-sm font-medium text-orange-800 dark:text-orange-300">
                        <AudioLines size={18} aria-hidden="true" /> Electronics simulator
                    </div>
                    <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Guitar Voice Lab</h1>
                    <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">Change pickups and passive components, then compare what reaches the output jack against the selected wiring reference.</p>
                </div>
                <Button
                    variant="outline"
                    className="gap-2"
                    onClick={() => {
                        setRequest(stockRequest(model));
                        setFileMessage(`${referenceLabel} settings restored.`);
                    }}
                >
                    <RotateCcw size={16} /> Restore {referenceLabel.toLowerCase()} settings
                </Button>
            </header>

            <div className="mb-4 rounded-xl border bg-card px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <Guitar size={18} className="text-orange-800 dark:text-orange-300" aria-hidden="true" />
                        <label className="flex items-center gap-2 font-medium">
                            <span className="sr-only">Guitar circuit</span>
                            <select
                                className={input}
                                value={model}
                                onChange={(event) => {
                                    const next = circuitIds.find((id) => id === event.target.value);
                                    if (next) {
                                        setRequest((old) => ({ ...stockRequest(next), load: old.load }));
                                        setFileMessage('');
                                    }
                                }}
                            >
                                {circuitIds.map((id) => (
                                    <option key={id} value={id}>
                                        {circuitRegistry[id].name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <span className="text-xs text-muted-foreground">{circuit.status}</span>
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">Engineering preview</span>
                </div>
                <nav aria-label="Circuit documentation" className="mt-3 flex flex-wrap gap-x-5 gap-y-2 border-t pt-3 text-sm text-muted-foreground">
                    <ReferenceLink href={circuit.voicePath}>{circuit.name} overview</ReferenceLink>
                    {circuit.wiringPath && (
                        <ReferenceLink href={circuit.wiringPath}>
                            {circuit.referenceLabel === 'Reference' ? 'Lab wiring' : 'Stock wiring'} · Rev {circuit.revision}
                        </ReferenceLink>
                    )}
                    {isLipstick && <ReferenceLink href={lipstick.enhanced.wiringPath}>Reactive treble bleed circuit · Rev {lipstick.enhanced.revision}</ReferenceLink>}
                    {circuit.partsPath && <ReferenceLink href={circuit.partsPath}>{circuit.name.replace('Relay ', '')} parts list</ReferenceLink>}
                </nav>
            </div>

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_23rem]">
                <div className="grid min-w-0 gap-4">
                    <ResponseChart result={result} pending={pending} error={error} referenceLabel={referenceLabel} />
                    {error && (
                        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/50 bg-card p-4 text-sm">
                            {error}
                            {body && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setOutcome(null);
                                        setRetry((value) => value + 1);
                                    }}
                                >
                                    Retry simulation
                                </Button>
                            )}
                        </div>
                    )}
                    <section className={panel} aria-labelledby="player-controls">
                        <h2 id="player-controls" className="flex items-center gap-2 text-lg font-semibold">
                            <SlidersHorizontal size={18} aria-hidden="true" /> Player controls
                        </h2>
                        <p className="mb-4 mt-1 text-xs text-muted-foreground">Both traces use the same selector and knob positions.</p>
                        <div className="grid gap-5 sm:grid-cols-2">
                            {isLipstick ? (
                                <Segment label="Pickup selector" value={player.selector} options={circuit.positions} change={(selector) => updatePlayer({ selector })} />
                            ) : (
                                <Field label={branchVolumes ? 'Lipstick selector' : 'Pickup selector'}>
                                    <select
                                        className={input}
                                        value={player.selector}
                                        onChange={(event) => {
                                            const selector = circuit.positions.find((position) => position === event.target.value);
                                            if (selector) updatePlayer({ selector });
                                        }}
                                    >
                                        {circuit.positions.map((position) => (
                                            <option key={position} value={position}>
                                                {selectorLabel(position)}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                            )}
                            {(isLipstick || circuit.switchLabel) && (
                                <label className="flex items-center gap-3 rounded-xl border p-3">
                                    <input type="checkbox" checked={isLipstick ? player.middleAdd : player.modeOn} onChange={(event) => updatePlayer(isLipstick ? { middleAdd: event.target.checked } : { modeOn: event.target.checked })} className="size-4 accent-orange-700 dark:accent-orange-300" />
                                    <span className="text-sm font-medium">
                                        {isLipstick ? 'Middle add' : circuit.switchLabel}
                                        {isLipstick && <span className="block text-xs font-normal text-muted-foreground">Push-push · linked bridge partial split</span>}
                                    </span>
                                </label>
                            )}
                            <Knob label={branchVolumes ? 'Humbucker volume' : 'Volume'} value={player.volume} change={(volume) => updatePlayer({ volume })} />
                            {player.auxVolume !== undefined && <Knob label="Lipstick volume" value={player.auxVolume} change={(auxVolume) => updatePlayer({ auxVolume })} />}
                            {hasTone && <Knob label={circuit.toneLayout === 'branches' ? 'Humbucker tone' : 'Tone'} value={player.tone} change={(tone) => updatePlayer({ tone })} />}
                            {player.auxTone !== undefined && <Knob label="Lipstick tone" value={player.auxTone} change={(auxTone) => updatePlayer({ auxTone })} />}
                            {player.bleedMode && (
                                <div className="space-y-2 sm:col-span-2">
                                    <Segment label="Bleed switch" value={player.bleedMode} options={modes} change={(bleedMode) => updatePlayer({ bleedMode })} />
                                    <div className="text-sm text-muted-foreground">
                                        <ReferenceLink href={lipstick.enhanced.explanationPath}>How Direct, Off, and Reactive work</ReferenceLink>
                                    </div>
                                </div>
                            )}
                        </div>
                        {result && (
                            <div className="mt-5 border-t pt-3 text-xs text-muted-foreground">
                                Connected in modified circuit: {result.modified.active.length ? result.modified.active.map(titleCase).join(' + ') : 'none'}.{Boolean(result.modified.splitSlots?.length) && ` Partial split: ${result.modified.splitSlots!.map(titleCase).join(', ')}.`}
                            </div>
                        )}
                    </section>
                    <details className={panel}>
                        <summary className="cursor-pointer text-sm font-semibold">Test environment and model assumptions</summary>
                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <Field label="Cable (pF)">
                                <select className={input} value={load.cableCapacitance} onChange={(event) => updateLoad({ cableCapacitance: Number(event.target.value) })}>
                                    {Array.from(new Set([0, 220e-12, 330e-12, 470e-12, 680e-12, 1000e-12, 1500e-12, 2000e-12, load.cableCapacitance]))
                                        .sort((a, b) => a - b)
                                        .map((value) => (
                                            <option key={value} value={value}>
                                                {Number((value * 1e12).toFixed(2))}
                                            </option>
                                        ))}
                                </select>
                            </Field>
                            <Field label="Amp input">
                                <select className={input} value={load.ampResistance} onChange={(event) => updateLoad({ ampResistance: Number(event.target.value) })}>
                                    {Array.from(new Set([100000, 220000, 470000, 1000000, 2000000, load.ampResistance]))
                                        .sort((a, b) => a - b)
                                        .map((value) => (
                                            <option key={value} value={value}>
                                                {ohms(value)}
                                            </option>
                                        ))}
                                </select>
                            </Field>
                            <Field label="Excitation">
                                <select className={input} value={load.excitation} onChange={(event) => updateLoad({ excitation: event.target.value as LabRequest['load']['excitation'] })}>
                                    <option value="coherent">All pickups, in phase</option>
                                    {slots.map((slot) => (
                                        <option key={slot} value={slot}>
                                            {titleCase(slot)} only
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        </div>
                        <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                            <p>Each excited pickup has a 1 V series source at full coil count. Dual coils use equal, uncoupled halves with in-phase sources. In single-pickup excitation the other connected pickups still load the circuit. The model describes electrical loading; actual pickup sensitivity and string-position cancellation require measurements.</p>
                            <p>Audio taper is modeled at 10% track resistance at knob 5. Pickup equivalents are illustrative. Reference wiring follows the documented circuit. {isLipstick && 'The owner tested Enhanced wiring with stock Lipstick component values.'}</p>
                            <ul className="space-y-2">
                                {pickupIds.map((id) => {
                                    const part = pickups[id];
                                    if (!slots.some((slot) => hardware.pickups[slot] === id || circuit.factory.pickups[slot] === id)) return null;
                                    return (
                                        <li key={id}>
                                            <strong className="text-foreground">
                                                {part.name} ({part.part})
                                            </strong>{' '}
                                            · {ohms(part.dcr)}, {part.inductance} H, {farads(part.capacitance)}. {part.provenance}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </details>
                </div>
                <aside className="grid min-w-0 gap-4" aria-label="Instrument build and exports">
                    <section className={panel} aria-labelledby="instrument-build">
                        <h2 id="instrument-build" className="text-lg font-semibold">
                            Instrument build
                        </h2>
                        <div className="mt-4 space-y-4">
                            {isLipstick && (
                                <>
                                    <Segment label="Treble-bleed wiring" value={hardware.scheme} options={['standard', 'enhanced']} change={updateScheme} />
                                    <p className="text-xs text-muted-foreground">
                                        {hardware.scheme === 'standard' ? (
                                            'Fixed series resistor and capacitor in the stock circuit.'
                                        ) : (
                                            <>
                                                Enhanced needs an extra switch hole. <ReferenceLink href={lipstick.retrofitPath}>Retrofit guide</ReferenceLink>
                                            </>
                                        )}
                                    </p>
                                </>
                            )}
                            {slots.map((slot) => (
                                <Field key={slot} label={`${titleCase(slot)} pickup`} note={circuit.splitSlots.includes(slot) ? 'Requires a series-junction lead for partial split.' : undefined}>
                                    <select className={input} value={hardware.pickups[slot] ?? ''} onChange={(event) => updateHardware({ pickups: { ...hardware.pickups, [slot]: event.target.value || null } })}>
                                        {pickupIds.map((id) => {
                                            if (id.startsWith('coupeville-reef-') && id !== circuit.factory.pickups[slot]) return null;
                                            const incompatible = !pickupFitsCircuit(model, slot, id);
                                            return (
                                                <option key={id} value={id} disabled={incompatible}>
                                                    {pickups[id].name}
                                                    {incompatible ? ' (split lead unverified)' : ''}
                                                </option>
                                            );
                                        })}
                                        <option value="">Unpopulated</option>
                                    </select>
                                </Field>
                            ))}
                            {slots.some((slot) => hardware.pickups[slot] && hardware.pickups[slot] !== circuit.factory.pickups[slot]) && <p className="text-xs text-muted-foreground">Confirm mounting fit and lead version before installing a substitute.</p>}
                            <details className="border-t pt-4">
                                <summary className="cursor-pointer text-sm font-semibold">Pot, capacitor and resistor values</summary>
                                {branchVolumes && <p className="mt-2 text-xs text-muted-foreground">The branch pots share the selected component values and taper. Each branch has its own knob position.</p>}
                                <div className="mt-4 grid grid-cols-2 gap-3">
                                    {fields.map(([key, label, format]) => (
                                        <Field key={key} label={label}>
                                            <select className={input} value={hardware[key]} onChange={(event) => updateHardware({ [key]: Number(event.target.value) })}>
                                                {componentOptions[key].map((value) => (
                                                    <option key={value} value={value}>
                                                        {format(value)}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                    ))}
                                    {(['volumeTaper', 'toneTaper'] as const)
                                        .filter((key) => key === 'volumeTaper' || hasTone)
                                        .map((key) => (
                                            <Field key={key} label={key === 'volumeTaper' ? 'Volume taper' : 'Tone taper'}>
                                                <select className={input} value={hardware[key]} onChange={(event) => updateHardware({ [key]: event.target.value })}>
                                                    <option value="audio">Audio · 10%</option>
                                                    <option value="linear">Linear</option>
                                                </select>
                                            </Field>
                                        ))}
                                </div>
                                {hardware.scheme === 'enhanced' && (
                                    <Button className="mt-4 w-full" variant="outline" size="sm" onClick={() => updateHardware({ bleedResistance: scaledBleed[hardware.volumeResistance], bleedCapacitance: 1e-9 })}>
                                        Apply documented bleed starting values
                                    </Button>
                                )}
                            </details>
                        </div>
                    </section>
                    <section className={panel} aria-labelledby="build-summary">
                        <h2 id="build-summary" className="text-base font-semibold">
                            Changes from {referenceLabel.toLowerCase()}
                        </h2>
                        {modifications.length ? (
                            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
                                {modifications.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-2 text-sm text-muted-foreground">{referenceLabel} hardware selected.</p>
                        )}
                        <div className="mt-4 flex flex-wrap gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="gap-2"
                                disabled={!body}
                                onClick={() => {
                                    if (body) download(`${model}-voice-lab.json`, JSON.stringify(JSON.parse(body), null, 2) + '\n', 'application/json');
                                }}
                            >
                                <Download size={14} /> Save setup
                            </Button>
                            <Button variant="outline" size="sm" className="gap-2" onClick={() => fileInput.current?.click()}>
                                <Upload size={14} /> Load setup
                            </Button>
                            <input
                                ref={fileInput}
                                hidden
                                type="file"
                                accept=".json,application/json"
                                onChange={(event) => {
                                    const file = event.target.files?.[0];
                                    if (file) void importConfig(file);
                                    event.target.value = '';
                                }}
                            />
                            <Button variant="outline" size="sm" className="gap-2" disabled={!result} onClick={exportCsv}>
                                <Download size={14} /> Response CSV
                            </Button>
                        </div>
                        {fileMessage && (
                            <p role="status" className="mt-2 text-xs text-muted-foreground">
                                {fileMessage}
                            </p>
                        )}
                        {result && (
                            <p className="mt-3 font-mono text-xs text-muted-foreground">
                                {result.engine} · {result.samples.length} AC samples
                            </p>
                        )}
                    </section>
                </aside>
            </div>
        </>
    );
}
