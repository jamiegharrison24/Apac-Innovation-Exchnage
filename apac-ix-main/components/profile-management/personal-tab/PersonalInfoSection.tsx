'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Edit2,
  Languages,
  Loader2,
  AlertCircle,
  User,
  Mail,
  Smartphone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BaseEditModal } from '@/components/profile-management/modals/BaseEditModal';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import {
  personalInfoConfig,
  type PersonalInfoFormData,
} from '@/components/profile-management/config/sections.config';
import { referenceDataApi } from '@/lib/api';
import type { SectionConfig } from '@/lib/types';

export function PersonalInfoSection() {
  const { data, updatePersonalInfo } = useProfileStore();
  const { isOpen, open, close } = useModal();
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [enhancedConfig, setEnhancedConfig] =
    useState<SectionConfig>(personalInfoConfig);

  // Fetch languages from API
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await referenceDataApi.getLanguages();
        if (response.success && response.data) {
          // Create enhanced config with API data
          const updatedConfig = {
            ...personalInfoConfig,
            fields: personalInfoConfig.fields.map((field) =>
              field.name === 'languagesSpoken'
                ? { ...field, options: response.data }
                : field,
            ),
          };
          setEnhancedConfig(updatedConfig);
        }
      } catch (error) {
        console.error('Failed to fetch languages:', error);
        // Keep the original config if API fails
      }
    };

    void fetchLanguages();
  }, []);

  // Check if core personal info is empty
  const isEmpty =
    !data.firstName && !data.lastName && !data.displayName && !data.bio;

  const handleEdit = () => {
    setApiError(null);
    open();
  };

  // Create memoized personal info object for stable reference
  const personalInfoForModal = useMemo(
    () => ({
      firstName: data.firstName || '',
      lastName: data.lastName || '',
      displayName: data.displayName || '',
      mobile: data.mobile || '',
      languagesSpoken: data.languagesSpoken || [],
      bio: data.bio || '',
    }),
    [
      data.firstName,
      data.lastName,
      data.displayName,
      data.mobile,
      data.languagesSpoken,
      data.bio,
    ],
  );

  const handleSave = async (formData: PersonalInfoFormData) => {
    setApiLoading(true);
    setApiError(null);

    const result = await updatePersonalInfo(formData);

    if (result.success) {
      close();
    } else {
      setApiError(result.error || 'Failed to update personal information');
    }

    setApiLoading(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <User className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Personal Information
            </h2>
          </div>
          <Button
            variant='ghost'
            onClick={handleEdit}
            disabled={apiLoading}
            className='flex items-center gap-1 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700'
          >
            {apiLoading ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <Edit2 className='size-4' />
            )}
            {isEmpty ? 'Add Info' : 'Edit'}
          </Button>
        </div>

        {/* Error Alert */}
        {apiError && (
          <Alert variant='destructive' className='mb-4'>
            <AlertCircle className='size-4' />
            <AlertDescription>{apiError}</AlertDescription>
          </Alert>
        )}

        <div className='space-y-4'>
          {isEmpty ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <User className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                Complete your profile
              </h3>
              <p className='mt-2 text-gray-600'>
                Add your personal information to help others connect with you
                for collaboration opportunities
              </p>
              <Button
                onClick={handleEdit}
                className='mt-4'
                disabled={apiLoading}
              >
                {apiLoading ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Loading...
                  </>
                ) : (
                  <>
                    <Edit2 className='mr-2 size-4' />
                    Add Personal Info
                  </>
                )}
              </Button>
            </div>
          ) : (
            <>
              <div>
                <h3 className='text-xl font-semibold text-gray-900'>
                  {`${data.firstName || ''} ${data.lastName || ''}`.trim() ||
                    'User'}
                </h3>
                {data.displayName?.trim() && (
                  <p className='text-sm italic text-gray-600'>
                    &quot;{data.displayName}&quot;
                  </p>
                )}
                {data.currentEmployment && (
                  <p className='mt-1 text-sm text-gray-600'>
                    {data.currentEmployment.jobTitle} at{' '}
                    {data.currentEmployment.company}
                  </p>
                )}
              </div>

              {/* Bio */}
              {data.bio && (
                <p className='text-sm leading-relaxed text-gray-700'>
                  {data.bio}
                </p>
              )}

              <div className='flex flex-wrap gap-4 text-sm'>
                {/* Mobile */}
                {data.mobile && (
                  <div className='flex items-center gap-2 text-gray-600'>
                    <Smartphone className='size-4' />
                    <span>{data.mobile}</span>
                  </div>
                )}

                {/* Email */}
                {data.email && (
                  <div className='flex items-center gap-2 text-gray-600'>
                    <Mail className='size-4' />
                    <span>{data.email}</span>
                  </div>
                )}

                {/* Languages */}
                {data.languagesSpoken && data.languagesSpoken.length > 0 && (
                  <div className='flex items-center gap-2 text-gray-600'>
                    <Languages className='size-4' />
                    <span>{data.languagesSpoken.join(', ')}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>

      <BaseEditModal
        open={isOpen}
        onOpenChange={close}
        onSave={handleSave}
        config={enhancedConfig}
        loading={apiLoading}
        item={personalInfoForModal}
      />
    </>
  );
}
