'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Building2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PillTag } from '@/components/ui/custom/PillTags';
import { referenceDataApi } from '@/lib/api';
import type { UseFormSetValue, FieldErrors } from 'react-hook-form';
import type { OnboardingCollaborationFormData } from '@/components/onboarding/types';

interface IndustryFocusSectionProps {
  selectedIndustries: string[];
  setValue: UseFormSetValue<OnboardingCollaborationFormData>;
  errors: FieldErrors<OnboardingCollaborationFormData>;
}

export function IndustryFocusSection({
  selectedIndustries,
  setValue,
  errors,
}: IndustryFocusSectionProps) {
  const [industrySearch, setIndustrySearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [industries, setIndustries] = useState<string[]>([]);
  const [loadingIndustries, setLoadingIndustries] = useState(true);

  // Fetch industries from API
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await referenceDataApi.getIndustries();
        if (response.success && response.data) {
          setIndustries(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch industries:', error);
        // Fallback to basic industries if API fails
        setIndustries([
          'Technology',
          'Finance',
          'Healthcare',
          'Manufacturing',
          'Education',
        ]);
      } finally {
        setLoadingIndustries(false);
      }
    };

    void fetchIndustries();
  }, []);

  // Filter industries based on search
  const filteredIndustries = industries.filter(
    (industry) =>
      industry.toLowerCase().includes(industrySearch.toLowerCase()) &&
      !selectedIndustries.includes(industry),
  );

  const addIndustry = (industry: string) => {
    if (!selectedIndustries.includes(industry)) {
      const updated = [...selectedIndustries, industry];
      setValue('industryFocus', updated);
      setIndustrySearch('');
      setShowDropdown(false);
    }
  };

  const removeIndustry = (industry: string) => {
    const updated = selectedIndustries.filter((i) => i !== industry);
    setValue('industryFocus', updated);
  };

  return (
    <div>
      <div className='mb-4'>
        <Label className='mb-2 flex items-center gap-2 text-base font-medium'>
          <Building2 className='size-4 text-purple-600' />
          Industry Focus
        </Label>
        <p className='mb-4 text-sm text-muted-foreground'>
          Which industries are you interested in collaborating with?
        </p>
        {errors.industryFocus && (
          <p className='mb-2 text-sm text-red-600'>
            {errors.industryFocus.message}
          </p>
        )}
      </div>

      <div className='relative'>
        {loadingIndustries ? (
          <div className='animate-pulse'>
            <div className='h-10 rounded border bg-gray-200'></div>
          </div>
        ) : (
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400' />
            <Input
              type='text'
              placeholder='Search industries...'
              value={industrySearch}
              onChange={(e) => {
                setIndustrySearch(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => {
                // Delay to allow click on dropdown items
                setTimeout(() => setShowDropdown(false), 200);
              }}
              className={`mt-1 pl-10 ${
                errors.industryFocus
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                  : ''
              }`}
            />
          </div>
        )}

        {/* Dropdown */}
        {showDropdown && industrySearch && filteredIndustries.length > 0 && (
          <div className='absolute top-full z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg'>
            {filteredIndustries.slice(0, 10).map((industry) => (
              <button
                key={industry}
                type='button'
                onClick={() => addIndustry(industry)}
                className='flex w-full items-center justify-between px-4 py-2 text-left hover:bg-gray-50'
              >
                <span className='text-sm'>{industry}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Industries */}
      {selectedIndustries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className='mt-4'
        >
          <div className='flex flex-wrap gap-2'>
            <AnimatePresence>
              {selectedIndustries.map((industry) => (
                <motion.div
                  key={industry}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                >
                  <PillTag
                    text={industry}
                    size='medium'
                    variant='secondary'
                    color='purple'
                    onRemove={() => removeIndustry(industry)}
                    animate
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <p className='mt-2 text-xs text-gray-500'>
            {selectedIndustries.length} industr
            {selectedIndustries.length === 1 ? 'y' : 'ies'} selected
          </p>
        </motion.div>
      )}

      {/* Popular Industries Suggestion */}
      {selectedIndustries.length === 0 &&
        !industrySearch &&
        !loadingIndustries && (
          <div className='mt-4'>
            <p className='mb-2 text-xs font-medium text-gray-600'>
              Popular industries:
            </p>
            <div className='flex flex-wrap gap-2'>
              {industries.slice(0, 5).map((industry) => (
                <button
                  key={industry}
                  type='button'
                  onClick={() => addIndustry(industry)}
                  className='rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-600 transition-colors hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700'
                >
                  + {industry}
                </button>
              ))}
            </div>
          </div>
        )}
    </div>
  );
}
