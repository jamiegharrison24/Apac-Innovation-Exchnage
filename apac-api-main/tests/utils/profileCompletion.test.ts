import { calculateEnhancedProfileCompletion, getProfileCompletionDetails } from '../../src/utils/profileCompletion';
import { User, Employment, Education, Certification, UserSkill, SocialLinks, UserInnovationArea, UserCollaborationInterest, Availability, PrivacySettings } from '@prisma/client';

// =============================================================================
// MOCK DATA HELPERS
// =============================================================================

const createMockUser = (overrides: any = {}): any => ({
  id: 'user-123',
  email: 'test@example.com',
  emailVerified: false,
  password: 'hashedpassword',
  firstName: null,
  lastName: null,
  displayName: null,
  bio: null,
  mobile: null,
  profileImageUrl: null,
  languagesSpoken: [],
  organisation: null,
  primaryIndustrySector: null,
  location: null,
  timezone: null,
  profileCompletionPercentage: 0,
  onboardingCompleted: false,
  industryFocus: [],
  geographicPreferences: [],
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

const createMockEmployment = (overrides: Partial<Employment> = {}): Employment => ({
  id: 'emp-123',
  userId: 'user-123',
  company: 'Test Company',
  jobTitle: 'Test Job',
  location: null,
  primaryIndustrySector: null,
  startDate: new Date('2023-01-01'),
  endDate: null,
  description: null,
  isCurrent: true,
  ...overrides,
});

const createMockEducation = (overrides: Partial<Education> = {}): Education => ({
  id: 'edu-123',
  userId: 'user-123',
  degree: 'Bachelor of Computer Science',
  institution: 'Test University',
  startDate: new Date('2020-01-01'),
  endDate: new Date('2023-12-31'),
  description: null,
  isCurrent: false,
  ...overrides,
});

const createMockCertification = (overrides: Partial<Certification> = {}): Certification => ({
  id: 'cert-123',
  userId: 'user-123',
  name: 'Test Certification',
  issuer: 'Test Issuer',
  issueDate: new Date('2023-01-01'),
  expiryDate: null,
  credentialId: null,
  ...overrides,
});

const createMockUserSkill = (overrides: Partial<UserSkill> = {}): UserSkill => ({
  id: 'user-skill-123',
  userId: 'user-123',
  skillId: 'skill-123',
  type: 'known',
  ...overrides,
});

const createMockSocialLinks = (overrides: Partial<SocialLinks> = {}): SocialLinks => ({
  id: 'social-123',
  userId: 'user-123',
  linkedinUrl: null,
  githubUrl: null,
  twitterUrl: null,
  websiteUrl: null,
  ...overrides,
});

const createMockInnovationArea = (overrides: Partial<UserInnovationArea> = {}): UserInnovationArea => ({
  userId: 'user-123',
  innovationAreaId: 'innovation-123',
  ...overrides,
});

const createMockCollaborationInterest = (overrides: Partial<UserCollaborationInterest> = {}): UserCollaborationInterest => ({
  userId: 'user-123',
  collaborationInterestId: 'collab-123',
  goalDescriptor: null,
  ...overrides,
});

const createMockAvailability = (overrides: Partial<Availability> = {}): Availability => ({
  id: 'avail-123',
  userId: 'user-123',
  status: 'Available',
  availableForTypes: [],
  timeCommitment: null,
  preferredMeetingTimes: [],
  location: 'Remote',
  responseTime: null,
  nextAvailable: null,
  ...overrides,
});

const createMockPrivacySettings = (overrides: Partial<PrivacySettings> = {}): PrivacySettings => ({
  id: 'privacy-123',
  userId: 'user-123',
  profileVisibility: 'public',
  showInSearch: true,
  appearInSuggestions: true,
  messagingOptions: 'everyone',
  newsletter: true,
  recommendedMatches: true,
  industryAlert: false,
  marketingEmails: false,
  profileAnalytics: false,
  ...overrides,
});

// =============================================================================
// TESTS FOR calculateEnhancedProfileCompletion
// =============================================================================

describe('calculateEnhancedProfileCompletion', () => {
  describe('Null User Handling (Line 17)', () => {
    it('returns 0 for null user', async () => {
      const result = await calculateEnhancedProfileCompletion(null);
      expect(result).toBe(0);
    });
  });

  describe('Basic Profile Fields (Lines 23-28)', () => {
    it('calculates completion for all basic fields present', async () => {
      const user = createMockUser({
        firstName: 'John',
        lastName: 'Doe',
        displayName: 'John Doe',
        bio: 'Software developer',
        mobile: '+1234567890',
        languagesSpoken: ['English', 'Spanish'],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeGreaterThan(0);
      // 6 basic fields out of 20 total = 30%
      expect(result).toBeCloseTo(30, 0);
    });

    it('calculates completion for partial basic fields', async () => {
      const user = createMockUser({
        firstName: 'John',
        lastName: 'Doe',
        // Missing displayName, bio, mobile, languagesSpoken
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // 2 fields out of 20 total = 10%
      expect(result).toBeCloseTo(10, 0);
    });

    it('handles empty languagesSpoken array', async () => {
      const user = createMockUser({
        firstName: 'John',
        languagesSpoken: [], // Empty array - should not count
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // Only 1 field (firstName) out of 20 = 5%
      expect(result).toBeCloseTo(5, 0);
    });

    it('handles null languagesSpoken', async () => {
      const user = createMockUser({
        firstName: 'John',
        languagesSpoken: null as any, // Null - should not count
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // Only 1 field (firstName) out of 20 = 5%
      expect(result).toBeCloseTo(5, 0);
    });
  });

  describe('Current Employment Info (Lines 31-38)', () => {
    it('counts current employment fields when employment exists with isCurrent=true', async () => {
      const user = createMockUser({
        employmentHistory: [
          createMockEmployment({
            jobTitle: 'Software Engineer',
            company: 'Tech Corp',
            primaryIndustrySector: 'Technology',
            isCurrent: true,
            endDate: null,
          }),
        ],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // 4 fields (1 employment + 3 current job details) out of 20 = 20%
      expect(result).toBeCloseTo(20, 0);
    });

    it('counts current employment fields when employment exists with no endDate', async () => {
      const user = createMockUser({
        employmentHistory: [
          createMockEmployment({
            jobTitle: 'Software Engineer',
            company: 'Tech Corp',
            primaryIndustrySector: 'Technology',
            isCurrent: false, // Not marked as current but has no endDate
            endDate: null,
          }),
        ],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // Should still count as current employment
      expect(result).toBeCloseTo(20, 0);
    });

    it('does not count non-current employment for current job fields', async () => {
      const user = createMockUser({
        employmentHistory: [
          createMockEmployment({
            jobTitle: 'Software Engineer',
            company: 'Tech Corp',
            primaryIndustrySector: 'Technology',
            isCurrent: false,
            endDate: new Date('2023-12-31'), // Has end date, so not current
          }),
        ],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // Only 1 field (employment exists) out of 20 = 5%
      expect(result).toBeCloseTo(5, 0);
    });

    it('handles employment with partial current job fields', async () => {
      const user = createMockUser({
        employmentHistory: [
          createMockEmployment({
            jobTitle: 'Software Engineer',
            company: 'Tech Corp',
            primaryIndustrySector: null, // Missing this field
            isCurrent: true,
          }),
        ],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // 3 fields (1 employment + 2 current job details) out of 20 = 15%
      expect(result).toBeCloseTo(15, 0);
    });

    it('handles empty employment history', async () => {
      const user = createMockUser({
        employmentHistory: [],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // 0 employment fields
      expect(result).toBe(0);
    });

    it('handles null employment history', async () => {
      const user = createMockUser({
        employmentHistory: undefined,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // 0 employment fields
      expect(result).toBe(0);
    });
  });

  describe('Professional Fields (Lines 41-44)', () => {
    it('counts all professional fields when present', async () => {
      const user = createMockUser({
        skills: [createMockUserSkill()],
        employmentHistory: [createMockEmployment()],
        education: [createMockEducation()],
        certifications: [createMockCertification()],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // 4 professional fields (including employment) out of 20 = 20%, but employment also counts towards current employment (3 more fields) = 6/20 = 30%
      expect(result).toBeCloseTo(30, 0);
    });

    it('handles empty professional arrays', async () => {
      const user = createMockUser({
        skills: [],
        employmentHistory: [],
        education: [],
        certifications: [],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });

    it('handles null professional fields', async () => {
      const user = createMockUser({
        skills: undefined,
        employmentHistory: undefined,
        education: undefined,
        certifications: undefined,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });
  });

  describe('Social and Networking Fields (Lines 47-54)', () => {
    it('counts social links when linkedinUrl is present', async () => {
      const user = createMockUser({
        socialLinks: createMockSocialLinks({
          linkedinUrl: 'https://linkedin.com/in/user',
        }),
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // 1 social field out of 20 = 5%
      expect(result).toBeCloseTo(5, 0);
    });

    it('counts social links when githubUrl is present', async () => {
      const user = createMockUser({
        socialLinks: createMockSocialLinks({
          githubUrl: 'https://github.com/user',
        }),
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('counts social links when twitterUrl is present', async () => {
      const user = createMockUser({
        socialLinks: createMockSocialLinks({
          twitterUrl: 'https://twitter.com/user',
        }),
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('counts social links when websiteUrl is present', async () => {
      const user = createMockUser({
        socialLinks: createMockSocialLinks({
          websiteUrl: 'https://user.com',
        }),
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('does not count social links when all URLs are null', async () => {
      const user = createMockUser({
        socialLinks: createMockSocialLinks({
          linkedinUrl: null,
          githubUrl: null,
          twitterUrl: null,
          websiteUrl: null,
        }),
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });

    it('handles null social links', async () => {
      const user = createMockUser({
        socialLinks: null,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });

    it('counts innovation areas when present', async () => {
      const user = createMockUser({
        innovationAreas: [createMockInnovationArea()],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('handles empty innovation areas', async () => {
      const user = createMockUser({
        innovationAreas: [],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });

    it('counts collaboration interests when present', async () => {
      const user = createMockUser({
        collaborationInterests: [createMockCollaborationInterest()],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('handles empty collaboration interests', async () => {
      const user = createMockUser({
        collaborationInterests: [],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });
  });

  describe('Engagement and Availability Fields (Lines 57-58)', () => {
    it('counts availability when present', async () => {
      const user = createMockUser({
        availability: createMockAvailability(),
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('handles null availability', async () => {
      const user = createMockUser({
        availability: null,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });

    it('counts privacy settings when present', async () => {
      const user = createMockUser({
        privacySettings: createMockPrivacySettings(),
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('handles null privacy settings', async () => {
      const user = createMockUser({
        privacySettings: null,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });
  });

  describe('Profile Image and Email Verification (Lines 61-64)', () => {
    it('counts profile image when present', async () => {
      const user = createMockUser({
        profileImageUrl: 'https://example.com/image.jpg',
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('does not count profile image when null', async () => {
      const user = createMockUser({
        profileImageUrl: null,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });

    it('counts email verification when true', async () => {
      const user = createMockUser({
        emailVerified: true,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBeCloseTo(5, 0);
    });

    it('does not count email verification when false', async () => {
      const user = createMockUser({
        emailVerified: false,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(0);
    });
  });

  describe('Complete Profile Scenarios', () => {
    it('calculates 100% completion for fully complete profile', async () => {
      const user = createMockUser({
        // Basic fields (6)
        firstName: 'John',
        lastName: 'Doe',
        displayName: 'John Doe',
        bio: 'Software developer',
        mobile: '+1234567890',
        languagesSpoken: ['English'],
        // Professional fields (4)
        skills: [createMockUserSkill()],
        employmentHistory: [createMockEmployment({
          jobTitle: 'Software Engineer',
          company: 'Tech Corp',
          primaryIndustrySector: 'Technology',
          isCurrent: true,
        })],
        education: [createMockEducation()],
        certifications: [createMockCertification()],
        // Networking fields (3)
        socialLinks: createMockSocialLinks({
          linkedinUrl: 'https://linkedin.com/in/user',
        }),
        innovationAreas: [createMockInnovationArea()],
        collaborationInterests: [createMockCollaborationInterest()],
        // Engagement fields (2)
        availability: createMockAvailability(),
        privacySettings: createMockPrivacySettings(),
        // Other fields (2)
        profileImageUrl: 'https://example.com/image.jpg',
        emailVerified: true,
      });

      const result = await calculateEnhancedProfileCompletion(user);
      expect(result).toBe(100);
    });

    it('calculates partial completion correctly', async () => {
      const user = createMockUser({
        firstName: 'John',
        lastName: 'Doe',
        emailVerified: true,
        skills: [createMockUserSkill()],
        employmentHistory: [createMockEmployment()],
      });

      const result = await calculateEnhancedProfileCompletion(user);
      // 5 fields: firstName + lastName + emailVerified + skills + employment + (3 current employment fields from employment) = 7 fields out of 20 = 35%
      expect(result).toBeCloseTo(35, 0);
    });
  });
});

// =============================================================================
// TESTS FOR getProfileCompletionDetails
// =============================================================================

describe('getProfileCompletionDetails', () => {
  describe('Null User Handling (Lines 70-82)', () => {
    it('returns empty details for null user', () => {
      const result = getProfileCompletionDetails(null);
      
      expect(result).toEqual({
        totalFields: 20,
        completedFields: 0,
        sections: {
          basicInfo: { total: 6, completed: 0, fields: {} },
          currentEmployment: { total: 3, completed: 0, fields: {} },
          professional: { total: 4, completed: 0, fields: {} },
          networking: { total: 3, completed: 0, fields: {} },
          engagement: { total: 2, completed: 0, fields: {} },
          other: { total: 2, completed: 0, fields: {} }
        }
      });
    });
  });

  describe('Basic Info Section (Lines 93-99)', () => {
    it('correctly identifies completed basic info fields', () => {
      const user = createMockUser({
        firstName: 'John',
        lastName: 'Doe',
        displayName: 'John Doe',
        bio: 'Developer',
        mobile: '+1234567890',
        languagesSpoken: ['English', 'Spanish'],
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.basicInfo.completed).toBe(6);
      expect(result.sections.basicInfo.fields).toEqual({
        firstName: true,
        lastName: true,
        displayName: true,
        bio: true,
        mobile: true,
        languagesSpoken: true,
      });
    });

    it('correctly identifies partial basic info fields', () => {
      const user = createMockUser({
        firstName: 'John',
        languagesSpoken: [], // Empty array should be false
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.basicInfo.completed).toBe(1);
      expect(result.sections.basicInfo.fields).toEqual({
        firstName: true,
        lastName: false,
        displayName: false,
        bio: false,
        mobile: false,
        languagesSpoken: false,
      });
    });
  });

  describe('Current Employment Section (Lines 104-111)', () => {
    it('correctly identifies current employment fields', () => {
      const user = createMockUser({
        employmentHistory: [
          createMockEmployment({
            jobTitle: 'Software Engineer',
            company: 'Tech Corp',
            primaryIndustrySector: 'Technology',
            isCurrent: true,
          }),
        ],
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.currentEmployment.completed).toBe(3);
      expect(result.sections.currentEmployment.fields).toEqual({
        jobTitle: true,
        company: true,
        primaryIndustrySector: true,
      });
    });

    it('identifies current job by no endDate', () => {
      const user = createMockUser({
        employmentHistory: [
          createMockEmployment({
            jobTitle: 'Software Engineer',
            company: 'Tech Corp',
            primaryIndustrySector: null,
            isCurrent: false,
            endDate: null, // No end date makes it current
          }),
        ],
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.currentEmployment.completed).toBe(2);
      expect(result.sections.currentEmployment.fields).toEqual({
        jobTitle: true,
        company: true,
        primaryIndustrySector: false,
      });
    });

    it('handles no current employment', () => {
      const user = createMockUser({
        employmentHistory: [
          createMockEmployment({
            isCurrent: false,
            endDate: new Date('2023-12-31'), // Has end date, not current
          }),
        ],
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.currentEmployment.completed).toBe(0);
      expect(result.sections.currentEmployment.fields).toEqual({
        jobTitle: false,
        company: false,
        primaryIndustrySector: false,
      });
    });

    it('handles empty employment history', () => {
      const user = createMockUser({
        employmentHistory: [],
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.currentEmployment.completed).toBe(0);
      expect(result.sections.currentEmployment.fields).toEqual({
        jobTitle: false,
        company: false,
        primaryIndustrySector: false,
      });
    });
  });

  describe('Professional Section (Lines 117-121)', () => {
    it('correctly identifies all professional fields', () => {
      const user = createMockUser({
        skills: [createMockUserSkill()],
        employmentHistory: [createMockEmployment()],
        education: [createMockEducation()],
        certifications: [createMockCertification()],
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.professional.completed).toBe(4);
      expect(result.sections.professional.fields).toEqual({
        skills: true,
        employment: true,
        education: true,
        certifications: true,
      });
    });

    it('handles empty professional arrays', () => {
      const user = createMockUser({
        skills: [],
        employmentHistory: [],
        education: [],
        certifications: [],
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.professional.completed).toBe(0);
      expect(result.sections.professional.fields).toEqual({
        skills: false,
        employment: false,
        education: false,
        certifications: false,
      });
    });
  });

  describe('Networking Section (Lines 127-132)', () => {
    it('correctly identifies social links with linkedinUrl', () => {
      const user = createMockUser({
        socialLinks: createMockSocialLinks({
          linkedinUrl: 'https://linkedin.com/in/user',
        }),
        innovationAreas: [createMockInnovationArea()],
        collaborationInterests: [createMockCollaborationInterest()],
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.networking.completed).toBe(3);
      expect(result.sections.networking.fields).toEqual({
        socialLinks: true,
        innovationAreas: true,
        collaborationInterests: true,
      });
    });

    it('correctly identifies social links with multiple URLs', () => {
      const user = createMockUser({
        socialLinks: createMockSocialLinks({
          linkedinUrl: 'https://linkedin.com/in/user',
          githubUrl: 'https://github.com/user',
          twitterUrl: 'https://twitter.com/user',
          websiteUrl: 'https://user.com',
        }),
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.networking.fields).toHaveProperty('socialLinks', true);
    });

    it('handles social links with no URLs', () => {
      const user = createMockUser({
        socialLinks: createMockSocialLinks({
          linkedinUrl: null,
          githubUrl: null,
          twitterUrl: null,
          websiteUrl: null,
        }),
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.networking.fields).toHaveProperty('socialLinks', false);
    });

    it('handles null social links', () => {
      const user = createMockUser({
        socialLinks: null,
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.networking.fields).toHaveProperty('socialLinks', false);
    });
  });

  describe('Engagement Section (Lines 139-141)', () => {
    it('correctly identifies engagement fields', () => {
      const user = createMockUser({
        availability: createMockAvailability(),
        privacySettings: createMockPrivacySettings(),
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.engagement.completed).toBe(2);
      expect(result.sections.engagement.fields).toEqual({
        availability: true,
        privacySettings: true,
      });
    });

    it('handles null engagement fields', () => {
      const user = createMockUser({
        availability: null,
        privacySettings: null,
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.engagement.completed).toBe(0);
      expect(result.sections.engagement.fields).toEqual({
        availability: false,
        privacySettings: false,
      });
    });
  });

  describe('Other Section (Lines 147-149)', () => {
    it('correctly identifies other fields', () => {
      const user = createMockUser({
        profileImageUrl: 'https://example.com/image.jpg',
        emailVerified: true,
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.other.completed).toBe(2);
      expect(result.sections.other.fields).toEqual({
        profileImage: true,
        emailVerified: true,
      });
    });

    it('handles missing other fields', () => {
      const user = createMockUser({
        profileImageUrl: null,
        emailVerified: false,
      });

      const result = getProfileCompletionDetails(user);

      expect(result.sections.other.completed).toBe(0);
      expect(result.sections.other.fields).toEqual({
        profileImage: false,
        emailVerified: false,
      });
    });
  });

  describe('Field Counting Logic (Lines 155-159)', () => {
    it('correctly counts total completed fields across all sections', () => {
      const user = createMockUser({
        // Basic info: 2 fields
        firstName: 'John',
        lastName: 'Doe',
        // Professional: 1 field
        skills: [createMockUserSkill()],
        // Networking: 1 field
        innovationAreas: [createMockInnovationArea()],
        // Other: 1 field
        emailVerified: true,
      });

      const result = getProfileCompletionDetails(user);

      expect(result.completedFields).toBe(5); // 2 + 1 + 1 + 1
      expect(result.sections.basicInfo.completed).toBe(2);
      expect(result.sections.professional.completed).toBe(1);
      expect(result.sections.networking.completed).toBe(1);
      expect(result.sections.other.completed).toBe(1);
      expect(result.sections.currentEmployment.completed).toBe(0);
      expect(result.sections.engagement.completed).toBe(0);
    });

    it('handles complete profile', () => {
      const user = createMockUser({
        // All basic info
        firstName: 'John',
        lastName: 'Doe',
        displayName: 'John Doe',
        bio: 'Developer',
        mobile: '+1234567890',
        languagesSpoken: ['English'],
        // Current employment
        employmentHistory: [createMockEmployment({
          jobTitle: 'Engineer',
          company: 'Tech Corp',
          primaryIndustrySector: 'Technology',
          isCurrent: true,
        })],
        // Professional
        skills: [createMockUserSkill()],
        education: [createMockEducation()],
        certifications: [createMockCertification()],
        // Networking
        socialLinks: createMockSocialLinks({
          linkedinUrl: 'https://linkedin.com/in/user',
        }),
        innovationAreas: [createMockInnovationArea()],
        collaborationInterests: [createMockCollaborationInterest()],
        // Engagement
        availability: createMockAvailability(),
        privacySettings: createMockPrivacySettings(),
        // Other
        profileImageUrl: 'https://example.com/image.jpg',
        emailVerified: true,
      });

      const result = getProfileCompletionDetails(user);

      expect(result.completedFields).toBe(20); // All fields completed
      expect(result.totalFields).toBe(20);
    });
  });
});