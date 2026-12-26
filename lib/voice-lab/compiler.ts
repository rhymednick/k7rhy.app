import { connectivity } from '@/docs/engineering/treble-bleed-switch/netlist.mjs';
import { circuitRegistry, pickups, slots, type Hardware, type LabRequest, type Player, type Slot } from './model';

export const sweep = { start: 20, stop: 20000, pointsPerDecade: 60, count: 181 } as const;

// Piecewise-linear resistance approximation to a 10% audio taper at knob 5.
export function trackFraction(knob: number, taper: Hardware['volumeTaper']) {
    const position = knob / 10;
    return taper === 'linear' ? position : position <= 0.5 ? 0.2 * position : 0.1 + 1.8 * (position - 0.5);
}

export function operatingState(hardware: Hardware, player: Player, excitation: LabRequest['load']['excitation']) {
    const { selector, pushPush } = circuitRegistry['relay-lipstick'].contacts;
    const contacts = pushPush[player.middleAdd ? 'up' : 'down'];
    const selected: readonly Slot[] = selector[player.selector];
    const active = slots.filter((slot) => hardware.pickups[slot] && (selected.includes(slot) || (slot === 'middle' && contacts.middle)));
    const bridgeSplit = Boolean(hardware.pickups.bridge && contacts.bridgeSplit);
    const silence = player.volume === 0 ? 'Volume is at zero.' : !active.length ? 'No installed pickup is connected in this switch position.' : excitation !== 'coherent' && !active.includes(excitation) ? 'The excited pickup is outside the active signal path.' : null;
    return { active, bridgeSplit, silence };
}

type Branch = (kind: 'R' | 'L' | 'C' | 'V' | 'E', name: string, from: string, to: string, value: number | string) => void;

// The shared Enhanced wiring comes from the terminal model. The compiler replaces its
// ideal pot tracks with the selected taper and retains exact endpoint contact merges.
function compileEnhanced(add: Branch, hardware: Hardware, player: Player) {
    const mode = player.bleedMode!.toUpperCase();
    const terminalNets = connectivity(mode, player.tone, player.volume);
    const net = (terminal: string) => {
        const parts = terminalNets.get(terminal)!.split('+');
        return parts.includes('GND') ? '0' : parts.join('_').replaceAll('-', '_');
    };
    const bus = net('SEL.C');
    const output = net('JACK.TIP');
    const toneFraction = trackFraction(player.tone, hardware.toneTaper);
    const cap = net('C22.HOT');
    const reactive = net('TONE.CW');
    add('R', 'tone_ccw', bus, cap, hardware.toneResistance * toneFraction);
    add('C', 'tone', cap, '0', hardware.toneCapacitance);
    if (mode !== 'OFF') {
        if (mode === 'REACTIVE') add('R', 'tone_cw', bus, reactive, hardware.toneResistance * (1 - toneFraction));
        add('R', 'bleed', output, net('RB.2'), hardware.bleedResistance);
        add('C', 'bleed', net('CB.1'), net('CB.2'), hardware.bleedCapacitance);
    }
    return { bus, output };
}

function compileStandard(add: Branch, hardware: Hardware, player: Player) {
    const bus = 'bus';
    const output = player.volume === 0 ? '0' : player.volume === 10 ? bus : 'out';
    // Stock tone CW is open. Only the CCW-to-wiper segment carries current.
    const toneWiper = player.tone === 0 ? bus : 'tone_wiper';
    add('R', 'tone', bus, toneWiper, hardware.toneResistance * trackFraction(player.tone, hardware.toneTaper));
    add('C', 'tone', toneWiper, '0', hardware.toneCapacitance);
    add('C', 'bleed', bus, 'bleed_mid', hardware.bleedCapacitance);
    add('R', 'bleed', 'bleed_mid', output, hardware.bleedResistance);
    return { bus, output };
}

function compileVoice(prefix: 'ref' | 'mod', hardware: Hardware, player: Player, load: LabRequest['load']) {
    const lines: string[] = [];
    const node = (net: string) => (net === '0' ? '0' : `${prefix}_${net}`);
    const add: Branch = (kind, name, from, to, value) => {
        if (from !== to && value !== 0) lines.push(`${kind}${prefix}_${name} ${node(from)} ${node(to)} ${value}`);
    };
    const state = operatingState(hardware, player, load.excitation);
    const { bus, output } = hardware.scheme === 'enhanced' ? compileEnhanced(add, hardware, player) : compileStandard(add, hardware, player);
    const volumeFraction = trackFraction(player.volume, hardware.volumeTaper);
    add('R', 'volume_cw', bus, output, hardware.volumeResistance * (1 - volumeFraction));
    add('R', 'volume_ccw', output, '0', hardware.volumeResistance * volumeFraction);
    add('R', 'load', output, '0', load.ampResistance);
    add('C', 'cable', output, '0', load.cableCapacitance);

    for (const slot of slots) {
        const id = hardware.pickups[slot];
        if (!id) continue;
        const pickup = pickups[id];
        const hot = state.active.includes(slot) ? bus : `${slot}_open`;
        const amplitude = load.excitation === 'coherent' || load.excitation === slot ? 1 / pickup.coils : 0;
        const junction = `${slot}_junction`;
        for (let coil = 0; coil < pickup.coils; coil += 1) {
            const name = `${slot}_${coil}`;
            const top = coil === 0 ? hot : junction;
            const bottom = coil === pickup.coils - 1 ? '0' : junction;
            add('R', name, top, `${name}_r`, pickup.dcr / pickup.coils);
            add('L', name, `${name}_r`, `${name}_l`, pickup.inductance / pickup.coils);
            add('V', name, `${name}_l`, bottom, `DC 0 AC ${amplitude}`);
        }
        add('C', slot, hot, '0', pickup.capacitance);
        if (slot === 'bridge' && state.bridgeSplit) add('R', 'bridge_split', junction, '0', hardware.splitResistance);
    }

    // Buffer the output for a stable wrdata column name even when it is exactly ground.
    lines.push(output === '0' ? `V${prefix}_report ${node('report')} 0 DC 0` : `E${prefix}_report ${node('report')} 0 ${node(output)} 0 1`);
    return { lines, state };
}

export function compileComparison(request: LabRequest) {
    const reference = compileVoice('ref', circuitRegistry[request.model].factory, { ...request.player, bleedMode: null }, request.load);
    const modified = compileVoice('mod', request.hardware, request.player, request.load);
    const netlist = ['Guitar Voice Lab AC comparison', ...reference.lines, ...modified.lines, '.control', 'set wr_singlescale', 'set wr_vecnames', 'set numdgt=15', 'version', `ac dec ${sweep.pointsPerDecade} ${sweep.start} ${sweep.stop}`, 'wrdata response.dat v(ref_report) v(mod_report)', 'quit', '.endc', '.end', ''].join('\n');
    return { netlist, reference: reference.state, modified: modified.state };
}
