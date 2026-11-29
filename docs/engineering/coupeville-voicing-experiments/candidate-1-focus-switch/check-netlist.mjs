// Cross-checks the model in netlist.mjs against the values written out in netlist.md (Rev 0.2). The expected values
// below are typed from that document, not computed from the model, so a mismatch means the model or the document is
// wrong.
//
//   node docs/engineering/coupeville-voicing-experiments/candidate-1-focus-switch/check-netlist.mjs
import { fileURLToPath } from 'node:url';
import { BLEED, LIPSTICK, SELECTOR, VOICE, allStates, allTerminals, connectivity, netOf, unconnected, wires } from './netlist.mjs';

// netlist.md, Netlist table.
const expectedNets = {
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
// netlist.md, Unconnected.
const expectedUnconnected = ['NK.J', 'PP.B1', 'VS.OFF', 'TB.OFF'];
// netlist.md, Operating states: humbuckers on SEL by selector position.
const expectedHumbuckers = { BRIDGE: ['BR'], BOTH: ['BR', 'NK'], NECK: ['NK'] };
// netlist.md, voice table: which focus capacitor is on BUS.
const expectedVoice = { UPPER_FOCUS: 'CU', FULL: null, MID_FOCUS: 'CM' };

export function runChecks() {
    const failures = [];
    let checks = 0;
    const expect = (condition, message) => {
        checks += 1;
        if (!condition) failures.push(message);
    };

    // 1. Net membership.
    const named = Object.keys(wires).filter((n) => !n.startsWith('NC:'));
    expect(named.sort().join(',') === Object.keys(expectedNets).sort().join(','), `net names differ: ${named}`);
    for (const [net, members] of Object.entries(expectedNets)) expect([...(wires[net] ?? [])].sort().join(',') === [...members].sort().join(','), `net ${net}: ${wires[net]} differs from netlist.md (${members})`);
    expect([...unconnected].sort().join(',') === [...expectedUnconnected].sort().join(','), `unconnected terminals ${unconnected} differ from netlist.md`);

    // 2. Every terminal on exactly one net; the lipstick return is not grounded.
    expect(new Set(allTerminals).size === allTerminals.length, 'a terminal appears on more than one net');
    const expectedCount = Object.values(expectedNets).flat().length + expectedUnconnected.length;
    expect(allTerminals.length === expectedCount, `terminal count ${allTerminals.length}, expected ${expectedCount}`);
    for (const t of expectedUnconnected) expect(netOf(t) === `NC:${t}`, `${t} is on ${netOf(t)}, expected to be unconnected`);
    expect(netOf('LS.RET') === 'L-RET' && netOf('LS.CASE') === 'GND', 'lipstick return must be on L-RET and only its case on GND');

    // 3. All 54 switch states at tone 5 and volume 5, where no wiper reaches an end.
    expect(allStates().length === 54, `state count ${allStates().length}, expected 54`);
    for (const state of allStates()) {
        const tag = `${state.selector}/${state.lipstick}/${state.voice}/${state.bleed}`;
        const c = connectivity(state);
        const sel = c.get('SEL.C');
        const bus = c.get('VOL.IN');
        const gnd = c.get('JACK.SLV');
        const want = expectedHumbuckers[state.selector];
        expect((c.get('NK.HOT') === sel) === want.includes('NK'), `${tag}: neck ${want.includes('NK') ? 'not' : ''} on SEL`);
        expect((c.get('BR.HOT') === sel) === want.includes('BR'), `${tag}: bridge ${want.includes('BR') ? 'not' : ''} on SEL`);
        if (state.lipstick === 'OFF') {
            expect(sel === bus, `${tag}: SEL not joined straight to BUS with the lipstick off`);
            expect(c.get('LS.RET') === 'L-RET', `${tag}: lipstick return is on ${c.get('LS.RET')}, expected open with the lipstick off`);
            // Pole B rests on its off throw, which has no other connection, so the junction stays open.
            expect(c.get('BR.J') === 'B-LINK+NC:PP.B1', `${tag}: bridge junction is on ${c.get('BR.J')}, expected open with the lipstick off`);
        } else {
            expect(sel !== bus, `${tag}: SEL joined straight to BUS with the lipstick on (should go through the lipstick)`);
            expect(c.get('LS.RET') === sel, `${tag}: lipstick return not on SEL with the lipstick on`);
            expect(c.get('LS.HOT') === bus, `${tag}: lipstick hot not on BUS`);
            expect(c.get('BR.J') === c.get('RS.1') && c.get('BR.J') !== gnd, `${tag}: bridge junction not split through RS`);
        }
        expect(c.get('LS.HOT') === bus, `${tag}: lipstick hot is not on BUS`);
        // Voice: only the expected focus capacitor is on BUS.
        const cap = expectedVoice[state.voice];
        expect((c.get('CU.1') === bus) === (cap === 'CU'), `${tag}: CU ${cap === 'CU' ? 'not' : ''} on BUS`);
        expect((c.get('CM.1') === bus) === (cap === 'CM'), `${tag}: CM ${cap === 'CM' ? 'not' : ''} on BUS`);
        for (const t of ['CU.2', 'CM.2', 'RS.2']) expect(c.get(t) === gnd, `${tag}: ${t} not on GND`);
        // Nothing on the signal side reaches ground; the neck junction stays isolated.
        for (const t of ['SEL.C', 'NK.HOT', 'BR.HOT', 'LS.HOT', 'LS.RET', 'VOL.IN', 'VOL.W', 'BR.J']) expect(c.get(t) !== gnd, `${tag}: ${t} reaches GND`);
        expect(c.get('NK.J') === 'NC:NK.J', `${tag}: neck junction is joined to ${c.get('NK.J')}`);
        // Treble bleed: Direct puts its far end on BUS, Reactive on TONE.CW alone, Off on nothing.
        const far = c.get('TB.C');
        if (state.bleed === 'DIRECT') expect(far === bus, `${tag}: bleed not on BUS`);
        if (state.bleed === 'REACTIVE') expect(far === c.get('TONE.CW') && far !== bus, `${tag}: bleed not on TONE.CW alone`);
        if (state.bleed === 'OFF') expect(far === 'NC:TB.OFF+TB-SW', `${tag}: bleed far end is on ${far}, expected open`);
        expect(c.get('RB.1') === c.get('JACK.TIP'), `${tag}: RB.1 not on OUT`);
        expect(c.get('VOL.W') !== bus, `${tag}: OUT joined to BUS at volume 5`);
        expect(c.get('TONE.W') === bus, `${tag}: tone wiper not on BUS`);
    }

    // 4. Equivalences: volume 10 joins OUT to BUS, volume 0 grounds OUT, in every state.
    for (const state of allStates()) {
        const tag = `${state.selector}/${state.lipstick}/${state.voice}/${state.bleed}`;
        const v10 = connectivity(state, { volume: 10 });
        expect(v10.get('JACK.TIP') === v10.get('VOL.IN'), `${tag} volume 10: OUT is not BUS`);
        const v0 = connectivity(state, { volume: 0 });
        expect(v0.get('JACK.TIP') === v0.get('JACK.SLV'), `${tag} volume 0: OUT is not GND`);
    }

    // 5. Tone 10: the wiper reaches TONE.CW, so Reactive joins BUS like Direct.
    const t10 = connectivity({ selector: 'BOTH', lipstick: 'OFF', voice: 'FULL', bleed: 'REACTIVE' }, { tone: 10 });
    expect(t10.get('TB.C') === t10.get('VOL.IN'), 'tone 10, Reactive: bleed not on BUS');

    // 6. Lipstick off and voice Full is the stock circuit: SEL is BUS, and nothing but the pots, the bleed and the
    //    selected humbuckers touches it.
    for (const selector of SELECTOR)
        for (const bleed of BLEED) {
            const c = connectivity({ selector, lipstick: 'OFF', voice: 'FULL', bleed });
            const onBus = allTerminals.filter((t) => c.get(t) === c.get('VOL.IN')).sort();
            // VS.OFF is the voice switch's center rest position: the lever touches it, and it connects to nothing else.
            const want = ['PP.A1', 'PP.A2', 'SEL.C', 'LS.HOT', 'VS.C', 'VS.OFF', 'VOL.IN', 'TONE.W', 'TB.DIRECT', ...(bleed === 'DIRECT' ? ['TB.C', 'CB.2'] : []), ...(selector !== 'NECK' ? ['BR.HOT', 'SEL.B'] : []), ...(selector !== 'BRIDGE' ? ['NK.HOT', 'SEL.N'] : [])].sort();
            expect(onBus.join(',') === want.join(','), `${selector}/OFF/FULL/${bleed}: BUS carries ${onBus}, expected ${want}`);
        }

    // 7. The three voice positions are three distinct circuits in every pickup state.
    for (const selector of SELECTOR)
        for (const lipstick of LIPSTICK) {
            const sig = VOICE.map((voice) => {
                const c = connectivity({ selector, lipstick, voice, bleed: 'OFF' });
                return [c.get('CU.1') === c.get('VOL.IN'), c.get('CM.1') === c.get('VOL.IN')].join();
            });
            expect(new Set(sig).size === 3, `${selector}/${lipstick}: voice positions are not three distinct circuits`);
        }

    return { checks, failures };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const { checks, failures } = runChecks();
    if (failures.length) {
        console.error(`FAILED ${failures.length} of ${checks} checks:`);
        failures.slice(0, 40).forEach((f) => console.error(`  - ${f}`));
        process.exit(1);
    }
    console.log(`OK: ${checks} checks passed across 54 switch states.`);
}
