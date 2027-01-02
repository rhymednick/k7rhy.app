// @vitest-environment node

import { readdirSync, readFileSync } from 'node:fs';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { instrumentSchema } from '@/content-collections';
import type { InstrumentFrontmatter } from '@/types/instrument';
import { buildControlIllustration } from './control-illustration';
import { validateInstrumentDocument } from './validation';

function record(serial: string) {
    const { data, content } = matter(readFileSync(`content/instruments/${serial}.mdx`, 'utf8'));
    return { ...data, content } as InstrumentFrontmatter;
}

const pickup = '<Pickup position="neck" type="humbucker" brand="GFS" model="Example" />';
const selector = '<Selector label="Pickup selector" slot="selector" positions={3} />';
const volume = '<Pot label="Master volume" slot="upper-knob" mechanism="push-pull" />';
const tone = '<Pot label="Master tone" slot="lower-knob" mechanism="standard" />';
const config = { body: 'relay', template: 'relay-staggered' };

function fixture(controls: string, pickups = pickup) {
    return `<InstrumentSpec>
    <PickupConfiguration>
        ${pickups}
    </PickupConfiguration>
    <ControlLayout>
        ${controls}
    </ControlLayout>
</InstrumentSpec>`;
}

describe('serial record control illustrations', () => {
    it('validates every opted-in record from source, including unpublished records', () => {
        // Collection transforms can drop invalid documents, so verify the input files before Next builds.
        for (const path of readdirSync('content/instruments', { recursive: true, encoding: 'utf8' })) {
            if (!path.endsWith('.mdx')) continue;
            const serial = path.slice(0, -4);
            const data = record(serial);
            if (!Object.hasOwn(data, 'illustration')) continue;
            const parsed = instrumentSchema.safeParse(data);
            if (!parsed.success) throw new Error(`${serial} has an invalid illustrated record: ${parsed.error.message}`);
            expect(validateInstrumentDocument(serial, parsed.data).controlIllustration, serial).toBeDefined();
        }
    });

    it('shares the physical S-Type layout and preserves their different fourth controls', () => {
        const tomatillo = validateInstrumentDocument('STR26001', record('STR26001')).controlIllustration;
        const cunife = validateInstrumentDocument('STR26002', record('STR26002')).controlIllustration;
        expect(tomatillo?.body).toBe('s-type');
        expect(cunife?.body).toBe('s-type');
        expect(tomatillo?.controls.map(({ slot, marker, placement, hardware }) => ({ slot, marker, placement, hardware }))).toEqual(cunife?.controls.map(({ slot, marker, placement, hardware }) => ({ slot, marker, placement, hardware })));
        expect(tomatillo?.controls[3]).toMatchObject({ number: 4, label: 'Series switch', hardware: 'mini-toggle' });
        expect(cunife?.controls[3]).toMatchObject({ number: 4, label: 'Neck-add switch', hardware: 'mini-toggle' });
    });

    it('maps the published Gold Foil and PRS controls to their physical hardware', () => {
        const gold = validateInstrumentDocument('CVL26002', record('CVL26002')).controlIllustration;
        const prs = validateInstrumentDocument('PRS26001', record('PRS26001')).controlIllustration;
        expect(gold?.body).toBe('coupeville');
        expect(gold?.pickups.map(({ position, artwork }) => [position, artwork])).toEqual([
            ['neck', 'mini-humbucker'],
            ['middle', 'gold-foil'],
            ['bridge', 'mini-humbucker'],
        ]);
        expect(gold?.pickups.map(({ placement }) => placement.rotation)).toEqual([0, 0, 180]);
        expect(gold?.controls.map(({ slot, label, hardware }) => [slot, label, hardware])).toEqual([
            ['upper-toggle', 'Pickup selector', 'toggle'],
            ['upper-knob', 'Master volume', 'knob'],
            ['middle-knob', 'Master tone', 'knob'],
            ['lower-control', 'Gold Foil selector', 'mini-toggle'],
        ]);
        expect(prs?.body).toBe('prs-custom-24');
        expect(prs?.pickups.map(({ position, artwork }) => [position, artwork]).sort()).toEqual([
            ['bridge', 'humbucker'],
            ['neck', 'humbucker'],
        ]);
        expect(prs?.controls.map(({ slot, label, hardware }) => [slot, label, hardware])).toEqual([
            ['blade', 'Pickup selector', 'blade'],
            ['upper-knob', 'Master volume', 'knob'],
            ['lower-knob', 'Master tone', 'knob'],
        ]);
    });

    it('orders occupied template slots independently of the MDX order and accepts placement adjustments', () => {
        const illustration = buildControlIllustration('Relay preview', config, fixture(`${tone}\n${selector}\n${volume.replace('/>', 'x={234} markerY={284} />')}`));
        expect(illustration.controls.map(({ slot, number }) => [slot, number])).toEqual([
            ['selector', 1],
            ['upper-knob', 2],
            ['lower-knob', 3],
        ]);
        expect(illustration.controls[1]).toMatchObject({ placement: { x: 234 }, marker: { y: 284 } });
    });

    it('supports both Coupeville switch placements, optional slots, and the rotary harmonic shaper', () => {
        const upper = buildControlIllustration('Coupeville A', { body: 'coupeville', template: 'coupeville-upper-toggle' }, fixture(`<Selector label="Pickup selector" slot="upper-toggle" positions={3} />\n${volume}\n<HarmonicShaper slot="lower-control" />`));
        const lower = buildControlIllustration('Coupeville B', { body: 'coupeville', template: 'coupeville-lower-blade' }, fixture(`${volume}\n${selector.replace('slot="selector"', 'slot="blade"')}\n${tone}`));
        expect(upper.controls.map(({ number, hardware }) => [number, hardware])).toEqual([
            [1, 'toggle'],
            [2, 'knob'],
            [3, 'rotary'],
        ]);
        expect(lower.controls.map(({ hardware }) => hardware)).toEqual(['knob', 'blade', 'knob']);
    });

    it.each([
        [fixture(selector.replace('slot="selector"', '')), 'has no valid slot'],
        [fixture(`${selector}\n${selector}`), 'duplicate slot'],
        [fixture(selector.replace('/>', 'x={1e999} />')), 'must be a finite number'],
        [fixture(selector.replace('/>', 'markerY={441} />')), 'must be a finite number'],
        [fixture(selector, pickup.replace('type="humbucker"', 'type="unknown"')), 'unsupported pickup artwork'],
        [fixture(selector.replace('/>', 'hardware="knob" />')), 'unsupported hardware'],
        [fixture(`${selector}\n{${tone}}`), 'ControlLayout requires literal MDX component children'],
    ])('reports invalid illustration bindings on unpublished records', (content, error) => {
        const data = { ...record('REX26001'), content, publish: false, illustration: config };
        expect(() => validateInstrumentDocument('REX26001', data)).toThrow(`REX26001 control illustration: `);
        expect(() => validateInstrumentDocument('REX26001', data)).toThrow(error);
    });

    it('rejects unknown and incompatible body and template combinations', () => {
        expect(() => buildControlIllustration('Preview', { ...config, body: 'unknown' }, fixture(selector))).toThrow('unknown body');
        expect(() => buildControlIllustration('Preview', { ...config, template: 'unknown' }, fixture(selector))).toThrow('unknown template');
        expect(() => buildControlIllustration('Preview', { ...config, body: 's-type' }, fixture(selector))).toThrow('incompatible');
    });
});
