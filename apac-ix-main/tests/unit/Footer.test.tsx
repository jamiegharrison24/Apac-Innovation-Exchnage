import React from 'react';
import { render, screen } from '@testing-library/react';
import { Footer } from '../../components/navigation/Footer';
import { NavigationProvider } from '../../components/navigation/NavigationContext';
import '@testing-library/jest-dom';

// Mock next/link
jest.mock('next/link', () => {
  return function MockLink({ children, href, ...props }: any) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  };
});

// Mock UI components
jest.mock('../../components/ui/button', () => ({
  Button: ({ children, ...props }: any) => (
    <button {...props}>{children}</button>
  ),
}));

describe('Footer', () => {
  it('renders footer content', () => {
    render(
      <NavigationProvider>
        <Footer />
      </NavigationProvider>,
    );

    expect(screen.getByText(/apac innovation exchange/i)).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    render(
      <NavigationProvider>
        <Footer />
      </NavigationProvider>,
    );

    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('Terms of Service')).toBeInTheDocument();
    expect(screen.getByText('Contact Us')).toBeInTheDocument();
  });

  it('renders footer links', () => {
    render(
      <NavigationProvider>
        <Footer />
      </NavigationProvider>,
    );

    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('Terms of Service')).toBeInTheDocument();
    expect(screen.getByText('Contact Us')).toBeInTheDocument();
  });

  it('applies correct CSS classes', () => {
    const { container } = render(
      <NavigationProvider>
        <Footer />
      </NavigationProvider>,
    );
    const footer = container.querySelector('footer');

    expect(footer).toHaveClass('border-t', 'bg-background');
  });

  it('renders copyright information', () => {
    render(
      <NavigationProvider>
        <Footer />
      </NavigationProvider>,
    );

    const currentYear = new Date().getFullYear();
    expect(screen.getByText(new RegExp(`${currentYear}`))).toBeInTheDocument();
  });
});
