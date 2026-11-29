// Rebuilds connectivity from the drawn geometry of the Candidate 1 schematic and compares it with netlist.mjs.
// generate-schematic.mjs tags wires (data-wire, data-net), junction dots (data-dot), terminals (data-term), switch
// levers (data-blade) and net labels (data-netlabel). This file reads only those tags, so it checks what is drawn,
// not the code that drew it.
//
// Rules: wire vertices that share a coordinate are joined; a wire end lying on another wire joins it only where a
// junction dot sits; a crossing without a dot is not a connection; a terminal joins the nearest wire vertex within
// 9 px; a lever joins the two terminals nearest its ends (within 12 px). Every ground symbol is a GND.SYM terminal and
// belongs to GND. The permanent wiring is checked without levers, and the shown state with them.
import { allTerminals, connectivity, netOf as modelNetOf, unconnected, wires as netlistWires } from './netlist.mjs';

const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const key = (x, y) => `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`;

function distanceToSegment(px, py, [x1, y1], [x2, y2]) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function makeUnionFind() {
    const parent = new Map();
    const find = (a) => {
        if (!parent.has(a)) parent.set(a, a);
        while (parent.get(a) !== a) {
            parent.set(a, parent.get(parent.get(a)));
            a = parent.get(a);
        }
        return a;
    };
    return { find, union: (a, b) => parent.set(find(a), find(b)) };
}

// A drawn terminal the netlist does not know is reported by the inventory check below; here it gets its own net so the
// remaining checks can still run.
const netOf = (name) => {
    if (name === 'GND.SYM') return 'GND';
    try {
        return modelNetOf(name);
    } catch {
        return `UNKNOWN:${name}`;
    }
};

export function verifyDrawing(svg, shownState) {
    const problems = [];
    const tags = [...svg.matchAll(/<(polyline|circle|line|text|rect)\b([^>]*?)\/?>/g)].map((m) => ({ tag: m[1], a: attrs(m[2]) }));

    const wires = tags
        .filter((e) => e.tag === 'polyline' && e.a['data-wire'])
        .map((e) => ({
            net: e.a['data-net'],
            points: e.a.points
                .trim()
                .split(/\s+/)
                .map((p) => p.split(',').map(Number)),
        }));
    const dots = tags.filter((e) => e.a['data-dot']).map((e) => [Number(e.a.cx), Number(e.a.cy)]);
    const terminals = tags.filter((e) => e.tag === 'circle' && e.a['data-term']).map((e, i) => ({ name: e.a['data-term'], id: `${e.a['data-term']}#${i}`, x: Number(e.a.cx), y: Number(e.a.cy) }));
    const blades = tags
        .filter((e) => e.tag === 'line' && e.a['data-blade'])
        .map((e) => [
            [Number(e.a.x1), Number(e.a.y1)],
            [Number(e.a.x2), Number(e.a.y2)],
        ]);
    const labels = tags.filter((e) => e.tag === 'rect' && e.a['data-netlabel']).map((e) => ({ net: e.a['data-netlabel'], x: Number(e.a['data-cx']), y: Number(e.a['data-cy']) }));

    // Type size: nothing under 14 px.
    for (const e of tags.filter((t) => t.tag === 'text')) if (!(Number(e.a['font-size']) >= 14)) problems.push(`text with font-size ${e.a['font-size'] ?? 'unset'} is under 14 px`);

    // Wire nets must be real nets.
    const realNets = new Set(Object.keys(netlistWires).filter((n) => !n.startsWith('NC:')));
    for (const w of wires) if (!realNets.has(w.net)) problems.push(`wire carries unknown net ${w.net}`);

    // Terminal inventory: every model terminal exactly once, plus any number of ground symbols.
    const drawn = terminals.map((t) => t.name).filter((n) => n !== 'GND.SYM');
    for (const n of allTerminals) if (!drawn.includes(n)) problems.push(`terminal ${n} is in the netlist but not drawn`);
    for (const n of new Set(drawn)) if (!allTerminals.includes(n)) problems.push(`terminal ${n} is drawn but not in the netlist`);
    for (const n of new Set(drawn.filter((d, i) => drawn.indexOf(d) !== i))) problems.push(`terminal ${n} is drawn more than once`);

    const segments = [];
    wires.forEach((w, wi) => {
        for (let i = 0; i < w.points.length - 1; i++) segments.push({ wi, net: w.net, a: w.points[i], b: w.points[i + 1] });
    });
    const vertices = wires.flatMap((w) => w.points);
    const nearestTerminal = ([x, y]) => {
        let best = null;
        for (const t of terminals) {
            const d = Math.hypot(t.x - x, t.y - y);
            if (d <= 12 && (!best || d < best.d)) best = { d, t };
        }
        return best?.t;
    };
    const build = (withBlades) => {
        const uf = makeUnionFind();
        wires.forEach((w, wi) => w.points.forEach(([x, y]) => uf.union(`W${wi}`, key(x, y))));
        for (const [x, y] of dots) {
            let onWire = 0;
            for (const seg of segments)
                if (distanceToSegment(x, y, seg.a, seg.b) <= 0.6) {
                    uf.union(`W${seg.wi}`, key(x, y));
                    onWire += 1;
                }
            if (withBlades && onWire < 2) problems.push(`junction dot at ${x},${y} sits on ${onWire} wire segment(s)`);
        }
        for (const t of terminals) {
            let best = null;
            for (const [vx, vy] of vertices) {
                const d = Math.hypot(vx - t.x, vy - t.y);
                if (d <= 9 && (!best || d < best.d)) best = { d, vx, vy };
            }
            if (best) uf.union(t.id, key(best.vx, best.vy));
        }
        // All ground symbols are the one chassis ground network.
        const gnds = terminals.filter((t) => t.name === 'GND.SYM');
        gnds.slice(1).forEach((g) => uf.union(gnds[0].id, g.id));
        if (withBlades)
            blades.forEach(([p, q], i) => {
                const a = nearestTerminal(p);
                const b = nearestTerminal(q);
                if (!a || !b) problems.push(`lever ${i} from ${p} to ${q} does not end on two terminals`);
                else uf.union(a.id, b.id);
            });
        return uf;
    };
    const stat = build(false);
    const shown = build(true);

    // A wire may only touch terminals on its own net; unconnected terminals touch no wire.
    wires.forEach((w, wi) => {
        for (const t of terminals) if (stat.find(t.id) === stat.find(`W${wi}`) && netOf(t.name) !== w.net) problems.push(`wire tagged ${w.net} touches ${t.name}, which is on ${netOf(t.name)}`);
    });
    for (const t of terminals.filter((t) => unconnected.includes(t.name))) if (wires.some((w, wi) => stat.find(`W${wi}`) === stat.find(t.id))) problems.push(`unconnected terminal ${t.name} touches a wire`);

    // A filled shape drawn after a wire must not cover it (net labels cover their own wire on purpose).
    const order = [...svg.matchAll(/<(polyline|rect)\b([^>]*?)\/?>/g)].map((m) => ({ tag: m[1], a: attrs(m[2]) }));
    const drawnWires = [];
    for (const e of order) {
        if (e.tag === 'polyline' && e.a['data-wire']) {
            drawnWires.push({
                net: e.a['data-net'],
                points: e.a.points
                    .trim()
                    .split(/\s+/)
                    .map((p) => p.split(',').map(Number)),
            });
            continue;
        }
        if (e.tag !== 'rect' || e.a['data-netlabel'] || !e.a.fill || e.a.fill === 'none' || e.a.x === undefined) continue;
        const [x0, y0] = [Number(e.a.x) + 1, Number(e.a.y) + 1];
        const [x1, y1] = [Number(e.a.x) + Number(e.a.width) - 1, Number(e.a.y) + Number(e.a.height) - 1];
        if (x1 - x0 > 2300) continue; // the page background
        for (const w of drawnWires)
            for (let i = 0; i < w.points.length - 1; i++) {
                const [[ax, ay], [bx, by]] = [w.points[i], w.points[i + 1]];
                const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
                for (let k = 0; k <= n; k++) {
                    const [px, py] = [ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n];
                    if (px > x0 && px < x1 && py > y0 && py < y1) {
                        problems.push(`a filled shape at ${e.a.x},${e.a.y} covers a ${w.net} wire drawn before it`);
                        k = n + 1;
                        i = w.points.length;
                    }
                }
            }
    }

    // Net labels must sit on a wire of their own net.
    for (const l of labels) if (!segments.some((s) => s.net === l.net && distanceToSegment(l.x, l.y, s.a, s.b) <= 1)) problems.push(`net label ${l.net} at ${l.x},${l.y} is not on a ${l.net} wire`);

    // Drawn connectivity versus the netlist for every pair of drawn terminals: permanent wiring, then the shown state.
    const want = connectivity(shownState);
    const wantShown = (name) => (name === 'GND.SYM' ? want.get('JACK.SLV') : want.get(name));
    for (let i = 0; i < terminals.length; i++) {
        for (let j = i + 1; j < terminals.length; j++) {
            const a = terminals[i];
            const b = terminals[j];
            const permanent = netOf(a.name) === netOf(b.name);
            if ((stat.find(a.id) === stat.find(b.id)) !== permanent) problems.push(`${a.name} and ${b.name} are drawn ${permanent ? 'apart' : 'wired together'} but the netlist says ${permanent ? `together (${netOf(a.name)})` : 'apart'}`);
            const shownTogether = wantShown(a.name) === wantShown(b.name);
            if ((shown.find(a.id) === shown.find(b.id)) !== shownTogether) problems.push(`in the shown state, ${a.name} and ${b.name} are drawn ${shownTogether ? 'apart' : 'connected'} but the netlist says ${shownTogether ? 'connected' : 'apart'}`);
        }
    }
    return problems;
}
