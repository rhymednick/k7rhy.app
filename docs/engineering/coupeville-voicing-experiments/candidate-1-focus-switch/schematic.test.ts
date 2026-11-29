import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { runChecks } from './check-netlist.mjs';
import { SHOWN } from './netlist.mjs';
import { verifyDrawing } from './verify-drawing.mjs';

describe('Coupeville voicing Candidate 1', () => {
    it('passes every netlist check', () => {
        const { checks, failures } = runChecks() as { checks: number; failures: string[] };
        expect(failures).toEqual([]);
        expect(checks).toBeGreaterThan(1000);
    });

    it('has a committed schematic that matches the netlist', () => {
        const svg = readFileSync(join(__dirname, 'schematic.svg'), 'utf8');
        expect(verifyDrawing(svg, SHOWN)).toEqual([]);
    });
});
