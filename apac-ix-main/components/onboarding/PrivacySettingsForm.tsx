'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Cookies from 'js-cookie';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  onboardingPrivacySchema,
  type OnboardingPrivacyFormData,
} from '@/lib/schemas/privacy';
import { useOnboardingStorage } from './hooks/useOnboardingStorage';
import { OnboardingCompletionModal } from './OnboardingCompletionModal';
import {
  mapOnboardingDataToApiRequestWithIds,
  validateOnboardingData,
  createOnboardingProgressSteps,
} from './utils/onboardingMapper';
import { onboardingApi } from '@/lib/api';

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

  const { handleSubmit, setValue, watch, reset } =
    useForm<OnboardingPrivacyFormData>({
      resolver: zodResolver(onboardingPrivacySchema),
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

      await new Promise((resolve) => setTimeout(resolve, 800)); // Simulate processing

      // Step 2: Resolve data references
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[1],
      }));

      // Transform data to API format with ID mapping
      const apiRequest = await mapOnboardingDataToApiRequestWithIds(allData);

      await new Promise((resolve) => setTimeout(resolve, 800));

      // Step 3: Save profile
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[2],
      }));

      await new Promise((resolve) => setTimeout(resolve, 800));

      // Step 4: Process participation
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[3],
      }));

      await new Promise((resolve) => setTimeout(resolve, 800));

      // Step 5: Set privacy settings
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[4],
      }));

      // Get auth token from cookies
      const authToken = Cookies.get('auth_token');
      if (!authToken) {
        throw new Error('Authentication required. Please log in again.');
      }

      // Make API call to complete onboarding
      const response = await onboardingApi.completeOnboarding(
        authToken,
        apiRequest,
      );

      if (!response.success) {
        throw new Error(response.message || 'Failed to complete onboarding');
      }

      await new Promise((resolve) => setTimeout(resolve, 800));

      // Step 6: Finalize
      setLoadingState((prev) => ({
        ...prev,
        progress: progressSteps[5],
      }));

      await new Promise((resolve) => setTimeout(resolve, 500));

      // Clear localStorage on success
      clearAllData();

      // Mark as successful
      setLoadingState((prev) => ({
        ...prev,
        isLoading: false,
        success: true,
      }));

      // Auto-redirect after success
      setTimeout(() => {
        router.push('/profile-management');
      }, 2000);
    } catch (error) {
      console.error('Onboarding completion failed:', error);
      setLoadingState((prev) => ({
        ...prev,
        isLoading: false,
        error:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred',
      }));
    }
  };

  const handleRetry = () => {
    setLoadingState({
      isLoading: false,
      progress: null,
      error: null,
      success: false,
    });
    void completeOnboarding();
  };

  const onSubmit = (data: OnboardingPrivacyFormData) => {
    console.log('Privacy settings submitted:', data);

    // Save to localStorage
    saveStepData(data);

    // Open completion modal and start the process
    setIsCompletionModalOpen(true);
    void completeOnboarding();
  };

  const onError = (errors: unknown) => {
    console.log('Form validation errors:', errors);
  };

  // Get current form values
  const formValues = watch();

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      initial='hidden'
      animate='visible'
      variants={containerVariants}
      className='container mx-auto max-w-3xl px-4 py-8'
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit(onSubmit, onError)(e);
        }}
        className='space-y-8'
      >
        {/* Privacy Settings Card */}
        <motion.div
          variants={itemVariants}
          className='rounded-xl bg-white p-8 shadow-sm'
        >
          <h1 className='mb-2 text-2xl font-semibold'>Privacy Settings</h1>
          <p className='mb-8 text-muted-foreground'>Control your data</p>

          {/* Privacy Control Section */}
          <div className='space-y-8'>
            <div>
              <h2 className='mb-6 text-lg font-medium'>Privacy Control</h2>

              {/* Profile Visibility */}
              <div className='space-y-4'>
                <div>
                  <h3 className='mb-1 text-base font-medium'>
                    Profile Visibility
                  </h3>
                  <p className='mb-4 text-sm text-muted-foreground'>
                    Control who can see your profile information
                  </p>

                  <RadioGroup
                    value={formValues.profileVisibility}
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
            </div>

            {/* Discovery Settings */}
            <div>
              <h3 className='mb-1 text-base font-medium'>Discovery Settings</h3>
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
                    checked={formValues.showInSearch}
                    onCheckedChange={(checked) =>
                      setValue('showInSearch', checked)
                    }
                  />
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className='flex items-center justify-between rounded-lg border p-4'
                >
                  <div>
                    <div className='font-medium'>
                      Appear in `&quot;Suggested Connections&quot;`
                    </div>
                    <div className='text-sm text-muted-foreground'>
                      Allow us to suggest you to relevant members
                    </div>
                  </div>
                  <Switch
                    checked={formValues.appearInSuggestions}
                    onCheckedChange={(checked) =>
                      setValue('appearInSuggestions', checked)
                    }
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Communication Preferences Card */}
        <motion.div
          variants={itemVariants}
          className='rounded-xl bg-white p-8 shadow-sm'
        >
          <h2 className='mb-6 text-lg font-medium'>
            Communication Preferences
          </h2>

          {/* Messaging Options */}
          <div className='mb-8'>
            <h3 className='mb-1 text-base font-medium'>Messaging Options</h3>
            <p className='mb-4 text-sm text-muted-foreground'>
              Control who can send you messages
            </p>

            <RadioGroup
              value={formValues.messagingOptions}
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
            <h3 className='mb-1 text-base font-medium'>Email Subscriptions</h3>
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
                  checked={formValues.newsletter}
                  onCheckedChange={(checked) => setValue('newsletter', checked)}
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
                  checked={formValues.recommendedMatches}
                  onCheckedChange={(checked) =>
                    setValue('recommendedMatches', checked)
                  }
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
                  checked={formValues.industryAlert}
                  onCheckedChange={(checked) =>
                    setValue('industryAlert', checked)
                  }
                />
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Action buttons */}
        <div className='flex items-center justify-between'>
          <Button
            type='button'
            variant='outline'
            onClick={() => router.push('/onboarding/participation')}
            className='px-8'
          >
            Previous
          </Button>
          <Button type='submit' className='px-8'>
            Complete Setup
          </Button>
        </div>
      </form>

      {/* Onboarding Completion Modal */}
      <OnboardingCompletionModal
        open={isCompletionModalOpen}
        onOpenChange={setIsCompletionModalOpen}
        loadingState={loadingState}
        onRetry={handleRetry}
      />
    </motion.div>
  );
}
