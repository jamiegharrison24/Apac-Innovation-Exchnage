'use client';

import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Linkedin, Github, Twitter, Globe } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { ProfilePreviewModal } from '../profile/preview/ProfilePreviewModal';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Eye } from 'lucide-react';
import { useState } from 'react';
import {
  formatPrimaryName,
  formatDisplayNameSubtitle,
} from '@/lib/utils/profile-display';

export function ProfileHeader() {
  // Get data from store instead of props
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const { data } = useProfileStore();

  // Transform API data to display format
  const primaryName = formatPrimaryName(data.firstName, data.lastName);
  const displaySubtitle = formatDisplayNameSubtitle(data.displayName);

  const user = {
    title: data.currentEmployment?.jobTitle || 'Member',
    location: data.currentEmployment?.company || 'APAC Innovation Exchange',
    bio:
      data.bio ||
      'Welcome to APAC Innovation Exchange! Update your bio to tell others about yourself.',
    avatar: data.profileImageUrl || undefined,
    completionPercentage: data.profileCompletionPercentage,
  };

  // Use social links from API data - only show if they have actual values
  const socialLinks = {
    linkedinUrl: data.socialLinks?.linkedinUrl || null,
    githubUrl: data.socialLinks?.githubUrl || null,
    twitterUrl: data.socialLinks?.twitterUrl || null,
    websiteUrl: data.socialLinks?.websiteUrl || null,
  };

  // TODO: Replace with real stats when available in API
  const stats = {
    connections: 0,
    messages: 0,
    events: 0,
    profileViews: 0,
  };

  const socialIcons = [
    { key: 'linkedinUrl', Icon: Linkedin, color: 'hover:text-blue-600' },
    { key: 'githubUrl', Icon: Github, color: 'hover:text-gray-900' },
    { key: 'twitterUrl', Icon: Twitter, color: 'hover:text-blue-400' },
    { key: 'websiteUrl', Icon: Globe, color: 'hover:text-purple-600' },
  ];

  // Check if preview button should be enabled
  const canPreviewProfile = !!(data.firstName && data.lastName);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className='rounded-lg bg-white p-6'
    >
      <div className='flex flex-col gap-6 md:flex-row'>
        {/* Avatar Section */}
        <div className='flex flex-col items-center'>
          <div className='relative'>
            <Avatar className='size-24'>
              <AvatarImage src={user.avatar} alt={primaryName} />
              <AvatarFallback className='bg-gray-200 text-2xl text-gray-600'></AvatarFallback>
            </Avatar>
            <button className='absolute bottom-0 right-0 rounded-full bg-white p-1.5 shadow-md transition-shadow hover:shadow-lg'>
              <Camera className='size-4 text-gray-600' />
            </button>
          </div>
          <div className='mt-3'>
            <span className='rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700'>
              Verified Member
            </span>
          </div>
          <div className='mt-1'>
            <span className='text-xs text-gray-500'>
              👁 {stats.profileViews} profile views
            </span>
          </div>
        </div>

        {/* Profile Info Section */}
        <div className='flex-1'>
          <div>
            <h1 className='text-2xl font-semibold text-gray-900'>
              {primaryName}
            </h1>
            {displaySubtitle && (
              <p className='text-sm italic text-gray-600'>{displaySubtitle}</p>
            )}
          </div>
          <p className='mt-2 text-sm text-gray-600'>{user.title}</p>
          <p className='text-sm text-gray-500'>{user.location}</p>

          <p className='mt-3 text-sm leading-relaxed text-gray-700'>
            {user.bio}
          </p>

          {/* Social Links */}
          <div className='mt-3 flex items-center gap-3'>
            {socialIcons.map(({ key, Icon, color }) => {
              const url = socialLinks[key as keyof typeof socialLinks];
              // Only render if URL exists and is not null/empty
              if (!url) return null;

              return (
                <motion.a
                  key={key}
                  href={url}
                  target='_blank'
                  rel='noopener noreferrer'
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`text-gray-500 transition-colors ${color}`}
                  aria-label={key.replace('Url', '')}
                >
                  <Icon className='size-5' />
                </motion.a>
              );
            })}
          </div>

          {/* Profile Completion */}
          <div className='mt-4'>
            <div className='mb-1 flex items-center justify-between'>
              <span className='text-sm font-medium text-gray-700'>
                Profile Completeness
              </span>
              <span className='text-sm font-medium text-gray-900'>
                {user.completionPercentage}%
              </span>
            </div>
            <Progress value={user.completionPercentage} className='h-2' />
            <p className='mt-1 text-xs text-gray-500'>
              Complete your profile to increase visibility and connection
              opportunities
            </p>
          </div>
        </div>

        {/* Stats Grid - Hidden until API is available */}
        {false && (
          <div className='grid grid-cols-2 gap-3 md:gap-4'>
            <motion.div
              whileHover={{ scale: 1.02 }}
              className='cursor-pointer rounded-lg bg-gray-50 p-4 text-center transition-colors hover:bg-gray-100'
            >
              <div className='text-lg text-gray-600'>👥</div>
              <div className='mt-1 text-xl font-semibold text-gray-900'>
                {stats.connections}
              </div>
              <div className='text-xs text-gray-600'>Connection</div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className='cursor-pointer rounded-lg bg-gray-50 p-4 text-center transition-colors hover:bg-gray-100'
            >
              <div className='text-lg text-gray-600'>💬</div>
              <div className='mt-1 text-xl font-semibold text-gray-900'>
                {stats.messages}
              </div>
              <div className='text-xs text-gray-600'>Messages</div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className='cursor-pointer rounded-lg bg-gray-50 p-4 text-center transition-colors hover:bg-gray-100'
            >
              <div className='text-lg text-gray-600'>📅</div>
              <div className='mt-1 text-xl font-semibold text-gray-900'>
                {stats.events}
              </div>
              <div className='text-xs text-gray-600'>Events</div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className='cursor-pointer rounded-lg bg-gray-50 p-4 text-center transition-colors hover:bg-gray-100'
            >
              <div className='text-lg text-gray-600'>👁</div>
              <div className='mt-1 text-xl font-semibold text-gray-900'>
                {stats.profileViews}
              </div>
              <div className='text-xs text-gray-600'>Profile View</div>
            </motion.div>
          </div>
        )}

        {/* Preview Public Profile Button */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span tabIndex={canPreviewProfile ? -1 : 0}>
                <Button
                  onClick={() => setIsPreviewModalOpen(true)}
                  disabled={!canPreviewProfile}
                  variant='outline'
                  className='flex items-center gap-2'
                  aria-label='Preview your public profile'
                >
                  <Eye className='size-4' />
                  Preview Public Profile
                </Button>
              </span>
            </TooltipTrigger>
            {!canPreviewProfile && (
              <TooltipContent>
                <p>Add first and last name to preview your public profile</p>
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>

        {/* Modals */}
        <ProfilePreviewModal
          isOpen={isPreviewModalOpen}
          onClose={() => setIsPreviewModalOpen(false)}
          profile={data}
        />
      </div>
    </motion.div>
  );
}
