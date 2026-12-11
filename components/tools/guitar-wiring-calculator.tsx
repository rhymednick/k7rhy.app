'use client';

import { useId, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { combinePickupResistances, estimateHumbuckerSplit } from '@/lib/tools/pickup-resistance';

const format = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 });
const selectClass = 'flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const positions = [
    [{ label: 'Pickup 1 only', pickups: [0] }],
    [
        { label: 'Pickup 1 only', pickups: [0] },
        { label: 'Pickup 2 only', pickups: [1] },
        { label: 'Pickups 1 + 2', pickups: [0, 1] },
    ],
    [
        { label: 'Pickup 1 only', pickups: [0] },
        { label: 'Pickup 2 only', pickups: [1] },
        { label: 'Pickup 3 only', pickups: [2] },
        { label: 'Pickups 1 + 2', pickups: [0, 1] },
        { label: 'Pickups 1 + 3', pickups: [0, 2] },
        { label: 'Pickups 2 + 3', pickups: [1, 2] },
        { label: 'All three', pickups: [0, 1, 2] },
    ],
];

export function GuitarWiringCalculator() {
    const id = useId();
    const [count, setCount] = useState(2);
    const [readings, setReadings] = useState(['7.80', '', '']);
    const activeReadings = readings.slice(0, count);
    const rows = positions[count - 1].map(({ label, pickups }) => ({
        label,
        single: pickups.length === 1,
        result: combinePickupResistances(pickups.map((index) => Number(readings[index]))),
    }));
    const exampleOnly = readings[0] === '7.80';

    return (
        <div className="space-y-4 rounded-xl border bg-card p-4 sm:p-6">
            <p className="text-sm">Select each pickup by itself and enter its jack reading in kΩ. Then select the combined position and compare it with the estimates below.</p>
            <div className="w-full space-y-1.5 sm:max-w-48">
                <Label htmlFor={`${id}-count`}>Pickups to check</Label>
                <select id={`${id}-count`} className={selectClass} value={count} onChange={(event) => setCount(Number(event.target.value))}>
                    <option value={1}>1 pickup</option>
                    <option value={2}>2 pickups</option>
                    <option value={3}>3 pickups</option>
                </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
                {activeReadings.map((value, index) => (
                    <div key={index} className="space-y-1.5">
                        <Label htmlFor={`${id}-pickup-${index}`}>Pickup {index + 1} (kΩ)</Label>
                        <Input id={`${id}-pickup-${index}`} type="number" inputMode="decimal" step="any" value={value} aria-invalid={value !== '' && !combinePickupResistances([Number(value)])} onChange={(event) => setReadings(readings.map((reading, position) => (position === index ? event.target.value : reading)))} />
                    </div>
                ))}
            </div>
            {exampleOnly && <p className="text-sm text-muted-foreground">The bench example shows 7.80 kΩ. Use your own readings to check your wiring.</p>}
            <div aria-live="polite" className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-sm">
                    <thead className="bg-muted">
                        <tr>
                            <th scope="col" className="p-2 sm:p-3">
                                Position
                            </th>
                            {count > 1 ? (
                                <>
                                    <th scope="col" className="p-2 sm:p-3">
                                        Parallel
                                    </th>
                                    <th scope="col" className="p-2 sm:p-3">
                                        Series
                                    </th>
                                </>
                            ) : (
                                <th scope="col" className="p-2 sm:p-3">
                                    Reading
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {rows.map(({ label, result, single }) => (
                            <tr key={label}>
                                <th scope="row" className="p-2 font-medium sm:p-3">
                                    {label}
                                </th>
                                {single ? (
                                    <td colSpan={count > 1 ? 2 : 1} className="p-2 sm:p-3">
                                        {result ? `${format.format(result.series)} kΩ` : 'Enter a reading'}
                                    </td>
                                ) : (
                                    <>
                                        <td className="p-2 sm:p-3">{result ? `≈ ${format.format(result.parallel)} kΩ` : '—'}</td>
                                        <td className="p-2 sm:p-3">{result ? `≈ ${format.format(result.series)} kΩ` : '—'}</td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-sm text-muted-foreground">Use readings above zero. Compare with the volume controls at maximum and the same settings throughout. Pots, switches, and extra resistors can shift jack readings, especially in series.</p>
        </div>
    );
}

export function HumbuckerSplitCalculator() {
    const id = useId();
    const [full, setFull] = useState('');
    const [kept, setKept] = useState('');
    const [shunt, setShunt] = useState('');
    const result = estimateHumbuckerSplit(Number(full), kept === '' ? Number(full) / 2 : Number(kept), shunt === '' ? undefined : Number(shunt));

    return (
        <div className="space-y-4">
            <p className="text-sm">Measure the full humbucker first. Enter the resistance of the coil that stays on, if you know it. An empty coil field assumes two similar coils.</p>
            <div className="grid gap-3 sm:grid-cols-3">
                {[
                    { key: 'full', label: 'Full humbucker', value: full, set: setFull, placeholder: '7.80' },
                    { key: 'kept', label: 'Kept coil (optional)', value: kept, set: setKept, placeholder: 'Half of full' },
                    { key: 'shunt', label: 'Split resistor (optional)', value: shunt, set: setShunt, placeholder: '1.5' },
                ].map(({ key, label, value, set, placeholder }) => (
                    <div key={key} className="space-y-1.5">
                        <Label htmlFor={`${id}-${key}`}>{label} (kΩ)</Label>
                        <Input id={`${id}-${key}`} type="number" inputMode="decimal" step="any" value={value} placeholder={placeholder} onChange={(event) => set(event.target.value)} />
                    </div>
                ))}
            </div>
            <p role="status" className="rounded-lg bg-muted p-3 text-sm">
                {result ? (
                    <>
                        <strong>Full split</strong> ≈ {format.format(result.split)} kΩ. <strong>Partial split</strong> {result.partial !== null ? `≈ ${format.format(result.partial)} kΩ.` : shunt !== '' ? 'Enter a positive split resistor value.' : `between roughly ${format.format(result.split)} and ${format.format(Number(full))} kΩ.`}
                    </>
                ) : full === '' ? (
                    'Enter the full humbucker reading to see the estimates.'
                ) : (
                    'Enter a positive full reading and a kept-coil reading below it, or leave the coil field blank.'
                )}
            </p>
            <p className="text-sm text-muted-foreground">This assumes series coils and a partial-split resistor across the coil being bypassed. Treat output-jack readings as ballparks.</p>
        </div>
    );
}
