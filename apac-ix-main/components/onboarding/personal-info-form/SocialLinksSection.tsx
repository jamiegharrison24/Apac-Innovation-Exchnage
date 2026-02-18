'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, Linkedin, Github, Twitter, Globe } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { OnboardingPersonalInfoFormData } from '@/components/onboarding/types';

interface SocialLinksSectionProps {
  register: UseFormRegister<OnboardingPersonalInfoFormData>;
  errors: FieldErrors<OnboardingPersonalInfoFormData>;
}

export function SocialLinksSection({
  register,
  errors,
}: SocialLinksSectionProps) {
  return (
    <div className='space-y-6'>
      <Separator className='my-8' />

      <div>
        <h3 className='mb-4 flex items-center text-lg font-medium text-gray-900'>
          <Link2 className='mr-2 size-5' />
          Social Links (Optional)
        </h3>
        <p className='mb-6 text-sm text-gray-600'>
          Add your professional social profiles to help others connect with you
        </p>
      </div>

      <div className='space-y-4'>
        {/* LinkedIn */}
        <div>
          <Label className='flex items-center text-sm font-medium text-gray-700'>
            <Linkedin className='mr-2 size-4 text-blue-600' />
            LinkedIn Profile
          </Label>
          <Input
            placeholder='https://linkedin.com/in/yourprofile'
            className={`mt-1 ${
              errors.socialLinks?.linkedinUrl
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : ''
            }`}
            {...register('socialLinks.linkedinUrl')}
          />
          <AnimatePresence>
            {errors.socialLinks?.linkedinUrl && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-1 text-sm text-red-500'
              >
                {errors.socialLinks.linkedinUrl.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* GitHub */}
        <div>
          <Label className='flex items-center text-sm font-medium text-gray-700'>
            <Github className='mr-2 size-4 text-gray-800' />
            GitHub Profile
          </Label>
          <Input
            placeholder='https://github.com/yourusername'
            className={`mt-1 ${
              errors.socialLinks?.githubUrl
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : ''
            }`}
            {...register('socialLinks.githubUrl')}
          />
          <AnimatePresence>
            {errors.socialLinks?.githubUrl && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-1 text-sm text-red-500'
              >
                {errors.socialLinks.githubUrl.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Twitter */}
        <div>
          <Label className='flex items-center text-sm font-medium text-gray-700'>
            <Twitter className='mr-2 size-4 text-blue-400' />
            Twitter/X Profile
          </Label>
          <Input
            placeholder='https://twitter.com/yourusername'
            className={`mt-1 ${
              errors.socialLinks?.twitterUrl
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : ''
            }`}
            {...register('socialLinks.twitterUrl')}
          />
          <AnimatePresence>
            {errors.socialLinks?.twitterUrl && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-1 text-sm text-red-500'
              >
                {errors.socialLinks.twitterUrl.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Website */}
        <div>
          <Label className='flex items-center text-sm font-medium text-gray-700'>
            <Globe className='mr-2 size-4 text-green-600' />
            Personal Website
          </Label>
          <Input
            placeholder='https://yourwebsite.com'
            className={`mt-1 ${
              errors.socialLinks?.websiteUrl
                ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                : ''
            }`}
            {...register('socialLinks.websiteUrl')}
          />
          <AnimatePresence>
            {errors.socialLinks?.websiteUrl && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className='mt-1 text-sm text-red-500'
              >
                {errors.socialLinks.websiteUrl.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
