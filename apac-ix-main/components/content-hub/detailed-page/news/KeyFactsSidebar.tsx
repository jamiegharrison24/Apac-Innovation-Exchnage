// compnents/news/KeyFactsSidebar.tsx

'use client';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils/ui';
import { Button } from '@/components/ui/button';
import { useState, useRef, useEffect } from 'react';

interface Fact {
  content: string;
}

interface KeyFactsSidebarProps {
  facts: Fact[];
  isAIGenerated?: boolean;
  className?: string;
}

export default function KeyFactsSidebar({
  facts,
  isAIGenerated = true,
  className,
}: KeyFactsSidebarProps) {
  const [hasAnimated, setHasAnimated] = useState(false);
  const factsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentFactsRef = factsRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    if (currentFactsRef) {
      observer.observe(currentFactsRef);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={factsRef}
      className={cn(
        'rounded-lg border border-blue-100 bg-blue-50 p-5 dark:border-slate-800 dark:bg-slate-900',
        // Only apply animation class if it hasn't animated yet
        hasAnimated &&
          'duration-700 animate-in fade-in-0 slide-in-from-right-8',
        className,
      )}
    >
      <div className='mb-3 flex items-center justify-between'>
        <h3 className='text-lg font-bold text-slate-800 dark:text-slate-200'>
          Key Facts
        </h3>
        {isAIGenerated && (
          <div className='flex items-center rounded-full bg-purple-100 px-2 py-0.5 dark:bg-purple-900/40'>
            <Sparkles className='mr-1 size-3 text-purple-600 dark:text-purple-400' />
            <span className='text-xs font-medium text-purple-600 dark:text-purple-400'>
              AI Generated
            </span>
          </div>
        )}
      </div>

      <ul className='space-y-2'>
        {facts.map((fact, index) => (
          <li
            key={index}
            className='flex items-start gap-3'
            style={{
              animationDelay: `${index * 150}ms`,
              // Only apply animation if it hasn't animated yet
              animation: hasAnimated
                ? `fadeSlideIn 0.5s ease-out ${index * 150}ms both`
                : 'none',
            }}
          >
            <span className='mt-2 size-2 shrink-0 rounded-full bg-blue-500' />
            <span className='text-sm text-slate-700 dark:text-slate-300'>
              {fact.content}
            </span>
          </li>
        ))}
      </ul>

      <div className='mt-4 flex items-center justify-between'>
        <Button
          variant='outline'
          size='sm'
          className='border-purple-600 text-purple-600 hover:bg-purple-50 dark:border-purple-400 dark:text-purple-400 dark:hover:bg-purple-950/50'
        >
          <Sparkles className='mr-1.5 size-3.5' />
          Regenerate
        </Button>

        <Button variant='ghost' size='sm' className='text-slate-500'>
          How was this generated?
        </Button>
      </div>
    </div>
  );
}
