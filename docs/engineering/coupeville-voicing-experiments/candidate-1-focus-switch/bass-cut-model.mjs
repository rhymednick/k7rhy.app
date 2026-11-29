// AC model of a shunt-inductor Bass Cut for Candidate 1: an inductor from the pickup mix (MIX) to ground at one end of
// the on-off-on voice switch. Compares it with Full (center, nothing added) and with the record's original series
// 2.2 nF Bass Cut, which an on-off-on switch cannot provide but shows the voice the record aimed for.
// Writes bass-cut-model.svg and bass-cut-model.png and prints the tables used in bass-cut-model.md.
//
//   node docs/engineering/coupeville-voicing-experiments/candidate-1-focus-switch/bass-cut-model.mjs
//
// Every pickup inductance here is a stand-in or an assumption; see bass-cut-model.md before reading any number.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));

// ---- Complex arithmetic -------------------------------------------------------------------------------------
const cx = (re, im = 0) => ({ re, im });
const add = (...zs) => zs.reduce((a, b) => cx(a.re + b.re, a.im + b.im), cx(0));
const mul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const div = (a, b) => {
    const d = b.re * b.re + b.im * b.im;
    return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
const inv = (z) => div(cx(1), z);
const mag = (z) => Math.hypot(z.re, z.im);

// ---- Circuit -------------------------------------------------------------------------------------------------
// Sources: series R and L of the selected pickups (unit EMF; results are differences from Full for the same source).
// Bridge stand-in: GFS publishes no inductance for the Vintage '59. 8.6 kOhm is the middle of the Lipstick reference's
// 8.5-8.8 kOhm; 4.8 H sits between two published '59-style bridge pickups (Fender ShawBucker 2: 7.8 kOhm, 4.5 H;
// Seymour Duncan Antiquity bridge: 8.52 kOhm, 5.12 H). Lipstick: about 6 kOhm per the repo's Reef references;
// its inductance is an assumption (no published figure found).
export const SOURCES = {
    bridge: { label: 'Bridge alone', R: 8600, L: 4.8 },
    bridgeLipstick: { label: 'Bridge + lipstick in series', R: 8600 + 6000, L: 4.8 + 2.0 },
};
// Candidate shunt inductors. 100 mH / 90 Ohm is the Bourns 5900-104-RC chosen for Candidate 3 (distributor-listed
// 82-90 Ohm). The larger values are generic; their DCRs are assumptions.
export const INDUCTORS = [
    { label: '100 mH', L: 0.1, R: 90 },
    { label: '500 mH', L: 0.5, R: 60 },
    { label: '1 H', L: 1.0, R: 100 },
    { label: '2 H', L: 2.0, R: 200 },
];
const NOMINAL = { cable: 470e-12, pickupC: 100e-12, dcrScale: 1 };

// Output voltage at the amp for one mode. Volume and tone at 10: the volume track (500k) sits across BUS; the tone
// wiper is at CW, so BUS sees the full 500k track in series with 22 nF; the treble bleed has no effect at volume 10.
function vout(f, src, mode, opt = NOMINAL) {
    const w = 2 * Math.PI * f;
    const Zp = cx(src.R, w * src.L);
    const Yload = add(cx(1 / 500e3), cx(1 / 1e6), cx(0, w * opt.cable), inv(cx(500e3, -1 / (w * 22e-9))));
    let Ymix = cx(0, w * opt.pickupC);
    if (mode.L) Ymix = add(Ymix, inv(cx(mode.R * opt.dcrScale, w * mode.L)));
    const Ysrc = inv(Zp);
    if (!mode.seriesC) return mag(div(Ysrc, add(Ysrc, Ymix, Yload)));
    const Zser = cx(0, -1 / (w * mode.seriesC));
    const Zbranch = add(Zser, inv(Yload));
    const Vmix = div(Ysrc, add(Ysrc, Ymix, inv(Zbranch)));
    return mag(mul(Vmix, div(inv(Yload), Zbranch)));
}
const dB = (v) => 20 * Math.log10(v);
export const delta = (f, src, mode, opt) => dB(vout(f, src, mode, opt)) - dB(vout(f, src, {}, opt));
const peak = (src, mode, opt) => {
    let best = { f: 0, v: -Infinity };
    for (let i = 0; i <= 600; i++) {
        const f = 300 * 100 ** (i / 600);
        const v = dB(vout(f, src, mode, opt));
        if (v > best.v) best = { f, v };
    }
    return best;
};

const SERIES_2N2 = { label: 'Series 2.2 nF (record)', seriesC: 2.2e-9 };
const FREQS = [100, 300, 1000, 3000];

const isMain = process.argv[1] === fileURLToPath(import.meta.url);

// ---- Tables --------------------------------------------------------------------------------------------------
const fmt = (x) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1);
const hz = (f) => (f >= 1000 ? `${(f / 1000).toFixed(1)} kHz` : `${Math.round(f)} Hz`);
const lines = [];
for (const [key, src] of Object.entries(SOURCES)) {
    const full = peak(src, {});
    lines.push(`\n${src.label} (Full peak ${hz(full.f)})`);
    lines.push('| Bass Cut | 100 Hz | 300 Hz | 1 kHz | 3 kHz | 100 Hz minus 1 kHz | Peak |');
    lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
    for (const m of [...INDUCTORS, SERIES_2N2]) {
        const d = FREQS.map((f) => delta(f, src, m));
        const p = peak(src, m);
        lines.push(`| ${m.label} | ${d.map(fmt).join(' | ')} | ${fmt(d[0] - d[2])} | ${hz(p.f)} |`);
    }
    // Sensitivity: bridge L 4.0 / 5.5 H, lipstick L 1.5 / 3.0 H, inductor DCR x0.5 / x2, cable 300 / 700 pF.
    lines.push('Ranges over the corner cases (1 kHz loss; 100 Hz minus 1 kHz):');
    for (const m of INDUCTORS) {
        const loss = [];
        const tilt = [];
        for (const bl of [4.0, 5.5])
            for (const ll of key === 'bridgeLipstick' ? [1.5, 3.0] : [0])
                for (const dcrScale of [0.5, 2])
                    for (const cable of [300e-12, 700e-12]) {
                        const s = { R: src.R, L: bl + ll };
                        const opt = { ...NOMINAL, dcrScale, cable };
                        loss.push(delta(1000, s, m, opt));
                        tilt.push(delta(100, s, m, opt) - delta(1000, s, m, opt));
                    }
        lines.push(`  ${m.label}: 1 kHz ${fmt(Math.min(...loss))} to ${fmt(Math.max(...loss))}; tilt ${fmt(Math.min(...tilt))} to ${fmt(Math.max(...tilt))}`);
    }
}
if (isMain) console.log(lines.join('\n'));

// ---- Chart ---------------------------------------------------------------------------------------------------
// Two small multiples, one per source: difference from Full in dB against log frequency. Categorical slots 1-4 of
// the reference palette for the inductors (validated adjacent-pair, light surface); the unbuildable series reference
// is dashed ink. Text stays in ink; two slots fall under 3:1 contrast, so every line is direct-labeled and the
// numbers are also in bass-cut-model.md.
const SERIES_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100'];
const INK = '#0b0b0b';
const INK2 = '#52514e';
const GRID = '#e4e3df';
const W = 1400;
const H = 790;
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const t = (x, y, s, size = 15, fill = INK, weight = 400, anchor = 'start') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const out = [];
out.push(t(40, 46, 'Candidate 1 Bass Cut: shunt inductor from the pickup mix to ground', 26, INK, 700));
out.push(t(40, 74, 'Level relative to Full (center position) at volume 10 and tone 10, before any loudness matching. Pickup inductances are stand-ins; see bass-cut-model.md.', 15, INK2));
// Legend
let lx = 40;
const legend = [...INDUCTORS.map((m, i) => [m.label + ' inductor', SERIES_COLORS[i], false]), ['Series 2.2 nF (record; not possible on on-off-on)', INK, true]];
for (const [label, c, dashed] of legend) {
    out.push(`<line x1="${lx}" y1="104" x2="${lx + 28}" y2="104" stroke="${c}" stroke-width="2" ${dashed ? 'stroke-dasharray="6 4"' : ''}/>`);
    out.push(t(lx + 36, 109, label, 15, INK));
    lx += 36 + label.length * 8 + 34;
}
const panel = (ox, src) => {
    const px = ox + 60;
    const py = 150;
    const pw = 560;
    const ph = 540;
    const fx = (f) => px + (pw * Math.log10(f / 40)) / Math.log10(12000 / 40);
    const yTop = 20;
    const yBot = -50;
    const fy = (d) => py + (ph * (yTop - d)) / (yTop - yBot);
    out.push(t(ox + 60, 136, src.label, 18, INK, 700));
    for (let d = yBot; d <= yTop; d += 10) {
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
    const curve = (m, c, dashed) => {
        const pts = grid.map((f) => `${fx(f).toFixed(1)},${fy(Math.max(yBot, Math.min(yTop, delta(f, src, m)))).toFixed(1)}`).join(' ');
        out.push(`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" ${dashed ? 'stroke-dasharray="6 4"' : ''}/>`);
    };
    INDUCTORS.forEach((m, i) => curve(m, SERIES_COLORS[i], false));
    curve(SERIES_2N2, INK, true);
    // Direct labels at 1 kHz, in ink with a colored marker.
    [...INDUCTORS.map((m, i) => [m, SERIES_COLORS[i]]), [SERIES_2N2, INK]].forEach(([m, c]) => {
        const d = delta(1000, src, m);
        const y = fy(d);
        out.push(`<circle cx="${fx(1000)}" cy="${y}" r="4.5" fill="${c}" stroke="#ffffff" stroke-width="2"/>`);
        const below = m === SERIES_2N2;
        out.push(t(fx(1000) + 10, below ? y + 20 : y - 7, `${below ? 'series 2.2 nF' : m.label} ${fmt(d)} dB`, 14, INK, 600));
    });
};
panel(20, SOURCES.bridge);
panel(720, SOURCES.bridgeLipstick);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Candidate 1 Bass Cut inductor model"><rect width="${W}" height="${H}" fill="#ffffff"/><g font-family="Inter, Helvetica, Arial, sans-serif">${out.join('')}</g></svg>`;
if (isMain) {
    writeFileSync(join(here, 'bass-cut-model.svg'), svg);
    await sharp(Buffer.from(svg)).png().toFile(join(here, 'bass-cut-model.png'));
}
