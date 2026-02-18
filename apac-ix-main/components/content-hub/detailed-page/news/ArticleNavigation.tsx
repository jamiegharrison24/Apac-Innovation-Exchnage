// components/news/ArticleNavigation.tsx

/*

This component is responsible for displaying the navigation links for the article,
including the previous and next articles.

*/

// Imports
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils/ui';

// Types
interface ArticleNavigationProps {
  previousArticle?: {
    id: string;
    title: string;
  };
  nextArticle?: {
    id: string;
    title: string;
  };
  className?: string;
}

export default function ArticleNavigation({
  previousArticle,
  nextArticle,
  className,
}: ArticleNavigationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show navigation only after user has scrolled down
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsVisible(scrollPosition > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div
      className={cn(
        'mt-8 flex justify-between pt-6',
        isVisible ? 'opacity-100' : 'opacity-0',
        'transition-opacity duration-300',
        className,
      )}
    >
      {previousArticle ? (
        <Link
          href={`/news/${previousArticle.id}`}
          className='group flex items-center text-purple-600 transition-colors duration-200 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300'
          aria-label='Previous Article'
        >
          <ArrowLeft
            size={18}
            className='mr-2 transition-transform duration-200 group-hover:-translate-x-1'
          />
          <span>Previous Article</span>
        </Link>
      ) : (
        <div></div> // Empty div to maintain flex layout
      )}

      {nextArticle ? (
        <Link
          href={`/news/${nextArticle.id}`}
          className='group flex items-center text-purple-600 transition-colors duration-200 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300'
          aria-label='Next Article'
        >
          <span>Next Article</span>
          <ArrowRight
            size={18}
            className='ml-2 transition-transform duration-200 group-hover:translate-x-1'
          />
        </Link>
      ) : (
        <div></div> // Empty div to maintain flex layout
      )}
    </div>
  );
}
