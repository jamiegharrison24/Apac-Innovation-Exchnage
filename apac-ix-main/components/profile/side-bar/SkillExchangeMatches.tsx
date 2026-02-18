'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BackendSkillExchangeMatch,
  DiscoverProfile,
} from '@/lib/types/profile';
import { ProfileCard } from './ProfileCard';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ArrowLeftRight, UserPlus, UserCheck } from 'lucide-react';
import { ProfileDiscoveryGrid } from '@/components/profile/discover/ProfileDiscoveryGrid';
import { getDisplayName } from '@/lib/utils/profile-display';
import { useNavigation } from '@/components/navigation/NavigationContext';

interface SkillExchangeMatchesProps {
  matches: {
    peopleWhoNeedYourSkills: BackendSkillExchangeMatch[];
    peopleWhoHaveSkillsYouNeed: BackendSkillExchangeMatch[];
  };
  onProfileClick: (profileId: string) => void;
  profileName?: string;
}

export function SkillExchangeMatches({
  matches,
  onProfileClick,
  profileName,
}: SkillExchangeMatchesProps) {
  const [isNeedYourSkillsModalOpen, setIsNeedYourSkillsModalOpen] =
    useState(false);
  const [isHaveSkillsYouNeedModalOpen, setIsHaveSkillsYouNeedModalOpen] =
    useState(false);
  const { isAuthenticated } = useNavigation();

  const hasMatches =
    matches.peopleWhoNeedYourSkills.length > 0 ||
    matches.peopleWhoHaveSkillsYouNeed.length > 0;

  if (!hasMatches) {
    return null;
  }

  // Convert BackendSkillExchangeMatch[] to DiscoverProfile[] for the grid
  const convertToDiscoverProfiles = (
    matchList: BackendSkillExchangeMatch[],
  ): DiscoverProfile[] =>
    matchList.map((match) => ({
      id: match.id,
      firstName: match.firstName,
      lastName: match.lastName,
      displayName: match.displayName,
      profileImageUrl: match.profileImageUrl,
      bio: match.bio,
      geographicPreferences: match.geographicPreferences || [],
      industryFocus: [],
      languagesSpoken: match.languagesSpoken,
      currentEmployment: match.currentEmployment,
      skills: [],
      privacySettings: match.privacySettings,
      matchingSkills: match.matchingSkills || [],
      otherSkills: match.otherSkills || [],
      relevantSkills: [
        ...(match.matchingSkills || []),
        ...(match.otherSkills || []),
      ],
    }));

  const peopleWhoNeedYourSkillsProfiles = convertToDiscoverProfiles(
    matches.peopleWhoNeedYourSkills,
  );
  const peopleWhoHaveSkillsYouNeedProfiles = convertToDiscoverProfiles(
    matches.peopleWhoHaveSkillsYouNeed,
  );

  return (
    <Card className='w-full border border-gray-100 bg-white shadow-sm'>
      <CardContent className='space-y-6 p-6'>
        <div className='flex items-center gap-2'>
          <ArrowLeftRight className='size-5 text-purple-600' />
          <h2 className='text-lg font-semibold text-gray-900'>
            Skill Exchange
          </h2>
        </div>

        {/* People who need your skills */}
        {matches.peopleWhoNeedYourSkills.length > 0 && (
          <div className='mb-6'>
            <div className='mb-4 flex items-center space-x-2'>
              <UserPlus className='size-4 text-green-600' />
              <h3 className='text-sm font-medium text-green-600'>
                {profileName
                  ? `People who need ${profileName}'s skills`
                  : 'People who need your skills'}{' '}
                ({matches.peopleWhoNeedYourSkills.length})
              </h3>
            </div>

            <div className='space-y-3'>
              {matches.peopleWhoNeedYourSkills
                .slice(0, 4)
                .map((match, index) => {
                  // Check if profile is members-only and user is not authenticated
                  const isMembersOnly =
                    match.privacySettings?.profileVisibility === 'members';
                  const shouldOverlay = isMembersOnly && !isAuthenticated;

                  return (
                    <motion.div
                      key={match.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <ProfileCard
                        profile={{
                          id: match.id,
                          name: getDisplayName({
                            displayName: match.displayName,
                            firstName: match.firstName,
                            lastName: match.lastName,
                          }),
                          title:
                            match.currentEmployment?.jobTitle || 'Professional',
                          company: match.currentEmployment?.company,
                          profileImageUrl: match.profileImageUrl,
                          topSkills: [
                            ...(match.matchingSkills || []),
                            ...(match.otherSkills || []),
                          ],
                          matchType: 'needs_your_skills',
                          geographicPreferences:
                            match.geographicPreferences || [],
                          employmentLocation:
                            match.currentEmployment?.location ?? undefined,
                        }}
                        variant='skill-exchange'
                        onClick={() => onProfileClick(match.id)}
                        compact
                        isOverlaid={shouldOverlay}
                        overlayMessage='Members only'
                      />
                    </motion.div>
                  );
                })}
            </div>

            {isAuthenticated && matches.peopleWhoNeedYourSkills.length > 4 && (
              <div className='mt-3 text-center'>
                <button
                  className='text-xs font-medium text-green-600 hover:text-green-700'
                  onClick={() => setIsNeedYourSkillsModalOpen(true)}
                >
                  View All ({matches.peopleWhoNeedYourSkills.length})
                </button>
              </div>
            )}
          </div>
        )}

        {/* People who have skills you need */}
        {matches.peopleWhoHaveSkillsYouNeed.length > 0 && (
          <div>
            <div className='mb-4 flex items-center space-x-2'>
              <UserCheck className='size-4 text-blue-600' />
              <h3 className='text-sm font-medium text-indigo-600'>
                {profileName
                  ? `People who have skills ${profileName} needs`
                  : 'People who have skills you need'}{' '}
                ({matches.peopleWhoHaveSkillsYouNeed.length})
              </h3>
            </div>

            <div className='space-y-3'>
              {matches.peopleWhoHaveSkillsYouNeed
                .slice(0, 4)
                .map((match, index) => {
                  // Check if profile is members-only and user is not authenticated
                  const isMembersOnly =
                    match.privacySettings?.profileVisibility === 'members';
                  const shouldOverlay = isMembersOnly && !isAuthenticated;

                  return (
                    <motion.div
                      key={match.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <ProfileCard
                        profile={{
                          id: match.id,
                          name: getDisplayName({
                            displayName: match.displayName,
                            firstName: match.firstName,
                            lastName: match.lastName,
                          }),
                          title:
                            match.currentEmployment?.jobTitle || 'Professional',
                          company: match.currentEmployment?.company,
                          profileImageUrl: match.profileImageUrl,
                          topSkills: [
                            ...(match.matchingSkills || []),
                            ...(match.otherSkills || []),
                          ],
                          matchType: 'has_skills_you_need',
                          geographicPreferences:
                            match.geographicPreferences || [],
                          employmentLocation:
                            match.currentEmployment?.location ?? undefined,
                        }}
                        variant='skill-exchange'
                        onClick={() => onProfileClick(match.id)}
                        compact
                        isOverlaid={shouldOverlay}
                        overlayMessage='Members only'
                      />
                    </motion.div>
                  );
                })}
            </div>

            {isAuthenticated &&
              matches.peopleWhoHaveSkillsYouNeed.length > 4 && (
                <div className='mt-3 text-center'>
                  <button
                    className='text-xs font-medium text-indigo-600 hover:text-indigo-700'
                    onClick={() => setIsHaveSkillsYouNeedModalOpen(true)}
                  >
                    View All ({matches.peopleWhoHaveSkillsYouNeed.length})
                  </button>
                </div>
              )}
          </div>
        )}
      </CardContent>

      {/* Modal for People Who Need Your Skills */}
      <Dialog
        open={isNeedYourSkillsModalOpen}
        onOpenChange={setIsNeedYourSkillsModalOpen}
      >
        <DialogContent
          className='max-h-[80vh] max-w-4xl overflow-y-auto'
          aria-describedby='need-your-skills-description'
        >
          <DialogHeader>
            <DialogTitle className='text-2xl font-semibold text-green-700'>
              {profileName
                ? `People Who Need ${profileName}'s Skills`
                : 'People Who Need Your Skills'}
            </DialogTitle>
          </DialogHeader>
          <div id='need-your-skills-description' className='sr-only'>
            View all profiles of people who need{' '}
            {profileName ? `${profileName}'s` : 'your'} skills
          </div>
          <div className='mt-4'>
            <ProfileDiscoveryGrid profiles={peopleWhoNeedYourSkillsProfiles} />
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal for People Who Have Skills You Need */}
      <Dialog
        open={isHaveSkillsYouNeedModalOpen}
        onOpenChange={setIsHaveSkillsYouNeedModalOpen}
      >
        <DialogContent
          className='max-h-[80vh] max-w-4xl overflow-y-auto'
          aria-describedby='have-skills-you-need-description'
        >
          <DialogHeader>
            <DialogTitle className='text-2xl font-semibold text-indigo-700'>
              {profileName
                ? `People Who Have Skills ${profileName} Needs`
                : 'People Who Have Skills You Need'}
            </DialogTitle>
          </DialogHeader>
          <div id='have-skills-you-need-description' className='sr-only'>
            View all profiles of people who have skills{' '}
            {profileName ? `${profileName}` : 'you'} need
          </div>
          <div className='mt-4'>
            <ProfileDiscoveryGrid
              profiles={peopleWhoHaveSkillsYouNeedProfiles}
            />
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
