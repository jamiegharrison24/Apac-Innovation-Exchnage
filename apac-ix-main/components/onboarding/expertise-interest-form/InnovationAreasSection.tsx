'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Lightbulb, Shuffle, Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { PillTag } from '@/components/ui/custom/PillTags';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { ApiInnovationArea } from '@/lib/types';
import type {
  UseFormSetValue,
  UseFormRegister,
  FieldErrors,
} from 'react-hook-form';
import { OnboardingExpertiseInterestFormData } from '@/components/onboarding/types';

interface InnovationAreasSectionProps {
  selectedAreaIds: string[];
  allInnovationAreas: ApiInnovationArea[];
  register: UseFormRegister<OnboardingExpertiseInterestFormData>;
  setValue: UseFormSetValue<OnboardingExpertiseInterestFormData>;
  errors: FieldErrors<OnboardingExpertiseInterestFormData>;
}

export function InnovationAreasSection({
  selectedAreaIds,
  allInnovationAreas,
  register,
  setValue,
  errors,
}: InnovationAreasSectionProps) {
  const [areaSearch, setAreaSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [randomSeed, setRandomSeed] = useState(0);

  // Get selected areas for display
  const selectedAreas = allInnovationAreas.filter((area) =>
    selectedAreaIds.includes(area.id),
  );

  // Get trending/popular innovation areas (randomized from API data)
  const trendingAreas = useMemo(() => {
    if (allInnovationAreas.length === 0) return [];

    // Create a seeded random function for consistent but randomized results
    const shuffled = [...allInnovationAreas].sort(
      () => 0.5 - Math.random() + randomSeed * 0.001,
    );

    // Take first 6-8 areas as "trending" and filter out already selected ones
    return shuffled
      .filter((area) => !selectedAreaIds.includes(area.id))
      .slice(0, 6); // Show max 6 trending areas
  }, [allInnovationAreas, selectedAreaIds, randomSeed]);

  // Filter areas based on search
  const filteredAreas = allInnovationAreas.filter(
    (area) =>
      (area.name.toLowerCase().includes(areaSearch.toLowerCase()) ||
        (area.description &&
          area.description.toLowerCase().includes(areaSearch.toLowerCase()))) &&
      !selectedAreaIds.includes(area.id),
  );

  const addInnovationArea = (area: ApiInnovationArea) => {
    if (selectedAreaIds.length >= 10) {
      return; // Don't add if at limit
    }
    if (!selectedAreaIds.includes(area.id)) {
      const updated = [...selectedAreaIds, area.id];
      setValue('innovationAreaIds', updated);
      setAreaSearch('');
      setShowDropdown(false);
    }
  };

  const removeInnovationArea = (areaId: string) => {
    const updated = selectedAreaIds.filter((id) => id !== areaId);
    setValue('innovationAreaIds', updated);
  };

  const shuffleTrendingAreas = () => {
    setRandomSeed((prev) => prev + 1);
  };

  return (
    <div className='space-y-6'>
      {/* Hidden field for form registration */}
      <input
        type='hidden'
        {...register('innovationAreaIds')}
        value={JSON.stringify(selectedAreaIds)}
      />

      <div>
        <h3 className='mb-4 text-lg font-medium text-gray-900'>
          Innovation Areas
        </h3>
        <p className='mb-6 text-sm text-gray-600'>
          Select areas of innovation that interest you for collaboration and
          knowledge exchange
        </p>

        {/* Form validation errors */}
        {errors.innovationAreaIds && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className='mb-4 rounded-md border border-red-200 bg-red-50 p-3'
          >
            <p className='text-sm text-red-600'>
              {errors.innovationAreaIds.message ||
                'Please check your innovation areas selection'}
            </p>
          </motion.div>
        )}
      </div>

      {/* Limit warning */}
      {selectedAreaIds.length >= 8 && (
        <Alert className='border-orange-200 bg-orange-50'>
          <Info className='size-4 text-orange-600' />
          <AlertDescription className='text-orange-700'>
            {selectedAreaIds.length >= 10
              ? "You've reached the maximum of 10 innovation areas."
              : `You can select up to ${10 - selectedAreaIds.length} more innovation areas.`}
          </AlertDescription>
        </Alert>
      )}

      {/* Search and Selection */}
      <div className='space-y-4'>
        <Label className='text-sm font-medium text-gray-700'>
          Search innovation areas
        </Label>

        <div className='relative'>
          <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400' />
          <Input
            type='text'
            placeholder='Search by name or description...'
            value={areaSearch}
            onChange={(e) => {
              setAreaSearch(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            className='pl-9'
          />

          {/* Dropdown */}
          {showDropdown && areaSearch && filteredAreas.length > 0 && (
            <div className='absolute top-full z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg'>
              {filteredAreas.slice(0, 10).map((area) => (
                <button
                  key={area.id}
                  type='button'
                  onClick={() => addInnovationArea(area)}
                  disabled={selectedAreaIds.length >= 10}
                  className='flex w-full items-start justify-between px-4 py-3 text-left hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50'
                >
                  <div className='flex-1'>
                    <div className='text-sm font-medium'>{area.name}</div>
                    {area.description && (
                      <div className='mt-1 line-clamp-2 text-xs text-gray-500'>
                        {area.description}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Trending Areas Quick Selection */}
      {trendingAreas.length > 0 && selectedAreaIds.length < 10 && (
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <Label className='text-sm font-medium text-gray-700'>
              Trending innovation areas
            </Label>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={shuffleTrendingAreas}
              className='flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700'
            >
              <Shuffle className='size-3' />
              Show different
            </Button>
          </div>

          <div className='flex flex-wrap gap-2'>
            {trendingAreas.map((area) => (
              <Button
                key={area.id}
                type='button'
                variant='outline'
                size='sm'
                onClick={() => addInnovationArea(area)}
                disabled={selectedAreaIds.length >= 10}
                className='h-8 px-3 text-xs hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50'
                title={area.description}
              >
                <Plus className='mr-1 size-3' />
                {area.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Innovation Areas Display */}
      {selectedAreas.length > 0 && (
        <div className='space-y-4'>
          <Separator />

          <div>
            <div className='mb-3 flex items-center gap-2'>
              <Lightbulb className='size-4 text-indigo-600' />
              <span className='text-sm font-medium text-gray-700'>
                Selected innovation areas ({selectedAreas.length}/10)
              </span>
            </div>
            <div className='flex flex-wrap gap-2'>
              <AnimatePresence>
                {selectedAreas.map((area) => (
                  <motion.div
                    key={area.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <PillTag
                      text={area.name}
                      size='medium'
                      variant='secondary'
                      color='purple'
                      onRemove={() => removeInnovationArea(area.id)}
                      animate
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      {/* Helper text */}
      {selectedAreas.length === 0 && (
        <p className='text-center text-sm italic text-gray-500'>
          No innovation areas selected yet. Search above or use the trending
          areas to get started.
        </p>
      )}
    </div>
  );
}
