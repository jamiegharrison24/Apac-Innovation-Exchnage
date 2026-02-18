import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { WelcomeBanner } from '../../components/auth/WelcomeBanner';
import '@testing-library/jest-dom';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('WelcomeBanner', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  it('renders returning message for returning users', () => {
    render(<WelcomeBanner type='returning' userName='John Doe' />);

    expect(screen.getByText(/welcome back, john doe!/i)).toBeInTheDocument();
    expect(
      screen.getByText(/let's complete setting up your profile/i),
    ).toBeInTheDocument();
  });

  it('renders returning message without user name', () => {
    render(<WelcomeBanner type='returning' />);

    expect(screen.getByText(/welcome back!/i)).toBeInTheDocument();
    expect(
      screen.getByText(/let's complete setting up your profile/i),
    ).toBeInTheDocument();
  });

  it('renders completion message for profile completion', () => {
    render(<WelcomeBanner type='completed' userName='Jane Smith' />);

    expect(screen.getByText(/congratulations!/i)).toBeInTheDocument();
    expect(
      screen.getByText(/your profile setup is complete/i),
    ).toBeInTheDocument();
  });

  it('renders completion message without user name', () => {
    render(<WelcomeBanner type='completed' />);

    expect(screen.getByText(/congratulations!/i)).toBeInTheDocument();
    expect(
      screen.getByText(/your profile setup is complete/i),
    ).toBeInTheDocument();
  });

  it('does not render when already dismissed', () => {
    localStorageMock.getItem.mockReturnValue(Date.now().toString());

    render(<WelcomeBanner type='returning' />);

    expect(screen.queryByText(/welcome back/i)).not.toBeInTheDocument();
  });

  it('shows again after 24 hours', () => {
    const oldTime = Date.now() - 25 * 60 * 60 * 1000; // 25 hours ago
    localStorageMock.getItem.mockReturnValue(oldTime.toString());

    render(<WelcomeBanner type='returning' />);

    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
  });

  it('handles dismiss button click', () => {
    render(<WelcomeBanner type='returning' />);

    const dismissButton = screen.getByRole('button');
    fireEvent.click(dismissButton);

    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'welcome_banner_returning_dismissed',
      expect.any(String),
    );
  });

  it('applies correct styling classes for returning type', () => {
    const { container } = render(<WelcomeBanner type='returning' />);
    const alert = container.querySelector('[class*="border-blue-200"]');

    expect(alert).toBeInTheDocument();
  });

  it('applies correct styling classes for completed type', () => {
    const { container } = render(<WelcomeBanner type='completed' />);
    const alert = container.querySelector('[class*="border-green-200"]');

    expect(alert).toBeInTheDocument();
  });

  it('returns null for unknown type', () => {
    const { container } = render(<WelcomeBanner type='unknown' as any />);

    expect(container.firstChild).toBeNull();
  });
});
