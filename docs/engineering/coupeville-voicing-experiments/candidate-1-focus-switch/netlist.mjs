// Terminal-level model of Candidate 1, Rev 0.2 (Upper Focus / Full / Mid Focus). Mirrors netlist.md: permanent wires
// plus the contacts each switch closes in each position. Single source for check-netlist.mjs, verify-drawing.mjs and
// generate-schematic.mjs.

export const SELECTOR = ['BRIDGE', 'BOTH', 'NECK'];
export const LIPSTICK = ['OFF', 'ON'];
export const VOICE = ['UPPER_FOCUS', 'FULL', 'MID_FOCUS'];
export const BLEED = ['DIRECT', 'OFF', 'REACTIVE'];

// Permanent wires. Each entry joins the listed terminals into one net.
export const wires = {
    N: ['NK.HOT', 'SEL.N'],
    B: ['BR.HOT', 'SEL.B'],
    SEL: ['SEL.C', 'PP.A2'],
    'L-RET': ['LS.RET', 'PP.A3'],
    BUS: ['PP.A1', 'LS.HOT', 'VS.C', 'VOL.IN', 'TONE.W', 'TB.DIRECT'],
    'B-LINK': ['BR.J', 'PP.B2'],
    'R-SPLIT': ['PP.B3', 'RS.1'],
    'UF-CAP': ['VS.UF', 'CU.1'],
    'MF-CAP': ['VS.MF', 'CM.1'],
    OUT: ['VOL.W', 'JACK.TIP', 'RB.1'],
    'TB-MID': ['RB.2', 'CB.1'],
    'TB-SW': ['CB.2', 'TB.C'],
    REACT: ['TONE.CW', 'TB.REACTIVE'],
    'TONE-CAP': ['TONE.CCW', 'C22.1'],
    GND: ['NK.RET', 'NK.SH', 'BR.RET', 'BR.SH', 'LS.CASE', 'RS.2', 'CU.2', 'CM.2', 'VOL.GND', 'C22.2', 'JACK.SLV'],
};

// Terminals that connect to nothing. Each is its own one-terminal net, named NC:<terminal>, so that every terminal
// sits on exactly one net without implying that two unconnected terminals are joined.
export const unconnected = ['NK.J', 'PP.B1', 'VS.OFF', 'TB.OFF'];
for (const t of unconnected) wires[`NC:${t}`] = [t];

export const allTerminals = Object.values(wires).flat();

export function netOf(terminal) {
    const hit = Object.entries(wires).find(([, list]) => list.includes(terminal));
    if (!hit) throw new Error(`terminal ${terminal} is not on any net`);
    return hit[0];
}

// Closed switch contacts for one setting.
export function contacts({ selector, lipstick, voice, bleed }) {
    if (!SELECTOR.includes(selector)) throw new Error(`unknown selector position ${selector}`);
    const closed = [];
    if (selector === 'BRIDGE' || selector === 'BOTH') closed.push(['SEL.C', 'SEL.B']);
    if (selector === 'NECK' || selector === 'BOTH') closed.push(['SEL.C', 'SEL.N']);
    if (lipstick === 'ON') closed.push(['PP.A2', 'PP.A3'], ['PP.B2', 'PP.B3']);
    else if (lipstick === 'OFF') closed.push(['PP.A2', 'PP.A1'], ['PP.B2', 'PP.B1']);
    else throw new Error(`unknown lipstick state ${lipstick}`);
    const vs = { UPPER_FOCUS: 'VS.UF', FULL: 'VS.OFF', MID_FOCUS: 'VS.MF' }[voice];
    if (!vs) throw new Error(`unknown voice position ${voice}`);
    closed.push(['VS.C', vs]);
    const tb = { DIRECT: 'TB.DIRECT', OFF: 'TB.OFF', REACTIVE: 'TB.REACTIVE' }[bleed];
    if (!tb) throw new Error(`unknown bleed mode ${bleed}`);
    closed.push(['TB.C', tb]);
    return closed;
}

// Terminal -> net id for one setting. tone and volume run 0-10: a wiper joins the end it reaches at 10 (IN / CW) or
// at 0 (GND / CCW); anywhere between it touches only its track. A net id is the sorted, '+'-joined list of the
// permanent net names merged into that net.
export function connectivity(state, { tone = 5, volume = 5 } = {}) {
    const parent = new Map(allTerminals.map((t) => [t, t]));
    const find = (a) => {
        while (parent.get(a) !== a) {
            parent.set(a, parent.get(parent.get(a)));
            a = parent.get(a);
        }
        return a;
    };
    const union = (a, b) => parent.set(find(a), find(b));
    for (const list of Object.values(wires)) list.slice(1).forEach((t) => union(list[0], t));
    for (const [a, b] of contacts(state)) union(a, b);
    if (volume === 10) union('VOL.W', 'VOL.IN');
    if (volume === 0) union('VOL.W', 'VOL.GND');
    if (tone === 10) union('TONE.W', 'TONE.CW');
    if (tone === 0) union('TONE.W', 'TONE.CCW');
    const names = new Map();
    for (const t of allTerminals) {
        const root = find(t);
        if (!names.has(root)) names.set(root, new Set());
        names.get(root).add(netOf(t));
    }
    return new Map(allTerminals.map((t) => [t, [...names.get(find(t))].sort().join('+')]));
}

export function allStates() {
    const states = [];
    for (const selector of SELECTOR) for (const lipstick of LIPSTICK) for (const voice of VOICE) for (const bleed of BLEED) states.push({ selector, lipstick, voice, bleed });
    return states;
}

// The state the schematic shows.
export const SHOWN = { selector: 'BOTH', lipstick: 'ON', voice: 'FULL', bleed: 'DIRECT' };
