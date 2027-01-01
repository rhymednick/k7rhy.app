import type { ControlIllustration, ControlIllustrationConfig } from '@/lib/instruments/control-illustration-templates';

export interface InstrumentSerial {
    serial: string;
    modelCode: string;
    modelDescription: string;
    year: number;
    index: number;
}

export interface InstrumentImage {
    src: string;
    alt: string;
}

export interface InstrumentRelatedLink {
    label: string;
    href: string;
}

export interface InstrumentFrontmatter {
    kind?: 'guitar' | 'amplifier';
    publish: boolean;
    name: string;
    started?: string;
    completed?: string;
    dateLabel?: string;
    origin: string;
    theme: string;
    illustration?: ControlIllustrationConfig;
    images: InstrumentImage[];
    related?: InstrumentRelatedLink;
    content: string;
}

export interface InstrumentRecord extends InstrumentFrontmatter, InstrumentSerial {
    controlIllustration?: ControlIllustration;
}
