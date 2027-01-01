import { buildControlIllustration } from '@/lib/instruments/control-illustration';
import type { ControlIllustrationConfig } from '@/lib/instruments/control-illustration-templates';

interface LayoutPreview {
    id: string;
    name: string;
    reference: string;
    config: ControlIllustrationConfig;
    pickups: string;
    controls: string;
}

export const layoutPreviews: LayoutPreview[] = [
    {
        id: 'relay-lipstick',
        name: 'Relay Lipstick',
        reference: 'The Relay Flex cap sets the outline and staggered control positions. The selector mount and knob assignments are provisional.',
        config: { body: 'relay', template: 'relay-staggered' },
        pickups: `<Pickup position="neck" type="humbucker" />
            <Pickup position="middle" type="lipstick" />
            <Pickup position="bridge" type="humbucker" />`,
        controls: `<Selector label="Three-way selector" slot="selector" />
            <Pot label="Master volume" slot="upper-knob" />
            <Pot label="Master tone" slot="lower-knob" />`,
    },
    {
        id: 'coupeville-a',
        name: 'Coupeville A',
        reference: 'Template preview from IMG_3239. Upper-left toggle, two lower-right knobs, and a numbered dial.',
        config: { body: 'coupeville', template: 'coupeville-upper-toggle' },
        pickups: `<Pickup position="neck" type="humbucker" artwork="covered-humbucker" />
            <Pickup position="middle" type="single-coil" artwork="covered-single-coil" />
            <Pickup position="bridge" type="humbucker" artwork="covered-humbucker" />`,
        controls: `<Selector label="Upper-left toggle" slot="upper-toggle" />
            <Pot label="Upper knob" slot="upper-knob" />
            <Pot label="Middle knob" slot="middle-knob" />
            <PositionControl label="Lower numbered dial" slot="lower-control" />`,
    },
    {
        id: 'coupeville-b',
        name: 'Coupeville B',
        reference: 'Template preview from IMG_3237. Pickup selector blade between the volume and tone controls.',
        config: { body: 'coupeville', template: 'coupeville-lower-blade' },
        pickups: `<Pickup position="neck" type="humbucker" artwork="covered-humbucker" />
            <Pickup position="middle" type="filtertron" />
            <Pickup position="bridge" type="humbucker" artwork="covered-humbucker" />`,
        controls: `<Pot label="Volume" slot="upper-knob" />
            <Selector label="Pickup selector" slot="blade" y={357} />
            <Pot label="Tone" slot="lower-knob" y={388} />`,
    },
    {
        id: 'coupeville-c',
        name: 'Coupeville C',
        reference: 'Template preview from IMG_3236. Upper-left toggle and three lower-right knobs.',
        config: { body: 'coupeville', template: 'coupeville-upper-toggle' },
        pickups: `<Pickup position="neck" type="lipstick" />
            <Pickup position="middle" type="lipstick" />
            <Pickup position="bridge" type="humbucker" />`,
        controls: `<Selector label="Upper-left toggle" slot="upper-toggle" />
            <Pot label="Upper knob" slot="upper-knob" />
            <Pot label="Middle knob" slot="middle-knob" />
            <Pot label="Lower knob" slot="lower-control" />`,
    },
];

export function buildLayoutPreview(preview: LayoutPreview) {
    return buildControlIllustration(
        preview.name,
        preview.config,
        `<InstrumentSpec>
    <PickupConfiguration>
            ${preview.pickups}
    </PickupConfiguration>
    <ControlLayout>
            ${preview.controls}
    </ControlLayout>
</InstrumentSpec>`
    );
}
