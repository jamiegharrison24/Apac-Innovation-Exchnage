'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MessageSquare, Mail, Send, AlertCircle } from 'lucide-react';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import type { PrivacySettings } from '@/components/profile-management/types';

export function CommunicationPreferencesSection() {
  const { data, updatePrivacySettings } = useProfileStore();
  const privacySettings = data?.privacySettings;
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleMessagingChange = async (
    value: PrivacySettings['messagingOptions'],
  ) => {
    setApiLoading(true);
    setApiError(null);

    const result = await updatePrivacySettings({ messagingOptions: value });

    if (!result.success) {
      setApiError(result.error || 'Failed to update messaging preferences');
    }

    setApiLoading(false);
  };

  const handleEmailChange = async (
    field:
      | 'newsletter'
      | 'recommendedMatches'
      | 'industryAlert'
      | 'marketingEmails',
    checked: boolean,
  ) => {
    setApiLoading(true);
    setApiError(null);

    const result = await updatePrivacySettings({ [field]: checked });

    if (!result.success) {
      setApiError(result.error || 'Failed to update email preferences');
    }

    setApiLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className='rounded-xl bg-white p-8 shadow-sm'
    >
      <div className='mb-6 flex items-center gap-3'>
        <div className='flex size-10 items-center justify-center rounded-lg bg-purple-100'>
          <MessageSquare className='size-5 text-purple-600' />
        </div>
        <h2 className='text-lg font-medium'>Communication Preferences</h2>
      </div>

      {/* Error Alert */}
      {apiError && (
        <Alert variant='destructive' className='mb-6'>
          <AlertCircle className='size-4' />
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      {/* Messaging Options */}
      <div className='mb-8'>
        <div className='mb-2 flex items-center gap-2'>
          <Send className='size-4 text-gray-500' />
          <h3 className='text-base font-medium'>Messaging Options</h3>
        </div>
        <p className='mb-4 text-sm text-muted-foreground'>
          Control who can send you messages
        </p>

        <RadioGroup
          value={privacySettings?.messagingOptions ?? 'connections'}
          onValueChange={(value) =>
            void handleMessagingChange(
              value as PrivacySettings['messagingOptions'],
            )
          }
          disabled={apiLoading}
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
                    Only your connections can message you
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
                  <div className='font-medium'>No One</div>
                  <div className='text-sm text-muted-foreground'>
                    Disable direct messaging
                  </div>
                </div>
              </Label>
            </motion.div>
          </motion.div>
        </RadioGroup>
      </div>

      {/* Email Subscriptions */}
      <div>
        <div className='mb-2 flex items-center gap-2'>
          <Mail className='size-4 text-gray-500' />
          <h3 className='text-base font-medium'>Email Subscriptions</h3>
        </div>
        <p className='mb-4 text-sm text-muted-foreground'>
          Manage what emails you receive
        </p>

        <div className='space-y-4'>
          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className='flex items-center justify-between rounded-lg border p-4'
          >
            <div>
              <div className='font-medium'>Newsletter</div>
              <div className='text-sm text-muted-foreground'>
                Monthly updates and insights
              </div>
            </div>
            <Switch
              checked={privacySettings?.newsletter ?? false}
              onCheckedChange={(checked) =>
                void handleEmailChange('newsletter', checked)
              }
              disabled={apiLoading}
            />
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className='flex items-center justify-between rounded-lg border p-4'
          >
            <div>
              <div className='font-medium'>Recommended Matches</div>
              <div className='text-sm text-muted-foreground'>
                Suggestions for connections and opportunities
              </div>
            </div>
            <Switch
              checked={privacySettings?.recommendedMatches ?? false}
              onCheckedChange={(checked) =>
                void handleEmailChange('recommendedMatches', checked)
              }
              disabled={apiLoading}
            />
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className='flex items-center justify-between rounded-lg border p-4'
          >
            <div>
              <div className='font-medium'>Industry Alert</div>
              <div className='text-sm text-muted-foreground'>
                Important updates in your industry
              </div>
            </div>
            <Switch
              checked={privacySettings?.industryAlert ?? false}
              onCheckedChange={(checked) =>
                void handleEmailChange('industryAlert', checked)
              }
              disabled={apiLoading}
            />
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className='flex items-center justify-between rounded-lg border p-4'
          >
            <div>
              <div className='font-medium'>Marketing Communications</div>
              <div className='text-sm text-muted-foreground'>
                Product updates and promotional content
              </div>
            </div>
            <Switch
              checked={privacySettings?.marketingEmails ?? false}
              onCheckedChange={(checked) =>
                void handleEmailChange('marketingEmails', checked)
              }
              disabled={apiLoading}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
