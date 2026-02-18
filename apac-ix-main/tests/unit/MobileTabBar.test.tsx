import React from 'react';
import { render, screen } from '@testing-library/react';
import { MobileTabBar } from '../../components/navigation/MobileTabBar';
import '@testing-library/jest-dom';

// Mock next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  usePathname: jest.fn(() => '/'),
}));

import { usePathname } from 'next/navigation';

// Mock NavigationContext
const mockNavigationContext = {
  isAuthenticated: false,
  userRole: undefined,
  isMobileMenuOpen: false,
  setIsMobileMenuOpen: jest.fn(),
};
jest.mock('../../components/navigation/NavigationContext', () => ({
  useNavigation: () => mockNavigationContext,
}));

describe('MobileTabBar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all tab items', () => {
    render(<MobileTabBar />);

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
    expect(screen.getByText('Profiles Discovery')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
  });

  it('renders correct icons for each tab', () => {
    render(<MobileTabBar />);

    // Check that icons are rendered (they should be Lucide React icons)
    const homeTab = screen.getByText('Home').closest('a');
    expect(homeTab?.querySelector('svg')).toBeInTheDocument();
  });

  it('handles tab clicks', () => {
    render(<MobileTabBar />);

    const homeTab = screen.getByText('Home').closest('a');
    expect(homeTab).toHaveAttribute('href', '/');
    // Note: Click handling is tested through href navigation
  });

  it('shows active state for current path', () => {
    // Mock pathname to be /content-hub
    (usePathname as jest.Mock).mockReturnValue('/content-hub');

    render(<MobileTabBar />);

    const contentTab = screen.getByText('Content Hub').closest('a');
    expect(contentTab).toHaveClass('text-foreground');
  });

  it('applies correct styling for inactive tabs', () => {
    render(<MobileTabBar />);

    const profilesTab = screen.getByText('Profiles Discovery').closest('a');
    expect(profilesTab).toHaveClass('text-muted-foreground');
  });

  it('renders with correct container classes', () => {
    const { container } = render(<MobileTabBar />);

    const tabBar = container.querySelector('nav');
    expect(tabBar).toHaveClass(
      'fixed',
      'inset-x-0',
      'bottom-0',
      'z-40',
      'border-t',
      'bg-background/95',
    );
  });
});
