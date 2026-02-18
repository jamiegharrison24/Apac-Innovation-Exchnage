// components/news/ArticleActionButtons.tsx
'use client';

import { useState, useEffect } from 'react';
// import { Bookmark, BookmarkCheck } from 'lucide-react';
import { cn } from '@/lib/utils/ui';

interface ArticleActionButtonsProps {
  articleId: string;
  initialIsBookmarked?: boolean;
}

export default function ArticleActionButtons({
  // articleId,
  initialIsBookmarked = false,
}: ArticleActionButtonsProps) {
  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // TODO: Implement actual bookmark logic here
  };

  // Base classes for buttons with enhanced animations
  const buttonBaseClasses =
    'flex items-center rounded-md border px-3 py-1.5 text-xs font-medium transition-all duration-300 transform hover:scale-105 hover:shadow-sm active:scale-95';

  return (
    <div className='flex items-center space-x-3'>
      {/* Bookmark Button - Last button to appear */}
      <button
        onClick={toggleBookmark}
        className={cn(
          buttonBaseClasses,
          isBookmarked
            ? 'border-purple-200 bg-purple-50 text-purple-600 hover:bg-purple-100 hover:shadow-purple-100/50 dark:border-purple-800 dark:bg-purple-900/50 dark:text-purple-400 dark:hover:bg-purple-900/70'
            : 'border-gray-200 text-gray-600 hover:border-purple-200 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-purple-800/50 dark:hover:bg-slate-800/80',
          mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
          'transition-all duration-500',
        )}
        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
        style={{ transitionDelay: '300ms' }}
      >
        {isBookmarked ? (
          <>
            {/* <BookmarkCheck className='mr-1.5 size-3.5 animate-pulse' /> */}
            <span className='relative'>
              Bookmarked
              <span className='absolute -right-1 -top-1 flex size-2'>
                <span className='absolute inline-flex size-full animate-ping rounded-full bg-purple-400 opacity-75'></span>
                <span className='relative inline-flex size-2 rounded-full bg-purple-500'></span>
              </span>
            </span>
          </>
        ) : (
          <>
            {/* <Bookmark className='mr-1.5 size-3.5 transition-transform duration-300 group-hover:translate-y-[-2px]' /> */}
            Bookmark
          </>
        )}
      </button>
    </div>
  );
}
