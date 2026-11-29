// AC model of a bridge split as the Bass Cut end of Candidate 1's on-off-on voice switch: a resistor (partial split)
// or a short (full split) from the bridge humbucker's series junction to ground, across its ground-side coil. Also
// compares the lipstick add in parallel (Rev 1.0) and in series (the owner's new choice), with and without the
// Rev 1.0 partial split, to inform the center-split decision.
// Writes bass-cut-split-model.svg and .png and prints the tables used in bass-cut-split-model.md.
//
//   node docs/engineering/coupeville-voicing-experiments/candidate-1-focus-switch/bass-cut-split-model.mjs
//
// The humbucker is two equal coupled windings, as in ../candidate-3/model.py. Every inductance and EMF ratio here is a
// stand-in or an assumption; see bass-cut-split-model.md.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const isMain = process.argv[1] === fileURLToPath(import.meta.url);

// ---- Complex arithmetic -------------------------------------------------------------------------------------
const cx = (re, im = 0) => ({ re, im });
const add = (...zs) => zs.reduce((a, b) => cx(a.re + b.re, a.im + b.im), cx(0));
const sub = (a, b) => cx(a.re - b.re, a.im - b.im);
const mul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const div = (a, b) => {
    const d = b.re * b.re + b.im * b.im;
    return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
const inv = (z) => div(cx(1), z);
const mag = (z) => Math.hypot(z.re, z.im);

// ---- Inputs --------------------------------------------------------------------------------------------------
// Bridge: 8.6 kOhm total (Lipstick reference 8.5-8.8 kOhm), 4.8 H total (stand-in; GFS publishes none), two equal
// windings with coupling 0.2 and equal in-phase EMFs of 0.5 each. Lipstick: 6 kOhm (Reef references), 2.0 H and an
// EMF of 0.5 (half the bridge's, the same as one bridge coil): both assumptions.
export const NOMINAL = { bridgeR: 8600, bridgeL: 4.8, k: 0.2, ratio: 1, lsR: 6000, lsL: 2.0, lsEmf: 0.5, cable: 470e-12, pickupC: 100e-12 };
export const PARTIAL = 2200; // Rev 1.0 nominal: one quarter of the bridge's resistance

// Thevenin source of the bridge, with an optional shunt (ohms) across the ground-side winding B.
// Derivation: winding A (hot side) and B (ground side), self impedance Zc each, mutual Zm, series aiding.
// With Zsh from the junction to ground: E = Ea + Eb (Zsh - Zm) / (Zsh + Zc); Z = Zc + Zm + (Zc + Zm)(Zsh - Zm) / (Zsh + Zc).
// Zsh -> infinity gives the full humbucker; Zsh = 0 the shorted (fully split) coil.
function bridge(w, o, shunt) {
    const self = o.bridgeL / (2 * (1 + o.k));
    const Zc = cx(o.bridgeR / 2, w * self);
    const Zm = cx(0, w * self * o.k);
    const Ea = cx(0.5);
    const Eb = cx(0.5 * o.ratio);
    if (shunt === null) return { E: add(Ea, Eb), Z: add(Zc, Zc, Zm, Zm) };
    const f = div(sub(cx(shunt), Zm), add(cx(shunt), Zc));
    return { E: add(Ea, mul(Eb, f)), Z: add(Zc, Zm, mul(add(Zc, Zm), f)) };
}

// Output at the amp, volume and tone at 10 (as in bass-cut-model.mjs).
// cfg: { split: null | ohms, lipstick: 'none' | 'series' | 'parallel', shuntC: farads (focus cap), seriesC: farads (reference only),
//        toneR: track resistance between the tone wiper and the 22 nF capacitor (500k at tone 10, 0 at tone 0) }
export function vout(f, cfg, o = NOMINAL) {
    const w = 2 * Math.PI * f;
    const br = bridge(w, o, cfg.split ?? null);
    const ls = { E: cx(o.lsEmf), Z: cx(o.lsR, w * o.lsL) };
    const sources = cfg.lipstick === 'series' ? [{ E: add(br.E, ls.E), Z: add(br.Z, ls.Z) }] : cfg.lipstick === 'parallel' ? [br, ls] : [br];
    const Yload = add(cx(1 / 500e3), cx(1 / 1e6), cx(0, w * o.cable), inv(cx(cfg.toneR ?? 500e3, -1 / (w * 22e-9))));
    const Ymix = cx(0, w * (o.pickupC + (cfg.shuntC ?? 0)));
    const num = add(...sources.map((s) => div(s.E, s.Z)));
    const Ysrc = add(...sources.map((s) => inv(s.Z)));
    if (!cfg.seriesC) return mag(div(num, add(Ysrc, Ymix, Yload)));
    const Zbranch = add(cx(0, -1 / (w * cfg.seriesC)), inv(Yload));
    const Vmix = div(num, add(Ysrc, Ymix, inv(Zbranch)));
    return mag(mul(Vmix, div(inv(Yload), Zbranch)));
}
const dB = (v) => 20 * Math.log10(v);
export const rel = (f, cfg, ref, o = NOMINAL) => dB(vout(f, cfg, o)) - dB(vout(f, ref, o));
const peak = (cfg, o = NOMINAL) => {
    let best = { f: 0, v: -Infinity };
    for (let i = 0; i <= 600; i++) {
        const f = 300 * 100 ** (i / 600);
        const v = dB(vout(f, cfg, o));
        if (v > best.v) best = { f, v };
    }
    return best;
};
const corners = () => {
    const out = [];
    for (const k of [0.1, 0.35]) for (const ratio of [0.8, 1.2]) for (const bridgeL of [4.0, 5.5]) for (const lsL of [1.5, 3.0]) for (const lsEmf of [0.35, 0.65]) for (const cable of [300e-12, 700e-12]) out.push({ ...NOMINAL, k, ratio, bridgeL, lsL, lsEmf, cable });
    return out;
};
const range = (fn) => {
    const v = corners().map(fn);
    return [Math.min(...v), Math.max(...v)];
};

// ---- Tables --------------------------------------------------------------------------------------------------
const fmt = (x) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1);
const hz = (f) => (f >= 1000 ? `${(f / 1000).toFixed(1)} kHz` : `${Math.round(f)} Hz`);
const MODES = [
    { label: 'Partial split, 2.2 kΩ', split: PARTIAL },
    { label: 'Full split', split: 0 },
    { label: 'Series 2.2 nF (record)', seriesC: 2.2e-9 },
];
const STATES = [
    { label: 'Bridge alone', lipstick: 'none' },
    { label: 'Bridge + lipstick in series', lipstick: 'series' },
];
const FREQS = [100, 300, 1000, 3000];
const lines = [];
for (const st of STATES) {
    const full = { lipstick: st.lipstick };
    lines.push(`\nBass Cut, ${st.label} (Full peak ${hz(peak(full).f)})`);
    lines.push('| Bass Cut | 100 Hz | 300 Hz | 1 kHz | 3 kHz | 100 Hz minus 1 kHz | Peak |');
    lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
    for (const m of MODES) {
        const cfg = { ...m, lipstick: st.lipstick };
        const d = FREQS.map((f) => rel(f, cfg, full));
        lines.push(`| ${m.label} | ${d.map(fmt).join(' | ')} | ${fmt(d[0] - d[2])} | ${hz(peak(cfg).f)} |`);
    }
    for (const m of MODES.slice(0, 2)) {
        const cfg = { ...m, lipstick: st.lipstick };
        const [a, b] = range((o) => rel(1000, cfg, full, o));
        const [c, d] = range((o) => rel(100, cfg, full, o) - rel(1000, cfg, full, o));
        lines.push(`  corners ${m.label}: 1 kHz ${fmt(a)} to ${fmt(b)}; tilt ${fmt(c)} to ${fmt(d)}`);
    }
}
// Lipstick add: level relative to the full bridge alone.
const BASE = { lipstick: 'none' };
const ADDS = [
    { label: 'Parallel add (Rev 1.0 without its split)', lipstick: 'parallel' },
    { label: 'Parallel add + 2.2 kΩ split (Rev 1.0)', lipstick: 'parallel', split: PARTIAL },
    { label: 'Series add', lipstick: 'series' },
    { label: 'Series add + 2.2 kΩ split', lipstick: 'series', split: PARTIAL },
    { label: 'Series add + full split', lipstick: 'series', split: 0 },
];
lines.push(`\nLipstick add, relative to the full bridge alone (bridge peak ${hz(peak(BASE).f)})`);
lines.push('| Lipstick add | 100 Hz | 1 kHz | 3 kHz | Peak | 1 kHz over the corner cases |');
lines.push('| --- | ---: | ---: | ---: | ---: | ---: |');
for (const a of ADDS) {
    const d = [100, 1000, 3000].map((f) => rel(f, a, BASE));
    const [lo, hi] = range((o) => rel(1000, a, BASE, o));
    lines.push(`| ${a.label} | ${d.map(fmt).join(' | ')} | ${hz(peak(a).f)} | ${fmt(lo)} to ${fmt(hi)} |`);
}
// The three voice positions for the picks: Bass Cut as a full bridge split, Mid Focus as 2.2 nF from the mix to ground,
// with the lipstick added in series either alone or with the Rev 1.0 2.2 kOhm split on pole B. Relative to the full bridge alone.
const POSITIONS = [
    ['Bridge alone', 'Full', { lipstick: 'none' }],
    ['Bridge alone', 'Bass Cut (full split)', { lipstick: 'none', split: 0 }],
    ['Bridge alone', 'Mid Focus (2.2 nF)', { lipstick: 'none', shuntC: 2.2e-9 }],
    ['Lipstick added (series, no split)', 'Full', { lipstick: 'series' }],
    ['Lipstick added (series, no split)', 'Bass Cut (full split)', { lipstick: 'series', split: 0 }],
    ['Lipstick added (series, no split)', 'Mid Focus (2.2 nF)', { lipstick: 'series', shuntC: 2.2e-9 }],
    ['Lipstick added (series + 2.2 kΩ split)', 'Full', { lipstick: 'series', split: PARTIAL }],
    ['Lipstick added (series + 2.2 kΩ split)', 'Bass Cut (full split)', { lipstick: 'series', split: 0 }],
    ['Lipstick added (series + 2.2 kΩ split)', 'Mid Focus (2.2 nF)', { lipstick: 'series', split: PARTIAL, shuntC: 2.2e-9 }],
];
lines.push('\nVoice positions for the picks, relative to the full bridge alone');
lines.push('| Pickups | Voice | 100 Hz | 1 kHz | 3 kHz | Peak | Peak level |');
lines.push('| --- | --- | ---: | ---: | ---: | ---: | ---: |');
for (const [state, voice, cfg] of POSITIONS) {
    const d = [100, 1000, 3000].map((f) => rel(f, cfg, BASE));
    const pk = peak(cfg);
    lines.push(`| ${state} | ${voice} | ${d.map(fmt).join(' | ')} | ${hz(pk.f)} | ${fmt(pk.v - dB(vout(1000, BASE)))} |`);
}
if (isMain) console.log(lines.join('\n'));

// ---- Chart ---------------------------------------------------------------------------------------------------
// Same format as bass-cut-model.png: difference from Full against log frequency, one panel per pickup state.
// Slots 1-2 of the reference palette (validated); the unbuildable series reference is dashed ink; text in ink.
const SERIES_COLORS = ['#2a78d6', '#eb6834'];
const INK = '#0b0b0b';
const INK2 = '#52514e';
const GRID = '#e4e3df';
const W = 1400;
const H = 720;
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const t = (x, y, s, size = 15, fill = INK, weight = 400, anchor = 'start') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const out = [];
out.push(t(40, 46, 'Candidate 1 Bass Cut: bridge split from the voice switch', 26, INK, 700));
out.push(t(40, 74, 'Level relative to Full (center position) at volume 10 and tone 10, before any loudness matching. Pickup inductances and EMFs are stand-ins; see bass-cut-split-model.md.', 15, INK2));
let lx = 40;
for (const [label, c, dashed] of [
    ['Partial split, 2.2 kΩ', SERIES_COLORS[0], false],
    ['Full split', SERIES_COLORS[1], false],
    ['Series 2.2 nF (record; not possible on on-off-on)', INK, true],
]) {
    out.push(`<line x1="${lx}" y1="104" x2="${lx + 28}" y2="104" stroke="${c}" stroke-width="2" ${dashed ? 'stroke-dasharray="6 4"' : ''}/>`);
    out.push(t(lx + 36, 109, label, 15, INK));
    lx += 36 + label.length * 8 + 34;
}
const panel = (ox, st) => {
    const px = ox + 60;
    const py = 150;
    const pw = 560;
    const ph = 470;
    const fx = (f) => px + (pw * Math.log10(f / 40)) / Math.log10(12000 / 40);
    const yTop = 10;
    const yBot = -25;
    const fy = (d) => py + (ph * (yTop - d)) / (yTop - yBot);
    out.push(t(ox + 60, 136, st.label, 18, INK, 700));
    for (let d = yBot; d <= yTop; d += 5) {
        out.push(`<line x1="${px}" y1="${fy(d)}" x2="${px + pw}" y2="${fy(d)}" stroke="${d === 0 ? '#9c9a94' : GRID}" stroke-width="${d === 0 ? 1.5 : 1}"/>`);
        out.push(t(px - 10, fy(d) + 5, d === 0 ? '0 dB' : `${d}`, 14, INK2, 400, 'end'));
    }
    for (const f of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
        out.push(`<line x1="${fx(f)}" y1="${py}" x2="${fx(f)}" y2="${py + ph}" stroke="${GRID}" stroke-width="1"/>`);
        out.push(t(fx(f), py + ph + 22, f >= 1000 ? `${f / 1000}k` : `${f}`, 14, INK2, 400, 'middle'));
    }
    out.push(t(px + pw / 2, py + ph + 46, 'Frequency (Hz)', 14, INK2, 400, 'middle'));
    out.push(t(fx(45), fy(0) - 8, 'Full', 14, INK2, 600));
    const full = { lipstick: st.lipstick };
    const grid = Array.from({ length: 301 }, (_, i) => 40 * (12000 / 40) ** (i / 300));
    const entries = [
        [MODES[0], SERIES_COLORS[0], false],
        [MODES[1], SERIES_COLORS[1], false],
        [MODES[2], INK, true],
    ];
    for (const [m, c, dashed] of entries) {
        const cfg = { ...m, lipstick: st.lipstick };
        const pts = grid.map((f) => `${fx(f).toFixed(1)},${fy(Math.max(yBot, Math.min(yTop, rel(f, cfg, full)))).toFixed(1)}`).join(' ');
        out.push(`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" ${dashed ? 'stroke-dasharray="6 4"' : ''}/>`);
    }
    // Direct labels at the left edge, where the curves are furthest apart: partial split above its line, full split
    // below its line, the series reference above its own. Values are in the tables, not on the chart.
    for (const [m, c, dashed] of entries) {
        const cfg = { ...m, lipstick: st.lipstick };
        const y = fy(rel(60, cfg, full));
        const name = dashed ? 'series 2.2 nF (reference)' : m.split ? 'partial split' : 'full split';
        const below = !dashed && m.split === 0;
        out.push(`<circle cx="${fx(60)}" cy="${y}" r="4.5" fill="${c}" stroke="#ffffff" stroke-width="2"/>`);
        out.push(t(fx(60) + 10, below ? y + 20 : y - 9, name, 14, INK, 600));
    }
};
panel(20, STATES[0]);
panel(720, STATES[1]);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Candidate 1 Bass Cut split model"><rect width="${W}" height="${H}" fill="#ffffff"/><g font-family="Inter, Helvetica, Arial, sans-serif">${out.join('')}</g></svg>`;
if (isMain) {
    writeFileSync(join(here, 'bass-cut-split-model.svg'), svg);
    await sharp(Buffer.from(svg)).png().toFile(join(here, 'bass-cut-split-model.png'));
}
