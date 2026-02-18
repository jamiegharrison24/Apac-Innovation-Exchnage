// components/news/CommentInput.tsx

/*
This component is responsible for displaying the comment input form,
allowing users to submit their comments on the article.
*/

// Imports
'use client';

import { useState } from 'react';
import { Paperclip, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/ui';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

// Types
interface CommentInputProps {
  userAvatar?: string;
  userName?: string;
  onSubmit?: (content: string, language: 'EN' | 'CN') => void;
  className?: string;
}

export default function CommentInput({
  userAvatar,
  userName = 'User',
  onSubmit = () => {},
  className,
}: CommentInputProps) {
  const [content, setContent] = useState('');
  const [language, setLanguage] = useState<'EN' | 'CN'>('EN');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = () => {
    if (content.trim()) {
      onSubmit(content, language);
      setContent('');
    }
  };

  const initials = userName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  return (
    <div
      className={cn(
        'mb-6 rounded-lg border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900',
        className,
      )}
    >
      <div className='flex items-start space-x-3'>
        {/* User Avatar */}
        <Avatar className='size-10 shrink-0 bg-purple-100 font-medium text-purple-600'>
          <AvatarImage src={userAvatar} alt={`${userName}'s avatar`} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>

        {/* Comment Form */}
        <div className='grow'>
          <textarea
            placeholder='Share your thoughts on this article...'
            className={cn(
              'w-full resize-none rounded-lg border p-3 text-sm transition-all duration-200',
              isFocused
                ? 'border-purple-500 ring-2 ring-purple-100 dark:border-purple-500 dark:ring-purple-900'
                : 'border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 dark:border-slate-700 dark:focus:ring-purple-900',
            )}
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />

          <div className='mt-3 flex items-center justify-between'>
            {/* Attachment/Emoji Buttons */}
            <div className='flex space-x-2'>
              <button className='rounded p-1.5 text-gray-400 transition-colors duration-200 hover:text-gray-600 dark:hover:text-gray-300'>
                <Paperclip className='size-5' />
              </button>
              <button className='rounded p-1.5 text-gray-400 transition-colors duration-200 hover:text-gray-600 dark:hover:text-gray-300'>
                <Smile className='size-5' />
              </button>
            </div>

            {/* Language Toggle and Submit */}
            <div className='flex items-center space-x-2'>
              <div className='flex overflow-hidden rounded-md border border-slate-200 dark:border-slate-700'>
                <button
                  onClick={() => setLanguage('EN')}
                  className={cn(
                    'px-3 py-1 text-xs font-medium',
                    language === 'EN'
                      ? 'bg-slate-100 text-foreground dark:bg-slate-800'
                      : 'bg-white text-muted-foreground dark:bg-slate-900',
                  )}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('CN')}
                  className={cn(
                    'px-3 py-1 text-xs font-medium',
                    language === 'CN'
                      ? 'bg-slate-100 text-foreground dark:bg-slate-800'
                      : 'bg-white text-muted-foreground dark:bg-slate-900',
                  )}
                >
                  CN
                </button>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!content.trim()}
                className={cn(
                  'rounded-lg px-4 py-1.5 text-sm text-white transition-all duration-200',
                  content.trim()
                    ? 'bg-purple-600 hover:bg-purple-700 dark:bg-purple-600 dark:hover:bg-purple-700'
                    : 'cursor-not-allowed bg-purple-400 dark:bg-purple-400/70',
                )}
              >
                Comment
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
