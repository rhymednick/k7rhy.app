export const drawingSize = { width: 360, height: 440 };

export type DrawingPoint = {
    x: number;
    y: number;
};

export type DrawingPlacement = DrawingPoint & {
    rotation: number;
};

export const pickupPositions = ['neck', 'middle', 'bridge'] as const;
export type PickupPosition = (typeof pickupPositions)[number];

export const pickupArtwork = ['single-coil', 'covered-single-coil', 'humbucker', 'covered-humbucker', 'lipstick', 'filtertron', 'mini-humbucker', 'gold-foil'] as const;
export type PickupArtwork = (typeof pickupArtwork)[number];

export const controlHardware = ['knob', 'blade', 'toggle', 'mini-toggle', 'rotary'] as const;
export type ControlHardware = (typeof controlHardware)[number];

interface GuitarBody {
    label: string;
    outline: string;
    trim: string[];
    neckEnd: number;
    bridgeY: number;
    pickups: Record<PickupPosition, DrawingPlacement>;
}

export const guitarBodies = {
    's-type': {
        label: 'S-Type',
        outline: 'M142 118 C110 139 72 116 69 67 C67 35 52 42 40 57 C19 82 21 120 38 162 C55 208 64 236 52 271 C40 306 14 337 22 372 C33 414 85 429 157 429 C227 429 277 420 290 381 C305 336 274 296 266 265 C255 224 274 204 288 174 C306 135 303 111 286 113 C276 114 277 138 259 152 C239 169 213 166 192 154 L180 135 Z',
        trim: ['M142 150 C124 143 115 132 121 158 C130 194 122 218 110 241 C98 266 88 292 94 318 C98 335 111 338 130 337 L190 336 C227 335 244 344 263 363 C278 379 286 364 280 343 C274 311 258 279 254 255 C249 222 265 196 279 171 C292 146 291 120 285 125 C278 146 267 161 245 168 C221 177 205 167 190 160 Z', 'M222 358 C207 354 204 365 217 380 C227 392 241 400 251 397 C263 394 247 375 235 365 Z'],
        neckEnd: 177,
        bridgeY: 329,
        pickups: { neck: { x: 162, y: 192, rotation: 0 }, middle: { x: 162, y: 242, rotation: 0 }, bridge: { x: 162, y: 288, rotation: 10 } },
    },
    relay: {
        label: 'Relay',
        outline: 'M141 126 C114 137 78 117 71 83 C68 65 60 58 51 68 C17 106 41 152 55 180 C79 230 60 249 41 281 C16 322 10 355 28 390 C46 423 95 431 162 431 C231 431 283 424 299 389 C317 351 301 317 282 281 C265 250 248 228 269 184 C286 151 300 123 281 92 C274 80 264 83 260 99 C249 134 214 143 190 128 Z',
        trim: [],
        neckEnd: 149,
        bridgeY: 316,
        pickups: { neck: { x: 162, y: 172, rotation: 0 }, middle: { x: 162, y: 224, rotation: 0 }, bridge: { x: 162, y: 273, rotation: 0 } },
    },
    'prs-custom-24': {
        label: 'PRS Custom 24',
        outline: 'M140 137 C120 145 87 125 77 110 C64 92 73 63 58 58 C40 51 30 79 33 107 C36 137 58 157 58 192 C59 227 40 258 24 294 C8 327 7 368 23 395 C42 428 94 434 159 426 C224 419 277 392 285 352 C293 312 268 279 251 249 C229 214 220 184 231 157 C242 132 254 112 246 95 C239 82 228 87 218 106 C209 125 196 137 184 135 Z',
        trim: [],
        neckEnd: 154,
        bridgeY: 292,
        pickups: { neck: { x: 162, y: 172, rotation: 0 }, middle: { x: 162, y: 207, rotation: 0 }, bridge: { x: 162, y: 245, rotation: 0 } },
    },
    coupeville: {
        label: 'Coupeville',
        outline: 'M141 97 C114 102 68 54 39 66 C12 77 22 119 33 157 L62 241 C77 284 33 310 22 349 C5 408 52 428 141 428 L238 429 C285 429 310 416 300 374 L270 278 C256 236 267 211 286 177 C309 135 265 135 230 126 C208 121 195 114 185 105 Z',
        trim: ['M141 108 C117 110 70 85 50 99 C38 108 49 145 61 180 L98 294 C103 308 114 310 132 310 L197 310 C218 310 221 327 223 347 L226 398 C227 414 249 416 272 409 C285 403 278 374 272 353 L254 280 C245 241 256 209 272 178 C290 148 250 145 228 138 C210 133 198 125 188 118 Z'],
        neckEnd: 153,
        bridgeY: 328,
        pickups: { neck: { x: 162, y: 177, rotation: 0 }, middle: { x: 162, y: 229, rotation: 0 }, bridge: { x: 162, y: 281, rotation: 0 } },
    },
} satisfies Record<string, GuitarBody>;

export type GuitarBodyName = keyof typeof guitarBodies;

interface ControlSlot {
    id: string;
    placement: DrawingPlacement;
    marker: DrawingPoint;
    hardware: ControlHardware;
}

interface ControlTemplate {
    body: GuitarBodyName;
    slots: ControlSlot[];
}

function slot(id: string, hardware: ControlHardware, x: number, y: number, markerX: number, markerY: number, rotation = 0): ControlSlot {
    return { id, hardware, placement: { x, y, rotation }, marker: { x: markerX, y: markerY } };
}

export const controlTemplates = {
    's-type-two-knobs-mini-toggle': {
        body: 's-type',
        slots: [slot('blade', 'blade', 232, 276, 328, 228, -39), slot('inner-knob', 'knob', 209, 298, 328, 287), slot('outer-knob', 'knob', 243, 322, 328, 346), slot('mini-toggle', 'mini-toggle', 269, 347, 328, 405)],
    },
    'relay-staggered': {
        body: 'relay',
        slots: [slot('selector', 'toggle', 260, 350, 328, 346), slot('upper-knob', 'knob', 235, 304, 328, 287), slot('lower-knob', 'knob', 229, 385, 328, 405)],
    },
    'coupeville-upper-toggle': {
        body: 'coupeville',
        slots: [slot('upper-toggle', 'toggle', 69, 125, 31, 125), slot('upper-knob', 'knob', 232, 309, 328, 287), slot('middle-knob', 'knob', 249, 352, 328, 346), slot('lower-control', 'knob', 249, 395, 328, 405)],
    },
    'prs-custom-24-lower-blade': {
        body: 'prs-custom-24',
        slots: [slot('blade', 'blade', 242, 313, 328, 304, -26), slot('upper-knob', 'knob', 226, 254, 328, 245), slot('lower-knob', 'knob', 207, 346, 328, 363)],
    },
    'coupeville-lower-blade': {
        body: 'coupeville',
        slots: [slot('upper-knob', 'knob', 240, 326, 328, 287), slot('blade', 'blade', 256, 351, 328, 346, -22), slot('lower-knob', 'knob', 251, 383, 328, 405)],
    },
} satisfies Record<string, ControlTemplate>;

export interface ControlIllustrationConfig {
    body: string;
    template: string;
}

export type IllustratedControl = {
    slot: string;
    number: number;
    label: string;
    hardware: ControlHardware;
    placement: DrawingPlacement;
    marker: DrawingPoint;
};

export type ControlIllustration = {
    body: GuitarBodyName;
    pickups: { position: PickupPosition; artwork: PickupArtwork; placement: DrawingPlacement }[];
    controls: IllustratedControl[];
};
