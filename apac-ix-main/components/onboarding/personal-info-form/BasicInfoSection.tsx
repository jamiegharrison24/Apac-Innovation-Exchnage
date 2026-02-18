'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AvatarUpload } from '@/components/onboarding/AvatarUpload';
import { PillTag } from '@/components/ui/custom/PillTags';
import { referenceDataApi } from '@/lib/api';
import type {
  UseFormRegister,
  FieldErrors,
  UseFormSetValue,
} from 'react-hook-form';
import type { OnboardingPersonalInfoFormData } from '@/components/onboarding/types';

interface BasicInfoSectionProps {
  register: UseFormRegister<OnboardingPersonalInfoFormData>;
  errors: FieldErrors<OnboardingPersonalInfoFormData>;
  setValue: UseFormSetValue<OnboardingPersonalInfoFormData>;
  watchedValues: OnboardingPersonalInfoFormData;
}

export function BasicInfoSection({
  register,
  errors,
  setValue,
  watchedValues,
}: BasicInfoSectionProps) {
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [languageSearch, setLanguageSearch] = useState('');
  const [isClient, setIsClient] = useState(false);
  const [languages, setLanguages] = useState<string[]>([]);
  const [loadingLanguages, setLoadingLanguages] = useState(true);

  // Fetch languages from API
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await referenceDataApi.getLanguages();
        if (response.success && response.data) {
          setLanguages(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch languages:', error);
        // Fallback to basic languages if API fails
        setLanguages([
          'English',
          'Mandarin',
          'Cantonese',
          'Spanish',
          'French',
          'Japanese',
        ]);
      } finally {
        setLoadingLanguages(false);
      }
    };

    void fetchLanguages();
  }, []);

  // Prevent hydration mismatch by ensuring client-side rendering
  React.useEffect(() => {
    setIsClient(true);
    if (watchedValues.languagesSpoken) {
      setSelectedLanguages(watchedValues.languagesSpoken);
    }
  }, [watchedValues.languagesSpoken]);

  // Filtered languages
  const filteredLanguages = languages.filter(
    (lang) =>
      lang.toLowerCase().includes(languageSearch.toLowerCase()) &&
      !selectedLanguages.includes(lang),
  );

  const addLanguage = (language: string) => {
    if (!selectedLanguages.includes(language)) {
      const newLanguages = [...selectedLanguages, language];
      setSelectedLanguages(newLanguages);
      setValue('languagesSpoken', newLanguages);
      setLanguageSearch('');
    }
  };

  const removeLanguage = (language: string) => {
    const newLanguages = selectedLanguages.filter((l) => l !== language);
    setSelectedLanguages(newLanguages);
    setValue('languagesSpoken', newLanguages);
  };

  return (
    <div className='space-y-8'>
      <div>
        <h3 className='mb-4 text-lg font-medium text-gray-900'>
          Basic Information
        </h3>
        <p className='mb-6 text-sm text-gray-600'>
          Tell us about yourself and your background
        </p>
      </div>

      {/* Avatar Upload */}
      <AvatarUpload
        value={watchedValues.avatar}
        onChange={(value) => setValue('avatar', value)}
      />

      {/* Name Fields */}
      <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
        <div>
          <Label
            htmlFor='firstName'
            className='text-sm font-semibold text-gray-800'
          >
            First Name <span className='text-red-500'>*</span>
          </Label>
          <Input
            id='firstName'
            placeholder='Your legal first name'
            className={`mt-2 border-gray-300 bg-white ${
              errors.firstName
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : 'focus:border-purple-500 focus:ring-purple-200'
            }`}
            {...register('firstName')}
          />
          <AnimatePresence>
            {errors.firstName && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-1 text-sm text-red-500'
              >
                {errors.firstName.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div>
          <Label
            htmlFor='lastName'
            className='text-sm font-medium text-gray-700'
          >
            Last Name <span className='text-red-500'>*</span>
          </Label>
          <Input
            id='lastName'
            placeholder='Your legal last name'
            className={`mt-2 border-gray-300 bg-white ${
              errors.lastName
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : ''
            }`}
            {...register('lastName')}
          />
          <AnimatePresence>
            {errors.lastName && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-1 text-sm text-red-500'
              >
                {errors.lastName.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Display Name and Email */}
      <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
        <div>
          <Label
            htmlFor='displayName'
            className='text-sm font-medium text-gray-700'
          >
            Display Name (Optional)
          </Label>
          <Input
            id='displayName'
            placeholder='How would you like to be addressed?'
            className={`mt-2 border-gray-300 bg-white ${
              errors.displayName
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : ''
            }`}
            {...register('displayName')}
          />
          <p className='mt-1 text-xs text-gray-500'>
            If left blank, we will use your first and last name
          </p>
          <AnimatePresence>
            {errors.displayName && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-1 text-sm text-red-500'
              >
                {errors.displayName.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div>
          <Label htmlFor='email' className='text-sm font-medium text-gray-700'>
            Email Address
          </Label>
          <Input
            id='email'
            type='email'
            readOnly
            className='mt-2 border-gray-300 bg-gray-50 text-gray-600'
            {...register('email')}
          />
          <p className='mt-1 text-xs text-gray-500'>
            Email from your registration account
          </p>
          <AnimatePresence>
            {errors.email && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-1 text-sm text-red-500'
              >
                {errors.email.message ||
                  'We could not detect your email. Please go back and log in again.'}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile */}
      <div>
        <Label htmlFor='mobile' className='text-sm font-medium text-gray-700'>
          Mobile Phone
        </Label>
        <Input
          id='mobile'
          placeholder='What is your mobile number?'
          className={`mt-2 border-gray-300 bg-white ${
            errors.mobile
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : ''
          }`}
          {...register('mobile')}
        />
        <AnimatePresence>
          {errors.mobile && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className='mt-1 text-sm text-red-500'
            >
              {errors.mobile.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Languages */}
      <div>
        <Label className='text-sm font-medium text-gray-700'>
          Languages Spoken <span className='text-red-500'>*</span>
        </Label>
        <p className='mt-1 text-sm text-gray-600'>
          Search and select all languages you speak
        </p>

        {/* Search Input */}
        <div className='relative mt-2'>
          {loadingLanguages ? (
            <div className='animate-pulse'>
              <div className='h-10 rounded border bg-gray-200'></div>
            </div>
          ) : (
            <>
              <Input
                type='text'
                placeholder='Search languages...'
                value={languageSearch}
                onChange={(e) => setLanguageSearch(e.target.value)}
                className='border-gray-300 bg-white'
              />

              {/* Dropdown with filtered options */}
              {languageSearch && filteredLanguages.length > 0 && (
                <div className='absolute top-full z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-md border border-gray-300 bg-white shadow-lg'>
                  {filteredLanguages.slice(0, 8).map((language) => (
                    <button
                      key={language}
                      type='button'
                      onClick={() => addLanguage(language)}
                      className='block w-full px-4 py-2 text-left text-sm hover:bg-gray-100'
                    >
                      {language}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Selected Pills */}
        {isClient && selectedLanguages.length > 0 && (
          <div className='mt-3 flex flex-wrap gap-2'>
            {selectedLanguages.map((language) => (
              <PillTag
                key={language}
                text={language}
                size='medium'
                variant='secondary'
                color='purple'
                onRemove={() => removeLanguage(language)}
                animate
              />
            ))}
          </div>
        )}

        <AnimatePresence>
          {errors.languagesSpoken && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className='mt-1 text-sm text-red-500'
            >
              {errors.languagesSpoken.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Bio */}
      <div>
        <Label htmlFor='bio' className='text-sm font-medium text-gray-700'>
          Bio (Optional)
        </Label>
        <Textarea
          id='bio'
          placeholder="Tell us about yourself, your expertise, and what you're looking for"
          className='mt-1 min-h-[120px] resize-none'
          {...register('bio')}
        />
      </div>
    </div>
  );
}
