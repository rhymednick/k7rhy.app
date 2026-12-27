'use client';

import { useEffect, useRef, useState } from 'react';
import type { LabResult, Sample } from '@/lib/voice-lab/model';

const traces = [
    { key: 'modified', label: 'Modified', color: '#ffad72', dash: [] },
    { key: 'reference', label: 'Stock', color: '#b7d8da', dash: [4, 5] },
] as const;
const ticks = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];

export const formatHz = (hz: number) => (hz >= 1000 ? `${Number((hz / 1000).toFixed(2))} kHz` : `${Math.round(hz)} Hz`);
const frequencyLabel = (hz: number) => (hz >= 1000 ? `${hz / 1000}k` : String(hz));
const formatDb = (db: number | null) => (db === null ? 'Silent' : `${db.toFixed(1)} dB`);
const left = 45;
const right = 16;

function draw(canvas: HTMLCanvasElement, samples: Sample[], cursor: number) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);

    const levels = samples.flatMap((sample) => [sample.modified.db, sample.reference.db]).filter((value) => value !== null);
    const minimum = Math.max(-120, Math.floor(Math.min(-30, ...levels) / 10) * 10);
    const maximum = Math.max(0, Math.ceil(Math.max(0, ...levels) / 10) * 10);
    const top = 19;
    const bottom = height - 29;
    const plotWidth = width - left - right;
    const x = (hz: number) => left + (Math.log10(hz / 20) / 3) * plotWidth;
    const y = (db: number) => top + ((maximum - Math.max(minimum, db)) / (maximum - minimum)) * (bottom - top);
    const line = (x1: number, y1: number, x2: number, y2: number) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    };

    ctx.font = '11px monospace';
    ctx.fillStyle = '#acbdbe';
    ctx.strokeStyle = '#304044';
    ctx.textBaseline = 'middle';
    const step = maximum - minimum > 90 ? 20 : 10;
    for (let db = maximum; db >= minimum; db -= step) {
        line(left, y(db), width - right, y(db));
        ctx.textAlign = 'right';
        ctx.fillText(String(db), left - 8, y(db));
    }
    ticks.forEach((hz, index) => {
        line(x(hz), top, x(hz), bottom);
        if (width < 490 && ![0, 2, 5, 7, 9].includes(index)) return;
        ctx.textAlign = hz === 20000 ? 'right' : 'center';
        ctx.fillText(frequencyLabel(hz), x(hz), bottom + 16);
    });
    ctx.textAlign = 'left';
    ctx.fillText('dB', 7, 7);
    if (!samples.length) return;

    const selected = samples[cursor];
    ctx.strokeStyle = '#829799';
    ctx.setLineDash([3, 4]);
    line(x(selected.hz), top, x(selected.hz), bottom);

    for (const { key, color, dash } of traces) {
        ctx.beginPath();
        ctx.lineWidth = key === 'modified' ? 3 : 1.8;
        ctx.strokeStyle = color;
        ctx.setLineDash([...dash]);
        let open = false;
        for (const sample of samples) {
            const db = sample[key].db;
            if (db === null) {
                open = false;
                continue;
            }
            if (open) ctx.lineTo(x(sample.hz), y(db));
            else ctx.moveTo(x(sample.hz), y(db));
            open = true;
        }
        ctx.stroke();
        if (selected[key].db !== null) {
            ctx.beginPath();
            ctx.arc(x(selected.hz), y(selected[key].db), key === 'modified' ? 5 : 3, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
        }
    }
}

export function ResponseChart({ result, pending, error, referenceLabel }: { referenceLabel: string; result: LabResult | null; pending: boolean; error: string | null }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [cursor, setCursor] = useState(102);
    const samples = result?.samples;
    const selected = samples?.[cursor];
    const delta = selected && selected.modified.db !== null && selected.reference.db !== null ? selected.modified.db - selected.reference.db : null;

    useEffect(() => {
        const element = canvas.current;
        if (!element) return;
        const render = () => draw(element, samples ?? [], cursor);
        render();
        const observer = new ResizeObserver(render);
        observer.observe(element);
        return () => observer.disconnect();
    }, [samples, cursor]);

    return (
        <figure className="rounded-2xl border border-[#33464a] bg-[#142226] p-4 text-[#e6efed] shadow-sm sm:p-6" aria-labelledby="response-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 id="response-title" className="text-xl font-semibold tracking-tight">
                        Frequency response
                    </h2>
                    <p className="mt-1 text-xs text-[#b7c9c9]">At the output jack · dB relative to 1 V excitation</p>
                </div>
                <div className="flex gap-4 text-xs font-medium">
                    {[...traces].reverse().map(({ key, label, color }) => (
                        <span key={key} className="flex items-center gap-2">
                            <span className={`w-5 border-t-2 ${key === 'reference' ? 'border-dashed' : ''}`} style={{ borderColor: color }} />
                            {key === 'reference' ? referenceLabel : label}
                        </span>
                    ))}
                </div>
            </div>
            <div className="relative mt-5">
                <canvas
                    ref={canvas}
                    aria-hidden="true"
                    className="block h-56 w-full touch-pan-y sm:h-72"
                    onPointerMove={(event) => {
                        if (!samples || event.pointerType === 'touch') return;
                        const rect = event.currentTarget.getBoundingClientRect();
                        const fraction = (event.clientX - rect.left - left) / (rect.width - left - right);
                        setCursor(Math.round(Math.max(0, Math.min(1, fraction)) * (samples.length - 1)));
                    }}
                />
                {!result && (
                    <div className="pointer-events-none absolute inset-0 grid place-items-center px-12 text-center text-sm">
                        <span className="rounded-lg border border-[#435458] bg-[#142226] px-4 py-3" role="status">
                            {pending ? 'Running ngspice…' : error ? 'Simulation unavailable' : 'Waiting for ngspice…'}
                        </span>
                    </div>
                )}
            </div>
            <figcaption className="mt-3 space-y-3 border-t border-[#33464a] pt-4 text-sm">
                <label className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    Inspect frequency
                    <input type="range" className="min-w-24 flex-1 accent-[#ffad72]" min={0} max={180} value={cursor} disabled={!selected} aria-valuetext={selected ? formatHz(selected.hz) : undefined} onChange={(event) => setCursor(Number(event.target.value))} />
                    <span className="min-w-[5.5rem] text-right font-mono">{selected ? formatHz(selected.hz) : '20 Hz–20 kHz'}</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                    {(['reference', 'modified'] as const).map((key) => (
                        <div key={key} className="rounded-lg border border-[#33464a] bg-[#1b2b2f] p-3">
                            <div className="text-xs text-[#b7c9c9]">{key === 'reference' ? referenceLabel : 'Modified'}</div>
                            <div className="mt-1 font-mono text-base">{selected ? formatDb(selected[key].db) : '—'}</div>
                            {result && <div className="mt-1 text-xs text-[#b7c9c9]">{result[key].silence ?? (result[key].peakHz ? `Peak at ${formatHz(result[key].peakHz)}` : 'No single interior peak')}</div>}
                        </div>
                    ))}
                </div>
                <div className="flex flex-wrap justify-between gap-2 text-xs text-[#b7c9c9]">
                    <span>Illustrative pickup models</span>
                    {delta !== null && (
                        <span>
                            Modified − {referenceLabel.toLowerCase()}:{' '}
                            <span className="font-mono">
                                {delta >= 0 ? '+' : '−'}
                                {Math.abs(delta).toFixed(1)} dB
                            </span>
                        </span>
                    )}
                </div>
            </figcaption>
        </figure>
    );
}
