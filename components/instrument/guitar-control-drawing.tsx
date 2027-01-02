import { drawingSize, guitarBodies, type ControlHardware, type ControlIllustration, type PickupArtwork } from '@/lib/instruments/control-illustration-templates';

const stringOffsets = [-17, -10, -3, 3, 10, 17];
const poles = [-23, -14, -5, 5, 14, 23];
const pickupGeometry = {
    'single-coil': { width: 61, height: 16, radius: 7, rows: [0] },
    'covered-single-coil': { width: 61, height: 16, radius: 7, rows: [0] },
    humbucker: { width: 68, height: 31, radius: 4, rows: [-6, 6] },
    'covered-humbucker': { width: 68, height: 31, radius: 4, rows: [-7] },
    lipstick: { width: 61, height: 12, radius: 7, rows: [] },
    filtertron: { width: 61, height: 25, radius: 4, rows: [-7, 7] },
    'mini-humbucker': { width: 60, height: 21, radius: 4, rows: [-4] },
    'gold-foil': { width: 62, height: 24, radius: 4, rows: [] },
} satisfies Record<PickupArtwork, { width: number; height: number; radius: number; rows: number[] }>;

function PickupDrawing({ artwork }: { artwork: PickupArtwork }) {
    const { width, height, radius, rows } = pickupGeometry[artwork];

    return (
        <g className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.4">
            <path d={`M${-width / 2 - 5} 0 H${width / 2 + 5}`} />
            <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={radius} className="fill-slate-50 dark:fill-slate-700" />
            {artwork === 'humbucker' && <path d="M-30 0H30" />}
            {artwork === 'filtertron' && <path d="M-24 0h17m14 0h17" strokeWidth="4" strokeLinecap="round" />}
            {artwork === 'lipstick' && <path d="M-24 -2H24" className="stroke-slate-400 dark:stroke-slate-500" />}
            {artwork === 'gold-foil' && (
                <>
                    <rect x="-25" y="-7" width="50" height="14" rx="2" className="fill-amber-100 dark:fill-amber-900" />
                    <path d="M-22 -3H22M-22 0H22M-22 3H22" strokeWidth="0.7" className="stroke-amber-700 dark:stroke-amber-300" />
                </>
            )}
            {rows.flatMap((y) => poles.map((x) => <circle key={`${x},${y}`} cx={x} cy={y} r={1.7} className="fill-slate-600 dark:fill-slate-300" stroke="none" />))}
        </g>
    );
}

function ControlDrawing({ hardware }: { hardware: ControlHardware }) {
    if (hardware === 'blade') {
        return (
            <>
                <path d="M0 -12V12" strokeWidth="2.2" />
                <rect x="-3.3" y="-10" width="6.6" height="10" rx="3" />
            </>
        );
    }
    if (hardware === 'toggle' || hardware === 'mini-toggle') {
        return (
            <>
                <circle r={hardware === 'toggle' ? 8 : 5} />
                <path d="m0 0 4 -5" strokeWidth="2.4" strokeLinecap="round" />
            </>
        );
    }
    return (
        <>
            <circle r={hardware === 'rotary' ? 10 : 11} />
            <circle r={hardware === 'rotary' ? 7 : 8} />
            <path d="M0 -8V-5" />
            {hardware === 'rotary' && <path d="M-12 0h-2M12 0h2M0 12v2" />}
        </>
    );
}

export function GuitarControlDrawing({ illustration, numbered = false }: { illustration: ControlIllustration; numbered?: boolean }) {
    const body = guitarBodies[illustration.body];
    const bridgeY = body.bridgeY;
    return (
        <svg role="img" aria-label={`Front view of the ${body.label} guitar and its installed pickups`} viewBox={`0 0 ${drawingSize.width} ${drawingSize.height}`} className="block h-auto w-full">
            <path data-body={illustration.body} d={body.outline} strokeWidth="2.5" className="fill-sky-100 stroke-slate-700 dark:fill-slate-800 dark:stroke-slate-300" />
            {body.trim.map((path) => (
                <path key={path} d={path} strokeWidth="1.35" className="fill-slate-50 stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-500" />
            ))}
            <path d={`M139 10h46v${body.neckEnd - 16}q0 6 -6 6h-34q-6 0 -6 -6Z`} className="fill-slate-100 stroke-slate-600 dark:fill-slate-700 dark:stroke-slate-400" strokeWidth="1.7" />
            {Array.from({ length: 7 }, (_, index) => {
                const y = body.neckEnd - 12 - index * 15;
                return <path key={y} d={`M139 ${y}h46`} className="stroke-slate-400 dark:stroke-slate-500" />;
            })}
            {[27, 57, 87].map((offset) => (
                <circle key={offset} cx="162" cy={body.neckEnd - offset} r="2" className="fill-slate-600 dark:fill-slate-300" />
            ))}
            {illustration.pickups.map(({ position, artwork, placement }) => (
                <g key={position} data-pickup={position} transform={`translate(${placement.x} ${placement.y}) rotate(${placement.rotation})`}>
                    <PickupDrawing artwork={artwork} />
                </g>
            ))}
            <rect x="132" y={bridgeY - 11} width="60" height="23" rx="3" className="fill-slate-100 stroke-slate-600 dark:fill-slate-700 dark:stroke-slate-400" strokeWidth="1.6" />
            {stringOffsets.map((offset) => (
                <g key={offset}>
                    <path d={`M${162 + offset} 10V${bridgeY + 7}`} className="stroke-slate-500/40 dark:stroke-slate-300/40" strokeWidth="0.75" />
                    <rect x={159.5 + offset} y={bridgeY - 3} width="5" height="10" rx="1.25" className="fill-slate-200 stroke-slate-600 dark:fill-slate-600 dark:stroke-slate-400" />
                </g>
            ))}
            {illustration.controls.map(({ slot, placement, hardware, marker }) => (
                <g key={slot} data-control-slot={slot}>
                    <g transform={`translate(${placement.x} ${placement.y}) rotate(${placement.rotation})`} className="fill-slate-50 stroke-slate-600 dark:fill-slate-700 dark:stroke-slate-300" strokeWidth="1.5">
                        <ControlDrawing hardware={hardware} />
                    </g>
                    <path d={`M${placement.x} ${placement.y} L${marker.x} ${marker.y}`} className="stroke-sky-700 dark:stroke-sky-300" strokeWidth="1.3" />
                    <circle cx={placement.x} cy={placement.y} r="2.3" className="fill-sky-700 dark:fill-sky-300" />
                </g>
            ))}
            {numbered &&
                illustration.controls.map(({ slot, number, marker }) => (
                    <g key={slot} transform={`translate(${marker.x} ${marker.y})`}>
                        <circle r="12" fill="white" stroke="#075985" strokeWidth="2.5" />
                        <text y="5.5" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0c4a6e">
                            {number}
                        </text>
                    </g>
                ))}
        </svg>
    );
}
