import React from 'react';
import { render, screen } from '@testing-library/react';
import { Label } from '../../components/ui/label';
import '@testing-library/jest-dom';

describe('Label', () => {
  it('renders a label element', () => {
    render(<Label>Test Label</Label>);

    const label = screen.getByText('Test Label');
    expect(label).toBeInTheDocument();
    expect(label.tagName).toBe('LABEL');
  });

  it('applies correct default classes', () => {
    render(<Label>Test Label</Label>);

    const label = screen.getByText('Test Label');
    expect(label).toHaveClass(
      'text-sm',
      'font-medium',
      'leading-none',
      'peer-disabled:cursor-not-allowed',
      'peer-disabled:opacity-70',
    );
  });

  it('applies custom className', () => {
    render(<Label className='custom-label-class'>Custom Label</Label>);

    const label = screen.getByText('Custom Label');
    expect(label).toHaveClass('custom-label-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLLabelElement>();
    render(<Label ref={ref}>Ref Label</Label>);

    expect(ref.current).toBeInTheDocument();
    expect(ref.current).toHaveTextContent('Ref Label');
  });

  it('renders as child component when asChild is true', () => {
    render(
      <Label asChild>
        <span>Span Label</span>
      </Label>,
    );

    const span = screen.getByText('Span Label');
    expect(span).toBeInTheDocument();
    expect(span.tagName).toBe('SPAN');
  });

  it('handles htmlFor attribute', () => {
    render(<Label htmlFor='test-input'>Label for input</Label>);

    const label = screen.getByText('Label for input');
    expect(label).toHaveAttribute('for', 'test-input');
  });

  it('handles disabled state styling', () => {
    render(<Label>Disabled Label</Label>);

    const label = screen.getByText('Disabled Label');
    expect(label).toHaveClass('peer-disabled:opacity-70');
  });
});
