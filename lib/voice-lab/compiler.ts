import { connectivity } from '@/docs/engineering/treble-bleed-switch/netlist.mjs';
import { circuitRegistry, pickups, selectedByPosition, slots, type CircuitId, type Hardware, type LabRequest, type Player, type Slot } from './model';

export const sweep = { start: 20, stop: 20000, pointsPerDecade: 60, count: 181 } as const;

// Piecewise-linear resistance approximation to a 10% audio taper at knob 5.
export function trackFraction(knob: number, taper: Hardware['volumeTaper']) {
    const position = knob / 10;
    return taper === 'linear' ? position : position <= 0.5 ? 0.2 * position : 0.1 + 1.8 * (position - 0.5);
}

function selectorSlots(model: CircuitId, player: Player): readonly Slot[] {
    if (circuitRegistry[model].volumeLayout === 'branches') {
        return player.selector === 'both' ? ['bridge', 'middle', 'neck'] : ['bridge', player.selector === 'middle' ? 'middle' : 'neck'];
    }
    if (model === 'relay-lipstick') {
        const selected: readonly Slot[] = selectedByPosition[player.selector];
        return player.middleAdd ? [...selected, 'middle'] : selected;
    }
    return selectedByPosition[player.selector];
}

export function operatingState(hardware: Hardware, player: Player, excitation: LabRequest['load']['excitation'], model: CircuitId = 'relay-lipstick') {
    const circuit = circuitRegistry[model];
    const selected = selectorSlots(model, player);
    const branches = circuit.volumeLayout === 'branches';
    const active = slots.filter((slot) => hardware.pickups[slot] && selected.includes(slot) && (!branches || (slot === 'bridge' ? player.volume !== 0 : player.auxVolume !== 0)));
    const splitSlots = circuit.splitSlots.filter((slot) => hardware.pickups[slot] && (model === 'relay-lipstick' ? player.middleAdd : player.modeOn && (slot === 'middle' ? player.selector === 'bridge-middle' || player.selector === 'middle' : player.selector === 'middle-neck' || player.selector === 'neck')));
    const muted = player.volume === 0 && (!branches || player.auxVolume === 0);
    const silence = muted ? (branches ? 'Both branch volumes are at zero.' : 'Volume is at zero.') : !active.length ? 'No installed pickup can reach the output in this state.' : excitation !== 'coherent' && !active.includes(excitation) ? 'The excited pickup is outside the active signal path.' : null;
    return { active, bridgeSplit: splitSlots.includes('bridge'), splitSlots, silence };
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

function addTone(add: Branch, hardware: Hardware, input: string, knob: number, name = 'tone') {
    // Stock tone CW is open. Only the CCW-to-wiper segment carries current.
    const wiper = knob === 0 ? input : `${name}_wiper`;
    add('R', name, input, wiper, hardware.toneResistance * trackFraction(knob, hardware.toneTaper));
    add('C', name, wiper, '0', hardware.toneCapacitance);
}

function addVolume(add: Branch, hardware: Hardware, cw: string, wiper: string, knob: number, name = 'volume') {
    const fraction = trackFraction(knob, hardware.volumeTaper);
    add('R', `${name}_cw`, cw, wiper, hardware.volumeResistance * (1 - fraction));
    add('R', `${name}_ccw`, wiper, '0', hardware.volumeResistance * fraction);
}

function compileStandard(add: Branch, hardware: Hardware, player: Player, model: CircuitId) {
    const circuit = circuitRegistry[model];
    const bus = 'bus';
    const output = player.volume === 0 ? '0' : player.volume === 10 ? bus : 'out';
    addTone(add, hardware, bus, player.tone);
    if (circuit.bleed === 'series') {
        add('C', 'bleed', bus, 'bleed_mid', hardware.bleedCapacitance);
        add('R', 'bleed', 'bleed_mid', output, hardware.bleedResistance);
    }
    if (circuit.bleed === 'parallel') {
        add('C', 'bleed', bus, output, hardware.bleedCapacitance);
        add('R', 'bleed', bus, output, hardware.bleedResistance);
    }
    const selector = model === 'relay-torch' && player.modeOn ? 'selector' : bus;
    if (selector !== bus) {
        add('C', 'edge', selector, bus, 2.2e-9);
        add('R', 'edge', selector, bus, 150000);
    }
    return { bus, output, selector };
}

function compileBranches(add: Branch, hardware: Hardware, player: Player, model: CircuitId) {
    const circuit = circuitRegistry[model];
    const output = 'bus';
    const wiper = (name: string, knob: number) => (knob === 0 ? '0' : knob === 10 ? output : name);
    const bridge = wiper('humbucker_wiper', player.volume);
    const lips = wiper('lipstick_wiper', player.auxVolume!);
    addVolume(add, hardware, output, bridge, player.volume, 'humbucker_volume');
    addVolume(add, hardware, output, lips, player.auxVolume!, 'lipstick_volume');
    if (circuit.toneLayout === 'branches') {
        addTone(add, hardware, bridge, player.tone, 'humbucker_tone');
        addTone(add, hardware, lips, player.auxTone!, 'lipstick_tone');
    }
    if (circuit.toneLayout === 'master') addTone(add, hardware, output, player.tone);
    return { output, pickupInput: (slot: Slot) => (slot === 'bridge' ? bridge : lips) };
}

function compileMaster(add: Branch, hardware: Hardware, player: Player, model: CircuitId) {
    const { bus, output, selector } = hardware.scheme === 'enhanced' ? { ...compileEnhanced(add, hardware, player), selector: null } : compileStandard(add, hardware, player, model);
    addVolume(add, hardware, bus, output, player.volume);
    return { output, pickupInput: () => selector ?? bus };
}

function compileVoice(prefix: 'ref' | 'mod', hardware: Hardware, player: Player, load: LabRequest['load'], model: CircuitId) {
    const lines: string[] = [];
    const node = (net: string) => (net === '0' ? '0' : `${prefix}_${net}`);
    const add: Branch = (kind, name, from, to, value) => {
        if (from !== to && value !== 0) lines.push(`${kind}${prefix}_${name} ${node(from)} ${node(to)} ${value}`);
    };
    const state = operatingState(hardware, player, load.excitation, model);
    const selected = selectorSlots(model, player);
    const { output, pickupInput } = circuitRegistry[model].volumeLayout === 'branches' ? compileBranches(add, hardware, player, model) : compileMaster(add, hardware, player, model);
    add('R', 'load', output, '0', load.ampResistance);
    add('C', 'cable', output, '0', load.cableCapacitance);

    for (const slot of slots) {
        const id = hardware.pickups[slot];
        if (!id) continue;
        const pickup = pickups[id];
        const selectedInput = selected.includes(slot) ? pickupInput(slot) : `${slot}_open`;
        const arcSeriesCap = model === 'relay-arc' && player.modeOn && slot === 'bridge' && selected.includes('bridge');
        const hot = arcSeriesCap ? 'liverpool_hot' : selectedInput;
        if (arcSeriesCap) add('C', 'arc_series', hot, selectedInput, 680e-12);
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
        if (state.splitSlots.includes(slot)) add('R', `${slot}_split`, junction, '0', hardware.splitResistance);
    }

    // Buffer the output for a stable wrdata column name even when it is exactly ground.
    lines.push(output === '0' ? `V${prefix}_report ${node('report')} 0 DC 0` : `E${prefix}_report ${node('report')} 0 ${node(output)} 0 1`);
    return { lines, state };
}

export function compileComparison(request: LabRequest) {
    const reference = compileVoice('ref', circuitRegistry[request.model].factory, { ...request.player, bleedMode: null }, request.load, request.model);
    const modified = compileVoice('mod', request.hardware, request.player, request.load, request.model);
    const circuit = ['Guitar Voice Lab AC comparison', ...reference.lines, ...modified.lines];
    const analysis = `ac dec ${sweep.pointsPerDecade} ${sweep.start} ${sweep.stop}`;
    // The native executable writes a text table from its own control block.
    const netlist = [...circuit, '.control', 'set wr_singlescale', 'set wr_vecnames', 'set numdgt=15', 'version', analysis, 'wrdata response.dat v(ref_report) v(mod_report)', 'quit', '.endc', '.end', ''].join('\n');
    // The WebAssembly engine runs the deck's own analysis and returns the binary vectors.
    const deck = [...circuit, `.${analysis}`, '.end', ''].join('\n');
    return { netlist, deck, reference: reference.state, modified: modified.state };
}
