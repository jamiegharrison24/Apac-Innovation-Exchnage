// components/news/ShareButton.tsx

/*

This component is responsible for displaying a share button that allows users to share the article on various platforms.

*/

// Imports

'use client';

import { useState, useEffect } from 'react';
import { Share2, Copy, Check } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/ui';

// Types
interface ShareButtonProps {
  className?: string;
  url?: string;
  iconOnly?: boolean;
}

export default function ShareButton({
  className,
  url,
  iconOnly = false,
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState('');

  useEffect(() => {
    setCurrentUrl(url || window.location.href);
  }, [url]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant='ghost'
            size={iconOnly ? 'icon' : 'sm'}
            // Fix: Wrap the async function call in a void-returning arrow function
            onClick={() => {
              void handleCopyLink();
            }}
            className={cn(
              'text-muted-foreground transition-colors hover:text-foreground',
              className,
            )}
            aria-label='Share this article'
          >
            {copied ? (
              <>
                {!iconOnly && <span>Copied!</span>}
                <Check className={cn('size-4', iconOnly ? '' : 'ml-1.5')} />
              </>
            ) : (
              <>
                {!iconOnly && <span>Share</span>}
                {iconOnly ? (
                  <Share2 className='size-4' />
                ) : (
                  <Copy className='ml-1.5 size-4' />
                )}
              </>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{copied ? 'Copied to clipboard!' : 'Copy link to clipboard'}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
