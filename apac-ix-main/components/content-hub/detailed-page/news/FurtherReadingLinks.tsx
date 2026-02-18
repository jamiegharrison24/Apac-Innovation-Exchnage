// components/news/FurtherReadingLinks.tsx

/*

This component is responsible for displaying the further reading links related to the article.
It includes a title and a list of links to other articles or resources that are relevant to the current article.
It is used to provide additional context and resources for the reader.

*/

// Imports
'use client';

import { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/ui';

// Types
interface ReadingLink {
  title: string;
  url: string;
}

interface FurtherReadingLinksProps {
  title?: string;
  links: ReadingLink[];
  className?: string;
}

export default function FurtherReadingLinks({
  title = 'Further Reading',
  links,
  className,
}: FurtherReadingLinksProps) {
  const linksRef = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    // Capture the current ref value in a stable variable
    const currentLinksRef = linksRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // When the element is in view...
        if (entry.isIntersecting) {
          setHasAnimated(true);
          // ...disconnect the observer since its job is done.
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    // Use the variable to observe the element
    if (currentLinksRef) {
      observer.observe(currentLinksRef);
    }

    // The cleanup function will run on unmount
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={linksRef}
      className={cn(
        'transition-all duration-700',
        hasAnimated ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0',
        className,
      )}
    >
      <h3 className='mb-4 text-lg font-bold'>{title}</h3>

      <ul className='space-y-2'>
        {links.map((link, index) => (
          <li
            key={index}
            className={cn(
              'transition-all duration-300 hover:translate-x-1',
              hasAnimated
                ? 'translate-x-0 opacity-100'
                : 'translate-x-4 opacity-0',
            )}
            style={{
              transitionDelay: hasAnimated ? `${index * 100}ms` : '0ms',
            }}
          >
            <Link
              href={link.url}
              className='group flex items-center text-sm text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300'
            >
              <ChevronRight
                size={18}
                className='mr-1 text-purple-500 transition-transform duration-300 group-hover:translate-x-1 dark:text-purple-400'
              />
              <span className='text-base'>{link.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
