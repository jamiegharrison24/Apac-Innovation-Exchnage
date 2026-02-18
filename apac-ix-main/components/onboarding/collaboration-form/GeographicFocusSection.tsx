'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Globe } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PillTag } from '@/components/ui/custom/PillTags';
import { referenceDataApi } from '@/lib/api';
import type { UseFormSetValue, FieldErrors } from 'react-hook-form';
import type { OnboardingCollaborationFormData } from '@/components/onboarding/types';

interface GeographicFocusSectionProps {
  selectedCountries: string[];
  setValue: UseFormSetValue<OnboardingCollaborationFormData>;
  errors: FieldErrors<OnboardingCollaborationFormData>;
}

export function GeographicFocusSection({
  selectedCountries,
  setValue,
  errors,
}: GeographicFocusSectionProps) {
  const [geographicSearch, setGeographicSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [countries, setCountries] = useState<string[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(true);

  // Fetch regions from API
  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await referenceDataApi.getRegions();
        if (response.success && response.data) {
          setCountries(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch regions:', error);
        // Fallback to basic countries if API fails
        setCountries([
          'Australia',
          'China',
          'India',
          'Singapore',
          'Japan',
          'South Korea',
        ]);
      } finally {
        setLoadingCountries(false);
      }
    };

    void fetchRegions();
  }, []);

  // Filter countries based on search
  const filteredCountries = countries.filter(
    (country) =>
      country.toLowerCase().includes(geographicSearch.toLowerCase()) &&
      !selectedCountries.includes(country),
  );

  const addCountry = (country: string) => {
    if (!selectedCountries.includes(country)) {
      const updated = [...selectedCountries, country];
      setValue('geographicPreferences', updated);
      setGeographicSearch('');
      setShowDropdown(false);
    }
  };

  const removeCountry = (country: string) => {
    const updated = selectedCountries.filter((c) => c !== country);
    setValue('geographicPreferences', updated);
  };

  return (
    <div>
      <div className='mb-4'>
        <Label className='mb-2 flex items-center gap-2 text-base font-medium'>
          <Globe className='size-4 text-purple-600' />
          Geographic Focus
        </Label>
        <p className='mb-4 text-sm text-muted-foreground'>
          Which countries or regions are you interested in for collaboration?
        </p>
        {errors.geographicPreferences && (
          <p className='mb-2 text-sm text-red-600'>
            {errors.geographicPreferences.message}
          </p>
        )}
      </div>

      <div className='relative'>
        {loadingCountries ? (
          <div className='animate-pulse'>
            <div className='h-10 rounded border bg-gray-200'></div>
          </div>
        ) : (
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400' />
            <Input
              type='text'
              placeholder='Search countries or regions...'
              value={geographicSearch}
              onChange={(e) => {
                setGeographicSearch(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => {
                // Delay to allow click on dropdown items
                setTimeout(() => setShowDropdown(false), 200);
              }}
              className={`mt-1 pl-10 ${
                errors.geographicPreferences
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                  : ''
              }`}
            />
          </div>
        )}

        {/* Dropdown */}
        {showDropdown && geographicSearch && filteredCountries.length > 0 && (
          <div className='absolute top-full z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg'>
            {filteredCountries.slice(0, 10).map((country) => (
              <button
                key={country}
                type='button'
                onClick={() => addCountry(country)}
                className='flex w-full items-center justify-between px-4 py-2 text-left hover:bg-gray-50'
              >
                <span className='text-sm'>{country}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Countries */}
      {selectedCountries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className='mt-4'
        >
          <div className='flex flex-wrap gap-2'>
            <AnimatePresence>
              {selectedCountries.map((country) => (
                <motion.div
                  key={country}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                >
                  <PillTag
                    text={country}
                    size='medium'
                    variant='secondary'
                    color='purple'
                    onRemove={() => removeCountry(country)}
                    animate
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <p className='mt-2 text-xs text-gray-500'>
            {selectedCountries.length}{' '}
            {selectedCountries.length === 1
              ? 'country/region'
              : 'countries/regions'}{' '}
            selected
          </p>
        </motion.div>
      )}

      {/* Key Markets Suggestion */}
      {selectedCountries.length === 0 &&
        !geographicSearch &&
        !loadingCountries && (
          <div className='mt-4'>
            <p className='mb-2 text-xs font-medium text-gray-600'>
              Key APAC markets:
            </p>
            <div className='flex flex-wrap gap-2'>
              {countries.slice(0, 5).map((country) => (
                <button
                  key={country}
                  type='button'
                  onClick={() => addCountry(country)}
                  className='rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-600 transition-colors hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700'
                >
                  + {country}
                </button>
              ))}
            </div>
          </div>
        )}
    </div>
  );
}
