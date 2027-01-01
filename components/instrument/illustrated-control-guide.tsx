'use client';

import { useState, type MouseEvent, type ReactNode } from 'react';
import { drawingSize, type ControlIllustration } from '@/lib/instruments/control-illustration-templates';
import { GuitarControlDrawing } from './guitar-control-drawing';

export function IllustratedControlGuide({ illustration, entries }: { illustration: ControlIllustration; entries: { id: string; content: ReactNode }[] }) {
    const [selected, setSelected] = useState<string>();

    function goToControl(event: MouseEvent<HTMLAnchorElement>, id: string) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const heading = document.getElementById(id);
        if (!heading) return;

        event.preventDefault();
        setSelected(id);
        heading.focus({ preventScroll: true });

        const bounds = heading.getBoundingClientRect();
        const headerBottom = document.querySelector('[data-site-header]')?.getBoundingClientRect().bottom ?? 0;
        if (bounds.top < Math.max(0, headerBottom) || bounds.bottom > window.innerHeight) {
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            heading.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' });
        }
    }

    return (
        <div data-illustrated-control-guide className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
            <div className="-mx-3 lg:mx-0">
                <figure className="relative mx-auto max-w-[26rem] rounded-xl bg-sky-50/75 dark:bg-slate-950/50">
                    <GuitarControlDrawing illustration={illustration} />
                    {illustration.controls.map(({ slot, number, label, marker }) => {
                        const id = `control-${slot}`;
                        const active = selected === id;
                        return (
                            <a key={slot} href={`#${id}`} aria-label={`${number} · ${label}`} aria-current={active ? 'true' : undefined} onClick={(event) => goToControl(event, id)} className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 touch-manipulation place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300" style={{ left: `${(100 * marker.x) / drawingSize.width}%`, top: `${(100 * marker.y) / drawingSize.height}%` }}>
                                <span className={`grid size-7 place-items-center rounded-full border-2 border-sky-700 font-mono text-sm font-bold dark:border-sky-300 ${active ? 'bg-sky-800 text-white ring-2 ring-sky-700 ring-offset-2 dark:bg-sky-300 dark:text-slate-950 dark:ring-sky-300 dark:ring-offset-slate-950' : 'bg-white text-sky-800 dark:bg-slate-900 dark:text-sky-200'}`}>{number}</span>
                            </a>
                        );
                    })}
                </figure>
            </div>
            <div className="min-w-0 space-y-4">
                {entries.map(({ id, content }) => (
                    <div key={id} data-control-entry={id} data-selected={selected === id || undefined} className={`rounded-xl data-[selected=true]:ring-2 data-[selected=true]:ring-sky-700 dark:data-[selected=true]:ring-sky-300 ${selected ? '' : 'has-[:target]:ring-2 has-[:target]:ring-sky-700 dark:has-[:target]:ring-sky-300'}`}>
                        {content}
                    </div>
                ))}
            </div>
        </div>
    );
}
