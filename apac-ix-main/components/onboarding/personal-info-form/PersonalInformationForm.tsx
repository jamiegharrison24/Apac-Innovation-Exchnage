'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Cookies from 'js-cookie';
import { useAuth } from '@/components/auth/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { onboardingPersonalInfoSchema } from '@/lib/schemas/personal-info';
import { OnboardingPersonalInfoFormData } from '@/components/onboarding/types';
import { useOnboardingStorage } from '@/components/onboarding/hooks/useOnboardingStorage';
import { BasicInfoSection } from './BasicInfoSection';
import { SocialLinksSection } from './SocialLinksSection';
import { ProfessionalBackgroundSection } from './ProfessionalBackgroundSection';

export function PersonalInformationForm() {
  const router = useRouter();
  const { logout, user } = useAuth();

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingPersonalInfoFormData>({
    resolver: zodResolver(onboardingPersonalInfoSchema),
    mode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      displayName: '',
      email: '',
      mobile: '',
      languagesSpoken: [],
      bio: '',
      socialLinks: {
        linkedinUrl: '',
        githubUrl: '',
        twitterUrl: '',
        websiteUrl: '',
      },
      education: [],
      employment: [],
    },
  });

  // Main onboarding storage
  const { saveStepData } = useOnboardingStorage({
    step: 'personal-information',
    watch,
    reset,
    defaultValues: {
      firstName: '',
      lastName: '',
      displayName: '',
      email: '',
      mobile: '',
      languagesSpoken: [],
      bio: '',
      socialLinks: {
        linkedinUrl: '',
        githubUrl: '',
        twitterUrl: '',
        websiteUrl: '',
      },
      education: [],
      employment: [],
    },
  });

  // Fetch email for readonly display
  useEffect(() => {
    // Prefer email from authenticated user; fall back to cookie
    const emailFromAuth = user?.email;
    const emailFromCookie = Cookies.get('user_email');
    const email = emailFromAuth || emailFromCookie || '';
    setValue('email', email, { shouldValidate: true, shouldDirty: false });
  }, [setValue, user?.email, user]);

  const handleBack = () => {
    // Use logout to properly clear auth state and cookies
    logout();
    // Note: logout() already navigates to '/', so no need for router.push
  };

  const watchedValues = watch();

  const onSubmit = async (data: OnboardingPersonalInfoFormData) => {
    console.log('Personal information form submitted:', data);

    // Save to localStorage before navigation (handled by hook)
    saveStepData(data);

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Navigate to the next step
    router.push('/onboarding/expertise-interest');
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
                  Personal Information
                </h2>
                <p className='text-muted-foreground'>
                  Tell us about yourself, your background, and how to connect
                  with you
                </p>
              </div>

              {/* Form */}
              <form
                onSubmit={(e) => void handleSubmit(onSubmit)(e)}
                className='space-y-8'
              >
                {/* Basic Information Section */}
                <BasicInfoSection
                  register={register}
                  errors={errors}
                  setValue={setValue}
                  watchedValues={watchedValues}
                />
                {/* Social Links Section */}
                <SocialLinksSection register={register} errors={errors} />

                {/* Professional Background Section */}
                <ProfessionalBackgroundSection
                  register={register}
                  control={control}
                  errors={errors}
                  setValue={setValue}
                  watchedValues={watchedValues}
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
                    className='px-8'
                  >
                    {isSubmitting ? 'Saving...' : 'Continue'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
