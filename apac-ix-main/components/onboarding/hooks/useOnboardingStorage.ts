import { useEffect, useCallback, useRef } from 'react';
import type { UseFormWatch, UseFormReset } from 'react-hook-form';
import {
  STORAGE_KEY,
  STORAGE_EXPIRY_HOURS,
  type OnboardingStorageData,
  type OnboardingStep,
} from '@/components/onboarding/types';
import type { OnboardingPersonalInfoFormData } from '@/components/onboarding/types';
import type { OnboardingExpertiseInterestFormData } from '@/components/onboarding/types';
import type { OnboardingParticipationFormData } from '@/components/onboarding/types';
import type { OnboardingCollaborationFormData } from '@/components/onboarding/types';
import type { OnboardingPrivacyFormData } from '@/components/onboarding/types';

// Union type for all form data types
type FormData =
  | OnboardingPersonalInfoFormData
  | OnboardingExpertiseInterestFormData
  | OnboardingParticipationFormData
  | OnboardingCollaborationFormData
  | OnboardingPrivacyFormData;

/**
 * Maps onboarding step names to storage field names
 */
const getStorageFieldName = (
  stepName: OnboardingStep,
): keyof OnboardingStorageData => {
  switch (stepName) {
    case 'personal-information':
      return 'personalInformation';
    case 'expertise-interest':
      return 'expertiseInterest';
    case 'collaboration':
      return 'collaboration';
    case 'privacy-settings':
      return 'privacySettings';
    default:
      throw new Error(`Unknown step: ${stepName as string}`);
  }
};

interface UseOnboardingStorageProps<T extends FormData> {
  step: OnboardingStep;
  watch: UseFormWatch<T>;
  reset?: UseFormReset<T>;
  defaultValues?: Partial<T>;
}

/**
 * Custom hook for managing onboarding data in localStorage
 * Handles loading, saving, and merging data across all onboarding steps
 */
export function useOnboardingStorage<T extends FormData>({
  step,
  watch,
  reset,
  defaultValues,
}: UseOnboardingStorageProps<T>) {
  const hasLoadedRef = useRef(false);
  /**
   * Load all onboarding data from localStorage
   */
  const loadAllData = useCallback((): OnboardingStorageData | null => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;

      const data = JSON.parse(saved) as OnboardingStorageData;
      const expiresAt = new Date(data.expiresAt);

      // Check if data is expired
      if (expiresAt <= new Date()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error loading onboarding data:', error);
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }, []);

  /**
   * Load data for the current step
   */
  const loadStepData = useCallback((): Partial<T> | null => {
    const allData = loadAllData();
    if (!allData) return null;

    switch (step) {
      case 'personal-information':
        return allData.personalInformation as Partial<T>;
      case 'expertise-interest':
        return allData.expertiseInterest as Partial<T>;
      case 'collaboration':
        return allData.collaboration as Partial<T>;
      case 'privacy-settings':
        return allData.privacySettings as Partial<T>;
      default:
        return null;
    }
  }, [step, loadAllData]);

  /**
   * Save data for the current step while preserving other steps
   */
  const saveStepData = useCallback(
    (formData: Partial<T>) => {
      try {
        // Load existing data to preserve other steps
        const existingData = loadAllData() || {
          personalInformation: undefined,
          expertiseInterest: undefined,
          collaboration: undefined,
          privacySettings: undefined,
          completedSteps: [],
          lastUpdated: new Date().toISOString(),
          expiresAt: new Date(
            Date.now() + STORAGE_EXPIRY_HOURS * 60 * 60 * 1000,
          ).toISOString(),
        };

        // Simple completion logic: mark all steps BEFORE current step as completed
        const stepOrder: OnboardingStep[] = [
          'personal-information',
          'expertise-interest',
          'collaboration',
          'privacy-settings',
        ];
        const currentStepIndex = stepOrder.indexOf(step);

        // Only mark previous steps as completed (never the current step or future steps)
        const completedSteps: OnboardingStep[] = [];
        for (let i = 0; i < currentStepIndex; i++) {
          completedSteps.push(stepOrder[i]);
        }

        // Update the specific step data
        const updatedData: OnboardingStorageData = {
          ...existingData,
          [getStorageFieldName(step)]: formData,
          completedSteps,
          lastUpdated: new Date().toISOString(),
          expiresAt: new Date(
            Date.now() + STORAGE_EXPIRY_HOURS * 60 * 60 * 1000,
          ).toISOString(),
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
      } catch (error) {
        console.error('Error saving onboarding data:', error);
      }
    },
    [step, loadAllData],
  );

  /**
   * Clear all onboarding data
   */
  const clearAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  /**
   * Clear data for the current step only
   */
  const clearStepData = useCallback(() => {
    const existingData = loadAllData();
    if (!existingData) return;

    const updatedData: OnboardingStorageData = {
      ...existingData,
      [getStorageFieldName(step)]: undefined,
      lastUpdated: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
  }, [step, loadAllData]);

  // Load saved data on mount and reset form if data exists
  useEffect(() => {
    if (hasLoadedRef.current) return; // Prevent infinite loop
    hasLoadedRef.current = true;

    const savedData = loadStepData();

    if (savedData && reset) {
      // Merge saved data with default values
      const mergedData = { ...defaultValues, ...savedData } as T;
      reset(mergedData);
    } else if (!savedData && defaultValues) {
      // Save default values immediately on mount if no saved data
      // This ensures data is saved even if user doesn't make changes
      saveStepData(defaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Watch for form changes and auto-save
  useEffect(() => {
    const subscription = watch((formData) => {
      if (formData) {
        saveStepData(formData as Partial<T>);
      }
    });

    return () => subscription.unsubscribe();
  }, [watch, saveStepData]);

  // Save current form state on mount for tracking purposes
  useEffect(() => {
    // Small delay to ensure form is initialized
    const timeout = setTimeout(() => {
      const currentData = watch();
      if (currentData) {
        saveStepData(currentData as Partial<T>);
      }
    }, 100);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  /**
   * Get completed steps from storage
   */
  const getCompletedSteps = useCallback((): OnboardingStep[] => {
    const data = loadAllData();
    return data?.completedSteps || [];
  }, [loadAllData]);

  return {
    loadStepData,
    loadAllData,
    saveStepData,
    clearStepData,
    clearAllData,
    getCompletedSteps,
  };
}
