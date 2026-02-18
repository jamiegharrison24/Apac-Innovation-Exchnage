import * as z from 'zod';

// Phone number validation regex
const phoneValidation = (val: string | undefined) =>
  !val ||
  /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/.test(
    val,
  );

// Base personal info schema
export const basePersonalInfoSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name is too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'First name contains invalid characters')
    .optional(),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name is too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'Last name contains invalid characters')
    .optional(),
  displayName: z.string().max(100, 'Display name is too long').optional(),
  mobile: z
    .string()
    .optional()
    .refine(phoneValidation, 'Invalid phone number format'),
  bio: z.string().max(1000, 'Bio is too long').optional(), // API allows 1000 chars
  languagesSpoken: z
    .array(z.string().min(1).max(50))
    .max(20, 'Maximum 20 languages')
    .optional(),
});

export const baseEmploymentSchema = z
  .object({
    company: z
      .string()
      .min(1, 'Company is required')
      .max(200, 'Company name is too long'),
    jobTitle: z
      .string()
      .min(1, 'Job title is required')
      .max(200, 'Job title is too long'),
    location: z
      .string()
      .min(1, 'Location is required')
      .max(200, 'Location is too long'),
    primaryIndustrySector: z
      .string()
      .min(1, 'Industry sector is required')
      .max(100, 'Industry sector is too long'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    description: z.string().max(2000, 'Description is too long').optional(),
    isCurrent: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.isCurrent || !data.endDate || !data.startDate) return true;

      const startDate = new Date(data.startDate);
      const endDate = new Date(data.endDate);

      return endDate >= startDate;
    },
    {
      message: 'End date cannot be before start date',
      path: ['endDate'],
    },
  );

// Education Schema
export const baseEducationSchema = z
  .object({
    degree: z
      .string()
      .min(1, 'Degree is required')
      .max(200, 'Degree is too long'),
    institution: z
      .string()
      .min(1, 'Institution is required')
      .max(200, 'Institution is too long'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    description: z.string().max(2000, 'Description is too long').optional(),
    isCurrent: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.isCurrent || !data.endDate || !data.startDate) return true;

      const startDate = new Date(data.startDate);
      const endDate = new Date(data.endDate);

      return endDate >= startDate;
    },
    {
      message: 'End date cannot be before start date',
      path: ['endDate'],
    },
  );

// Enhanced URL validation to prevent XSS and injection attacks
const isValidUrl = (url: string | undefined): boolean => {
  if (!url || url === '') return true;

  try {
    // Basic format check
    if (!/^https?:\/\//.test(url)) return false;

    // Parse URL to validate structure
    const parsedUrl = new URL(url);

    // Check for dangerous protocols
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) return false;

    // Check for HTML/script injection attempts
    const dangerousPatterns = [
      /<[^>]*>/, // HTML tags
      /javascript:/i, // JavaScript protocol
      /vbscript:/i, // VBScript protocol
      /data:/i, // Data URLs
      /file:/i, // File protocol
      /ftp:/i, // FTP protocol
      /[\x00-\x1f\x7f]/, // Control characters
      /[<>"']/, // Dangerous characters
    ];

    return !dangerousPatterns.some((pattern) => pattern.test(url));
  } catch {
    return false;
  }
};

// Social Links Schema (aligned with API and backend validation)
export const baseSocialLinksSchema = z.object({
  linkedinUrl: z.string().optional().refine(isValidUrl, {
    message:
      'LinkedIn URL must be a valid URL starting with http:// or https:// without special characters',
  }),
  githubUrl: z.string().optional().refine(isValidUrl, {
    message:
      'GitHub URL must be a valid URL starting with http:// or https:// without special characters',
  }),
  twitterUrl: z.string().optional().refine(isValidUrl, {
    message:
      'Twitter URL must be a valid URL starting with http:// or https:// without special characters',
  }),
  websiteUrl: z.string().optional().refine(isValidUrl, {
    message:
      'Website URL must be a valid URL starting with http:// or https:// without special characters',
  }),
});

// Employment schema for onboarding - requires primaryIndustrySector
export const onboardingEmploymentSchema = z
  .object({
    company: z
      .string()
      .min(1, 'Company is required')
      .max(200, 'Company name is too long'),
    jobTitle: z
      .string()
      .min(1, 'Job title is required')
      .max(200, 'Job title is too long'),
    location: z.string().max(200, 'Location is too long').optional(),
    primaryIndustrySector: z
      .string()
      .min(1, 'Industry sector is required')
      .max(100, 'Industry sector is too long'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().optional(),
    description: z.string().max(2000, 'Description is too long').optional(),
    isCurrent: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.isCurrent || !data.endDate || !data.startDate) return true;

      const startDate = new Date(data.startDate);
      const endDate = new Date(data.endDate);

      return endDate >= startDate;
    },
    {
      message: 'End date cannot be before start date',
      path: ['endDate'],
    },
  );

// Onboarding extension - includes email, avatar, and optional sections
export const onboardingPersonalInfoSchema = basePersonalInfoSchema.extend({
  email: z.string().email(), // Read-only, from registration
  avatar: z.string().optional(),
  // Override to make required for onboarding UX
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name is too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'First name contains invalid characters'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name is too long')
    .regex(/^[a-zA-Z\s'-]+$/, 'Last name contains invalid characters'),
  languagesSpoken: z
    .array(z.string().min(1).max(50))
    .min(1, 'At least one language is required')
    .max(20, 'Maximum 20 languages'),
  // Optional sections for extended onboarding (using onboarding employment schema)
  education: z.array(baseEducationSchema).optional(),
  employment: z.array(onboardingEmploymentSchema).optional(),
  socialLinks: baseSocialLinksSchema.optional(),
});

// Profile management uses base schema directly (all fields optional)
export const profileManagementPersonalInfoSchema = basePersonalInfoSchema;

// Type exports
export type BasePersonalInfoFormData = z.infer<typeof basePersonalInfoSchema>;
export type OnboardingPersonalInfoFormData = z.infer<
  typeof onboardingPersonalInfoSchema
>;
export type ProfileManagementPersonalInfoFormData = z.infer<
  typeof profileManagementPersonalInfoSchema
>;
export type BaseEmploymentFormData = z.infer<typeof baseEmploymentSchema>;
export type OnboardingEmploymentFormData = z.infer<
  typeof onboardingEmploymentSchema
>;
export type BaseEducationFormData = z.infer<typeof baseEducationSchema>;
export type BaseSocialLinksFormData = z.infer<typeof baseSocialLinksSchema>;
