import { z } from 'zod';

export const voiceLabPath = '/guitars/tools/voice-lab';
export const slots = ['bridge', 'middle', 'neck'] as const;
export const positions = ['bridge', 'both', 'neck'] as const;
export const modes = ['direct', 'off', 'reactive'] as const;
export const pickupIds = ['gfs-bridge-pickup', 'gfs-lipstick-pickup', 'gfs-neck-pickup'] as const;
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
export const circuitRegistry = { [lipstick.id]: lipstick };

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
        model: z.literal(lipstick.id),
        revision: z.literal(lipstick.revision),
        pickupRevision: z.literal(pickupRevision),
        analysis: z.literal('ac'),
        hardware,
        player: z
            .object({
                selector: z.enum(positions),
                middleAdd: z.boolean(),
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
    .superRefine(({ hardware, player }, context) => {
        const issue = (path: string[], message: string) => context.addIssue({ code: 'custom', path, message });
        const { bridge, middle, neck } = hardware.pickups;
        if (!(bridge || middle || neck)) issue(['hardware', 'pickups'], 'Keep at least one pickup installed.');
        if (bridge && !pickups[bridge].terminals.some((terminal) => terminal === 'junction')) {
            issue(['hardware', 'pickups', 'bridge'], 'The bridge requires an accessible series junction for the linked partial split.');
        }
        if ((hardware.scheme === 'enhanced') !== (player.bleedMode !== null)) {
            issue(['player', 'bleedMode'], 'Choose a bleed mode only for Enhanced wiring.');
        }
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

export type ComplexResponse = { real: number; imaginary: number; db: number | null; phase: number | null };
export type Sample = { hz: number; reference: ComplexResponse; modified: ComplexResponse };
export type LabResult = {
    engine: string;
    samples: Sample[];
    reference: { active: Slot[]; bridgeSplit: boolean; silence: string | null; peakHz: number | null };
    modified: LabResult['reference'];
};
