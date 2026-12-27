'use client';
import React, { useId, useState } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Band, BAND_RESISTANCE, MAX_WATTS, parseReading, powerFormula, powerFromVoltage, voltageFormula, voltageFromPower } from '@/lib/power';

const MODES = {
    power: { tab: 'Find power', input: 'Voltage (V):', output: 'Power (W):', unit: 'W', invalid: 'Enter the voltage as a number, such as 12.5.' },
    voltage: { tab: 'Find voltage', input: 'Power (W):', output: 'Voltage (V):', unit: 'V', invalid: 'Enter the power as a positive number, such as 5.' },
} as const;

type Mode = keyof typeof MODES;

function calculate(mode: Mode, input: string, band: Band) {
    const value = parseReading(input);
    // A lone minus sign or decimal point is a number still being typed.
    if (['', '-', '.', ','].includes(input.trim())) return null;
    if (value === null || (mode === 'voltage' && value < 0)) return { error: MODES[mode].invalid };

    const watts = mode === 'power' ? powerFromVoltage(value, band) : value;
    const answer = (mode === 'power' ? watts : voltageFromPower(value, band)).toFixed(1);
    const formula = mode === 'power' ? powerFormula(value, band) : voltageFormula(value, band);
    return { answer, formula, total: `= ${answer} ${MODES[mode].unit}`, atLimit: watts >= MAX_WATTS };
}

/** Inline link that opens the voltage-to-power calculator in a flyout. */
const PowerCalculator = () => {
    const id = useId();
    const [mode, setMode] = useState<Mode>('power');
    const [input, setInput] = useState('');
    const [band, setBand] = useState<Band>('160-10m');
    const result = calculate(mode, input, band);
    const labels = MODES[mode];

    return (
        <Sheet>
            <SheetTrigger asChild>
                {/* A span, not a button, so the link wraps with its sentence. */}
                <span
                    role="button"
                    tabIndex={0}
                    className="cursor-pointer font-bold hover:underline"
                    onKeyDown={(event) => {
                        if (event.key !== 'Enter' && event.key !== ' ') return;
                        event.preventDefault();
                        event.currentTarget.click();
                    }}
                >
                    Power Calculator Tool
                </span>
            </SheetTrigger>
            <SheetContent className="w-[85%] overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Power Calculator Tool</SheetTitle>
                    <SheetDescription>Convert between the voltage at the K7RHY 20 W dummy load&apos;s test points and your radio&apos;s output power.</SheetDescription>
                </SheetHeader>

                <Tabs
                    value={mode}
                    onValueChange={(value) => {
                        setMode(value as Mode);
                        setInput('');
                    }}
                    className="mt-4"
                >
                    <TabsList className="grid w-full grid-cols-2">
                        {Object.entries(MODES).map(([key, { tab }]) => (
                            <TabsTrigger key={key} value={key}>
                                {tab}
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <TabsContent value={mode} className="grid gap-4 mt-4">
                        <div className="grid grid-cols-[6.5rem_1fr] items-center gap-4">
                            <Label htmlFor={`${id}-input`} className="font-bold text-right">
                                {labels.input}
                            </Label>
                            <Input id={`${id}-input`} inputMode="decimal" value={input} onChange={(e) => setInput(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-[6.5rem_1fr] items-center gap-4">
                            <Label htmlFor={`${id}-band`} className="font-bold text-right">
                                Band:
                            </Label>
                            <div>
                                <Select value={band} onValueChange={(value) => setBand(value as Band)}>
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

                        <div className="grid grid-cols-[6.5rem_1fr] items-center gap-4">
                            <Label htmlFor={`${id}-output`} className="font-bold text-right">
                                {labels.output}
                            </Label>
                            <output id={`${id}-output`} className="min-h-11 rounded-lg bg-blue-200 p-3 font-bold text-black">
                                {result?.answer}
                            </output>
                        </div>

                        {result?.formula && (
                            <p className="text-center font-mono text-sm text-muted-foreground">
                                <span className="whitespace-nowrap">{result.formula}</span> <span className="whitespace-nowrap">{result.total}</span>
                            </p>
                        )}
                        {result?.error && (
                            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                                {result.error}
                            </p>
                        )}
                        {result?.atLimit && (
                            <p role="alert" className="rounded-lg border border-red-700 p-3 text-sm font-bold text-red-700 dark:border-red-400 dark:text-red-400">
                                Fire and burn risk: {MAX_WATTS} W or more. Stop transmitting. The resistors can get hot enough to burn you or start a fire, and the diode can be damaged.
                            </p>
                        )}
                    </TabsContent>
                </Tabs>
            </SheetContent>
        </Sheet>
    );
};

export default PowerCalculator;
