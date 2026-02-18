'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import {
  PillTagList,
  stringArrayToItems,
} from '@/components/ui/custom/PillTags';
import { MapPin } from 'lucide-react';
import { PublicProfile } from '@/lib/types/profile';

interface CollaborationSectionProps {
  profile: PublicProfile;
}

export function CollaborationSection({ profile }: CollaborationSectionProps) {
  const hasCollaborationData =
    (profile.collaborationInterests &&
      profile.collaborationInterests.length > 0) ||
    (profile.innovationAreas && profile.innovationAreas.length > 0) ||
    (profile.industryFocus && profile.industryFocus.length > 0) ||
    (profile.geographicPreferences && profile.geographicPreferences.length > 0);

  if (!hasCollaborationData) {
    return null;
  }

  return (
    <Card className='w-full border border-gray-100 bg-white shadow-sm'>
      <CardContent className='space-y-8 p-8'>
        {/* COLLABORATION INTERESTS & GOALS Section */}
        {profile.collaborationInterests &&
          profile.collaborationInterests.length > 0 && (
            <>
              <div className='space-y-6'>
                <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
                  COLLABORATION INTERESTS & GOALS
                </h2>
                <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                  {profile.collaborationInterests.map((interest, index) => {
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        whileHover={{
                          scale: 1.1,
                          y: -4,
                          transition: {
                            duration: 0.001,
                            delay: 0,
                          },
                          transitionEnd: {
                            scale: 1,
                            duration: 0.001,
                            delay: 0,
                          },
                        }}
                        className='group rounded-lg bg-gradient-to-r from-purple-50 to-indigo-50 p-6 transition-all hover:from-purple-100 hover:to-indigo-100 hover:shadow-md'
                      >
                        {/* Content */}
                        <div className='space-y-3'>
                          <h3 className='text-lg font-semibold text-gray-900'>
                            {interest.collaborationInterest.name}
                          </h3>
                          <p className='text-sm text-gray-600'>
                            {interest.collaborationInterest.description}
                          </p>
                          {interest.goalDescriptor && (
                            <div className='border-t border-purple-100 pt-3'>
                              <p className='text-xs font-medium uppercase tracking-wider text-purple-600'>
                                My Goals
                              </p>
                              <p className='mt-1 text-sm italic text-gray-700'>
                                &quot;{interest.goalDescriptor}&quot;
                              </p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Divider */}
              <div className='h-px bg-gray-200'></div>
            </>
          )}

        {/* INNOVATION AREAS Section */}
        {profile.innovationAreas && profile.innovationAreas.length > 0 && (
          <>
            <div className='space-y-6'>
              <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
                INNOVATION AREAS
              </h2>
              <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                {profile.innovationAreas.map((area, index) => {
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      whileHover={{
                        scale: 1.1,
                        y: -4,
                        transition: {
                          duration: 0.001,
                          delay: 0,
                        },
                        transitionEnd: {
                          scale: 1,
                          duration: 0.001,
                          delay: 0,
                        },
                      }}
                      className='group rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 p-6 transition-all hover:from-green-100 hover:to-emerald-100 hover:shadow-md'
                    >
                      {/* Content */}
                      <div className='space-y-3'>
                        <h3 className='text-lg font-semibold text-gray-900'>
                          {area.innovationArea.name}
                        </h3>
                        <p className='text-sm text-gray-600'>
                          {area.innovationArea.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Divider */}
            <div className='h-px bg-gray-200'></div>
          </>
        )}

        {/* Two column layout for Industry Focus and Geographic Preferences */}
        {(profile.industryFocus?.length > 0 ||
          profile.geographicPreferences?.length > 0) && (
          <div className='grid gap-8 lg:grid-cols-2'>
            {/* INDUSTRY FOCUS Section */}
            {profile.industryFocus && profile.industryFocus.length > 0 && (
              <div className='space-y-4'>
                <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
                  INDUSTRY FOCUS
                </h2>
                <div className='flex flex-wrap gap-2'>
                  <PillTagList
                    items={stringArrayToItems(profile.industryFocus)}
                    size='medium'
                    variant='secondary'
                    color='purple'
                    animate={true}
                  />
                </div>
              </div>
            )}

            {/* GEOGRAPHIC PREFERENCES Section */}
            {profile.geographicPreferences &&
              profile.geographicPreferences.length > 0 && (
                <div className='space-y-4'>
                  <h2 className='text-sm font-semibold uppercase tracking-wider text-gray-600'>
                    GEOGRAPHIC PREFERENCES
                  </h2>
                  <div className='flex items-center gap-2 text-base'>
                    <MapPin className='size-5 text-purple-600' />
                    <PillTagList
                      items={stringArrayToItems(profile.geographicPreferences)}
                      size='medium'
                      variant='secondary'
                      color='purple'
                      animate={true}
                    />
                  </div>
                </div>
              )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
