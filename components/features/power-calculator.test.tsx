import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import PowerCalculator from './power-calculator';

const open = () => {
    render(<PowerCalculator />);
    fireEvent.click(screen.getByRole('button', { name: 'Power Calculator Tool' }));
};

const enter = (value: string) => fireEvent.change(screen.getByLabelText(/Voltage/), { target: { value } });
const calculate = () => fireEvent.click(screen.getByRole('button', { name: 'Calculate Power' }));

describe('PowerCalculator', () => {
    afterEach(cleanup);

    it('calculates power for the default HF band', () => {
        open();
        enter('-12');
        calculate();
        expect(screen.getByRole('status')).toHaveTextContent('6.1');
    });

    it('clears the result when the voltage changes', () => {
        open();
        enter('12');
        calculate();
        enter('13');
        expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('explains invalid input instead of showing zero', () => {
        open();
        enter('abc');
        calculate();
        expect(screen.getByRole('alert')).toHaveTextContent('Enter the voltage as a number');
        expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
});
