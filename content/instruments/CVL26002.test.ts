import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const serial = 'CVL26002';
const recordPath = join(process.cwd(), 'content/instruments', `${serial}.mdx`);
const imagePath = `/images/instruments/${serial}/placeholder.svg`;

describe('CVL26002 instrument record', () => {
    it('publishes the completed one-off Coupeville with its approved placeholder', () => {
        const source = readFileSync(recordPath, 'utf8');
        expect(source).toContain('publish: true');
        expect(source).toContain("name: 'Coupeville Golden Mini ProBucker'");
        expect(source).toContain("completed: '2026'");
        expect(source).toContain(`src: '${imagePath}'`);
        expect(source.split('---')[2].trimStart()).toMatch(/^<InstrumentSpec>/);
    });

    it('includes all three pickups and the full control map used on the case card', () => {
        const source = readFileSync(recordPath, 'utf8');

        expect(source).toContain('position="neck" type="mini-humbucker" brand="Epiphone" model="Mini ProBucker"');
        expect(source).toContain('position="middle" type="gold-foil" brand="GFS" model="Gold Foil"');
        expect(source).toContain('position="bridge" type="mini-humbucker" brand="Epiphone" model="Mini ProBucker"');

        const selectors = [...source.matchAll(/<Selector label="([^"]+)" [^>]* positions=\{3\}>([\s\S]*?)<\/Selector>/g)];
        expect(selectors.map((match) => match[1])).toEqual(['Pickup selector']);
        expect([...selectors[0][2].matchAll(/<SelectorPosition voice="([^"]+)">/g)].map((match) => match[1])).toEqual(['Neck', 'Neck + Bridge', 'Bridge']);
        const toggles = [...source.matchAll(/<Toggle label="Gold Foil toggle" slot="lower-control" hardware="mini-toggle" type="DPDT ON–ON">([\s\S]*?)<\/Toggle>/g)];
        expect(toggles).toHaveLength(1);
        expect([...toggles[0][1].matchAll(/<ToggleState state="([^"]+)"/g)].map((match) => match[1])).toEqual(['Off', 'Series Add']);
        expect(source).not.toMatch(/Parallel Add|47 kΩ|3P3T/);
        expect([...source.matchAll(/<Pot label="([^"]+)"[^>]* mechanism="standard">/g)].map((match) => match[1])).toEqual(['Master volume', 'Master tone']);

        for (const detail of ['500 kΩ audio-taper', '22 nF', '150 kΩ resistor and 1 nF capacitor in series', 'volume wiper to the tone pot’s clockwise terminal']) {
            expect(source).toContain(detail);
        }
    });

    it('uses an explicitly labeled placeholder image', () => {
        const placeholder = readFileSync(join(process.cwd(), 'public', imagePath), 'utf8');
        expect(placeholder).toContain('Image placeholder');
        expect(placeholder).toContain(serial);
    });
});
