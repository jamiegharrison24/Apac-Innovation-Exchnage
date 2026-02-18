'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Handshake,
  X,
  Loader2,
  AlertCircle,
  Target,
  Sparkles,
  Edit2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProfileStore } from '@/components/profile-management/hooks/useProfileStore';
import { useModal } from '@/components/profile-management/hooks/useModal';
import { referenceDataApi } from '@/lib/api';
import type {
  ApiCollaborationInterest,
  ApiUserCollaborationInterest,
} from '@/lib/types';

// Dynamic goal descriptors based on interest type
function getGoalDescriptors(interestName: string): string[] {
  const lowerName = interestName.toLowerCase();

  if (lowerName.includes('joint') && lowerName.includes('venture')) {
    return [
      'Find co-development partners for cross-border projects',
      'Establish technology transfer partnerships',
      'Create market entry joint ventures',
      'Build strategic alliances for expansion',
    ];
  }

  if (lowerName.includes('technical') && lowerName.includes('consulting')) {
    return [
      'Provide technical expertise to emerging startups',
      'Offer specialized consulting in my field',
      'Help companies with technology adoption',
      'Support digital transformation initiatives',
    ];
  }

  if (lowerName.includes('investment')) {
    return [
      'Connect with investors from Australia/China markets',
      'Seeking seed funding for early-stage ventures',
      'Looking for Series A/B investment rounds',
      'Explore government grants and incentives',
    ];
  }

  if (lowerName.includes('mentor')) {
    return [
      'Find experienced mentors in my industry',
      'Offer mentorship to emerging entrepreneurs',
      'Join mentor-mentee matching programs',
      'Participate in reverse mentoring initiatives',
    ];
  }

  if (lowerName.includes('knowledge') && lowerName.includes('exchange')) {
    return [
      'Share industry insights and best practices',
      'Learn from cross-cultural business experiences',
      'Exchange technical knowledge and expertise',
      'Collaborate on research and publications',
    ];
  }

  if (lowerName.includes('partnership')) {
    return [
      'Form strategic business partnerships',
      'Develop channel partner relationships',
      'Create co-marketing opportunities',
      'Establish distribution partnerships',
    ];
  }

  if (lowerName.includes('market') && lowerName.includes('entry')) {
    return [
      'Enter new geographic markets',
      'Find local market partners',
      'Navigate regulatory requirements',
      'Establish market presence',
    ];
  }

  if (lowerName.includes('research')) {
    return [
      'Collaborate on academic research projects',
      'Partner on R&D initiatives',
      'Share research facilities and resources',
      'Co-author scientific publications',
    ];
  }

  // Default goals for any other type
  return [
    'Connect with relevant partners in this area',
    'Explore collaboration opportunities',
    'Build strategic relationships',
    'Share knowledge and expertise',
  ];
}

export function CollaborationInterestsSection() {
  const { data, updateCollaborationInterests, removeCollaborationInterest } =
    useProfileStore();

  const { isOpen, editingItem, open, close } =
    useModal<ApiUserCollaborationInterest>();
  const [operationLoading, setOperationLoading] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [allInterests, setAllInterests] = useState<ApiCollaborationInterest[]>(
    [],
  );
  const [selectedInterestId, setSelectedInterestId] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');
  const [loadingInterests, setLoadingInterests] = useState(false);

  const collaborationInterests = useMemo(
    () => data.collaborationInterests || [],
    [data.collaborationInterests],
  );

  // Fetch all available collaboration interests when modal opens
  useEffect(() => {
    if (isOpen && allInterests.length === 0) {
      void fetchAllInterests();
    }
  }, [isOpen, allInterests.length]);

  // Initialize form when editing
  useEffect(() => {
    if (isOpen && editingItem) {
      setSelectedInterestId(editingItem.collaborationInterestId);
      setSelectedGoal(editingItem.goalDescriptor || '');
    } else if (isOpen && !editingItem) {
      setSelectedInterestId('');
      setSelectedGoal('');
    }
  }, [isOpen, editingItem]);

  const fetchAllInterests = async () => {
    setLoadingInterests(true);
    try {
      const response = await referenceDataApi.getAllCollaborationInterests();
      if (response.success && response.data) {
        setAllInterests(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch collaboration interests:', error);
    }
    setLoadingInterests(false);
  };

  const goalDescriptors = useMemo(() => {
    if (!selectedInterestId) return [];
    const interest = allInterests.find((i) => i.id === selectedInterestId);
    if (!interest) return [];
    return getGoalDescriptors(interest.name);
  }, [selectedInterestId, allInterests]);

  const handleOpenAddModal = () => {
    setApiError(null);
    open(undefined); // Open without editing item
  };

  const handleOpenEditModal = (interest: ApiUserCollaborationInterest) => {
    setApiError(null);
    open(interest);
  };

  const handleSave = async () => {
    if (!selectedInterestId || !selectedGoal) return;

    setOperationLoading(editingItem ? `update-${editingItem.id}` : 'create');
    setApiError(null);

    try {
      if (editingItem) {
        // Update existing - use collaborationInterestId for comparison since id might be undefined
        const updatedInterests = collaborationInterests.map((item) =>
          item.collaborationInterestId === editingItem.collaborationInterestId
            ? {
                collaborationInterestId: selectedInterestId,
                goalDescriptor: selectedGoal,
              }
            : {
                collaborationInterestId: item.collaborationInterestId,
                goalDescriptor: item.goalDescriptor || '',
              },
        );

        // Check for duplicate collaborationInterestIds (excluding the item being edited)
        const otherInterests = collaborationInterests.filter(
          (item) =>
            item.collaborationInterestId !==
            editingItem.collaborationInterestId,
        );
        const existingInterestId = otherInterests.find(
          (item) => item.collaborationInterestId === selectedInterestId,
        );

        if (existingInterestId) {
          setApiError(
            'You cannot have multiple goals for the same collaboration type. Please choose a different type or update your existing goal.',
          );
          setOperationLoading(null);
          return;
        }

        const result = await updateCollaborationInterests(updatedInterests);

        if (!result.success) {
          setApiError(result.error || 'Failed to update collaboration goal');
        } else {
          close();
        }
      } else {
        // Check if this collaboration interest ID already exists
        const existingInterest = collaborationInterests.find(
          (item) => item.collaborationInterestId === selectedInterestId,
        );

        if (existingInterest) {
          setApiError(
            'You already have a goal for this collaboration type. Please edit the existing one or choose a different type.',
          );
          setOperationLoading(null);
          return;
        }

        // Add new
        const newInterests = [
          ...collaborationInterests.map((item) => ({
            collaborationInterestId: item.collaborationInterestId,
            goalDescriptor: item.goalDescriptor,
          })),
          {
            collaborationInterestId: selectedInterestId,
            goalDescriptor: selectedGoal,
          },
        ];

        const result = await updateCollaborationInterests(newInterests);

        if (!result.success) {
          setApiError(result.error || 'Failed to add collaboration goal');
        } else {
          close();
        }
      }
    } catch (error) {
      console.error('Error saving collaboration interest:', error);
      setApiError('An unexpected error occurred');
    }

    setOperationLoading(null);
  };

  const handleRemove = async (interestId: string) => {
    setOperationLoading(`delete-${interestId}`);
    setApiError(null);

    const result = await removeCollaborationInterest(interestId);

    if (!result.success) {
      setApiError(result.error || 'Failed to remove collaboration interest');
    }

    setOperationLoading(null);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className='rounded-lg bg-white p-6 shadow-sm'
      >
        <div className='mb-4 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='flex size-8 items-center justify-center rounded-lg bg-purple-100'>
              <Handshake className='size-4 text-purple-600' />
            </div>
            <h2 className='text-lg font-semibold text-gray-900'>
              Collaboration Interests & Goals
            </h2>
          </div>
          <Button
            variant='ghost'
            onClick={handleOpenAddModal}
            disabled={!!operationLoading || collaborationInterests.length >= 10}
            className='flex items-center gap-1 text-sm font-medium text-purple-600 transition-colors hover:text-purple-700'
          >
            {operationLoading === 'create' ? (
              <Loader2 className='size-4 animate-spin' />
            ) : (
              <Plus className='size-4' />
            )}
            Add Interest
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
          {collaborationInterests.length === 0 ? (
            <div className='rounded-lg border-2 border-dashed border-gray-200 p-8 text-center'>
              <Handshake className='mx-auto size-12 text-gray-400' />
              <h3 className='mt-4 text-lg font-medium text-gray-900'>
                No collaboration goals set yet
              </h3>
              <p className='mt-2 text-gray-600'>
                Add what types of partnerships you&apos;re seeking and what you
                want to achieve
              </p>
              <Button
                onClick={handleOpenAddModal}
                disabled={!!operationLoading}
                className='mt-4'
              >
                {operationLoading === 'create' ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className='mr-2 size-4' />
                    Add Collaboration Goal
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className='space-y-4'>
              <AnimatePresence>
                {collaborationInterests.map((userInterest, index) => {
                  const isDeleting =
                    operationLoading ===
                    `delete-${userInterest.collaborationInterestId}`;
                  const isUpdating =
                    operationLoading === `update-${userInterest.id}`;

                  return (
                    <motion.div
                      key={
                        userInterest.id || userInterest.collaborationInterestId
                      }
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`group relative rounded-lg border border-purple-200 bg-purple-50 p-4 transition-colors hover:bg-purple-100 ${
                        isDeleting || isUpdating ? 'opacity-50' : ''
                      }`}
                    >
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          {/* Interest Type with Icon */}
                          <div className='mb-3 flex items-center gap-2'>
                            <Target className='size-4 text-purple-600' />
                            <h3 className='font-semibold text-purple-900'>
                              {userInterest.collaborationInterest.name.trim()}
                            </h3>
                          </div>

                          {/* Interest Description */}
                          {userInterest.collaborationInterest.description && (
                            <p className='mb-3 text-xs text-purple-700'>
                              {userInterest.collaborationInterest.description.trim()}
                            </p>
                          )}

                          {/* Goal Descriptor - THE ENHANCED FEATURE */}
                          {userInterest.goalDescriptor && (
                            <div className='flex items-start gap-2 rounded-md bg-white/60 p-3'>
                              <Sparkles className='mt-0.5 size-4 shrink-0 text-purple-600' />
                              <div className='flex-1'>
                                <p className='mb-1 text-xs font-medium text-purple-800'>
                                  My Goal:
                                </p>
                                <p className='text-sm leading-relaxed text-purple-900'>
                                  {userInterest.goalDescriptor}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className='flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100'>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => handleOpenEditModal(userInterest)}
                            disabled={!!operationLoading}
                            className='bg-transparent p-2 text-purple-600 hover:bg-white/60 hover:text-purple-800'
                            aria-label={`Edit ${userInterest.collaborationInterest.name}`}
                          >
                            {isUpdating ? (
                              <Loader2 className='size-4 animate-spin' />
                            ) : (
                              <Edit2 className='size-4' />
                            )}
                          </Button>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() =>
                              void handleRemove(
                                userInterest.collaborationInterestId,
                              )
                            }
                            disabled={!!operationLoading}
                            className='bg-transparent p-2 text-purple-600 hover:bg-white/60 hover:text-red-600'
                            aria-label={`Remove ${userInterest.collaborationInterest.name}`}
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
      </motion.div>

      {/* Enhanced Add/Edit Modal with Goal Selection */}
      <Dialog open={isOpen} onOpenChange={close}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle>
              {editingItem
                ? 'Edit Collaboration Goal'
                : 'Add Collaboration Goal'}
            </DialogTitle>
          </DialogHeader>

          <div className='space-y-6'>
            {/* Step 1: Select Interest Type */}
            <div>
              <Label className='mb-2 text-sm font-medium'>
                Step 1: Select collaboration type
              </Label>
              {loadingInterests ? (
                <div className='flex h-10 items-center justify-center rounded-md border'>
                  <Loader2 className='size-4 animate-spin text-gray-500' />
                </div>
              ) : (
                <Select
                  value={selectedInterestId}
                  onValueChange={setSelectedInterestId}
                  disabled={!!editingItem} // Disable if editing
                >
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Choose a collaboration type...' />
                  </SelectTrigger>
                  <SelectContent>
                    {allInterests.map((interest) => (
                      <SelectItem
                        key={interest.id}
                        value={interest.id}
                        disabled={
                          !editingItem &&
                          collaborationInterests.some(
                            (ci) => ci.collaborationInterestId === interest.id,
                          )
                        }
                      >
                        {interest.name.trim()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Step 2: Select Goal Descriptor */}
            {selectedInterestId && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Label className='mb-2 text-sm font-medium'>
                  Step 2: What do you want to achieve?
                </Label>
                <Select value={selectedGoal} onValueChange={setSelectedGoal}>
                  <SelectTrigger className='w-full'>
                    <SelectValue placeholder='Select your goal...' />
                  </SelectTrigger>
                  <SelectContent>
                    {goalDescriptors.map((goal) => (
                      <SelectItem key={goal} value={goal}>
                        {goal}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </motion.div>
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
                disabled={
                  !selectedInterestId || !selectedGoal || !!operationLoading
                }
                className='min-w-[100px]'
              >
                {operationLoading === 'create' ||
                operationLoading?.startsWith('update') ? (
                  <>
                    <Loader2 className='mr-2 size-4 animate-spin' />
                    Saving...
                  </>
                ) : editingItem ? (
                  'Update Goal'
                ) : (
                  'Add Goal'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
