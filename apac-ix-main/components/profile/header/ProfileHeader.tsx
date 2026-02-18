'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PublicProfile } from '@/lib/types/profile';
import {
  Calendar,
  Mail,
  Github,
  Linkedin,
  Twitter,
  Building,
  Clock,
  CheckCircle,
  Pin,
  MessageCircle,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { ContactModal } from './ContactModal';

interface ProfileHeaderProps {
  profile: PublicProfile;
}

export function ProfileHeader({ profile }: ProfileHeaderProps) {
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const socialLinks = profile.socialLinks;

  return (
    <Card className='w-full overflow-hidden border border-gray-100 bg-white shadow-sm'>
      {/* Banner Image */}
      <div className='relative h-32 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 sm:h-40 md:h-48'>
        <div className='absolute inset-0 bg-black/20'></div>
        {/* Avatar overlapping banner and content */}
        <div className='absolute -bottom-12 left-6 sm:-bottom-16 sm:left-8'>
          <Avatar className='size-24 border-4 border-white shadow-lg sm:size-32'>
            <AvatarImage
              src={profile.profileImageWithFallback}
              alt={
                `${profile.firstName || ''} ${profile.lastName || ''}`.trim() ||
                'User'
              }
              className='object-cover'
            />
            <AvatarFallback className='text-lg font-semibold'>
              {`${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase() ||
                'U'}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      <CardContent className='relative pt-16 sm:pt-20'>
        {/* Contact Button - positioned at top right */}
        <div className='absolute right-6 top-6'>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => setIsContactModalOpen(true)}
              className='rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:from-purple-700 hover:to-indigo-700 hover:shadow-lg'
            >
              <Mail className='mr-2 size-4' />
              Contact
            </Button>
          </motion.div>
        </div>

        {/* Contact Modal */}
        <ContactModal
          isOpen={isContactModalOpen}
          onOpenChange={setIsContactModalOpen}
          profile={profile}
        />

        {/* Verified Member Badge - positioned next to avatar */}
        <div className='absolute left-40 top-7 sm:left-44'>
          <div className='flex items-center gap-2'>
            <Badge className='border-purple-200 bg-purple-100 text-purple-700 hover:bg-purple-200'>
              <CheckCircle className='mr-1 size-3' />
              Verified Member
            </Badge>
          </div>
        </div>

        {/* Two-column grid layout */}
        <div className='relative grid gap-8 lg:grid-cols-2 lg:gap-12'>
          {/* Left Column: Profile info and stats */}
          <div className='space-y-6'>
            {/* Name, Title, Company */}
            <div className='space-y-3'>
              <div>
                <div>
                  <h1 className='text-2xl font-bold text-gray-900 lg:text-3xl'>
                    {`${profile.firstName || ''} ${profile.lastName || ''}`.trim() ||
                      'User'}
                  </h1>
                  {profile.displayName && (
                    <p className='text-base italic text-gray-600'>
                      &ldquo;{profile.displayName}&rdquo;
                    </p>
                  )}
                </div>
              </div>
              {profile.currentEmployment?.jobTitle && (
                <p className='text-lg font-medium text-gray-700'>
                  {profile.currentEmployment.jobTitle}
                </p>
              )}

              {profile.currentEmployment?.company && (
                <div className='flex items-center gap-2 text-gray-600'>
                  <Building className='size-4' />
                  <span className='text-sm font-medium'>
                    {profile.currentEmployment.company}
                  </span>
                </div>
              )}
            </div>
            {/* Social Links */}
            <div className='space-y-3'>
              <h3 className='text-sm font-medium text-gray-900'>
                Connect with me
              </h3>
              <div className='flex items-center gap-3'>
                {socialLinks?.linkedinUrl && (
                  <motion.a
                    href={socialLinks.linkedinUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:bg-purple-50 hover:text-purple-600'
                    aria-label='LinkedIn'
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Linkedin className='size-4' />
                  </motion.a>
                )}
                {socialLinks?.githubUrl && (
                  <motion.a
                    href={socialLinks.githubUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:bg-purple-50 hover:text-purple-600'
                    aria-label='GitHub'
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Github className='size-4' />
                  </motion.a>
                )}
                {socialLinks?.twitterUrl && (
                  <motion.a
                    href={socialLinks.twitterUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:bg-purple-50 hover:text-purple-600'
                    aria-label='Twitter'
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Twitter className='size-4' />
                  </motion.a>
                )}
                {socialLinks?.websiteUrl && (
                  <motion.a
                    href={socialLinks.websiteUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='rounded-lg border border-gray-200 p-2 text-gray-500 transition-colors hover:bg-purple-50 hover:text-purple-600'
                    aria-label='Website'
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Globe className='size-4' />
                  </motion.a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Enhanced availability section */}
          <div className='space-y-6'>
            {/* Availability Section */}
            {profile.availability && (
              <div className='space-y-4 rounded-lg bg-gradient-to-r from-purple-50 to-indigo-50 p-4'>
                <div className='flex items-center gap-2'>
                  <div
                    className={`size-2 rounded-full ${
                      profile.availability.status === 'Available'
                        ? 'bg-green-500'
                        : profile.availability.status === 'Busy'
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                    }`}
                  ></div>
                  <span className='text-sm font-medium text-gray-900'>
                    {profile.availability.status === 'Available'
                      ? 'Available for collaboration'
                      : profile.availability.status}
                  </span>
                </div>

                <div className='space-y-2 text-xs text-gray-600'>
                  {profile.availability.responseTime && (
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2'>
                        <Clock className='size-3' />
                        <span>Response time:</span>
                      </div>
                      <span className='font-medium'>
                        {profile.availability.responseTime === 'Within 24 hours'
                          ? 'Within 24h'
                          : profile.availability.responseTime}
                      </span>
                    </div>
                  )}
                  {profile.availability.timeCommitment && (
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-2'>
                        <Calendar className='size-3' />
                        <span>Time commitment:</span>
                      </div>
                      <span className='font-medium'>
                        {profile.availability.timeCommitment}
                      </span>
                    </div>
                  )}
                  {profile.geographicPreferences &&
                    profile.geographicPreferences.length > 0 && (
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-2'>
                          <Pin className='size-3' />
                          <span>Location:</span>
                        </div>
                        <span className='font-medium'>
                          {profile.geographicPreferences.join(', ')}
                        </span>
                      </div>
                    )}
                  {profile.availability.preferredMeetingTimes &&
                    profile.availability.preferredMeetingTimes.length > 0 && (
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-2'>
                          <MessageCircle className='size-3' />
                          <span>Preferred time:</span>
                        </div>
                        <span className='font-medium'>
                          {profile.availability.preferredMeetingTimes.join(
                            ', ',
                          )}
                        </span>
                      </div>
                    )}
                  {profile.availability.availableForTypes &&
                    profile.availability.availableForTypes.length > 0 && (
                      <div className='space-y-1'>
                        <div className='text-xs font-medium text-gray-700'>
                          Available for:
                        </div>
                        <div className='flex flex-wrap gap-1'>
                          {profile.availability.availableForTypes.map(
                            (type, index) => (
                              <Badge
                                key={index}
                                variant='outline'
                                className='text-xs'
                              >
                                {type}
                              </Badge>
                            ),
                          )}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            )}
          </div>

          {/* Vertical separator - hidden on mobile */}
          <div className='absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-gray-200 lg:block'></div>
        </div>
      </CardContent>
    </Card>
  );
}
