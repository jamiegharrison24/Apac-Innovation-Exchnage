import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from '../../app/(main)/page';
import '@testing-library/jest-dom';

// Mock next/headers
jest.mock('next/headers', () => ({
  cookies: jest.fn(),
}));

// Mock next/link
jest.mock('next/link', () => {
  const MockLink = ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>;
  MockLink.displayName = 'MockLink';
  return MockLink;
});

// Mock UI components
jest.mock('../../components/ui/button', () => ({
  Button: ({ children, asChild, ...props }: any) => {
    if (asChild) {
      return <>{children}</>;
    }
    return <button {...props}>{children}</button>;
  },
}));

jest.mock('../../components/ui/card', () => ({
  Card: ({ children }: any) => <div data-testid='card'>{children}</div>,
  CardContent: ({ children }: any) => (
    <div data-testid='card-content'>{children}</div>
  ),
  CardDescription: ({ children }: any) => (
    <div data-testid='card-description'>{children}</div>
  ),
  CardHeader: ({ children }: any) => (
    <div data-testid='card-header'>{children}</div>
  ),
  CardTitle: ({ children }: any) => (
    <div data-testid='card-title'>{children}</div>
  ),
}));

describe('Home Page', () => {
  beforeEach(() => {
    // Set up default mock for cookies
    const mockCookies = require('next/headers').cookies;
    mockCookies.mockReturnValue({
      get: jest.fn((name: string) => {
        if (name === 'auth_token') return { value: 'fake-token' };
        return undefined;
      }),
    });
  });

  it('renders the main heading', async () => {
    const HomeComponent = await Home();
    render(HomeComponent);

    expect(screen.getByText(/welcome to/i)).toBeInTheDocument();
    expect(screen.getByText(/apac innovation exchange/i)).toBeInTheDocument();
  });

  it('renders the hero description', async () => {
    const HomeComponent = await Home();
    render(HomeComponent);

    expect(
      screen.getByText(
        /connecting australian and chinese innovation ecosystems/i,
      ),
    ).toBeInTheDocument();
  });

  it('renders feature cards', async () => {
    const HomeComponent = await Home();
    render(HomeComponent);

    expect(screen.getByText('Connect & Collaborate')).toBeInTheDocument();
    expect(screen.getByText('Global Reach')).toBeInTheDocument();
    expect(screen.getByText('Innovation Hub')).toBeInTheDocument();
  });

  it('renders quick links section', async () => {
    const HomeComponent = await Home();
    render(HomeComponent);

    expect(screen.getByText('Explore Our Platform')).toBeInTheDocument();
    expect(screen.getByText('Latest News & Updates')).toBeInTheDocument();
    expect(screen.getByText('Current Research & Reports')).toBeInTheDocument();
    expect(screen.getByText('Upcoming Events')).toBeInTheDocument();
    expect(screen.getByText('Recent Videos & Podcasts')).toBeInTheDocument();
  });

  it('renders correct links for unauthenticated users', async () => {
    // Mock no auth token
    const mockCookies = require('next/headers').cookies;
    mockCookies.mockReturnValue({
      get: jest.fn((name: string) => {
        if (name === 'auth_token') return undefined;
        return undefined;
      }),
    });

    const HomeComponent = await Home();
    render(HomeComponent);

    expect(screen.getByRole('link', { name: /get started/i })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(
      screen.getByRole('link', { name: /explore contents/i }),
    ).toHaveAttribute('href', '/content-hub/');
  });

  it('renders correct links for authenticated users', async () => {
    // Mock auth token
    const mockCookies = require('next/headers').cookies;
    mockCookies.mockReturnValue({
      get: jest.fn((name: string) => {
        if (name === 'auth_token') return { value: 'fake-token' };
        return undefined;
      }),
    });

    const HomeComponent = await Home();
    render(HomeComponent);

    expect(
      screen.getByRole('link', { name: /explore contents/i }),
    ).toHaveAttribute('href', '/content-hub/');
    expect(
      screen.getByRole('link', { name: /chat with ai assistant/i }),
    ).toHaveAttribute('href', '/chatbot');
  });

  it('renders all quick link buttons with correct hrefs', async () => {
    const HomeComponent = await Home();
    render(HomeComponent);

    expect(screen.getByRole('link', { name: /view news/i })).toHaveAttribute(
      'href',
      '/content-hub/news',
    );
    expect(screen.getByRole('link', { name: /view reports/i })).toHaveAttribute(
      'href',
      '/content-hub/reports',
    );
    expect(screen.getByRole('link', { name: /view events/i })).toHaveAttribute(
      'href',
      '/content-hub/events',
    );
    expect(screen.getByRole('link', { name: /view medias/i })).toHaveAttribute(
      'href',
      '/content-hub/medias',
    );
  });

  it('renders feature card descriptions', async () => {
    const HomeComponent = await Home();
    render(HomeComponent);

    expect(
      screen.getByText(/join a thriving community of entrepreneurs/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/leverage our extensive network to expand your reach/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/access cutting-edge research, industry insights/i),
    ).toBeInTheDocument();
  });

  it('renders quick link descriptions', async () => {
    const HomeComponent = await Home();
    render(HomeComponent);

    expect(
      screen.getByText(/stay informed with the latest developments/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/explore data-driven insights, whitepapers/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/discover networking events, conferences/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/watch talks, interviews, and highlight reels/i),
    ).toBeInTheDocument();
  });

  it('applies correct CSS classes for responsive design', async () => {
    const HomeComponent = await Home();
    const { container } = render(HomeComponent);

    // Check for responsive grid classes
    expect(container.querySelector('.md\\:grid-cols-3')).toBeInTheDocument();
    expect(container.querySelector('.md\\:grid-cols-2')).toBeInTheDocument();

    // Check for responsive flex classes
    expect(container.querySelector('.sm\\:flex-row')).toBeInTheDocument();
  });

  it('renders gradient text in heading', async () => {
    const HomeComponent = await Home();
    const { container } = render(HomeComponent);

    const gradientSpan = container.querySelector('.bg-gradient-to-r');
    expect(gradientSpan).toBeInTheDocument();
    expect(gradientSpan).toHaveTextContent('APAC Innovation Exchange');
  });
});
