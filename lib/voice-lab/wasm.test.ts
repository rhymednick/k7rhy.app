// @vitest-environment node
import { afterAll, describe, expect, it } from 'vitest';
import { sweep } from './compiler';
import { circuitIds, circuitRegistry, factoryRequest, requestSchema, stockRequest, type LabRequest } from './model';
import { simulate } from './ngspice';
import { getWasmVersion, simulateWasm, stopWasm } from './wasm';

afterAll(stopWasm);

// The WebAssembly engine ships with the dependencies, so these checks run in every build.
describe('WebAssembly ngspice', () => {
    it('solves the stock comparison on the fixed sweep', async () => {
        const result = await simulateWasm(factoryRequest);
        expect(result.engine).toMatch(/^ngspice-\d[\d.]*-wasm$/);
        expect(await getWasmVersion()).toBe(result.engine);
        expect(result.samples).toHaveLength(sweep.count);
        expect(result.samples[0].hz).toBeCloseTo(sweep.start, 9);
        expect(result.samples.at(-1)!.hz).toBeCloseTo(sweep.stop, 6);
        for (const { modified, reference } of result.samples) {
            expect(modified.real).toBeCloseTo(reference.real, 12);
            expect(modified.imaginary).toBeCloseTo(reference.imaginary, 12);
        }
        // The engine's input hook must not leak a browser global into the server.
        expect('window' in globalThis).toBe(false);
    }, 30000);

    it('replaces the previous deck on each run', async () => {
        const quiet: LabRequest = { ...factoryRequest, player: { ...factoryRequest.player, volume: 2 } };
        const [full, reduced, again] = [await simulateWasm(factoryRequest), await simulateWasm(quiet), await simulateWasm(factoryRequest)];
        expect(reduced.samples[102].modified.db!).toBeLessThan(full.samples[102].modified.db! - 1);
        expect(again.samples).toEqual(full.samples);
    }, 30000);

    it('serializes concurrent requests on one engine', async () => {
        const requests = [2, 4, 6, 8].map((volume): LabRequest => ({ ...factoryRequest, player: { ...factoryRequest.player, volume } }));
        const results = await Promise.all(requests.map(simulateWasm));
        const levels = results.map(({ samples }) => samples[102].modified.db!);
        expect([...levels].sort((a, b) => a - b)).toEqual(levels);
    }, 30000);

    it('reports a grounded output as silence', async () => {
        const zero = await simulateWasm({ ...factoryRequest, player: { ...factoryRequest.player, volume: 0 } });
        expect(zero.modified.silence).not.toBeNull();
        expect(zero.samples.every(({ modified }) => modified.db === null)).toBe(true);
    }, 30000);
});

describe.runIf(process.env.VOICE_LAB_INTEGRATION === '1')('WebAssembly and native ngspice parity', () => {
    it.each(circuitIds)(
        'matches the native solver for every %s selector and mode',
        async (id) => {
            const stock = stockRequest(id);
            for (const selector of circuitRegistry[id].positions) {
                for (const modeOn of circuitRegistry[id].switchLabel ? [false, true] : [undefined]) {
                    const request = requestSchema.parse({ ...stock, player: { ...stock.player, selector, modeOn, volume: 7, tone: 3 } });
                    const [native, wasm] = [await simulate(request), await simulateWasm(request)];
                    wasm.samples.forEach((sample, index) => {
                        for (const key of ['reference', 'modified'] as const) {
                            const expected = native.samples[index][key];
                            const scale = Math.max(Math.hypot(expected.real, expected.imaginary), 1e-12);
                            expect(Math.hypot(sample[key].real - expected.real, sample[key].imaginary - expected.imaginary) / scale).toBeLessThan(1e-9);
                        }
                    });
                }
            }
        },
        60000
    );
});
