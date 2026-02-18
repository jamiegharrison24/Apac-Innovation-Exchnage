import * as z from 'zod';
import type {
  ProfileSectionType,
  ApiPersonalInfoRequest,
  ApiEmploymentRequest,
  ApiEducationRequest,
  ApiCertificationRequest,
  ApiSkillRequest,
  ApiSocialLinksRequest,
  ApiAvailabilityRequest,
  SectionConfig,
} from '@/lib/types';
import {
  profileManagementPersonalInfoSchema,
  baseEmploymentSchema,
  baseEducationSchema,
  baseSocialLinksSchema as socialLinksSchema,
} from '@/lib/schemas/personal-info';
import {
  baseSkillSchema,
  baseAvailabilitySchema,
  baseCertificationSchema,
} from '@/lib/schemas/participation';

// Import shared schemas
export const personalInfoSchema = profileManagementPersonalInfoSchema;
export const employmentSchema = baseEmploymentSchema;
export const educationSchema = baseEducationSchema;
export const skillSchema = baseSkillSchema;
export const availabilitySchema = baseAvailabilitySchema;
export const certificationSchema = baseCertificationSchema;

// Use API types directly for form data - single source of truth
export type PersonalInfoFormData = ApiPersonalInfoRequest;
export type EmploymentFormData = ApiEmploymentRequest;
export type EducationFormData = ApiEducationRequest;
export type CertificationFormData = ApiCertificationRequest;
export type SkillFormData = ApiSkillRequest;
export type SocialLinksFormData = ApiSocialLinksRequest;
export type AvailabilityFormData = ApiAvailabilityRequest;

// For sections not yet in API, create minimal local schemas
export type InnovationAreaFormData = z.infer<typeof innovationAreaSchema>;
export type CollaborationInterestFormData = z.infer<
  typeof collaborationInterestSectionSchema
>;
export type IndustryFocusFormData = z.infer<typeof industryFocusSchema>;
export type GeographicPreferencesFormData = z.infer<
  typeof geographicPreferencesSchema
>;

// Import shared data constants - single source of truth
import {
  yearsExperienceOptions,
  collaborationTypes,
  timeCommitmentOptions,
  meetingTimesOptions,
  responseTimeOptions,
} from '@/lib/data/constants';

// Use base skill schema directly - no more proficiency field
export const profileSkillSchema = baseSkillSchema;

const innovationAreaSchema = z.object({
  area: z.string().min(2, 'Area must be at least 2 characters'),
  expertiseLevel: z.enum(['Learning', 'Intermediate', 'Advanced', 'Expert']),
  yearsExperience: z.string().min(1, 'Please select years of experience'),
  description: z.string().optional(),
  currentFocus: z.boolean().optional(),
});

// Enhanced collaboration schemas
export const collaborationInterestSectionSchema = z.object({
  collaborationInterestId: z.string().min(1, 'Please select an interest type'),
  goalDescriptor: z.string().min(1, 'Please select or enter your goal'),
});

export const industryFocusSchema = z.object({
  industries: z.array(z.string()).min(1, 'Select at least one industry'),
});

export const geographicPreferencesSchema = z.object({
  countries: z.array(z.string()).min(1, 'Select at least one region'),
});

// Personal Info Configuration (aligned with API)
export const personalInfoConfig: SectionConfig = {
  id: 'personalInfo' as ProfileSectionType,
  title: 'Personal Information',
  description: 'Update your basic profile information',
  fields: [
    {
      name: 'firstName',
      label: 'First Name',
      type: 'text',
      placeholder: 'e.g., John',
      required: true,
    },
    {
      name: 'lastName',
      label: 'Last Name',
      type: 'text',
      placeholder: 'e.g., Smith',
      required: true,
    },
    {
      name: 'displayName',
      label: 'Display Name',
      type: 'text',
      placeholder: 'e.g., John Smith',
    },
    {
      name: 'mobile',
      label: 'Mobile Phone',
      type: 'text',
      placeholder: 'e.g., +61 412 345 678',
    },
    {
      name: 'bio',
      label: 'Bio',
      type: 'textarea',
      placeholder: 'Tell us about yourself, your background, and interests...',
      rows: 4,
      helperText: 'Maximum 1000 characters',
    },
    {
      name: 'languagesSpoken',
      label: 'Languages Spoken',
      type: 'multiselect',
      options: [], // Will be populated by API call in PersonalInfoSection component
      helperText: 'Select the languages you can communicate in (max 20)',
    },
  ],
  validation: personalInfoSchema,
  modalTitle: {
    add: 'Edit Personal Information',
    edit: 'Edit Personal Information',
  },
};

// Section configurations
export const sectionConfigs: Record<ProfileSectionType, SectionConfig> = {
  personalInfo: personalInfoConfig,
  employment: {
    id: 'employment',
    title: 'Employment History',
    description: 'Add your work experience and professional background',
    fields: [
      {
        name: 'company',
        label: 'Company',
        type: 'text',
        placeholder: 'e.g., Tech Corp',
        required: true,
      },
      {
        name: 'jobTitle',
        label: 'Job Title',
        type: 'text',
        placeholder: 'e.g., Senior Product Manager',
        required: true,
      },
      {
        name: 'location',
        label: 'Location',
        type: 'text',
        placeholder: 'e.g., Sydney, Australia',
        required: true,
      },
      {
        name: 'primaryIndustrySector',
        label: 'Industry Sector',
        type: 'select',
        options: [], // Will be populated by API call in EmploymentHistory component
        required: true,
      },
      {
        name: 'isCurrent',
        label: 'I currently work here',
        type: 'switch',
      },
      {
        name: 'startDate',
        label: 'Start Date',
        type: 'date',
        placeholder: 'Select start date',
        required: true,
      },
      {
        name: 'endDate',
        label: 'End Date',
        type: 'date',
        placeholder: 'Select end date',
        showIf: (data) => !(data.isCurrent as boolean),
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        placeholder: 'Describe your responsibilities and achievements...',
        rows: 4,
      },
    ],
    validation: employmentSchema,
    modalTitle: {
      add: 'Add Employment',
      edit: 'Edit Employment',
    },
  },

  education: {
    id: 'education',
    title: 'Education',
    description: 'Add your educational background',
    fields: [
      {
        name: 'degree',
        label: 'Degree',
        type: 'text',
        placeholder: 'e.g., Bachelor of Science in Computer Science',
        required: true,
      },
      {
        name: 'institution',
        label: 'Institution',
        type: 'text',
        placeholder: 'e.g., University of Sydney',
        required: true,
      },
      {
        name: 'isCurrent',
        label: 'I am currently studying here',
        type: 'switch',
      },
      {
        name: 'startDate',
        label: 'Start Date',
        type: 'date',
        placeholder: 'Select start date',
        required: true,
      },
      {
        name: 'endDate',
        label: 'End Date',
        type: 'date',
        placeholder: 'Select end date',
        showIf: (data) => !(data.isCurrent as boolean),
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        placeholder: 'Additional details about your education...',
        rows: 3,
      },
    ],
    validation: educationSchema,
    modalTitle: {
      add: 'Add Education',
      edit: 'Edit Education',
    },
  },

  certifications: {
    id: 'certifications',
    title: 'Certifications',
    description: 'Add your professional certifications',
    fields: [
      {
        name: 'name',
        label: 'Certification Name',
        type: 'text',
        placeholder: 'e.g., AWS Certified Solutions Architect',
        required: true,
      },
      {
        name: 'issuer',
        label: 'Issuing Organization',
        type: 'text',
        placeholder: 'e.g., Amazon Web Services',
        required: true,
      },
      {
        name: 'issueDate',
        label: 'Issue Date',
        type: 'date',
        placeholder: 'Select issue date',
        required: true,
      },
      {
        name: 'expiryDate',
        label: 'Expiry Date',
        type: 'date',
        placeholder: 'Select expiry date',
      },
      {
        name: 'credentialId',
        label: 'Credential ID',
        type: 'text',
        placeholder: 'Certification ID or verification code',
      },
    ],
    validation: certificationSchema,
    modalTitle: {
      add: 'Add Certification',
      edit: 'Edit Certification',
    },
  },

  skills: {
    id: 'skills',
    title: 'Skills & Technologies',
    description: 'Add your technical skills and expertise areas',
    fields: [
      {
        name: 'skillName',
        label: 'Skill / Technology Name',
        type: 'text',
        placeholder: 'e.g., React.js, Machine Learning, Blockchain',
        required: true,
      },
      {
        name: 'type',
        label: 'Skill Type',
        type: 'select',
        options: [
          { value: 'known', label: 'I have this skill' },
          { value: 'needed', label: 'I want to learn this skill' },
        ],
        required: true,
      },
    ],
    validation: profileSkillSchema,
    modalTitle: {
      add: 'Add Skill',
      edit: 'Edit Skill',
    },
  },

  innovationAreas: {
    id: 'innovationAreas',
    title: 'Innovation Areas',
    description: 'Highlight your areas of innovation and expertise',
    fields: [
      {
        name: 'area',
        label: 'Innovation Area',
        type: 'text',
        placeholder: 'e.g., AI/ML, Sustainable Energy, FinTech',
        required: true,
      },
      {
        name: 'expertiseLevel',
        label: 'Expertise Level',
        type: 'select',
        options: ['Learning', 'Intermediate', 'Advanced', 'Expert'],
        required: true,
      },
      {
        name: 'yearsExperience',
        label: 'Years of Experience',
        type: 'select',
        options: yearsExperienceOptions,
        required: true,
      },
      {
        name: 'currentFocus',
        label: 'This is my current focus area',
        type: 'switch',
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        placeholder:
          'Describe your experience and achievements in this area...',
        rows: 3,
      },
    ],
    validation: innovationAreaSchema,
    modalTitle: {
      add: 'Add Innovation Area',
      edit: 'Edit Innovation Area',
    },
  },

  collaborationInterests: {
    id: 'collaborationInterests',
    title: 'Collaboration Interests & Goals',
    description: 'Define your collaboration type and specific goals',
    fields: [
      {
        name: 'collaborationInterestId',
        label: 'Collaboration Type',
        type: 'select',
        required: true,
        options: [], // Options will be populated dynamically from API
      },
      {
        name: 'goalDescriptor',
        label: 'Your Goal',
        type: 'select',
        required: true,
        options: [], // Options will be populated dynamically based on selected interest type
      },
    ],
    validation: collaborationInterestSectionSchema,
    modalTitle: {
      add: 'Add Collaboration Goal',
      edit: 'Edit Collaboration Goal',
    },
  },

  availability: {
    id: 'availability',
    title: 'Collaboration Availability',
    description: 'Set your availability for new collaborations',
    fields: [
      {
        name: 'status',
        label: 'Current Status',
        type: 'select',
        options: [
          { value: 'Available', label: '🟢 Available' },
          { value: 'Busy', label: '🟡 Busy' },
          { value: 'Away', label: '🔴 Away' },
        ],
      },
      {
        name: 'nextAvailable',
        label: 'Next Available (Optional)',
        type: 'text',
        placeholder: 'e.g., March 2024, After Q1',
        showIf: (data) => data.status !== 'Available',
      },
      {
        name: 'availableForTypes',
        label: 'Available for (select all that apply)',
        type: 'multiselect',
        options: collaborationTypes,
        required: true,
        helperText: 'Select all collaboration types you are open to',
      },
      {
        name: 'timeCommitment',
        label: 'Time Commitment',
        type: 'select',
        options: timeCommitmentOptions,
        required: true,
      },
      {
        name: 'location',
        label: 'Meeting Preference',
        type: 'select',
        options: [
          { value: 'InPerson', label: 'In-person' },
          { value: 'Remote', label: 'Virtual' },
          { value: 'Both', label: 'Both' },
        ],
        required: true,
      },
      {
        name: 'preferredMeetingTimes',
        label: 'Preferred Meeting Times',
        type: 'multiselect',
        options: meetingTimesOptions,
        required: true,
        helperText: 'Select all time slots that work for you',
      },
      {
        name: 'responseTime',
        label: 'Typical Response Time',
        type: 'select',
        options: responseTimeOptions,
        required: true,
      },
    ],
    validation: availabilitySchema,
    modalTitle: {
      add: 'Edit Availability Settings',
      edit: 'Edit Availability Settings',
    },
  },

  socialLinks: {
    id: 'socialLinks',
    title: 'Social & Professional Links',
    description: 'Add your social media and professional profile links',
    fields: [
      {
        name: 'linkedinUrl',
        label: 'LinkedIn Profile',
        type: 'text',
        placeholder: 'https://www.linkedin.com/in/yourprofile',
        helperText: 'Your LinkedIn profile URL',
      },
      {
        name: 'githubUrl',
        label: 'GitHub Profile',
        type: 'text',
        placeholder: 'https://github.com/yourusername',
        helperText: 'Your GitHub profile URL',
      },
      {
        name: 'twitterUrl',
        label: 'Twitter/X Profile',
        type: 'text',
        placeholder: 'https://twitter.com/yourusername',
        helperText: 'Your Twitter/X profile URL',
      },
      {
        name: 'websiteUrl',
        label: 'Personal Website',
        type: 'text',
        placeholder: 'https://yourwebsite.com',
        helperText: 'Your personal or portfolio website',
      },
    ],
    validation: socialLinksSchema,
    modalTitle: {
      add: 'Add Social Links',
      edit: 'Edit Social Links',
    },
  },
};
