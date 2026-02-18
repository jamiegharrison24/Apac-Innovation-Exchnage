import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { REFERENCE_DATA } from '../reference-data/reference-data.constants';

// Personal info schema (reused from profile)
const personalInfoSchema = z.object({
  firstName: z.string().min(1).max(50).regex(/^[a-zA-Z\s'-]+$/).optional(),
  lastName: z.string().min(1).max(50).regex(/^[a-zA-Z\s'-]+$/).optional(),
  displayName: z.string().max(100).optional(),
  mobile: z.string().regex(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/).optional(),
  bio: z.string().max(1000).optional(),
  languagesSpoken: z.array(
    z.string().min(1).max(50)
  ).max(20).optional(),
});

// Employment schema for onboarding
const onboardingEmploymentSchema = z.object({
  company: z.string().min(1).max(200),
  jobTitle: z.string().min(1).max(200),
  location: z.string().min(1).max(200).optional(),
  primaryIndustrySector: z.string().min(1).max(100).optional(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional(),
  description: z.string().max(2000).optional(),
  isCurrent: z.boolean().optional(),
});

// Education schema for onboarding
const onboardingEducationSchema = z.object({
  degree: z.string().min(1).max(200),
  institution: z.string().min(1).max(200),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional(),
  description: z.string().max(2000).optional(),
});

// Certification schema for onboarding
const onboardingCertificationSchema = z.object({
  name: z.string().min(1).max(200),
  issuer: z.string().min(1).max(200),
  issueDate: z.string().or(z.date()),
  expiryDate: z.string().or(z.date()).optional(),
  credentialId: z.string().max(100).optional(),
});

// Skills schema for onboarding
const onboardingSkillSchema = z.object({
  skillName: z.string().min(1).max(100),
  type: z.enum(['known', 'needed']),
});

// Social links schema for onboarding
const onboardingSocialLinksSchema = z.object({
  linkedinUrl: z.string().url().optional(),
  githubUrl: z.string().url().optional(),
  twitterUrl: z.string().url().optional(),
  websiteUrl: z.string().url().optional(),
});

// Availability schema for onboarding
const onboardingAvailabilitySchema = z.object({
  status: z.enum(['Available', 'Busy', 'Away']).optional(),
  availableForTypes: z.array(z.string().max(100)).max(20).optional(),
  timeCommitment: z.string().max(200).optional(),
  preferredMeetingTimes: z.array(z.string().max(50)).max(10).optional(),
  location: z.enum(['Remote', 'InPerson', 'Both']).optional(),
  responseTime: z.string().max(100).optional(),
  nextAvailable: z.string().or(z.date()).optional(),
});

// Privacy settings schema for onboarding
const onboardingPrivacySettingsSchema = z.object({
  profileVisibility: z.enum(['public', 'members', 'private']).optional(),
  showInSearch: z.boolean().optional(),
  appearInSuggestions: z.boolean().optional(),
  messagingOptions: z.enum(['everyone', 'connections', 'off']).optional(),
  newsletter: z.boolean().optional(),
  recommendedMatches: z.boolean().optional(),
  industryAlert: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
  profileAnalytics: z.boolean().optional(),
});

// Collaboration targeting schemas
const industryFocusSchema = z.array(
  z.string().refine(val => REFERENCE_DATA.industries.includes(val), {
    message: 'Invalid industry sector',
  })
).max(10).optional();

const geographicPreferencesSchema = z.array(
  z.string().refine(val => REFERENCE_DATA.regions.includes(val), {
    message: 'Invalid region',
  })
).max(15).optional();

// Schema for collaboration interests with goal descriptors
const collaborationInterestWithGoalSchema = z.object({
  collaborationInterestId: z.string().uuid('Invalid collaboration interest ID'),
  goalDescriptor: z.string().min(1).max(500).optional(),
});

// Complete onboarding schema
export const completeOnboardingSchema = z.object({
  // Basic profile information
  personalInfo: personalInfoSchema.optional(),
  
  // Professional information
  employment: z.array(onboardingEmploymentSchema).max(10).optional(),
  education: z.array(onboardingEducationSchema).max(10).optional(),
  certifications: z.array(onboardingCertificationSchema).max(20).optional(),
  skills: z.array(onboardingSkillSchema).max(50).optional(),
  
  // Social and networking
  socialLinks: onboardingSocialLinksSchema.optional(),
  innovationAreaIds: z.array(z.string().uuid()).max(10).optional(),
  
  // Collaboration interests - supports both legacy and new formats
  collaborationInterestIds: z.array(z.string().uuid()).max(10).optional(),
  collaborationInterests: z.array(collaborationInterestWithGoalSchema).max(10).optional(),
  
  // Availability
  availability: onboardingAvailabilitySchema.optional(),
  
  // Privacy preferences
  privacySettings: onboardingPrivacySettingsSchema.optional(),
  
  // Collaboration targeting preferences
  industryFocus: industryFocusSchema,
  geographicPreferences: geographicPreferencesSchema,
  
  // Profile completion flag
  markCompleted: z.boolean().default(true),
});

// Middleware to validate request body
export const validateBody = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = schema.parse(req.body);
      req.body = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.issues,
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Internal server error',
        });
      }
    }
  };
};