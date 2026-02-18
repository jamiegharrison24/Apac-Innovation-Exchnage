import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  NavigationProvider,
  useNavigation,
} from '../../components/navigation/NavigationContext';
import '@testing-library/jest-dom';

// Test component to access context
const TestComponent = () => {
  const navigation = useNavigation();
  return (
    <div>
      <div data-testid='isAuthenticated'>
        {navigation.isAuthenticated.toString()}
      </div>
      <div data-testid='userRole'>{navigation.userRole || 'none'}</div>
      <div data-testid='isMobileMenuOpen'>
        {navigation.isMobileMenuOpen.toString()}
      </div>
      <button onClick={() => navigation.setIsMobileMenuOpen(true)}>
        Open Mobile Menu
      </button>
      <button
        onClick={() =>
          navigation.setIsMobileMenuOpen(!navigation.isMobileMenuOpen)
        }
      >
        Toggle Mobile Menu
      </button>
    </div>
  );
};

describe('NavigationContext', () => {
  it('provides initial context values', () => {
    render(
      <NavigationProvider>
        <TestComponent />
      </NavigationProvider>,
    );

    expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('userRole')).toHaveTextContent('none');
    expect(screen.getByTestId('isMobileMenuOpen')).toHaveTextContent('false');
  });

  it('handles mobile menu state changes', () => {
    render(
      <NavigationProvider>
        <TestComponent />
      </NavigationProvider>,
    );

    // Open mobile menu
    fireEvent.click(screen.getByText('Open Mobile Menu'));
    expect(screen.getByTestId('isMobileMenuOpen')).toHaveTextContent('true');

    // Toggle mobile menu
    fireEvent.click(screen.getByText('Toggle Mobile Menu'));
    expect(screen.getByTestId('isMobileMenuOpen')).toHaveTextContent('false');
  });

  it('handles authentication state changes', () => {
    render(
      <NavigationProvider initialIsAuthenticated={true} initialUserRole='user'>
        <TestComponent />
      </NavigationProvider>,
    );

    expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('userRole')).toHaveTextContent('user');
  });

  it('handles user role changes', () => {
    render(
      <NavigationProvider initialIsAuthenticated={true} initialUserRole='admin'>
        <TestComponent />
      </NavigationProvider>,
    );

    expect(screen.getByTestId('userRole')).toHaveTextContent('admin');
  });

  it('throws error when used outside provider', () => {
    // Suppress console.error for this test
    const originalError = console.error;
    console.error = jest.fn();

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useNavigation must be used within a NavigationProvider');

    console.error = originalError;
  });
});
