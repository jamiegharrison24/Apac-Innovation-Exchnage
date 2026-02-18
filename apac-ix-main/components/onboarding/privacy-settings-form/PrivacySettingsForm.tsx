'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Cookies from 'js-cookie';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useOnboardingStorage } from '@/components/onboarding/hooks/useOnboardingStorage';
import {
  onboardingPrivacySchema,
  type OnboardingPrivacyFormData,
} from '@/lib/schemas/privacy';
import { OnboardingCompletionModal } from '../OnboardingCompletionModal';
import {
  mapOnboardingDataToApiRequestWithIds,
  validateOnboardingData,
  createOnboardingProgressSteps,
} from '../utils/onboardingMapper';
import { onboardingApi } from '@/lib/api';

// Import section components
import { PrivacyControlSection } from './PrivacyControlSection';
import { CommunicationPreferencesSection } from './CommunicationPreferencesSection';

export function PrivacySettingsForm() {
  const router = useRouter();
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false);
  const [loadingState, setLoadingState] = useState({
    isLoading: false,
    progress: null as {
      step: string;
      message: string;
      progress: number;
    } | null,
    error: null as string | null,
    success: false,
  });

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingPrivacyFormData>({
    resolver: zodResolver(onboardingPrivacySchema),
    mode: 'onChange',
    defaultValues: {
      profileVisibility: 'public',
      showInSearch: true,
      appearInSuggestions: true,
      messagingOptions: 'connections',
      newsletter: true,
      recommendedMatches: true,
      industryAlert: true,
      marketingEmails: false,
    },
  });

  // Centralized localStorage management
  const { saveStepData, loadAllData, clearAllData } = useOnboardingStorage({
    step: 'privacy-settings',
    watch,
    reset,
    defaultValues: {
      profileVisibility: 'public',
      showInSearch: true,
      appearInSuggestions: true,
      messagingOptions: 'connections',
      newsletter: true,
      recommendedMatches: true,
      industryAlert: true,
      marketingEmails: false,
    },
  });

  const completeOnboarding = async () => {
    try {
      setLoadingState({
        isLoading: true,
        progress: null,
        error: null,
        success: false,
      });

      const progressSteps = createOnboardingProgressSteps();

      // Step 1: Validate data
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[0],
      }));

      const allData = loadAllData();
      if (!allData) {
        throw new Error('No onboarding data found. Please complete all steps.');
      }

      const validationErrors = validateOnboardingData(allData);
      if (validationErrors.length > 0) {
        throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
      }

      await new Promise((resolve) => setTimeout(resolve, 800));

      // Step 2: Process data
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[1],
      }));

      const mappedData = await mapOnboardingDataToApiRequestWithIds(allData);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Step 3: Submit to API
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[2],
      }));

      const token = Cookies.get('auth_token');
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      const response = await onboardingApi.completeOnboarding(
        token,
        mappedData,
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to complete onboarding');
      }

      await new Promise((resolve) => setTimeout(resolve, 800));

      // Step 4: Finalize
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[3],
      }));

      clearAllData();
      await new Promise((resolve) => setTimeout(resolve, 500));

      setLoadingState({
        isLoading: false,
        progress: null,
        error: null,
        success: true,
      });

      // Auto-redirect after success
      setTimeout(() => {
        router.push('/profile-management');
      }, 2000);
    } catch (error) {
      console.error('Onboarding completion error:', error);
      setLoadingState({
        isLoading: false,
        progress: null,
        error:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred',
        success: false,
      });
    }
  };

  const handleBack = () => {
    router.push('/onboarding/collaboration');
  };

  const watchedValues = watch();

  const onSubmit = (data: OnboardingPrivacyFormData) => {
    console.log('Privacy settings form submitted:', data);

    // Save to localStorage
    saveStepData(data);

    // Open completion modal and start the process
    setIsCompletionModalOpen(true);
    void completeOnboarding();
  };

  return (
    <div className='min-h-screen'>
      <div className='mx-auto max-w-4xl px-6 pb-8'>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className='mx-auto max-w-3xl border border-gray-200 bg-white shadow-xl'>
            <CardContent className='p-8 md:p-12'>
              <div className='mb-8'>
                <h2 className='mb-2 text-2xl font-semibold text-gray-900'>
                  Privacy Settings
                </h2>
                <p className='text-muted-foreground'>
                  Control your privacy settings and communication preferences
                </p>
              </div>

              {/* Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSubmit(onSubmit)(e);
                }}
                className='space-y-8'
              >
                {/* Privacy Control Section */}
                <PrivacyControlSection
                  profileVisibility={watchedValues.profileVisibility}
                  showInSearch={watchedValues.showInSearch}
                  appearInSuggestions={watchedValues.appearInSuggestions}
                  setValue={setValue}
                  errors={errors}
                />

                {/* Communication Preferences Section */}
                <CommunicationPreferencesSection
                  messagingOptions={watchedValues.messagingOptions}
                  newsletter={watchedValues.newsletter}
                  recommendedMatches={watchedValues.recommendedMatches}
                  industryAlert={watchedValues.industryAlert}
                  marketingEmails={watchedValues.marketingEmails}
                  setValue={setValue}
                  errors={errors}
                />

                {/* Action Buttons */}
                <div className='flex justify-between pt-6'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={handleBack}
                    className='flex items-center gap-2'
                  >
                    <ArrowLeft className='size-4' />
                    Previous
                  </Button>
                  <Button
                    type='submit'
                    disabled={isSubmitting}
                    className='bg-purple-600 px-8 hover:bg-purple-700'
                  >
                    {isSubmitting ? 'Completing...' : 'Complete Onboarding'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Completion Modal */}
      <OnboardingCompletionModal
        open={isCompletionModalOpen}
        onOpenChange={(open) => {
          setIsCompletionModalOpen(open);
          if (!open && loadingState.success) {
            router.push('/profile-management');
          }
        }}
        loadingState={loadingState}
        onRetry={() => void completeOnboarding()}
      />
    </div>
  );
}
