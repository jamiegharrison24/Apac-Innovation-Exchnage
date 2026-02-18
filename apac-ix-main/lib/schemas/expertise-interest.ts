import { z } from 'zod';
import type { ApiSkillRequest } from '@/lib/types';

// Schema for expertise-interest onboarding step
export const expertiseInterestSchema = z.object({
  skills: z.array(
    z.object({
      skillName: z.string().min(1, 'Skill name is required'),
      type: z.enum(['known', 'needed'], {
        required_error: 'Skill type is required',
      }),
    }),
  ),
  innovationAreaIds: z.array(z.string()),
});

// Inferred type from schema
export type OnboardingExpertiseInterestFormData = z.infer<
  typeof expertiseInterestSchema
>;

// Type guard to ensure our schema matches API types
export const validateSkillRequest = (
  skill: unknown,
): skill is ApiSkillRequest => {
  if (typeof skill !== 'object' || skill === null) {
    return false;
  }

  const obj = skill as Record<string, unknown>;

  return (
    'skillName' in obj &&
    'type' in obj &&
    typeof obj.skillName === 'string' &&
    (obj.type === 'known' || obj.type === 'needed')
  );
};
