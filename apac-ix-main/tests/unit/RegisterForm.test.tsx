import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RegisterForm } from '../../components/auth/RegisterForm';
import '@testing-library/jest-dom';

// Mock next/navigation
const pushMock = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

// Mock AuthContext
const registerMock = jest.fn();
const mockAuthContext = {
  register: registerMock,
  isAuthenticated: false,
  isLoading: false,
};

jest.mock('../../components/auth/AuthContext', () => ({
  useAuth: () => mockAuthContext,
}));

// Mock VerificationWaitModal
jest.mock('../../components/auth/VerificationWaitModal', () => ({
  VerificationWaitModal: ({ open, onClose, userEmail }: any) =>
    open ? (
      <div data-testid='verification-modal'>
        <p>Please verify your email: {userEmail}</p>
        <button onClick={onClose}>Close</button>
      </div>
    ) : null,
}));

// Mock UI components
jest.mock('../../components/ui/alert', () => ({
  Alert: ({ children, variant }: any) => (
    <div
      data-testid='alert'
      className={variant === 'destructive' ? 'error' : ''}
    >
      {children}
    </div>
  ),
  AlertDescription: ({ children }: any) => (
    <div data-testid='alert-description'>{children}</div>
  ),
}));

describe('RegisterForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset auth context
    mockAuthContext.isAuthenticated = false;
    mockAuthContext.isLoading = false;
  });

  it('renders the registration form', () => {
    render(<RegisterForm />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /register/i }),
    ).toBeInTheDocument();
  });

  it('shows loading state when auth is loading', () => {
    mockAuthContext.isLoading = true;
    render(<RegisterForm />);
    // Check for the loading spinner by looking for the SVG element
    const loadingSpinner = document.querySelector('svg[class*="animate-spin"]');
    expect(loadingSpinner).toBeInTheDocument();
  });

  it('does not render form when user is authenticated', () => {
    mockAuthContext.isAuthenticated = true;
    render(<RegisterForm />);
    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
  });

  it('validates password match', async () => {
    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'different123' },
    });

    // Submit the form
    const form =
      screen.getByRole('form') ||
      screen.getByRole('button', { name: /register/i }).closest('form');
    fireEvent.submit(form || screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
    });

    expect(registerMock).not.toHaveBeenCalled();
  });

  it('validates password length', async () => {
    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'short' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'short' },
    });
    fireEvent.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/password must be at least 8 characters long/i),
      ).toBeInTheDocument();
    });

    expect(registerMock).not.toHaveBeenCalled();
  });

  it('shows error when registration fails', async () => {
    registerMock.mockResolvedValueOnce({
      success: false,
      message: 'Email already exists',
    });

    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(screen.getByText(/email already exists/i)).toBeInTheDocument();
    });
  });

  it('shows verification modal on successful registration', async () => {
    registerMock.mockResolvedValueOnce({ success: true });

    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(screen.getByTestId('verification-modal')).toBeInTheDocument();
      expect(
        screen.getByText(/please verify your email: test@example.com/i),
      ).toBeInTheDocument();
    });

    // Form should be cleared
    expect(screen.getByLabelText(/email/i)).toHaveValue('');
    expect(screen.getByLabelText(/^password/i)).toHaveValue('');
    expect(screen.getByLabelText(/confirm password/i)).toHaveValue('');
  });

  it('handles unexpected errors', async () => {
    registerMock.mockRejectedValueOnce(new Error('Network error'));

    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /register/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/an unexpected error occurred/i),
      ).toBeInTheDocument();
    });
  });

  it('disables form during loading', async () => {
    registerMock.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100)),
    );

    render(<RegisterForm />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /register/i }));

    // Check that form is disabled during loading
    expect(screen.getByLabelText(/email/i)).toBeDisabled();
    expect(screen.getByLabelText(/^password/i)).toBeDisabled();
    expect(screen.getByLabelText(/confirm password/i)).toBeDisabled();
    expect(screen.getByRole('button', { name: /registering/i })).toBeDisabled();
  });

  it('redirects authenticated users', () => {
    mockAuthContext.isAuthenticated = true;
    render(<RegisterForm />);
    expect(pushMock).toHaveBeenCalledWith('/');
  });
});
