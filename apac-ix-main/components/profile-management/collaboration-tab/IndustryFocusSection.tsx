'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Plus, Loader2, AlertCircle } from 'lucide-react';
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

export function IndustryFocusSection() {
  const { data, updateIndustryFocus } = useProfileStore();
  const { isOpen, open, close } = useModal();
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [industryOptions, setIndustryOptions] = useState<string[]>([]);
  const [loadingIndustries, setLoadingIndustries] = useState(false);

  const industryFocus = data.industryFocus || [];

  // Fetch industries when modal opens
  useEffect(() => {
    if (isOpen && industryOptions.length === 0) {
      void fetchIndustries();
    }
  }, [isOpen, industryOptions.length]);

  const fetchIndustries = async () => {
    setLoadingIndustries(true);
    try {
      const response = await referenceDataApi.getIndustries();
      if (response.success && response.data) {
        setIndustryOptions(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch industries:', error);
      // Fallback to some default industries if API fails
      setIndustryOptions([
        'Technology',
        'Finance',
        'Healthcare',
        'Manufacturing',
        'Education',
        'Real Estate',
        'Energy',
        'Transportation',
        'Retail',
        'Agriculture',
      ]);
    }
    setLoadingIndustries(false);
  };

  const handleOpenModal = () => {
    setSelectedIndustries([...industryFocus]);
    setApiError(null);
    open();
  };

  const handleToggleIndustry = (industry: string) => {
    setSelectedIndustries((prev) => {
      if (prev.includes(industry)) {
        return prev.filter((i) => i !== industry);
      }
      if (prev.length >= 10) {
        setApiError('You can select up to 10 industries maximum');
        return prev;
      }
      setApiError(null);
      return [...prev, industry];
    });
  };

  const handleSave = async () => {
    if (selectedIndustries.length === 0) {
      setApiError('Please select at least one industry');
      return;
    }

    setApiLoading(true);
    setApiError(null);

    const result = await updateIndustryFocus(selectedIndustries);

    if (result.success) {
      close();
    } else {
      setApiError(result.error || 'Failed to update industry focus');
    }

    setApiLoading(false);
  };

  const handleRemoveIndustry = async (industry: string) => {
    const updatedIndustries = industryFocus.filter((i) => i !== industry);

    if (updatedIndustries.length === 0) {
      setApiError('You must have at least one industry selected');
      return;
    }

    setApiLoading(true);
    const result = await updateIndustryFocus(updatedIndustries);

    if (!result.success) {
      setApiError(result.error || 'Failed to remove industry');
    }

    setApiLoading(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <Building2 className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Industry Focus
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
            Manage Industries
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
          {industryFocus.length === 0 ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <Building2 className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No industries selected
              </h3>
              <p className='mt-2 text-gray-600'>
                Select the industries you want to collaborate in
              </p>
              <Button onClick={handleOpenModal} className='mt-4'>
                <Plus className='mr-2 size-4' />
                Select Industries
              </Button>
            </div>
          ) : (
            <div className='space-y-4'>
              <PillTagList
                items={stringArrayToItems(industryFocus)}
                size='medium'
                variant='secondary'
                color='purple'
                onRemove={(id) => void handleRemoveIndustry(id)}
                disabled={apiLoading}
                animate
              />

              {/* Industry Focus Info */}
              <div className='rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
                <p className='text-sm text-gray-700'>
                  <strong>Industry Targeting:</strong> Your selected industries
                  help match you with relevant partners and opportunities. Focus
                  on sectors where you have expertise or want to expand your
                  network across the APAC innovation ecosystem.
                </p>
              </div>
            </div>
          )}
        </div>

        {industryFocus.length > 0 && (
          <p className='mt-4 text-sm text-gray-600'>
            {industryFocus.length} of 10 industries selected
          </p>
        )}
      </motion.div>

      {/* Industry Selection Modal */}
      <Dialog open={isOpen} onOpenChange={close}>
        <DialogContent className='max-h-[80vh] max-w-2xl overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Select Industry Focus</DialogTitle>
          </DialogHeader>

          <div className='space-y-4'>
            <div>
              <Label className='mb-2 text-sm font-medium'>
                Choose up to 10 industries for collaboration
              </Label>
              {loadingIndustries ? (
                <div className='flex h-32 items-center justify-center'>
                  <Loader2 className='size-6 animate-spin text-gray-500' />
                </div>
              ) : (
                <div className='grid grid-cols-2 gap-3'>
                  {industryOptions.map((industry) => (
                    <div key={industry} className='flex items-center space-x-2'>
                      <Checkbox
                        id={industry}
                        checked={selectedIndustries.includes(industry)}
                        onCheckedChange={() => handleToggleIndustry(industry)}
                        disabled={
                          !selectedIndustries.includes(industry) &&
                          selectedIndustries.length >= 10
                        }
                      />
                      <Label
                        htmlFor={industry}
                        className='cursor-pointer text-sm font-normal'
                      >
                        {industry}
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedIndustries.length > 0 && (
              <div className='rounded-lg bg-gray-50 p-3'>
                <p className='text-sm text-gray-700'>
                  <strong>Selected:</strong> {selectedIndustries.length} of 10
                  industries
                </p>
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
                disabled={selectedIndustries.length === 0 || apiLoading}
                className='min-w-[100px]'
              >
                {apiLoading ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Saving...
                  </>
                ) : (
                  'Save Industries'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
