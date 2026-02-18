import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock next/navigation useRouter and useSearchParams
const mockPush = jest.fn();
const mockSearchParamsGet = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({
    get: mockSearchParamsGet,
  }),
}));

// Mock useAuth with mutable isLoading so tests can toggle it
const mockLogin = jest.fn();
const mockGetUserStatus = jest.fn();
const mockLoginWithGoogle = jest.fn();
let mockIsLoading = false;

jest.mock('../../components/auth/AuthContext', () => ({
  useAuth: () => ({
    login: mockLogin,
    getUserStatus: mockGetUserStatus,
    isLoading: mockIsLoading,
    loginWithGoogle: mockLoginWithGoogle,
  }),
}));

// Mock @react-oauth/google
// Mock Google behavior using a mutable payload so we can simulate missing credential
let googlePayload: unknown = { credential: 'fake-token' };
jest.mock('@react-oauth/google', () => ({
  GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  GoogleLogin: ({ onSuccess }: { onSuccess: (arg: unknown) => void }) => (
    <button type='button' onClick={() => onSuccess(googlePayload)}>
      Sign in with Google
    </button>
  ),
}));

import { LoginForm } from '../../components/auth/LoginForm';

describe('LoginForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default searchParams.get() to return null (no redirect param)
    mockSearchParamsGet.mockReturnValue(null);
    // Ensure Google client id is present so the provider renders in tests
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = 'test-client-id';
    // silence console.error output for expected error paths to keep test output clean
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('renders form fields and buttons', () => {
    render(<LoginForm />);

    expect(screen.getByLabelText(/Email/i)).toBeTruthy();
    expect(screen.getByLabelText(/Password/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Login/i })).toBeTruthy();
  });

  it('shows error message on failed login', async () => {
    mockLogin.mockResolvedValueOnce({
      success: false,
      message: 'Invalid credentials',
    });

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'a@b.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'pw' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() =>
      expect(screen.getByText(/Invalid credentials/i)).toBeTruthy(),
    );
  });

  it('redirects to onboarding when onboarding incomplete', async () => {
    mockLogin.mockResolvedValueOnce({ success: true });
    mockGetUserStatus.mockResolvedValueOnce({
      isEmailVerified: true,
      onboardingCompleted: false,
    });

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'a@b.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'pw' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() => expect(mockGetUserStatus).toHaveBeenCalled());
    expect(mockPush).toHaveBeenCalledWith('/onboarding/personal-information');
  });

  it('calls loginWithGoogle when google button is clicked', async () => {
    mockLoginWithGoogle.mockResolvedValueOnce({ success: true });
    mockGetUserStatus.mockResolvedValueOnce({
      isEmailVerified: true,
      onboardingCompleted: true,
    });

    render(<LoginForm />);

    fireEvent.click(screen.getByText(/Sign in with Google/i));

    await waitFor(() =>
      expect(mockLoginWithGoogle).toHaveBeenCalledWith('fake-token'),
    );
  });

  it('shows loader when auth is loading', () => {
    // Toggle mockIsLoading to true so useAuth returns isLoading=true
    mockIsLoading = true;
    render(<LoginForm />);

    // When auth is loading, form inputs should not be present
    expect(screen.queryByLabelText(/Email/i)).toBeNull();
    mockIsLoading = false;
  });

  it('redirects to content-hub when fully onboarded', async () => {
    mockLogin.mockResolvedValueOnce({ success: true });
    mockGetUserStatus.mockResolvedValueOnce({
      isEmailVerified: true,
      onboardingCompleted: true,
    });

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'a@b.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'pw' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() => expect(mockGetUserStatus).toHaveBeenCalled());
    expect(mockPush).toHaveBeenCalledWith('/content-hub');
  });

  it('shows email verification error when user not verified', async () => {
    mockLogin.mockResolvedValueOnce({ success: true });
    mockGetUserStatus.mockResolvedValueOnce({
      isEmailVerified: false,
      onboardingCompleted: false,
    });

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'a@b.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'pw' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() =>
      expect(
        screen.getByText(/Your email address is not verified/i),
      ).toBeTruthy(),
    );
  });

  it('google sign-in redirects to onboarding when onboarding incomplete', async () => {
    mockLoginWithGoogle.mockResolvedValueOnce({ success: true });
    mockGetUserStatus.mockResolvedValueOnce({
      isEmailVerified: true,
      onboardingCompleted: false,
    });

    render(<LoginForm />);

    fireEvent.click(screen.getByText(/Sign in with Google/i));

    await waitFor(() =>
      expect(mockLoginWithGoogle).toHaveBeenCalledWith('fake-token'),
    );
    expect(mockPush).toHaveBeenCalledWith('/onboarding/personal-information');
  });

  it('renders alert when Google client id not configured', () => {
    const original = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = '';

    render(<LoginForm />);

    expect(screen.getByText(/Google sign-in is not configured/i)).toBeTruthy();

    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = original;
  });

  it('redirects to / when getUserStatus returns null after login', async () => {
    mockLogin.mockResolvedValueOnce({ success: true });
    mockGetUserStatus.mockResolvedValueOnce(null);

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'a@b.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'pw' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() => expect(mockGetUserStatus).toHaveBeenCalled());
    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('shows verification error when login throws verification message', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Please verify your email'));

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'a@b.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'pw' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() =>
      expect(
        screen.getByText(/Your email address is not verified/i),
      ).toBeTruthy(),
    );
  });

  it('shows generic error when login throws non-verification error', async () => {
    mockLogin.mockRejectedValueOnce(new Error('unexpected'));

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'a@b.com' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'pw' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() =>
      expect(screen.getByText(/An unexpected error occurred/i)).toBeTruthy(),
    );
  });

  it('shows google error when loginWithGoogle returns failure message', async () => {
    mockLoginWithGoogle.mockResolvedValueOnce({
      success: false,
      message: 'GoogleFail',
    });

    render(<LoginForm />);

    fireEvent.click(screen.getByText(/Sign in with Google/i));

    await waitFor(() => expect(screen.getByText(/GoogleFail/i)).toBeTruthy());
  });

  it('google flow redirects to / when getUserStatus returns null', async () => {
    mockLoginWithGoogle.mockResolvedValueOnce({ success: true });
    mockGetUserStatus.mockResolvedValueOnce(null);

    render(<LoginForm />);

    fireEvent.click(screen.getByText(/Sign in with Google/i));

    await waitFor(() =>
      expect(mockLoginWithGoogle).toHaveBeenCalledWith('fake-token'),
    );
    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('shows error when Google credential missing', async () => {
    // Simulate Google returning a response with no credential
    const originalPayload = googlePayload;
    googlePayload = {};

    render(<LoginForm />);

    fireEvent.click(screen.getByText(/Sign in with Google/i));

    await waitFor(() =>
      expect(screen.getByText(/No Google credential received/i)).toBeTruthy(),
    );

    // Restore payload
    googlePayload = originalPayload;
  });
});
