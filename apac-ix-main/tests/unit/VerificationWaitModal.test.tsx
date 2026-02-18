import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { VerificationWaitModal } from '../../components/auth/VerificationWaitModal';
import '@testing-library/jest-dom';

// Mock next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock UI components
jest.mock('../../components/ui/dialog', () => ({
  Dialog: ({ children, open, onOpenChange }: any) =>
    open ? (
      <div data-testid='dialog' onOpenChange={onOpenChange}>
        {children}
      </div>
    ) : null,
  DialogContent: ({ children }: any) => (
    <div data-testid='dialog-content'>{children}</div>
  ),
  DialogDescription: ({ children }: any) => (
    <div data-testid='dialog-description'>{children}</div>
  ),
  DialogFooter: ({ children }: any) => (
    <div data-testid='dialog-footer'>{children}</div>
  ),
  DialogHeader: ({ children }: any) => (
    <div data-testid='dialog-header'>{children}</div>
  ),
  DialogTitle: ({ children }: any) => (
    <div data-testid='dialog-title'>{children}</div>
  ),
}));

describe('VerificationWaitModal', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders when open is true', () => {
    render(
      <VerificationWaitModal
        open={true}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    expect(screen.getByText(/verify your email/i)).toBeInTheDocument();
    expect(screen.getByText(/test@example.com/i)).toBeInTheDocument();
    expect(
      screen.getByText(/we've sent a verification link to/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/please check your inbox/i)).toBeInTheDocument();
  });

  it('does not render when open is false', () => {
    render(
      <VerificationWaitModal
        open={false}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    expect(screen.queryByTestId('dialog')).not.toBeInTheDocument();
  });

  it('shows countdown timer', () => {
    render(
      <VerificationWaitModal
        open={true}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    expect(
      screen.getByText(/redirecting to login in 10 seconds/i),
    ).toBeInTheDocument();
  });

  it('counts down and redirects after 10 seconds', async () => {
    render(
      <VerificationWaitModal
        open={true}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    // Fast-forward time
    jest.advanceTimersByTime(10000);

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('calls onClose when manual close button is clicked', () => {
    render(
      <VerificationWaitModal
        open={true}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    const closeButton = screen.getByRole('button', {
      name: /go to login now/i,
    });
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/login');
  });

  it('resets countdown when modal closes and reopens', () => {
    const { rerender } = render(
      <VerificationWaitModal
        open={true}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    // Close modal
    rerender(
      <VerificationWaitModal
        open={false}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    // Reopen modal
    rerender(
      <VerificationWaitModal
        open={true}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    expect(
      screen.getByText(/redirecting to login in 10 seconds/i),
    ).toBeInTheDocument();
  });

  it('handles missing userEmail gracefully', () => {
    render(
      <VerificationWaitModal open={true} onClose={mockOnClose} userEmail='' />,
    );

    expect(
      screen.getByText(/we've sent a verification link to/i),
    ).toBeInTheDocument();
  });

  it('shows development mode link in development', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    render(
      <VerificationWaitModal
        open={true}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    expect(screen.getByText(/development mode/i)).toBeInTheDocument();
    expect(screen.getByText(/open verification tool/i)).toBeInTheDocument();

    process.env.NODE_ENV = originalEnv;
  });

  it('does not show development mode link in production', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    render(
      <VerificationWaitModal
        open={true}
        onClose={mockOnClose}
        userEmail='test@example.com'
      />,
    );

    expect(screen.queryByText(/development mode/i)).not.toBeInTheDocument();

    process.env.NODE_ENV = originalEnv;
  });
});
