// @vitest-environment node
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compileComparison, operatingState, sweep, trackFraction } from './compiler';
import { factoryRequest, requestSchema, type LabRequest, type Player } from './model';
import { parseResponse, simulate } from './ngspice';

const enhanced = (player: Partial<Player> = {}): LabRequest => ({
    ...factoryRequest,
    hardware: { ...factoryRequest.hardware, scheme: 'enhanced' },
    player: { ...factoryRequest.player, bleedMode: 'direct', ...player },
});

afterEach(() => vi.unstubAllEnvs());

describe('Relay Lipstick Rev 1.0', () => {
    it.each([
        ['bridge', false, ['bridge']],
        ['both', false, ['bridge', 'neck']],
        ['neck', false, ['neck']],
        ['bridge', true, ['bridge', 'middle']],
        ['both', true, ['bridge', 'middle', 'neck']],
        ['neck', true, ['middle', 'neck']],
    ] as const)('matches selector %s and push-push %s', (selector, middleAdd, expected) => {
        const request = { ...factoryRequest, player: { ...factoryRequest.player, selector, middleAdd } };
        const compiled = compileComparison(request);
        expect(compiled.modified.active).toEqual(expected);
        expect(compiled.modified.bridgeSplit).toBe(middleAdd);
        expect(compiled.netlist.includes('Rmod_bridge_split mod_bridge_junction 0 2200')).toBe(middleAdd);
        expect(compiled.netlist).not.toContain('Rmod_neck_split');
    });

    it('models audio taper and keeps the split with the middle omitted', () => {
        expect([0, 5, 10].map((knob) => trackFraction(knob, 'audio'))).toEqual([0, 0.1, 1]);
        expect(trackFraction(5, 'linear')).toBe(0.5);
        const hardware = { ...factoryRequest.hardware, pickups: { ...factoryRequest.hardware.pickups, middle: null } };
        const player = { ...factoryRequest.player, middleAdd: true };
        expect(operatingState(hardware, player, 'coherent')).toEqual({ active: ['bridge', 'neck'], bridgeSplit: true, splitSlots: ['bridge'], silence: null });
        expect(compileComparison({ ...factoryRequest, hardware, player }).netlist).not.toContain('Vmod_middle');
    });

    it('rejects incompatible, oversized-scope and unknown configurations', () => {
        const parse = (patch: object) => requestSchema.safeParse({ ...factoryRequest, ...patch }).success;
        expect(parse({})).toBe(true);
        expect(parse({ netlist: '.control' })).toBe(false);
        expect(parse({ revision: '2.0' })).toBe(false);
        expect(parse({ model: 'relay-arc' })).toBe(false);
        expect(parse({ analysis: 'sweep' })).toBe(false);
        expect(parse({ player: { ...factoryRequest.player, bleedMode: 'direct' } })).toBe(false);
        expect(parse({ load: { ...factoryRequest.load, ampResistance: Infinity } })).toBe(false);
        expect(parse({ hardware: { ...factoryRequest.hardware, toneCapacitance: 1 } })).toBe(false);
        expect(parse({ hardware: { ...factoryRequest.hardware, pickups: { bridge: null, middle: null, neck: null } } })).toBe(false);
        expect(parse({ hardware: { ...factoryRequest.hardware, pickups: { ...factoryRequest.hardware.pickups, bridge: 'gfs-lipstick-pickup' } } })).toBe(false);
    });

    it('reports a missing solver and rejects malformed data', async () => {
        vi.stubEnv('VOICE_LAB_NGSPICE', '/nonexistent/voice-lab-ngspice');
        await expect(simulate(factoryRequest)).rejects.toMatchObject({ status: 503 });
        expect(() => parseResponse('frequency real imag\n20 1 1')).toThrow('incomplete');
    });
});

describe.runIf(process.env.VOICE_LAB_INTEGRATION === '1')('real ngspice AC integration', () => {
    async function expectEquivalent(request: LabRequest) {
        const { engine, samples } = await simulate(request);
        expect(engine).toMatch(/^ngspice-/);
        expect(samples).toHaveLength(sweep.count);
        for (const { reference, modified } of samples) {
            expect(modified.real).toBeCloseTo(reference.real, 10);
            expect(modified.imaginary).toBeCloseTo(reference.imaginary, 10);
        }
    }

    it('matches a hand-calculated RC low-pass magnitude and phase', async () => {
        const directory = mkdtempSync(join(tmpdir(), 'voice-lab-test-'));
        try {
            const fixture = ['Known RC fixture', 'Vin input 0 AC 1', 'R1 input ref_report 1000', 'C1 ref_report 0 1e-7', 'E1 mod_report 0 ref_report 0 1', '.control' + compileComparison(factoryRequest).netlist.split('.control')[1]];
            writeFileSync(join(directory, 'rc.cir'), fixture.join('\n'));
            await promisify(execFile)(process.env.VOICE_LAB_NGSPICE ?? 'ngspice', ['-n', '-b', 'rc.cir'], { cwd: directory, timeout: 2500 });
            const samples = parseResponse(readFileSync(join(directory, 'response.dat'), 'utf8'));
            for (const { hz, reference } of samples) {
                const omegaRC = 2 * Math.PI * hz * 1000 * 1e-7;
                expect(reference.db).toBeCloseTo(-10 * Math.log10(1 + omegaRC ** 2), 9);
                expect(reference.phase).toBeCloseTo((-180 * Math.atan(omegaRC)) / Math.PI, 9);
            }
        } finally {
            rmSync(directory, { recursive: true, force: true });
        }
    });

    it('proves factory, Direct and endpoint equivalences', async () => {
        await expectEquivalent(factoryRequest);
        await expectEquivalent(enhanced({ volume: 5, tone: 3.2, middleAdd: true }));
        for (const volume of [0, 0.01, 3, 6, 9.99, 10]) {
            await expectEquivalent(enhanced({ volume, tone: 10, bleedMode: 'reactive' }));
        }
        for (const tone of [0, 0.01, 5, 9.99, 10]) {
            for (const bleedMode of ['direct', 'off', 'reactive'] as const) {
                await expectEquivalent(enhanced({ volume: 10, tone, bleedMode }));
            }
        }
    });

    it('distinguishes the three bleed modes away from endpoints', async () => {
        const requests = (['direct', 'off', 'reactive'] as const).map((bleedMode) => enhanced({ volume: 5, tone: 5, bleedMode }));
        const results = await Promise.all(requests.map(simulate));
        const levels = results.map(({ samples }) => samples[140].modified.db!.toFixed(3));
        expect(new Set(levels).size).toBe(3);
    });

    it('models omitted pickups and zero volume without ghost signals', async () => {
        const silent = await simulate({
            ...factoryRequest,
            hardware: { ...factoryRequest.hardware, pickups: { bridge: null, middle: null, neck: 'gfs-neck-pickup' } },
            player: { ...factoryRequest.player, selector: 'bridge', middleAdd: true },
        });
        expect(silent.modified.silence).toBeTruthy();
        expect(silent.samples.every((point) => point.modified.db === null && point.reference.db !== null)).toBe(true);
        const zero = await simulate(enhanced({ volume: 0, tone: 5, bleedMode: 'reactive' }));
        expect(zero.samples.every((point) => point.reference.db === null && point.modified.db === null)).toBe(true);
        const retainedSplit = await simulate({
            ...factoryRequest,
            hardware: { ...factoryRequest.hardware, pickups: { bridge: 'gfs-bridge-pickup', middle: null, neck: null } },
            player: { ...factoryRequest.player, selector: 'bridge', middleAdd: true },
        });
        expect(retainedSplit.modified).toMatchObject({ active: ['bridge'], bridgeSplit: true, splitSlots: ['bridge'], silence: null });
    });

    it('keeps unexcited connected pickups as electrical loads', async () => {
        const request: LabRequest = {
            ...factoryRequest,
            hardware: { ...factoryRequest.hardware, pickups: { ...factoryRequest.hardware.pickups, neck: null } },
            load: { ...factoryRequest.load, excitation: 'bridge' },
        };
        const result = await simulate(request);
        expect(result.reference.silence).toBeNull();
        expect(result.modified.silence).toBeNull();
        expect(result.samples[140].reference.db).not.toBeCloseTo(result.samples[140].modified.db!, 3);
    });

    it('kills an overdue solver and returns a timeout', async () => {
        const directory = mkdtempSync(join(tmpdir(), 'voice-lab-timeout-test-'));
        try {
            const executable = join(directory, 'slow-solver');
            writeFileSync(executable, '#!/bin/sh\nexec sleep 10\n', { mode: 0o700 });
            vi.stubEnv('VOICE_LAB_NGSPICE', executable);
            await expect(simulate(factoryRequest)).rejects.toMatchObject({ status: 504 });
        } finally {
            rmSync(directory, { recursive: true, force: true });
        }
    });
});
