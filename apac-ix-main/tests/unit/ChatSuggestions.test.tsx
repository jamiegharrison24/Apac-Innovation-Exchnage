import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  ChatSuggestions,
  SuggestionChip,
} from '../../components/chat/ChatSuggestions';
import '@testing-library/jest-dom';

describe('SuggestionChip', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders suggestion text', () => {
    render(
      <SuggestionChip text='Frontend Development' onClick={mockOnClick} />,
    );

    expect(screen.getByText('Frontend Development')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    render(
      <SuggestionChip text='Frontend Development' onClick={mockOnClick} />,
    );

    const chip = screen.getByText('Frontend Development');
    fireEvent.click(chip);

    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('applies correct CSS classes', () => {
    const { container } = render(
      <SuggestionChip text='Frontend Development' onClick={mockOnClick} />,
    );

    const button = container.querySelector('button');
    expect(button).toHaveClass(
      'flex',
      'h-8',
      'min-w-[110px]',
      'items-center',
      'justify-center',
      'rounded-full',
      'border',
      'border-purple-200',
      'bg-white',
      'px-3',
      'py-1.5',
      'text-xs',
      'font-medium',
      'text-purple-700',
      'shadow-sm',
      'transition-all',
      'hover:border-purple-300',
      'hover:bg-purple-100',
    );
  });
});

describe('ChatSuggestions', () => {
  const mockOnSuggestionClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all suggestion chips', () => {
    render(<ChatSuggestions onSuggestionClick={mockOnSuggestionClick} />);

    expect(screen.getByText('Frontend Development')).toBeInTheDocument();
    expect(screen.getByText('Marketing')).toBeInTheDocument();
    expect(screen.getByText('Business Strategy')).toBeInTheDocument();
    expect(screen.getByText('Machine Learning')).toBeInTheDocument();
  });

  it('calls onSuggestionClick with correct query when chip is clicked', () => {
    render(<ChatSuggestions onSuggestionClick={mockOnSuggestionClick} />);

    const frontendChip = screen.getByText('Frontend Development');
    fireEvent.click(frontendChip);

    expect(mockOnSuggestionClick).toHaveBeenCalledWith(
      'I need help with Frontend Development',
    );
  });

  it('calls onSuggestionClick with correct query for each chip', () => {
    render(<ChatSuggestions onSuggestionClick={mockOnSuggestionClick} />);

    const marketingChip = screen.getByText('Marketing');
    fireEvent.click(marketingChip);
    expect(mockOnSuggestionClick).toHaveBeenCalledWith(
      'Resources for Marketing',
    );

    const businessChip = screen.getByText('Business Strategy');
    fireEvent.click(businessChip);
    expect(mockOnSuggestionClick).toHaveBeenCalledWith(
      'Tell me about Business Strategy',
    );

    const mlChip = screen.getByText('Machine Learning');
    fireEvent.click(mlChip);
    expect(mockOnSuggestionClick).toHaveBeenCalledWith(
      'I want to learn Machine Learning',
    );
  });

  it('applies correct container CSS classes', () => {
    const { container } = render(
      <ChatSuggestions onSuggestionClick={mockOnSuggestionClick} />,
    );

    const suggestionsContainer = container.querySelector('div');
    expect(suggestionsContainer).toHaveClass(
      'flex',
      'flex-wrap',
      'gap-2',
      'px-4',
      'py-2',
    );
  });

  it('renders correct number of suggestions', () => {
    render(<ChatSuggestions onSuggestionClick={mockOnSuggestionClick} />);

    const chips = screen.getAllByRole('button');
    expect(chips).toHaveLength(4);
  });

  it('handles multiple clicks on same chip', () => {
    render(<ChatSuggestions onSuggestionClick={mockOnSuggestionClick} />);

    const frontendChip = screen.getByText('Frontend Development');
    fireEvent.click(frontendChip);
    fireEvent.click(frontendChip);
    fireEvent.click(frontendChip);

    expect(mockOnSuggestionClick).toHaveBeenCalledTimes(3);
    expect(mockOnSuggestionClick).toHaveBeenCalledWith(
      'I need help with Frontend Development',
    );
  });

  it('handles clicks on different chips', () => {
    render(<ChatSuggestions onSuggestionClick={mockOnSuggestionClick} />);

    const frontendChip = screen.getByText('Frontend Development');
    const marketingChip = screen.getByText('Marketing');

    fireEvent.click(frontendChip);
    fireEvent.click(marketingChip);

    expect(mockOnSuggestionClick).toHaveBeenCalledTimes(2);
    expect(mockOnSuggestionClick).toHaveBeenNthCalledWith(
      1,
      'I need help with Frontend Development',
    );
    expect(mockOnSuggestionClick).toHaveBeenNthCalledWith(
      2,
      'Resources for Marketing',
    );
  });
});
