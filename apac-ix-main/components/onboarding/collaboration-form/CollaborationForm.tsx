'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useOnboardingStorage } from '@/components/onboarding/hooks/useOnboardingStorage';
import { referenceDataApi } from '@/lib/api';
import { collaborationSchema } from '@/lib/schemas/collaboration';
import type { ApiCollaborationInterest } from '@/lib/types';
import type { OnboardingCollaborationFormData } from '@/components/onboarding/types';

// Import section components
import { IndustryFocusSection } from './IndustryFocusSection';
import { GeographicFocusSection } from './GeographicFocusSection';
import { CollaborationInterestsSection } from './CollaborationInterestsSection';

export function CollaborationForm() {
  const router = useRouter();
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [collaborationInterests, setCollaborationInterests] = useState<
    ApiCollaborationInterest[]
  >([]);
  const [dataError, setDataError] = useState<string | null>(null);

  const {
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingCollaborationFormData>({
    resolver: zodResolver(collaborationSchema),
    mode: 'onChange',
    defaultValues: {
      industryFocus: [],
      geographicPreferences: [],
      collaborationGoals: [],
    },
  });

  // Main onboarding storage
  const { saveStepData, loadStepData } = useOnboardingStorage({
    step: 'collaboration',
    watch,
    reset,
    defaultValues: {
      industryFocus: [],
      geographicPreferences: [],
      collaborationGoals: [],
    },
  });

  // Fetch collaboration interests on mount
  useEffect(() => {
    const fetchReferenceData = async () => {
      try {
        setIsLoadingData(true);
        setDataError(null);

        // Fetch collaboration interests from API
        const response = await referenceDataApi.getAllCollaborationInterests();
        if (response.success && response.data) {
          setCollaborationInterests(response.data);
        }

        // Load saved data from localStorage
        const savedData = loadStepData();
        if (savedData) {
          reset(savedData);
        }
      } catch (error) {
        console.error('Error fetching collaboration interests:', error);
        setDataError('Failed to load options. Please try refreshing the page.');
      } finally {
        setIsLoadingData(false);
      }
    };

    void fetchReferenceData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset]);

  const handleBack = () => {
    router.push('/onboarding/expertise-interest');
  };

  const handleSkip = () => {
    // Save empty data and move to next step
    saveStepData({
      industryFocus: [],
      geographicPreferences: [],
      collaborationGoals: [],
    });
    router.push('/onboarding/privacy-settings');
  };

  const watchedValues = watch();

  const onSubmit = async (data: OnboardingCollaborationFormData) => {
    console.log('Collaboration form submitted:', data);

    // Save to localStorage before navigation
    saveStepData(data);

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Navigate to the next step
    router.push('/onboarding/privacy-settings');
  };

  // Show loading state
  if (isLoadingData) {
    return (
      <div className='min-h-screen'>
        <div className='mx-auto max-w-4xl px-6 pb-8'>
          <Card className='mx-auto max-w-3xl border border-gray-200 bg-white shadow-xl'>
            <CardContent className='p-8 md:p-12'>
              <div className='flex items-center justify-center py-12'>
                <div className='text-center'>
                  <Loader2 className='mx-auto size-8 animate-spin text-purple-600' />
                  <p className='mt-4 text-gray-600'>Loading options...</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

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
                  Collaboration Preferences
                </h2>
                <p className='text-muted-foreground'>
                  Tell us how you want to connect and collaborate with the APAC
                  community
                </p>
              </div>

              {/* Optional Section Notice */}
              <Alert className='mb-6 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50'>
                <Info className='size-4 text-purple-600' />
                <AlertDescription className='text-gray-700'>
                  This section is optional. You can skip it and configure your
                  collaboration preferences later in your profile.
                </AlertDescription>
              </Alert>

              {/* Error Alert */}
              {dataError && (
                <Alert className='mb-6 border-red-200 bg-red-50'>
                  <AlertDescription className='text-red-600'>
                    {dataError}
                  </AlertDescription>
                </Alert>
              )}

              {/* Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSubmit(onSubmit)(e);
                }}
                className='space-y-8'
              >
                {/* Industry Focus Section */}
                <IndustryFocusSection
                  selectedIndustries={watchedValues.industryFocus || []}
                  setValue={setValue}
                  errors={errors}
                />

                {/* Geographic Focus Section */}
                <GeographicFocusSection
                  selectedCountries={watchedValues.geographicPreferences || []}
                  setValue={setValue}
                  errors={errors}
                />

                {/* Collaboration Interests Section */}
                <CollaborationInterestsSection
                  collaborationGoals={watchedValues.collaborationGoals || []}
                  availableInterests={collaborationInterests}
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
                  <div className='flex gap-3'>
                    <Button
                      type='button'
                      variant='ghost'
                      onClick={handleSkip}
                      className='text-gray-600 hover:text-gray-900'
                    >
                      Skip for now
                    </Button>
                    <Button
                      type='submit'
                      disabled={isSubmitting}
                      className='px-8'
                    >
                      {isSubmitting ? 'Saving...' : 'Continue'}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
