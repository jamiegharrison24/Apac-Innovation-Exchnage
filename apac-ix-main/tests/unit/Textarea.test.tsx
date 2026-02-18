import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Textarea } from '../../components/ui/textarea';
import '@testing-library/jest-dom';

describe('Textarea', () => {
  it('renders a textarea element', () => {
    render(<Textarea />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeInTheDocument();
    expect(textarea.tagName).toBe('TEXTAREA');
  });

  it('applies correct default classes', () => {
    render(<Textarea />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveClass(
      'flex',
      'min-h-[60px]',
      'w-full',
      'rounded-md',
      'border',
      'border-input',
      'bg-transparent',
      'px-3',
      'py-2',
      'text-base',
      'shadow-sm',
      'placeholder:text-muted-foreground',
      'focus-visible:outline-none',
      'focus-visible:ring-1',
      'focus-visible:ring-ring',
      'disabled:cursor-not-allowed',
      'disabled:opacity-50',
      'md:text-sm',
    );
  });

  it('renders with placeholder', () => {
    render(<Textarea placeholder='Enter your message' />);

    expect(
      screen.getByPlaceholderText('Enter your message'),
    ).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<Textarea className='custom-textarea-class' />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveClass('custom-textarea-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} />);

    expect(ref.current).toBeInTheDocument();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Textarea disabled />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeDisabled();
    expect(textarea).toHaveClass(
      'disabled:cursor-not-allowed',
      'disabled:opacity-50',
    );
  });

  it('handles value and onChange', () => {
    const handleChange = jest.fn();
    render(<Textarea value='test value' onChange={handleChange} />);

    const textarea = screen.getByDisplayValue('test value');
    expect(textarea).toBeInTheDocument();

    fireEvent.change(textarea, { target: { value: 'new value' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('handles rows attribute', () => {
    render(<Textarea rows={5} />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('rows', '5');
  });

  it('handles cols attribute', () => {
    render(<Textarea cols={30} />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('cols', '30');
  });

  it('handles maxLength attribute', () => {
    render(<Textarea maxLength={100} />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('maxLength', '100');
  });

  it('handles required attribute', () => {
    render(<Textarea required />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeRequired();
  });
});
