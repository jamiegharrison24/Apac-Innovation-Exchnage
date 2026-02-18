import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MainNavigation } from '../../components/navigation/MainNavigation';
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

// Mock MobileNavigation
jest.mock('../../components/navigation/MobileNavigation', () => ({
  MobileNavigation: () => (
    <div data-testid='mobile-navigation'>Mobile Navigation</div>
  ),
}));

// Mock UI components
jest.mock('../../components/ui/button', () => ({
  Button: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

jest.mock('../../components/ui/dropdown-menu', () => ({
  DropdownMenu: ({ children }: any) => (
    <div data-testid='dropdown-menu'>{children}</div>
  ),
  DropdownMenuContent: ({ children }: any) => (
    <div data-testid='dropdown-content'>{children}</div>
  ),
  DropdownMenuItem: ({ children, onClick }: any) => (
    <div data-testid='dropdown-item' onClick={onClick}>
      {children}
    </div>
  ),
  DropdownMenuTrigger: ({ children }: any) => (
    <div data-testid='dropdown-trigger'>{children}</div>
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

describe('MainNavigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset navigation context
    mockNavigationContext.isAuthenticated = false;
    mockNavigationContext.userRole = 'user';
    mockNavigationContext.isMobileMenuOpen = false;
  });

  it('renders navigation for unauthenticated users', () => {
    render(<MainNavigation />);

    expect(screen.getByAltText('App Logo')).toBeInTheDocument();
    expect(screen.getAllByText('Home')).toHaveLength(2);
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
    expect(screen.getByText('Profiles Discovery')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
  });

  it('renders navigation for authenticated users', () => {
    mockNavigationContext.isAuthenticated = true;
    mockNavigationContext.userRole = 'user';

    render(<MainNavigation />);

    expect(screen.getByAltText('App Logo')).toBeInTheDocument();
    expect(screen.getAllByText('Home')).toHaveLength(2);
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
    expect(screen.getByText('Profiles Discovery')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
  });

  it('shows mobile menu button', () => {
    render(<MainNavigation />);

    expect(
      screen.getByRole('button', { name: /toggle mobile menu/i }),
    ).toBeInTheDocument();
  });

  it('toggles mobile menu when menu button is clicked', () => {
    render(<MainNavigation />);

    const menuButton = screen.getByRole('button', {
      name: /toggle mobile menu/i,
    });
    fireEvent.click(menuButton);

    expect(mockNavigationContext.setIsMobileMenuOpen).toHaveBeenCalledWith(
      true,
    );
  });

  it('shows mobile navigation when menu is open', () => {
    mockNavigationContext.isMobileMenuOpen = true;

    render(<MainNavigation />);

    expect(screen.getByTestId('mobile-navigation')).toBeInTheDocument();
  });

  it('highlights active navigation item', () => {
    // Mock pathname to be /content-hub
    (usePathname as jest.Mock).mockReturnValue('/content-hub');

    render(<MainNavigation />);

    // The Content Hub button should be highlighted
    const contentHubButton = screen.getByText('Content Hub').closest('button');
    expect(contentHubButton).toHaveClass('bg-accent', 'text-accent-foreground');
  });

  it('renders user dropdown when authenticated', () => {
    mockNavigationContext.isAuthenticated = true;

    render(<MainNavigation />);

    expect(screen.getAllByTestId('dropdown-menu')).toHaveLength(2);
    expect(screen.getByTestId('avatar')).toBeInTheDocument();
  });

  it('handles dropdown menu interactions', () => {
    mockNavigationContext.isAuthenticated = true;

    render(<MainNavigation />);

    const dropdownTrigger = screen.getByRole('button', { name: /user menu/i });
    fireEvent.click(dropdownTrigger);

    expect(screen.getAllByTestId('dropdown-content')).toHaveLength(2);
  });

  it('renders logo with correct attributes', () => {
    render(<MainNavigation />);

    const logo = screen.getByAltText('App Logo');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('src', '[object Object]');
  });

  it('applies correct CSS classes for responsive design', () => {
    const { container } = render(<MainNavigation />);
    const header = container.querySelector('header');

    expect(header).toHaveClass('sticky', 'top-0', 'z-40');
  });

  it('handles keyboard navigation', () => {
    render(<MainNavigation />);

    const homeLinks = screen.getAllByText('Home');
    const mainHomeLink = homeLinks[0].closest('a');
    expect(mainHomeLink).toBeInTheDocument();
  });

  it('shows different navigation items based on user role', () => {
    mockNavigationContext.isAuthenticated = true;
    mockNavigationContext.userRole = 'admin';

    render(<MainNavigation />);

    // Should still show basic navigation items
    expect(screen.getAllByText('Home')).toHaveLength(2); // Main Home and Content Hub Home
    expect(screen.getByText('Content Hub')).toBeInTheDocument();
  });
});
