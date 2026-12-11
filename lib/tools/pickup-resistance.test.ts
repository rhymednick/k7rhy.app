import { describe, expect, it } from 'vitest';
import { combinePickupResistances, estimateHumbuckerSplit, estimatePickupResistance } from './pickup-resistance';

describe('estimatePickupResistance', () => {
    it('corrects an 8.5 kΩ reading loaded by 500 kΩ', () => {
        const result = estimatePickupResistance(8.5, 500)!;
        expect(result.estimatedKohms).toBeCloseTo(8.647, 3);
        expect(result.differenceKohms).toBeCloseTo(0.147, 3);
        expect(result.underestimatedPercent).toBeCloseTo(1.7, 5);
    });

    it('uses 1000 kΩ for a 1 MΩ load', () => {
        expect(estimatePickupResistance(10, 1000)?.estimatedKohms).toBeCloseTo(10.101, 3);
    });

    it.each([
        [0, 500],
        [-1, 500],
        [8, 0],
        [8, -1],
        [500, 500],
        [501, 500],
        [NaN, 500],
        [8, Infinity],
        [1e308, 1.1e308],
    ])('rejects invalid or unrepresentable inputs %s and %s', (jack, load) => {
        expect(estimatePickupResistance(jack, load)).toBeNull();
    });
});

describe('combinePickupResistances', () => {
    it('passes through a single pickup', () => {
        expect(combinePickupResistances([7.8])).toEqual({ series: 7.8, parallel: 7.8 });
    });

    it('calculates an unequal pair', () => {
        const result = combinePickupResistances([7.8, 6.2])!;
        expect(result.series).toBeCloseTo(14, 8);
        expect(result.parallel).toBeCloseTo(3.4542857, 6);
    });

    it('calculates three pickups', () => {
        const result = combinePickupResistances([6, 6, 6])!;
        expect(result.series).toBe(18);
        expect(result.parallel).toBe(2);
    });

    it.each([[], [0], [-1], [NaN], [Infinity], [6, 6, 6, 6]])('rejects invalid readings %j', (...readings) => {
        expect(combinePickupResistances(readings)).toBeNull();
    });
});

describe('estimateHumbuckerSplit', () => {
    it('uses the kept coil and accounts for the bypassed coil in parallel with the split resistor', () => {
        const result = estimateHumbuckerSplit(8, 5, 1.5)!;
        expect(result.split).toBe(5);
        expect(result.partial).toBe(6);
    });

    it('allows a ballpark without a known split resistor', () => {
        expect(estimateHumbuckerSplit(8, 4)).toEqual({ split: 4, partial: null });
        expect(estimateHumbuckerSplit(8, 8, 1.5)).toBeNull();
    });
});
