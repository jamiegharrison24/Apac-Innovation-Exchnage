'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { SimilarProfile, DiscoverProfile } from '@/lib/types/profile';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Users, ArrowRight } from 'lucide-react';
import { ProfileCard } from '@/components/profile/side-bar/ProfileCard';
import { ProfileDiscoveryGrid } from '@/components/profile/discover/ProfileDiscoveryGrid';
import { getDisplayName } from '@/lib/utils/profile-display';
import { useNavigation } from '@/components/navigation/NavigationContext';

interface SimilarProfilesProps {
  profiles: SimilarProfile[];
  onProfileClick: (profileId: string) => void;
  profileName?: string;
}

export function SimilarProfiles({
  profiles,
  onProfileClick,
  profileName,
}: SimilarProfilesProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { isAuthenticated } = useNavigation();

  if (!profiles || profiles.length === 0) {
    return null;
  }

  // Convert SimilarProfile[] to DiscoverProfile[] for the grid
  const discoverProfiles: DiscoverProfile[] = profiles.map((profile) => ({
    id: profile.id,
    firstName: profile.firstName,
    lastName: profile.lastName,
    displayName: profile.displayName,
    profileImageUrl: profile.profileImageUrl,
    geographicPreferences: profile.geographicPreferences,
    languagesSpoken: profile.languagesSpoken,
    currentEmployment: profile.currentEmployment,
    skills:
      profile.topSkills?.map((skill) => ({
        type: skill.type,
        skill: { name: skill.name },
      })) || [],
    matchScore: profile.matchScore,
    sharedSkills: profile.sharedSkills,
    sharedIndustries: profile.sharedIndustries,
    privacySettings: profile.privacySettings,
  }));

  return (
    <Card className='w-full border border-gray-100 bg-white shadow-sm'>
      <CardContent className='space-y-4 p-6'>
        <div>
          <div className='flex items-center gap-2'>
            <Users className='size-5 text-purple-600' />
            <h2 className='text-lg font-semibold text-gray-900'>
              Similar Profiles
            </h2>
          </div>
          {profileName && (
            <p className='mt-1 text-xs text-gray-500'>
              Professionals similar to {profileName}
            </p>
          )}
        </div>
        <div className='space-y-3'>
          {profiles.slice(0, 5).map((profile, index) => {
            const displayName = getDisplayName({
              displayName: profile.displayName,
              firstName: profile.firstName,
              lastName: profile.lastName,
            });

            // Check if profile is members-only and user is not authenticated
            const isMembersOnly =
              profile.privacySettings?.profileVisibility === 'members';
            const shouldOverlay = isMembersOnly && !isAuthenticated;

            return (
              <motion.div
                key={profile.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <ProfileCard
                  profile={{
                    id: profile.id,
                    name: displayName,
                    title:
                      profile.currentEmployment?.jobTitle || 'Professional',
                    company: profile.currentEmployment?.company,
                    profileImageUrl: profile.profileImageUrl,
                    topSkills:
                      profile.topSkills?.map((skill) => skill.name) || [],
                    matchScore: profile.matchScore,
                    geographicPreferences: profile.geographicPreferences,
                    employmentLocation: profile.currentEmployment?.location,
                  }}
                  variant='similar'
                  onClick={() => onProfileClick(profile.id)}
                  compact
                  isOverlaid={shouldOverlay}
                  overlayMessage='Members only'
                />
              </motion.div>
            );
          })}
        </div>

        {isAuthenticated && (
          <div className='pt-2'>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                variant='ghost'
                className='w-full text-purple-600 hover:bg-purple-50 hover:text-purple-700'
                onClick={() => setIsModalOpen(true)}
              >
                View All ({profiles.length})
                <ArrowRight className='ml-2 size-4' />
              </Button>
            </motion.div>
          </div>
        )}
      </CardContent>

      {/* Modal Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent
          className='max-h-[80vh] max-w-4xl overflow-y-auto'
          aria-describedby='similar-profiles-description'
        >
          <DialogHeader>
            <DialogTitle className='text-2xl font-semibold text-gray-900'>
              {profileName ? `Similar to ${profileName}` : 'Similar Profiles'}
            </DialogTitle>
          </DialogHeader>
          <div id='similar-profiles-description' className='sr-only'>
            View all profiles similar to {profileName || 'this profile'}
          </div>
          <div className='mt-4'>
            <ProfileDiscoveryGrid profiles={discoverProfiles} />
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
