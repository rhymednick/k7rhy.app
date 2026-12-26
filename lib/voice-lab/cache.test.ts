// @vitest-environment node
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSimulationCache } from './cache';
import { sweep } from './compiler';
import { factoryRequest, requestSchema, type LabResult } from './model';

let directory: string;
const engine = 'ngspice-44.2';
const version = async () => engine;
const point = { real: 1, imaginary: 0, db: 0, phase: 0 };
const trace = { active: [], bridgeSplit: false, silence: null, peakHz: null };
const result: LabResult = {
    engine,
    samples: Array.from({ length: sweep.count }, (_, index) => ({ hz: sweep.start * 10 ** (index / sweep.pointsPerDecade), reference: point, modified: point })),
    reference: trace,
    modified: trace,
};

beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'voice-lab-cache-test-'));
});
afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
});

describe('Voice Lab simulation cache', () => {
    it('coalesces simultaneous exact requests and reuses the saved response after restart', async () => {
        const solver = vi.fn(async () => result);
        const cache = createSimulationCache(directory, solver, version);
        const reordered = requestSchema.parse(Object.fromEntries(Object.entries(factoryRequest).reverse()));
        const answers = await Promise.all([cache(factoryRequest), cache(reordered), cache(factoryRequest)]);
        expect(answers.map(({ status }) => status).sort()).toEqual(['miss', 'shared', 'shared']);
        expect(answers.every((answer) => answer.result === result)).toBe(true);
        expect(solver).toHaveBeenCalledTimes(1);
        await expect(cache(factoryRequest)).resolves.toEqual({ result, status: 'hit' });

        const restarted = createSimulationCache(directory, solver, version);
        await expect(restarted(factoryRequest)).resolves.toEqual({ result, status: 'hit' });
        expect(solver).toHaveBeenCalledTimes(1);
    });

    it('solves again for a different exact knob value, load or ngspice version', async () => {
        const solve = vi.fn(async () => result);
        const cache = createSimulationCache(directory, solve, version);
        await cache(factoryRequest);
        await expect(cache({ ...factoryRequest, player: { ...factoryRequest.player, volume: 9.99 } })).resolves.toMatchObject({ status: 'miss' });
        await expect(cache({ ...factoryRequest, load: { ...factoryRequest.load, cableCapacitance: 680e-12 } })).resolves.toMatchObject({ status: 'miss' });
        expect(solve).toHaveBeenCalledTimes(3);

        const updated = { ...result, engine: 'ngspice-46' };
        const upgraded = createSimulationCache(
            directory,
            async () => updated,
            async () => updated.engine
        );
        await expect(upgraded(factoryRequest)).resolves.toEqual({ result: updated, status: 'miss' });
    });

    it('retries failed solves and recovers from corrupt files', async () => {
        const solve = vi.fn(async () => result).mockRejectedValueOnce(new Error('Transient failure'));
        const cache = createSimulationCache(directory, solve, version);
        await expect(cache(factoryRequest)).rejects.toThrow('Transient failure');
        expect(await readdir(directory)).toEqual([]);
        await expect(cache(factoryRequest)).resolves.toMatchObject({ status: 'miss' });

        const [file] = await readdir(directory);
        await writeFile(join(directory, file), '{broken');
        const restarted = createSimulationCache(directory, solve, version);
        await expect(restarted(factoryRequest)).resolves.toMatchObject({ status: 'miss' });
        await expect(restarted(factoryRequest)).resolves.toMatchObject({ status: 'hit' });
        expect(solve).toHaveBeenCalledTimes(3);
    });

    it('serves warm results even while both solver slots are occupied', async () => {
        const release: Array<() => void> = [];
        const solve = vi
            .fn(async () => result)
            .mockImplementation(() => new Promise((resolve) => release.push(() => resolve(result))))
            .mockResolvedValueOnce(result);
        const cache = createSimulationCache(directory, solve, version);
        const withVolume = (volume: number) => ({ ...factoryRequest, player: { ...factoryRequest.player, volume } });
        await cache(factoryRequest);
        const first = cache(withVolume(6));
        const second = cache(withVolume(7));
        try {
            await vi.waitFor(() => expect(release).toHaveLength(2));
            await expect(cache(factoryRequest)).resolves.toMatchObject({ status: 'hit' });
            await expect(cache(withVolume(8))).rejects.toMatchObject({ status: 429 });
        } finally {
            release.forEach((finish) => finish());
            await Promise.all([first, second]);
        }
        expect(solve).toHaveBeenCalledTimes(3);
    });

    it('continues to serve memory hits without writable disk storage', async () => {
        const file = join(directory, 'file');
        await writeFile(file, '');
        const solve = vi.fn(async () => result);
        const cache = createSimulationCache(file, solve, version);
        await expect(cache(factoryRequest)).resolves.toMatchObject({ status: 'miss' });
        await expect(cache(factoryRequest)).resolves.toMatchObject({ status: 'hit' });
        expect(solve).toHaveBeenCalledTimes(1);
    });
});
