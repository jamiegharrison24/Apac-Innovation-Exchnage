// components/ui/PasswordStrengthIndicator.tsx
import React from 'react';
import { cn } from '@/lib/utils/ui';

interface PasswordStrengthIndicatorProps {
  password?: string; // Password string, optional for initial state
}

/**
 * Calculates the strength of a password based on predefined criteria,
 * inspired by common password strength charts.
 * @param password - The password string to evaluate.
 * @returns A strength score from 0 (Very Weak) to 4 (Very Strong).
 */
const calculateStrength = (password: string): number => {
  if (!password) {
    return 0; // No password, no strength (will be handled by empty state display)
  }

  const len = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  // Ensure this symbol regex aligns with your Zod validation for consistency
  const hasSymbol = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);

  // Determine character set complexity
  const isAllTypes = hasLower && hasUpper && hasNumber && hasSymbol;
  const isNumUpperLower = hasNumber && hasUpper && hasLower && !hasSymbol;
  const isUpperLower = !hasNumber && hasUpper && hasLower && !hasSymbol;
  // Simplified categories for less complex passwords
  const isLowerOrUpperOnly =
    (hasLower || hasUpper) &&
    !hasNumber &&
    !hasSymbol &&
    !(hasLower && hasUpper);
  const isNumberOnly = hasNumber && !hasLower && !hasUpper && !hasSymbol;

  // Tiered scoring based on length and complexity (approximating chart's implications)
  // Score: 0 (Very Weak), 1 (Weak), 2 (Medium), 3 (Strong), 4 (Very Strong)

  if (len < 8) return 0; // Generally considered weak if less than 8 chars

  if (isAllTypes) {
    if (len >= 12) return 4; // e.g., Chart: 12 chars, all types -> 3k years
    if (len >= 10) return 3; // e.g., Chart: 10 chars, all types -> 5 months
    if (len >= 8) return 2; // e.g., Chart: 8 chars, all types -> 39 mins
    return 1; // Should be caught by len < 8, but as a fallback
  }

  if (isNumUpperLower) {
    if (len >= 14) return 4; // e.g., Chart: 14 chars, NUL -> 750k years
    if (len >= 11) return 3; // e.g., Chart: 11 chars, NUL -> 3 years
    if (len >= 9) return 2; // e.g., Chart: 9 chars, NUL -> 7 hours
    return 1; // Weak for 8 chars NUL (7 mins)
  }

  if (isUpperLower) {
    if (len >= 16) return 4; // e.g., Chart: 16 chars, UL -> 173m years
    if (len >= 12) return 3; // e.g., Chart: 12 chars, UL -> 24 years
    if (len >= 10) return 2; // e.g., Chart: 10 chars, UL -> 3 days
    return 1; // Weak for 8-9 chars UL
  }

  // For simpler passwords, they need to be much longer to gain any significant strength
  if (isLowerOrUpperOnly) {
    if (len >= 14) return 1; // Weak (e.g., Chart: 14 chars lowercase -> 4 years, still relatively weak in brute-force terms)
    return 0; // Very Weak
  }

  if (isNumberOnly) {
    if (len >= 16) return 1; // Weak
    return 0; // Very Weak
  }

  // If it has a mix but doesn't fit the stronger categories (e.g. lower + num, upper + num, lower + sym, etc.)
  // and is of decent length, still consider it weak.
  if (
    len >= 10 &&
    ((hasLower && hasNumber) ||
      (hasUpper && hasNumber) ||
      (hasLower && hasSymbol) ||
      (hasUpper && hasSymbol))
  ) {
    return 1; // Weak
  }

  return 0; // Default to very weak for anything not meeting above criteria
};

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password = '', // Default to empty string if undefined
}) => {
  const strengthScore = calculateStrength(password); // Score is 0-4

  let segmentsToShow = 0;
  // Default color for empty/unfilled segments or if password is empty
  let barColor = 'bg-neutral-200 dark:bg-neutral-700';
  let strengthTextLabel = 'No password entered.';

  if (password.length > 0) {
    // Determine the number of visual segments to fill (max 4)
    // A score of 0 means 1 segment of "very weak" color.
    // A score of 4 means 4 segments of "very strong" color.
    segmentsToShow = strengthScore + 1; // Score 0 -> 1 segment, Score 4 -> 5 segments (will be capped at 4 visual bars)
    segmentsToShow = Math.min(segmentsToShow, 4); // Cap at 4 visual bars

    switch (strengthScore) {
      case 0:
        barColor = 'bg-destructive'; // Very Weak (Red)
        strengthTextLabel = 'Very weak.';
        break;
      case 1:
        barColor = 'bg-orange-500'; // Weak (Orange)
        strengthTextLabel = 'Weak.';
        break;
      case 2:
        barColor = 'bg-yellow-500'; // Medium (Yellow) - Ensure this Tailwind color is available or use a theme color
        strengthTextLabel = 'Medium.';
        break;
      case 3:
        barColor = 'bg-green-500'; // Strong (Green)
        strengthTextLabel = 'Strong.';
        break;
      case 4:
        barColor = 'bg-green-600'; // Very Strong (Darker Green)
        strengthTextLabel = 'Very strong.';
        break;
      default: // Should not happen with current calculateStrength
        barColor = 'bg-neutral-200 dark:bg-neutral-700';
        strengthTextLabel = 'Unknown strength.';
    }
  } else {
    // Explicitly set for empty password for clarity in aria-label
    segmentsToShow = 0; // No segments shown as active
    barColor = 'bg-neutral-200 dark:bg-neutral-700'; // All bars are neutral
    strengthTextLabel = 'No password entered.';
  }

  return (
    <div
      className='mt-1.5 flex w-full gap-1.5 sm:gap-2'
      aria-live='polite'
      aria-label={`Password strength: ${strengthTextLabel}`}
    >
      {[0, 1, 2, 3].map((i) => (
        <div
          key={`strength-segment-${i}`}
          className={cn(
            'h-1.5 flex-1 rounded-sm transition-colors duration-300 ease-in-out',
            // If password is empty, all bars are neutral.
            // Otherwise, color based on segmentsToShow.
            password.length > 0 && i < segmentsToShow
              ? barColor
              : 'bg-neutral-200 dark:bg-neutral-700',
          )}
        />
      ))}
    </div>
  );
};

export default PasswordStrengthIndicator;
