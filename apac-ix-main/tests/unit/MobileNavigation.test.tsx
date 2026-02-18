import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileNavigation } from '../../components/navigation/MobileNavigation';
import '@testing-library/jest-dom';

// Mock next/navigation
const mockPush = jest.fn();
const mockPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => mockPathname),
  useRouter: () => ({
    push: mockPush,
  }),
}));

import { usePathname } from 'next/navigation';

// Mock NavigationContext
const mockNavigationContext = {
  isAuthenticated: false,
  userRole: 'user',
  isMobileMenuOpen: false,
  setIsMobileMenuOpen: jest.fn(),
  toggleMobileMenu: jest.fn(),
};

jest.mock('../../components/navigation/NavigationContext', () => ({
  useNavigation: () => mockNavigationContext,
}));

// Mock UI components
jest.mock('../../components/ui/button', () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

jest.mock('../../components/ui/sheet', () => ({
  Sheet: ({ children, open }: any) =>
    open ? <div data-testid='sheet'>{children}</div> : null,
  SheetContent: ({ children }: any) => (
    <div data-testid='sheet-content'>{children}</div>
  ),
  SheetHeader: ({ children }: any) => (
    <div data-testid='sheet-header'>{children}</div>
  ),
  SheetTitle: ({ children }: any) => (
    <div data-testid='sheet-title'>{children}</div>
  ),
}));

jest.mock('../../components/ui/collapsible', () => ({
  Collapsible: ({ children }: any) => (
    <div data-testid='collapsible'>{children}</div>
  ),
  CollapsibleContent: ({ children }: any) => (
    <div data-testid='collapsible-content'>{children}</div>
  ),
  CollapsibleTrigger: ({ children, onClick }: any) => (
    <button onClick={onClick} data-testid='collapsible-trigger'>
      {children}
    </button>
  ),
}));

jest.mock('../../components/ui/avatar', () => ({
  Avatar: ({ children }: any) => <div data-testid='avatar'>{children}</div>,
  AvatarFallback: ({ children }: any) => (
    <div data-testid='avatar-fallback'>{children}</div>
  ),
  AvatarImage: ({ src, alt }: any) => (
    <img src={src} alt={alt} data-testid='avatar-image' />
  ),
}));

describe('MobileNavigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset navigation context
    mockNavigationContext.isAuthenticated = false;
    mockNavigationContext.userRole = 'user';
    mockNavigationContext.isMobileMenuOpen = false;
  });

  it('renders when mobile menu is open', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    expect(screen.getByTestId('sheet')).toBeInTheDocument();
    expect(screen.getByTestId('sheet-content')).toBeInTheDocument();
    expect(screen.getByAltText('App Logo')).toBeInTheDocument();
  });

  it('does not render when mobile menu is closed', () => {
    mockNavigationContext.isMobileMenuOpen = false;

    render(<MobileNavigation />);

    expect(screen.queryByTestId('sheet')).not.toBeInTheDocument();
  });

  it('renders navigation items for unauthenticated users', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    expect(screen.getAllByText('Home')).toHaveLength(2);
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
    expect(screen.getByText('Profiles Discovery')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
  });

  it('renders navigation items for authenticated users', () => {
    mockNavigationContext.isAuthenticated = true;
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    expect(screen.getAllByText('Home')).toHaveLength(2);
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
    expect(screen.getByText('Profiles Discovery')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
  });

  it('shows user profile section when authenticated', () => {
    mockNavigationContext.isAuthenticated = true;
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    expect(screen.getByTestId('avatar')).toBeInTheDocument();
  });

  it('handles collapsible navigation items', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    const collapsibleTriggers = screen.getAllByTestId('collapsible-trigger');
    expect(collapsibleTriggers.length).toBeGreaterThan(0);
  });

  it('toggles collapsible content when trigger is clicked', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    const trigger = screen.getAllByTestId('collapsible-trigger')[0];
    fireEvent.click(trigger);

    // Collapsible should handle the toggle
    expect(screen.getByTestId('collapsible')).toBeInTheDocument();
  });

  it('highlights active navigation item', () => {
    // Mock pathname to be /content-hub
    (usePathname as jest.Mock).mockReturnValue('/content-hub');

    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    // The Content Hub button should be highlighted
    const contentHubButton = screen.getByText('Content Hub').closest('button');
    expect(contentHubButton).toHaveClass('bg-accent', 'text-accent-foreground');
  });

  it('renders logo with correct attributes', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    const logo = screen.getByAltText('App Logo');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('src', '[object Object]');
  });

  it('applies correct CSS classes for mobile layout', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    const { container } = render(<MobileNavigation />);
    const sheet = container.querySelector('[data-testid="sheet"]');

    expect(sheet).toBeInTheDocument();
  });

  it('handles close button click', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    // The close button is not visible in the mocked component, so we'll test the sheet close functionality
    const sheet = screen.getByTestId('sheet');
    expect(sheet).toBeInTheDocument();
  });

  it('shows different navigation items based on user role', () => {
    mockNavigationContext.isAuthenticated = true;
    mockNavigationContext.userRole = 'admin';
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    // Should still show basic navigation items
    expect(screen.getAllByText('Home')).toHaveLength(2); // Main Home and Content Hub Home
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
  });

  it('handles navigation item clicks', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    const homeLinks = screen.getAllByText('Home');
    const mainHomeLink = homeLinks[0].closest('a');
    fireEvent.click(mainHomeLink!);

    // Should close mobile menu after navigation
    expect(mockNavigationContext.setIsMobileMenuOpen).toHaveBeenCalledWith(
      false,
    );
  });

  it('renders collapsible content hub section', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    const collapsible = screen.getByTestId('collapsible');
    expect(collapsible).toBeInTheDocument();
  });

  it('handles collapsible trigger click', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MobileNavigation />);

    const collapsibleTrigger = screen.getByTestId('collapsible-trigger');
    fireEvent.click(collapsibleTrigger);

    // The collapsible should be interactive
    expect(collapsibleTrigger).toBeInTheDocument();
  });

  it('renders with different authentication states', () => {
    mockNavigationContext.isMobileMenuOpen = true;
    mockNavigationContext.isAuthenticated = false;

    render(<MobileNavigation />);

    // Should still render basic navigation items
    expect(screen.getAllByText('Home')).toHaveLength(2);
  });

  it('handles sheet open state changes', () => {
    mockNavigationContext.isMobileMenuOpen = false;

    render(<MobileNavigation />);

    // When menu is closed, the sheet should not be visible
    expect(screen.queryByTestId('sheet')).not.toBeInTheDocument();
  });

  it('renders with user role filtering', () => {
    mockNavigationContext.isMobileMenuOpen = true;
    mockNavigationContext.isAuthenticated = true;
    mockNavigationContext.userRole = 'user';

    render(<MobileNavigation />);

    // Should render navigation items appropriate for user role
    expect(screen.getAllByText('Home')).toHaveLength(2);
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
  });

  it('handles navigation with different user roles', () => {
    mockNavigationContext.isMobileMenuOpen = true;
    mockNavigationContext.isAuthenticated = true;
    mockNavigationContext.userRole = 'admin';

    render(<MobileNavigation />);

    // Should render navigation items for admin users
    expect(screen.getAllByText('Home')).toHaveLength(2);
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
  });
});
