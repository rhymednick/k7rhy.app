// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { compileComparison, sweep } from './compiler';
import { circuitIds, circuitRegistry, factoryRequest, requestSchema, stockRequest, type LabRequest } from './model';
import { simulate } from './ngspice';

describe('documented Voice Lab circuits', () => {
    it('accepts every stock circuit and existing Lipstick setup files', () => {
        expect(requestSchema.parse(factoryRequest)).toEqual(factoryRequest);
        for (const id of circuitIds) expect(requestSchema.parse(stockRequest(id)).model).toBe(id);
    });

    it('validates the circuit’s positions, controls and split-capable pickups', () => {
        const arc = stockRequest('relay-arc');
        const reef = stockRequest('relay-reef');
        expect(requestSchema.safeParse({ ...arc, player: { ...arc.player, selector: 'both' } }).success).toBe(false);
        expect(requestSchema.safeParse({ ...arc, hardware: { ...arc.hardware, pickups: { ...arc.hardware.pickups, middle: 'torch-middle-pickup' } } }).success).toBe(false);
        expect(requestSchema.safeParse({ ...arc, hardware: { ...arc.hardware, scheme: 'enhanced' }, player: { ...arc.player, bleedMode: 'direct' } }).success).toBe(false);
        expect(requestSchema.safeParse({ ...reef, player: { ...reef.player, auxVolume: undefined } }).success).toBe(false);
        expect(requestSchema.safeParse({ ...reef, player: { ...reef.player, auxTone: 10 } }).success).toBe(false);
    });

    it('compiles the Arc switch table and parallel stock bleed', () => {
        const arc = stockRequest('relay-arc');
        const positions = circuitRegistry['relay-arc'].positions;
        const split = [[], ['middle'], ['middle'], ['neck'], ['neck']];
        positions.forEach((selector, index) => {
            const up = compileComparison({ ...arc, player: { ...arc.player, selector, modeOn: true, volume: 5 } });
            const down = compileComparison({ ...arc, player: { ...arc.player, selector, modeOn: false, volume: 5 } });
            expect(up.modified.splitSlots).toEqual(split[index]);
            expect(down.modified.splitSlots).toEqual([]);
            expect(up.netlist.includes('Cmod_arc_series mod_liverpool_hot mod_bus 6.8e-10')).toBe(index < 2);
            expect(down.netlist).not.toContain('Cmod_arc_series');
            expect(up.netlist).toContain('Cmod_bleed mod_bus mod_out 1e-9');
            expect(up.netlist).toContain('Rmod_bleed mod_bus mod_out 150000');
        });
    });

    it('puts Torch’s Edge Contour in series with the selector only when enabled', () => {
        const torch = stockRequest('relay-torch');
        const up = compileComparison({ ...torch, player: { ...torch.player, modeOn: true } });
        expect(up.netlist).toContain('Rmod_edge mod_selector mod_bus 150000');
        expect(up.netlist).toContain('Cmod_edge mod_selector mod_bus 2.2e-9');
        expect(up.netlist).toContain('Rmod_middle_0 mod_selector');
        expect(compileComparison(torch).netlist).not.toContain('Cmod_edge');
        expect(compileComparison(stockRequest('relay-velvet')).netlist).not.toContain('Rmod_bleed');
    });

    it('keeps Reef branch volumes independent and places each tone at the right node', () => {
        const reef = stockRequest('relay-reef');
        const grounded = compileComparison({ ...reef, player: { ...reef.player, volume: 0, auxVolume: 0 } });
        expect(grounded.netlist).toContain('Rmod_humbucker_volume_cw mod_bus 0 1000000');
        expect(grounded.netlist).toContain('Rmod_lipstick_volume_cw mod_bus 0 1000000');
        expect(grounded.netlist).not.toContain('Cmod_tone');
        expect(grounded.netlist).toContain('Emod_report mod_report 0 mod_bus 0 1');

        const plus = stockRequest('relay-reef-plus');
        const blend = { volume: 5, auxVolume: 5, tone: 5, auxTone: 5 };
        const coupled = compileComparison({ ...plus, player: { ...plus.player, ...blend } });
        expect(coupled.netlist).toContain('Rmod_humbucker_tone mod_humbucker_wiper mod_humbucker_tone_wiper 50000');
        expect(coupled.netlist).toContain('Rmod_lipstick_tone mod_lipstick_wiper mod_lipstick_tone_wiper 50000');

        const coupeville = stockRequest('coupeville-reef');
        const masterTone = compileComparison({ ...coupeville, player: { ...coupeville.player, volume: 5, auxVolume: 5, tone: 5 } });
        expect(masterTone.netlist).toContain('Rmod_tone mod_bus mod_tone_wiper 100000');
        expect(masterTone.netlist).not.toContain('Rmod_lipstick_tone');
        expect(masterTone.netlist).toContain('Rmod_bridge_0 mod_humbucker_wiper mod_bridge_0_r 3800');
    });
});

describe.runIf(process.env.VOICE_LAB_INTEGRATION === '1')('multi-model ngspice integration', () => {
    it.each(circuitIds.filter((id) => id !== 'relay-lipstick'))('solves every %s selector and mode with matching stock traces', async (id) => {
        const request = stockRequest(id);
        for (const selector of circuitRegistry[id].positions) {
            for (const modeOn of circuitRegistry[id].switchLabel ? [false, true] : [undefined]) {
                const next = requestSchema.parse({ ...request, player: { ...request.player, selector, modeOn, volume: 5, tone: 5 } });
                const result = await simulate(next);
                expect(result.samples).toHaveLength(sweep.count);
                for (const { modified, reference } of result.samples) {
                    expect(modified.real).toBeCloseTo(reference.real, 10);
                    expect(modified.imaginary).toBeCloseTo(reference.imaginary, 10);
                }
                expect(result.modified.silence).toBeNull();
            }
        }
    });

    it('solves audible contour and split changes, pickup swaps, and branch shutoff', async () => {
        const arc = stockRequest('relay-arc');
        const torch = stockRequest('relay-torch');
        const reef = stockRequest('relay-reef');
        const level = async (request: LabRequest) => (await simulate(request)).samples[102].modified.db;
        for (const base of [arc, torch]) {
            const request: LabRequest = { ...base, player: { ...base.player, selector: 'bridge-middle' } };
            expect(await level(request)).not.toBeCloseTo((await level({ ...request, player: { ...request.player, modeOn: true } }))!, 2);
        }
        const swapped = { ...torch, hardware: { ...torch.hardware, pickups: { ...torch.hardware.pickups, middle: 'gfs-lipstick-pickup' as const } } };
        expect(await level(swapped)).not.toBeCloseTo((await level(torch))!, 2);
        const lipsOnly = await simulate({ ...reef, player: { ...reef.player, volume: 0 } });
        expect(lipsOnly.modified.active).toEqual(['middle', 'neck']);
        expect(lipsOnly.samples[102].modified.db).not.toBeNull();
        const zero = await simulate({ ...reef, player: { ...reef.player, volume: 0, auxVolume: 0 } });
        expect(zero.samples.every(({ modified }) => modified.db === null)).toBe(true);
    });
});
