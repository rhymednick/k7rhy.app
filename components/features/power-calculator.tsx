'use client';
import React, { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Band, BAND_RESISTANCE, parseVoltage, powerFromVoltage } from '@/lib/power';

/** Inline link that opens the voltage-to-power calculator in a flyout. */
const PowerCalculator = () => {
    const id = useId();
    const [voltage, setVoltage] = useState('');
    const [band, setBand] = useState<Band>('160-10m');
    const [result, setResult] = useState('');
    const [error, setError] = useState('');

    const clearResult = () => {
        setResult('');
        setError('');
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        const volts = parseVoltage(voltage);
        setResult(volts === null ? '' : powerFromVoltage(volts, band).toFixed(1));
        setError(volts === null ? 'Enter the voltage as a number, such as 12.5.' : '');
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <button type="button" className="inline font-bold hover:underline">
                    Power Calculator Tool
                </button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle>Power Calculator Tool</SheetTitle>
                    <SheetDescription>Enter your measured voltage and frequency band to calculate the output power.</SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="grid gap-4 mt-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor={`${id}-voltage`} className="col-span-2 font-bold text-right">
                            Voltage (V):
                        </Label>
                        <Input
                            id={`${id}-voltage`}
                            inputMode="decimal"
                            placeholder="Voltage (V)"
                            className="col-span-2"
                            value={voltage}
                            onChange={(e) => {
                                setVoltage(e.target.value);
                                clearResult();
                            }}
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor={`${id}-band`} className="col-span-2 font-bold text-right">
                            Band:
                        </Label>
                        <div className="col-span-2">
                            <Select
                                value={band}
                                onValueChange={(value) => {
                                    setBand(value as Band);
                                    clearResult();
                                }}
                            >
                                <SelectTrigger id={`${id}-band`}>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(BAND_RESISTANCE).map((name) => (
                                        <SelectItem key={name} value={name}>
                                            {name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor={`${id}-power`} className="col-span-2 font-bold text-right">
                            Power (W):
                        </Label>
                        <output id={`${id}-power`} className="col-span-2 min-h-11 rounded-lg bg-blue-200 p-3 font-bold text-black">
                            {result}
                        </output>
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}

                    <Button type="submit">Calculate Power</Button>
                </form>
            </SheetContent>
        </Sheet>
    );
};

export default PowerCalculator;
