'use client';

import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Star, ArrowUpRight, Lock } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils/profile-display';

interface ProfileCardData {
  id: string;
  name: string;
  title: string;
  company?: string;
  profileImageUrl?: string | null;
  topSkills: string[];
  matchScore?: number;
  matchType?: 'needs_your_skills' | 'has_skills_you_need';
  geographicPreferences?: string[];
  employmentLocation?: string;
}

interface ProfileCardProps {
  profile: ProfileCardData;
  variant: 'similar' | 'skill-exchange';
  onClick: () => void;
  compact?: boolean;
  isOverlaid?: boolean;
  overlayMessage?: string;
}

export function ProfileCard({
  profile,
  variant,
  onClick,
  compact = false,
  isOverlaid = false,
  overlayMessage = 'Members only',
}: ProfileCardProps) {
  const handleClick = () => {
    if (!isOverlaid) {
      onClick();
    }
  };

  const cardClasses = compact
    ? `group flex items-start gap-3 rounded-lg border border-gray-100 p-3 transition-all ${
        isOverlaid
          ? 'cursor-not-allowed opacity-75'
          : 'cursor-pointer hover:border-purple-200 hover:bg-purple-50/50 hover:shadow-sm'
      }`
    : `p-4 rounded-lg transition-colors border border-transparent ${
        isOverlaid
          ? 'cursor-not-allowed opacity-75'
          : 'cursor-pointer hover:bg-gray-50 hover:border-gray-200'
      }`;

  if (compact) {
    return (
      <motion.div
        key={profile.id}
        className={`relative ${cardClasses}`}
        onClick={handleClick}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0 }}
        whileHover={
          isOverlaid
            ? {}
            : {
                scale: 1.1,
                y: -2,
                transition: {
                  duration: 0.001,
                  delay: 0,
                },
                transitionEnd: {
                  scale: 1,
                  duration: 0.001,
                  delay: 0,
                },
              }
        }
        whileTap={isOverlaid ? {} : { scale: 0.98 }}
      >
        <div className='relative'>
          <Avatar className='size-10 shrink-0'>
            <AvatarImage
              src={profile.profileImageUrl || undefined}
              alt={profile.name}
            />
            <AvatarFallback className='bg-purple-100 text-sm font-medium text-purple-700'>
              {getInitials({
                displayName: profile.name,
                firstName: null,
                lastName: null,
              })}
            </AvatarFallback>
          </Avatar>
          {/* Status indicator for Similar Profiles */}
          {variant === 'similar' && (
            <div className='absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-green-500'></div>
          )}
        </div>

        <div className='min-w-0 flex-1'>
          <div className='mb-1'>
            <h3 className='text-sm font-semibold text-gray-900 group-hover:text-purple-700'>
              {profile.name}
            </h3>
            <p className='truncate text-xs text-gray-600'>
              {profile.title}
              {profile.company && ` at ${profile.company}`}
            </p>
            {variant === 'similar' &&
              (profile.geographicPreferences?.length ||
                profile.employmentLocation) && (
                <p className='mt-0.5 flex items-center gap-1 text-xs text-gray-500'>
                  <span>
                    {profile.employmentLocation ||
                      (profile.geographicPreferences?.length
                        ? profile.geographicPreferences[0]
                        : '')}
                  </span>
                </p>
              )}
          </div>

          <div className='flex flex-wrap items-center gap-1'>
            {profile.topSkills.slice(0, 2).map((skill, index) => (
              <Badge
                key={index}
                className={`rounded-full border-0 px-2 py-0.5 text-xs ${
                  variant === 'similar'
                    ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                    : variant === 'skill-exchange' &&
                        profile.matchType === 'needs_your_skills'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-indigo-100 text-indigo-700'
                }`}
              >
                {skill}
              </Badge>
            ))}
            {profile.topSkills.length > 2 && (
              <span className='ml-1 text-xs text-gray-500'>
                +{profile.topSkills.length - 2} more
              </span>
            )}
          </div>
        </div>

        {/* Overlay for members-only profiles */}
        {isOverlaid && (
          <motion.div
            className='absolute inset-0 flex items-center justify-center rounded-lg bg-white/90 backdrop-blur-sm'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <div className='flex flex-col items-center gap-2 text-center'>
              <div className='flex size-10 items-center justify-center rounded-full bg-purple-100'>
                <Lock className='size-5 text-purple-600' />
              </div>
              <p className='text-sm font-medium text-gray-900'>
                {overlayMessage}
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>
    );
  }

  return (
    <div className={`relative ${cardClasses}`} onClick={handleClick}>
      <div className='flex items-start space-x-3'>
        <div className='relative'>
          <Avatar className='size-12 shrink-0'>
            <AvatarImage
              src={profile.profileImageUrl || undefined}
              alt={profile.name}
            />
            <AvatarFallback className='bg-purple-100 text-sm font-medium text-purple-700'>
              {getInitials({
                displayName: profile.name,
                firstName: null,
                lastName: null,
              })}
            </AvatarFallback>
          </Avatar>
          {variant === 'similar' && (
            <div className='absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-green-500'></div>
          )}
        </div>

        <div className='min-w-0 flex-1'>
          <div className='flex items-start justify-between'>
            <div className='min-w-0 flex-1'>
              <h4 className='truncate text-base font-medium text-gray-900'>
                {profile.name}
              </h4>

              <p className='truncate text-sm text-gray-600'>
                {profile.title}
                {profile.company && (
                  <span className='text-gray-400'> • {profile.company}</span>
                )}
              </p>
            </div>

            <div className='ml-2 shrink-0'>
              <ArrowUpRight className='size-4 text-gray-400' />
            </div>
          </div>

          {/* Match Score for Similar Profiles */}
          {variant === 'similar' && profile.matchScore && (
            <div className='mt-2 flex items-center space-x-1'>
              <Star className='size-3 fill-current text-yellow-400' />
              <span className='text-xs text-gray-500'>
                {Math.round(profile.matchScore * 100)}% match
              </span>
            </div>
          )}

          {/* Skills */}
          {profile.topSkills.length > 0 && (
            <div className='mt-2'>
              <div className='flex flex-wrap gap-1'>
                {profile.topSkills.slice(0, 3).map((skill, index) => {
                  let badgeClasses = 'text-xs';

                  if (variant === 'skill-exchange') {
                    if (profile.matchType === 'needs_your_skills') {
                      badgeClasses += ' bg-green-100 text-green-700';
                    } else {
                      badgeClasses += ' bg-indigo-100 text-indigo-700';
                    }
                  } else {
                    badgeClasses += ' bg-gray-100 text-gray-700';
                  }

                  return (
                    <Badge
                      key={index}
                      variant='secondary'
                      className={badgeClasses}
                    >
                      {skill}
                    </Badge>
                  );
                })}

                {profile.topSkills.length > 3 && (
                  <Badge
                    variant='secondary'
                    className='bg-gray-100 text-xs text-gray-500'
                  >
                    +{profile.topSkills.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Match Type Indicator for Skill Exchange */}
          {variant === 'skill-exchange' && profile.matchType && (
            <div className='mt-2'>
              <span
                className={`text-xs font-medium ${
                  profile.matchType === 'needs_your_skills'
                    ? 'text-green-600'
                    : 'text-indigo-600'
                }`}
              >
                {profile.matchType === 'needs_your_skills'
                  ? 'Seeking mentorship'
                  : 'Can teach you'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Overlay for members-only profiles */}
      {isOverlaid && (
        <motion.div
          className='absolute inset-0 flex items-center justify-center rounded-lg bg-white/90 backdrop-blur-sm'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className='flex flex-col items-center gap-2 text-center'>
            <div className='flex size-12 items-center justify-center rounded-full bg-purple-100'>
              <Lock className='size-6 text-purple-600' />
            </div>
            <p className='text-base font-medium text-gray-900'>
              {overlayMessage}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
