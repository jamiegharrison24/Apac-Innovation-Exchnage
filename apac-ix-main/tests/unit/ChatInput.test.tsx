import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChatInput } from '../../components/chat/ChatInput';
import '@testing-library/jest-dom';

describe('ChatInput', () => {
  const mockOnSendMessage = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders input field and send button', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    expect(
      screen.getByPlaceholderText(/ask me about technical skills/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /send message/i }),
    ).toBeInTheDocument();
  });

  it('updates input value when typing', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);
    fireEvent.change(input, { target: { value: 'Hello world' } });

    expect(input).toHaveValue('Hello world');
  });

  it('sends message when send button is clicked', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);
    const sendButton = screen.getByRole('button', { name: /send message/i });

    fireEvent.change(input, { target: { value: 'Hello world' } });
    fireEvent.click(sendButton);

    expect(mockOnSendMessage).toHaveBeenCalledWith('Hello world');
    expect(input).toHaveValue('');
  });

  it('sends message when Enter key is pressed', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);

    fireEvent.change(input, { target: { value: 'Hello world' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

    expect(mockOnSendMessage).toHaveBeenCalledWith('Hello world');
    expect(input).toHaveValue('');
  });

  it('does not send message when Shift+Enter is pressed', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);

    fireEvent.change(input, { target: { value: 'Hello world' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter', shiftKey: true });

    expect(mockOnSendMessage).not.toHaveBeenCalled();
    expect(input).toHaveValue('Hello world');
  });

  it('does not send empty message', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);
    const sendButton = screen.getByRole('button', { name: /send message/i });

    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(sendButton);

    expect(mockOnSendMessage).not.toHaveBeenCalled();
  });

  it('disables input and button when disabled', () => {
    render(<ChatInput isDisabled={true} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);
    const sendButton = screen.getByRole('button', { name: /send message/i });

    expect(input).toBeDisabled();
    expect(sendButton).toBeDisabled();
  });

  it('shows character count', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);
    fireEvent.change(input, { target: { value: 'Hello' } });

    expect(screen.getByText('5/500 characters')).toBeInTheDocument();
  });

  it('shows warning when approaching character limit', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);
    const longText = 'a'.repeat(450);
    fireEvent.change(input, { target: { value: longText } });

    const charCount = screen.getByText('450/500 characters');
    expect(charCount).toHaveClass('text-amber-500');
  });

  it('shows error when exceeding character limit', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);
    const longText = 'a'.repeat(490);
    fireEvent.change(input, { target: { value: longText } });

    const charCount = screen.getByText('490/500 characters');
    expect(charCount).toHaveClass('text-red-500');
  });

  it('enforces maximum character limit', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);

    // Test that maxLength attribute is set
    expect(input).toHaveAttribute('maxLength', '500');

    // Test that the character count display shows the limit
    expect(screen.getByText(/\/500 characters/)).toBeInTheDocument();
  });

  it('shows help text', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    expect(screen.getByText('Press Enter to send')).toBeInTheDocument();
  });

  it('auto-resizes textarea', () => {
    render(<ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />);

    const input = screen.getByPlaceholderText(/ask me about technical skills/i);
    const originalHeight = input.style.height;

    fireEvent.change(input, { target: { value: 'Line 1\nLine 2\nLine 3' } });

    // The height should have changed due to auto-resize
    expect(input.style.height).not.toBe(originalHeight);
  });

  it('applies correct CSS classes', () => {
    const { container } = render(
      <ChatInput isDisabled={false} onSendMessage={mockOnSendMessage} />,
    );

    const input = container.querySelector('textarea');
    expect(input).toHaveClass('flex-1', 'resize-none', 'rounded-lg');

    const sendButton = container.querySelector('button');
    expect(sendButton).toHaveClass('shrink-0', 'bg-gradient-to-r');
  });
});
