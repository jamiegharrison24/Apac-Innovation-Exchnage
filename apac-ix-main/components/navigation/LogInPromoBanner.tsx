/**
 * LogInPromoBanner Component
 *
 * Displays a promotional banner encouraging users to log in.
 * Only visible on profile routes when user is not authenticated.
 * Features scroll detection with smooth animations.
 */

'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigation } from './NavigationContext';

interface LogInPromoBannerProps {
  className?: string;
}

function LogInPromoBannerComponent({ className = '' }: LogInPromoBannerProps) {
  const { isAuthenticated } = useNavigation();
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);

  const lastScrollY = useRef(0);
  const showTimerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Check if current route is a profile route
  const isProfileRoute = pathname.startsWith('/profile/');

  const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}`;

  // Scroll handler that detects scroll stop
  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;
    const scrollDiff = currentScrollY - lastScrollY.current;

    // Only process if scrolled more than 5px to avoid jitter
    if (Math.abs(scrollDiff) > 5) {
      // Detect scroll direction
      if (scrollDiff > 0) {
        // Scrolling down - hide immediately
        setIsVisible(false);
      }

      // Clear any pending show timer when actively scrolling
      if (showTimerRef.current) {
        clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
    }

    // Clear any existing scroll stop detection timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    // Set timer to detect when scrolling stops
    scrollTimeoutRef.current = setTimeout(() => {
      // User has stopped scrolling for 150ms, now wait 2s before showing banner
      showTimerRef.current = setTimeout(() => {
        setIsVisible(true);
      }, 2000);
    }, 150); // 150ms to detect scroll stop

    lastScrollY.current = currentScrollY;
  }, []);

  useEffect(() => {
    // Only add scroll listener if on profile route and not authenticated
    if (!isProfileRoute || isAuthenticated) {
      return;
    }

    // Initialize last scroll position
    lastScrollY.current = window.scrollY;

    // Add scroll listener with passive option for performance
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Cleanup function
    return () => {
      window.removeEventListener('scroll', handleScroll);

      // Clear all timers
      if (showTimerRef.current) {
        clearTimeout(showTimerRef.current);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleScroll, isProfileRoute, isAuthenticated]);

  // Don't render if user is authenticated or not on profile route
  if (isAuthenticated || !isProfileRoute) {
    return null;
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{
            duration: 0.3,
            ease: 'easeInOut',
          }}
          className={`w-full bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 py-2 ${className}`}
        >
          <div className='flex items-center justify-center px-4'>
            <p className='text-center text-sm text-white'>
              Log in to discover more profiles and connect with others{' '}
              <Link
                href={loginUrl}
                className='font-semibold underline transition-opacity hover:opacity-80'
              >
                Log in
              </Link>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Memoize the component to prevent unnecessary re-renders
export const LogInPromoBanner = React.memo(LogInPromoBannerComponent);
