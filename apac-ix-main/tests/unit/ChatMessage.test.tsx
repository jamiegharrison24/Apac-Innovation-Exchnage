import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChatMessage } from '../../components/chat/ChatMessage';
import '@testing-library/jest-dom';

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: 'div',
  },
}));

// Mock react-markdown
jest.mock('react-markdown', () => {
  return function MockReactMarkdown({ children }: { children: string }) {
    return <div data-testid='markdown-content'>{children}</div>;
  };
});

// Mock remark-gfm
jest.mock('remark-gfm', () => ({}));

describe('ChatMessage', () => {
  const mockOnRetry = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders user message', () => {
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: new Date('2023-01-01T10:00:00Z'),
      status: 'sent' as const,
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    expect(screen.getByText('Hello world')).toBeInTheDocument();
    // Check that time is rendered (format may vary by timezone)
    const timeElement = screen.getByText(/\d{1,2}:\d{2}/);
    expect(timeElement).toBeInTheDocument();
  });

  it('renders assistant message', () => {
    const message = {
      id: '2',
      role: 'assistant' as const,
      content: 'How can I help you?',
      timestamp: new Date('2023-01-01T10:01:00Z'),
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    expect(screen.getByText('How can I help you?')).toBeInTheDocument();
    // Check that time is rendered (format may vary by timezone)
    const timeElement = screen.getByText(/\d{1,2}:\d{2}/);
    expect(timeElement).toBeInTheDocument();
  });

  it('applies correct styling for user message', () => {
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: new Date('2023-01-01T10:00:00Z'),
      status: 'sent' as const,
    };

    const { container } = render(
      <ChatMessage message={message} onRetry={mockOnRetry} />,
    );

    const messageDiv = container.querySelector('div > div > div');
    expect(messageDiv).toHaveClass(
      'bg-gradient-to-r',
      'from-purple-600',
      'to-indigo-600',
      'text-white',
    );
  });

  it('applies correct styling for assistant message', () => {
    const message = {
      id: '2',
      role: 'assistant' as const,
      content: 'How can I help you?',
      timestamp: new Date('2023-01-01T10:01:00Z'),
    };

    const { container } = render(
      <ChatMessage message={message} onRetry={mockOnRetry} />,
    );

    const messageDiv = container.querySelector('div > div > div');
    expect(messageDiv).toHaveClass(
      'border',
      'border-gray-200',
      'bg-white',
      'text-gray-800',
    );
  });

  it('shows sending status for user message', () => {
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: new Date('2023-01-01T10:00:00Z'),
      status: 'sending' as const,
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    expect(screen.getByTestId('loader')).toBeInTheDocument();
  });

  it('shows sent status for user message', () => {
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: new Date('2023-01-01T10:00:00Z'),
      status: 'sent' as const,
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    expect(screen.getByTestId('check-circle')).toBeInTheDocument();
  });

  it('shows retry button for failed user message', () => {
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: new Date('2023-01-01T10:00:00Z'),
      status: 'error' as const,
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    const retryButton = screen.getByRole('button', {
      name: /retry sending message/i,
    });
    expect(retryButton).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('calls onRetry when retry button is clicked', () => {
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: new Date('2023-01-01T10:00:00Z'),
      status: 'error' as const,
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    const retryButton = screen.getByRole('button', {
      name: /retry sending message/i,
    });
    fireEvent.click(retryButton);

    expect(mockOnRetry).toHaveBeenCalledWith('1');
  });

  it('handles string timestamp', () => {
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: '2023-01-01T10:00:00Z',
      status: 'sent' as const,
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    // Check that time is rendered (format may vary by timezone)
    const timeElement = screen.getByText(/\d{1,2}:\d{2}/);
    expect(timeElement).toBeInTheDocument();
  });

  it('handles Date timestamp', () => {
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: new Date('2023-01-01T10:00:00Z'),
      status: 'sent' as const,
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    // Check that time is rendered (format may vary by timezone)
    const timeElement = screen.getByText(/\d{1,2}:\d{2}/);
    expect(timeElement).toBeInTheDocument();
  });

  it('renders markdown content', () => {
    const message = {
      id: '1',
      role: 'assistant' as const,
      content: '**Bold text** and *italic text*',
      timestamp: new Date('2023-01-01T10:00:00Z'),
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    expect(screen.getByTestId('markdown-content')).toBeInTheDocument();
    expect(screen.getByTestId('markdown-content')).toHaveTextContent(
      '**Bold text** and *italic text*',
    );
  });

  it('does not show status indicators for assistant messages', () => {
    const message = {
      id: '2',
      role: 'assistant' as const,
      content: 'How can I help you?',
      timestamp: new Date('2023-01-01T10:01:00Z'),
    };

    render(<ChatMessage message={message} onRetry={mockOnRetry} />);

    expect(screen.queryByTestId('loader')).not.toBeInTheDocument();
    expect(screen.queryByTestId('check-circle')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /retry/i }),
    ).not.toBeInTheDocument();
  });

  it('applies correct layout classes', () => {
    const userMessage = {
      id: '1',
      role: 'user' as const,
      content: 'Hello world',
      timestamp: new Date('2023-01-01T10:00:00Z'),
      status: 'sent' as const,
    };

    const { container: userContainer } = render(
      <ChatMessage message={userMessage} onRetry={mockOnRetry} />,
    );
    const userDiv = userContainer.querySelector('div');
    expect(userDiv).toHaveClass('justify-end');

    const assistantMessage = {
      id: '2',
      role: 'assistant' as const,
      content: 'How can I help you?',
      timestamp: new Date('2023-01-01T10:01:00Z'),
    };

    const { container: assistantContainer } = render(
      <ChatMessage message={assistantMessage} onRetry={mockOnRetry} />,
    );
    const assistantDiv = assistantContainer.querySelector('div');
    expect(assistantDiv).toHaveClass('justify-start');
  });
});
