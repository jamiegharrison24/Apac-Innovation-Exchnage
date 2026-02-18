import React from 'react';
import { render, screen } from '@testing-library/react';
import { Alert, AlertDescription } from '../../components/ui/alert';
import '@testing-library/jest-dom';

describe('Alert Components', () => {
  it('renders Alert with default variant', () => {
    render(
      <Alert>
        <AlertDescription>This is an alert message</AlertDescription>
      </Alert>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveClass(
      'relative',
      'w-full',
      'rounded-lg',
      'border',
      'p-4',
    );
  });

  it('renders Alert with custom variant', () => {
    render(
      <Alert variant='destructive'>
        <AlertDescription>This is a destructive alert</AlertDescription>
      </Alert>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass(
      'border-destructive/50',
      'text-destructive',
      'dark:border-destructive',
    );
  });

  it('renders AlertDescription correctly', () => {
    render(
      <Alert>
        <AlertDescription>Test description</AlertDescription>
      </Alert>,
    );

    expect(screen.getByText('Test description')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toHaveClass(
      'text-sm',
      '[&_p]:leading-relaxed',
    );
  });

  it('applies custom className to Alert', () => {
    render(
      <Alert className='custom-alert-class'>
        <AlertDescription>Custom styled alert</AlertDescription>
      </Alert>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('custom-alert-class');
  });

  it('applies custom className to AlertDescription', () => {
    render(
      <Alert>
        <AlertDescription className='custom-description-class'>
          Custom styled description
        </AlertDescription>
      </Alert>,
    );

    const description = screen.getByText('Custom styled description');
    expect(description).toHaveClass('custom-description-class');
  });

  it('renders multiple AlertDescription elements', () => {
    render(
      <Alert>
        <AlertDescription>First description</AlertDescription>
        <AlertDescription>Second description</AlertDescription>
      </Alert>,
    );

    expect(screen.getByText('First description')).toBeInTheDocument();
    expect(screen.getByText('Second description')).toBeInTheDocument();
  });

  it('handles empty AlertDescription', () => {
    render(
      <Alert>
        <AlertDescription></AlertDescription>
      </Alert>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
  });
});
