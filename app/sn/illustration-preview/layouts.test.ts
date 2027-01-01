import { expect, it } from 'vitest';
import { buildLayoutPreview, layoutPreviews } from './layouts';

it.each(layoutPreviews)('validates $name with the serial record illustration rules', (fixture) => {
    const illustration = buildLayoutPreview(fixture);
    expect(illustration.pickups).toHaveLength(3);
    expect(illustration.controls.length).toBeGreaterThanOrEqual(3);
});

it('shares the outboard selector and staggered knob spacing across the three-knob Coupevilles', () => {
    const [first, second] = layoutPreviews.filter(({ id }) => id === 'coupeville-a' || id === 'coupeville-c').map(buildLayoutPreview);
    const positions = first.controls.map(({ placement }) => placement);
    expect(second.controls.map(({ placement }) => placement)).toEqual(positions);
    const [selector, upper, middle, lower] = positions;
    expect(selector.x).toBeLessThan(80);
    const straightLineX = upper.x + ((middle.y - upper.y) / (lower.y - upper.y)) * (lower.x - upper.x);
    const middleOffset = middle.x - straightLineX;
    expect(middleOffset).toBeGreaterThanOrEqual(7);
    expect(middleOffset).toBeLessThanOrEqual(10);
    expect(middle.y - upper.y).toBeGreaterThanOrEqual(40);
    expect(lower.y - middle.y).toBeGreaterThanOrEqual(40);
});
