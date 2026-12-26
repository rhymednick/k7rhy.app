import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { sweep } from './compiler';
import { slots, type LabRequest, type LabResult } from './model';
import { getNgspiceVersion, simulate, SolverError, type Simulator } from './ngspice';
import { getWasmVersion, simulateWasm } from './wasm';

// Advance when the compiler or response calculation changes without a model revision.
const cacheRevision = 2;
const memoryLimit = 64;
const diskSlots = 1024;
const entryByteLimit = 64 * 1024;
const solverLimit = 2;
const lookupLimit = 16;

const finiteNumber = z.number().finite();
const complex = z.object({ real: finiteNumber, imaginary: finiteNumber, db: finiteNumber.nullable(), phase: finiteNumber.nullable() });
const trace = z.object({ active: z.array(z.enum(slots)).max(slots.length), bridgeSplit: z.boolean(), splitSlots: z.array(z.enum(slots)).max(slots.length).optional(), silence: z.string().nullable(), peakHz: finiteNumber.nullable() });
const diskEntry = z.object({
    key: z.string(),
    result: z.object({
        engine: z.string(),
        samples: z.array(z.object({ hz: finiteNumber, reference: complex, modified: complex })).length(sweep.count),
        reference: trace,
        modified: trace,
    }),
});

type Resolution = { result: LabResult; status: 'hit' | 'miss' | 'shared' };

export function createSimulationCache(directory: string, solver: Simulator, getVersion: () => Promise<string>) {
    const memory = new Map<string, LabResult>();
    const pending = new Map<string, Promise<Resolution>>();
    let running = 0;

    function remember(key: string, result: LabResult) {
        memory.delete(key);
        memory.set(key, result);
        const oldest = memory.keys().next();
        if (memory.size > memoryLimit && !oldest.done) memory.delete(oldest.value);
    }

    async function readDisk(path: string, key: string, engine: string) {
        try {
            if ((await stat(path)).size > entryByteLimit) return;
            const entry = diskEntry.safeParse(JSON.parse(await readFile(path, 'utf8')));
            if (entry.success && entry.data.key === key && entry.data.result.engine === engine) return entry.data.result;
        } catch {
            // Missing, corrupt or unavailable cache storage is a cache miss.
        }
    }

    async function writeDisk(path: string, key: string, result: LabResult) {
        const entry = JSON.stringify({ key, result });
        if (Buffer.byteLength(entry) > entryByteLimit) return;
        const temporary = `${path}.${randomUUID()}.tmp`;
        try {
            await mkdir(directory, { recursive: true, mode: 0o700 });
            await writeFile(temporary, entry, { flag: 'wx', mode: 0o600 });
            await rename(temporary, path);
        } catch {
            // A read-only or unavailable directory still leaves the memory cache available.
            await rm(temporary, { force: true }).catch(() => {});
        }
    }

    async function resolve(request: LabRequest, key: string, engine: string): Promise<Resolution> {
        // A collision replaces this slot on write. Reads always check the full key.
        const slot = Number.parseInt(key.slice(0, 3), 16) % diskSlots;
        const path = join(directory, `${slot}.json`);
        const stored = await readDisk(path, key, engine);
        if (stored) {
            remember(key, stored);
            return { result: stored, status: 'hit' };
        }

        if (running >= solverLimit) throw new SolverError('The simulator is busy. Try again in a moment.', 429);
        running += 1;
        try {
            const result = await solver(request);
            if (result.engine === engine) {
                remember(key, result);
                await writeDisk(path, key, result);
            }
            return { result, status: 'miss' };
        } finally {
            running -= 1;
        }
    }

    return async (request: LabRequest): Promise<Resolution> => {
        const engine = await getVersion();
        // The request schema fixes property order and includes the circuit and pickup revisions.
        const key = createHash('sha256')
            .update(JSON.stringify([cacheRevision, engine, request]))
            .digest('hex');
        const known = memory.get(key);
        if (known) {
            remember(key, known);
            return { result: known, status: 'hit' };
        }
        const shared = pending.get(key);
        if (shared) return { result: (await shared).result, status: 'shared' };
        if (pending.size >= lookupLimit) throw new SolverError('The simulator is busy. Try again in a moment.', 429);

        const job = resolve(request, key, engine).finally(() => pending.delete(key));
        pending.set(key, job);
        return job;
    };
}

// WebAssembly is the default solver. VOICE_LAB_SOLVER=native uses the ngspice executable instead.
const native = () => process.env.VOICE_LAB_SOLVER === 'native';

export const cachedSimulation = createSimulationCache(
    process.env.VOICE_LAB_CACHE_DIR ?? join(process.cwd(), '.next', 'cache', 'voice-lab'),
    (request) => (native() ? simulate(request) : simulateWasm(request)),
    () => (native() ? getNgspiceVersion() : getWasmVersion())
);
