import * as z from 'zod';

// ============================================
// Base Privacy Schema (aligned with API)
// ============================================

// Base privacy schema aligned with API
export const basePrivacySchema = z.object({
  profileVisibility: z.enum(['public', 'members', 'private']).optional(),
  showInSearch: z.boolean().optional(),
  appearInSuggestions: z.boolean().optional(),
  messagingOptions: z.enum(['everyone', 'connections', 'off']).optional(),
  newsletter: z.boolean().optional(),
  recommendedMatches: z.boolean().optional(),
  industryAlert: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
});

// ============================================
// Onboarding Extension (required fields for UX)
// ============================================

// Onboarding privacy schema - makes key fields required for onboarding flow
export const onboardingPrivacySchema = z.object({
  // Profile Visibility - required for onboarding
  profileVisibility: z.enum(['public', 'members', 'private']),

  // Discovery Settings - required for onboarding
  showInSearch: z.boolean(),
  appearInSuggestions: z.boolean(),

  // Communication Preferences - required for onboarding
  messagingOptions: z.enum(['everyone', 'connections', 'off']),
  newsletter: z.boolean(),
  recommendedMatches: z.boolean(),
  industryAlert: z.boolean(),
  marketingEmails: z.boolean(),
});

// ============================================
// Profile Management Schema (uses base)
// ============================================

export const profileManagementPrivacySchema = basePrivacySchema;

// ============================================
// Type Exports
// ============================================

export type BasePrivacyFormData = z.infer<typeof basePrivacySchema>;
export type OnboardingPrivacyFormData = z.infer<typeof onboardingPrivacySchema>;
export type ProfileManagementPrivacyFormData = z.infer<
  typeof profileManagementPrivacySchema
>;

// Export for backward compatibility
export type PrivacyFormData = OnboardingPrivacyFormData;
