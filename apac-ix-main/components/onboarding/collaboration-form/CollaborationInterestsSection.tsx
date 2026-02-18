'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Handshake, Plus, X, Target, Sparkles } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { UseFormSetValue, FieldErrors } from 'react-hook-form';
import type { OnboardingCollaborationFormData } from '@/components/onboarding/types';
import type { ApiCollaborationInterest } from '@/lib/types';

interface CollaborationGoal {
  interestId: string;
  goalDescriptor: string;
}

interface CollaborationInterestsSectionProps {
  collaborationGoals: CollaborationGoal[];
  availableInterests: ApiCollaborationInterest[];
  setValue: UseFormSetValue<OnboardingCollaborationFormData>;
  errors: FieldErrors<OnboardingCollaborationFormData>;
}

// Dynamic goal descriptors based on collaboration interest name
function getGoalDescriptors(interestName: string): string[] {
  const lowerName = interestName.toLowerCase();

  // Map common collaboration interests to specific goals
  if (lowerName.includes('joint') && lowerName.includes('venture')) {
    return [
      'Find co-development partners for cross-border projects',
      'Establish technology transfer partnerships',
      'Create market entry joint ventures',
      'Build strategic alliances for expansion',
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

  if (lowerName.includes('knowledge') || lowerName.includes('exchange')) {
    return [
      'Exchange expertise with industry professionals',
      'Collaborate with universities on R&D projects',
      'Share best practices across markets',
      'Access technical knowledge and training',
    ];
  }

  if (lowerName.includes('research')) {
    return [
      'Partner on academic research projects',
      'Access research facilities and resources',
      'Commercialize research outcomes',
      'Apply for collaborative research grants',
    ];
  }

  if (lowerName.includes('strategic') || lowerName.includes('partnership')) {
    return [
      'Form distribution partnerships in new markets',
      'Establish supply chain collaborations',
      'Create co-marketing partnerships',
      'Build ecosystem partnerships',
    ];
  }

  if (lowerName.includes('market') && lowerName.includes('entry')) {
    return [
      'Get support entering Australian markets',
      'Find partners for China market entry',
      'Navigate regulatory requirements',
      'Establish local presence and operations',
    ];
  }

  if (lowerName.includes('technology') && lowerName.includes('transfer')) {
    return [
      'License technology from research institutions',
      'Commercialize innovative technologies',
      'Transfer technology between markets',
      'Access cutting-edge technical solutions',
    ];
  }

  // Default goals for any other collaboration interest
  return [
    'Connect with relevant partners in this area',
    'Explore collaboration opportunities',
    'Build strategic relationships',
    'Share knowledge and expertise',
  ];
}

export function CollaborationInterestsSection({
  collaborationGoals,
  availableInterests,
  setValue,
  errors,
}: CollaborationInterestsSectionProps) {
  const [selectedInterestId, setSelectedInterestId] = useState<string>('');
  const [selectedGoal, setSelectedGoal] = useState<string>('');
  const [showAddInterface, setShowAddInterface] = useState(false);

  // Get interests that haven't been selected yet
  const availableForSelection = useMemo(() => {
    return availableInterests.filter(
      (interest) =>
        !collaborationGoals.some((goal) => goal.interestId === interest.id),
    );
  }, [availableInterests, collaborationGoals]);

  // Get goal descriptors for selected interest
  const goalDescriptors = useMemo(() => {
    if (!selectedInterestId) return [];
    const interest = availableInterests.find(
      (i) => i.id === selectedInterestId,
    );
    if (!interest) return [];
    return getGoalDescriptors(interest.name);
  }, [selectedInterestId, availableInterests]);

  const addCollaborationGoal = () => {
    if (selectedInterestId && selectedGoal) {
      const updated = [
        ...collaborationGoals,
        {
          interestId: selectedInterestId,
          goalDescriptor: selectedGoal,
        },
      ];
      setValue('collaborationGoals', updated);
      setSelectedInterestId('');
      setSelectedGoal('');
      setShowAddInterface(false);
    }
  };

  const removeCollaborationGoal = (interestId: string) => {
    const updated = collaborationGoals.filter(
      (goal) => goal.interestId !== interestId,
    );
    setValue('collaborationGoals', updated);
  };

  const getInterestName = (interestId: string) => {
    const interest = availableInterests.find((i) => i.id === interestId);
    return interest?.name || 'Unknown';
  };

  const getInterestDescription = (interestId: string) => {
    const interest = availableInterests.find((i) => i.id === interestId);
    return interest?.description || '';
  };

  return (
    <div>
      <div className='mb-4'>
        <Label className='mb-2 flex items-center gap-2 text-base font-medium'>
          <Handshake className='size-4 text-purple-600' />
          Collaboration Interests & Goals
        </Label>
        <p className='mb-4 text-sm text-muted-foreground'>
          Select collaboration types and specify what you want to achieve
        </p>
        {errors.collaborationGoals && (
          <p className='mb-2 text-sm text-red-600'>
            {errors.collaborationGoals.message}
          </p>
        )}
      </div>

      {/* Current Collaboration Goals */}
      {collaborationGoals.length > 0 && (
        <div className='mb-6 space-y-3'>
          <AnimatePresence>
            {collaborationGoals.map((goal) => (
              <motion.div
                key={goal.interestId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className='rounded-lg border border-purple-200 bg-purple-50 p-4'
              >
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <div className='flex items-center gap-2'>
                      <Target className='size-4 text-purple-600' />
                      <h4 className='font-medium text-purple-900'>
                        {getInterestName(goal.interestId)}
                      </h4>
                    </div>
                    {getInterestDescription(goal.interestId) && (
                      <p className='mt-1 text-xs text-purple-700'>
                        {getInterestDescription(goal.interestId)}
                      </p>
                    )}
                    <div className='mt-2 flex items-center gap-2'>
                      <Sparkles className='size-3 text-purple-600' />
                      <p className='text-sm text-purple-800'>
                        Goal: {goal.goalDescriptor}
                      </p>
                    </div>
                  </div>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={() => removeCollaborationGoal(goal.interestId)}
                    className='text-purple-600 hover:text-purple-800'
                  >
                    <X className='size-4' />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add New Collaboration Goal Interface */}
      <AnimatePresence>
        {showAddInterface ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className='rounded-lg border border-gray-200 bg-gray-50 p-4'
          >
            <div className='space-y-4'>
              {/* Step 1: Select Collaboration Interest */}
              <div>
                <Label className='mb-2 text-sm'>
                  Step 1: Select collaboration type
                </Label>
                <Select
                  value={selectedInterestId}
                  onValueChange={setSelectedInterestId}
                >
                  <SelectTrigger className='w-full bg-white'>
                    <SelectValue placeholder='Choose a collaboration type...' />
                  </SelectTrigger>
                  <SelectContent>
                    {availableForSelection.map((interest) => (
                      <SelectItem key={interest.id} value={interest.id}>
                        {interest.name.trim()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Step 2: Select Goal Descriptor */}
              {selectedInterestId && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Label className='mb-2 text-sm'>
                    Step 2: What do you want to achieve?
                  </Label>
                  <Select value={selectedGoal} onValueChange={setSelectedGoal}>
                    <SelectTrigger className='w-full bg-white'>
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

              {/* Action Buttons */}
              <div className='flex gap-2'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => {
                    setShowAddInterface(false);
                    setSelectedInterestId('');
                    setSelectedGoal('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type='button'
                  size='sm'
                  onClick={addCollaborationGoal}
                  disabled={!selectedInterestId || !selectedGoal}
                  className='bg-purple-600 hover:bg-purple-700'
                >
                  Add Goal
                </Button>
              </div>
            </div>
          </motion.div>
        ) : (
          <Button
            type='button'
            variant='outline'
            onClick={() => setShowAddInterface(true)}
            disabled={availableForSelection.length === 0}
            className='flex items-center gap-2'
          >
            <Plus className='size-4' />
            Add Collaboration Goal
          </Button>
        )}
      </AnimatePresence>

      {/* Empty State with Suggestions */}
      {collaborationGoals.length === 0 && !showAddInterface && (
        <div className='mt-4 rounded-lg border border-gray-200 bg-gray-50 p-6 text-center'>
          <Handshake className='mx-auto mb-3 size-8 text-gray-400' />
          <p className='mb-2 text-sm font-medium text-gray-700'>
            No collaboration goals set yet
          </p>
          <p className='text-xs text-gray-500'>
            Add collaboration interests and specify what you want to achieve to
            help us match you with the right partners
          </p>
        </div>
      )}

      {/* Info about remaining interests */}
      {collaborationGoals.length > 0 && availableForSelection.length === 0 && (
        <p className='mt-2 text-xs text-gray-500'>
          You&apos;ve selected all available collaboration interests
        </p>
      )}
    </div>
  );
}
