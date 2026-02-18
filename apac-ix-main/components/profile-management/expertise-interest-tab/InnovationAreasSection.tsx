'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Lightbulb,
  X,
  Loader2,
  AlertCircle,
  Search,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { PillTag } from '@/components/ui/custom/PillTags';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import { referenceDataApi } from '@/lib/api';
import type { ApiInnovationArea } from '@/lib/types';

export function InnovationAreasSection() {
  const { data, updateInnovationAreas } = useProfileStore();
  const { isOpen, open, close } = useModal();
  const [operationLoading, setOperationLoading] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [allAreas, setAllAreas] = useState<ApiInnovationArea[]>([]);
  const [selectedAreaIds, setSelectedAreaIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingAreas, setLoadingAreas] = useState(false);

  const innovationAreas = useMemo(
    () => data.innovationAreas || [],
    [data.innovationAreas],
  );

  // Fetch all available innovation areas when modal opens
  useEffect(() => {
    if (isOpen && allAreas.length === 0) {
      void fetchAllAreas();
    }
  }, [isOpen, allAreas.length]);

  // Initialize selected areas when modal opens - always sync with current store data
  useEffect(() => {
    if (isOpen) {
      const currentAreaIds = innovationAreas
        .map((area) => area.innovationAreaId)
        .filter((id): id is string => id != null);
      setSelectedAreaIds(currentAreaIds);
    }
  }, [isOpen, innovationAreas]);

  // Keep selected areas in sync with store data changes (for refresh scenarios)
  useEffect(() => {
    if (!isOpen) {
      const currentAreaIds = innovationAreas
        .map((area) => area.innovationAreaId)
        .filter((id): id is string => id != null);
      setSelectedAreaIds(currentAreaIds);
    }
  }, [innovationAreas, isOpen]);

  const fetchAllAreas = async () => {
    setLoadingAreas(true);
    try {
      const response = await referenceDataApi.getAllInnovationAreas();
      if (response.success && response.data) {
        setAllAreas(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch innovation areas:', error);
    }
    setLoadingAreas(false);
  };

  const filteredAreas = allAreas.filter(
    (area) =>
      area.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (area.description &&
        area.description.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  const handleOpenModal = () => {
    setApiError(null);
    open();
  };

  const handleCloseModal = () => {
    close();
    setSearchTerm('');
  };

  const handleToggleArea = (areaId: string) => {
    setSelectedAreaIds((prev) => {
      if (prev.includes(areaId)) {
        // Remove area if already selected
        return prev.filter((id) => id !== areaId);
      } else {
        // Check if we're at the limit (10 areas max)
        if (prev.length >= 10) {
          setApiError('You can select up to 10 innovation areas maximum');
          return prev; // Don't add if at limit
        }
        // Add area if under limit
        setApiError(null); // Clear any previous limit error
        return [...prev, areaId];
      }
    });
  };

  const handleSaveSelection = async () => {
    setApiError(null);
    setOperationLoading('update');

    const result = await updateInnovationAreas(selectedAreaIds);

    if (result.success) {
      close();
      setSearchTerm('');
    } else {
      setApiError(result.error || 'Failed to update innovation areas');
    }

    setOperationLoading(null);
  };

  const handleRemove = async (innovationAreaId: string) => {
    setApiError(null);
    setOperationLoading(`delete-${innovationAreaId}`);

    try {
      // Get current IDs from store and filter out nulls
      const currentIds = innovationAreas
        .map((area) => area.innovationAreaId || area.id)
        .filter((id): id is string => id != null);

      // Remove only the targeted ID
      const updatedIds = currentIds.filter((id) => id !== innovationAreaId);

      const result = await updateInnovationAreas(updatedIds);

      if (!result.success) {
        setApiError(result.error || 'Failed to remove innovation area');
      }
    } catch (error) {
      console.error('Error in handleRemove:', error);
      setApiError('Failed to remove innovation area');
    }

    setOperationLoading(null);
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
              <Lightbulb className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Innovation Focus Areas
            </h2>
          </div>
          <Button
            variant='ghost'
            onClick={handleOpenModal}
            disabled={!!operationLoading}
            className='flex items-center gap-1 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700'
          >
            {operationLoading === 'update' ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <Plus className='size-4' />
            )}
            Manage Areas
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
          {innovationAreas.length === 0 ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <Lightbulb className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No innovation areas yet
              </h3>
              <p className='mt-2 text-gray-600'>
                Add the technology sectors and innovation areas you&apos;re
                focused on
              </p>
              <Button
                onClick={handleOpenModal}
                disabled={!!operationLoading}
                className='mt-4'
              >
                {operationLoading === 'update' ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Updating...
                  </>
                ) : (
                  <>
                    <Plus className='mr-2 size-4' />
                    Select Innovation Areas
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className='grid gap-4'>
              <AnimatePresence>
                {innovationAreas.map((userArea, index) => {
                  const isDeleting =
                    operationLoading === `delete-${userArea.innovationAreaId}`;

                  return (
                    <motion.div
                      key={userArea.id || userArea.innovationAreaId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`group relative rounded-lg border p-4 transition-colors hover:bg-gray-50 ${
                        isDeleting ? 'opacity-50' : ''
                      }`}
                    >
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <div className='mb-2 flex items-center gap-2'>
                            <h3 className='font-medium text-gray-900'>
                              {userArea.innovationArea?.name}
                            </h3>
                          </div>

                          {userArea.innovationArea?.description && (
                            <p className='text-sm leading-relaxed text-gray-600'>
                              {userArea.innovationArea?.description}
                            </p>
                          )}
                        </div>

                        <div className='flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100'>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() =>
                              void handleRemove(userArea.innovationAreaId)
                            }
                            disabled={!!operationLoading}
                            className='bg-transparent p-3 text-gray-400 hover:bg-transparent hover:text-red-600'
                            aria-label={`Remove ${userArea.innovationArea?.name}`}
                          >
                            {isDeleting ? (
                              <Loader2 className='size-4 animate-spin' />
                            ) : (
                              <X className='size-4' />
                            )}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        {innovationAreas.length > 0 && (
          <div className='mt-4 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4'>
            <p className='text-sm text-gray-700'>
              <strong>Innovation Focus:</strong> Highlight areas where
              you&apos;re actively innovating or seeking partnerships. This
              helps match you with complementary expertise from Australia-China
              tech ecosystems.
            </p>
          </div>
        )}
      </motion.div>

      {/* Innovation Areas Selection Modal */}
      <Dialog open={isOpen} onOpenChange={handleCloseModal}>
        <DialogContent className='flex max-h-[80vh] max-w-2xl flex-col overflow-hidden'>
          <DialogHeader>
            <DialogTitle>Select Innovation Areas</DialogTitle>
          </DialogHeader>

          <div className='flex min-h-0 flex-1 flex-col gap-4'>
            {/* Search */}
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400' />
              <Input
                placeholder='Search innovation areas...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='pl-10'
              />
            </div>

            {/* Selected Count */}
            <div className='flex items-center justify-between text-sm'>
              <span className='text-gray-600'>
                {selectedAreaIds.length} area
                {selectedAreaIds.length !== 1 ? 's' : ''} selected
              </span>
              <span
                className={`font-medium ${selectedAreaIds.length >= 10 ? 'text-red-600' : 'text-gray-500'}`}
              >
                {selectedAreaIds.length}/10 max
              </span>
            </div>

            {/* Areas List */}
            <div className='min-h-0 flex-1 space-y-2 overflow-y-auto'>
              {loadingAreas ? (
                <div className='flex items-center justify-center py-8'>
                  <Loader2 className='size-6 animate-spin text-gray-400' />
                  <span className='ml-2 text-gray-600'>Loading areas...</span>
                </div>
              ) : filteredAreas.length === 0 ? (
                <div className='py-8 text-center text-gray-500'>
                  {searchTerm
                    ? 'No areas match your search'
                    : 'No innovation areas available'}
                </div>
              ) : (
                filteredAreas.map((area) => {
                  const isSelected = selectedAreaIds.includes(area.id);
                  const isAtLimit = selectedAreaIds.length >= 10 && !isSelected;
                  return (
                    <div
                      key={area.id}
                      onClick={() => !isAtLimit && handleToggleArea(area.id)}
                      className={`rounded-lg border p-3 transition-colors ${
                        isAtLimit
                          ? 'cursor-not-allowed border-gray-200 bg-gray-100 opacity-50'
                          : 'cursor-pointer'
                      } ${
                        isSelected
                          ? 'border-purple-200 bg-purple-50'
                          : !isAtLimit
                            ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            : 'border-gray-200'
                      }`}
                    >
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <div className='flex items-center gap-2'>
                            <h3 className='font-medium text-gray-900'>
                              {area.name}
                            </h3>
                            {isSelected && (
                              <PillTag
                                text='Selected'
                                size='small'
                                variant='secondary'
                                color='purple'
                                icon={<Check className='size-3' />}
                              />
                            )}
                          </div>
                          {area.description && (
                            <p className='mt-1 text-sm text-gray-600'>
                              {area.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Action Buttons */}
            <div className='flex justify-end gap-2 border-t pt-4'>
              <Button variant='outline' onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button
                onClick={() => void handleSaveSelection()}
                disabled={!!operationLoading}
                className='min-w-[100px]'
              >
                {operationLoading === 'update' ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Saving...
                  </>
                ) : (
                  'Save Selection'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
