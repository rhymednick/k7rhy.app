import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import PowerCalculator from './power-calculator';

const open = () => {
    render(<PowerCalculator />);
    fireEvent.click(screen.getByRole('button', { name: 'Power Calculator Tool' }));
};

const enter = (value: string, label: RegExp = /Voltage/) => fireEvent.change(screen.getByLabelText(label, { selector: 'input' }), { target: { value } });

describe('PowerCalculator', () => {
    afterEach(cleanup);

    it('calculates as you type and shows the working', () => {
        open();
        enter('-12');
        expect(screen.getByRole('status')).toHaveTextContent('6.1');
        expect(screen.getByText('(12 + 0.3)² ÷ 25')).toBeInTheDocument();
        expect(screen.getByText('= 6.1 W')).toBeInTheDocument();
    });

    it('opens from the keyboard', () => {
        render(<PowerCalculator />);
        fireEvent.keyDown(screen.getByRole('button', { name: 'Power Calculator Tool' }), { key: 'Enter' });
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('finds the voltage to expect for a power', () => {
        open();
        fireEvent.mouseDown(screen.getByRole('tab', { name: 'Find voltage' }), { button: 0 });
        enter('5', /Power/);
        expect(screen.getByRole('status')).toHaveTextContent('10.9');
    });

    it('warns of fire risk at high power', () => {
        open();
        enter('25');
        expect(screen.getByRole('alert')).toHaveTextContent('Fire and burn risk');
    });

    it('explains invalid input, but not a half-typed number', () => {
        open();
        enter('-');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        enter('abc');
        expect(screen.getByRole('alert')).toHaveTextContent('Enter the voltage as a number');
        expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
});
