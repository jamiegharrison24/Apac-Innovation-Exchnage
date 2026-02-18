import request from 'supertest';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { prisma, cleanDatabase, connectDatabase, disconnectDatabase } from './utils/database-cleanup';

const JWT_SECRET = process.env.JWT_SECRET || 'testsecret';

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

const createTestUser = async (email?: string) => {
  return await prisma.user.create({
    data: {
      email: email || `onboarding+${Date.now()}@example.com`,
      password: 'hashedpassword',
      emailVerified: true,
      firstName: null, // No default values - nullable fields
      lastName: null,
    },
  });
};

const createInnovationArea = async (name: string) => {
  return await prisma.innovationArea.create({
    data: { name, description: `${name} technology area` },
  });
};

const createCollaborationInterest = async (name: string) => {
  return await prisma.collaborationInterest.create({
    data: { name, description: `${name} collaboration type` },
  });
};

// Note: Knowledge Exchange removed from schema

// =============================================================================
// TEST SETUP & TEARDOWN
// =============================================================================

beforeAll(async () => {
  await connectDatabase();
});

afterAll(async () => {
  await disconnectDatabase();
});

beforeEach(async () => {
  await cleanDatabase();
});

// =============================================================================
// ONBOARDING TESTS
// =============================================================================

describe('Onboarding System', () => {
  let testUser: any;
  let authToken: string;
  let innovationArea: any;
  let collaborationInterest: any;
  // let knowledgeExchange: any; // Removed from schema

  beforeEach(async () => {
    testUser = await createTestUser();
    authToken = `Bearer ${jwt.sign({ userId: testUser.id, email: testUser.email }, JWT_SECRET)}`;
    
    // Create reference data
    innovationArea = await createInnovationArea(`AI-${Date.now()}`);
    collaborationInterest = await createCollaborationInterest(`Mentorship-${Date.now()}`);
    // knowledgeExchange = await createKnowledgeExchange(`JavaScript-${Date.now()}`); // Removed from schema
  });

  describe('POST /api/onboarding/complete', () => {
    it('successfully completes onboarding with minimal data', async () => {
      const onboardingData = {
        personalInfo: {
          firstName: 'John',
          lastName: 'Doe',
          displayName: 'John Doe',
          bio: 'Software developer passionate about technology'
        },
        markCompleted: true
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(onboardingData);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Onboarding completed successfully');
      expect(res.body.data.personalInfo.firstName).toBe('John');
      expect(res.body.data.personalInfo.lastName).toBe('Doe');
      expect(res.body.data.profileCompletionPercentage).toBeGreaterThan(0);
    });

    it('successfully completes comprehensive onboarding', async () => {
      const onboardingData = {
        personalInfo: {
          firstName: 'Jane',
          lastName: 'Smith',
          displayName: 'Jane Smith',
          mobile: '+1234567890',
          jobTitle: 'Senior Developer',
          organisation: 'Tech Corp',
          primaryIndustrySector: 'Technology',
          bio: 'Experienced full-stack developer with expertise in modern web technologies'
        },
        employment: [{
          company: 'Previous Corp',
          jobTitle: 'Developer',
          startDate: '2020-01-01',
          endDate: '2023-12-31',
          description: 'Full-stack web development'
        }],
        education: [{
          degree: 'Bachelor of Computer Science',
          institution: 'University of Technology',
          startDate: '2016-09-01',
          endDate: '2020-06-01',
          description: 'Computer Science with focus on software engineering'
        }],
        certifications: [{
          name: 'AWS Solutions Architect',
          issuer: 'Amazon Web Services',
          issueDate: '2023-01-15',
          expiryDate: '2026-01-15',
          credentialId: 'AWS-SA-123456'
        }],
        skills: [
          { skillName: 'JavaScript', type: 'known' },
          { skillName: 'React', type: 'known' },
          { skillName: 'Machine Learning', type: 'needed' }
        ],
        socialLinks: {
          linkedinUrl: 'https://linkedin.com/in/janesmith',
          githubUrl: 'https://github.com/janesmith',
          websiteUrl: 'https://janesmith.dev'
        },
        innovationAreaIds: [innovationArea.id],
        collaborationInterestIds: [collaborationInterest.id],
        availability: {
          status: 'Available',
          availableForTypes: ['Mentoring', 'Collaboration'],
          timeCommitment: '5-10 hours per week',
          location: 'Remote',
          responseTime: 'Within 24 hours'
        },
        privacySettings: {
          profileVisibility: 'public',
          showInSearch: true,
          messagingOptions: 'connections',
          newsletter: true
        }
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(onboardingData);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.personalInfo.firstName).toBe('Jane');
      expect(res.body.data.employment.length).toBe(1);
      expect(res.body.data.education.length).toBe(1);
      expect(res.body.data.certifications.length).toBe(1);
      expect(res.body.data.skills.length).toBe(3);
      expect(res.body.data.socialLinks.linkedinUrl).toBe('https://linkedin.com/in/janesmith');
      expect(res.body.data.innovationAreas.length).toBe(1);
      expect(res.body.data.collaborationInterests.length).toBe(1);
      expect(res.body.data.availability.status).toBe('Available');
      // knowledgeExchange removed from response
      expect(res.body.data.privacySettings.profileVisibility).toBe('public');
      expect(res.body.data.profileCompletionPercentage).toBeGreaterThanOrEqual(70);
    });

    it('handles multiple employment entries', async () => {
      const onboardingData = {
        employment: [
          {
            company: 'Company A',
            jobTitle: 'Junior Developer',
            startDate: '2019-01-01',
            endDate: '2021-12-31'
          },
          {
            company: 'Company B',
            jobTitle: 'Senior Developer',
            startDate: '2022-01-01',
            description: 'Team lead responsibilities'
          }
        ]
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(onboardingData);

      expect(res.status).toBe(201);
      expect(res.body.data.employment.length).toBe(2);
      expect(res.body.data.employment[0].company).toBe('Company A');
      expect(res.body.data.employment[1].company).toBe('Company B');
    });

    it('handles duplicate skills gracefully', async () => {
      // First create a skill manually
      await prisma.skill.create({ data: { name: 'ExistingSkill' } });

      const onboardingData = {
        skills: [
          { skillName: 'ExistingSkill', type: 'known' },
          { skillName: 'NewSkill', type: 'needed' }
        ]
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(onboardingData);

      expect(res.status).toBe(201);
      expect(res.body.data.skills.length).toBe(2);
    });

    it('returns 401 for unauthenticated request', async () => {
      const onboardingData = {
        personalInfo: { firstName: 'John', lastName: 'Doe' }
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .send(onboardingData);

      expect(res.status).toBe(401);
      expect(res.text).toBe('Unauthorized'); // sendStatus sends text, not JSON
    });

    it('validates required fields in nested objects', async () => {
      const invalidData = {
        employment: [{
          company: '', // Invalid - empty required field
          jobTitle: 'Developer',
          startDate: '2020-01-01'
        }]
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(invalidData);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('validates URL formats in social links', async () => {
      const invalidData = {
        socialLinks: {
          linkedinUrl: 'not-a-valid-url',
          githubUrl: 'https://github.com/validuser'
        }
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(invalidData);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('validates enum values for availability and privacy', async () => {
      const invalidData = {
        availability: {
          status: 'InvalidStatus',
          location: 'InvalidLocation'
        },
        privacySettings: {
          profileVisibility: 'invalid_visibility',
          messagingOptions: 'invalid_messaging'
        }
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(invalidData);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('validates UUID format for reference IDs', async () => {
      const invalidData = {
        innovationAreaIds: ['not-a-uuid', 'also-invalid'],
        collaborationInterestIds: ['invalid-id']
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(invalidData);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('handles array size limits', async () => {
      const tooManyItems = Array(51).fill({ skillName: 'TestSkill', type: 'known' });
      const invalidData = {
        skills: tooManyItems
      };

      const res = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send(invalidData);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/onboarding/progress', () => {
    it('returns progress for user with minimal profile', async () => {
      const res = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.overallCompletion).toBeDefined();
      expect(res.body.data.sections).toBeDefined();
      expect(res.body.data.sections.basicInfo).toBeDefined();
      expect(res.body.data.sections.professionalInfo).toBeDefined();
      expect(res.body.data.sections.experience).toBeDefined();
      expect(res.body.data.sections.skills).toBeDefined();
      expect(res.body.data.sections.networking).toBeDefined();
      expect(res.body.data.sections.engagement).toBeDefined();
      expect(res.body.data.sections.privacy).toBeDefined();
      expect(res.body.data.sections.verification).toBeDefined();
      expect(res.body.data.recommendations).toBeDefined();
      expect(Array.isArray(res.body.data.recommendations)).toBe(true);
    });

    it('returns progress for user with comprehensive profile', async () => {
      // First complete comprehensive onboarding
      await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Complete',
            lastName: 'User',
            displayName: 'Complete User',
            bio: 'A complete profile',
            jobTitle: 'Developer',
            organisation: 'Tech Corp',
            primaryIndustrySector: 'Technology',
            mobile: '+1234567890'
          },
          employment: [{ company: 'Corp', jobTitle: 'Dev', startDate: '2020-01-01' }],
          education: [{ degree: 'BS', institution: 'Uni', startDate: '2016-01-01' }],
          skills: [{ skillName: 'JavaScript', type: 'known' }],
          socialLinks: { linkedinUrl: 'https://linkedin.com/in/user' },
          innovationAreaIds: [innovationArea.id],
          collaborationInterestIds: [collaborationInterest.id],
          availability: { status: 'Available' },
          privacySettings: { profileVisibility: 'public' }
        });

      const res = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      expect(res.status).toBe(200);
      expect(res.body.data.overallCompletion).toBeGreaterThan(70);
      expect(res.body.data.sections.basicInfo.completed).toBe(true); // All fields provided
      expect(res.body.data.sections.professionalInfo.completed).toBe(true);
      expect(res.body.data.sections.experience.completed).toBe(true);
      expect(res.body.data.sections.skills.completed).toBe(true);
      expect(res.body.data.sections.networking.completed).toBe(true);
      expect(res.body.data.sections.engagement.completed).toBe(true);
      expect(res.body.data.sections.privacy.completed).toBe(true);
      expect(res.body.data.recommendations.length).toBeLessThanOrEqual(5);
    });

    it('provides personalized recommendations', async () => {
      // User with only basic info
      await prisma.user.update({
        where: { id: testUser.id },
        data: {
          firstName: 'John',
          lastName: 'Doe',
          bio: null // Missing bio
        }
      });

      const res = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      expect(res.status).toBe(200);
      const recommendations = res.body.data.recommendations;
      expect(recommendations).toBeDefined();
      
      // Should recommend adding bio
      const bioRecommendation = recommendations.find((r: any) => 
        r.message.toLowerCase().includes('bio')
      );
      expect(bioRecommendation).toBeDefined();
    });

    it('returns 401 for unauthenticated request', async () => {
      const res = await request(app)
        .get('/api/onboarding/progress');

      expect(res.status).toBe(401);
      expect(res.text).toBe('Unauthorized'); // sendStatus sends text, not JSON
    });

    it('handles service errors gracefully', async () => {
      // Mock service to throw error
      const originalFunction = require('../src/modules/onboarding/onboarding.service').getOnboardingProgress;
      jest.spyOn(require('../src/modules/onboarding/onboarding.service'), 'getOnboardingProgress')
        .mockImplementationOnce(() => {
          throw new Error('Database error');
        });

      const res = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);

      // Restore
      require('../src/modules/onboarding/onboarding.service').getOnboardingProgress = originalFunction;
    });
  });

  describe('Profile Completion Integration', () => {
    it('updates profile completion when personal info is updated via profile endpoint', async () => {
      // Complete onboarding first
      await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Initial',
            lastName: 'User'
          }
        });

      // Check initial progress
      let progressRes = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);
      const initialCompletion = progressRes.body.data.overallCompletion;

      // Update profile via existing profile endpoint
      await request(app)
        .put('/api/profile/personal-info')
        .set('Authorization', authToken)
        .send({
          bio: 'New comprehensive bio that adds value to the profile',
          jobTitle: 'Senior Developer',
          organisation: 'Major Tech Corp'
        });

      // Check updated progress
      progressRes = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);
      const updatedCompletion = progressRes.body.data.overallCompletion;

      expect(updatedCompletion).toBeGreaterThan(initialCompletion);
    });

    it('calculates completion based on all profile aspects', async () => {
      // Complete comprehensive onboarding
      await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Complete',
            lastName: 'User',
            displayName: 'Complete User',
            bio: 'Complete bio',
            jobTitle: 'Complete Job',
            organisation: 'Complete Org',
            primaryIndustrySector: 'Technology',
            mobile: '+1234567890'
          },
          employment: [{ company: 'Corp', jobTitle: 'Dev', startDate: '2020-01-01' }],
          education: [{ degree: 'BS', institution: 'Uni', startDate: '2016-01-01' }],
          certifications: [{ name: 'Cert', issuer: 'Issuer', issueDate: '2023-01-01' }],
          skills: [{ skillName: 'JavaScript', type: 'known' }],
          socialLinks: { linkedinUrl: 'https://linkedin.com/in/user' },
          innovationAreaIds: [innovationArea.id],
          collaborationInterestIds: [collaborationInterest.id],
          availability: { status: 'Available' },
          privacySettings: { profileVisibility: 'public' }
        });

      const progressRes = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      // Should be very high completion with all sections filled
      expect(progressRes.body.data.overallCompletion).toBeGreaterThanOrEqual(80);
    });

    it('handles edge cases with empty arrays', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Edge',
            lastName: 'Case'
          },
          employment: [],
          skills: [],
          education: [],
          certifications: [],
          innovationAreaIds: [],
          collaborationInterestIds: []
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.profileCompletionPercentage).toBeGreaterThan(0);
    });

    it('validates date formats in employment history', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Date',
            lastName: 'Validator'
          },
          employment: [
            {
              company: 'Past Company',
              jobTitle: 'Engineer',
              startDate: '2020-13-45', // Invalid date
              endDate: '2023-99-99', // Invalid date
              isCurrent: false
            }
          ]
        });

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
    });

    it('handles very long text inputs within limits', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;
      
      const longText = 'A'.repeat(500); // Within typical limits

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Long',
            lastName: 'Text',
            bio: longText,
            displayName: longText.substring(0, 100)
          },
          employment: [
            {
              company: longText.substring(0, 100),
              jobTitle: longText.substring(0, 100),
              description: longText,
              startDate: '2020-01-01',
              isCurrent: true
            }
          ]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('validates skill type enum values', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Skill',
            lastName: 'Validator'
          },
          skills: [
            {
              skillName: 'JavaScript',
              type: 'INVALID_TYPE' // Should be 'known' or 'needed'
            }
          ]
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('accepts valid skill types (known and needed)', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Valid',
            lastName: 'Skills'
          },
          skills: [
            {
              skillName: 'JavaScript',
              type: 'known'
            },
            {
              skillName: 'Python',
              type: 'needed'
            }
          ]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('validates certification dates are not in future', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;
      
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 2);

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Future',
            lastName: 'Cert'
          },
          certifications: [
            {
              name: 'Future Certification',
              issuer: 'Future Org',
              dateIssued: futureDate.toISOString()
            }
          ]
        });

      // Should either accept or validate based on business rules
      expect([200, 400]).toContain(response.status);
    });
  });

  describe('GET /api/onboarding/progress - Extended Tests', () => {
    it('calculates correct percentages for each section', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      // Complete only personal info
      await prisma.user.update({
        where: { id: testUser.id },
        data: {
          firstName: 'Section',
          lastName: 'Test',
          bio: 'Testing sections',
          displayName: 'Section Test'
        }
      });

      const response = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      expect(response.status).toBe(200);
      expect(response.body.data.sections.basicInfo).toBeDefined();
      expect(response.body.data.sections.professionalInfo).toBeDefined();
      expect(response.body.data.sections.experience).toBeDefined();
      expect(response.body.data.sections.skills).toBeDefined();
    });

    it('provides different recommendations based on completion level', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      // First check with minimal profile
      let response = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      const initialRecommendations = response.body.data.recommendations.length;

      // Add some profile data
      await prisma.user.update({
        where: { id: testUser.id },
        data: {
          firstName: 'Progress',
          lastName: 'Test',
          bio: 'Bio text'
        }
      });

      // Check again
      response = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      expect(response.body.data.recommendations.length).toBeLessThanOrEqual(initialRecommendations);
    });

    it('handles user with no profile data gracefully', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      const response = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.overallCompletion).toBe(0);
      expect(response.body.data.recommendations).toBeDefined();
      expect(Array.isArray(response.body.data.recommendations)).toBe(true);
    });
  });

  describe('Onboarding Controller Error Handling - Missing userId in req.user', () => {
    it('handles missing userId in req.user for POST /api/onboarding/complete (lines 9-13)', async () => {
      // Create a token without userId field to trigger the controller-level auth check
      const malformedToken = `Bearer ${jwt.sign({ email: 'test@example.com' }, JWT_SECRET)}`;

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', malformedToken)
        .send({
          personalInfo: {
            firstName: 'Test',
            lastName: 'User'
          }
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Unauthorized');
    });

    it('handles missing userId in req.user for GET /api/onboarding/progress (lines 38-42)', async () => {
      // Create a token without userId field to trigger the controller-level auth check
      const malformedToken = `Bearer ${jwt.sign({ email: 'test@example.com' }, JWT_SECRET)}`;

      const response = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', malformedToken);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Unauthorized');
    });

    it('handles undefined req.user for POST /api/onboarding/complete', async () => {
      // Create a token that results in undefined user object
      const emptyToken = `Bearer ${jwt.sign({}, JWT_SECRET)}`;

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', emptyToken)
        .send({
          personalInfo: {
            firstName: 'Test',
            lastName: 'User'
          }
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Unauthorized');
    });

    it('handles undefined req.user for GET /api/onboarding/progress', async () => {
      // Create a token that results in undefined user object
      const emptyToken = `Bearer ${jwt.sign({}, JWT_SECRET)}`;

      const response = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', emptyToken);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Unauthorized');
    });
  });

  describe('Onboarding Service Error Handling', () => {
    it('handles database connection errors gracefully', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      // Test with invalid data that would cause validation/database error
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: '', // Empty required field should cause error
            lastName: 'Test'
          }
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('handles mixed skill types in single request', async () => {
      const testUser = await createTestUser();
      const authToken = `Bearer ${jwt.sign({ userId: testUser.id }, JWT_SECRET)}`;

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Mixed',
            lastName: 'Skills'
          },
          skills: [
            { skillName: 'React', type: 'known' },
            { skillName: 'Vue', type: 'known' },
            { skillName: 'Machine Learning', type: 'needed' },
            { skillName: 'Kubernetes', type: 'needed' }
          ]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      
      // Verify skills were created
      const userSkills = await prisma.userSkill.findMany({
        where: { userId: testUser.id },
        include: { skill: true }
      });
      
      expect(userSkills).toHaveLength(4);
      const knownSkills = userSkills.filter(s => s.type === 'known');
      const neededSkills = userSkills.filter(s => s.type === 'needed');
      expect(knownSkills).toHaveLength(2);
      expect(neededSkills).toHaveLength(2);
    });
  });

  // Branch Coverage Tests for onboarding.service.ts
  describe('Branch Coverage Tests', () => {
    describe('Industry Focus and Geographic Preferences Branches (Lines 125-129)', () => {
      it('handles only industryFocus provided', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Industry',
              lastName: 'Test'
            },
            industryFocus: ['Technology', 'Healthcare'] // Only industryFocus, no geographicPreferences
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        
        // Verify user was updated with industry focus
        const updatedUser = await prisma.user.findUnique({
          where: { id: testUser.id }
        });
        expect(updatedUser?.industryFocus).toEqual(['Technology', 'Healthcare']);
        expect(updatedUser?.geographicPreferences).toEqual([]);
      });

      it('handles only geographicPreferences provided', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Geographic',
              lastName: 'Test'
            },
            geographicPreferences: ['Australia', 'Singapore'] // Only geographicPreferences, no industryFocus
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        
        // Verify user was updated with geographic preferences
        const updatedUser = await prisma.user.findUnique({
          where: { id: testUser.id }
        });
        expect(updatedUser?.geographicPreferences).toEqual(['Australia', 'Singapore']);
        expect(updatedUser?.industryFocus).toEqual([]);
      });

      it('handles both industryFocus and geographicPreferences provided', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Both',
              lastName: 'Test'
            },
            industryFocus: ['Technology'],
            geographicPreferences: ['Australia']
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        
        // Verify both were updated
        const updatedUser = await prisma.user.findUnique({
          where: { id: testUser.id }
        });
        expect(updatedUser?.industryFocus).toEqual(['Technology']);
        expect(updatedUser?.geographicPreferences).toEqual(['Australia']);
      });

      it('handles neither industryFocus nor geographicPreferences provided', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Neither',
              lastName: 'Test'
            }
            // No industryFocus or geographicPreferences
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        
        // Verify neither were updated
        const updatedUser = await prisma.user.findUnique({
          where: { id: testUser.id }
        });
        expect(updatedUser?.industryFocus).toEqual([]);
        expect(updatedUser?.geographicPreferences).toEqual([]);
      });
    });

    describe('Collaboration Interests Branches (Line 287)', () => {
      it('handles new format collaboration interests with goal descriptors', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'New',
              lastName: 'Format'
            },
            collaborationInterests: [
              {
                collaborationInterestId: collaborationInterest.id,
                goalDescriptor: 'I want to mentor junior developers'
              }
            ]
            // No collaborationInterestIds - tests line 287 branch
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.collaborationInterests).toHaveLength(1);
        expect(response.body.data.collaborationInterests[0].goalDescriptor).toBe('I want to mentor junior developers');
      });

      it('handles legacy format collaboration interest IDs', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Legacy',
              lastName: 'Format'
            },
            collaborationInterestIds: [collaborationInterest.id]
            // No collaborationInterests - tests line 288-293 branch
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.collaborationInterests).toHaveLength(1);
        expect(response.body.data.collaborationInterests[0].goalDescriptor).toBeNull();
      });

      it('handles neither collaboration format provided', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'No',
              lastName: 'Collaboration'
            }
            // No collaborationInterests or collaborationInterestIds
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.collaborationInterests).toHaveLength(0);
      });
    });

    describe('Availability Next Available Date Branch (Line 332)', () => {
      it('handles nextAvailable as string date', async () => {
        const futureDate = '2024-12-25T10:00:00Z';
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'String',
              lastName: 'Date'
            },
            availability: {
              status: 'Available',
              nextAvailable: futureDate // String date - tests first part of ternary
            }
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.availability.nextAvailable).toBeDefined();
      });

      it('handles nextAvailable as Date object', async () => {
        const futureDate = new Date('2024-12-25T10:00:00Z');
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Date',
              lastName: 'Object'
            },
            availability: {
              status: 'Available',
              nextAvailable: futureDate // Date object - tests second part of ternary
            }
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.availability.nextAvailable).toBeDefined();
      });

      it('handles nextAvailable with empty string (falsy)', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Empty',
              lastName: 'Date'
            },
            availability: {
              status: 'Available',
              nextAvailable: '' // Empty string - tests false branch of ternary
            }
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.availability.nextAvailable).toBeNull();
      });

      it('handles nextAvailable as undefined', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Undefined',
              lastName: 'Date'
            },
            availability: {
              status: 'Available'
              // nextAvailable not provided - tests undefined case
            }
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.availability.nextAvailable).toBeNull();
      });
    });

    describe('User Not Found Error Branch (Line 422)', () => {
      it('throws error when user not found in getOnboardingProgress', async () => {
        const nonExistentUserId = '00000000-0000-0000-0000-000000000000';
        const invalidToken = `Bearer ${jwt.sign({ userId: nonExistentUserId, email: 'nonexistent@example.com' }, JWT_SECRET)}`;

        const response = await request(app)
          .get('/api/onboarding/progress')
          .set('Authorization', invalidToken);

        expect(response.status).toBe(500);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('User not found');
      });
    });

    describe('Mark Completed Flag Branch', () => {
      it('handles markCompleted true flag', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Mark',
              lastName: 'Completed'
            },
            markCompleted: true
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        
        // Verify onboarding was marked as completed
        const updatedUser = await prisma.user.findUnique({
          where: { id: testUser.id }
        });
        expect(updatedUser?.onboardingCompleted).toBe(true);
      });

      it('handles markCompleted false flag', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Not',
              lastName: 'Completed'
            },
            markCompleted: false
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        
        // Verify onboarding was not marked as completed
        const updatedUser = await prisma.user.findUnique({
          where: { id: testUser.id }
        });
        expect(updatedUser?.onboardingCompleted).toBeFalsy();
      });
    });

    describe('Empty Object Update Branch', () => {
      it('handles case where no user update is needed', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            // Only providing data that doesn't trigger user table updates
            skills: [
              { skillName: 'TestSkill', type: 'known' }
            ]
            // No personalInfo, industryFocus, or geographicPreferences
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.skills).toHaveLength(1);
      });
    });

    // Branch Coverage Tests for onboarding.validator.ts
    describe('Onboarding Validator Branch Coverage (Lines 87, 93, 152)', () => {
      it('validates invalid industry sectors in industryFocus (line 87)', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Invalid',
              lastName: 'Industry'
            },
            industryFocus: ['InvalidIndustry', 'AnotherInvalidOne'] // Invalid industry values
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Validation failed');
        expect(response.body.errors[0].message).toBe('Invalid industry sector');
      });

      it('validates valid industry sectors in industryFocus (line 87)', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Valid',
              lastName: 'Industry'
            },
            industryFocus: ['Technology', 'Healthcare'] // Valid industry values
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
      });

      it('validates invalid regions in geographicPreferences (line 93)', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Invalid',
              lastName: 'Region'
            },
            geographicPreferences: ['InvalidRegion', 'AnotherInvalidRegion'] // Invalid region values
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Validation failed');
        expect(response.body.errors[0].message).toBe('Invalid region');
      });

      it('validates valid regions in geographicPreferences (line 93)', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Valid',
              lastName: 'Region'
            },
            geographicPreferences: ['Australia', 'Singapore'] // Valid region values
          });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
      });

      it('handles validation errors in validateBody middleware (line 152)', async () => {
        // Test malformed JSON to trigger internal server error branch
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .set('Content-Type', 'application/json')
          .send('{"personalInfo": malformed json'); // Malformed JSON

        // Should return 400 for validation errors
        expect([400, 500]).toContain(response.status);
      });

      it('handles ZodError in validateBody middleware (line 145)', async () => {
        const response = await request(app)
          .post('/api/onboarding/complete')
          .set('Authorization', authToken)
          .send({
            personalInfo: {
              firstName: 'Too long name that exceeds the maximum allowed length for a first name field which should be 50 characters max', // Exceeds max length
              lastName: 'Test'
            }
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Validation failed');
        expect(response.body.errors).toBeDefined();
      });

      it('handles non-ZodError in validateBody middleware (line 152)', async () => {
        // Import and test the validateBody function directly to ensure we hit the non-ZodError branch
        const { validateBody } = require('../src/modules/onboarding/onboarding.validator');
        
        // Create a mock schema that throws a non-ZodError
        const mockSchema = {
          parse: () => {
            throw new Error('Non-ZodError: Custom validation error');
          }
        };

        const mockReq = { body: { test: 'data' } };
        const mockRes = {
          status: jest.fn().mockReturnThis(),
          json: jest.fn()
        };
        const mockNext = jest.fn();

        const middleware = validateBody(mockSchema);
        middleware(mockReq, mockRes, mockNext);

        // Verify that the 500 status response was called (line 152 branch)
        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: false,
          message: 'Internal server error'
        });
        expect(mockNext).not.toHaveBeenCalled();
      });
    });
  });

  // Test Non-Error exceptions in onboarding controller
  describe('Non-Error Exception Coverage', () => {
    it('handles non-Error exception in completeUserOnboarding (line 26-36)', async () => {
      // Mock the service to throw a non-Error exception
      const originalFunction = require('../src/modules/onboarding/onboarding.service').completeOnboarding;
      jest.spyOn(require('../src/modules/onboarding/onboarding.service'), 'completeOnboarding')
        .mockImplementationOnce(() => {
          throw 'String error instead of Error object'; // Non-Error exception
        });

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Test',
            lastName: 'User'
          }
        });

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Failed to complete onboarding');

      // Restore original function
      require('../src/modules/onboarding/onboarding.service').completeOnboarding = originalFunction;
    });

    it('handles non-Error exception in getUserOnboardingProgress (line 52)', async () => {
      // Mock the service to throw a non-Error exception
      const originalFunction = require('../src/modules/onboarding/onboarding.service').getOnboardingProgress;
      jest.spyOn(require('../src/modules/onboarding/onboarding.service'), 'getOnboardingProgress')
        .mockImplementationOnce(() => {
          throw { customError: 'Custom error object' }; // Non-Error exception
        });

      const response = await request(app)
        .get('/api/onboarding/progress')
        .set('Authorization', authToken);

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Failed to get onboarding progress');

      // Restore original function
      require('../src/modules/onboarding/onboarding.service').getOnboardingProgress = originalFunction;
    });
  });

  // Additional Branch Coverage Tests for Database and Transaction Errors
  describe('Database Error Handling Branch Coverage', () => {
    it('handles database constraint violation in employment creation', async () => {
      // Create a user with existing current employment
      const existingUser = await createTestUser();
      await prisma.employment.create({
        data: {
          userId: existingUser.id,
          company: 'Existing Corp',
          jobTitle: 'Existing Role',
          startDate: new Date(),
          isCurrent: true
        }
      });

      const authToken = `Bearer ${jwt.sign({ userId: existingUser.id, email: existingUser.email }, JWT_SECRET)}`;

      // Try to add employment with very long company name that might cause DB constraint error
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'DB',
            lastName: 'Error'
          },
          employment: [{
            company: 'Valid Company Name',
            jobTitle: 'Valid Job Title',
            startDate: '2020-01-01',
            isCurrent: true, // This should trigger the update of existing current job
          }]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      
      // Verify that the old current job was updated to not be current
      const employments = await prisma.employment.findMany({
        where: { userId: existingUser.id }
      });
      
      const currentJobs = employments.filter(job => job.isCurrent);
      expect(currentJobs).toHaveLength(1); // Only one current job should exist
    });

    it('handles collaboration interest database constraint', async () => {
      // Test invalid collaboration interest ID that doesn't exist in DB
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Invalid',
            lastName: 'Collaboration'
          },
          collaborationInterestIds: ['00000000-1234-5678-9000-000000000000'] // Non-existent ID
        });

      // This should fail with a foreign key constraint error
      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
    });

    it('handles innovation area database constraint', async () => {
      // Test invalid innovation area ID that doesn't exist in DB
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Invalid',
            lastName: 'Innovation'
          },
          innovationAreaIds: ['00000000-1234-5678-9000-000000000000'] // Non-existent ID
        });

      // This should fail with a foreign key constraint error
      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
    });

    it('handles skill creation with very long name', async () => {
      const longSkillName = 'A'.repeat(101); // Exceeds likely DB constraint
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Long',
            lastName: 'Skill'
          },
          skills: [{
            skillName: longSkillName,
            type: 'known'
          }]
        });

      // Should handle the constraint gracefully
      expect([400, 500]).toContain(response.status);
      expect(response.body.success).toBe(false);
    });

    it('handles empty collaboration data array (line 296 branch)', async () => {
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Empty',
            lastName: 'Collaboration'
          },
          collaborationInterests: [] // Empty array tests the length > 0 branch
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.collaborationInterests).toHaveLength(0);
    });

    it('handles availability with all undefined values', async () => {
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Undefined',
            lastName: 'Availability'
          },
          availability: {
            // All values are undefined, testing the conditional branches
          }
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.availability).not.toBeNull();
    });

    it('handles availability with all values defined', async () => {
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Full',
            lastName: 'Availability'
          },
          availability: {
            status: 'Available',
            availableForTypes: ['Mentoring'],
            timeCommitment: '10 hours per week',
            preferredMeetingTimes: ['Morning'],
            location: 'Remote',
            responseTime: '24 hours',
            nextAvailable: '2024-12-25T10:00:00Z'
          }
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.availability.status).toBe('Available');
      expect(response.body.data.availability.availableForTypes).toContain('Mentoring');
    });

    it('handles multiple current employment entries priority', async () => {
      // Test what happens when multiple employment entries claim to be current
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Multiple',
            lastName: 'Current'
          },
          employment: [
            {
              company: 'Company A',
              jobTitle: 'Role A',
              startDate: '2020-01-01',
              isCurrent: true
            },
            {
              company: 'Company B',
              jobTitle: 'Role B',
              startDate: '2022-01-01',
              isCurrent: true // Both claim to be current
            }
          ]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      
      // Verify only the last one marked as current remains current
      const employments = await prisma.employment.findMany({
        where: { userId: testUser.id }
      });
      const currentJobs = employments.filter(job => job.isCurrent);
      expect(currentJobs).toHaveLength(1); // Only one should be current
    });

    it('handles employment with no endDate (implicit current)', async () => {
      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'No',
            lastName: 'EndDate'
          },
          employment: [{
            company: 'Current Corp',
            jobTitle: 'Current Role',
            startDate: '2022-01-01'
            // No endDate implies current job
          }]
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.employment[0].isCurrent).toBe(true);
    });

    it('tests profile completion calculation error handling', async () => {
      // Mock the calculateEnhancedProfileCompletion to throw an error
      const originalFunction = require('../src/utils/profileCompletion').calculateEnhancedProfileCompletion;
      jest.spyOn(require('../src/utils/profileCompletion'), 'calculateEnhancedProfileCompletion')
        .mockImplementationOnce(() => {
          throw new Error('Profile completion calculation failed');
        });

      const response = await request(app)
        .post('/api/onboarding/complete')
        .set('Authorization', authToken)
        .send({
          personalInfo: {
            firstName: 'Calc',
            lastName: 'Error'
          }
        });

      // Should handle the error gracefully
      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);

      // Restore the original function
      require('../src/utils/profileCompletion').calculateEnhancedProfileCompletion = originalFunction;
    });
  });
});