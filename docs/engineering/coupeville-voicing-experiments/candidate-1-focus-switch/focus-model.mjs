// Focus voices for Candidate 1: a capacitor from the pickup mix to ground at each end of the on-off-on voice switch.
// Sweeps the capacitor value with the circuit and stand-in pickups of bass-cut-split-model.mjs, for the bridge alone
// and for the chosen lipstick add (series, with the Rev 1.0 2.2 kOhm split on push-switch pole B).
// Writes focus-model.svg and .png and prints the table used in focus-model.md.
//
//   node docs/engineering/coupeville-voicing-experiments/candidate-1-focus-switch/focus-model.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PARTIAL, rel, vout } from './bass-cut-split-model.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const isMain = process.argv[1] === fileURLToPath(import.meta.url);

export const STATES = [
    { label: 'Bridge alone', cfg: { lipstick: 'none' } },
    { label: 'Lipstick added (series + 2.2 kΩ split)', cfg: { lipstick: 'series', split: PARTIAL } },
];
export const CAPS = [
    { label: '470 pF', C: 470e-12 },
    { label: '1 nF', C: 1e-9 },
    { label: '2.2 nF', C: 2.2e-9 },
    { label: '4.7 nF', C: 4.7e-9 },
];
const dB = (v) => 20 * Math.log10(v);
const peak = (cfg) => {
    let best = { f: 0, v: -Infinity };
    for (let i = 0; i <= 800; i++) {
        const f = 200 * 100 ** (i / 800);
        const v = dB(vout(f, cfg));
        if (v > best.v) best = { f, v };
    }
    return best;
};
const fmt = (x) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1);
const hz = (f) => (f >= 1000 ? `${(f / 1000).toFixed(1)} kHz` : `${Math.round(f)} Hz`);
// Octaves between two frequencies, for judging how far apart two focus voices sit.
export const octaves = (a, b) => Math.log2(a / b);

const lines = [];
for (const st of STATES) {
    const full = peak(st.cfg);
    lines.push(`\n${st.label} (Full peak ${hz(full.f)})`);
    lines.push('| Capacitor | 100 Hz | 1 kHz | 3 kHz | Peak | Peak level vs Full peak | Octaves below Full |');
    lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
    for (const c of CAPS) {
        const cfg = { ...st.cfg, shuntC: c.C };
        const d = [100, 1000, 3000].map((f) => rel(f, cfg, st.cfg));
        const p = peak(cfg);
        lines.push(`| ${c.label} | ${d.map(fmt).join(' | ')} | ${hz(p.f)} | ${fmt(p.v - full.v)} | ${octaves(full.f, p.f).toFixed(2)} |`);
    }
}
// The master tone control for comparison, bridge alone: the track resistance between the wiper and the 22 nF capacitor
// falls from 500k at tone 10 to 0 at tone 0 (A500k: roughly 50k at mid rotation).
const BRIDGE = STATES[0].cfg;
const fullPeak = peak(BRIDGE);
lines.push('\nMaster tone compared with the focus voices, bridge alone');
lines.push('| Setting | 100 Hz | 1 kHz | 3 kHz | Peak | Peak level vs Full peak |');
lines.push('| --- | ---: | ---: | ---: | ---: | ---: |');
const TONE_ROWS = [['Upper Focus, 1 nF', { ...BRIDGE, shuntC: 1e-9 }], ['Mid Focus, 4.7 nF', { ...BRIDGE, shuntC: 4.7e-9 }], ...[150e3, 50e3, 15e3, 0].map((R) => [`Tone, ${R / 1000}k to the capacitor`, { ...BRIDGE, toneR: R }])];
for (const [label, cfg] of TONE_ROWS) {
    const d = [100, 1000, 3000].map((f) => rel(f, cfg, BRIDGE));
    const p = peak(cfg);
    lines.push(`| ${label} | ${d.map(fmt).join(' | ')} | ${p.f < 220 ? 'none' : hz(p.f)} | ${fmt(p.v - fullPeak.v)} |`);
}
if (isMain) console.log(lines.join('\n'));

// ---- Chart: same format as the Bass Cut models ------------------------------------------------------------------
const SERIES_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100'];
const INK = '#0b0b0b';
const INK2 = '#52514e';
const GRID = '#e4e3df';
const W = 1400;
const H = 720;
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const t = (x, y, s, size = 15, fill = INK, weight = 400, anchor = 'start') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const out = [];
out.push(t(40, 46, 'Candidate 1 focus voices: capacitor from the pickup mix to ground', 26, INK, 700));
out.push(t(40, 74, 'Level relative to Full (center position) at volume 10 and tone 10. Pickup inductances and EMFs are stand-ins; see focus-model.md. Each curve is labeled at the right.', 15, INK2));
let lx = 40;
CAPS.forEach((c, i) => {
    out.push(`<line x1="${lx}" y1="104" x2="${lx + 28}" y2="104" stroke="${SERIES_COLORS[i]}" stroke-width="2"/>`);
    out.push(t(lx + 36, 109, c.label, 15, INK));
    lx += 36 + c.label.length * 8 + 40;
});
const panel = (ox, st) => {
    const px = ox + 60;
    const py = 150;
    const pw = 560;
    const ph = 470;
    const fx = (f) => px + (pw * Math.log10(f / 40)) / Math.log10(12000 / 40);
    const yTop = 15;
    const yBot = -30;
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
    const grid = Array.from({ length: 301 }, (_, i) => 40 * (12000 / 40) ** (i / 300));
    CAPS.forEach((c, i) => {
        const cfg = { ...st.cfg, shuntC: c.C };
        const pts = grid.map((f) => `${fx(f).toFixed(1)},${fy(Math.max(yBot, Math.min(yTop, rel(f, cfg, st.cfg)))).toFixed(1)}`).join(' ');
        out.push(`<polyline points="${pts}" fill="none" stroke="${SERIES_COLORS[i]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
        // Label each curve on the right, where the four curves sit 4-6 dB apart.
        const d = rel(6500, cfg, st.cfg);
        out.push(`<circle cx="${fx(6500)}" cy="${fy(d)}" r="4.5" fill="${SERIES_COLORS[i]}" stroke="#ffffff" stroke-width="2"/>`);
        out.push(t(fx(6500) + 10, fy(d) - 8, c.label, 14, INK, 600));
    });
};
panel(20, STATES[0]);
panel(720, STATES[1]);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Candidate 1 focus capacitor model"><rect width="${W}" height="${H}" fill="#ffffff"/><g font-family="Inter, Helvetica, Arial, sans-serif">${out.join('')}</g></svg>`;
if (isMain) {
    writeFileSync(join(here, 'focus-model.svg'), svg);
    await sharp(Buffer.from(svg)).png().toFile(join(here, 'focus-model.png'));
}
