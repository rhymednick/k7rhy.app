import type { IllustratedControl } from '@/lib/instruments/control-illustration-templates';

export type InstrumentControlMarker = Pick<IllustratedControl, 'slot' | 'number'>;

export function InstrumentControlTitle({ label, marker }: { label: string; marker?: InstrumentControlMarker }) {
    if (!marker) return <h3 className="font-semibold">{label}</h3>;
    return (
        <h3 id={`control-${marker.slot}`} tabIndex={-1} className="flex scroll-mt-24 items-center gap-2 rounded-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300">
            <span className="grid size-6 shrink-0 place-items-center rounded-full border border-sky-700 font-mono text-xs font-bold text-sky-800 dark:border-sky-300 dark:text-sky-200">{marker.number}</span>
            {label}
        </h3>
    );
}
