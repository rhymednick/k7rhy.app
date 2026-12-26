import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { compileComparison, sweep } from './compiler';
import type { ComplexResponse, LabRequest, LabResult, Sample } from './model';

const exec = promisify(execFile);
export class SolverError extends Error {
    constructor(
        message: string,
        public readonly status = 502
    ) {
        super(message);
    }
}

function engineFrom(output: string) {
    return output.match(/\bngspice-(\d[\d.]*)/i)?.[0];
}

function runNgspice(executable: string, args: string[], cwd?: string) {
    return exec(executable, args, {
        cwd,
        timeout: 2500,
        killSignal: 'SIGKILL',
        maxBuffer: 64 * 1024,
        env: { PATH: process.env.PATH, NODE_ENV: process.env.NODE_ENV, LC_ALL: 'C' },
    });
}

let versionProbe: { executable: string; version: Promise<string> } | undefined;

// Probe once per process, including when concurrent requests arrive on startup.
export function getNgspiceVersion() {
    const executable = process.env.VOICE_LAB_NGSPICE ?? 'ngspice';
    if (versionProbe?.executable === executable) return versionProbe.version;
    const version = runNgspice(executable, ['--version'])
        .then(({ stdout }) => {
            const engine = engineFrom(stdout);
            if (!engine) throw new Error('Unknown ngspice version');
            return engine;
        })
        .catch(() => {
            if (versionProbe?.version === version) versionProbe = undefined;
            throw new SolverError('ngspice is unavailable on this host.', 503);
        });
    versionProbe = { executable, version };
    return version;
}

function response(real: number, imaginary: number): ComplexResponse {
    const magnitude = Math.hypot(real, imaginary);
    if (magnitude === 0) return { real, imaginary, db: null, phase: null };
    return { real, imaginary, db: 20 * Math.log10(magnitude), phase: (180 * Math.atan2(imaginary, real)) / Math.PI };
}

export function parseResponse(data: string): Sample[] {
    const [header, ...rows] = data.trim().split(/\r?\n/);
    if (!/^frequency\s+v\(ref_report\)\s+v\(ref_report\)\s+v\(mod_report\)\s+v\(mod_report\)$/i.test(header.trim()) || rows.length !== sweep.count) {
        throw new SolverError('ngspice returned an incomplete frequency sweep.');
    }
    return rows.map((row, index) => {
        const values = row.trim().split(/\s+/).map(Number);
        const [hz, refRe, refIm, modRe, modIm] = values;
        const expected = sweep.start * 10 ** (index / sweep.pointsPerDecade);
        if (values.length !== 5 || !values.every(Number.isFinite) || Math.abs(hz / expected - 1) > 1e-7) {
            throw new SolverError('ngspice returned invalid frequency data.');
        }
        return { hz, reference: response(refRe, refIm), modified: response(modRe, modIm) };
    });
}

function peakFrequency(samples: Sample[], key: 'reference' | 'modified') {
    const peaks = samples.filter(({ [key]: point }, index) => {
        if (!index || index === samples.length - 1 || point.db === null) return false;
        return point.db > (samples[index - 1][key].db ?? -Infinity) && point.db > (samples[index + 1][key].db ?? -Infinity);
    });
    return peaks.length === 1 ? peaks[0].hz : null;
}

export type Simulator = (request: LabRequest) => Promise<LabResult>;

// Fixed arguments, an isolated directory, no inherited application secrets and no shell.
export const simulate: Simulator = async (request) => {
    const compiled = compileComparison(request);
    const cwd = await mkdtemp(join(tmpdir(), 'voice-lab-'));
    try {
        await writeFile(join(cwd, 'circuit.cir'), compiled.netlist, { mode: 0o600 });
        const { stdout, stderr } = await runNgspice(process.env.VOICE_LAB_NGSPICE ?? 'ngspice', ['-n', '-b', 'circuit.cir'], cwd);
        const engine = engineFrom(stdout);
        if (!engine || /\b(?:error|fatal|singular matrix|timestep too small)\b/i.test(stderr)) {
            throw new SolverError('ngspice could not solve the selected circuit.');
        }
        const responseFile = join(cwd, 'response.dat');
        if ((await stat(responseFile)).size > 64 * 1024) throw new SolverError('ngspice returned too much data.');
        const samples = parseResponse(await readFile(responseFile, 'utf8'));
        return {
            engine,
            samples,
            reference: { ...compiled.reference, peakHz: compiled.reference.silence ? null : peakFrequency(samples, 'reference') },
            modified: { ...compiled.modified, peakHz: compiled.modified.silence ? null : peakFrequency(samples, 'modified') },
        };
    } catch (error) {
        if (error instanceof SolverError) throw error;
        if (typeof error === 'object' && error !== null) {
            if ('killed' in error && error.killed) throw new SolverError('ngspice exceeded the simulation time limit.', 504);
            if ('code' in error && error.code === 'ENOENT' && 'syscall' in error && String(error.syscall).startsWith('spawn')) {
                throw new SolverError('ngspice is unavailable on this host.', 503);
            }
        }
        throw new SolverError('ngspice could not complete the simulation.');
    } finally {
        await rm(cwd, { recursive: true, force: true });
    }
};
