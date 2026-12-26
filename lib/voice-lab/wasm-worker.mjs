// Runs ngspice compiled to WebAssembly in its own thread. The engine defines a global
// `window` for its input hook, which must stay out of the server's own global scope.
import { parentPort } from 'node:worker_threads';
import { Simulation } from 'eecircuit-engine';

const sim = new Simulation();

function vector(result, name) {
    if (result.dataType !== 'complex') return undefined;
    return result.data.find((entry) => entry.name.toLowerCase() === name)?.values;
}

async function main() {
    await sim.start();
    const version = sim.getInitInfo().match(/\bngspice-(\d[\d.]*)/i)?.[1];
    if (!version) throw new Error('Unknown ngspice version');
    parentPort.postMessage({ type: 'ready', version });
    parentPort.on('message', async ({ id, deck }) => {
        try {
            sim.setNetList(deck);
            const result = await sim.runSim();
            if (sim.getError().length) return parentPort.postMessage({ id, error: 'solve' });
            const hz = vector(result, 'frequency');
            const reference = vector(result, 'v(ref_report)');
            const modified = vector(result, 'v(mod_report)');
            if (!hz || !reference || !modified || reference.length !== hz.length || modified.length !== hz.length) {
                return parentPort.postMessage({ id, error: 'incomplete' });
            }
            const rows = hz.map((point, index) => [point.real, reference[index].real, reference[index].img, modified[index].real, modified[index].img]);
            parentPort.postMessage({ id, rows });
        } catch {
            parentPort.postMessage({ id, error: 'run' });
        }
    });
}

main().catch(() => parentPort.postMessage({ type: 'failed' }));
