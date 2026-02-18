// components/chat/ChatInput.tsx
'use client';

import { useState, useRef } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils/ui';

interface ChatInputProps {
  isDisabled: boolean;
  onSendMessage: (message: string) => void;
}

export function ChatInput({ isDisabled, onSendMessage }: ChatInputProps) {
  const [input, setInput] = useState('');
  // TODO: Redo validation, isValid & charCount is not used
  // const [isValid, setIsValid] = useState(true);
  // const [charCount, setCharCount] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // // Validate input as user types
  // const validateInput = (value: string) => {
  //   const trimmed = value.trim();
  //   setCharCount(trimmed.length);

  //   // Simple validation for UI feedback
  //   setIsValid(trimmed.length > 0 && trimmed.length <= 500);

  //   return value;
  // };

  // Handle input changes with validation
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    // setInput(validateInput(value));
    setInput(value);

    // Auto-resize up to a certain limit
    e.target.style.height = 'auto';
    const newHeight = Math.min(e.target.scrollHeight, 150); // Max 150px height
    e.target.style.height = `${newHeight}px`;
  };

  // Handle keyboard shortcuts
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isDisabled) {
        onSendMessage(input);
        setInput('');
      }
    }
  };

  const handleSendClick = () => {
    if (input.trim() && !isDisabled) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className='border-t bg-white p-4'>
      <div className='flex space-x-2'>
        <Textarea
          ref={inputRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyPress}
          placeholder='Ask me about technical skills or business strategies...'
          className='flex-1 resize-none rounded-lg border-gray-200 transition-all focus:border-purple-400 focus:ring focus:ring-purple-100'
          maxLength={500}
          rows={1}
          aria-label='Chat message input'
          disabled={isDisabled}
        />
        <Button
          onClick={handleSendClick}
          disabled={!input.trim() || isDisabled}
          className='shrink-0 bg-gradient-to-r from-purple-600 to-indigo-600 transition-all duration-300 hover:from-purple-700 hover:to-indigo-700'
        >
          <Send className='size-4' />
          <span className='sr-only'>Send message</span>
        </Button>
      </div>
      <div className='mt-2 flex justify-between text-xs text-gray-500'>
        <span
          className={cn(
            input.length > 400 && 'text-amber-500',
            input.length > 480 && 'text-red-500',
          )}
        >
          {input.length}/500 characters
        </span>
        <span>Press Enter to send</span>
      </div>
    </div>
  );
}
