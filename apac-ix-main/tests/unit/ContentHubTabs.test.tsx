import React from 'react';
import { render, screen } from '@testing-library/react';
import ContentHubTabs from '../../components/content-hub/page/ContentHubTabs';
import '@testing-library/jest-dom';

// Mock next/navigation
const mockSegments = ['home'];
const mockPathname = '/content-hub';

jest.mock('next/navigation', () => ({
  useSelectedLayoutSegments: () => mockSegments,
  usePathname: () => mockPathname,
}));

// Mock ContentHubNavbar components
jest.mock('../../components/content-hub/page/ContentHubNavbar', () => ({
  NavbarContainer: ({ children }: { children: React.ReactNode }) => (
    <nav data-testid='navbar-container'>{children}</nav>
  ),
  NavItem: ({ label, href, isActive, icon: Icon }: any) => (
    <a
      href={href}
      data-testid={`nav-item-${label.toLowerCase()}`}
      data-active={isActive}
    >
      <Icon data-testid={`icon-${label.toLowerCase()}`} />
      {label}
    </a>
  ),
}));

describe('ContentHubTabs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all navigation items', () => {
    render(<ContentHubTabs />);

    expect(screen.getByTestId('nav-item-home')).toBeInTheDocument();
    expect(screen.getByTestId('nav-item-news')).toBeInTheDocument();
    expect(screen.getByTestId('nav-item-reports')).toBeInTheDocument();
    expect(screen.getByTestId('nav-item-events')).toBeInTheDocument();
    expect(screen.getByTestId('nav-item-medias')).toBeInTheDocument();
  });

  it('renders correct hrefs for each item', () => {
    render(<ContentHubTabs />);

    expect(screen.getByTestId('nav-item-home')).toHaveAttribute(
      'href',
      '/content-hub',
    );
    expect(screen.getByTestId('nav-item-news')).toHaveAttribute(
      'href',
      '/content-hub/news',
    );
    expect(screen.getByTestId('nav-item-reports')).toHaveAttribute(
      'href',
      '/content-hub/reports',
    );
    expect(screen.getByTestId('nav-item-events')).toHaveAttribute(
      'href',
      '/content-hub/events',
    );
    expect(screen.getByTestId('nav-item-medias')).toHaveAttribute(
      'href',
      '/content-hub/medias',
    );
  });

  it('shows home as active when pathname is /content-hub', () => {
    render(<ContentHubTabs />);

    const homeItem = screen.getByTestId('nav-item-home');
    expect(homeItem).toHaveAttribute('data-active', 'true');
  });

  it('shows correct active item based on segments', () => {
    // Mock news segment
    mockSegments[0] = 'news';

    render(<ContentHubTabs />);

    const newsItem = screen.getByTestId('nav-item-news');
    expect(newsItem).toHaveAttribute('data-active', 'true');
  });

  it('shows reports as active when segments contain reports', () => {
    mockSegments[0] = 'reports';

    render(<ContentHubTabs />);

    const reportsItem = screen.getByTestId('nav-item-reports');
    expect(reportsItem).toHaveAttribute('data-active', 'true');
  });

  it('shows events as active when segments contain events', () => {
    mockSegments[0] = 'events';

    render(<ContentHubTabs />);

    const eventsItem = screen.getByTestId('nav-item-events');
    expect(eventsItem).toHaveAttribute('data-active', 'true');
  });

  it('shows medias as active when segments contain medias', () => {
    mockSegments[0] = 'medias';

    render(<ContentHubTabs />);

    const mediasItem = screen.getByTestId('nav-item-medias');
    expect(mediasItem).toHaveAttribute('data-active', 'true');
  });

  it('renders icons for each navigation item', () => {
    render(<ContentHubTabs />);

    expect(screen.getByTestId('icon-home')).toBeInTheDocument();
    expect(screen.getByTestId('icon-news')).toBeInTheDocument();
    expect(screen.getByTestId('icon-reports')).toBeInTheDocument();
    expect(screen.getByTestId('icon-events')).toBeInTheDocument();
    expect(screen.getByTestId('icon-medias')).toBeInTheDocument();
  });

  it('handles empty segments array', () => {
    mockSegments.length = 0;

    render(<ContentHubTabs />);

    // Should default to home
    const homeItem = screen.getByTestId('nav-item-home');
    expect(homeItem).toHaveAttribute('data-active', 'true');
  });

  it('handles unknown segment', () => {
    mockSegments[0] = 'unknown';

    render(<ContentHubTabs />);

    // Home should be active as fallback when segment is unknown
    const homeItem = screen.getByTestId('nav-item-home');
    expect(homeItem).toHaveAttribute('data-active', 'true');
  });
});
