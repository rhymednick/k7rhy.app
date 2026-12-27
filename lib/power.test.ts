import { describe, it, expect } from 'vitest';
import { parseVoltage, powerFromVoltage } from './power';

describe('powerFromVoltage', () => {
    it('applies the diode drop and band resistance', () => {
        expect(powerFromVoltage(12, '160-10m')).toBeCloseTo(6.0516);
        expect(powerFromVoltage(12, '2m')).toBeCloseTo(2.5215);
    });

    it('ignores probe polarity', () => {
        expect(powerFromVoltage(-12, '160-10m')).toBe(powerFromVoltage(12, '160-10m'));
    });
});

describe('parseVoltage', () => {
    it('accepts a decimal point or comma', () => {
        expect(parseVoltage(' 12.5 ')).toBe(12.5);
        expect(parseVoltage('12,5')).toBe(12.5);
    });

    it('rejects anything that is not a number', () => {
        for (const input of ['', 'abc', '12V', '1,2,3', 'Infinity']) {
            expect(parseVoltage(input)).toBeNull();
        }
    });
});
