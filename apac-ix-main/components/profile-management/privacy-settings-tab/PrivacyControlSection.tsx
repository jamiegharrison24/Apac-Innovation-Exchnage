'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Eye, Search, AlertCircle } from 'lucide-react';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import type { PrivacySettings } from '@/components/profile-management/types';

export function PrivacyControlSection() {
  const { data, updatePrivacySettings } = useProfileStore();
  const privacySettings = data?.privacySettings;
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleVisibilityChange = async (
    value: PrivacySettings['profileVisibility'],
  ) => {
    setApiLoading(true);
    setApiError(null);

    const result = await updatePrivacySettings({ profileVisibility: value });

    if (!result.success) {
      setApiError(result.error || 'Failed to update profile visibility');
    }

    setApiLoading(false);
  };

  const handleDiscoveryChange = async (
    field: 'showInSearch' | 'appearInSuggestions',
    checked: boolean,
  ) => {
    setApiLoading(true);
    setApiError(null);

    const result = await updatePrivacySettings({ [field]: checked });

    if (!result.success) {
      setApiError(result.error || 'Failed to update discovery settings');
    }

    setApiLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className='rounded-xl bg-white p-8 shadow-sm'
    >
      <div className='mb-6 flex items-center gap-3'>
        <div className='flex size-10 items-center justify-center rounded-lg bg-purple-100'>
          <Shield className='size-5 text-purple-600' />
        </div>
        <h2 className='text-lg font-medium'>Privacy Control</h2>
      </div>

      {/* Error Alert */}
      {apiError && (
        <Alert variant='destructive' className='mb-6'>
          <AlertCircle className='size-4' />
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      {/* Profile Visibility */}
      <div className='mb-8'>
        <div>
          <div className='mb-2 flex items-center gap-2'>
            <Eye className='size-4 text-gray-500' />
            <h3 className='text-base font-medium'>Profile Visibility</h3>
          </div>
          <p className='mb-4 text-sm text-muted-foreground'>
            Control who can see your profile information
          </p>

          <RadioGroup
            value={privacySettings?.profileVisibility ?? 'members'}
            onValueChange={(value) =>
              void handleVisibilityChange(
                value as PrivacySettings['profileVisibility'],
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
                    <div className='font-medium'>Public</div>
                    <div className='text-sm text-muted-foreground'>
                      Anyone can view your profile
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
                    <div className='font-medium'>Members Only</div>
                    <div className='text-sm text-muted-foreground'>
                      Only platform members can view your profile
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
                    <div className='font-medium'>Private</div>
                    <div className='text-sm text-muted-foreground'>
                      Only your connections can view your profile
                    </div>
                  </div>
                </Label>
              </motion.div>
            </motion.div>
          </RadioGroup>
        </div>
      </div>

      {/* Discovery Settings */}
      <div>
        <div className='mb-2 flex items-center gap-2'>
          <Search className='size-4 text-gray-500' />
          <h3 className='text-base font-medium'>Discovery Settings</h3>
        </div>
        <p className='mb-4 text-sm text-muted-foreground'>
          Control how others find you on the platform
        </p>

        <div className='space-y-4'>
          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className='flex items-center justify-between rounded-lg border p-4'
          >
            <div>
              <div className='font-medium'>Show up in search results</div>
              <div className='text-sm text-muted-foreground'>
                Allow others to find you when searching
              </div>
            </div>
            <Switch
              checked={privacySettings?.showInSearch ?? false}
              onCheckedChange={(checked) =>
                void handleDiscoveryChange('showInSearch', checked)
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
              <div className='font-medium'>
                Appear in &quot;Suggested Connections&quot;
              </div>
              <div className='text-sm text-muted-foreground'>
                Allow us to suggest you to relevant members
              </div>
            </div>
            <Switch
              checked={privacySettings?.appearInSuggestions ?? false}
              onCheckedChange={(checked) =>
                void handleDiscoveryChange('appearInSuggestions', checked)
              }
              disabled={apiLoading}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
