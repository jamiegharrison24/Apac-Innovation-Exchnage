'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Eye, Search } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { UseFormSetValue, FieldErrors } from 'react-hook-form';
import type { OnboardingPrivacyFormData } from '@/lib/schemas/privacy';

interface PrivacyControlSectionProps {
  profileVisibility: 'public' | 'members' | 'private';
  showInSearch: boolean;
  appearInSuggestions: boolean;
  setValue: UseFormSetValue<OnboardingPrivacyFormData>;
  errors: FieldErrors<OnboardingPrivacyFormData>;
}

export function PrivacyControlSection({
  profileVisibility,
  showInSearch,
  appearInSuggestions,
  setValue,
  errors,
}: PrivacyControlSectionProps) {
  return (
    <div>
      <div className='mb-6'>
        <Label className='mb-2 flex items-center gap-2 text-lg font-medium'>
          <Shield className='size-5 text-purple-600' />
          Privacy Control
        </Label>
        <p className='text-sm text-muted-foreground'>
          Control who can see your profile and how you appear in searches
        </p>
      </div>

      <div className='space-y-6'>
        {/* Profile Visibility */}
        <div>
          <h3 className='mb-1 text-base font-medium'>Profile Visibility</h3>
          <p className='mb-4 text-sm text-muted-foreground'>
            Control who can see your profile information
          </p>
          {errors.profileVisibility && (
            <p className='mb-2 text-sm text-red-600'>
              {errors.profileVisibility.message}
            </p>
          )}

          <RadioGroup
            value={profileVisibility}
            onValueChange={(value) =>
              setValue(
                'profileVisibility',
                value as 'public' | 'members' | 'private',
              )
            }
            className='space-y-3'
          >
            <motion.div
              className='group flex items-start space-x-3'
              whileHover='hover'
              whileTap='tap'
            >
              <motion.div
                variants={{
                  hover: { scale: 1.05 },
                  tap: { scale: 0.95 },
                }}
                className='mt-0.5'
              >
                <RadioGroupItem value='public' id='public' />
              </motion.div>
              <motion.div
                variants={{
                  hover: { scale: 1.01 },
                  tap: { scale: 0.99 },
                }}
                className='flex-1'
              >
                <Label htmlFor='public' className='cursor-pointer'>
                  <div>
                    <div className='font-medium'>🌍 Public</div>
                    <div className='text-sm text-muted-foreground'>
                      Your profile is visible to everyone, including non-members
                    </div>
                  </div>
                </Label>
              </motion.div>
            </motion.div>

            <motion.div
              className='group flex items-start space-x-3'
              whileHover='hover'
              whileTap='tap'
            >
              <motion.div
                variants={{
                  hover: { scale: 1.05 },
                  tap: { scale: 0.95 },
                }}
                className='mt-0.5'
              >
                <RadioGroupItem value='members' id='members' />
              </motion.div>
              <motion.div
                variants={{
                  hover: { scale: 1.01 },
                  tap: { scale: 0.99 },
                }}
                className='flex-1'
              >
                <Label htmlFor='members' className='cursor-pointer'>
                  <div>
                    <div className='font-medium'>👥 Members Only</div>
                    <div className='text-sm text-muted-foreground'>
                      Only APAC Innovation Exchange members can view your
                      profile
                    </div>
                  </div>
                </Label>
              </motion.div>
            </motion.div>

            <motion.div
              className='group flex items-start space-x-3'
              whileHover='hover'
              whileTap='tap'
            >
              <motion.div
                variants={{
                  hover: { scale: 1.05 },
                  tap: { scale: 0.95 },
                }}
                className='mt-0.5'
              >
                <RadioGroupItem value='private' id='private' />
              </motion.div>
              <motion.div
                variants={{
                  hover: { scale: 1.01 },
                  tap: { scale: 0.99 },
                }}
                className='flex-1'
              >
                <Label htmlFor='private' className='cursor-pointer'>
                  <div>
                    <div className='font-medium'>🔒 Private</div>
                    <div className='text-sm text-muted-foreground'>
                      Your profile is only visible to you and approved
                      connections
                    </div>
                  </div>
                </Label>
              </motion.div>
            </motion.div>
          </RadioGroup>
        </div>

        {/* Discovery Settings */}
        <div className='space-y-4'>
          <h3 className='text-base font-medium'>Discovery Settings</h3>

          {/* Show in Search */}
          <motion.div
            className='group flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50'
            whileHover='hover'
            whileTap='tap'
          >
            <motion.div
              variants={{
                hover: { scale: 1.01 },
                tap: { scale: 0.99 },
              }}
              className='flex items-center space-x-3'
            >
              <Search className='size-5 text-gray-500' />
              <div>
                <div className='font-medium'>Show in Search Results</div>
                <div className='text-sm text-muted-foreground'>
                  Allow others to find you through search
                </div>
              </div>
            </motion.div>
            <Switch
              checked={showInSearch}
              onCheckedChange={(checked) => setValue('showInSearch', checked)}
            />
          </motion.div>

          {/* Appear in Suggestions */}
          <motion.div
            className='group flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50'
            whileHover='hover'
            whileTap='tap'
          >
            <motion.div
              variants={{
                hover: { scale: 1.01 },
                tap: { scale: 0.99 },
              }}
              className='flex items-center space-x-3'
            >
              <Eye className='size-5 text-gray-500' />
              <div>
                <div className='font-medium'>Appear in Suggestions</div>
                <div className='text-sm text-muted-foreground'>
                  Be suggested to other members as a potential connection
                </div>
              </div>
            </motion.div>
            <Switch
              checked={appearInSuggestions}
              onCheckedChange={(checked) =>
                setValue('appearInSuggestions', checked)
              }
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
