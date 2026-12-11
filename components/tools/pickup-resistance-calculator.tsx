'use client';

import { useId, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { estimatePickupResistance } from '@/lib/tools/pickup-resistance';

const presets = [
    ['250', '250 kΩ'],
    ['300', '300 kΩ'],
    ['500', '500 kΩ'],
    ['1000', '1 MΩ'],
    ['custom', 'Custom value'],
];
const format = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 4 });

export function PickupResistanceCalculator() {
    const id = useId();
    const [measured, setMeasured] = useState('7.80');
    const [preset, setPreset] = useState('500');
    const [custom, setCustom] = useState('');
    const load = preset === 'custom' ? custom : preset;
    const result = estimatePickupResistance(Number(measured), Number(load));
    const jackInvalid = measured !== '' && !(Number(measured) > 0 && Number.isFinite(Number(measured)));
    const loadInvalid = load !== '' && !(Number(load) > 0 && Number.isFinite(Number(load)));
    const outsideRange = !jackInvalid && !loadInvalid && load !== '' && Number(measured) >= Number(load);

    return (
        <div className="space-y-5 rounded-xl border bg-card p-4 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label htmlFor={`${id}-jack`}>Measured output-jack resistance (kΩ)</Label>
                    <Input id={`${id}-jack`} type="number" inputMode="decimal" step="any" value={measured} onChange={(event) => setMeasured(event.target.value)} aria-invalid={jackInvalid || outsideRange} aria-describedby={`${id}-result`} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor={`${id}-preset`}>Volume pot or effective parallel load</Label>
                    <select id={`${id}-preset`} className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" value={preset} onChange={(event) => setPreset(event.target.value)}>
                        {presets.map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>
                {preset === 'custom' && (
                    <div className="space-y-1.5 sm:col-start-2">
                        <Label htmlFor={`${id}-load`}>Custom parallel resistance (kΩ)</Label>
                        <Input id={`${id}-load`} type="number" inputMode="decimal" step="any" value={custom} onChange={(event) => setCustom(event.target.value)} aria-invalid={loadInvalid || outsideRange} aria-describedby={`${id}-result`} />
                    </div>
                )}
            </div>
            <div id={`${id}-result`} aria-live="polite" aria-atomic="true" className="rounded-lg bg-muted p-4">
                {result ? (
                    <dl className="grid gap-3 text-sm sm:grid-cols-3">
                        <div>
                            <dt>Estimated pickup or network</dt>
                            <dd className="font-mono text-lg font-semibold">≈ {format.format(result.estimatedKohms)} kΩ</dd>
                        </div>
                        <div>
                            <dt>Absolute difference</dt>
                            <dd className="font-mono text-lg font-semibold">≈ {format.format(result.differenceKohms)} kΩ</dd>
                        </div>
                        <div>
                            <dt>Reading underestimates by</dt>
                            <dd className="font-mono text-lg font-semibold">≈ {format.format(result.underestimatedPercent)}%</dd>
                        </div>
                    </dl>
                ) : (
                    <p className="text-sm">{measured === '' || load === '' ? 'Enter both resistances in kΩ.' : outsideRange ? 'The jack reading must be lower than the parallel load.' : jackInvalid || loadInvalid ? 'Enter a finite resistance greater than zero for both values.' : 'These values are outside the calculator’s range.'}</p>
                )}
            </div>
            <p className="text-sm text-muted-foreground">The estimate depends on the accuracy of the meter and the actual pot resistance. A pot’s measured resistance can differ from its marked value.</p>
        </div>
    );
}
