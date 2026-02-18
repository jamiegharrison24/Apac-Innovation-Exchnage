'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  PublicProfile,
  SimilarProfile,
  BackendSkillExchangeMatch,
} from '@/lib/types/profile';
import { createPublicProfile } from '@/lib/profile/utils';
import { profileApi } from '@/lib/api';
import { ProfileHeader } from '@/components/profile/header/ProfileHeader';
import { ProfileContent } from '@/components/profile/content/ProfileContent';
import { CollaborationSection } from '@/components/profile/content/CollaborationSection';
import { SimilarProfiles } from '@/components/profile/side-bar/SimilarProfiles';
import { SkillExchangeMatches } from '@/components/profile/side-bar/SkillExchangeMatches';
import { ProfileAccessError } from '@/components/profile/ProfileAccessError';
import { DynamicBreadcrumb } from '@/components/navigation/DynamicBreadcrumb';

interface PublicProfilePageProps {
  userId: string;
}

interface ProfileData {
  profile: PublicProfile;
  similarProfiles: SimilarProfile[];
  skillExchange: {
    peopleWhoNeedYourSkills: BackendSkillExchangeMatch[];
    peopleWhoHaveSkillsYouNeed: BackendSkillExchangeMatch[];
  };
}

export function PublicProfilePage({ userId }: PublicProfilePageProps) {
  const [data, setData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function fetchProfileData() {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch main profile data using the API
        const profileResponse = await profileApi.getPublicProfile(userId);

        if (!profileResponse.success) {
          setError(profileResponse.message || 'Profile not found');
          return;
        }

        const publicProfile = createPublicProfile(profileResponse.data);

        // Fetch similar profiles and skill exchange data in parallel
        const [similarResponse, skillExchangeResponse] =
          await Promise.allSettled([
            profileApi.getSimilarProfiles(userId),
            profileApi.getSkillExchangeMatches(userId),
          ]);

        let similarProfiles: SimilarProfile[] = [];
        let skillExchange = {
          peopleWhoNeedYourSkills: [] as BackendSkillExchangeMatch[],
          peopleWhoHaveSkillsYouNeed: [] as BackendSkillExchangeMatch[],
        };

        // Handle similar profiles response
        if (
          similarResponse.status === 'fulfilled' &&
          similarResponse.value.success
        ) {
          similarProfiles = similarResponse.value.data || [];
        } else if (similarResponse.status === 'rejected') {
          console.warn(
            'Failed to fetch similar profiles:',
            similarResponse.reason,
          );
        }

        // Handle skill exchange response
        if (
          skillExchangeResponse.status === 'fulfilled' &&
          skillExchangeResponse.value.success
        ) {
          skillExchange = skillExchangeResponse.value.data || skillExchange;
        } else if (skillExchangeResponse.status === 'rejected') {
          console.warn(
            'Failed to fetch skill exchange matches:',
            skillExchangeResponse.reason,
          );
        }

        setData({
          profile: publicProfile,
          similarProfiles,
          skillExchange,
        });
      } catch (err) {
        console.error('Error fetching profile data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    }

    void fetchProfileData();
  }, [userId]);

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-gray-50'>
        <div className='flex flex-col items-center space-y-4'>
          <Loader2 className='size-8 animate-spin text-indigo-600' />
          <p className='text-sm text-gray-600'>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ProfileAccessError error={error} currentPath={`/profile/${userId}`} />
    );
  }

  if (!data) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-gray-50'>
        <div className='text-center'>
          <p className='text-gray-600'>No profile data available</p>
          <Button
            className='mt-4'
            onClick={() => router.push('/profile/discover')}
          >
            Browse Profiles
          </Button>
        </div>
      </div>
    );
  }

  return (
    <main className='min-h-screen bg-gray-50'>
      {/* Sign In Promo Banner for Unauthenticated Users */}
      <div className='container mx-auto space-y-8 px-4 py-8'>
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className='mb-6 w-full max-w-6xl'
        >
          <DynamicBreadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Profile Discovery', href: '/profile/discover' },
              {
                label:
                  data.profile.displayName ||
                  `${data.profile.firstName} ${data.profile.lastName}`,
                href: `/profile/${userId}`,
                active: true,
              },
            ]}
          />
        </motion.div>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <ProfileHeader profile={data.profile} />
        </motion.div>

        {/* Content Sections */}
        <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
          {/* Main Content - Collaboration & Profile Content */}
          <div className='space-y-8 lg:col-span-2'>
            {/* Collaboration Section - separate from ProfileContent */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <CollaborationSection profile={data.profile} />
            </motion.div>

            {/* Profile Content Section - includes About, Skills, Languages, Experience, Education, Certifications */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <ProfileContent profile={data.profile} />
            </motion.div>
          </div>

          {/* Sidebar - Profile Overview, Similar Profiles, Skill Exchange */}
          <div className='space-y-8'>
            {/* Similar Profiles */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.25 }}
            >
              <SimilarProfiles
                profiles={data.similarProfiles}
                onProfileClick={(profileId: string) =>
                  router.push(`/profile/${profileId}`)
                }
                profileName={data.profile.fullName}
              />
            </motion.div>

            {/* Skill Exchange Opportunities */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.35 }}
            >
              <SkillExchangeMatches
                matches={data.skillExchange}
                onProfileClick={(profileId: string) =>
                  router.push(`/profile/${profileId}`)
                }
                profileName={data.profile.fullName}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </main>
  );
}
