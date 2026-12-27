import { describe, it, expect } from 'vitest';
import { parseReading, powerFromVoltage, voltageFromPower } from './power';

describe('powerFromVoltage', () => {
    it('applies the diode drop and band resistance', () => {
        expect(powerFromVoltage(12, '160-10m')).toBeCloseTo(6.0516);
        expect(powerFromVoltage(12, '2m')).toBeCloseTo(2.5215);
    });

    it('ignores probe polarity', () => {
        expect(powerFromVoltage(-12, '160-10m')).toBe(powerFromVoltage(12, '160-10m'));
    });
});

describe('voltageFromPower', () => {
    it('reverses powerFromVoltage', () => {
        expect(powerFromVoltage(voltageFromPower(5, '2m'), '2m')).toBeCloseTo(5);
    });

    it('never goes below zero', () => {
        expect(voltageFromPower(0, '160-10m')).toBe(0);
    });
});

describe('parseReading', () => {
    it('accepts a decimal point or comma', () => {
        expect(parseReading(' 12.5 ')).toBe(12.5);
        expect(parseReading('12,5')).toBe(12.5);
    });

    it('rejects anything that is not a number', () => {
        for (const input of ['', 'abc', '12V', '1,2,3', 'Infinity']) {
            expect(parseReading(input)).toBeNull();
        }
    });
});
