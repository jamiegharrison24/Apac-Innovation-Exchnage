'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Globe, Plus, Loader2, AlertCircle, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  PillTagList,
  stringArrayToItems,
} from '@/components/ui/custom/PillTags';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import { referenceDataApi } from '@/lib/api';

export function GeographicPreferencesSection() {
  const { data, updateGeographicPreferences } = useProfileStore();
  const { isOpen, open, close } = useModal();
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [regionOptions, setRegionOptions] = useState<string[]>([]);
  const [loadingRegions, setLoadingRegions] = useState(false);

  const geographicPreferences = data.geographicPreferences || [];

  // Fetch regions when modal opens
  useEffect(() => {
    if (isOpen && regionOptions.length === 0) {
      void fetchRegions();
    }
  }, [isOpen, regionOptions.length]);

  const fetchRegions = async () => {
    setLoadingRegions(true);
    try {
      const response = await referenceDataApi.getRegions();
      if (response.success && response.data) {
        setRegionOptions(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch regions:', error);
      // Fallback to default regions if API fails
      setRegionOptions([
        'China',
        'Australia',
        'Singapore',
        'Japan',
        'South Korea',
        'India',
        'Malaysia',
        'Thailand',
        'Vietnam',
        'Indonesia',
        'Philippines',
        'New Zealand',
        'Hong Kong',
        'Taiwan',
      ]);
    }
    setLoadingRegions(false);
  };

  const handleOpenModal = () => {
    setSelectedRegions([...geographicPreferences]);
    setApiError(null);
    open();
  };

  const handleToggleRegion = (region: string) => {
    setSelectedRegions((prev) => {
      if (prev.includes(region)) {
        return prev.filter((r) => r !== region);
      }
      if (prev.length >= 10) {
        setApiError('You can select up to 10 regions maximum');
        return prev;
      }
      setApiError(null);
      return [...prev, region];
    });
  };

  const handleSave = async () => {
    if (selectedRegions.length === 0) {
      setApiError('Please select at least one region');
      return;
    }

    setApiLoading(true);
    setApiError(null);

    const result = await updateGeographicPreferences(selectedRegions);

    if (result.success) {
      close();
    } else {
      setApiError(result.error || 'Failed to update geographic preferences');
    }

    setApiLoading(false);
  };

  const handleRemoveRegion = async (region: string) => {
    const updatedRegions = geographicPreferences.filter((r) => r !== region);

    if (updatedRegions.length === 0) {
      setApiError('You must have at least one region selected');
      return;
    }

    setApiLoading(true);
    const result = await updateGeographicPreferences(updatedRegions);

    if (!result.success) {
      setApiError(result.error || 'Failed to remove region');
    }

    setApiLoading(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <Globe className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Geographic Preferences
            </h2>
          </div>
          <Button
            variant='ghost'
            onClick={handleOpenModal}
            disabled={apiLoading}
            className='flex items-center gap-1 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700'
          >
            {apiLoading ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <Plus className='size-4' />
            )}
            Manage Regions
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
          {geographicPreferences.length === 0 ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <Globe className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No regions selected
              </h3>
              <p className='mt-2 text-gray-600'>
                Select the regions where you want to collaborate
              </p>
              <Button onClick={handleOpenModal} className='mt-4'>
                <Plus className='mr-2 size-4' />
                Select Regions
              </Button>
            </div>
          ) : (
            <div className='space-y-3'>
              <PillTagList
                items={stringArrayToItems(geographicPreferences).map(
                  (item) => ({
                    ...item,
                    icon: <MapPin className='size-3' />,
                  }),
                )}
                size='medium'
                variant='secondary'
                color='purple'
                onRemove={(id) => void handleRemoveRegion(id)}
                disabled={apiLoading}
                animate
              />

              {/* Visual map or info */}
              <div className='rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
                <p className='text-sm text-gray-700'>
                  <strong>Coverage:</strong> Your collaboration network spans{' '}
                  {geographicPreferences.length} region
                  {geographicPreferences.length !== 1 ? 's' : ''} across the
                  Asia-Pacific region, enabling cross-border partnerships and
                  market expansion opportunities.
                </p>
              </div>
            </div>
          )}
        </div>

        {geographicPreferences.length > 0 && (
          <p className='mt-4 text-sm text-gray-600'>
            {geographicPreferences.length} of 10 regions selected
          </p>
        )}
      </motion.div>

      {/* Region Selection Modal */}
      <Dialog open={isOpen} onOpenChange={close}>
        <DialogContent className='max-h-[80vh] max-w-2xl overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Select Geographic Preferences</DialogTitle>
          </DialogHeader>

          <div className='space-y-4'>
            <div>
              <Label className='mb-2 text-sm font-medium'>
                Choose up to 10 regions for collaboration focus
              </Label>
              <p className='mb-4 text-xs text-gray-600'>
                Select the countries and regions where you want to build
                partnerships and explore opportunities.
              </p>

              {loadingRegions ? (
                <div className='flex h-32 items-center justify-center'>
                  <Loader2 className='size-6 animate-spin text-gray-500' />
                </div>
              ) : (
                <div className='grid grid-cols-2 gap-3'>
                  {regionOptions.map((region) => (
                    <div key={region} className='flex items-center space-x-2'>
                      <Checkbox
                        id={region}
                        checked={selectedRegions.includes(region)}
                        onCheckedChange={() => handleToggleRegion(region)}
                        disabled={
                          !selectedRegions.includes(region) &&
                          selectedRegions.length >= 10
                        }
                      />
                      <Label
                        htmlFor={region}
                        className='cursor-pointer text-sm font-normal'
                      >
                        {region}
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedRegions.length > 0 && (
              <div className='rounded-lg bg-gray-50 p-3'>
                <p className='text-sm text-gray-700'>
                  <strong>Selected:</strong> {selectedRegions.length} of 10
                  regions
                </p>
                <PillTagList
                  items={stringArrayToItems(selectedRegions)}
                  size='medium'
                  variant='secondary'
                  color='purple'
                  className='mt-2'
                />
              </div>
            )}

            {/* Error Display */}
            {apiError && (
              <Alert variant='destructive'>
                <AlertCircle className='size-4' />
                <AlertDescription>{apiError}</AlertDescription>
              </Alert>
            )}

            {/* Action Buttons */}
            <div className='flex justify-end gap-2 pt-4'>
              <Button variant='outline' onClick={close}>
                Cancel
              </Button>
              <Button
                onClick={() => void handleSave()}
                disabled={selectedRegions.length === 0 || apiLoading}
                className='min-w-[100px]'
              >
                {apiLoading ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Saving...
                  </>
                ) : (
                  'Save Regions'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
