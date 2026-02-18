'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Link2,
  Plus,
  Linkedin,
  Github,
  Twitter,
  Globe,
  Edit2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BaseEditModal } from '@/components/profile-management/modals/BaseEditModal';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import {
  sectionConfigs,
  type SocialLinksFormData,
} from '@/components/profile-management/config/sections.config';
import type { SocialLinks } from '@/components/profile-management/types';

const socialIcons = {
  linkedinUrl: Linkedin,
  githubUrl: Github,
  twitterUrl: Twitter,
  websiteUrl: Globe,
};

const socialLabels = {
  linkedinUrl: 'LinkedIn',
  githubUrl: 'GitHub',
  twitterUrl: 'Twitter/X',
  websiteUrl: 'Website',
};

export function SocialLinksSection() {
  const { data, updateSocialLinks } = useProfileStore();
  const { isOpen, open, close } = useModal<SocialLinks>();
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Provide default empty object if socialLinks is undefined
  const socialLinks = data.socialLinks || {
    linkedinUrl: '',
    githubUrl: '',
    twitterUrl: '',
    websiteUrl: '',
  };

  // Convert to plain object for BaseEditModal compatibility
  const socialLinksForModal = {
    linkedinUrl: socialLinks.linkedinUrl || '',
    githubUrl: socialLinks.githubUrl || '',
    twitterUrl: socialLinks.twitterUrl || '',
    websiteUrl: socialLinks.websiteUrl || '',
  };
  const config = sectionConfigs.socialLinks;

  // Check if any social links are configured
  const hasLinks =
    socialLinks.linkedinUrl ||
    socialLinks.githubUrl ||
    socialLinks.twitterUrl ||
    socialLinks.websiteUrl;

  const handleEdit = () => {
    setApiError(null);
    open(socialLinksForModal);
  };

  const handleSave = async (formData: SocialLinksFormData) => {
    setApiLoading(true);
    setApiError(null);

    const result = await updateSocialLinks(formData);

    if (result.success) {
      close();
    } else {
      setApiError(result.error || 'Failed to update social links');
    }

    setApiLoading(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <Link2 className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Social & Professional Links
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
            ) : hasLinks ? (
              <>
                <Edit2 className='size-4' />
                Edit
              </>
            ) : (
              <>
                <Plus className='size-4' />
                Add Links
              </>
            )}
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
          {!hasLinks ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <Link2 className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No social links added yet
              </h3>
              <p className='mt-2 text-gray-600'>
                Add your professional profiles to help others connect with you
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
                    <Plus className='mr-2 size-4' />
                    Add Your Links
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className='grid gap-3'>
              {Object.entries(socialLinks).map(([key, url]) => {
                if (key === 'id' || !url) return null;

                const Icon = socialIcons[key as keyof typeof socialIcons];
                const label = socialLabels[key as keyof typeof socialLabels];

                // Skip if Icon or label is not found (safety check)
                if (!Icon || !label) return null;

                return (
                  <motion.a
                    key={key}
                    href={url as string}
                    target='_blank'
                    rel='noopener noreferrer'
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ x: 4 }}
                    className='flex items-center gap-3 rounded-lg border border-gray-200 p-3 transition-all hover:border-purple-200 hover:bg-purple-50'
                  >
                    <div className='flex size-8 items-center justify-center rounded-lg bg-gray-100'>
                      <Icon className='size-4 text-gray-600' />
                    </div>
                    <div className='flex-1'>
                      <p className='text-sm font-medium text-gray-900'>
                        {label}
                      </p>
                      <p className='truncate text-xs text-gray-500'>{url}</p>
                    </div>
                    <span className='text-gray-400'>→</span>
                  </motion.a>
                );
              })}
            </div>
          )}
        </div>

        {hasLinks && (
          <div className='mt-4 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
            <p className='text-sm text-gray-700'>
              <strong>Professional Network:</strong> Your social links make it
              easy for partners and collaborators to connect with you across
              platforms and learn more about your work.
            </p>
          </div>
        )}
      </motion.div>

      <BaseEditModal
        open={isOpen}
        onOpenChange={close}
        onSave={handleSave}
        config={config}
        item={socialLinksForModal}
        loading={apiLoading}
      />
    </>
  );
}
