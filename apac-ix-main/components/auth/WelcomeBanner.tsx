'use client';

import { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { X, Sparkles, ArrowRight } from 'lucide-react';

interface WelcomeBannerProps {
  type: 'returning' | 'completed';
  userName?: string;
}

export function WelcomeBanner({ type, userName }: WelcomeBannerProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check localStorage to see if banner was already dismissed
    const storageKey =
      type === 'returning'
        ? 'welcome_banner_returning_dismissed'
        : 'welcome_banner_completed_dismissed';

    const dismissed = localStorage.getItem(storageKey);

    if (!dismissed) {
      setIsVisible(true);
    } else {
      // Check if it was dismissed more than 24 hours ago
      const dismissedTime = parseInt(dismissed, 10);
      const now = Date.now();
      const hoursSinceDismissed = (now - dismissedTime) / (1000 * 60 * 60);

      if (hoursSinceDismissed > 24) {
        // Show again after 24 hours
        localStorage.removeItem(storageKey);
        setIsVisible(true);
      }
    }
  }, [type]);

  const handleDismiss = () => {
    setIsDismissed(true);
    setIsVisible(false);

    // Store dismissal in localStorage with timestamp
    const storageKey =
      type === 'returning'
        ? 'welcome_banner_returning_dismissed'
        : 'welcome_banner_completed_dismissed';

    localStorage.setItem(storageKey, Date.now().toString());
  };

  if (!isVisible || isDismissed) {
    return null;
  }

  if (type === 'returning') {
    return (
      <Alert className='relative mb-6 border-blue-200 bg-blue-50'>
        <Sparkles className='size-4 text-blue-600' />
        <AlertDescription className='pr-8 text-blue-900'>
          <strong>Welcome back{userName ? `, ${userName}` : ''}!</strong>{' '}
          Let&apos;s complete setting up your profile. We&apos;ve cleared any
          previous progress so you can start fresh.
        </AlertDescription>
        <Button
          variant='ghost'
          size='sm'
          className='absolute right-2 top-2 size-6 p-0 text-blue-600 hover:text-blue-900'
          onClick={handleDismiss}
        >
          <X className='size-4' />
        </Button>
      </Alert>
    );
  }

  if (type === 'completed') {
    return (
      <Alert className='relative mb-6 border-green-200 bg-green-50'>
        <div className='flex items-start justify-between'>
          <div className='flex items-start gap-3'>
            <Sparkles className='mt-0.5 size-5 text-green-600' />
            <div className='flex-1'>
              <AlertDescription className='text-green-900'>
                <strong className='block text-base'>Congratulations! 🎉</strong>
                <span className='mt-1 block'>
                  Your profile setup is complete. You now have full access to
                  all platform features.
                </span>
                <span className='mt-2 flex items-center gap-1 text-sm font-medium'>
                  Explore your profile
                  <ArrowRight className='size-3' />
                </span>
              </AlertDescription>
            </div>
          </div>
          <Button
            variant='ghost'
            size='sm'
            className='size-6 p-0 text-green-600 hover:text-green-900'
            onClick={handleDismiss}
          >
            <X className='size-4' />
          </Button>
        </div>
      </Alert>
    );
  }

  return null;
}
