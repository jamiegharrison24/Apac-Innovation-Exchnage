'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Mail, Users, TrendingUp, Bell } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { UseFormSetValue, FieldErrors } from 'react-hook-form';
import type { OnboardingPrivacyFormData } from '@/lib/schemas/privacy';

interface CommunicationPreferencesSectionProps {
  messagingOptions: 'everyone' | 'connections' | 'off';
  newsletter: boolean;
  recommendedMatches: boolean;
  industryAlert: boolean;
  marketingEmails: boolean;
  setValue: UseFormSetValue<OnboardingPrivacyFormData>;
  errors: FieldErrors<OnboardingPrivacyFormData>;
}

export function CommunicationPreferencesSection({
  messagingOptions,
  newsletter,
  recommendedMatches,
  industryAlert,
  marketingEmails,
  setValue,
  errors,
}: CommunicationPreferencesSectionProps) {
  return (
    <div>
      <div className='mb-6'>
        <Label className='mb-2 flex items-center gap-2 text-lg font-medium'>
          <MessageSquare className='size-5 text-purple-600' />
          Communication Preferences
        </Label>
        <p className='text-sm text-muted-foreground'>
          Control how you receive communications and notifications
        </p>
      </div>

      <div className='space-y-6'>
        {/* Messaging Options */}
        <div>
          <h3 className='mb-1 text-base font-medium'>Messaging Options</h3>
          <p className='mb-4 text-sm text-muted-foreground'>
            Control who can send you messages
          </p>
          {errors.messagingOptions && (
            <p className='mb-2 text-sm text-red-600'>
              {errors.messagingOptions.message}
            </p>
          )}

          <RadioGroup
            value={messagingOptions}
            onValueChange={(value) =>
              setValue(
                'messagingOptions',
                value as 'everyone' | 'connections' | 'off',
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
                <RadioGroupItem value='everyone' id='everyone' />
              </motion.div>
              <motion.div
                variants={{
                  hover: { scale: 1.01 },
                  tap: { scale: 0.99 },
                }}
                className='flex-1'
              >
                <Label htmlFor='everyone' className='cursor-pointer'>
                  <div>
                    <div className='font-medium'>Anyone</div>
                    <div className='text-sm text-muted-foreground'>
                      Any member can message you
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
                <RadioGroupItem value='connections' id='connections' />
              </motion.div>
              <motion.div
                variants={{
                  hover: { scale: 1.01 },
                  tap: { scale: 0.99 },
                }}
                className='flex-1'
              >
                <Label htmlFor='connections' className='cursor-pointer'>
                  <div>
                    <div className='font-medium'>Connections Only</div>
                    <div className='text-sm text-muted-foreground'>
                      Only people you&apos;re connected with can message you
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
                <RadioGroupItem value='off' id='off' />
              </motion.div>
              <motion.div
                variants={{
                  hover: { scale: 1.01 },
                  tap: { scale: 0.99 },
                }}
                className='flex-1'
              >
                <Label htmlFor='off' className='cursor-pointer'>
                  <div>
                    <div className='font-medium'>No Messages</div>
                    <div className='text-sm text-muted-foreground'>
                      Disable all messaging (you can still message others)
                    </div>
                  </div>
                </Label>
              </motion.div>
            </motion.div>
          </RadioGroup>
        </div>

        {/* Email Notifications */}
        <div className='space-y-4'>
          <h3 className='text-base font-medium'>Email Notifications</h3>

          {/* Newsletter */}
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
              <Mail className='size-5 text-gray-500' />
              <div>
                <div className='font-medium'>Newsletter</div>
                <div className='text-sm text-muted-foreground'>
                  Weekly updates on innovation trends and opportunities
                </div>
              </div>
            </motion.div>
            <Switch
              checked={newsletter}
              onCheckedChange={(checked) => setValue('newsletter', checked)}
            />
          </motion.div>

          {/* Recommended Matches */}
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
              <Users className='size-5 text-gray-500' />
              <div>
                <div className='font-medium'>Recommended Matches</div>
                <div className='text-sm text-muted-foreground'>
                  Get notified about potential collaboration partners
                </div>
              </div>
            </motion.div>
            <Switch
              checked={recommendedMatches}
              onCheckedChange={(checked) =>
                setValue('recommendedMatches', checked)
              }
            />
          </motion.div>

          {/* Industry Alerts */}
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
              <TrendingUp className='size-5 text-gray-500' />
              <div>
                <div className='font-medium'>Industry Alerts</div>
                <div className='text-sm text-muted-foreground'>
                  Important updates and news in your industry sectors
                </div>
              </div>
            </motion.div>
            <Switch
              checked={industryAlert}
              onCheckedChange={(checked) => setValue('industryAlert', checked)}
            />
          </motion.div>

          {/* Marketing Emails */}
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
              <Bell className='size-5 text-gray-500' />
              <div>
                <div className='font-medium'>Marketing Emails</div>
                <div className='text-sm text-muted-foreground'>
                  Product updates, events, and promotional content
                </div>
              </div>
            </motion.div>
            <Switch
              checked={marketingEmails}
              onCheckedChange={(checked) =>
                setValue('marketingEmails', checked)
              }
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
