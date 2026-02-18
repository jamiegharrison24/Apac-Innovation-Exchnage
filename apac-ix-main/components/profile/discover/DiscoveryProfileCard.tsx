'use client';

import { useRouter } from 'next/navigation';
import {
  MapPin,
  Globe,
  Building2,
  Wrench,
  Lock,
  Lightbulb,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PillTag } from '@/components/ui/custom/PillTag';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { DiscoverProfile } from '@/lib/types/profile';
import {
  getInitials,
  formatPrimaryName,
  formatDisplayNameSubtitle,
} from '@/lib/utils/profile-display';

// DiscoveryProfileCard Component
export default function DiscoveryProfileCard({
  profile,
  isAuthenticated = false,
  sortBy = 'recent',
}: {
  profile: DiscoverProfile;
  isAuthenticated?: boolean;
  sortBy?: string;
}) {
  const router = useRouter();

  // Map API status to our UI availability options
  // API returns 'Available' | 'Busy' | 'Away'
  // We map to 'available' | 'limited' | 'away'
  const getAvailability = (): 'available' | 'limited' | 'away' | null => {
    const status = profile.availability?.status;
    if (status === 'Available') return 'available';
    if (status === 'Busy') return 'limited';
    if (status === 'Away') return 'away';
    return null; // No availability data
  };

  const availability = getAvailability();

  const availabilityConfig = {
    available: {
      label: 'Available',
      color: 'green' as const,
      tooltip: 'Available for collaboration',
    },
    limited: {
      label: 'Limited',
      color: 'yellow' as const,
      tooltip: 'Limited availability',
    },
    away: {
      label: 'Away',
      color: 'red' as const,
      tooltip: 'Currently away',
    },
  };

  // Determine if we should show the comparison popover
  const showComparison =
    isAuthenticated && (sortBy === 'recommended' || sortBy === 'skill-match');

  // Get comparison popover content based on sort type
  const getComparisonContent = () => {
    if (sortBy === 'recommended') {
      return (
        <div className='space-y-3'>
          <h4 className='font-semibold text-purple-700'>
            Why is this profile recommended?
          </h4>

          {/* Match Score */}
          {profile.matchScore !== undefined && (
            <div>
              <p className='text-sm font-medium text-gray-700'>Match Score</p>
              <p className='text-2xl font-bold text-purple-600'>
                {Math.round(profile.matchScore * 100)}%
              </p>
            </div>
          )}

          {/* Shared Skills */}
          {profile.sharedSkills && profile.sharedSkills.length > 0 && (
            <div>
              <p className='text-sm font-medium text-gray-700'>
                Shared Skills ({profile.sharedSkills.length})
              </p>
              <div className='mt-1.5 flex flex-wrap gap-1'>
                {profile.sharedSkills.slice(0, 5).map((skill, idx) => (
                  <PillTag
                    key={idx}
                    size='sm'
                    variant='secondary'
                    color='purple'
                  >
                    {skill}
                  </PillTag>
                ))}
                {profile.sharedSkills.length > 5 && (
                  <span className='text-xs text-muted-foreground'>
                    +{profile.sharedSkills.length - 5} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Shared Industries */}
          {profile.sharedIndustries && profile.sharedIndustries.length > 0 && (
            <div>
              <p className='text-sm font-medium text-gray-700'>
                Shared Industries ({profile.sharedIndustries.length})
              </p>
              <div className='mt-1.5 flex flex-wrap gap-1'>
                {profile.sharedIndustries.map((industry, idx) => (
                  <PillTag
                    key={idx}
                    size='sm'
                    variant='secondary'
                    color='orange'
                  >
                    {industry}
                  </PillTag>
                ))}
              </div>
            </div>
          )}

          {/* Fallback if no specific data */}
          {!profile.matchScore &&
            (!profile.sharedSkills || profile.sharedSkills.length === 0) &&
            (!profile.sharedIndustries ||
              profile.sharedIndustries.length === 0) && (
              <p className='text-sm italic text-muted-foreground'>
                This profile matches based on multiple similarity factors
                including skills, industry, and geographic preferences.
              </p>
            )}
        </div>
      );
    } else if (sortBy === 'skill-match') {
      return (
        <div className='space-y-3'>
          <h4 className='font-semibold text-indigo-700'>
            Skill Exchange Opportunity
          </h4>

          {/* Matching Skills (the key skills for this match) */}
          {profile.matchingSkills && profile.matchingSkills.length > 0 && (
            <div>
              <p className='text-sm font-medium text-green-700'>
                Exchange Skills ({profile.matchingSkills.length})
              </p>
              <p className='mb-1 text-xs text-muted-foreground'>
                You have these / They need these
              </p>
              <div className='mt-1.5 flex flex-wrap gap-1'>
                {profile.matchingSkills.map((skill, idx) => (
                  <PillTag
                    key={idx}
                    size='sm'
                    variant='secondary'
                    color='green'
                  >
                    {skill}
                  </PillTag>
                ))}
              </div>
            </div>
          )}

          {/* Other Skills (additional context) */}
          {profile.otherSkills && profile.otherSkills.length > 0 && (
            <div>
              <p className='text-sm font-medium text-purple-700'>
                Other Skills They Have/Need
              </p>
              <p className='mb-1 text-xs text-muted-foreground'>
                Additional skills for context
              </p>
              <div className='mt-1.5 flex flex-wrap gap-1'>
                {profile.otherSkills.slice(0, 5).map((skill, idx) => (
                  <PillTag key={idx} size='sm' variant='ghost' color='purple'>
                    {skill}
                  </PillTag>
                ))}
                {profile.otherSkills.length > 5 && (
                  <span className='text-xs text-muted-foreground'>
                    +{profile.otherSkills.length - 5} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Fallback if no specific data */}
          {(!profile.matchingSkills || profile.matchingSkills.length === 0) &&
            (!profile.otherSkills || profile.otherSkills.length === 0) && (
              <p className='text-sm italic text-muted-foreground'>
                No direct skill matches found. View their full profile to
                explore potential skill exchange opportunities.
              </p>
            )}
        </div>
      );
    }

    return null;
  };

  return (
    <TooltipProvider>
      <div className='relative flex h-full cursor-pointer flex-col rounded-lg border bg-card shadow-sm transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg'>
        {/* Comparison Button - Top Right Corner */}
        {showComparison && (
          <div className='absolute right-2 top-2 z-10'>
            <Tooltip>
              <Popover>
                <PopoverTrigger asChild>
                  <TooltipTrigger asChild>
                    <button
                      className='flex items-center justify-center rounded-full bg-white p-2 text-purple-600 shadow-md transition-all hover:bg-purple-50 hover:text-purple-700 hover:shadow-lg'
                      aria-label='View match details'
                    >
                      <Lightbulb className='size-4' />
                    </button>
                  </TooltipTrigger>
                </PopoverTrigger>
                <PopoverContent className='w-80'>
                  {getComparisonContent()}
                </PopoverContent>
              </Popover>
              <TooltipContent>
                <p>Why this match?</p>
              </TooltipContent>
            </Tooltip>
          </div>
        )}

        {/* Avatar Section */}
        <div className='p-4 text-center'>
          <Avatar className='mx-auto size-24'>
            <AvatarImage src={profile.profileImageUrl || undefined} />
            <AvatarFallback>{getInitials(profile)}</AvatarFallback>
          </Avatar>
          <div className='mt-2'>
            <h3 className='font-semibold'>
              {formatPrimaryName(profile.firstName, profile.lastName)}
            </h3>
            {formatDisplayNameSubtitle(profile.displayName) && (
              <p className='text-sm italic text-muted-foreground'>
                {formatDisplayNameSubtitle(profile.displayName)}
              </p>
            )}
          </div>
          {profile.currentEmployment?.location && (
            <p className='flex items-center justify-center gap-1 text-sm text-muted-foreground'>
              <MapPin className='size-3' />
              {profile.currentEmployment.location}
            </p>
          )}

          {/* Availability Status - only show if data exists */}
          {availability && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className='mt-2'>
                  <PillTag
                    size='sm'
                    variant='secondary'
                    color={availabilityConfig[availability].color}
                  >
                    {availabilityConfig[availability].label}
                  </PillTag>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{availabilityConfig[availability].tooltip}</p>
              </TooltipContent>
            </Tooltip>
          )}

          {/* Privacy Badge */}
          {profile.privacySettings?.profileVisibility !== 'public' && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className='mt-2'>
                  <PillTag
                    size='sm'
                    variant='default'
                    color='purple'
                    icon={<Lock />}
                  >
                    {profile.privacySettings?.profileVisibility === 'members'
                      ? 'Members Only'
                      : 'Private'}
                  </PillTag>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Profile visibility</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        {/* Divider */}
        <div className='border-t' />

        {/* Employment Section */}
        <div className='p-4'>
          {profile.currentEmployment ? (
            <>
              <p className='text-sm font-medium'>
                {profile.currentEmployment.jobTitle}
              </p>
              <p className='text-sm text-muted-foreground'>
                {profile.currentEmployment.company}
              </p>
            </>
          ) : (
            <p className='text-sm text-muted-foreground'>No employment info</p>
          )}
        </div>

        {/* Divider */}
        <div className='border-t' />

        {/* Badges Section */}
        <div className='flex-1 space-y-3 p-4'>
          {/* Languages */}
          {profile.languagesSpoken.length > 0 && (
            <div className='flex items-start gap-1.5'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Globe className='mt-1 size-4 shrink-0 text-muted-foreground' />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Languages spoken</p>
                </TooltipContent>
              </Tooltip>
              <div className='flex flex-wrap gap-1'>
                {profile.languagesSpoken.slice(0, 3).map((lang) => (
                  <PillTag
                    key={lang}
                    size='sm'
                    variant='secondary'
                    color='gray'
                  >
                    {lang}
                  </PillTag>
                ))}
                {profile.languagesSpoken.length > 3 && (
                  <PillTag size='sm' variant='secondary' color='gray'>
                    +{profile.languagesSpoken.length - 3}
                  </PillTag>
                )}
              </div>
            </div>
          )}

          {/* Industry Focus */}
          {(profile.currentEmployment?.primaryIndustrySector ||
            (profile.industryFocus && profile.industryFocus.length > 0)) && (
            <div className='flex items-start gap-1.5'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Building2 className='mt-1 size-4 shrink-0 text-muted-foreground' />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Industry focus</p>
                </TooltipContent>
              </Tooltip>
              <div className='flex flex-wrap gap-1'>
                {profile.currentEmployment?.primaryIndustrySector && (
                  <PillTag size='sm' variant='secondary' color='orange'>
                    {profile.currentEmployment.primaryIndustrySector}
                  </PillTag>
                )}
                {profile.industryFocus &&
                  profile.industryFocus.slice(0, 2).map((industry) => (
                    <PillTag
                      key={industry}
                      size='sm'
                      variant='secondary'
                      color='orange'
                    >
                      {industry}
                    </PillTag>
                  ))}
                {profile.industryFocus && profile.industryFocus.length > 2 && (
                  <PillTag size='sm' variant='secondary' color='orange'>
                    +{profile.industryFocus.length - 2}
                  </PillTag>
                )}
              </div>
            </div>
          )}

          {/* Geographic Preferences */}
          {profile.geographicPreferences &&
            profile.geographicPreferences.length > 0 && (
              <div className='flex items-start gap-1.5'>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <MapPin className='mt-1 size-4 shrink-0 text-muted-foreground' />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Geographic preferences</p>
                  </TooltipContent>
                </Tooltip>
                <div className='flex flex-wrap gap-1'>
                  {profile.geographicPreferences.slice(0, 2).map((region) => (
                    <PillTag
                      key={region}
                      size='sm'
                      variant='secondary'
                      color='purple'
                    >
                      {region}
                    </PillTag>
                  ))}
                  {profile.geographicPreferences.length > 2 && (
                    <PillTag size='sm' variant='secondary' color='purple'>
                      +{profile.geographicPreferences.length - 2}
                    </PillTag>
                  )}
                </div>
              </div>
            )}

          {/* Skills */}
          {profile.skills && profile.skills.length > 0 && (
            <div className='flex items-start gap-1.5'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Wrench className='mt-1 size-4 shrink-0 text-muted-foreground' />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Professional skills</p>
                </TooltipContent>
              </Tooltip>
              <div className='flex flex-wrap gap-1'>
                {profile.skills.slice(0, 3).map((skill, idx) => (
                  <PillTag
                    key={`${skill.skill.name}-${idx}`}
                    size='sm'
                    variant='secondary'
                    color='blue'
                  >
                    {skill.skill.name}
                  </PillTag>
                ))}
                {profile.skills.length > 3 && (
                  <PillTag size='sm' variant='secondary' color='blue'>
                    +{profile.skills.length - 3}
                  </PillTag>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className='border-t' />

        {/* Button */}
        <div className='p-4'>
          <Button
            onClick={() => router.push(`/profile/${profile.id}`)}
            className='min-h-[44px] w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white transition-all hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2'
          >
            View Profile
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
}
