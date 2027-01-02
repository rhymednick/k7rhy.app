import React from 'react';
import type { ControlIllustration } from '@/lib/instruments/control-illustration-templates';
import { GuitarControlDrawing } from './guitar-control-drawing';
import { PrintHarmonicShaper, PrintPositionControl } from './instrument-print-position-control';

type SelectorCount = 3 | 5;
type PotMechanism = 'standard' | 'push-pull' | 'push-push';
type PotState = 'normal' | 'down' | 'up';

interface SelectorPositionProps {
    voice: string;
    children: React.ReactNode;
    index?: number;
}

interface PotPositionProps {
    position: PotState;
    voice: string;
    printDescription?: string;
    showPosition?: boolean;
    children: React.ReactNode;
}

interface ToggleStateProps {
    state: string;
    voice: string;
    printDescription?: string;
    children: React.ReactNode;
}

interface PickupProps {
    position: string;
    type: string;
    brand: string;
    model: string;
    children?: React.ReactNode;
}

function isEmptyChild(child: React.ReactNode): boolean {
    return child === null || child === undefined || (typeof child === 'string' && child.trim() === '');
}

function elementChildren<P>(children: React.ReactNode, type: React.ComponentType<P>, parent: string): React.ReactElement<P>[] {
    const result: React.ReactElement<P>[] = [];
    React.Children.forEach(children, (child) => {
        if (isEmptyChild(child)) return;
        if (!React.isValidElement<P>(child) || child.type !== type) throw new Error(`${parent} contains an unsupported child`);
        result.push(child);
    });
    return result;
}

export function PrintInstrumentSpec({ children, illustration }: { children: React.ReactNode; illustration?: ControlIllustration }) {
    const pickups: React.ReactElement[] = [];
    const controls: React.ReactElement[] = [];
    React.Children.forEach(children, (child) => {
        if (isEmptyChild(child)) return;
        if (!React.isValidElement(child)) throw new Error('PrintInstrumentSpec contains an unsupported child');
        if (child.type === PrintPickupConfiguration) pickups.push(child);
        else if (child.type === PrintControlLayout) controls.push(child);
        else throw new Error('PrintInstrumentSpec contains an unsupported child');
    });
    if (pickups.length !== 1 || controls.length !== 1) throw new Error('PrintInstrumentSpec requires one pickup configuration and one control layout');

    return (
        <section data-print-instrument-spec className="space-y-2">
            {illustration ? (
                <div className="print-illustrated-controls">
                    <figure data-print-control-illustration aria-label="Control locations" className="min-w-0 rounded-lg border border-slate-300 bg-sky-50/70 p-1.5 text-slate-900">
                        <GuitarControlDrawing illustration={illustration} numbered />
                        <figcaption>
                            <ol className="space-y-0.5 px-1 pb-1 text-[8pt] leading-tight">
                                {illustration.controls.map(({ slot, label, number }) => (
                                    <li key={slot} className="flex gap-1.5">
                                        <span className="font-mono font-bold text-sky-900">{number}</span>
                                        <span>{label}</span>
                                    </li>
                                ))}
                            </ol>
                        </figcaption>
                    </figure>
                    {controls[0]}
                </div>
            ) : (
                controls[0]
            )}
            {pickups[0]}
        </section>
    );
}

export function PrintControlLayout({ children }: { children: React.ReactNode }) {
    const controls: React.ReactElement[] = [];
    React.Children.forEach(children, (child) => {
        if (isEmptyChild(child)) return;
        if (!React.isValidElement(child) || (child.type !== PrintSelector && child.type !== PrintPot && child.type !== PrintToggle && child.type !== PrintPositionControl && child.type !== PrintHarmonicShaper)) throw new Error('PrintControlLayout contains an unsupported child');
        controls.push(child);
    });
    const pots = controls.filter((control) => control.type === PrintPot);
    const firstPotIndex = controls.findIndex((control) => control.type === PrintPot);
    return (
        <section className="rounded-lg border border-slate-300 p-2">
            <div className="mb-1">
                <p className="font-mono text-[7.5pt] font-semibold uppercase tracking-[0.18em] text-slate-600">Find its voices</p>
                <h2 className="text-[11pt] font-semibold">Voice and control map</h2>
            </div>
            <div className="space-y-1.5">
                {controls.map((control, index) => {
                    if (control.type !== PrintPot) return React.cloneElement(control, { key: `print-control-${index}` });
                    if (index !== firstPotIndex) return null;
                    return (
                        <div key="print-pot-grid" data-print-pot-grid className="grid grid-cols-2 gap-1.5">
                            {pots.map((pot, potIndex) => React.cloneElement(pot, { key: `print-pot-${potIndex}` }))}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export function PrintSelector({ label, positions, children }: { label: string; positions: SelectorCount; children: React.ReactNode }) {
    const items = elementChildren(children, PrintSelectorPosition, label);
    if (items.length !== positions) throw new Error(`${label} declares ${positions} positions but contains ${items.length}`);
    return (
        <section className="rounded-md border border-slate-300 bg-slate-50 p-1.5">
            <div className="mb-1 flex justify-between">
                <h3 className="text-[8.5pt] font-semibold">{label}</h3>
                <span className="font-mono text-[7pt] uppercase tracking-wider text-slate-500">{positions}-way selector</span>
            </div>
            <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${positions}, minmax(0, 1fr))` }}>
                {items.map((item, index) => React.cloneElement(item, { index: index + 1, key: `${label}-${index}` }))}
            </ol>
        </section>
    );
}

export function PrintSelectorPosition({ voice, children, index }: SelectorPositionProps) {
    if (!index) throw new Error('PrintSelectorPosition must be rendered inside PrintSelector');
    return (
        <li className="rounded border border-slate-300 bg-white p-1.5 text-[7.5pt] leading-[1.2]">
            <span className="mb-1 grid h-5 w-5 place-items-center rounded-full bg-slate-900 font-mono text-[7pt] font-bold text-white">{index}</span>
            <p className="font-semibold text-slate-800">{voice}</p>
            <div className="mt-0.5 text-slate-600">{children}</div>
        </li>
    );
}

export function PrintPot({ label, mechanism, children }: { label: string; mechanism: PotMechanism; children: React.ReactNode }) {
    const items = elementChildren(children, PrintPotPosition, label);
    const states = items.map((item) => item.props.position);
    const valid = mechanism === 'standard' ? states.length === 1 && states[0] === 'normal' : states.length === 2 && states.includes('down') && states.includes('up');
    if (!valid) throw new Error(`${label} has invalid ${mechanism} positions`);
    const renderedItems = mechanism === 'standard' ? items.map((item, index) => React.cloneElement(item, { showPosition: false, key: `${label}-${index}` })) : items;
    return (
        <section className="rounded-md border border-slate-300 bg-slate-50 p-1.5">
            <div className="mb-1 flex justify-between">
                <h3 className="text-[8.5pt] font-semibold">{label}</h3>
                {mechanism !== 'standard' && <span className="font-mono text-[7pt] uppercase tracking-wider text-slate-500">{mechanism.replace('-', ' ')}</span>}
            </div>
            <div className={items.length === 1 ? 'grid' : 'grid grid-cols-2 gap-1'}>{renderedItems}</div>
        </section>
    );
}

export function PrintPotPosition({ position, voice, printDescription, showPosition = true, children }: PotPositionProps) {
    return (
        <div className="rounded border border-slate-300 bg-white p-1.5 text-[7.5pt] leading-[1.2]">
            {showPosition && <p className="font-mono text-[6.8pt] font-semibold uppercase tracking-[0.14em] text-slate-600">{position}</p>}
            <p className={showPosition ? 'mt-0.5 font-semibold text-slate-800' : 'font-semibold text-slate-800'}>{voice}</p>
            <div className="mt-0.5 text-slate-600">{printDescription ?? children}</div>
        </div>
    );
}

export function PrintToggle({ label, type, children }: { label: string; type: string; children: React.ReactNode }) {
    const items = elementChildren(children, PrintToggleState, label);
    if (items.length !== 2 || new Set(items.map((item) => item.props.state.trim())).size !== 2) throw new Error(`${label} requires exactly two distinct states`);
    return (
        <section className="rounded-md border border-slate-300 bg-slate-50 p-1.5">
            <div className="mb-1 flex justify-between">
                <h3 className="text-[8.5pt] font-semibold">{label}</h3>
                <span className="font-mono text-[7pt] uppercase tracking-wider text-slate-500">{type}</span>
            </div>
            <div className="grid grid-cols-2 gap-1">{items}</div>
        </section>
    );
}

export function PrintToggleState({ state, voice, printDescription, children }: ToggleStateProps) {
    return (
        <div className="rounded border border-slate-300 bg-white p-1.5 text-[7.5pt] leading-[1.2]">
            <p className="font-mono text-[6.8pt] font-semibold uppercase tracking-[0.14em] text-slate-600">{state}</p>
            <p className="mt-0.5 font-semibold text-slate-800">{voice}</p>
            <div className="mt-0.5 text-slate-600">{printDescription ?? children}</div>
        </div>
    );
}

export function PrintPickupConfiguration({ children }: { children: React.ReactNode }) {
    const pickups = elementChildren(children, PrintPickup, 'PrintPickupConfiguration');
    return (
        <section className="rounded-lg border border-slate-300 p-2">
            <div className="mb-1 flex items-baseline justify-between">
                <div>
                    <p className="font-mono text-[7.5pt] font-semibold uppercase tracking-[0.18em] text-slate-600">Magnetic voice</p>
                    <h2 className="text-[11pt] font-semibold">Pickup configuration</h2>
                </div>
            </div>
            <div data-print-pickup-grid className={pickups.length === 3 ? 'grid grid-cols-3 gap-1.5' : 'grid grid-cols-2 gap-1.5'}>
                {pickups}
            </div>
        </section>
    );
}

export function PrintPickup({ position, brand, model }: PickupProps) {
    return (
        <article className="rounded-md border border-slate-300 bg-slate-50 p-1.5">
            <p className="font-mono text-[6.8pt] font-semibold uppercase tracking-[0.14em] text-slate-600">{position}</p>
            <h3 className="mt-0.5 text-[8pt] font-semibold leading-tight">
                {brand} {model}
            </h3>
        </article>
    );
}

export function PrintPickupDetail(_: { label: string; children: React.ReactNode }) {
    return null;
}
