import { z } from 'zod';

export const voiceLabPath = '/guitars/tools/voice-lab';
export const slots = ['bridge', 'middle', 'neck'] as const;
export const positions = ['bridge', 'both', 'neck'] as const;
export const modes = ['direct', 'off', 'reactive'] as const;
export const pickupIds = ['gfs-bridge-pickup', 'gfs-lipstick-pickup', 'gfs-neck-pickup', 'arc-bridge-pickup', 'arc-middle-pickup', 'arc-neck-pickup', 'torch-bridge-pickup', 'torch-middle-pickup', 'velvet-bridge-pickup', 'velvet-middle-pickup', 'gfs-hot-nashville', 'gfs-alnico-v-hot', 'coupeville-reef-bridge', 'coupeville-reef-lipstick'] as const;
export const circuitIds = ['relay-lipstick', 'relay-arc', 'relay-torch', 'relay-velvet', 'relay-reef', 'relay-reef-plus', 'coupeville-reef'] as const;
export type CircuitId = (typeof circuitIds)[number];
const fiveWay = ['bridge', 'bridge-middle', 'middle', 'middle-neck', 'neck'] as const;
const lipstickBlade = ['neck', 'both', 'middle'] as const;
export const pickupRevision = 1;

type Pickup = {
    name: string;
    part: string;
    terminals: readonly ['hot', 'return'] | readonly ['hot', 'junction', 'return'];
    coils: 1 | 2;
    dcr: number;
    inductance: number;
    capacitance: number;
    provenance: string;
    confidence: 'illustrative';
};

function estimatedPickup(name: string, part: string, dcr: number, inductance: number, coils: Pickup['coils'], split = false): Pickup {
    return {
        name,
        part,
        dcr,
        inductance,
        coils,
        capacitance: 100e-12,
        terminals: split ? ['hot', 'junction', 'return'] : ['hot', 'return'],
        provenance: 'Nominal DCR from the Relay voicing description. Inductance and terminal capacitance are illustrative starting points.',
        confidence: 'illustrative',
    };
}

// Electrical values are total series DCR and inductance, plus terminal capacitance.
export const pickups: Record<(typeof pickupIds)[number], Pickup> = {
    'gfs-bridge-pickup': {
        name: 'GFS Vintage ’59',
        part: 'KPH65',
        terminals: ['hot', 'junction', 'return'],
        coils: 2,
        dcr: 8600,
        inductance: 4.8,
        capacitance: 100e-12,
        provenance: 'Nominal DCR from the Lipstick reference range. Inductance and capacitance are stand-ins documented in the Coupeville bass-cut experiment.',
        confidence: 'illustrative',
    },
    'gfs-lipstick-pickup': {
        name: 'GFS Pro-Tube Lipstick',
        part: 'KPS41',
        terminals: ['hot', 'return'],
        coils: 1,
        dcr: 6000,
        inductance: 2,
        capacitance: 100e-12,
        provenance: 'Nominal DCR from Relay Lipstick voicing and Relay Reef records. Inductance and capacitance are illustrative assumptions.',
        confidence: 'illustrative',
    },
    'gfs-neck-pickup': {
        name: 'GFS Professional Alnico II',
        part: 'KPH115',
        terminals: ['hot', 'junction', 'return'],
        coils: 2,
        dcr: 7500,
        inductance: 4,
        capacitance: 100e-12,
        provenance: 'Part identity from the Lipstick reference and component catalog. DCR, inductance and capacitance are illustrative vintage-output stand-ins.',
        confidence: 'illustrative',
    },
    'arc-bridge-pickup': estimatedPickup('GFS Retrotron Liverpool', 'Bridge', 9500, 3.8, 2),
    'arc-middle-pickup': estimatedPickup('GFS Dream 180', 'Middle', 9000, 4.5, 2, true),
    'arc-neck-pickup': estimatedPickup('GFS Vintage ’59', 'Neck wind', 8000, 4, 2, true),
    'torch-bridge-pickup': estimatedPickup('GFS VEH', 'Bridge', 11200, 5.5, 2),
    'torch-middle-pickup': estimatedPickup('GFS Mean 90', 'Middle', 8700, 5, 1),
    'velvet-bridge-pickup': estimatedPickup('GFS Professional Alnico II', 'Bridge wind', 8600, 4.5, 2, true),
    'velvet-middle-pickup': estimatedPickup('GFS Retrotron Nashville', 'Vintage Nashville', 8000, 3.3, 2),
    'gfs-hot-nashville': estimatedPickup('GFS Retrotron Hot Nashville', 'Hot Nashville', 10000, 4.2, 2),
    'gfs-alnico-v-hot': estimatedPickup('GFS Professional Alnico V HOT', 'Bridge wind', 9400, 4.8, 2),
    'coupeville-reef-bridge': {
        ...estimatedPickup('Prototype GFS humbucker', 'Exact model unknown', 7600, 4.29, 2),
        provenance: 'Prototype reference gives 7.6 kΩ DCR and 4.29 H at 1 kHz. Capacitance and the loss model remain estimates.',
    },
    'coupeville-reef-lipstick': {
        ...estimatedPickup('Prototype lipstick', 'Exact model unknown', 6000, 2, 1),
        provenance: 'Prototype reference reports approximately 6 kΩ DCR. Inductance and capacitance are illustrative.',
    },
};

export const componentOptions = {
    volumeResistance: [250000, 500000, 1000000],
    toneResistance: [250000, 500000, 1000000],
    toneCapacitance: [10e-9, 15e-9, 22e-9, 33e-9, 47e-9],
    splitResistance: [1500, 1800, 2200, 2700, 3300],
    bleedCapacitance: [470e-12, 680e-12, 1e-9, 1.5e-9, 2.2e-9],
    bleedResistance: [56000, 68000, 82000, 120000, 150000, 180000, 270000, 330000, 390000],
} as const;

export const lipstick = {
    id: 'relay-lipstick',
    revision: '1.0',
    name: 'Relay Lipstick',
    referenceStatus: 'Transcribed from the approved Rev 1.0 wiring diagram',
    wiringPath: '/guitars/relay/wiring?voicing=lipstick',
    voicePath: '/guitars/relay/voicings/lipstick',
    partsPath: '/guitars/relay/parts?voicing=lipstick',
    retrofitPath: '/guitars/relay/customize/treble-bleed/build/is-it-a-fit',
    contacts: {
        selector: { bridge: ['bridge'], both: ['bridge', 'neck'], neck: ['neck'] },
        pushPush: { down: { middle: false, bridgeSplit: false }, up: { middle: true, bridgeSplit: true } },
    },
    enhanced: {
        revision: '1.0',
        status: 'Owner-reported validation on the 500 kΩ Lipstick retrofit',
        wiringPath: '/guitars/relay/customize/treble-bleed/build/reference-and-troubleshooting',
        explanationPath: '/guitars/relay/customize/treble-bleed/understand/the-reactive-bleed',
    },
    factory: {
        scheme: 'standard',
        pickups: { bridge: 'gfs-bridge-pickup', middle: 'gfs-lipstick-pickup', neck: 'gfs-neck-pickup' },
        volumeResistance: 500000,
        toneResistance: 500000,
        volumeTaper: 'audio',
        toneTaper: 'audio',
        toneCapacitance: 22e-9,
        splitResistance: 2200,
        bleedResistance: 150000,
        bleedCapacitance: 1e-9,
    },
} as const;
type FactoryHardware = Omit<typeof lipstick.factory, 'pickups' | 'volumeResistance' | 'toneResistance' | 'volumeTaper' | 'splitResistance'> & {
    pickups: Record<Slot, (typeof pickupIds)[number]>;
    volumeResistance: (typeof componentOptions.volumeResistance)[number];
    toneResistance: (typeof componentOptions.toneResistance)[number];
    volumeTaper: 'audio' | 'linear';
    splitResistance: (typeof componentOptions.splitResistance)[number];
};

type Circuit = {
    name: string;
    revision: '1.0';
    wiringPath?: string;
    voicePath: string;
    partsPath?: string;
    status: string;
    referenceLabel?: 'Reference' | 'Prototype';
    positions: readonly SelectorPosition[];
    splitSlots: readonly Slot[];
    bleed: 'series' | 'parallel' | 'none';
    volumeLayout: 'master' | 'branches';
    toneLayout: 'master' | 'branches' | 'none';
    switchLabel?: string;
    factory: FactoryHardware;
};
export type SelectorPosition = (typeof positions)[number] | (typeof fiveWay)[number];
const selectedByPosition = {
    bridge: ['bridge'],
    both: ['bridge', 'neck'],
    neck: ['neck'],
    'bridge-middle': ['bridge', 'middle'],
    middle: ['middle'],
    'middle-neck': ['middle', 'neck'],
} as const;
export { selectedByPosition };

function relayReference(slug: string, name: string, status = 'Documented wiring reference') {
    return {
        name,
        revision: '1.0' as const,
        status,
        wiringPath: `/guitars/relay/wiring?voicing=${slug}`,
        partsPath: `/guitars/relay/parts?voicing=${slug}`,
        voicePath: `/guitars/relay/voicings/${slug}`,
    };
}
const fiveWayLayout = { positions: fiveWay, volumeLayout: 'master', toneLayout: 'master' } as const;
const reefPickupSet = { bridge: 'gfs-bridge-pickup', middle: 'gfs-lipstick-pickup', neck: 'gfs-lipstick-pickup' } as const;
const reefLayout = { positions: lipstickBlade, volumeLayout: 'branches', splitSlots: [], bleed: 'none' } as const;
const reefFactory = { ...lipstick.factory, pickups: reefPickupSet, volumeResistance: 1000000, volumeTaper: 'linear' } as const;

export const circuitRegistry: Record<CircuitId, Circuit> = {
    'relay-lipstick': { ...lipstick, status: 'Approved wiring reference', positions, splitSlots: ['bridge'], bleed: 'series', volumeLayout: 'master', toneLayout: 'master' },
    'relay-arc': {
        ...relayReference('arc', 'Relay Arc', 'Approved wiring reference'),
        ...fiveWayLayout,
        splitSlots: ['middle', 'neck'],
        bleed: 'parallel',
        switchLabel: 'Arc Mode',
        factory: { ...lipstick.factory, pickups: { bridge: 'arc-bridge-pickup', middle: 'arc-middle-pickup', neck: 'arc-neck-pickup' }, splitResistance: 3300 },
    },
    'relay-torch': {
        ...relayReference('torch', 'Relay Torch'),
        ...fiveWayLayout,
        splitSlots: [],
        bleed: 'none',
        switchLabel: 'Edge Contour',
        factory: { ...lipstick.factory, pickups: { bridge: 'torch-bridge-pickup', middle: 'torch-middle-pickup', neck: 'gfs-neck-pickup' } },
    },
    'relay-velvet': {
        ...relayReference('velvet', 'Relay Velvet'),
        ...fiveWayLayout,
        splitSlots: [],
        bleed: 'none',
        factory: { ...lipstick.factory, pickups: { bridge: 'velvet-bridge-pickup', middle: 'velvet-middle-pickup', neck: 'gfs-neck-pickup' } },
    },
    'relay-reef': {
        ...relayReference('reef', 'Relay Reef', 'Lab design · pending build validation'),
        referenceLabel: 'Reference',
        ...reefLayout,
        toneLayout: 'none',
        factory: reefFactory,
    },
    'relay-reef-plus': {
        ...relayReference('reef-plus', 'Relay Reef Plus', 'Lab design · pending build validation'),
        referenceLabel: 'Reference',
        ...reefLayout,
        toneLayout: 'branches',
        factory: { ...lipstick.factory, pickups: reefPickupSet },
    },
    'coupeville-reef': {
        name: 'Coupeville Reef',
        revision: '1.0',
        status: 'Rewired prototype · pickup models unknown',
        referenceLabel: 'Prototype',
        voicePath: '/guitars/coupeville/reef',
        ...reefLayout,
        toneLayout: 'master',
        factory: { ...reefFactory, toneResistance: 1000000, pickups: { bridge: 'coupeville-reef-bridge', middle: 'coupeville-reef-lipstick', neck: 'coupeville-reef-lipstick' } },
    },
};

export function pickupFitsCircuit(model: CircuitId, slot: Slot, id: (typeof pickupIds)[number]) {
    const circuit = circuitRegistry[model];
    if (id.startsWith('coupeville-reef-') && circuit.factory.pickups[slot] !== id) return false;
    return !circuit.splitSlots.includes(slot) || pickups[id].terminals.some((terminal) => terminal === 'junction');
}

export const scaledBleed = { 250000: 68000, 500000: 150000, 1000000: 330000 } as const;

const choice = <T extends number>(values: readonly T[]) => z.custom<T>((input) => typeof input === 'number' && values.some((value) => value === input), 'Choose a supported component value.');
const pickup = z.enum(pickupIds).nullable();
const knob = z
    .number()
    .min(0)
    .max(10)
    .refine((value) => Number(value.toFixed(2)) === value, 'Use a knob position with at most two decimal places.');
const hardware = z
    .object({
        scheme: z.enum(['standard', 'enhanced']),
        pickups: z.object({ bridge: pickup, middle: pickup, neck: pickup }).strict(),
        volumeResistance: choice(componentOptions.volumeResistance),
        toneResistance: choice(componentOptions.toneResistance),
        volumeTaper: z.enum(['audio', 'linear']),
        toneTaper: z.enum(['audio', 'linear']),
        toneCapacitance: choice(componentOptions.toneCapacitance),
        splitResistance: choice(componentOptions.splitResistance),
        bleedResistance: choice(componentOptions.bleedResistance),
        bleedCapacitance: choice(componentOptions.bleedCapacitance),
    })
    .strict();

export const requestSchema = z
    .object({
        version: z.literal(1),
        model: z.enum(circuitIds),
        revision: z.literal(lipstick.revision),
        pickupRevision: z.literal(pickupRevision),
        analysis: z.literal('ac'),
        hardware,
        player: z
            .object({
                selector: z.enum(['bridge', 'both', 'neck', 'bridge-middle', 'middle', 'middle-neck']),
                middleAdd: z.boolean(),
                modeOn: z.boolean().optional(),
                auxVolume: knob.optional(),
                auxTone: knob.optional(),
                volume: knob,
                tone: knob,
                bleedMode: z.enum(modes).nullable(),
            })
            .strict(),
        load: z
            .object({
                cableCapacitance: z.number().min(0).max(2000e-12),
                ampResistance: z.number().min(100000).max(2000000),
                excitation: z.enum(['coherent', ...slots]),
            })
            .strict(),
    })
    .strict()
    .superRefine(({ model, hardware, player }, context) => {
        const issue = (path: string[], message: string) => context.addIssue({ code: 'custom', path, message });
        const circuit = circuitRegistry[model];
        if (!slots.some((slot) => hardware.pickups[slot])) issue(['hardware', 'pickups'], 'Keep at least one pickup installed.');
        for (const slot of slots) {
            const id = hardware.pickups[slot];
            if (id && !pickupFitsCircuit(model, slot, id)) issue(['hardware', 'pickups', slot], 'This pickup does not match the circuit’s terminal or prototype requirements.');
        }
        if (!circuit.positions.includes(player.selector)) issue(['player', 'selector'], 'Choose a selector position for this circuit.');
        if (model !== 'relay-lipstick' && player.middleAdd) issue(['player', 'middleAdd'], 'Middle add is available on Relay Lipstick.');
        if (Boolean(circuit.switchLabel) !== (player.modeOn !== undefined)) issue(['player', 'modeOn'], 'Provide a switch state only on circuits with a mode switch.');
        if ((circuit.volumeLayout === 'branches') !== (player.auxVolume !== undefined)) issue(['player', 'auxVolume'], 'Provide a second volume only on circuits with branch volumes.');
        if ((circuit.toneLayout === 'branches') !== (player.auxTone !== undefined)) issue(['player', 'auxTone'], 'Provide a second tone only on circuits with branch tones.');
        if (hardware.scheme === 'enhanced' && model !== 'relay-lipstick') issue(['hardware', 'scheme'], 'Enhanced wiring is available on Relay Lipstick.');
        if ((hardware.scheme === 'enhanced') !== (player.bleedMode !== null)) issue(['player', 'bleedMode'], 'Choose a bleed mode only for Enhanced wiring.');
    });

export type LabRequest = z.infer<typeof requestSchema>;
export type Hardware = LabRequest['hardware'];
export type Player = LabRequest['player'];
export type Load = LabRequest['load'];
export type Slot = (typeof slots)[number];

export const factoryRequest: LabRequest = {
    version: 1,
    model: lipstick.id,
    revision: lipstick.revision,
    pickupRevision,
    analysis: 'ac',
    hardware: lipstick.factory,
    player: { selector: 'both', middleAdd: false, volume: 10, tone: 10, bleedMode: null },
    load: { cableCapacitance: 470e-12, ampResistance: 1000000, excitation: 'coherent' },
};

export function stockRequest(model: CircuitId): LabRequest {
    const circuit = circuitRegistry[model];
    return {
        ...factoryRequest,
        model,
        revision: circuit.revision,
        hardware: circuit.factory,
        player: {
            ...factoryRequest.player,
            selector: circuit.positions[Math.floor(circuit.positions.length / 2)],
            ...(circuit.switchLabel ? { modeOn: false } : {}),
            ...(circuit.volumeLayout === 'branches' ? { auxVolume: 10 } : {}),
            ...(circuit.toneLayout === 'branches' ? { auxTone: 10 } : {}),
        },
    };
}

export type ComplexResponse = { real: number; imaginary: number; db: number | null; phase: number | null };
export type Sample = { hz: number; reference: ComplexResponse; modified: ComplexResponse };
export type LabResult = {
    engine: string;
    samples: Sample[];
    reference: { active: Slot[]; bridgeSplit: boolean; splitSlots?: Slot[]; silence: string | null; peakHz: number | null };
    modified: LabResult['reference'];
};
