import * as z from 'zod';

// ============================================
// Base Participation Schema (aligned with API)
// ============================================

// Skills schema aligned with API
export const baseSkillSchema = z.object({
  skillName: z
    .string()
    .min(1, 'Skill name is required')
    .max(100, 'Skill name is too long'),
  type: z.enum(['known', 'needed']),
});

// Availability schema aligned with API
export const baseAvailabilitySchema = z.object({
  status: z.enum(['Available', 'Busy', 'Away']).optional(),
  availableForTypes: z.array(z.string()).optional(),
  timeCommitment: z.string().max(200, 'Time commitment is too long').optional(),
  preferredMeetingTimes: z.array(z.string().max(50)).max(10).optional(),
  location: z.enum(['Remote', 'InPerson', 'Both']).optional(),
  responseTime: z.string().max(100, 'Response time is too long').optional(),
  nextAvailable: z.string().optional(),
});

// Certification Schema
export const baseCertificationSchema = z
  .object({
    // API fields (ApiCertificationRequest)
    name: z.string().min(1, 'Name is required').max(200, 'Name is too long'),
    issuer: z
      .string()
      .min(1, 'Issuer is required')
      .max(200, 'Issuer is too long'),
    issueDate: z.string().min(1, 'Issue date is required'),
    expiryDate: z.string().optional(),
    credentialId: z.string().max(100, 'Credential ID is too long').optional(),
  })
  .refine(
    (data) => {
      if (!data.expiryDate || !data.issueDate) return true;

      const issueDate = new Date(data.issueDate);
      const expiryDate = new Date(data.expiryDate);

      return expiryDate >= issueDate;
    },
    {
      message: 'Expiry date cannot be before issue date',
      path: ['expiryDate'],
    },
  );

// Base participation schema (minimal - what API expects)
export const baseParticipationSchema = z.object({
  // Skills - aligned with API
  skills: z.array(baseSkillSchema).optional(),

  // Innovation Areas - store as IDs for API
  innovationAreaIds: z.array(z.string()).optional(),

  // Collaboration Interests - store as IDs for API
  collaborationInterestIds: z.array(z.string()).optional(),

  // Availability - aligned with API
  availability: baseAvailabilitySchema.optional(),
});

// ============================================
// Onboarding Extension (includes UX fields)
// ============================================

// Onboarding participation schema - includes UI convenience fields
export const onboardingParticipationSchema = z.object({
  // === API-aligned fields ===
  skills: z.array(baseSkillSchema).optional(),
  innovationAreaIds: z.array(z.string()).optional(),
  collaborationInterestIds: z.array(z.string()).optional(),
  availability: baseAvailabilitySchema.extend({
    status: z.enum(['Available', 'Busy', 'Away']), // Required for onboarding
    availableForTypes: z
      .array(z.string())
      .min(1, 'Select at least one collaboration type'), // Required for onboarding
  }),

  // === UI convenience fields (not sent to API) ===

  // Participation types - for UI categorization only
  participationTypes: z
    .array(z.string())
    .min(1, 'Please select at least one participation type'),

  // Industry focus - for matching/filtering
  industryFocus: z
    .array(z.string())
    .min(1, 'Please select at least one industry'),

  // Geographic preferences - for matching/filtering
  geographicPreferences: z
    .array(z.string())
    .min(1, 'Please select at least one region'),

  // Interest goals - for onboarding flow context
  interests: z
    .array(z.string())
    .min(1, 'Please select at least one interest or goal'),

  // Other interests - free text
  otherInterests: z.string().optional(),

  // Company size preference - for matching
  companySizePreference: z.array(z.string()).optional(),

  // Collaboration timeframe - for matching
  collaborationTimeframe: z.string().optional(),
});

// ============================================
// Profile Management Schema (uses base)
// ============================================

export const profileManagementParticipationSchema = baseParticipationSchema;

// ============================================
// Type Exports
// ============================================

export type BaseParticipationFormData = z.infer<typeof baseParticipationSchema>;
export type OnboardingParticipationFormData = z.infer<
  typeof onboardingParticipationSchema
>;
export type ProfileManagementParticipationFormData = z.infer<
  typeof profileManagementParticipationSchema
>;

// Individual field types
export type BaseSkillFormData = z.infer<typeof baseSkillSchema>;
export type AvailabilityFormData = z.infer<typeof baseAvailabilitySchema>;

// Export for backward compatibility
export type ParticipationFormData = OnboardingParticipationFormData;

// ============================================
// Participation Types (UI Constants)
// ============================================

export const participationTypeOptions = [
  {
    id: 'startup',
    label: 'Startup Founder',
    description: 'Building innovative companies',
  },
  {
    id: 'academic',
    label: 'Academic / Researcher',
    description: 'University or research institution',
  },
  {
    id: 'corporate',
    label: 'Corporate Collaborator',
    description: 'Corporate innovation and partnerships',
  },
  {
    id: 'investor',
    label: 'Investor',
    description: 'Investment and funding opportunities',
  },
] as const;

// ============================================
// Collaboration Interest Options (for onboarding UX)
// ============================================

export const collaborationGoalOptions = [
  {
    id: 'partners',
    label: 'Find co-development partners for cross-border projects',
  },
  {
    id: 'investment',
    label: 'Connect with investors from Australia/China markets',
  },
  {
    id: 'academic',
    label: 'Collaborate with universities on R&D initiatives',
  },
  {
    id: 'expansion',
    label: 'Find local partners for market entry (AU/CN)',
  },
  {
    id: 'policy',
    label: 'Navigate cross-border regulations and compliance',
  },
  {
    id: 'thought-leadership',
    label: 'Exchange knowledge with industry experts',
  },
  {
    id: 'tech-transfer',
    label: 'Technology transfer and licensing opportunities',
  },
] as const;

// ============================================
// Company Size Options
// ============================================

export const companySizeOptions = [
  { id: 'Startup', label: 'Startup', description: 'Early-stage companies' },
  { id: 'SME', label: 'SME', description: 'Small & Medium Enterprises' },
  { id: 'Enterprise', label: 'Enterprise', description: 'Large corporations' },
  { id: 'Academic', label: 'Academic', description: 'Universities & Research' },
  { id: 'Any', label: 'Any Size', description: 'Open to all company sizes' },
] as const;

// ============================================
// Availability Options
// ============================================

export const availabilityStatusOptions = [
  {
    status: 'Available' as const,
    label: 'Available',
    description: 'Actively seeking new collaborations',
    icon: '🟢',
  },
  {
    status: 'Busy' as const,
    label: 'Limited Availability',
    description: 'Open to select opportunities',
    icon: '🟡',
  },
  {
    status: 'Away' as const,
    label: 'Not Available',
    description: 'Not accepting new collaborations',
    icon: '🔴',
  },
] as const;

// ============================================
// Collaboration Types (aligned with API)
// ============================================

export const collaborationTypeOptions = [
  'Joint Ventures',
  'Strategic Partnerships',
  'Knowledge Exchange',
  'Mentoring',
  'Investment Discussions',
  'Market Entry Support',
  'Technical Consulting',
  'Research Collaboration',
  'Product Development',
  'Technology Transfer',
  'Business Development',
  'Supply Chain Partnerships',
] as const;

// ============================================
// Timeframe Options
// ============================================

export const collaborationTimeframeOptions = [
  'Immediately',
  'Within 3 months',
  'Within 6 months',
  'Within 1 year',
  'Long-term',
] as const;
