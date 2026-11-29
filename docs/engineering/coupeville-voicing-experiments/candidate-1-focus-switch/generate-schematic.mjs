// Generates the Candidate 1 Rev 0.2 review schematic (schematic.svg + schematic.png) from netlist.mjs, in the panel
// style of the Coupeville Red Lipstick Special schematic. Refuses to write if check-netlist.mjs fails or if the drawn
// geometry does not match the netlist (verify-drawing.mjs).
//
//   node docs/engineering/coupeville-voicing-experiments/candidate-1-focus-switch/generate-schematic.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { runChecks } from './check-netlist.mjs';
import { SHOWN } from './netlist.mjs';
import { verifyDrawing } from './verify-drawing.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const REV = 'Rev 0.2 • approved 2026-11-28';

const ink = '#25303b';
const muted = '#4c5b68';
const border = '#465c70';
const pale = '#eef7fb';
const lead = '#7d8a96';
const color = {
    N: '#2373a2',
    B: '#b94a2e',
    SEL: '#5b3fa8',
    'L-RET': '#ae731b',
    BUS: '#246c58',
    'B-LINK': '#9a4a1e',
    'R-SPLIT': '#9a4a1e',
    'UF-CAP': '#7a5ab8',
    'MF-CAP': '#c0397a',
    OUT: '#187b80',
    'TB-MID': '#6d6d1f',
    'TB-SW': '#6d6d1f',
    REACT: '#8a6508',
    'TONE-CAP': '#5d7f99',
    GND: '#445464',
};
const lipstickColor = '#ae731b';

const entries = [];
const add = (s) => entries.push(s);
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const pts = (points) => points.map((p) => p.join(',')).join(' ');

const rect = (x, y, w, h, fill = 'white', stroke = 'none', r = 0, sw = 2, extra = '') => add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`);
const line = (x1, y1, x2, y2, c = border, sw = 2, extra = '') => add(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" ${extra}/>`);
const txt = (x, y, s, size = 20, c = ink, weight = 600, anchor = 'start') => add(`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`);
const path = (d, c, sw = 3.5) => add(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`);
const dashedBox = (x, y, w, h) => rect(x, y, w, h, 'none', '#9aa7b2', 8, 1.6, 'stroke-dasharray="7 6"');

// Electrical elements, tagged for verify-drawing.mjs.
const wire = (net, points) => add(`<polyline data-wire="1" data-net="${net}" points="${pts(points)}" fill="none" stroke="${color[net]}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`);
const dot = (net, x, y) => add(`<circle data-dot="1" cx="${x}" cy="${y}" r="6" fill="${color[net]}"/>`);
const term = (name, x, y, c = ink) => add(`<circle data-term="${name}" cx="${x}" cy="${y}" r="7" fill="white" stroke="${c}" stroke-width="3"/>`);
const pivot = (name, x, y) => add(`<circle data-term="${name}" cx="${x}" cy="${y}" r="6" fill="${ink}"/>`);
const rest = (name, x, y) => add(`<circle data-term="${name}" cx="${x}" cy="${y}" r="8" fill="none" stroke="${muted}" stroke-width="2" stroke-dasharray="4 3"/>`);
const blade = (x1, y1, x2, y2) => add(`<line data-blade="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ink}" stroke-width="4.5" stroke-linecap="round"/>`);
const netLabel = (net, cx, cy) => {
    const w = Math.max(56, net.length * 13 + 22);
    add(`<rect data-netlabel="${net}" data-cx="${cx}" data-cy="${cy}" x="${cx - w / 2}" y="${cy - 17}" width="${w}" height="34" rx="4" fill="white" stroke="${color[net]}" stroke-width="2.2"/>`);
    txt(cx, cy + 7, net, 19, color[net], 700, 'middle');
};
const groundMark = (x, y) => {
    add(`<circle data-term="GND.SYM" cx="${x}" cy="${y}" r="0.5" fill="none"/>`);
    line(x, y, x, y + 22, color.GND, 3);
    line(x - 19, y + 22, x + 19, y + 22, color.GND, 3);
    line(x - 13, y + 30, x + 13, y + 30, color.GND, 3);
    line(x - 7, y + 38, x + 7, y + 38, color.GND, 3);
};
const card = (x, y, w, h, heading, subtitle = '') => {
    rect(x, y, w, h, 'white', border, 6, 2);
    rect(x + 2, y + 2, w - 4, 54, pale, 'none', 4);
    txt(x + 22, y + 39, heading, 28, ink, 750);
    if (subtitle) txt(x + w - 20, y + 37, subtitle, 17, muted, 500, 'end');
};

// Two-terminal parts. The leads and body are drawing only; the terminals carry the connections.
function capacitor(a, b, [x1, y1], [x2, y2]) {
    term(a, x1, y1);
    term(b, x2, y2);
    if (x1 === x2) {
        const mid = (y1 + y2) / 2;
        line(x1, y1 + 7, x1, mid - 7, ink, 3);
        line(x1, mid + 7, x1, y2 - 7, ink, 3);
        line(x1 - 20, mid - 7, x1 + 20, mid - 7, ink, 4);
        line(x1 - 20, mid + 7, x1 + 20, mid + 7, ink, 4);
    } else {
        const mid = (x1 + x2) / 2;
        line(x1 + 7, y1, mid - 7, y1, ink, 3);
        line(mid + 7, y1, x2 - 7, y1, ink, 3);
        line(mid - 7, y1 - 20, mid - 7, y1 + 20, ink, 4);
        line(mid + 7, y1 - 20, mid + 7, y1 + 20, ink, 4);
    }
}
function resistor(a, b, [x1, y1], [x2, y2]) {
    term(a, x1, y1);
    term(b, x2, y2);
    const vertical = x1 === x2;
    const [s, e] = vertical ? [y1 + 18, y2 - 18] : [x1 + 18, x2 - 18];
    const step = (e - s) / 6;
    const zag = [0, 1, 2, 3, 4, 5].map((i) => [s + step * (i + 0.5), i % 2 ? 10 : -10]);
    const p = vertical ? [[x1, y1 + 7], [x1, s], ...zag.map(([d, o]) => [x1 + o, d]), [x1, e], [x1, y2 - 7]] : [[x1 + 7, y1], [s, y1], ...zag.map(([d, o]) => [d, y1 + o]), [e, y1], [x2 - 7, y1]];
    add(`<polyline points="${pts(p)}" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`);
}
// Vertical pot: top end, bottom end, wiper from the right.
function pot(top, bottom, wiper, x, yTop, yBot) {
    term(top, x, yTop);
    term(bottom, x, yBot);
    const mid = (yTop + yBot) / 2;
    line(x, yTop + 7, x, yTop + 18, ink, 3);
    line(x, yBot - 18, x, yBot - 7, ink, 3);
    rect(x - 11, yTop + 18, 22, yBot - yTop - 36, '#fbfdfe', ink, 3, 3);
    term(wiper, x + 40, mid);
    line(x + 33, mid, x + 16, mid, ink, 3);
    add(`<polygon points="${x + 12},${mid} ${x + 24},${mid - 7} ${x + 24},${mid + 7}" fill="${ink}"/>`);
}
const coil = (x, y, turns, c) => path(`M${x},${y}` + ' a10,10 0 0 1 0,20'.repeat(turns), c, 3.5);

// Humbucker in full series. Hot at y 330, return at y 610, series junction J at y 460 on the given side.
function humbucker(p, x, c, side) {
    dashedBox(x - 40, 350, 90, 235);
    term(`${p}.HOT`, x, 330, c);
    line(x, 337, x, 370, c, 3);
    coil(x, 370, 4, c);
    line(x, 450, x, 470, c, 3);
    add(`<circle cx="${x}" cy="460" r="4" fill="${c}"/>`);
    coil(x, 470, 4, c);
    line(x, 550, x, 603, c, 3);
    term(`${p}.RET`, x, 610, c);
    line(x + 40, 585, x + 40, 603, lead, 2.5);
    term(`${p}.SH`, x + 40, 610, color.GND);
    txt(x - 12, 336, 'HOT', 14, muted, 700, 'end');
    txt(x - 12, 616, 'RET', 14, muted, 700, 'end');
    txt(x + 52, 616, 'SHIELD', 14, muted, 700);
    if (side === 'left') {
        line(x, 460, x - 55, 460, lead, 2.5, 'stroke-dasharray="5 4"');
        term(`${p}.J`, x - 62, 460, lead);
        txt(x - 74, 466, 'J', 16, muted, 800, 'end');
        txt(x - 74, 486, 'insulate', 14, muted, 600, 'end');
    } else {
        line(x, 460, x + 55, 460, lead, 2.5, 'stroke-dasharray="5 4"');
        term(`${p}.J`, x + 62, 460, color['B-LINK']);
        txt(x + 62, 442, 'J', 16, muted, 800, 'middle');
    }
}

// Lipstick drawn for the series add: return at the top (toward the selector), hot at the bottom (toward BUS).
function lipstick(x) {
    dashedBox(x - 40, 270, 90, 175);
    term('LS.RET', x, 255, lipstickColor);
    line(x, 262, x, 300, lipstickColor, 3);
    coil(x, 300, 4, lipstickColor);
    line(x, 380, x, 463, lipstickColor, 3);
    term('LS.HOT', x, 470, lipstickColor);
    line(x + 50, 360, x + 63, 360, lead, 2.5);
    term('LS.CASE', x + 70, 360, color.GND);
    txt(x + 12, 251, 'RET', 14, muted, 700);
    txt(x + 12, 486, 'HOT', 14, muted, 700);
    txt(x + 78, 350, 'CASE', 14, muted, 700);
}

function drawSheet(checks) {
    txt(1200, 56, 'COUPEVILLE VOICING • CANDIDATE 1 • UPPER FOCUS / FULL / MID FOCUS', 42, ink, 800, 'middle');
    txt(1200, 94, 'SCHEMATIC • SHOWN: SELECTOR BOTH • LIPSTICK ADDED • VOICE FULL • BLEED DIRECT', 22, ink, 700, 'middle');
    txt(2370, 37, REV, 20, muted, 500, 'end');
    // Panels first: a panel's white background must never cover a wire that crosses into it.
    card(25, 120, 1015, 640, '1. PICKUPS & SELECTOR → SEL', 'Dot = connection • crossing without a dot is not connected');
    card(1060, 120, 1315, 640, '2. LIPSTICK ADD & VOICE SWITCH → BUS', 'shown: lipstick added • voice Full');
    card(1015, 780, 1360, 640, '3. CONTROLS & OUTPUT • BUS → OUT', 'A500K volume and tone • mono jack');
    card(25, 780, 970, 640, 'SHOWN STATE & CONVENTIONS');

    // ---- 1. Humbuckers and selector ---------------------------------------------------------------------------
    humbucker('NK', 170, color.N, 'left');
    humbucker('BR', 450, color.B, 'right');
    txt(170, 738, 'NECK • GFS PRO ALNICO II', 17, color.N, 800, 'middle');
    txt(450, 738, 'BRIDGE • GFS VINTAGE ’59', 17, color.B, 800, 'middle');

    dashedBox(700, 205, 160, 115);
    txt(700, 197, 'SEL • 3-WAY SELECTOR', 17, ink, 800);
    term('SEL.N', 720, 230, color.N);
    term('SEL.B', 720, 290, color.B);
    pivot('SEL.C', 840, 260);
    blade(840, 260, 727, 233);
    blade(840, 260, 727, 287);
    txt(700, 346, 'BRIDGE: C–B • BOTH: C–B + C–N', 15, muted, 700);
    txt(700, 366, 'NECK: C–N', 15, muted, 700);

    wire('N', [
        [170, 330],
        [170, 230],
        [720, 230],
    ]);
    wire('B', [
        [450, 330],
        [450, 290],
        [720, 290],
    ]);
    netLabel('N', 310, 230);
    netLabel('B', 600, 290);

    wire('GND', [
        [140, 690],
        [900, 690],
    ]);
    for (const x of [170, 210, 450, 490]) {
        wire('GND', [
            [x, 610],
            [x, 690],
        ]);
        dot('GND', x, 690);
    }
    groundMark(900, 690);
    netLabel('GND', 780, 690);

    wire('SEL', [
        [840, 260],
        [1150, 260],
    ]);
    netLabel('SEL', 960, 260);
    wire('B-LINK', [
        [512, 460],
        [1150, 460],
    ]);
    netLabel('B-LINK', 800, 460);

    // ---- 2. Push switch, lipstick and voice switch ------------------------------------------------------------
    txt(1130, 192, 'PP • VOLUME PUSH SWITCH (DPDT)', 17, ink, 800);
    // Pole A: series lipstick add, shown ON (pushed).
    dashedBox(1130, 200, 170, 135);
    txt(1140, 226, 'POLE A', 15, ink, 800);
    pivot('PP.A2', 1150, 260);
    term('PP.A3', 1280, 225, color['L-RET']);
    term('PP.A1', 1280, 300, color.BUS);
    blade(1150, 260, 1273, 227);
    txt(1280, 211, 'ON', 14, muted, 800, 'middle');
    txt(1280, 323, 'OFF', 14, muted, 800, 'middle');
    // Pole B: bridge partial split, shown ON.
    dashedBox(1130, 400, 170, 115);
    txt(1140, 426, 'POLE B', 15, ink, 800);
    pivot('PP.B2', 1150, 460);
    term('PP.B1', 1280, 425, lead);
    term('PP.B3', 1280, 495, color['R-SPLIT']);
    blade(1150, 460, 1273, 493);
    txt(1266, 430, 'OFF', 14, muted, 800, 'end');
    txt(1262, 512, 'ON', 14, muted, 800, 'end');
    line(1212, 248, 1212, 472, ink, 2, 'stroke-dasharray="6 5"');

    wire('L-RET', [
        [1280, 225],
        [1400, 225],
        [1400, 255],
    ]);
    netLabel('L-RET', 1345, 225);
    lipstick(1400);
    wire('GND', [
        [1470, 360],
        [1500, 360],
        [1500, 380],
    ]);
    groundMark(1500, 380);
    txt(1540, 300, 'MIDDLE • GFS PRO-TUBE LIPSTICK', 17, lipstickColor, 800);
    txt(1540, 322, 'in series when the volume is pushed', 15, muted, 700);

    wire('R-SPLIT', [
        [1280, 495],
        [1280, 520],
    ]);
    resistor('RS.1', 'RS.2', [1280, 520], [1280, 600]);
    txt(1296, 575, 'RS 2.2 kΩ', 15, ink, 800);
    wire('GND', [
        [1280, 600],
        [1280, 620],
    ]);
    groundMark(1280, 620);

    // BUS: pole A's off throw and the lipstick hot, along to the voice switch and down the trunk into the controls.
    wire('BUS', [
        [1280, 300],
        [1320, 300],
        [1320, 540],
        [1980, 540],
        [1980, 880],
        [1330, 880],
    ]);
    wire('BUS', [
        [1400, 470],
        [1400, 540],
    ]);
    dot('BUS', 1400, 540);
    netLabel('BUS', 1800, 540);
    netLabel('BUS', 1980, 640);

    // Voice switch: one pole, shown in FULL (center rest, no lug).
    wire('BUS', [
        [1620, 540],
        [1620, 650],
    ]);
    dot('BUS', 1620, 540);
    txt(1640, 582, 'VS • DPDT ON-OFF-ON, ONE POLE', 16, ink, 800);
    dashedBox(1600, 592, 175, 123);
    pivot('VS.C', 1620, 650);
    term('VS.UF', 1750, 610, color['UF-CAP']);
    rest('VS.OFF', 1750, 650);
    term('VS.MF', 1750, 690, color['MF-CAP']);
    blade(1620, 650, 1742, 650);
    txt(1736, 615, 'UPPER FOCUS', 14, muted, 800, 'end');
    txt(1762, 655, 'FULL', 14, muted, 800);
    txt(1736, 705, 'MID FOCUS', 14, muted, 800, 'end');
    wire('UF-CAP', [
        [1750, 610],
        [1800, 610],
    ]);
    capacitor('CU.1', 'CU.2', [1800, 610], [1880, 610]);
    txt(1840, 648, '1 nF', 15, ink, 800, 'middle');
    wire('GND', [
        [1880, 610],
        [1910, 610],
        [1910, 625],
    ]);
    groundMark(1910, 625);
    wire('MF-CAP', [
        [1750, 690],
        [1800, 690],
    ]);
    capacitor('CM.1', 'CM.2', [1800, 690], [1880, 690]);
    txt(1840, 728, '4.7 nF', 15, ink, 800, 'middle');
    wire('GND', [
        [1880, 690],
        [1910, 690],
        [1910, 700],
    ]);
    groundMark(1910, 700);

    const side = (y, s, size = 16, c = ink, weight = 600) => txt(2030, y, s, size, c, weight);
    side(226, 'VOICE SWITCH', 18, ink, 800);
    side(260, 'UPPER FOCUS', 17, ink, 800);
    side(284, '1 nF from BUS to ground');
    side(308, 'Peak near 1.8 kHz (model)');
    side(346, 'FULL (center)', 17, ink, 800);
    side(370, 'Nothing added: stock circuit');
    side(408, 'MID FOCUS', 17, ink, 800);
    side(432, '4.7 nF from BUS to ground');
    side(456, 'Peak near 1.0 kHz (model)');
    side(600, 'No position drops the level.', 15, muted, 700);
    side(622, 'Second pole unused.', 15, muted, 700);

    // ---- 3. Controls and output -------------------------------------------------------------------------------
    pot('TONE.CW', 'TONE.CCW', 'TONE.W', 1250, 960, 1160);
    txt(1266, 956, 'CW', 14, muted, 800);
    txt(1236, 1182, 'CCW', 14, muted, 800, 'end');
    txt(1095, 1050, 'TONE', 18, ink, 800, 'middle');
    txt(1095, 1074, 'A500K AUDIO', 15, muted, 700, 'middle');
    wire('BUS', [
        [1290, 1060],
        [1330, 1060],
        [1330, 880],
    ]);
    wire('TONE-CAP', [
        [1250, 1160],
        [1300, 1160],
        [1300, 1180],
    ]);
    capacitor('C22.1', 'C22.2', [1300, 1180], [1300, 1260]);
    txt(1326, 1226, '22 nF', 16, ink, 800);
    wire('GND', [
        [1300, 1260],
        [1300, 1280],
    ]);
    groundMark(1300, 1280);
    wire('REACT', [
        [1250, 960],
        [1170, 960],
        [1170, 1360],
        [1400, 1360],
        [1400, 1260],
        [1460, 1260],
    ]);
    netLabel('REACT', 1170, 1290);

    txt(1440, 1086, 'TB • BLEED SWITCH', 17, ink, 800);
    txt(1440, 1106, 'SPDT ON-OFF-ON', 15, muted, 700);
    term('TB.DIRECT', 1460, 1140, color.BUS);
    rest('TB.OFF', 1460, 1200);
    term('TB.REACTIVE', 1460, 1260, color.REACT);
    pivot('TB.C', 1560, 1200);
    blade(1560, 1200, 1467, 1143);
    txt(1478, 1130, 'DIRECT', 14, muted, 800);
    txt(1476, 1206, 'OFF', 14, muted, 800);
    txt(1476, 1290, 'REACTIVE', 14, muted, 800);
    wire('BUS', [
        [1460, 1140],
        [1380, 1140],
        [1380, 880],
    ]);
    dot('BUS', 1380, 880);

    wire('TB-SW', [
        [1560, 1200],
        [1600, 1200],
        [1600, 1330],
        [1620, 1330],
    ]);
    netLabel('TB-SW', 1600, 1265);
    capacitor('CB.2', 'CB.1', [1620, 1330], [1700, 1330]);
    txt(1660, 1298, 'CB 1 nF', 16, ink, 800, 'middle');
    wire('TB-MID', [
        [1700, 1330],
        [1760, 1330],
    ]);
    resistor('RB.2', 'RB.1', [1760, 1330], [1860, 1330]);
    txt(1810, 1298, 'RB 150 kΩ', 16, ink, 800, 'middle');
    wire('OUT', [
        [1860, 1330],
        [1880, 1330],
        [1880, 1060],
    ]);
    dot('OUT', 1880, 1060);

    pot('VOL.IN', 'VOL.GND', 'VOL.W', 1700, 960, 1160);
    txt(1686, 966, 'CW', 14, muted, 800, 'end');
    txt(1686, 1166, 'CCW', 14, muted, 800, 'end');
    txt(1760, 992, 'VOLUME', 18, ink, 800);
    txt(1760, 1016, 'A500K AUDIO + PP', 15, muted, 700);
    wire('BUS', [
        [1700, 960],
        [1700, 880],
    ]);
    dot('BUS', 1700, 880);
    netLabel('BUS', 1540, 880);
    wire('GND', [
        [1700, 1160],
        [1700, 1190],
    ]);
    groundMark(1700, 1190);
    wire('OUT', [
        [1740, 1060],
        [2150, 1060],
    ]);
    netLabel('OUT', 2030, 1060);

    rect(2150, 1000, 180, 180, '#fbfdfe', ink, 8, 2.5);
    txt(2240, 1032, 'OUTPUT JACK', 17, ink, 800, 'middle');
    term('JACK.TIP', 2150, 1060, color.OUT);
    term('JACK.SLV', 2150, 1130, color.GND);
    txt(2166, 1066, 'TIP', 16, color.OUT, 800);
    txt(2166, 1136, 'SLEEVE', 16, color.GND, 800);
    wire('GND', [
        [2150, 1130],
        [2100, 1130],
        [2100, 1170],
    ]);
    groundMark(2100, 1170);

    // ---- Legend ---------------------------------------------------------------------------------------------
    const L = (y, s, size = 17, c = ink, weight = 600) => txt(50, y, s, size, c, weight);
    L(872, 'Shown: selector BOTH • lipstick ADDED (volume pushed) • voice FULL • bleed DIRECT', 19, ink, 800);
    L(900, `Netlist check: ${checks} checks across all 54 switch states passed when this sheet was generated.`, 16, muted, 600);
    L(944, 'VOICE SWITCH (VS) • one pole of a DPDT on-off-on, acting on BUS', 18, ink, 800);
    L(972, 'Upper Focus: CU 1 nF from BUS to ground. Full (center): nothing added, the stock circuit.');
    L(998, 'Mid Focus: CM 4.7 nF from BUS to ground. The model shows no position dropping the level.');
    L(1042, 'LIPSTICK ADD (PP, volume pushed)', 18, ink, 800);
    L(1070, 'Pole A puts the lipstick in series: SEL → its return → coil → its hot → BUS.');
    L(1096, 'Unpushed, pole A joins SEL straight to BUS and the lipstick’s return is left open.');
    L(1122, 'Pole B splits the bridge through RS 2.2 kΩ, as on Rev 1.0. Only the lipstick case is grounded.');
    L(1166, 'CONVENTIONS', 18, ink, 800);
    L(1194, 'Switch drawings are functional contact maps, not lug numbers: identify every lug by continuity.');
    L(1220, 'Pots: CW is the end the wiper reaches at 10. Tone CW end feeds Reactive; CCW end goes to 22 nF.');
    L(1246, 'Neck J: insulate, never ground. A dashed circle is a center rest position with no lug.');
    L(1272, 'All ground symbols are one network, which also takes both pot cases, the selector chassis,');
    L(1298, 'bridge and string ground, and the cavity shielding.');
    L(1342, 'Lipstick leads: red hot, white return, black case. If adding it lowers the level, swap red and white.', 16, muted, 700);
    L(1368, 'Approved design, 2026-11-28. Values are untested starting points; nothing here is built or measured.', 16, muted, 700);
    L(1394, 'Net names match netlist.md (Rev 0.2) in this folder.', 16, muted, 700);
}

const { checks, failures } = runChecks();
if (failures.length) {
    console.error(`Netlist check failed (${failures.length} of ${checks}); not drawing.`);
    failures.slice(0, 10).forEach((f) => console.error(`  - ${f}`));
    process.exit(1);
}
drawSheet(checks);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1480" viewBox="0 0 2400 1480" role="img" aria-labelledby="title description">
<title id="title">Coupeville voicing Candidate 1 schematic, Rev 0.2 (Upper Focus / Full / Mid Focus)</title>
<desc id="description">Review schematic. Neck and bridge humbuckers feed a three-way selector (SEL). Push switch pole A either joins SEL straight to the control bus (BUS) or routes it through the middle lipstick in series; pole B partially splits the bridge through 2.2 kilohms when pushed. A DPDT on-off-on voice switch, one pole used, adds 1 nF (Upper Focus) or 4.7 nF (Mid Focus) from BUS to ground, or nothing in its center. BUS feeds an A500k volume, an A500k tone with 22 nF, and a Direct / Off / Reactive treble bleed, then the output jack.</desc>
<rect width="2400" height="1480" fill="white"/><g font-family="Arial, Helvetica, sans-serif">
${entries.join('\n')}
</g></svg>
`;
const problems = verifyDrawing(svg, SHOWN);
if (problems.length) {
    console.error(`Schematic does not match the netlist (${problems.length} problems):`);
    problems.slice(0, 30).forEach((p) => console.error(`  - ${p}`));
    process.exit(1);
}
writeFileSync(join(here, 'schematic.svg'), svg);
await sharp(Buffer.from(svg)).png().toFile(join(here, 'schematic.png'));
console.log(`Netlist check OK (${checks} checks); drawn geometry matches the netlist in the shown state. Wrote schematic.svg and schematic.png.`);
