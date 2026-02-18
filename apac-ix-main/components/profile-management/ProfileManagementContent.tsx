'use client';

import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';
import { ProfileHeader } from '@/components/profile-management/ProfileHeader';
import { ProfileTabs } from '@/components/profile-management/ProfileTabs';
import { PersonalInfoSection } from '@/components/profile-management/personal-tab/PersonalInfoSection';
import { EmploymentHistory } from '@/components/profile-management/personal-tab/EmploymentHistory';
import { Education } from '@/components/profile-management/personal-tab/Education';
import { SocialLinksSection } from '@/components/profile-management/personal-tab/SocialLinksSection';
import { WelcomeBanner } from '@/components/auth/WelcomeBanner';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { profileApi } from '@/lib/api';
import { isApiSuccess } from '@/lib/types';

// Expertise & Interest Tab Components
import { SkillsSection } from './expertise-interest-tab/SkillsSection';
import { InnovationAreasSection } from './expertise-interest-tab/InnovationAreasSection';
import { Certifications } from './expertise-interest-tab/Certifications';

// Collaboration Tab Components
import { CollaborationInterestsSection } from './collaboration-tab/CollaborationInterestsSection';
import { IndustryFocusSection } from './collaboration-tab/IndustryFocusSection';
import { GeographicPreferencesSection } from './collaboration-tab/GeographicPreferencesSection';
import { AvailabilitySection } from './collaboration-tab/AvailabilitySection';

// Privacy & Settings Tab Components
import { PrivacySettingsSection } from './privacy-settings-tab/PrivacySettingsSection';

export function ProfileManagementContent() {
  const [activeTab, setActiveTab] = useState('personal');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCompletionBanner, setShowCompletionBanner] = useState(false);

  // Use Zustand store for data
  const { replaceAllData } = useProfileStore();

  // Initialize profile data from API1
  useEffect(() => {
    async function initializeProfile() {
      try {
        setError(null);

        // Get auth token - required for profile management
        const authToken = Cookies.get('auth_token');

        if (!authToken) {
          setError(
            'Authentication required. Please log in to view your profile.',
          );
          setIsLoading(false);
          return;
        }

        try {
          const response = await profileApi.getCurrentUserProfile(authToken);

          if (isApiSuccess(response)) {
            // Successfully fetched from API - populate store
            replaceAllData(response.data);

            // Check if user just completed onboarding (came from onboarding flow)
            const justCompletedOnboarding = sessionStorage.getItem(
              'just_completed_onboarding',
            );
            if (justCompletedOnboarding === 'true') {
              setShowCompletionBanner(true);
              sessionStorage.removeItem('just_completed_onboarding');
            }
          } else {
            throw new Error(response.message || 'Failed to load profile data');
          }
        } catch (apiError) {
          console.error('Failed to fetch profile from API:', apiError);

          // If API fails due to auth, clear token and show error
          if (apiError instanceof Error && apiError.message.includes('401')) {
            localStorage.removeItem('auth_token');
            setError('Session expired. Please log in again.');
          } else {
            setError(
              'Failed to load profile data. Please check your connection and try again.',
            );
          }
        }
      } catch (error) {
        console.error('Failed to initialize profile:', error);
        setError('Failed to load profile data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }

    void initializeProfile();
  }, [replaceAllData]);

  // Show loading state while initializing profile
  if (isLoading) {
    return (
      <div className='min-h-screen bg-gray-50'>
        <div className='container mx-auto max-w-6xl px-4 py-8'>
          <div className='flex min-h-[50vh] items-center justify-center'>
            <div className='text-center'>
              <div className='mx-auto mb-4 size-12 animate-spin rounded-full border-b-2 border-purple-600'></div>
              <p className='text-gray-600'>Loading your profile...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if something went wrong
  if (error) {
    return (
      <div className='min-h-screen bg-gray-50'>
        <div className='container mx-auto max-w-6xl px-4 py-8'>
          <div className='flex min-h-[50vh] items-center justify-center'>
            <div className='text-center'>
              <div className='mx-auto mb-4 size-12 rounded-full bg-red-100 p-3'>
                <svg
                  className='size-6 text-red-600'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 15.5c-.77.833.192 2.5 1.732 2.5z'
                  />
                </svg>
              </div>
              <h3 className='mb-2 text-lg font-medium text-gray-900'>
                Profile Error
              </h3>
              <p className='text-gray-600'>{error}</p>
              <button
                onClick={() => window.location.reload()}
                className='mt-4 rounded-md bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700'
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='container mx-auto max-w-6xl px-4 py-8'>
        {/* Completion Banner */}
        {showCompletionBanner && <WelcomeBanner type='completed' />}

        {/* Breadcrumb */}
        <DynamicBreadcrumb currentLabel='Profile Management' />

        {/* Page Title */}
        <div className='mb-6'>
          <h1 className='pt-5 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl'>
            Profile Management
          </h1>
          <p className='mt-1.5 text-base text-muted-foreground sm:text-lg md:text-xl lg:text-2xl'>
            View and edit your profile information visible to other members of
            the platform
          </p>
        </div>

        {/* Profile Header */}
        <ProfileHeader />

        {/* Tabs */}
        <div className='mt-6'>
          <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Tab Content */}
        <div className='mt-6 space-y-6'>
          {activeTab === 'personal' && (
            <>
              <PersonalInfoSection />
              <SocialLinksSection />
              <EmploymentHistory />
              <Education />
            </>
          )}

          {activeTab === 'expertise' && (
            <>
              <SkillsSection />
              <InnovationAreasSection />
              <Certifications />
              {/* <PotentialMatchesSection matches={[]} /> */}
            </>
          )}

          {activeTab === 'collaboration' && (
            <>
              <CollaborationInterestsSection />
              <IndustryFocusSection />
              <GeographicPreferencesSection />
              <AvailabilitySection />
            </>
          )}

          {activeTab === 'privacy' && <PrivacySettingsSection />}
        </div>
      </div>

      {/* Modals */}
    </div>
  );
}
