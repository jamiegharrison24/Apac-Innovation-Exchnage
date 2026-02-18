import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { REFERENCE_DATA } from '../reference-data/reference-data.constants';

// Helper function for date validation
const validateDateRange = (data: Record<string, unknown>, ctx: z.RefinementCtx, startField: string, endField: string, fieldName: string) => {
  // Handle cases where endField is explicitly null (allowed for updates)
  if (data[endField] === null) {
    // If end date is null, only validate start date if it exists
    if (data[startField]) {
      const start = new Date(data[startField] as string | number | Date);
      const minDate = new Date('1900-01-01');
      const maxDate = new Date('2100-12-31');
      
      if (start < minDate || start > maxDate) {
        ctx.addIssue({
          code: 'custom',
          message: `${fieldName} start date must be between 1900 and 2100`,
          path: [startField],
        });
      }
    }
    return; // Don't proceed to other validations when end date is null
  }

  if (data[startField] && data[endField]) {
    const start = new Date(data[startField] as string | number | Date);
    const end = new Date(data[endField] as string | number | Date);
    const minDate = new Date('1900-01-01');
    const maxDate = new Date('2100-12-31');
    
    if (start < minDate || start > maxDate) {
      ctx.addIssue({
        code: 'custom',
        message: `${fieldName} start date must be between 1900 and 2100`,
        path: [startField],
      });
    }
    
    if (end < minDate || end > maxDate) {
      ctx.addIssue({
        code: 'custom',
        message: `${fieldName} end date must be between 1900 and 2100`,
        path: [endField],
      });
    }
    
    if (start >= end) {
      ctx.addIssue({
        code: 'custom',
        message: `${fieldName} end date must be after start date`,
        path: [endField],
      });
    }
  } else if (data[startField]) {
    const start = new Date(data[startField] as string | number | Date);
    const minDate = new Date('1900-01-01');
    const maxDate = new Date('2100-12-31');
    
    if (start < minDate || start > maxDate) {
      ctx.addIssue({
        code: 'custom',
        message: `${fieldName} start date must be between 1900 and 2100`,
        path: [startField],
      });
    }
  }
};

export const personalInfoSchema = z.object({
  firstName: z.string()
    .min(1, { message: 'First name is required' })
    .max(50, { message: 'First name must not exceed 50 characters' })
    .regex(/^[a-zA-Z\s'-]+$/, { message: 'First name can only contain letters, spaces, hyphens, and apostrophes' })
    .optional(),
  lastName: z.string()
    .min(1, { message: 'Last name is required' })
    .max(50, { message: 'Last name must not exceed 50 characters' })
    .regex(/^[a-zA-Z\s'-]+$/, { message: 'Last name can only contain letters, spaces, hyphens, and apostrophes' })
    .optional(),
  displayName: z.string()
    .max(100, { message: 'Display name must not exceed 100 characters' })
    .optional(),
  mobile: z.union([
    z.literal(''),
    z.string().regex(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/, {
      message: 'Please enter a valid phone number (e.g., +1234567890 or (123) 456-7890)'
    })
  ]).optional().transform(val => val === '' ? null : val),
  bio: z.string()
    .max(1000, { message: 'Bio must not exceed 1000 characters' })
    .optional(),
  languagesSpoken: z.array(
    z.string()
      .min(1, { message: 'Language name is required' })
      .max(50, { message: 'Language name must not exceed 50 characters' })
  ).max(20, { message: 'You can specify up to 20 languages' })
    .optional(),
});

export const employmentSchema = z.object({
  company: z.string()
    .min(1, { message: 'Company name is required' })
    .max(200, { message: 'Company name must not exceed 200 characters' }),
  jobTitle: z.string()
    .min(1, { message: 'Job title is required' })
    .max(200, { message: 'Job title must not exceed 200 characters' }),
  location: z.string()
    .min(1, { message: 'Location is required' })
    .max(200, { message: 'Location must not exceed 200 characters' })
    .optional(),
  primaryIndustrySector: z.string()
    .min(1, { message: 'Industry sector is required' })
    .max(100, { message: 'Industry sector must not exceed 100 characters' })
    .optional(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional(),
  description: z.string()
    .max(2000, { message: 'Description must not exceed 2000 characters' })
    .optional(),
  isCurrent: z.boolean().optional(),
}).superRefine((data, ctx) => {
  validateDateRange(data, ctx, 'startDate', 'endDate', 'Employment');
});

export const updateEmploymentSchema = employmentSchema.partial().extend({
  endDate: z.string().or(z.date()).nullable().optional(),
});

export const skillSchema = z.object({
  skillName: z.string()
    .min(1, { message: 'Skill name is required' })
    .max(100, { message: 'Skill name must not exceed 100 characters' }),
  type: z.enum(['known', 'needed'], { 
    message: 'Skill type must be either "known" or "needed"' 
  }),
});

export const updateSkillSchema = z.object({
  type: z.enum(['known', 'needed']).optional(),
});

export const avatarSchema = z.object({
  imageUrl: z.string().url({ message: 'Invalid image URL format' }),
});

// Education schemas
export const educationSchema = z.object({
  degree: z.string()
    .min(1, { message: 'Degree is required' })
    .max(200, { message: 'Degree must not exceed 200 characters' }),
  institution: z.string()
    .min(1, { message: 'Institution is required' })
    .max(200, { message: 'Institution must not exceed 200 characters' }),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional(),
  description: z.string()
    .max(2000, { message: 'Description must not exceed 2000 characters' })
    .optional(),
  isCurrent: z.boolean().optional(),
}).superRefine((data, ctx) => {
  validateDateRange(data, ctx, 'startDate', 'endDate', 'Education');
});

export const updateEducationSchema = educationSchema.partial().extend({
  endDate: z.string().or(z.date()).nullable().optional(),
});

// Certification schemas
export const certificationSchema = z.object({
  name: z.string()
    .min(1, { message: 'Certification name is required' })
    .max(200, { message: 'Certification name must not exceed 200 characters' }),
  issuer: z.string()
    .min(1, { message: 'Issuer is required' })
    .max(200, { message: 'Issuer must not exceed 200 characters' }),
  issueDate: z.string().or(z.date()),
  expiryDate: z.string().or(z.date()).optional(),
  credentialId: z.string()
    .max(100, { message: 'Credential ID must not exceed 100 characters' })
    .optional(),
}).superRefine((data, ctx) => {
  validateDateRange(data, ctx, 'issueDate', 'expiryDate', 'Certification');
});

export const updateCertificationSchema = certificationSchema.partial().extend({
  expiryDate: z.string().or(z.date()).nullable().optional(),
});

// URL validation helper that sanitizes and validates URLs
const createSafeUrlValidator = (fieldName: string) => {
  return z.string()
    .url({ message: `Please enter a valid ${fieldName}` })
    .refine(
      (url) => {
        // Reject URLs containing HTML tags or dangerous characters
        const dangerousPatterns = [
          /<[^>]*>/,           // HTML tags like <script>, <img>, etc.
          /javascript:/i,       // JavaScript protocol
          /data:/i,            // Data URLs
          /vbscript:/i,        // VBScript
          /[<>"'`{}|\\^[\]]/   // Dangerous characters
        ];
        return !dangerousPatterns.some(pattern => pattern.test(url));
      },
      { message: `${fieldName} contains invalid or potentially unsafe characters` }
    );
};

// Social links schema - handles empty strings and optional fields with security validation
// Empty strings are transformed to null to allow deletion of links
export const socialLinksSchema = z.object({
  linkedinUrl: z.union([
    z.literal(''),
    createSafeUrlValidator('LinkedIn URL')
  ]).optional().transform(val => val === '' ? null : val),
  githubUrl: z.union([
    z.literal(''),
    createSafeUrlValidator('GitHub URL')
  ]).optional().transform(val => val === '' ? null : val),
  twitterUrl: z.union([
    z.literal(''),
    createSafeUrlValidator('Twitter URL')
  ]).optional().transform(val => val === '' ? null : val),
  websiteUrl: z.union([
    z.literal(''),
    createSafeUrlValidator('Website URL')
  ]).optional().transform(val => val === '' ? null : val),
});

// Innovation areas schema
export const innovationAreasSchema = z.object({
  innovationAreaIds: z.array(
    z.string().uuid({ message: 'Invalid innovation area ID format' })
  ).max(10, { message: 'You can select up to 10 innovation areas' }),
});

// Schema for collaboration interests with goal descriptors
const collaborationInterestWithGoalSchema = z.object({
  collaborationInterestId: z.string().uuid('Invalid collaboration interest ID'),
  goalDescriptor: z.string().min(1).max(500).optional(),
});

// Collaboration interests schema - supports both legacy and new formats
export const collaborationInterestsSchema = z.object({
  // Legacy format support
  collaborationInterestIds: z.array(z.string().uuid()).optional(),
  
  // New format with goals
  collaborationInterests: z.array(collaborationInterestWithGoalSchema).optional(),
}).refine(
  (data) => data.collaborationInterestIds || data.collaborationInterests,
  {
    message: "Either collaborationInterestIds or collaborationInterests must be provided",
  }
);

// Availability schema
export const availabilitySchema = z.object({
  status: z.enum(['Available', 'Busy', 'Away'], {
    message: 'Status must be Available, Busy, or Away'
  }).optional(),
  availableForTypes: z.array(
    z.string().max(100, { message: 'Each availability type must not exceed 100 characters' })
  ).max(20, { message: 'You can specify up to 20 availability types' }).optional(),
  timeCommitment: z.string()
    .max(200, { message: 'Time commitment must not exceed 200 characters' })
    .optional(),
  preferredMeetingTimes: z.array(
    z.string().refine(val => REFERENCE_DATA.meetingTimes.includes(val), {
      message: 'Invalid meeting time option',
    })
  ).max(10, { message: 'You can specify up to 10 preferred meeting times' }).optional(),
  location: z.enum(['Remote', 'InPerson', 'Both'], {
    message: 'Location must be Remote, InPerson, or Both'
  }).optional(),
  responseTime: z.string()
    .max(100, { message: 'Response time must not exceed 100 characters' })
    .optional(),
  nextAvailable: z.string().or(z.date()).nullable().optional(),
});


// Privacy settings schema
export const privacySettingsSchema = z.object({
  profileVisibility: z.enum(['public', 'members', 'private'], {
    message: 'Profile visibility must be public, members, or private'
  }).optional(),
  showInSearch: z.boolean({ 
    message: 'Show in search must be true or false'
  }).optional(),
  appearInSuggestions: z.boolean({ 
    message: 'Appear in suggestions must be true or false'
  }).optional(),
  messagingOptions: z.enum(['everyone', 'connections', 'off'], {
    message: 'Messaging options must be everyone, connections, or off'
  }).optional(),
  newsletter: z.boolean({ 
    message: 'Newsletter preference must be true or false'
  }).optional(),
  recommendedMatches: z.boolean({ 
    message: 'Recommended matches preference must be true or false'
  }).optional(),
  industryAlert: z.boolean({ 
    message: 'Industry alert preference must be true or false'
  }).optional(),
  marketingEmails: z.boolean({ 
    message: 'Marketing emails preference must be true or false'
  }).optional(),
});

// Collaboration targeting schema
export const collaborationTargetingSchema = z.object({
  industryFocus: z.array(
    z.string().refine(val => REFERENCE_DATA.industries.includes(val), {
      message: 'Invalid industry sector',
    })
  ).max(10, { message: 'You can select up to 10 industry sectors' }).optional(),
  geographicPreferences: z.array(
    z.string().refine(val => REFERENCE_DATA.regions.includes(val), {
      message: 'Invalid region',
    })
  ).max(15, { message: 'You can select up to 15 geographic regions' }).optional(),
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