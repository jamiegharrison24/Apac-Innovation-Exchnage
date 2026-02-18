'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import type {
  OnboardingStep,
  OnboardingStepInfo,
} from '@/components/onboarding/types';

interface OnboardingHeaderProps {
  currentStep: OnboardingStep;
}

// Default step configuration
const stepConfigs: OnboardingStepInfo[] = [
  {
    id: 'personal-information',
    title: 'Personal Information',
    description: 'Basic info & background',
    isCompleted: false,
  },
  {
    id: 'expertise-interest',
    title: 'Expertise & Interest',
    description: 'Skills & innovation areas',
    isCompleted: false,
  },
  {
    id: 'collaboration',
    title: 'Collaboration',
    description: 'How you connect',
    isCompleted: false,
  },
  {
    id: 'privacy-settings',
    title: 'Privacy Settings',
    description: 'Control your data',
    isCompleted: false,
  },
];

export function OnboardingHeader({ currentStep }: OnboardingHeaderProps) {
  const [isClient, setIsClient] = React.useState(false);

  // Only set client flag to avoid hydration mismatch
  React.useEffect(() => {
    setIsClient(true);
  }, []);

  // Simple hardcoded completion logic based on current step
  const getCompletedSteps = (): OnboardingStep[] => {
    const stepOrder: OnboardingStep[] = [
      'personal-information',
      'expertise-interest',
      'collaboration',
      'privacy-settings',
    ];
    const currentStepIndex = stepOrder.indexOf(currentStep);

    // Return all steps before the current step
    return stepOrder.slice(0, currentStepIndex);
  };

  const completedSteps = isClient ? getCompletedSteps() : [];

  // Build steps with completion status
  const steps: OnboardingStepInfo[] = stepConfigs.map((config) => ({
    ...config,
    isCompleted: completedSteps.includes(config.id),
  }));

  const getStepNumber = (stepId: OnboardingStep): number => {
    return steps.findIndex((s) => s.id === stepId) + 1;
  };

  // Simple step state logic - directly based on current step position
  const getStepState = (step: OnboardingStepInfo) => {
    // Current step = purple with number (never check)
    if (step.id === currentStep) return 'current';

    // Steps before current = green with check
    if (completedSteps.includes(step.id)) return 'completed';

    // Steps after current = gray with number
    return 'pending';
  };

  return (
    <div className='px-6 py-16'>
      <div className='flex items-start justify-center space-x-16 md:space-x-24 lg:space-x-32'>
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            className='flex flex-col items-center text-center'
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            {/* Step Circle */}
            <motion.div
              className={`mb-6 flex size-16 items-center justify-center rounded-full text-xl font-bold text-white shadow-lg ${
                getStepState(step) === 'current'
                  ? 'bg-purple-500'
                  : getStepState(step) === 'completed'
                    ? 'bg-green-500'
                    : 'bg-gray-300'
              }`}
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {getStepState(step) === 'completed' ? (
                <CheckCircle className='size-8' />
              ) : (
                getStepNumber(step.id)
              )}
            </motion.div>

            {/* Step Content */}
            <div className='max-w-40 px-2 sm:max-w-48'>
              <div
                className={`mb-4 text-lg font-semibold leading-relaxed ${
                  getStepState(step) === 'current'
                    ? 'text-purple-600'
                    : getStepState(step) === 'completed'
                      ? 'text-green-600'
                      : 'text-gray-700'
                }`}
              >
                {step.title}
              </div>
              <div className='text-sm leading-relaxed text-gray-500'>
                {step.description}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
