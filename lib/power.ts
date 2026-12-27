// Effective resistance (ohms) at the dummy load's test point, by band.
export const BAND_RESISTANCE = {
    '160-10m': 25,
    '6m': 29,
    '2m': 60,
    '70cm': 32,
} as const;

export type Band = keyof typeof BAND_RESISTANCE;

const DIODE_DROP_VOLTS = 0.3;

/** Reads a multimeter entry, accepting a decimal comma. Returns null if it isn't a number. */
export function parseVoltage(input: string): number | null {
    const text = input.trim().replace(',', '.');
    if (text === '') return null;
    const value = Number(text);
    return Number.isFinite(value) ? value : null;
}

/** Probe polarity doesn't matter, so the diode drop is added to the reading's magnitude. */
export function powerFromVoltage(volts: number, band: Band): number {
    return (Math.abs(volts) + DIODE_DROP_VOLTS) ** 2 / BAND_RESISTANCE[band];
}
