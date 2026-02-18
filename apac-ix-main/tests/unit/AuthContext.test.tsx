import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import { renderHook } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../components/auth/AuthContext';
import '@testing-library/jest-dom';
import Cookies from 'js-cookie';

// Mock next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock js-cookie
jest.mock('js-cookie', () => ({
  get: jest.fn(),
  set: jest.fn(),
  remove: jest.fn(),
}));

// Mock NavigationContext
const mockNavigationContext = {
  setIsAuthenticated: jest.fn(),
  setUserRole: jest.fn(),
};

jest.mock('../../components/navigation/NavigationContext', () => ({
  useNavigation: () => mockNavigationContext,
}));

// Mock API functions
jest.mock('../../lib/api', () => ({
  authApi: {
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    getUserStatus: jest.fn(),
    verifyEmail: jest.fn(),
  },
}));

// Test component to access context
const TestComponent = () => {
  const auth = useAuth();
  return (
    <div>
      <div data-testid='isAuthenticated'>{auth.isAuthenticated.toString()}</div>
      <div data-testid='isLoading'>{auth.isLoading.toString()}</div>
      <div data-testid='user'>{JSON.stringify(auth.user)}</div>
      <button onClick={() => auth.login('test@example.com', 'password')}>
        Login
      </button>
      <button onClick={() => auth.register('test@example.com', 'password')}>
        Register
      </button>
      <button onClick={() => auth.logout()}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  const mockAuthApi = require('../../lib/api').authApi;

  beforeEach(() => {
    jest.clearAllMocks();
    // Clear localStorage
    localStorage.clear();
    // Reset all mocks
    Object.values(mockAuthApi).forEach((mockFn: any) => mockFn.mockReset());

    // Reset cookies mock
    const mockCookies = require('js-cookie');
    mockCookies.get.mockReset();
    mockCookies.set.mockReset();
    mockCookies.remove.mockReset();
  });

  it('provides initial context values', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('isLoading')).toHaveTextContent('false');
    expect(screen.getByTestId('user')).toHaveTextContent('null');
  });

  it('handles successful login', async () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
    };

    mockAuthApi.login.mockResolvedValueOnce({
      token: 'fake-token',
      user: mockUser,
    });

    mockAuthApi.getUserStatus.mockResolvedValueOnce({
      success: true,
      data: {
        isEmailVerified: true,
        onboardingCompleted: true,
      },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Login'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      expect(screen.getByTestId('user')).toHaveTextContent(
        JSON.stringify({ email: 'test@example.com', role: 'user' }),
      );
    });
  });

  it('handles failed login', async () => {
    mockAuthApi.login.mockResolvedValueOnce({
      message: 'Invalid credentials',
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Login'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
      expect(screen.getByTestId('user')).toHaveTextContent('null');
    });
  });

  it('handles successful registration', async () => {
    mockAuthApi.register.mockResolvedValueOnce({
      message: 'Registration successful',
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Register'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  it('handles logout', async () => {
    // First login
    const mockUser = { id: '1', email: 'test@example.com' };
    mockAuthApi.login.mockResolvedValueOnce({
      token: 'fake-token',
      user: mockUser,
    });
    mockAuthApi.getUserStatus.mockResolvedValueOnce({
      success: true,
      data: {
        isEmailVerified: true,
        onboardingCompleted: true,
      },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    // Login first
    await act(async () => {
      fireEvent.click(screen.getByText('Login'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
    });

    // Then logout
    await act(async () => {
      fireEvent.click(screen.getByText('Logout'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
      expect(screen.getByTestId('user')).toHaveTextContent('null');
    });
  });

  it('loads user from localStorage on mount', async () => {
    // Mock cookies to return a token
    const mockCookies = require('js-cookie');
    mockCookies.get.mockImplementation((name: string) => {
      if (name === 'auth_token') return 'fake-token';
      if (name === 'user_email') return 'test@example.com';
      if (name === 'user_role') return 'user';
      return undefined;
    });

    mockAuthApi.getUserStatus.mockResolvedValueOnce({
      success: true,
      data: {
        isEmailVerified: true,
        onboardingCompleted: true,
      },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      expect(screen.getByTestId('user')).toHaveTextContent(
        JSON.stringify({ email: 'test@example.com', role: 'user' }),
      );
    });
  });

  it('handles API errors gracefully', async () => {
    mockAuthApi.login.mockRejectedValueOnce(new Error('Network error'));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Login'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  it('shows loading state during operations', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    // Wait for initial loading to complete
    await waitFor(() => {
      expect(screen.getByTestId('isLoading')).toHaveTextContent('false');
    });

    // The loading state should be false after initial auth check
    expect(screen.getByTestId('isLoading')).toHaveTextContent('false');
  });

  it('handles getUserStatus when user is not authenticated', async () => {
    // Clear cookies to simulate unauthenticated state
    (Cookies.get as jest.Mock).mockReturnValue(undefined);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  it('handles getUserStatus API error', async () => {
    // Mock getUserStatus to throw an error
    mockAuthApi.getUserStatus.mockRejectedValue(new Error('API Error'));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  it('handles getUserStatus with unsuccessful response', async () => {
    // Mock getUserStatus to return unsuccessful response
    mockAuthApi.getUserStatus.mockResolvedValue({
      success: false,
      data: null,
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  it('handles getUserStatus with null data', async () => {
    // Mock getUserStatus to return success but null data
    mockAuthApi.getUserStatus.mockResolvedValue({
      success: true,
      data: null,
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  it('handles verifyEmail API error', async () => {
    // Mock verifyEmail to throw an error
    mockAuthApi.verifyEmail.mockRejectedValue(new Error('API Error'));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>,
    );

    // Test verifyEmail function
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    const verifyResult = await result.current.verifyEmail(
      'test@example.com',
      'token123',
    );
    expect(verifyResult.success).toBe(false);
    expect(verifyResult.message).toBe('Email verification failed');
  });

  it('handles verifyEmail with unsuccessful response', async () => {
    // Mock verifyEmail to return unsuccessful response
    mockAuthApi.verifyEmail.mockResolvedValueOnce({
      success: false,
      message: 'Invalid token',
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    const verifyResult = await result.current.verifyEmail(
      'test@example.com',
      'token123',
    );
    expect(verifyResult.success).toBe(false);
    expect(verifyResult.message).toBe('Invalid token');
  });

  it('handles register with unsuccessful response', async () => {
    // Mock register to return unsuccessful response
    mockAuthApi.register.mockResolvedValue({
      success: false,
      message: 'Registration failed',
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    const registerResult = await result.current.register({
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });

    expect(registerResult.success).toBe(false);
    expect(registerResult.message).toBe('Registration failed');
  });

  it('handles register API error', async () => {
    // Mock register to throw an error
    mockAuthApi.register.mockRejectedValueOnce(new Error('API Error'));

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    const registerResult = await result.current.register({
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });

    expect(registerResult.success).toBe(false);
    expect(registerResult.message).toBe(
      'An error occurred during registration',
    );
  });
});
