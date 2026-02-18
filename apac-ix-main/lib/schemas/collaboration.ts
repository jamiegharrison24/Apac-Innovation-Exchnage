import { z } from 'zod';

/**
 * Collaboration Goal with two-level hierarchy
 * Combines interest type (from API) with descriptive goal
 */
const collaborationGoalSchema = z.object({
  interestId: z.string().min(1, 'Interest type is required'),
  goalDescriptor: z.string().min(1, 'Goal description is required'),
});

/**
 * Collaboration form schema for onboarding step 3
 * All fields are optional to allow skipping
 */
export const collaborationSchema = z.object({
  // Industry sectors for collaboration focus
  industryFocus: z.array(z.string()),

  // Geographic regions/countries for collaboration
  geographicPreferences: z.array(z.string()),

  // Collaboration interests with descriptive goals
  collaborationGoals: z.array(collaborationGoalSchema),
});

/**
 * Type for the collaboration form data
 */
export type OnboardingCollaborationFormData = z.infer<
  typeof collaborationSchema
>;
