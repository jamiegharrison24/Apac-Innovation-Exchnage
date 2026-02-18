// components/chat/ChatSuggestions.tsx
'use client';

import { SuggestionChipProps } from '@/lib/types/chat/types';

export function SuggestionChip({ text, onClick }: SuggestionChipProps) {
  return (
    <button
      onClick={onClick}
      className='flex h-8 min-w-[110px] items-center justify-center rounded-full border border-purple-200 bg-white px-3 py-1.5 text-xs font-medium text-purple-700 shadow-sm transition-all hover:border-purple-300 hover:bg-purple-100'
    >
      {text}
    </button>
  );
}

interface ChatSuggestionsProps {
  onSuggestionClick: (suggestion: string) => void;
}

export function ChatSuggestions({ onSuggestionClick }: ChatSuggestionsProps) {
  const suggestions = [
    {
      text: 'Frontend Development',
      query: 'I need help with Frontend Development',
    },
    { text: 'Marketing', query: 'Resources for Marketing' },
    { text: 'Business Strategy', query: 'Tell me about Business Strategy' },
    { text: 'Machine Learning', query: 'I want to learn Machine Learning' },
  ];

  return (
    <div className='flex flex-wrap gap-2 px-4 py-2'>
      {suggestions.map((suggestion) => (
        <SuggestionChip
          key={suggestion.text}
          text={suggestion.text}
          onClick={() => onSuggestionClick(suggestion.query)}
        />
      ))}
    </div>
  );
}
