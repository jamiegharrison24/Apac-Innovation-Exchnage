// Test utilities for React Testing Library
import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { NavigationProvider } from '@/components/navigation/NavigationContext';
import { AuthProvider } from '@/components/auth/AuthContext';

// Mock navigation context values
const mockNavigationContext = {
  isAuthenticated: false,
  userRole: 'user',
  isMobileMenuOpen: false,
  setIsMobileMenuOpen: jest.fn(),
  toggleMobileMenu: jest.fn(),
};

// Mock auth context values
const mockAuthContext = {
  user: null,
  login: jest.fn(),
  logout: jest.fn(),
  isLoading: false,
  isAuthenticated: false,
  isEmailVerified: false,
  onboardingCompleted: false,
  profileCompletionPercentage: 0,
};

// Custom render function that includes providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <NavigationProvider>
      <AuthProvider>{children}</AuthProvider>
    </NavigationProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

// Helper function to create mock user
export const createMockUser = (overrides = {}) => ({
  id: '1',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  isEmailVerified: true,
  onboardingCompleted: true,
  profileCompletionPercentage: 100,
  ...overrides,
});

// Helper function to create mock navigation context
export const createMockNavigationContext = (overrides = {}) => ({
  ...mockNavigationContext,
  ...overrides,
});

// Helper function to create mock auth context
export const createMockAuthContext = (overrides = {}) => ({
  ...mockAuthContext,
  ...overrides,
});
