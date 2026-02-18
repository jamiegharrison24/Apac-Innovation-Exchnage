'use client';

import { Users, ArrowLeftRight } from 'lucide-react';
import { PublicProfile } from '@/lib/types/profile';
import { createPublicProfile } from '@/lib/profile/utils';
import { ApiUserProfile } from '@/lib/types';
import { PreviewProfileHeader } from './PreviewProfileHeader';
import { PreviewPlaceholder } from './PreviewPlaceholder';
import { CollaborationSection } from '@/components/profile/content/CollaborationSection';
import { ProfileContent } from '@/components/profile/content/ProfileContent';

interface PreviewProfilePageProps {
  profile: ApiUserProfile;
}

/**
 * PreviewProfilePage Component
 *
 * Displays a user's profile in preview mode using data from Zustand store.
 * No API calls needed as profile data is passed as prop from ProfileHeader.
 */
export function PreviewProfilePage({
  profile: profileData,
}: PreviewProfilePageProps) {
  // Transform ApiUserProfile to PublicProfile with computed fields
  const profile: PublicProfile = createPublicProfile(profileData);

  if (!profile) {
    return (
      <div className='py-8 text-center'>
        <p className='text-gray-600'>Unable to load profile preview</p>
      </div>
    );
  }

  return (
    <main className='min-h-[600px] bg-gray-50'>
      <div className='container mx-auto space-y-8 px-4 py-8'>
        <PreviewProfileHeader profile={profile} />

        <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
          <div className='space-y-8 lg:col-span-2'>
            <CollaborationSection profile={profile} />
            <ProfileContent profile={profile} />
          </div>

          <div className='space-y-8'>
            <PreviewPlaceholder
              icon={Users}
              title='Similar Profiles will display here when published'
              description='Discover professionals with matching skills and interests'
            />
            <PreviewPlaceholder
              icon={ArrowLeftRight}
              title='Skill Exchange Matches will display here when published'
              description='Connect with members who need your skills or have skills you need'
            />
          </div>
        </div>
      </div>
    </main>
  );
}
