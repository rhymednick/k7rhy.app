import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildControlIllustration } from '@/lib/instruments/control-illustration';
import { GuitarControlDrawing } from './guitar-control-drawing';
import { IllustratedControlGuide } from './illustrated-control-guide';

const sample = `<InstrumentSpec>
    <PickupConfiguration>
        <Pickup position="neck" type="humbucker" artwork="covered-humbucker" />
        <Pickup position="middle" type="lipstick" />
    </PickupConfiguration>
    <ControlLayout>
        <Selector label="Pickup selector" slot="selector" />
        <Pot label="Master volume" slot="upper-knob" mechanism="push-pull" />
    </ControlLayout>
</InstrumentSpec>`;
const illustration = buildControlIllustration('Relay preview', { body: 'relay', template: 'relay-staggered' }, sample);

describe('illustrated control guide', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('distinguishes the Filter’Tron-style housing from a full-size humbucker', () => {
        const fixture = sample.replace('type="lipstick"', 'type="filtertron"');
        const { container } = render(<GuitarControlDrawing illustration={buildControlIllustration('Preview', { body: 'relay', template: 'relay-staggered' }, fixture)} />);
        const neck = container.querySelector('[data-pickup="neck"] rect');
        const middle = container.querySelector('[data-pickup="middle"] rect');
        expect(neck).toBeInTheDocument();
        expect(middle).toBeInTheDocument();
        expect(Number(middle?.getAttribute('height'))).toBeLessThan(Number(neck?.getAttribute('height')));
    });

    it('renders compact mini-humbuckers around a distinct Gold Foil pickup', () => {
        const fixture = sample.replace('type="humbucker" artwork="covered-humbucker"', 'type="mini-humbucker"').replace('<Pickup position="middle" type="lipstick" />', '<Pickup position="middle" type="gold-foil" />\n        <Pickup position="bridge" type="mini-humbucker" />');
        const { container } = render(<GuitarControlDrawing illustration={buildControlIllustration('Preview', { body: 'coupeville', template: 'coupeville-lower-blade' }, fixture.replace('slot="selector"', 'slot="blade"'))} />);
        expect(container.querySelector('[data-pickup="neck"] rect')).toHaveAttribute('height', '21');
        expect(container.querySelector('[data-pickup="bridge"] rect')).toHaveAttribute('height', '21');
        expect(container.querySelectorAll('[data-pickup="middle"] rect')).toHaveLength(2);
    });

    it('links to server-renderable entries and focuses and highlights the tapped control without hiding other details', () => {
        render(
            <IllustratedControlGuide
                illustration={illustration}
                entries={[
                    {
                        id: 'control-selector',
                        content: (
                            <h3 id="control-selector" tabIndex={-1}>
                                Pickup selector
                            </h3>
                        ),
                    },
                    {
                        id: 'control-upper-knob',
                        content: (
                            <div>
                                <h3 id="control-upper-knob" tabIndex={-1}>
                                    Master volume
                                </h3>
                                <p>Turn to set the level. Pull to add the middle pickup.</p>
                            </div>
                        ),
                    },
                ]}
            />
        );
        const selector = screen.getByRole('link', { name: '1 · Pickup selector' });
        const volume = screen.getByRole('link', { name: '2 · Master volume' });
        const heading = screen.getByRole('heading', { name: 'Master volume' });
        expect(volume).toHaveAttribute('href', '#control-upper-knob');
        expect(volume).not.toHaveAttribute('aria-current');

        const scroll = vi.fn();
        heading.scrollIntoView = scroll;
        fireEvent.click(volume);
        expect(heading).toHaveFocus();
        expect(volume).toHaveAttribute('aria-current', 'true');
        expect(heading.closest('[data-control-entry]')).toHaveAttribute('data-selected', 'true');
        expect(scroll).not.toHaveBeenCalled();
        expect(window.location.hash).toBe('');
        expect(screen.getByRole('heading', { name: 'Pickup selector' })).toBeVisible();

        vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
        Object.defineProperty(heading, 'getBoundingClientRect', { value: () => ({ top: window.innerHeight + 20, bottom: window.innerHeight + 40 }) });
        fireEvent.click(volume);
        expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
        fireEvent.click(selector);
        expect(selector).toHaveAttribute('aria-current', 'true');
        expect(volume).not.toHaveAttribute('aria-current');
        expect(screen.getByText(/Pull to add/)).toBeVisible();
    });

    it.each([
        ['s-type', 's-type-two-knobs-mini-toggle', 'blade', 'inner-knob', 'outer-knob', '<Toggle label="Auxiliary switch" slot="mini-toggle" />', 4],
        ['relay', 'relay-staggered', 'selector', 'upper-knob', 'lower-knob', '', 3],
        ['coupeville', 'coupeville-upper-toggle', 'upper-toggle', 'upper-knob', 'middle-knob', '<HarmonicShaper slot="lower-control" />', 4],
        ['coupeville', 'coupeville-lower-blade', 'blade', 'upper-knob', 'lower-knob', '', 3],
    ])('renders the %s body with the %s template', (body, template, selectorSlot, volumeSlot, toneSlot, extraControl, count) => {
        const fixture = sample.replace('slot="selector"', `slot="${selectorSlot}"`).replace('slot="upper-knob"', `slot="${volumeSlot}"`).replace('</ControlLayout>', `<Pot label="Master tone" slot="${toneSlot}" />\n${extraControl}\n</ControlLayout>`);
        const { container } = render(<GuitarControlDrawing illustration={buildControlIllustration('Preview', { body, template }, fixture)} />);
        expect(container.querySelector(`[data-body="${body}"]`)).toBeInTheDocument();
        expect(container.querySelectorAll('[data-control-slot]')).toHaveLength(count);
        expect(container.querySelectorAll('[data-pickup]')).toHaveLength(2);
        expect(container.querySelector('[data-pickup="bridge"]')).not.toBeInTheDocument();
    });
});
