'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthContext';
import { WelcomeBanner } from '@/components/auth/WelcomeBanner';
import { OnboardingHeader } from '@/components/onboarding/OnboardingHeader';
import type { OnboardingStep } from '@/components/onboarding/types';
import { Loader2 } from 'lucide-react';

interface OnboardingLayoutProps {
  children: ReactNode;
}

export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    getUserStatus,
    isLoading: authLoading,
  } = useAuth();
  const [isChecking, setIsChecking] = useState(true);
  const [showReturningBanner, setShowReturningBanner] = useState(false);

  useEffect(() => {
    const checkUserStatus = async () => {
      // Wait for auth to load
      if (authLoading) return;

      // Redirect if not authenticated
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }

      // Check user status
      const status = await getUserStatus();

      if (!status) {
        // If we can't get status, redirect to login
        router.push('/login');
        return;
      }

      // Check if email is verified
      if (!status.isEmailVerified) {
        // Redirect to login with proper error handling
        router.push('/login');
        return;
      }

      // Check if onboarding is already completed
      if (status.onboardingCompleted) {
        router.push('/profile-management');
        return;
      }

      // User is authenticated, verified, but hasn't completed onboarding
      // Check if they had previous onboarding data (returning user)
      const existingData = localStorage.getItem('onboarding_data');
      if (existingData) {
        // Clear old data for fresh start
        localStorage.removeItem('onboarding_data');
        setShowReturningBanner(true);
      }

      setIsChecking(false);
    };

    void checkUserStatus();
  }, [authLoading, isAuthenticated, router]); // eslint-disable-line react-hooks/exhaustive-deps

  // Determine current step based on pathname
  const getCurrentStep = (): OnboardingStep => {
    if (pathname.includes('/personal-information'))
      return 'personal-information';
    if (pathname.includes('/expertise-interest')) return 'expertise-interest';
    if (pathname.includes('/collaboration')) return 'collaboration';
    if (pathname.includes('/privacy-settings')) return 'privacy-settings';
    return 'personal-information';
  };

  // Show loading state while checking authentication
  if (authLoading || isChecking) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <div className='text-center'>
          <Loader2 className='mx-auto size-8 animate-spin text-primary' />
          <p className='mt-2 text-sm text-muted-foreground'>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen'>
      {/* Hide main navigation for onboarding */}
      <style jsx global>{`
        header {
          display: none !important;
        }
        main {
          padding: 2rem 0 2rem 0 !important;
          margin: 0 !important;
          max-width: none !important;
          container: none !important;
        }
      `}</style>
      <OnboardingHeader currentStep={getCurrentStep()} />
      <div className='container mx-auto max-w-4xl px-4'>
        {showReturningBanner && pathname.includes('/personal-information') && (
          <WelcomeBanner
            type='returning'
            userName={user?.email?.split('@')[0]}
          />
        )}
        {children}
      </div>
    </div>
  );
}
