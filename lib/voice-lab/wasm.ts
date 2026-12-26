import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import { compileComparison } from './compiler';
import { labResult, samplesFromRows, SolverError, type ResponseRow, type Simulator } from './ngspice';

// ngspice compiled to WebAssembly runs in a worker thread, so hosts without a native
// executable (such as Netlify Functions) can solve the same comparison deck. The worker
// keeps the engine's globals out of the server and can be stopped at the time limit.
const timeLimit = 2500;
const startLimit = 15000;

// The worker stays a plain module outside the server bundle. Builds trace it, and the
// engine package, from next.config.mjs. Hosts run the app from its root directory.
function workerPath() {
    return process.env.VOICE_LAB_WASM_WORKER ?? join(process.cwd(), 'lib', 'voice-lab', 'wasm-worker.mjs');
}

type Reply = { type: 'ready'; version: string } | { type: 'failed' } | { id: number; rows?: ResponseRow[]; error?: string };
type Engine = { worker: Worker; version: string };

let engine: Promise<Engine> | undefined;
let queue: Promise<unknown> = Promise.resolve();
let nextId = 0;

function startEngine() {
    const started = new Promise<Engine>((resolve, reject) => {
        const worker = new Worker(workerPath());
        const timer = setTimeout(() => fail(), startLimit);
        function fail() {
            clearTimeout(timer);
            void worker.terminate();
            reject(new SolverError('The WebAssembly solver could not start.', 503));
        }
        worker.once('error', fail);
        worker.once('message', (reply: Reply) => {
            clearTimeout(timer);
            if ('type' in reply && reply.type === 'ready') resolve({ worker, version: `ngspice-${reply.version}-wasm` });
            else fail();
        });
        // An idle worker must not keep a process alive.
        worker.unref();
    });
    started.catch(() => {
        if (engine === started) engine = undefined;
    });
    return started;
}

async function getEngine() {
    engine ??= startEngine();
    const current = engine;
    try {
        return { ...(await current), current };
    } catch {
        throw new SolverError('The WebAssembly solver could not start.', 503);
    }
}

export async function getWasmVersion() {
    return (await getEngine()).version;
}

function solve(worker: Worker, current: Promise<Engine>, deck: string) {
    const id = nextId++;
    return new Promise<ResponseRow[]>((resolve, reject) => {
        function settle() {
            clearTimeout(timer);
            worker.off('message', onMessage);
            worker.off('error', onError);
            worker.off('exit', onError);
        }
        function retire(error: SolverError) {
            settle();
            if (engine === current) engine = undefined;
            void worker.terminate();
            reject(error);
        }
        function onMessage(reply: Reply) {
            if (!('id' in reply) || reply.id !== id) return;
            settle();
            if (reply.rows) resolve(reply.rows);
            else reject(new SolverError(reply.error === 'incomplete' ? 'ngspice returned an incomplete frequency sweep.' : 'ngspice could not solve the selected circuit.'));
        }
        function onError() {
            retire(new SolverError('ngspice could not complete the simulation.'));
        }
        // A run that outlasts the limit is stopped with its worker. The next request starts a new one.
        const timer = setTimeout(() => retire(new SolverError('ngspice exceeded the simulation time limit.', 504)), timeLimit);
        worker.on('message', onMessage);
        worker.once('error', onError);
        worker.once('exit', onError);
        worker.postMessage({ id, deck });
    });
}

// One worker solves one deck at a time.
export const simulateWasm: Simulator = (request) => {
    const run = queue.then(async () => {
        const compiled = compileComparison(request);
        const { worker, version, current } = await getEngine();
        return labResult(compiled, version, samplesFromRows(await solve(worker, current, compiled.deck)));
    });
    queue = run.catch(() => {});
    return run;
};

// Lets tests and shutdown hooks release the worker.
export async function stopWasm() {
    const current = engine;
    engine = undefined;
    if (current) await (await current.catch(() => undefined))?.worker.terminate();
}
