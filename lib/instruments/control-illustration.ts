import type { RootContent } from 'mdast';
import type { MdxJsxFlowElement } from 'mdast-util-mdx-jsx';
import { remark } from 'remark';
import remarkMdx from 'remark-mdx';
import { controlHardware, controlTemplates, drawingSize, guitarBodies, pickupArtwork, pickupPositions, type ControlHardware, type ControlIllustration, type ControlIllustrationConfig, type GuitarBodyName, type IllustratedControl } from './control-illustration-templates';

const controlTypes: Record<string, readonly ControlHardware[]> = {
    Selector: ['blade', 'toggle', 'mini-toggle', 'rotary'],
    Pot: ['knob'],
    Toggle: ['toggle', 'mini-toggle'],
    PositionControl: ['rotary'],
    HarmonicShaper: ['rotary'],
};

function elements(children: RootContent[]) {
    return children.filter((child): child is MdxJsxFlowElement => child.type === 'mdxJsxFlowElement');
}

function literalChildren(node: MdxJsxFlowElement, fail: (message: string) => never) {
    const children = node.children.filter((child) => child.type !== 'mdxFlowExpression' || child.data?.estree?.body.length !== 0);
    const literal = elements(children);
    if (literal.length !== children.length) fail(`${node.name} requires literal MDX component children`);
    return literal;
}

function attribute(node: MdxJsxFlowElement, name: string) {
    return node.attributes.find((attribute) => attribute.type === 'mdxJsxAttribute' && attribute.name === name)?.value;
}

function textAttribute(node: MdxJsxFlowElement, name: string, fail: (message: string) => never) {
    const value = attribute(node, name);
    if (value === undefined) return undefined;
    if (typeof value !== 'string' || !value.trim()) fail(`${node.name} needs a literal ${name}`);
    return value;
}

function numberAttribute(node: MdxJsxFlowElement, name: string, fallback: number, min: number, max: number, fail: (message: string) => never) {
    const value = attribute(node, name);
    if (value === undefined) return fallback;
    const raw = typeof value === 'object' ? value?.value.trim() : value;
    const number = raw && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) ? Number(raw) : NaN;
    if (!Number.isFinite(number) || number < min || number > max) fail(`${node.name} ${name} must be a finite number from ${min} to ${max}`);
    return number;
}

export function buildControlIllustration(serial: string, config: ControlIllustrationConfig, content: string): ControlIllustration {
    const fail = (message: string): never => {
        throw new Error(`${serial} control illustration: ${message}`);
    };

    if (!Object.hasOwn(guitarBodies, config.body)) fail(`unknown body "${config.body}"`);
    if (!Object.hasOwn(controlTemplates, config.template)) fail(`unknown template "${config.template}"`);
    const bodyName = config.body as GuitarBodyName;
    const body = guitarBodies[bodyName];
    const template = controlTemplates[config.template as keyof typeof controlTemplates];
    if (template.body !== bodyName) fail(`template "${config.template}" is incompatible with "${bodyName}"`);

    let document;
    try {
        document = remark().use(remarkMdx).parse(content);
    } catch (error) {
        return fail(error instanceof Error ? error.message : 'invalid MDX');
    }
    const specs = elements(document.children).filter((element) => element.name === 'InstrumentSpec');
    const spec = specs[0];
    if (specs.length !== 1 || !spec) return fail('requires exactly one InstrumentSpec');
    const sections = literalChildren(spec, fail);
    const configurations = sections.filter((element) => element.name === 'PickupConfiguration');
    const layouts = sections.filter((element) => element.name === 'ControlLayout');
    if (sections.length !== 2 || configurations.length !== 1 || layouts.length !== 1) return fail('requires exactly one PickupConfiguration and ControlLayout');

    const coordinate = (node: MdxJsxFlowElement, key: string, fallback: number, max: number) => numberAttribute(node, key, fallback, 0, max, fail);
    const place = (node: MdxJsxFlowElement, base: { x: number; y: number; rotation: number }) => ({
        x: coordinate(node, 'x', base.x, drawingSize.width),
        y: coordinate(node, 'y', base.y, drawingSize.height),
        rotation: numberAttribute(node, 'rotation', base.rotation, -180, 180, fail),
    });

    const occupiedPickups = new Set<string>();
    const pickups = literalChildren(configurations[0], fail).map((node) => {
        if (node.name !== 'Pickup') return fail(`unsupported pickup element "${node.name}"`);
        if (node.attributes.some(({ type }) => type === 'mdxJsxExpressionAttribute')) return fail('pickup attributes must be declared explicitly');
        const configuredPosition = textAttribute(node, 'position', fail);
        const position = pickupPositions.find((position) => position === configuredPosition);
        if (!position || occupiedPickups.has(position)) return fail(`unsupported or duplicate pickup position "${configuredPosition}"`);
        const drawing = textAttribute(node, 'artwork', fail) ?? textAttribute(node, 'type', fail);
        const artwork = pickupArtwork.find((artwork) => artwork === drawing);
        if (!artwork) return fail(`unsupported pickup artwork "${drawing}" at ${position}`);
        occupiedPickups.add(position);
        return { position, artwork, placement: place(node, body.pickups[position]) };
    });

    const occupiedSlots = new Map<string, Omit<IllustratedControl, 'number'>>();
    for (const node of literalChildren(layouts[0], fail)) {
        if (node.attributes.some(({ type }) => type === 'mdxJsxExpressionAttribute')) return fail('control attributes must be declared explicitly');
        const supportedHardware = controlTypes[node.name ?? ''];
        if (!Object.hasOwn(controlTypes, node.name ?? '') || !supportedHardware) return fail(`unsupported control "${node.name}"`);
        const label = node.name === 'HarmonicShaper' ? 'Harmonic Shaper' : textAttribute(node, 'label', fail);
        if (!label) return fail(`${node.name} needs a label`);
        const id = textAttribute(node, 'slot', fail);
        const slot = template.slots.find((slot) => slot.id === id);
        if (!slot) return fail(`${label} has no valid slot${id ? ` ("${id}")` : ''}`);
        if (occupiedSlots.has(slot.id)) return fail(`duplicate slot "${slot.id}"`);
        const defaultHardware = supportedHardware.length === 1 ? supportedHardware[0] : slot.hardware;
        const drawing = textAttribute(node, 'hardware', fail) ?? defaultHardware;
        const hardware = controlHardware.find((hardware) => hardware === drawing);
        if (!hardware || !supportedHardware.includes(hardware)) return fail(`unsupported hardware "${drawing}" for ${label}`);
        occupiedSlots.set(slot.id, {
            slot: slot.id,
            label,
            hardware,
            placement: place(node, slot.placement),
            marker: { x: coordinate(node, 'markerX', slot.marker.x, drawingSize.width), y: coordinate(node, 'markerY', slot.marker.y, drawingSize.height) },
        });
    }

    if (pickups.length === 0 || occupiedSlots.size === 0) fail('requires at least one pickup and one control');
    const controls = template.slots.flatMap((slot) => occupiedSlots.get(slot.id) ?? []).map((control, index) => ({ ...control, number: index + 1 }));
    return { body: bodyName, pickups, controls };
}
