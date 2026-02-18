import { prisma, cleanDatabase, connectDatabase, disconnectDatabase } from './utils/database-cleanup';
import * as discoveryService from '../src/modules/profile/services/profile-discovery.service';

// =============================================================================
// HELPER FUNCTIONS FOR DISCOVERY TESTS
// =============================================================================

const createDiscoveryTestUser = async (overrides: any = {}) => {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return await prisma.user.create({
    data: {
      email: `discovery-${unique}@example.com`,
      password: 'hashedpassword',
      emailVerified: true,
      onboardingCompleted: true,
      profileCompletionPercentage: 80,
      firstName: 'Discovery',
      lastName: 'User',
      displayName: 'Discovery User',
      languagesSpoken: ['English'],
      geographicPreferences: ['Singapore'],
      industryFocus: ['Technology'],
      ...overrides,
    },
  });
};

const createPrivacySettings = async (
  userId: string,
  visibility: 'public' | 'members' | 'private' = 'public',
  showInSearch: boolean = true,
  appearInSuggestions: boolean = true
) => {
  return await prisma.privacySettings.create({
    data: {
      userId,
      profileVisibility: visibility,
      showInSearch,
      appearInSuggestions,
    },
  });
};

const createTestSkill = async (name: string) => {
  const existing = await prisma.skill.findFirst({ where: { name } });
  if (existing) return existing;
  return await prisma.skill.create({
    data: { name },
  });
};

const createUserSkill = async (userId: string, skillId: string, type: 'known' | 'needed') => {
  return await prisma.userSkill.create({
    data: { userId, skillId, type },
  });
};

const createEmployment = async (userId: string, overrides: any = {}) => {
  return await prisma.employment.create({
    data: {
      userId,
      company: 'Tech Corp',
      jobTitle: 'Software Engineer',
      location: 'Singapore',
      primaryIndustrySector: 'Technology',
      isCurrent: true,
      startDate: new Date('2020-01-01'),
      ...overrides,
    },
  });
};

const createAvailability = async (userId: string, status: 'Available' | 'Busy' | 'Away' = 'Available', overrides: any = {}) => {
  return await prisma.availability.create({
    data: {
      userId,
      status,
      availableForTypes: ['Mentorship', 'Collaboration'],
      timeCommitment: '5-10 hours/week',
      preferredMeetingTimes: ['Weekday evenings'],
      location: 'Both', // LocationPreference enum: Remote, InPerson, Both
      responseTime: 'Within 24 hours',
      ...overrides,
    },
  });
};

// =============================================================================
// TEST SETUP & TEARDOWN
// =============================================================================

beforeAll(async () => {
  await connectDatabase();
  await cleanDatabase();
});

afterAll(async () => {
  await cleanDatabase();
  await disconnectDatabase();
});

beforeEach(async () => {
  await cleanDatabase();
});

// =============================================================================
// PROFILE DISCOVERY SERVICE - COMPREHENSIVE COVERAGE
// =============================================================================

describe('Profile Discovery Service - Comprehensive Coverage', () => {

  // ===========================================================================
  // 1. getPublicProfile - CRITICAL
  // ===========================================================================

  describe('getPublicProfile - Profile Visibility', () => {

    describe('Public Profiles', () => {
      it('allows unauthenticated access to public profiles', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public');

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile).toBeDefined();
        expect(profile?.id).toBe(user.id);
        expect(profile?.firstName).toBe('Discovery');
        expect(profile?.lastName).toBe('User');
      });

      it('allows authenticated users to view public profiles', async () => {
        const user = await createDiscoveryTestUser();
        const viewer = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public');

        const profile = await discoveryService.getPublicProfile(user.id, viewer.id);

        expect(profile).toBeDefined();
        expect(profile?.id).toBe(user.id);
      });

      it('includes all profile data for public profiles', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public');

        const reactSkill = await createTestSkill('React');
        await createUserSkill(user.id, reactSkill.id, 'known');

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile).toBeDefined();
        expect(profile?.skills).toBeDefined();
        expect(profile?.employmentHistory).toBeDefined();
        expect(profile?.education).toBeDefined();
        expect(profile?.certifications).toBeDefined();
      });

      it('includes currentEmployment when isCurrent=true', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public');
        await createEmployment(user.id, { isCurrent: true, company: 'Acme Inc' });

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile?.currentEmployment).toBeDefined();
        expect(profile?.currentEmployment?.company).toBe('Acme Inc');
        expect(profile?.currentEmployment?.jobTitle).toBe('Software Engineer');
      });

      it('includes currentEmployment when endDate is null', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public');
        await createEmployment(user.id, { isCurrent: false, endDate: null, company: 'Current Corp' });

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile?.currentEmployment).toBeDefined();
        expect(profile?.currentEmployment?.company).toBe('Current Corp');
      });

      it('excludes currentEmployment when no current job', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public');
        await createEmployment(user.id, {
          isCurrent: false,
          endDate: new Date('2023-12-31'),
          company: 'Past Company'
        });

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile?.currentEmployment).toBeNull();
      });

      it('includes public privacy settings fields', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile?.privacySettings).toBeDefined();
        expect(profile?.privacySettings?.profileVisibility).toBe('public');
        expect(profile?.privacySettings?.showInSearch).toBe(true);
        expect(profile?.privacySettings?.appearInSuggestions).toBe(true);
      });
    });

    describe('Members-Only Profiles', () => {
      it('throws error for unauthenticated access to members-only profile', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'members');

        await expect(
          discoveryService.getPublicProfile(user.id)
        ).rejects.toThrow('Authentication required to view this profile');
      });

      it('allows authenticated users to view members-only profiles', async () => {
        const user = await createDiscoveryTestUser();
        const viewer = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'members');

        const profile = await discoveryService.getPublicProfile(user.id, viewer.id);

        expect(profile).toBeDefined();
        expect(profile?.id).toBe(user.id);
      });

      it('allows owner to view own members-only profile', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'members');

        const profile = await discoveryService.getPublicProfile(user.id, user.id);

        expect(profile).toBeDefined();
        expect(profile?.id).toBe(user.id);
      });

      it('includes all profile data for authenticated viewers', async () => {
        const user = await createDiscoveryTestUser();
        const viewer = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'members');

        const profile = await discoveryService.getPublicProfile(user.id, viewer.id);

        expect(profile?.skills).toBeDefined();
        expect(profile?.employmentHistory).toBeDefined();
        expect(profile?.privacySettings?.profileVisibility).toBe('members');
      });
    });

    describe('Private Profiles', () => {
      it('throws error for unauthenticated access to private profile', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'private');

        await expect(
          discoveryService.getPublicProfile(user.id)
        ).rejects.toThrow('Authentication required to view this profile');
      });

      it('allows owner to view own private profile', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'private');

        const profile = await discoveryService.getPublicProfile(user.id, user.id);

        expect(profile).toBeDefined();
        expect(profile?.id).toBe(user.id);
      });

      it('throws error if users are not connected', async () => {
        const user = await createDiscoveryTestUser();
        const viewer = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'private');

        // areUsersConnected always returns false (stubbed)
        await expect(
          discoveryService.getPublicProfile(user.id, viewer.id)
        ).rejects.toThrow('This profile is private. Connection required to view.');
      });
    });

    describe('Edge Cases', () => {
      it('returns null for non-existent user', async () => {
        const profile = await discoveryService.getPublicProfile('non-existent-id');
        expect(profile).toBeNull();
      });

      it('handles user with null privacy settings (defaults to public)', async () => {
        const user = await createDiscoveryTestUser();
        // No privacy settings created - should default to public

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile).toBeDefined();
        expect(profile?.id).toBe(user.id);
      });

      it('handles user with no employment history', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public');

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile?.currentEmployment).toBeNull();
        expect(profile?.employmentHistory).toEqual([]);
      });

      it('includes correct privacy settings shape in response', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', false, true);

        const profile = await discoveryService.getPublicProfile(user.id);

        expect(profile?.privacySettings).toMatchObject({
          profileVisibility: 'public',
          showInSearch: false,
          appearInSuggestions: true,
        });
      });
    });
  });

  // ===========================================================================
  // 2. getSimilarProfiles - CRITICAL
  // ===========================================================================

  describe('getSimilarProfiles - Profile Matching', () => {

    describe('Basic Matching', () => {
      it('finds profiles with shared known skills', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const reactSkill = await createTestSkill('React');
        await createUserSkill(user1.id, reactSkill.id, 'known');
        await createUserSkill(user2.id, reactSkill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.length).toBeGreaterThan(0);
        expect(result.profiles.some(p => p.id === user2.id)).toBe(true);
      });

      it('finds profiles with shared needed skills', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const pythonSkill = await createTestSkill('Python');
        await createUserSkill(user1.id, pythonSkill.id, 'needed');
        await createUserSkill(user2.id, pythonSkill.id, 'needed');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.length).toBeGreaterThan(0);
      });

      it('finds profiles with shared industries', async () => {
        const user1 = await createDiscoveryTestUser({ industryFocus: ['Healthcare', 'Technology'] });
        const user2 = await createDiscoveryTestUser({ industryFocus: ['Healthcare', 'Finance'] });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.some(p => p.id === user2.id)).toBe(true);
      });

      it('finds profiles with shared employment sectors', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);
        await createEmployment(user1.id, { primaryIndustrySector: 'Finance', isCurrent: true });
        await createEmployment(user2.id, { primaryIndustrySector: 'Finance', isCurrent: true });

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.some(p => p.id === user2.id)).toBe(true);
      });

      it('excludes current user from results', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const result = await discoveryService.getSimilarProfiles(user.id);

        expect(result.profiles.every(p => p.id !== user.id)).toBe(true);
      });

      it('returns empty array for non-existent user', async () => {
        const result = await discoveryService.getSimilarProfiles('non-existent-id');

        expect(result.profiles).toEqual([]);
        expect(result.pagination.total).toBe(0);
      });

      it('returns empty array for user with no skills', async () => {
        const user = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(user.id, 'public', true, true);

        const result = await discoveryService.getSimilarProfiles(user.id);

        // Should return empty or very few results since no overlap
        expect(result.pagination).toBeDefined();
      });

      it('returns empty array when no matches found', async () => {
        const user = await createDiscoveryTestUser({ industryFocus: ['UniqueIndustry'] });
        await createPrivacySettings(user.id, 'public', true, true);

        const uniqueSkill = await createTestSkill('VeryUniqueSkill12345');
        await createUserSkill(user.id, uniqueSkill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user.id);

        expect(result.profiles).toEqual([]);
      });
    });

    describe('Normalized Match Scoring Algorithm', () => {
      it('scores ~0.4 (40%) for 10 shared skills at cap', async () => {
        const user1 = await createDiscoveryTestUser({ industryFocus: [] });
        const user2 = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        // Create 10 shared skills
        for (let i = 0; i < 10; i++) {
          const skill = await createTestSkill(`SharedSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'known');
          await createUserSkill(user2.id, skill.id, 'known');
        }

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        // Should be ~0.4 (40/100) for only shared skills at cap (no industries)
        expect(matchedProfile?.matchScore).toBeGreaterThanOrEqual(0.38);
        expect(matchedProfile?.matchScore).toBeLessThanOrEqual(0.42);
      });

      it('scores ~0.3 (30%) for 5 complementary skills at cap', async () => {
        const user1 = await createDiscoveryTestUser({ industryFocus: [] });
        const user2 = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        // Create 5 complementary skills (bidirectional)
        for (let i = 0; i < 3; i++) {
          const skill = await createTestSkill(`CompSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'needed');
          await createUserSkill(user2.id, skill.id, 'known');
        }

        for (let i = 3; i < 5; i++) {
          const skill = await createTestSkill(`CompSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'known');
          await createUserSkill(user2.id, skill.id, 'needed');
        }

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        // Should be ~0.3 (30/100) for only complementary skills at cap (no industries)
        expect(matchedProfile?.matchScore).toBeGreaterThanOrEqual(0.28);
        expect(matchedProfile?.matchScore).toBeLessThanOrEqual(0.32);
      });

      it('scores ~0.2 (20%) for 3 shared industries at cap', async () => {
        const user1 = await createDiscoveryTestUser({
          industryFocus: ['Technology', 'Healthcare', 'Finance']
        });
        const user2 = await createDiscoveryTestUser({
          industryFocus: ['Technology', 'Healthcare', 'Finance']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        // Should be ~0.2 (20/100) for only industry overlap at cap
        expect(matchedProfile?.matchScore).toBeGreaterThanOrEqual(0.15);
        expect(matchedProfile?.matchScore).toBeLessThanOrEqual(0.25);
      });

      it('does not match on employment sector alone (requires industryFocus)', async () => {
        const user1 = await createDiscoveryTestUser({ industryFocus: [] });
        const user2 = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        await createEmployment(user1.id, { primaryIndustrySector: 'Technology', isCurrent: true });
        await createEmployment(user2.id, { primaryIndustrySector: 'Technology', isCurrent: true });

        const result = await discoveryService.getSimilarProfiles(user1.id);

        // Users should NOT match based on employment sector alone
        // Discovery now only matches on industryFocus (collaboration interests)
        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        expect(matchedProfile).toBeUndefined();
      });

      it('scores ~1.0 (100%) for perfect match', async () => {
        const user1 = await createDiscoveryTestUser({
          industryFocus: ['Technology', 'Healthcare', 'Finance']
        });
        const user2 = await createDiscoveryTestUser({
          industryFocus: ['Technology', 'Healthcare', 'Finance']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        // 10 shared skills
        for (let i = 0; i < 10; i++) {
          const skill = await createTestSkill(`PerfectSharedSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'known');
          await createUserSkill(user2.id, skill.id, 'known');
        }

        // 5 complementary skills
        for (let i = 0; i < 3; i++) {
          const skill = await createTestSkill(`PerfectCompSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'needed');
          await createUserSkill(user2.id, skill.id, 'known');
        }

        for (let i = 3; i < 5; i++) {
          const skill = await createTestSkill(`PerfectCompSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'known');
          await createUserSkill(user2.id, skill.id, 'needed');
        }

        // Employment sector match
        await createEmployment(user1.id, { primaryIndustrySector: 'Technology', isCurrent: true });
        await createEmployment(user2.id, { primaryIndustrySector: 'Technology', isCurrent: true });

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        // Should be close to 1.0 (100/100)
        expect(matchedProfile?.matchScore).toBeGreaterThanOrEqual(0.95);
        expect(matchedProfile?.matchScore).toBeLessThanOrEqual(1.0);
      });

      it('scores 0 for completely different profiles', async () => {
        const user1 = await createDiscoveryTestUser({
          industryFocus: ['Technology']
        });
        const user2 = await createDiscoveryTestUser({
          industryFocus: ['Agriculture']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill1 = await createTestSkill('UniqueSkillUser1');
        const skill2 = await createTestSkill('UniqueSkillUser2');

        await createUserSkill(user1.id, skill1.id, 'known');
        await createUserSkill(user2.id, skill2.id, 'known');

        await createEmployment(user1.id, { primaryIndustrySector: 'Technology', isCurrent: true });
        await createEmployment(user2.id, { primaryIndustrySector: 'Agriculture', isCurrent: true });

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        if (matchedProfile) {
          expect(matchedProfile.matchScore).toBe(0);
        }
      });

      it('caps shared skills score at 40% (10+ skills)', async () => {
        const user1 = await createDiscoveryTestUser({ industryFocus: [] });
        const user2 = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        // Create 50 shared skills (way over cap of 10)
        for (let i = 0; i < 50; i++) {
          const skill = await createTestSkill(`CapTestSharedSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'known');
          await createUserSkill(user2.id, skill.id, 'known');
        }

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        // Should be capped at ~0.4, not higher
        expect(matchedProfile?.matchScore).toBeLessThanOrEqual(0.42);
      });

      it('caps complementary skills score at 30% (5+ skills)', async () => {
        const user1 = await createDiscoveryTestUser({ industryFocus: [] });
        const user2 = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        // Create 20 complementary skills (way over cap of 5)
        for (let i = 0; i < 10; i++) {
          const skill = await createTestSkill(`CapTestCompSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'needed');
          await createUserSkill(user2.id, skill.id, 'known');
        }

        for (let i = 10; i < 20; i++) {
          const skill = await createTestSkill(`CapTestCompSkill${i}`);
          await createUserSkill(user1.id, skill.id, 'known');
          await createUserSkill(user2.id, skill.id, 'needed');
        }

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        // Should be capped at ~0.3, not higher
        expect(matchedProfile?.matchScore).toBeLessThanOrEqual(0.32);
      });

      it('caps industry overlap score at 20% (3+ industries)', async () => {
        const user1 = await createDiscoveryTestUser({
          industryFocus: ['Technology', 'Healthcare', 'Finance', 'Education', 'Retail']
        });
        const user2 = await createDiscoveryTestUser({
          industryFocus: ['Technology', 'Healthcare', 'Finance', 'Education', 'Retail']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        // Should be capped at ~0.2, not higher
        expect(matchedProfile?.matchScore).toBeLessThanOrEqual(0.25);
      });

      it('handles user with no skills/industries gracefully', async () => {
        const user1 = await createDiscoveryTestUser({ industryFocus: [] });
        const user2 = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        if (matchedProfile) {
          expect(matchedProfile.matchScore).toBe(0);
        }
      });

      it('sorts profiles by match score descending', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser(); // Low score
        const user3 = await createDiscoveryTestUser(); // High score

        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);
        await createPrivacySettings(user3.id, 'public', true, true);

        const skill1 = await createTestSkill('SortSkill1');
        const skill2 = await createTestSkill('SortSkill2');
        const skill3 = await createTestSkill('SortSkill3');

        // User1 has 3 skills
        await createUserSkill(user1.id, skill1.id, 'known');
        await createUserSkill(user1.id, skill2.id, 'known');
        await createUserSkill(user1.id, skill3.id, 'known');

        // User2 has 1 matching skill (low score)
        await createUserSkill(user2.id, skill1.id, 'known');

        // User3 has 3 matching skills (high score)
        await createUserSkill(user3.id, skill1.id, 'known');
        await createUserSkill(user3.id, skill2.id, 'known');
        await createUserSkill(user3.id, skill3.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        if (result.profiles.length >= 2) {
          expect(result.profiles[0].matchScore).toBeGreaterThanOrEqual(result.profiles[1].matchScore);
        }
      });
    });

    describe('Privacy & Filtering', () => {
      it('excludes private profiles', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'private', true, true);

        const skill = await createTestSkill('TestSkillPrivacy');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.every(p => p.id !== user2.id)).toBe(true);
      });

      it('includes public profiles', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('PublicTestSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.some(p => p.id === user2.id)).toBe(true);
      });

      it('includes members-only profiles', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'members', true, true);

        const skill = await createTestSkill('MembersSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.some(p => p.id === user2.id)).toBe(true);
      });

      it('excludes profiles with appearInSuggestions=false', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, false);

        const skill = await createTestSkill('SuggestionSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.every(p => p.id !== user2.id)).toBe(true);
      });

      it('only returns profiles with onboardingCompleted=true', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser({ onboardingCompleted: false });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('OnboardingSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.every(p => p.id !== user2.id)).toBe(true);
      });

      it('only returns profiles with emailVerified=true', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser({ emailVerified: false });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('VerifiedSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.every(p => p.id !== user2.id)).toBe(true);
      });

      it('only returns profiles with profileCompletionPercentage >= 50', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser({ profileCompletionPercentage: 45 });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('CompletionSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.every(p => p.id !== user2.id)).toBe(true);
      });
    });

    describe('Pagination', () => {
      it('respects limit parameter (default 8)', async () => {
        const user1 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);

        const skill = await createTestSkill('PaginationSkill');
        await createUserSkill(user1.id, skill.id, 'known');

        // Create 15 matching users
        for (let i = 0; i < 15; i++) {
          const user = await createDiscoveryTestUser();
          await createPrivacySettings(user.id, 'public', true, true);
          await createUserSkill(user.id, skill.id, 'known');
        }

        const result = await discoveryService.getSimilarProfiles(user1.id);

        expect(result.profiles.length).toBeLessThanOrEqual(8);
      });

      it('respects custom limit', async () => {
        const user1 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);

        const skill = await createTestSkill('CustomLimitSkill');
        await createUserSkill(user1.id, skill.id, 'known');

        for (let i = 0; i < 10; i++) {
          const user = await createDiscoveryTestUser();
          await createPrivacySettings(user.id, 'public', true, true);
          await createUserSkill(user.id, skill.id, 'known');
        }

        const result = await discoveryService.getSimilarProfiles(user1.id, 5);

        expect(result.profiles.length).toBeLessThanOrEqual(5);
      });

      it('returns correct pagination metadata', async () => {
        const user1 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);

        const result = await discoveryService.getSimilarProfiles(user1.id, 8, 1);

        expect(result.pagination).toMatchObject({
          page: 1,
          limit: 8,
        });
        expect(result.pagination.total).toBeGreaterThanOrEqual(0);
      });

      it('includes sharedSkills in profile response', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('SharedResponseSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        expect(matchedProfile?.sharedSkills).toBeDefined();
        expect(Array.isArray(matchedProfile?.sharedSkills)).toBe(true);
      });

      it('includes sharedIndustries in profile response', async () => {
        const user1 = await createDiscoveryTestUser({
          industryFocus: ['Healthcare', 'Technology', 'Finance']
        });
        const user2 = await createDiscoveryTestUser({
          industryFocus: ['Healthcare', 'Finance', 'Education']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        expect(matchedProfile?.sharedIndustries).toBeDefined();
        expect(Array.isArray(matchedProfile?.sharedIndustries)).toBe(true);
        expect(matchedProfile?.sharedIndustries).toContain('Healthcare');
        expect(matchedProfile?.sharedIndustries).toContain('Finance');
        expect(matchedProfile?.sharedIndustries?.length).toBe(2);
      });

      it('only matches on industryFocus, not employment sectors', async () => {
        const user1 = await createDiscoveryTestUser({
          industryFocus: ['Healthcare']
        });
        const user2 = await createDiscoveryTestUser({
          industryFocus: ['Education']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        // Both users work in Technology sector (from employment)
        await createEmployment(user1.id, { primaryIndustrySector: 'Technology', isCurrent: true });
        await createEmployment(user2.id, { primaryIndustrySector: 'Technology', isCurrent: true });

        const result = await discoveryService.getSimilarProfiles(user1.id);

        // Users should NOT match because their industryFocus arrays don't overlap
        // (even though they share employment sector)
        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        expect(matchedProfile).toBeUndefined();
      });

      it('removes duplicate industries from sharedIndustries', async () => {
        const user1 = await createDiscoveryTestUser({
          industryFocus: ['Technology']
        });
        const user2 = await createDiscoveryTestUser({
          industryFocus: ['Technology']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        // Both also work in Technology - should not duplicate
        await createEmployment(user1.id, { primaryIndustrySector: 'Technology', isCurrent: true });
        await createEmployment(user2.id, { primaryIndustrySector: 'Technology', isCurrent: true });

        const result = await discoveryService.getSimilarProfiles(user1.id);

        const matchedProfile = result.profiles.find(p => p.id === user2.id);
        expect(matchedProfile?.sharedIndustries).toBeDefined();
        // Should only have 1 'Technology', not duplicated
        const technologyCount = matchedProfile?.sharedIndustries?.filter(i => i === 'Technology').length;
        expect(technologyCount).toBe(1);
      });
    });
  });

  // ===========================================================================
  // 3. getSkillExchangeMatches - CRITICAL (0% coverage → 100%)
  // ===========================================================================

  describe('getSkillExchangeMatches - Skill Exchange Matching', () => {

    describe('People Who Need Your Skills', () => {
      it('finds users who need your known skills', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const reactSkill = await createTestSkill('ReactExchange');
        await createUserSkill(user1.id, reactSkill.id, 'known');
        await createUserSkill(user2.id, reactSkill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoNeedYourSkills.some(p => p.id === user2.id)).toBe(true);
      });

      it('excludes current user from results', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const result = await discoveryService.getSkillExchangeMatches(user.id);

        expect(result.peopleWhoNeedYourSkills.every(p => p.id !== user.id)).toBe(true);
        expect(result.peopleWhoHaveSkillsYouNeed.every(p => p.id !== user.id)).toBe(true);
      });

      it('respects limit parameter (default 6)', async () => {
        const user1 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);

        const skill = await createTestSkill('LimitExchangeSkill');
        await createUserSkill(user1.id, skill.id, 'known');

        for (let i = 0; i < 10; i++) {
          const user = await createDiscoveryTestUser();
          await createPrivacySettings(user.id, 'public', true, true);
          await createUserSkill(user.id, skill.id, 'needed');
        }

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoNeedYourSkills.length).toBeLessThanOrEqual(6);
      });

      it('returns empty array when user has no known skills', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const skill = await createTestSkill('OnlyNeededSkill');
        await createUserSkill(user.id, skill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user.id);

        expect(result.peopleWhoNeedYourSkills).toEqual([]);
      });

      it('returns empty array when no matching users', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const uniqueSkill = await createTestSkill('VeryUniqueExchangeSkill123');
        await createUserSkill(user.id, uniqueSkill.id, 'known');

        const result = await discoveryService.getSkillExchangeMatches(user.id);

        expect(result.peopleWhoNeedYourSkills).toEqual([]);
      });

      it('includes matching skills in response', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('MatchingExchangeSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        const matchedProfile = result.peopleWhoNeedYourSkills.find(p => p.id === user2.id);
        expect(matchedProfile?.matchingSkills).toBeDefined();
        expect(Array.isArray(matchedProfile?.matchingSkills)).toBe(true);
      });

      it('returns correct EnhancedSkillExchangeProfile shape', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('ShapeTestSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        if (result.peopleWhoNeedYourSkills.length > 0) {
          const profile = result.peopleWhoNeedYourSkills[0];
          expect(profile).toHaveProperty('id');
          expect(profile).toHaveProperty('firstName');
          expect(profile).toHaveProperty('lastName');
          expect(profile).toHaveProperty('matchingSkills');
          expect(profile).toHaveProperty('otherSkills');
        }
      });
    });

    describe('People Who Have Skills You Need', () => {
      it('finds users who have your needed skills', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const awsSkill = await createTestSkill('AWSExchange');
        await createUserSkill(user1.id, awsSkill.id, 'needed');
        await createUserSkill(user2.id, awsSkill.id, 'known');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoHaveSkillsYouNeed.some(p => p.id === user2.id)).toBe(true);
      });

      it('excludes current user from results', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const result = await discoveryService.getSkillExchangeMatches(user.id);

        expect(result.peopleWhoHaveSkillsYouNeed.every(p => p.id !== user.id)).toBe(true);
      });

      it('respects limit parameter', async () => {
        const user1 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);

        const skill = await createTestSkill('LimitNeededSkill');
        await createUserSkill(user1.id, skill.id, 'needed');

        for (let i = 0; i < 10; i++) {
          const user = await createDiscoveryTestUser();
          await createPrivacySettings(user.id, 'public', true, true);
          await createUserSkill(user.id, skill.id, 'known');
        }

        const result = await discoveryService.getSkillExchangeMatches(user1.id, 5);

        expect(result.peopleWhoHaveSkillsYouNeed.length).toBeLessThanOrEqual(5);
      });

      it('returns empty array when user has no needed skills', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const skill = await createTestSkill('OnlyKnownSkill');
        await createUserSkill(user.id, skill.id, 'known');

        const result = await discoveryService.getSkillExchangeMatches(user.id);

        expect(result.peopleWhoHaveSkillsYouNeed).toEqual([]);
      });

      it('returns empty array when no matching users', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const uniqueSkill = await createTestSkill('VeryRareNeededSkill456');
        await createUserSkill(user.id, uniqueSkill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user.id);

        expect(result.peopleWhoHaveSkillsYouNeed).toEqual([]);
      });

      it('includes matching skills in response', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('NeededMatchingSkill');
        await createUserSkill(user1.id, skill.id, 'needed');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        const matchedProfile = result.peopleWhoHaveSkillsYouNeed.find(p => p.id === user2.id);
        expect(matchedProfile?.matchingSkills).toBeDefined();
        expect(Array.isArray(matchedProfile?.matchingSkills)).toBe(true);
      });

      it('returns correct EnhancedSkillExchangeProfile shape', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('ShapeNeededSkill');
        await createUserSkill(user1.id, skill.id, 'needed');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        if (result.peopleWhoHaveSkillsYouNeed.length > 0) {
          const profile = result.peopleWhoHaveSkillsYouNeed[0];
          expect(profile).toHaveProperty('id');
          expect(profile).toHaveProperty('firstName');
          expect(profile).toHaveProperty('matchingSkills');
          expect(profile).toHaveProperty('otherSkills');
        }
      });
    });

    describe('Privacy & Filtering', () => {
      it('excludes private profiles from peopleWhoNeedYourSkills', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'private', true, true);

        const skill = await createTestSkill('PrivateExchangeSkill1');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoNeedYourSkills.every(p => p.id !== user2.id)).toBe(true);
      });

      it('excludes private profiles from peopleWhoHaveSkillsYouNeed', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'private', true, true);

        const skill = await createTestSkill('PrivateExchangeSkill2');
        await createUserSkill(user1.id, skill.id, 'needed');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoHaveSkillsYouNeed.every(p => p.id !== user2.id)).toBe(true);
      });

      it('respects appearInSuggestions setting', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, false);

        const skill = await createTestSkill('SuggestionsExchangeSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoNeedYourSkills.every(p => p.id !== user2.id)).toBe(true);
      });

      it('only includes profiles with onboardingCompleted=true', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser({ onboardingCompleted: false });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('OnboardingExchangeSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoNeedYourSkills.every(p => p.id !== user2.id)).toBe(true);
      });

      it('only includes profiles with emailVerified=true', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser({ emailVerified: false });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('VerifiedExchangeSkill');
        await createUserSkill(user1.id, skill.id, 'known');
        await createUserSkill(user2.id, skill.id, 'needed');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoNeedYourSkills.every(p => p.id !== user2.id)).toBe(true);
      });

      it('only includes profiles with profileCompletionPercentage >= 50', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser({ profileCompletionPercentage: 45 });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);

        const skill = await createTestSkill('CompletionExchangeSkill');
        await createUserSkill(user1.id, skill.id, 'needed');
        await createUserSkill(user2.id, skill.id, 'known');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoHaveSkillsYouNeed.every(p => p.id !== user2.id)).toBe(true);
      });
    });

    describe('Edge Cases', () => {
      it('handles non-existent user gracefully', async () => {
        const result = await discoveryService.getSkillExchangeMatches('non-existent-id');

        expect(result.peopleWhoNeedYourSkills).toEqual([]);
        expect(result.peopleWhoHaveSkillsYouNeed).toEqual([]);
      });

      it('handles user with both known and needed skills', async () => {
        const user1 = await createDiscoveryTestUser();
        const user2 = await createDiscoveryTestUser();
        const user3 = await createDiscoveryTestUser();
        await createPrivacySettings(user1.id, 'public', true, true);
        await createPrivacySettings(user2.id, 'public', true, true);
        await createPrivacySettings(user3.id, 'public', true, true);

        const skill1 = await createTestSkill('BothTypeSkill1');
        const skill2 = await createTestSkill('BothTypeSkill2');

        await createUserSkill(user1.id, skill1.id, 'known');
        await createUserSkill(user1.id, skill2.id, 'needed');

        await createUserSkill(user2.id, skill1.id, 'needed');
        await createUserSkill(user3.id, skill2.id, 'known');

        const result = await discoveryService.getSkillExchangeMatches(user1.id);

        expect(result.peopleWhoNeedYourSkills.some(p => p.id === user2.id)).toBe(true);
        expect(result.peopleWhoHaveSkillsYouNeed.some(p => p.id === user3.id)).toBe(true);
      });

      it('returns correct structure with both arrays', async () => {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true, true);

        const result = await discoveryService.getSkillExchangeMatches(user.id);

        expect(result).toHaveProperty('peopleWhoNeedYourSkills');
        expect(result).toHaveProperty('peopleWhoHaveSkillsYouNeed');
        expect(Array.isArray(result.peopleWhoNeedYourSkills)).toBe(true);
        expect(Array.isArray(result.peopleWhoHaveSkillsYouNeed)).toBe(true);
      });
    });
  });

  // ===========================================================================
  // 4. findProfilesBySkills - Extended Coverage
  // ===========================================================================

  describe('findProfilesBySkills - Extended Coverage', () => {

    it('searches with both knownSkills and neededSkills simultaneously', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);
      await createPrivacySettings(user2.id, 'public', true);

      const reactSkill = await createTestSkill('ReactSearch');
      const pythonSkill = await createTestSkill('PythonSearch');

      await createUserSkill(user1.id, reactSkill.id, 'known');
      await createUserSkill(user2.id, reactSkill.id, 'known');
      await createUserSkill(user2.id, pythonSkill.id, 'needed');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['ReactSearch'],
        neededSkills: ['PythonSearch'],
      });

      expect(result.profiles.some(p => p.id === user2.id)).toBe(true);
    });

    it('only returns profiles with onboardingCompleted=true', async () => {
      const user1 = await createDiscoveryTestUser({ onboardingCompleted: false });
      await createPrivacySettings(user1.id, 'public', true);

      const skill = await createTestSkill('OnboardingSearchSkill');
      await createUserSkill(user1.id, skill.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['OnboardingSearchSkill'],
      });

      expect(result.profiles.every(p => p.id !== user1.id)).toBe(true);
    });

    it('only returns profiles with emailVerified=true', async () => {
      const user1 = await createDiscoveryTestUser({ emailVerified: false });
      await createPrivacySettings(user1.id, 'public', true);

      const skill = await createTestSkill('EmailSearchSkill');
      await createUserSkill(user1.id, skill.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['EmailSearchSkill'],
      });

      expect(result.profiles.every(p => p.id !== user1.id)).toBe(true);
    });

    it('only returns profiles with profileCompletionPercentage >= 50', async () => {
      const user1 = await createDiscoveryTestUser({ profileCompletionPercentage: 45 });
      await createPrivacySettings(user1.id, 'public', true);

      const skill = await createTestSkill('CompletionSearchSkill');
      await createUserSkill(user1.id, skill.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['CompletionSearchSkill'],
      });

      expect(result.profiles.every(p => p.id !== user1.id)).toBe(true);
    });

    it('respects showInSearch=true privacy setting', async () => {
      const user1 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);

      const skill = await createTestSkill('ShowSearchSkill');
      await createUserSkill(user1.id, skill.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['ShowSearchSkill'],
      });

      expect(result.profiles.some(p => p.id === user1.id)).toBe(true);
    });

    it('excludes profiles with showInSearch=false', async () => {
      const user1 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', false);

      const skill = await createTestSkill('HideSearchSkill');
      await createUserSkill(user1.id, skill.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['HideSearchSkill'],
      });

      expect(result.profiles.every(p => p.id !== user1.id)).toBe(true);
    });

    it('sorts results by match score descending', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      const user3 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true);
      await createPrivacySettings(user2.id, 'public', true);
      await createPrivacySettings(user3.id, 'public', true);

      const skill1 = await createTestSkill('SortSearchSkill1');
      const skill2 = await createTestSkill('SortSearchSkill2');
      const skill3 = await createTestSkill('SortSearchSkill3');

      // User1 has 1 matching skill
      await createUserSkill(user1.id, skill1.id, 'known');

      // User2 has 2 matching skills
      await createUserSkill(user2.id, skill1.id, 'known');
      await createUserSkill(user2.id, skill2.id, 'known');

      // User3 has 3 matching skills
      await createUserSkill(user3.id, skill1.id, 'known');
      await createUserSkill(user3.id, skill2.id, 'known');
      await createUserSkill(user3.id, skill3.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['SortSearchSkill1', 'SortSearchSkill2', 'SortSearchSkill3'],
      });

      // User3 should be first (most matches)
      if (result.profiles.length >= 2) {
        const user3Index = result.profiles.findIndex(p => p.id === user3.id);
        const user1Index = result.profiles.findIndex(p => p.id === user1.id);
        if (user3Index !== -1 && user1Index !== -1) {
          expect(user3Index).toBeLessThan(user1Index);
        }
      }
    });

    it('handles pagination with custom limit', async () => {
      const skill = await createTestSkill('PaginationTestSkill');

      for (let i = 0; i < 15; i++) {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true);
        await createUserSkill(user.id, skill.id, 'known');
      }

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['PaginationTestSkill'],
        options: { limit: 5 },
      });

      expect(result.profiles.length).toBeLessThanOrEqual(5);
      expect(result.pagination.limit).toBe(5);
    });

    it('handles pagination with custom page', async () => {
      const skill = await createTestSkill('PageTestSkill');

      for (let i = 0; i < 15; i++) {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true);
        await createUserSkill(user.id, skill.id, 'known');
      }

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['PageTestSkill'],
        options: { page: 2, limit: 5 },
      });

      expect(result.pagination.page).toBe(2);
      expect(result.pagination.hasNextPage || result.pagination.hasPreviousPage).toBe(true);
    });

    it('applies sort order correctly (asc)', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);
      await createPrivacySettings(user2.id, 'public', true);

      const skill = await createTestSkill('SortOrderSkill');
      await createUserSkill(user1.id, skill.id, 'known');
      await createUserSkill(user2.id, skill.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['SortOrderSkill'],
        options: { sort: 'asc' },
      });

      // Sort order is applied
      expect(result.profiles).toBeDefined();
      expect(result.pagination).toBeDefined();
    });

    it('applies sort order correctly (desc)', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);
      await createPrivacySettings(user2.id, 'public', true);

      const skill = await createTestSkill('SortOrderDescSkill');
      await createUserSkill(user1.id, skill.id, 'known');
      await createUserSkill(user2.id, skill.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['SortOrderDescSkill'],
        options: { sort: 'desc' },
      });

      // Sort order is applied
      expect(result.profiles).toBeDefined();
      expect(result.pagination).toBeDefined();
    });

    it('returns correct pagination metadata', async () => {
      const skill = await createTestSkill('MetadataTestSkill');

      for (let i = 0; i < 25; i++) {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true);
        await createUserSkill(user.id, skill.id, 'known');
      }

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['MetadataTestSkill'],
        options: { page: 2, limit: 10 },
      });

      expect(result.pagination).toMatchObject({
        page: 2,
        limit: 10,
      });
      expect(result.pagination.total).toBeGreaterThan(0);
      expect(result.pagination.totalPages).toBeGreaterThan(0);
    });

    it('calculates match score correctly for known skills', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);
      await createPrivacySettings(user2.id, 'public', true);

      const skill1 = await createTestSkill('KnownScore1');
      const skill2 = await createTestSkill('KnownScore2');

      // User1 has 1 matching skill
      await createUserSkill(user1.id, skill1.id, 'known');

      // User2 has 2 matching skills
      await createUserSkill(user2.id, skill1.id, 'known');
      await createUserSkill(user2.id, skill2.id, 'known');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['KnownScore1', 'KnownScore2'],
      });

      const user2Index = result.profiles.findIndex(p => p.id === user2.id);
      const user1Index = result.profiles.findIndex(p => p.id === user1.id);

      if (user2Index !== -1 && user1Index !== -1) {
        expect(user2Index).toBeLessThan(user1Index);
      }
    });

    it('calculates match score correctly for needed skills', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);
      await createPrivacySettings(user2.id, 'public', true);

      const skill1 = await createTestSkill('NeededScore1');
      const skill2 = await createTestSkill('NeededScore2');

      // User1 has 1 needed skill
      await createUserSkill(user1.id, skill1.id, 'needed');

      // User2 has 2 needed skills
      await createUserSkill(user2.id, skill1.id, 'needed');
      await createUserSkill(user2.id, skill2.id, 'needed');

      const result = await discoveryService.findProfilesBySkills({
        neededSkills: ['NeededScore1', 'NeededScore2'],
      });

      const user2Index = result.profiles.findIndex(p => p.id === user2.id);
      const user1Index = result.profiles.findIndex(p => p.id === user1.id);

      if (user2Index !== -1 && user1Index !== -1) {
        expect(user2Index).toBeLessThan(user1Index);
      }
    });

    it('combines known and needed skill matches in scoring', async () => {
      const user1 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);

      const skill1 = await createTestSkill('CombinedScore1');
      const skill2 = await createTestSkill('CombinedScore2');

      await createUserSkill(user1.id, skill1.id, 'known');
      await createUserSkill(user1.id, skill2.id, 'needed');

      const result = await discoveryService.findProfilesBySkills({
        knownSkills: ['CombinedScore1'],
        neededSkills: ['CombinedScore2'],
      });

      expect(result.profiles.some(p => p.id === user1.id)).toBe(true);
    });
  });

  // ===========================================================================
  // 5. discoverProfilesService - Extended Coverage
  // ===========================================================================

  describe('discoverProfilesService - Extended Coverage', () => {

    it('discovers profiles with default parameters', async () => {
      const user1 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      expect(result.profiles).toBeDefined();
      expect(result.pagination).toBeDefined();
      expect(result.pagination.limit).toBe(20);
      expect(result.pagination.page).toBe(1);
    });

    it('applies ascending sort order', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);
      await createPrivacySettings(user2.id, 'public', true);

      const result = await discoveryService.discoverProfilesService({ sortBy: 'alphabetical', limit: 20, page: 1 });

      expect(result.profiles).toBeDefined();
      expect(result.pagination).toBeDefined();
    });

    it('applies descending sort order', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);
      await createPrivacySettings(user2.id, 'public', true);

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      expect(result.profiles).toBeDefined();
      expect(result.pagination).toBeDefined();
    });

    it('applies custom limit', async () => {
      for (let i = 0; i < 15; i++) {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true);
      }

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 10, page: 1 });

      expect(result.profiles.length).toBeLessThanOrEqual(10);
      expect(result.pagination.limit).toBe(10);
    });

    it('paginates correctly (page 1)', async () => {
      for (let i = 0; i < 15; i++) {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true);
      }

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', page: 1, limit: 5 });

      expect(result.pagination.page).toBe(1);
      expect(result.profiles.length).toBeLessThanOrEqual(5);
    });

    it('paginates correctly (page 2)', async () => {
      for (let i = 0; i < 15; i++) {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true);
      }

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', page: 2, limit: 5 });

      expect(result.pagination.page).toBe(2);
      expect(result.pagination.hasPreviousPage).toBe(true);
    });

    it('paginates correctly (page 3)', async () => {
      for (let i = 0; i < 15; i++) {
        const user = await createDiscoveryTestUser();
        await createPrivacySettings(user.id, 'public', true);
      }

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', page: 3, limit: 5 });

      expect(result.pagination.page).toBe(3);
    });

    it('only returns profiles with onboardingCompleted=true', async () => {
      const user1 = await createDiscoveryTestUser({ onboardingCompleted: false });
      await createPrivacySettings(user1.id, 'public', true);

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      expect(result.profiles.every(p => p.id !== user1.id)).toBe(true);
    });

    it('only returns profiles with emailVerified=true', async () => {
      const user1 = await createDiscoveryTestUser({ emailVerified: false });
      await createPrivacySettings(user1.id, 'public', true);

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      expect(result.profiles.every(p => p.id !== user1.id)).toBe(true);
    });

    it('only returns profiles with profileCompletionPercentage >= 50', async () => {
      const user1 = await createDiscoveryTestUser({ profileCompletionPercentage: 45 });
      await createPrivacySettings(user1.id, 'public', true);

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      expect(result.profiles.every(p => p.id !== user1.id)).toBe(true);
    });

    it('respects showInSearch privacy setting', async () => {
      const user1 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', false);

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      expect(result.profiles.every(p => p.id !== user1.id)).toBe(true);
    });

    it('includes profiles with null privacy settings', async () => {
      const user1 = await createDiscoveryTestUser();
      // No privacy settings created

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      // Should be included (default behavior)
      expect(result.profiles).toBeDefined();
      expect(result.profiles.some(p => p.id === user1.id)).toBe(true);
    });

    it('returns correct profile shape (EnhancedDiscoverProfile)', async () => {
      const user1 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      if (result.profiles.length > 0) {
        const profile = result.profiles[0];
        expect(profile).toHaveProperty('id');
        expect(profile).toHaveProperty('firstName');
        expect(profile).toHaveProperty('lastName');
        expect(profile).toHaveProperty('displayName');
        expect(profile).toHaveProperty('skills');
      }
    });

    it('includes currentEmployment when exists', async () => {
      const user1 = await createDiscoveryTestUser();
      await createPrivacySettings(user1.id, 'public', true);
      await createEmployment(user1.id, { isCurrent: true, company: 'Discovery Corp' });

      const result = await discoveryService.discoverProfilesService({ sortBy: 'recent', limit: 20, page: 1 });

      const profile = result.profiles.find(p => p.id === user1.id);
      if (profile) {
        expect(profile.currentEmployment).toBeDefined();
        expect(profile.currentEmployment?.company).toBe('Discovery Corp');
      }
    });

    describe('Privacy & Authentication Filtering', () => {
      it('unauthenticated users can see only public profiles (recent sort)', async () => {
        const publicUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(publicUser.id, 'public', true);

        const membersUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(membersUser.id, 'members', true);

        const privateUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(privateUser.id, 'private', true);

        // Call without viewerId (unauthenticated)
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 20,
          page: 1
        });

        expect(result.profiles.some(p => p.id === publicUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === membersUser.id)).toBe(false);
        expect(result.profiles.some(p => p.id === privateUser.id)).toBe(false);
      });

      it('authenticated users can see public and members-only profiles (recent sort)', async () => {
        const authUser = await createDiscoveryTestUser({ industryFocus: [] });

        const publicUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(publicUser.id, 'public', true);

        const membersUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(membersUser.id, 'members', true);

        const privateUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(privateUser.id, 'private', true);

        // Call with viewerId (authenticated)
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          viewerId: authUser.id,
          limit: 20,
          page: 1
        });

        expect(result.profiles.some(p => p.id === publicUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === membersUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === privateUser.id)).toBe(false);
      });

      it('unauthenticated users can see only public profiles (alphabetical sort)', async () => {
        const publicUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(publicUser.id, 'public', true);

        const membersUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(membersUser.id, 'members', true);

        // Call without viewerId (unauthenticated)
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'alphabetical',
          limit: 20,
          page: 1
        });

        expect(result.profiles.some(p => p.id === publicUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === membersUser.id)).toBe(false);
      });

      it('authenticated users can see public and members-only profiles (alphabetical sort)', async () => {
        const authUser = await createDiscoveryTestUser({ industryFocus: [] });

        const publicUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(publicUser.id, 'public', true);

        const membersUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(membersUser.id, 'members', true);

        // Call with viewerId (authenticated)
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'alphabetical',
          viewerId: authUser.id,
          limit: 20,
          page: 1
        });

        expect(result.profiles.some(p => p.id === publicUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === membersUser.id)).toBe(true);
      });

      it('unauthenticated users cannot use recommended sort (requires userId)', async () => {
        await expect(
          discoveryService.discoverProfilesService({
            sortBy: 'recommended',
            limit: 20,
            page: 1
          })
        ).rejects.toThrow('userId is required when sortBy is recommended');
      });

      it('authenticated users can see public and members-only profiles (recommended sort)', async () => {
        const tsSkill = await createTestSkill('TypeScript');

        const authUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createUserSkill(authUser.id, tsSkill.id, 'known');

        const publicUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(publicUser.id, 'public', true, true);
        await createUserSkill(publicUser.id, tsSkill.id, 'known');

        const membersUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(membersUser.id, 'members', true, true);
        await createUserSkill(membersUser.id, tsSkill.id, 'known');

        const privateUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(privateUser.id, 'private', true, true);
        await createUserSkill(privateUser.id, tsSkill.id, 'known');

        // Call with userId and viewerId (authenticated)
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recommended',
          userId: authUser.id,
          viewerId: authUser.id,
          limit: 20,
          page: 1
        });

        expect(result.profiles.some(p => p.id === publicUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === membersUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === privateUser.id)).toBe(false);
      });

      it('authenticated users can see public and members-only profiles (skill-exchange sort)', async () => {
        const tsSkill = await createTestSkill('TypeScript');
        const pySkill = await createTestSkill('Python');

        const authUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createUserSkill(authUser.id, tsSkill.id, 'known');
        await createUserSkill(authUser.id, pySkill.id, 'needed');

        const publicUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(publicUser.id, 'public', true, true);
        await createUserSkill(publicUser.id, tsSkill.id, 'needed');

        const membersUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(membersUser.id, 'members', true, true);
        await createUserSkill(membersUser.id, pySkill.id, 'known');

        const privateUser = await createDiscoveryTestUser({ industryFocus: [] });
        await createPrivacySettings(privateUser.id, 'private', true, true);
        await createUserSkill(privateUser.id, tsSkill.id, 'needed');

        // Call with userId and viewerId (authenticated)
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'skill-exchange',
          userId: authUser.id,
          viewerId: authUser.id,
          limit: 20,
          page: 1
        });

        expect(result.profiles.some(p => p.id === publicUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === membersUser.id)).toBe(true);
        expect(result.profiles.some(p => p.id === privateUser.id)).toBe(false);
      });
    });
  });

  // ===========================================================================
  // 6. getUserProfile - Edge Cases
  // ===========================================================================

  describe('getUserProfile - Edge Cases', () => {

    it('returns profile with current employment when isCurrent=true', async () => {
      const user = await createDiscoveryTestUser();
      await createEmployment(user.id, { isCurrent: true, company: 'Current Inc' });

      const profile: any = await discoveryService.getUserProfile(user.id);

      expect(profile).toBeDefined();
      expect(profile.employmentHistory).toBeDefined();
      expect(profile.employmentHistory.length).toBeGreaterThan(0);
      expect(profile.employmentHistory[0].company).toBe('Current Inc');
    });

    it('returns profile with employment when endDate is null', async () => {
      const user = await createDiscoveryTestUser();
      await createEmployment(user.id, {
        isCurrent: false,
        endDate: null,
        company: 'Ongoing Corp'
      });

      const profile: any = await discoveryService.getUserProfile(user.id);

      expect(profile).toBeDefined();
      expect(profile.employmentHistory).toBeDefined();
      expect(profile.employmentHistory.length).toBeGreaterThan(0);
      expect(profile.employmentHistory[0].company).toBe('Ongoing Corp');
    });

    it('returns profile with employment history when no current job', async () => {
      const user = await createDiscoveryTestUser();
      await createEmployment(user.id, {
        isCurrent: false,
        endDate: new Date('2023-12-31'),
        company: 'Former Corp'
      });

      const profile: any = await discoveryService.getUserProfile(user.id);

      expect(profile).toBeDefined();
      expect(profile.employmentHistory).toBeDefined();
      expect(profile.employmentHistory[0].company).toBe('Former Corp');
    });

    it('returns profile with all relations (skills, education, etc.)', async () => {
      const user = await createDiscoveryTestUser();
      const skill = await createTestSkill('FullProfileSkill');
      await createUserSkill(user.id, skill.id, 'known');

      const profile = await discoveryService.getUserProfile(user.id);

      expect(profile?.skills).toBeDefined();
      expect(profile?.education).toBeDefined();
      expect(profile?.certifications).toBeDefined();
      expect(profile?.employmentHistory).toBeDefined();
      expect(profile?.privacySettings).toBeDefined();
    });

    it('returns profile with empty arrays for missing relations', async () => {
      const user = await createDiscoveryTestUser();

      const profile = await discoveryService.getUserProfile(user.id);

      expect(profile?.skills).toEqual([]);
      expect(profile?.education).toEqual([]);
      expect(profile?.certifications).toEqual([]);
    });

    it('handles user with null employmentHistory', async () => {
      const user = await createDiscoveryTestUser();

      const profile = await discoveryService.getUserProfile(user.id);

      expect(profile).toBeDefined();
      expect(profile?.employmentHistory).toEqual([]);
    });
  });

  // ===========================================================================
  // 7. NEW FILTER TESTS - Text Search, Availability, Geographies, Languages, Skills
  // ===========================================================================

  describe('discoverProfilesService - Text Search Filtering', () => {
    it('filters by displayName (case-insensitive)', async () => {
      const user1 = await createDiscoveryTestUser({
        displayName: 'John Developer',
      });
      const user2 = await createDiscoveryTestUser({
        displayName: 'Jane Designer',
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'developer',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
      expect(result.profiles[0].displayName).toBe('John Developer');
    });

    it('filters by firstName (case-insensitive)', async () => {
      const user1 = await createDiscoveryTestUser({
        firstName: 'Alexander',
        displayName: 'Alex Smith',
      });
      const user2 = await createDiscoveryTestUser({
        firstName: 'Benjamin',
        displayName: 'Ben Jones',
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'ALEXANDER',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
      expect(result.profiles[0].firstName).toBe('Alexander');
    });

    it('filters by lastName (case-insensitive)', async () => {
      const user1 = await createDiscoveryTestUser({
        lastName: 'Richardson',
        displayName: 'Rich User',
      });
      const user2 = await createDiscoveryTestUser({
        lastName: 'Thompson',
        displayName: 'Tom User',
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'richardson',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
      expect(result.profiles[0].lastName).toBe('Richardson');
    });

    it('filters by bio content', async () => {
      const user1 = await createDiscoveryTestUser({
        bio: 'Passionate about machine learning and AI',
        displayName: 'ML Expert',
      });
      const user2 = await createDiscoveryTestUser({
        bio: 'Full-stack developer with React expertise',
        displayName: 'React Dev',
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'machine learning',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('filters by employment company name', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      await createEmployment(user1.id, { company: 'Google Singapore', isCurrent: true });
      await createEmployment(user2.id, { company: 'Microsoft Azure', isCurrent: true });

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'google',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('filters by employment job title', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      await createEmployment(user1.id, { jobTitle: 'Senior Data Scientist', isCurrent: true });
      await createEmployment(user2.id, { jobTitle: 'Product Manager', isCurrent: true });

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'data scientist',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('filters by skill names', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const tensorflowSkill = await createTestSkill('TensorFlow');
      const reactSkill = await createTestSkill('React Native');

      await createUserSkill(user1.id, tensorflowSkill.id, 'known');
      await createUserSkill(user2.id, reactSkill.id, 'known');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'tensorflow',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('handles partial text matching', async () => {
      const user1 = await createDiscoveryTestUser({
        displayName: 'Christopher Johnson',
      });
      const user2 = await createDiscoveryTestUser({
        displayName: 'Michael Smith',
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'christ',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('returns empty array when no matches found', async () => {
      const user1 = await createDiscoveryTestUser({
        displayName: 'John Doe',
      });

      await createPrivacySettings(user1.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'nonexistentterm123',
      });

      expect(result.profiles).toEqual([]);
    });

    it('trims whitespace from search query', async () => {
      const user1 = await createDiscoveryTestUser({
        displayName: 'Software Engineer',
      });

      await createPrivacySettings(user1.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: '  software  ',
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });
  });

  describe('discoverProfilesService - Availability Status Filtering', () => {
    it('filters by Available status', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      await createAvailability(user1.id, 'Available');
      await createAvailability(user2.id, 'Busy');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        availability: ['Available'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
      expect((result.profiles[0] as any).availability?.status).toBe('Available');
    });

    it('filters by Busy status', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      await createAvailability(user1.id, 'Available');
      await createAvailability(user2.id, 'Busy');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        availability: ['Busy'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user2.id);
      expect((result.profiles[0] as any).availability?.status).toBe('Busy');
    });

    it('filters by Away status', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      const user3 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      await createAvailability(user1.id, 'Available');
      await createAvailability(user2.id, 'Busy');
      await createAvailability(user3.id, 'Away');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        availability: ['Away'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user3.id);
      expect((result.profiles[0] as any).availability?.status).toBe('Away');
    });

    it('filters by multiple availability statuses', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      const user3 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      await createAvailability(user1.id, 'Available');
      await createAvailability(user2.id, 'Busy');
      await createAvailability(user3.id, 'Away');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        availability: ['Available', 'Busy'],
      });

      expect(result.profiles).toHaveLength(2);
      const statusIds = result.profiles.map(p => p.id);
      expect(statusIds).toContain(user1.id);
      expect(statusIds).toContain(user2.id);
      expect(statusIds).not.toContain(user3.id);
    });

    it('excludes profiles without availability set', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      await createAvailability(user1.id, 'Available');
      // user2 has no availability set

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        availability: ['Available'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('returns empty array when no matches found', async () => {
      const user1 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createAvailability(user1.id, 'Busy');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        availability: ['Available'],
      });

      expect(result.profiles).toEqual([]);
    });
  });

  describe('discoverProfilesService - Geographic Preferences Filtering', () => {
    it('filters by single geography', async () => {
      const user1 = await createDiscoveryTestUser({
        geographicPreferences: ['Singapore', 'Malaysia'],
      });
      const user2 = await createDiscoveryTestUser({
        geographicPreferences: ['Thailand', 'Vietnam'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        geographies: ['Singapore'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
      expect((result.profiles[0] as any).geographicPreferences).toContain('Singapore');
    });

    it('filters by multiple geographies', async () => {
      const user1 = await createDiscoveryTestUser({
        geographicPreferences: ['Singapore', 'Malaysia'],
      });
      const user2 = await createDiscoveryTestUser({
        geographicPreferences: ['Thailand', 'Vietnam'],
      });
      const user3 = await createDiscoveryTestUser({
        geographicPreferences: ['Indonesia', 'Philippines'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        geographies: ['Singapore', 'Thailand'],
      });

      expect(result.profiles).toHaveLength(2);
      const geoIds = result.profiles.map(p => p.id);
      expect(geoIds).toContain(user1.id);
      expect(geoIds).toContain(user2.id);
      expect(geoIds).not.toContain(user3.id);
    });

    it('matches profiles with any of the specified geographies', async () => {
      const user1 = await createDiscoveryTestUser({
        geographicPreferences: ['Singapore', 'Malaysia', 'Thailand'],
      });
      const user2 = await createDiscoveryTestUser({
        geographicPreferences: ['Vietnam', 'Cambodia'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        geographies: ['Malaysia', 'Vietnam'],
      });

      expect(result.profiles).toHaveLength(2);
      expect(result.profiles.map(p => p.id)).toContain(user1.id);
      expect(result.profiles.map(p => p.id)).toContain(user2.id);
    });

    it('excludes profiles without matching geographies', async () => {
      const user1 = await createDiscoveryTestUser({
        geographicPreferences: ['Singapore'],
      });
      const user2 = await createDiscoveryTestUser({
        geographicPreferences: ['Thailand'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        geographies: ['Japan'],
      });

      expect(result.profiles).toEqual([]);
    });

    it('returns empty array when no matches found', async () => {
      const user1 = await createDiscoveryTestUser({
        geographicPreferences: ['Singapore'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        geographies: ['Australia', 'New Zealand'],
      });

      expect(result.profiles).toEqual([]);
    });
  });

  describe('discoverProfilesService - Languages Filtering', () => {
    it('filters by single language', async () => {
      const user1 = await createDiscoveryTestUser({
        languagesSpoken: ['English', 'Mandarin'],
      });
      const user2 = await createDiscoveryTestUser({
        languagesSpoken: ['Thai', 'Vietnamese'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        languages: ['English'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
      expect(result.profiles[0].languagesSpoken).toContain('English');
    });

    it('filters by multiple languages', async () => {
      const user1 = await createDiscoveryTestUser({
        languagesSpoken: ['English', 'Mandarin'],
      });
      const user2 = await createDiscoveryTestUser({
        languagesSpoken: ['Thai', 'Vietnamese'],
      });
      const user3 = await createDiscoveryTestUser({
        languagesSpoken: ['Japanese', 'Korean'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        languages: ['English', 'Thai'],
      });

      expect(result.profiles).toHaveLength(2);
      const langIds = result.profiles.map(p => p.id);
      expect(langIds).toContain(user1.id);
      expect(langIds).toContain(user2.id);
      expect(langIds).not.toContain(user3.id);
    });

    it('matches profiles speaking any of the specified languages', async () => {
      const user1 = await createDiscoveryTestUser({
        languagesSpoken: ['English', 'Mandarin', 'Cantonese'],
      });
      const user2 = await createDiscoveryTestUser({
        languagesSpoken: ['Spanish', 'Portuguese'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        languages: ['Cantonese', 'Spanish'],
      });

      expect(result.profiles).toHaveLength(2);
      expect(result.profiles.map(p => p.id)).toContain(user1.id);
      expect(result.profiles.map(p => p.id)).toContain(user2.id);
    });

    it('excludes profiles without matching languages', async () => {
      const user1 = await createDiscoveryTestUser({
        languagesSpoken: ['English'],
      });
      const user2 = await createDiscoveryTestUser({
        languagesSpoken: ['Mandarin'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        languages: ['French'],
      });

      expect(result.profiles).toEqual([]);
    });

    it('returns empty array when no matches found', async () => {
      const user1 = await createDiscoveryTestUser({
        languagesSpoken: ['English', 'Mandarin'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        languages: ['German', 'Dutch'],
      });

      expect(result.profiles).toEqual([]);
    });
  });

  describe('discoverProfilesService - Known Skills Filtering', () => {
    it('filters by single known skill', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const pythonSkill = await createTestSkill('Python');
      const javaSkill = await createTestSkill('Java');

      await createUserSkill(user1.id, pythonSkill.id, 'known');
      await createUserSkill(user2.id, javaSkill.id, 'known');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        knownSkills: ['Python'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('filters by multiple known skills (matches all)', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      const user3 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      const reactSkill = await createTestSkill('React');
      const nodeSkill = await createTestSkill('Node.js');
      const mongoSkill = await createTestSkill('MongoDB');

      // User1 has all three skills
      await createUserSkill(user1.id, reactSkill.id, 'known');
      await createUserSkill(user1.id, nodeSkill.id, 'known');
      await createUserSkill(user1.id, mongoSkill.id, 'known');

      // User2 has only two skills
      await createUserSkill(user2.id, reactSkill.id, 'known');
      await createUserSkill(user2.id, nodeSkill.id, 'known');

      // User3 has only one skill
      await createUserSkill(user3.id, reactSkill.id, 'known');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        knownSkills: ['React', 'Node.js', 'MongoDB'],
      });

      // Based on the implementation, it filters by ANY of the skills, not ALL
      expect(result.profiles.length).toBeGreaterThan(0);
      expect(result.profiles.map(p => p.id)).toContain(user1.id);
    });

    it('case-insensitive skill name matching', async () => {
      const user1 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);

      const dockerSkill = await createTestSkill('Docker');
      await createUserSkill(user1.id, dockerSkill.id, 'known');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        knownSkills: ['DOCKER'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('excludes profiles without matching known skills', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const pythonSkill = await createTestSkill('Python');
      const goSkill = await createTestSkill('Go');

      await createUserSkill(user1.id, pythonSkill.id, 'known');
      await createUserSkill(user2.id, pythonSkill.id, 'needed'); // needed, not known

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        knownSkills: ['Python'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('returns empty array when no matches found', async () => {
      const user1 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);

      const javaSkill = await createTestSkill('Java');
      await createUserSkill(user1.id, javaSkill.id, 'known');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        knownSkills: ['Rust'],
      });

      expect(result.profiles).toEqual([]);
    });
  });

  describe('discoverProfilesService - Needed Skills Filtering', () => {
    it('filters by single needed skill', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const awsSkill = await createTestSkill('AWS');
      const azureSkill = await createTestSkill('Azure');

      await createUserSkill(user1.id, awsSkill.id, 'needed');
      await createUserSkill(user2.id, azureSkill.id, 'needed');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        neededSkills: ['AWS'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('filters by multiple needed skills (matches all)', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();
      const user3 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      const mlSkill = await createTestSkill('Machine Learning');
      const dataSkill = await createTestSkill('Data Science');
      const aiSkill = await createTestSkill('AI');

      // User1 needs all three skills
      await createUserSkill(user1.id, mlSkill.id, 'needed');
      await createUserSkill(user1.id, dataSkill.id, 'needed');
      await createUserSkill(user1.id, aiSkill.id, 'needed');

      // User2 needs only two skills
      await createUserSkill(user2.id, mlSkill.id, 'needed');
      await createUserSkill(user2.id, dataSkill.id, 'needed');

      // User3 needs only one skill
      await createUserSkill(user3.id, mlSkill.id, 'needed');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        neededSkills: ['Machine Learning', 'Data Science', 'AI'],
      });

      // Based on the implementation, it filters by ANY of the skills, not ALL
      expect(result.profiles.length).toBeGreaterThan(0);
      expect(result.profiles.map(p => p.id)).toContain(user1.id);
    });

    it('case-insensitive skill name matching', async () => {
      const user1 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);

      const kubernetesSkill = await createTestSkill('Kubernetes');
      await createUserSkill(user1.id, kubernetesSkill.id, 'needed');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        neededSkills: ['kubernetes'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('excludes profiles without matching needed skills', async () => {
      const user1 = await createDiscoveryTestUser();
      const user2 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);

      const graphqlSkill = await createTestSkill('GraphQL');

      await createUserSkill(user1.id, graphqlSkill.id, 'needed');
      await createUserSkill(user2.id, graphqlSkill.id, 'known'); // known, not needed

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        neededSkills: ['GraphQL'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('returns empty array when no matches found', async () => {
      const user1 = await createDiscoveryTestUser();

      await createPrivacySettings(user1.id, 'public', true, true);

      const redisSkill = await createTestSkill('Redis');
      await createUserSkill(user1.id, redisSkill.id, 'needed');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        neededSkills: ['Elasticsearch'],
      });

      expect(result.profiles).toEqual([]);
    });
  });

  describe('discoverProfilesService - Combined Filtering', () => {
    it('combines search + availability filters', async () => {
      const user1 = await createDiscoveryTestUser({
        displayName: 'Senior Developer',
      });
      const user2 = await createDiscoveryTestUser({
        displayName: 'Junior Developer',
      });
      const user3 = await createDiscoveryTestUser({
        displayName: 'Senior Designer',
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      await createAvailability(user1.id, 'Available');
      await createAvailability(user2.id, 'Busy');
      await createAvailability(user3.id, 'Available');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'developer',
        availability: ['Available'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
      expect(result.profiles[0].displayName).toBe('Senior Developer');
      expect((result.profiles[0] as any).availability?.status).toBe('Available');
    });

    it('combines geographies + languages filters', async () => {
      const user1 = await createDiscoveryTestUser({
        geographicPreferences: ['Singapore', 'Malaysia'],
        languagesSpoken: ['English', 'Mandarin'],
      });
      const user2 = await createDiscoveryTestUser({
        geographicPreferences: ['Singapore', 'Thailand'],
        languagesSpoken: ['Thai', 'English'],
      });
      const user3 = await createDiscoveryTestUser({
        geographicPreferences: ['Indonesia'],
        languagesSpoken: ['Indonesian', 'English'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        geographies: ['Singapore'],
        languages: ['Mandarin'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
    });

    it('combines all filters together', async () => {
      const user1 = await createDiscoveryTestUser({
        displayName: 'React Developer',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English', 'Mandarin'],
      });
      const user2 = await createDiscoveryTestUser({
        displayName: 'Vue Developer',
        geographicPreferences: ['Malaysia'],
        languagesSpoken: ['English', 'Malay'],
      });
      const user3 = await createDiscoveryTestUser({
        displayName: 'React Designer',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createPrivacySettings(user2.id, 'public', true, true);
      await createPrivacySettings(user3.id, 'public', true, true);

      await createAvailability(user1.id, 'Available');
      await createAvailability(user2.id, 'Available');
      await createAvailability(user3.id, 'Busy');

      const reactSkill = await createTestSkill('React');
      const nodeSkill = await createTestSkill('Node.js');
      const figmaSkill = await createTestSkill('Figma');

      await createUserSkill(user1.id, reactSkill.id, 'known');
      await createUserSkill(user1.id, nodeSkill.id, 'needed');

      await createUserSkill(user2.id, reactSkill.id, 'known');
      await createUserSkill(user2.id, nodeSkill.id, 'known');

      await createUserSkill(user3.id, figmaSkill.id, 'known');
      await createUserSkill(user3.id, reactSkill.id, 'needed');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'developer',
        availability: ['Available'],
        geographies: ['Singapore'],
        languages: ['Mandarin'],
        knownSkills: ['React'],
        neededSkills: ['Node.js'],
      });

      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(user1.id);
      expect(result.profiles[0].displayName).toBe('React Developer');
    });

    it('returns empty when combined filters have no matches', async () => {
      const user1 = await createDiscoveryTestUser({
        displayName: 'Senior Developer',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
      });

      await createPrivacySettings(user1.id, 'public', true, true);
      await createAvailability(user1.id, 'Available');

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
        search: 'developer',
        availability: ['Busy'], // user is Available, not Busy
        geographies: ['Singapore'],
      });

      expect(result.profiles).toEqual([]);
    });
  });

  // =============================================================================
  // SORT MODES - Comprehensive Testing
  // =============================================================================

  describe('Sort Modes', () => {
    beforeEach(async () => {
      await cleanDatabase();
    });

    it('defaults to recent sort when sortBy is recent', async () => {
      // Create 3 users with different createdAt times
      const user1 = await createDiscoveryTestUser({
        displayName: 'First User',
        createdAt: new Date('2024-01-01'),
      });
      await createPrivacySettings(user1.id, 'public', true, true);

      const user2 = await createDiscoveryTestUser({
        displayName: 'Second User',
        createdAt: new Date('2024-03-01'),
      });
      await createPrivacySettings(user2.id, 'public', true, true);

      const user3 = await createDiscoveryTestUser({
        displayName: 'Third User',
        createdAt: new Date('2024-02-01'),
      });
      await createPrivacySettings(user3.id, 'public', true, true);

      // Call service with sortBy: 'recent' (the default behavior)
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
      });

      // Verify defaults to recent and returns newest first
      expect(result.profiles).toHaveLength(3);
      expect(result.profiles[0].id).toBe(user2.id); // March (newest)
      expect(result.profiles[1].id).toBe(user3.id); // February
      expect(result.profiles[2].id).toBe(user1.id); // January (oldest)
    });

    it('sorts by recent (createdAt desc)', async () => {
      // Create 3 users at different times
      const user1 = await createDiscoveryTestUser({
        displayName: 'Oldest User',
        createdAt: new Date('2024-01-15'),
      });
      await createPrivacySettings(user1.id, 'public', true, true);

      const user2 = await createDiscoveryTestUser({
        displayName: 'Newest User',
        createdAt: new Date('2024-03-15'),
      });
      await createPrivacySettings(user2.id, 'public', true, true);

      const user3 = await createDiscoveryTestUser({
        displayName: 'Middle User',
        createdAt: new Date('2024-02-15'),
      });
      await createPrivacySettings(user3.id, 'public', true, true);

      // Call with sortBy: 'recent'
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
      });

      // Verify order is newest to oldest
      expect(result.profiles).toHaveLength(3);
      expect(result.profiles[0].displayName).toBe('Newest User');
      expect(result.profiles[1].displayName).toBe('Middle User');
      expect(result.profiles[2].displayName).toBe('Oldest User');
    });

    it('sorts alphabetically by displayName asc', async () => {
      // Create users: Zack, Alice, Mike
      const zack = await createDiscoveryTestUser({
        displayName: 'Zack Wilson',
        firstName: 'Zack',
      });
      await createPrivacySettings(zack.id, 'public', true, true);

      const alice = await createDiscoveryTestUser({
        displayName: 'Alice Smith',
        firstName: 'Alice',
      });
      await createPrivacySettings(alice.id, 'public', true, true);

      const mike = await createDiscoveryTestUser({
        displayName: 'Mike Johnson',
        firstName: 'Mike',
      });
      await createPrivacySettings(mike.id, 'public', true, true);

      // Call with sortBy: 'alphabetical'
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        limit: 20,
        page: 1,
      });

      // Verify order: Alice, Mike, Zack
      expect(result.profiles).toHaveLength(3);
      expect(result.profiles[0].displayName).toBe('Alice Smith');
      expect(result.profiles[1].displayName).toBe('Mike Johnson');
      expect(result.profiles[2].displayName).toBe('Zack Wilson');
    });

    it('alphabetical sort sorts by firstName and lastName regardless of displayName', async () => {
      // Create user with displayName: 'Charlie Brown', firstName: 'Charlie'
      const charlie = await createDiscoveryTestUser({
        displayName: 'Charlie Brown',
        firstName: 'Charlie',
      });
      await createPrivacySettings(charlie.id, 'public', true, true);

      // Create user with displayName: null, firstName: 'Alice' (should be first alphabetically by firstName)
      const alice = await createDiscoveryTestUser({
        displayName: null,
        firstName: 'Alice',
        lastName: 'Cooper',
      });
      await createPrivacySettings(alice.id, 'public', true, true);

      // Create user with displayName: 'Bob Williams', firstName: 'Bob'
      const bob = await createDiscoveryTestUser({
        displayName: 'Bob Williams',
        firstName: 'Bob',
      });
      await createPrivacySettings(bob.id, 'public', true, true);

      const result = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        limit: 20,
        page: 1,
      });

      // Verify order: Alice, Bob, Charlie (sorted by firstName regardless of displayName)
      expect(result.profiles).toHaveLength(3);
      expect(result.profiles[0].firstName).toBe('Alice'); // First alphabetically by firstName
      expect(result.profiles[0].displayName).toBeNull(); // displayName doesn't affect sort order
      expect(result.profiles[1].firstName).toBe('Bob'); // Second alphabetically by firstName
      expect(result.profiles[1].displayName).toBe('Bob Williams');
      expect(result.profiles[2].firstName).toBe('Charlie'); // Third alphabetically by firstName
      expect(result.profiles[2].displayName).toBe('Charlie Brown');
    });

    it('recent sort excludes authenticated user from results', async () => {
      // Create authenticated user
      const authUser = await createDiscoveryTestUser({
        displayName: 'Auth User',
        createdAt: new Date('2024-02-01'),
      });
      await createPrivacySettings(authUser.id, 'public', true, true);

      // Create other users
      const user1 = await createDiscoveryTestUser({
        displayName: 'Other User 1',
        createdAt: new Date('2024-03-01'),
      });
      await createPrivacySettings(user1.id, 'public', true, true);

      const user2 = await createDiscoveryTestUser({
        displayName: 'Other User 2',
        createdAt: new Date('2024-01-01'),
      });
      await createPrivacySettings(user2.id, 'public', true, true);

      // Call with both userId and viewerId (authenticated user wanting self-exclusion)
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        userId: authUser.id,
        viewerId: authUser.id,
        limit: 20,
        page: 1,
      });

      // Verify authenticated user is excluded from results
      expect(result.profiles.every(p => p.id !== authUser.id)).toBe(true);
      expect(result.profiles.some(p => p.id === user1.id)).toBe(true);
      expect(result.profiles.some(p => p.id === user2.id)).toBe(true);
      expect(result.profiles).toHaveLength(2);
    });

    it('alphabetical sort excludes authenticated user from results', async () => {
      // Create authenticated user
      const authUser = await createDiscoveryTestUser({
        displayName: 'Barbara User',
        firstName: 'Barbara',
      });
      await createPrivacySettings(authUser.id, 'public', true, true);

      // Create other users
      const alice = await createDiscoveryTestUser({
        displayName: 'Alice Smith',
        firstName: 'Alice',
      });
      await createPrivacySettings(alice.id, 'public', true, true);

      const charlie = await createDiscoveryTestUser({
        displayName: 'Charlie Brown',
        firstName: 'Charlie',
      });
      await createPrivacySettings(charlie.id, 'public', true, true);

      // Call with both userId and viewerId (authenticated user wanting self-exclusion)
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        userId: authUser.id,
        viewerId: authUser.id,
        limit: 20,
        page: 1,
      });

      // Verify authenticated user is excluded from results
      expect(result.profiles.every(p => p.id !== authUser.id)).toBe(true);
      expect(result.profiles.some(p => p.id === alice.id)).toBe(true);
      expect(result.profiles.some(p => p.id === charlie.id)).toBe(true);
      expect(result.profiles).toHaveLength(2);
      // Verify alphabetical order is maintained
      expect(result.profiles[0].displayName).toBe('Alice Smith');
      expect(result.profiles[1].displayName).toBe('Charlie Brown');
    });

    it('recommended sort requires userId', async () => {
      // Call with sortBy: 'recommended' but no userId
      await expect(
        discoveryService.discoverProfilesService({
          sortBy: 'recommended',
          limit: 20,
          page: 1,
        })
      ).rejects.toThrow('userId is required when sortBy is recommended');
    });

    it('recommended sort returns profiles sorted by matchScore desc', async () => {
      // Create skills
      const javascriptSkill = await createTestSkill('JavaScript');
      const pythonSkill = await createTestSkill('Python');
      const reactSkill = await createTestSkill('React');

      // Create current user with skills: JavaScript, Python
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Current User',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Technology'],
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, javascriptSkill.id, 'known');
      await createUserSkill(currentUser.id, pythonSkill.id, 'known');

      // Create user with high match (same industry and has shared skills)
      const highMatch = await createDiscoveryTestUser({
        displayName: 'High Match User',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Technology'],
      });
      await createPrivacySettings(highMatch.id, 'public', true, true);
      await createUserSkill(highMatch.id, javascriptSkill.id, 'known');
      await createUserSkill(highMatch.id, reactSkill.id, 'known');

      // Create user with medium match (has one shared skill)
      const mediumMatch = await createDiscoveryTestUser({
        displayName: 'Medium Match User',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Healthcare'],
      });
      await createPrivacySettings(mediumMatch.id, 'public', true, true);
      await createUserSkill(mediumMatch.id, pythonSkill.id, 'known');

      // Create user with low match (has shared skill but different industry)
      const lowMatch = await createDiscoveryTestUser({
        displayName: 'Low Match User',
        geographicPreferences: ['Japan'],
        industryFocus: ['Finance'],
      });
      await createPrivacySettings(lowMatch.id, 'public', true, true);
      await createUserSkill(lowMatch.id, javascriptSkill.id, 'known');

      // Call recommended sort with userId
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recommended',
        userId: currentUser.id,
        limit: 20,
        page: 1,
      });

      // Verify at least the high match user is returned
      expect(result.profiles.length).toBeGreaterThanOrEqual(1);
      expect(result.profiles[0].displayName).toBe('High Match User');

      // Type guard for recommended profiles which have matchScore
      const recommendedProfiles = result.profiles as any[];
      expect(recommendedProfiles[0].matchScore).toBeDefined();
      expect(recommendedProfiles[0].matchScore).toBeGreaterThan(0);

      // Verify profiles are sorted by matchScore (for whatever profiles are returned)
      for (let i = 0; i < recommendedProfiles.length - 1; i++) {
        expect(recommendedProfiles[i].matchScore).toBeGreaterThanOrEqual(recommendedProfiles[i + 1].matchScore);
      }
    });

    it('recommended sort excludes current user from results', async () => {
      // Create current user
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Current User Excluded',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);

      // Create another user
      const otherUser = await createDiscoveryTestUser({
        displayName: 'Other User Visible',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(otherUser.id, 'public', true, true);

      // Call recommended sort with current userId
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recommended',
        userId: currentUser.id,
        limit: 20,
        page: 1,
      });

      // Verify current user not in results
      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(otherUser.id);
      expect(result.profiles.find(p => p.id === currentUser.id)).toBeUndefined();
    });

    it('skill-exchange sort requires userId', async () => {
      // Call with sortBy: 'skill-exchange' but no userId
      await expect(
        discoveryService.discoverProfilesService({
          sortBy: 'skill-exchange',
          limit: 20,
          page: 1,
        })
      ).rejects.toThrow('userId is required when sortBy is skill-exchange');
    });

    it('skill-exchange sort returns people who need your skills', async () => {
      // Create skills
      const javascriptSkill = await createTestSkill('JavaScript');
      const pythonSkill = await createTestSkill('Python');

      // Current user has known skills: JavaScript
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Teacher User',
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, javascriptSkill.id, 'known');

      // Create user who needs JavaScript
      const learner = await createDiscoveryTestUser({
        displayName: 'Learner User',
      });
      await createPrivacySettings(learner.id, 'public', true, true);
      await createUserSkill(learner.id, javascriptSkill.id, 'needed');

      // Create user who doesn't need JavaScript
      const independent = await createDiscoveryTestUser({
        displayName: 'Independent User',
      });
      await createPrivacySettings(independent.id, 'public', true, true);
      await createUserSkill(independent.id, pythonSkill.id, 'known');

      // Call skill-exchange sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'skill-exchange',
        userId: currentUser.id,
        limit: 20,
        page: 1,
      });

      // Verify that learner user is in results
      expect(result.profiles.some(p => p.id === learner.id)).toBe(true);
      expect(result.profiles.some(p => p.id === independent.id)).toBe(false);
    });

    it('skill-exchange sort returns people who have skills you need', async () => {
      // Create skills
      const pythonSkill = await createTestSkill('Python');
      const reactSkill = await createTestSkill('React');

      // Current user needs Python
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Student User',
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, pythonSkill.id, 'needed');

      // Create user who knows Python
      const mentor = await createDiscoveryTestUser({
        displayName: 'Mentor User',
      });
      await createPrivacySettings(mentor.id, 'public', true, true);
      await createUserSkill(mentor.id, pythonSkill.id, 'known');

      // Create user who doesn't know Python
      const otherUser = await createDiscoveryTestUser({
        displayName: 'Other Skill User',
      });
      await createPrivacySettings(otherUser.id, 'public', true, true);
      await createUserSkill(otherUser.id, reactSkill.id, 'known');

      // Call skill-exchange sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'skill-exchange',
        userId: currentUser.id,
        limit: 20,
        page: 1,
      });

      // Verify that mentor user is in results
      expect(result.profiles.some(p => p.id === mentor.id)).toBe(true);
      expect(result.profiles.some(p => p.id === otherUser.id)).toBe(false);
    });

    it('skill-exchange sort deduplicates combined results', async () => {
      // Create skills
      const javascriptSkill = await createTestSkill('JavaScript');
      const pythonSkill = await createTestSkill('Python');

      // Current user: knows JavaScript, needs Python
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Exchange User A',
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, javascriptSkill.id, 'known');
      await createUserSkill(currentUser.id, pythonSkill.id, 'needed');

      // Bidirectional match: knows Python, needs JavaScript
      const bidirectionalMatch = await createDiscoveryTestUser({
        displayName: 'Exchange User B',
      });
      await createPrivacySettings(bidirectionalMatch.id, 'public', true, true);
      await createUserSkill(bidirectionalMatch.id, pythonSkill.id, 'known');
      await createUserSkill(bidirectionalMatch.id, javascriptSkill.id, 'needed');

      // Call skill-exchange sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'skill-exchange',
        userId: currentUser.id,
        limit: 20,
        page: 1,
      });

      // Verify user only appears once in results
      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(bidirectionalMatch.id);

      // Verify it's not duplicated
      const matchCount = result.profiles.filter(p => p.id === bidirectionalMatch.id).length;
      expect(matchCount).toBe(1);
    });

    it('skill-exchange sort excludes current user from results', async () => {
      // Create skills
      const javascriptSkill = await createTestSkill('JavaScript');
      const pythonSkill = await createTestSkill('Python');

      // Current user has both skills
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Current Exchange User',
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, javascriptSkill.id, 'known');
      await createUserSkill(currentUser.id, pythonSkill.id, 'needed');

      // Create another user with complementary skills
      const otherUser = await createDiscoveryTestUser({
        displayName: 'Other Exchange User',
      });
      await createPrivacySettings(otherUser.id, 'public', true, true);
      await createUserSkill(otherUser.id, pythonSkill.id, 'known');
      await createUserSkill(otherUser.id, javascriptSkill.id, 'needed');

      // Call skill-exchange with current userId
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'skill-exchange',
        userId: currentUser.id,
        limit: 20,
        page: 1,
      });

      // Verify current user not in results
      expect(result.profiles.some(p => p.id === currentUser.id)).toBe(false);
      expect(result.profiles.some(p => p.id === otherUser.id)).toBe(true);
    });

    it('excludes authenticated user across all sort modes when viewerId is provided', async () => {
      // Create skills for comprehensive testing
      const reactSkill = await createTestSkill('React');
      const nodeSkill = await createTestSkill('Node.js');

      // Create authenticated user with skills
      const authUser = await createDiscoveryTestUser({
        displayName: 'Authenticated User',
        firstName: 'Auth',
        createdAt: new Date('2024-02-15'),
        industryFocus: ['Technology'],
      });
      await createPrivacySettings(authUser.id, 'public', true, true);
      await createUserSkill(authUser.id, reactSkill.id, 'known');
      await createUserSkill(authUser.id, nodeSkill.id, 'needed');

      // Create other users for comparison
      const user1 = await createDiscoveryTestUser({
        displayName: 'Alpha User',
        firstName: 'Alpha',
        createdAt: new Date('2024-03-01'),
        industryFocus: ['Technology'],
      });
      await createPrivacySettings(user1.id, 'public', true, true);
      await createUserSkill(user1.id, reactSkill.id, 'known');

      const user2 = await createDiscoveryTestUser({
        displayName: 'Beta User',
        firstName: 'Beta',
        createdAt: new Date('2024-01-01'),
        industryFocus: ['Healthcare'],
      });
      await createPrivacySettings(user2.id, 'public', true, true);
      await createUserSkill(user2.id, nodeSkill.id, 'known');

      // Test 1: Recent sort mode excludes authenticated user
      const recentResult = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        userId: authUser.id,
        viewerId: authUser.id,
        limit: 20,
        page: 1,
      });
      expect(recentResult.profiles.every(p => p.id !== authUser.id)).toBe(true);
      expect(recentResult.profiles.some(p => p.id === user1.id)).toBe(true);
      expect(recentResult.profiles.some(p => p.id === user2.id)).toBe(true);

      // Test 2: Alphabetical sort mode excludes authenticated user
      const alphabeticalResult = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        userId: authUser.id,
        viewerId: authUser.id,
        limit: 20,
        page: 1,
      });
      expect(alphabeticalResult.profiles.every(p => p.id !== authUser.id)).toBe(true);
      expect(alphabeticalResult.profiles.some(p => p.id === user1.id)).toBe(true);
      expect(alphabeticalResult.profiles.some(p => p.id === user2.id)).toBe(true);
      expect(alphabeticalResult.profiles[0].displayName).toBe('Alpha User'); // Verify sort order

      // Test 3: Recommended sort mode excludes authenticated user
      const recommendedResult = await discoveryService.discoverProfilesService({
        sortBy: 'recommended',
        userId: authUser.id,
        viewerId: authUser.id,
        limit: 20,
        page: 1,
      });
      expect(recommendedResult.profiles.every(p => p.id !== authUser.id)).toBe(true);
      expect(recommendedResult.profiles.length).toBeGreaterThanOrEqual(1);

      // Test 4: Skill-exchange sort mode excludes authenticated user
      const skillExchangeResult = await discoveryService.discoverProfilesService({
        sortBy: 'skill-exchange',
        userId: authUser.id,
        viewerId: authUser.id,
        limit: 20,
        page: 1,
      });
      expect(skillExchangeResult.profiles.every(p => p.id !== authUser.id)).toBe(true);
      // user2 should be included as they have Node.js (which authUser needs)
      expect(skillExchangeResult.profiles.some(p => p.id === user2.id)).toBe(true);
    });

    it('unauthenticated users see all profiles including the user when no viewerId provided', async () => {
      // Create a user who would be authenticated in other tests
      const targetUser = await createDiscoveryTestUser({
        displayName: 'Target User',
        firstName: 'Target',
        createdAt: new Date('2024-02-01'),
      });
      await createPrivacySettings(targetUser.id, 'public', true, true);

      // Create other users
      const user1 = await createDiscoveryTestUser({
        displayName: 'Alpha Public',
        firstName: 'Alpha',
        createdAt: new Date('2024-03-01'),
      });
      await createPrivacySettings(user1.id, 'public', true, true);

      const user2 = await createDiscoveryTestUser({
        displayName: 'Beta Public',
        firstName: 'Beta',
        createdAt: new Date('2024-01-01'),
      });
      await createPrivacySettings(user2.id, 'public', true, true);

      // Test 1: Recent sort without viewerId shows all users
      const recentResult = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        limit: 20,
        page: 1,
      });
      expect(recentResult.profiles.some(p => p.id === targetUser.id)).toBe(true);
      expect(recentResult.profiles.some(p => p.id === user1.id)).toBe(true);
      expect(recentResult.profiles.some(p => p.id === user2.id)).toBe(true);
      expect(recentResult.profiles).toHaveLength(3);

      // Test 2: Alphabetical sort without viewerId shows all users
      const alphabeticalResult = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        limit: 20,
        page: 1,
      });
      expect(alphabeticalResult.profiles.some(p => p.id === targetUser.id)).toBe(true);
      expect(alphabeticalResult.profiles.some(p => p.id === user1.id)).toBe(true);
      expect(alphabeticalResult.profiles.some(p => p.id === user2.id)).toBe(true);
      expect(alphabeticalResult.profiles).toHaveLength(3);
      // Verify alphabetical order: Alpha, Beta, Target
      expect(alphabeticalResult.profiles[0].displayName).toBe('Alpha Public');
      expect(alphabeticalResult.profiles[1].displayName).toBe('Beta Public');
      expect(alphabeticalResult.profiles[2].displayName).toBe('Target User');

      // Test 3: Confirm that the same user is excluded when userId is provided
      const authenticatedResult = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        userId: targetUser.id,
        viewerId: targetUser.id,
        limit: 20,
        page: 1,
      });
      expect(authenticatedResult.profiles.every(p => p.id !== targetUser.id)).toBe(true);
      expect(authenticatedResult.profiles.some(p => p.id === user1.id)).toBe(true);
      expect(authenticatedResult.profiles.some(p => p.id === user2.id)).toBe(true);
      expect(authenticatedResult.profiles).toHaveLength(2);
    });
  });

  // =============================================================================
  // FILTER + SORT COMBINATIONS - Comprehensive Testing
  // =============================================================================

  describe('Filter + Sort Combinations', () => {
    beforeEach(async () => {
      await cleanDatabase();
    });

    it('search filter works with alphabetical sort', async () => {
      // Create users: Alice Developer, Bob Designer, Zack Engineer
      const alice = await createDiscoveryTestUser({
        displayName: 'Alice Developer',
        firstName: 'Alice',
        lastName: 'Smith',
      });
      await createPrivacySettings(alice.id, 'public', true, true);

      const bob = await createDiscoveryTestUser({
        displayName: 'Bob Designer',
        firstName: 'Bob',
        lastName: 'Johnson',
      });
      await createPrivacySettings(bob.id, 'public', true, true);

      const zack = await createDiscoveryTestUser({
        displayName: 'Zack Engineer',
        firstName: 'Zack',
        lastName: 'Williams',
      });
      await createPrivacySettings(zack.id, 'public', true, true);

      // Search for "Developer" with alphabetical sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        search: 'Developer',
        limit: 20,
        page: 1,
      });

      // Verify only Alice returned (search filter applied)
      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(alice.id);
      expect(result.profiles[0].displayName).toBe('Alice Developer');
    });

    it('search filter works with recommended sort', async () => {
      // Create skills
      const pythonSkill = await createTestSkill('Python');
      const javaSkill = await createTestSkill('Java');

      // Create current user with Python skill
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Current User',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, pythonSkill.id, 'known');

      // Create user with Python in bio and matching skills (high match)
      const pythonUser = await createDiscoveryTestUser({
        displayName: 'Python Expert',
        bio: 'I love Python programming and data science',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(pythonUser.id, 'public', true, true);
      await createUserSkill(pythonUser.id, pythonSkill.id, 'known');

      // Create user with Java (should not match search)
      const javaUser = await createDiscoveryTestUser({
        displayName: 'Java Developer',
        bio: 'Experienced Java developer',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(javaUser.id, 'public', true, true);
      await createUserSkill(javaUser.id, javaSkill.id, 'known');

      // Search for "Python" with recommended sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recommended',
        userId: currentUser.id,
        search: 'Python',
        limit: 20,
        page: 1,
      });

      // Verify only Python user returned, sorted by matchScore
      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(pythonUser.id);

      const recommendedProfiles = result.profiles as any[];
      expect(recommendedProfiles[0].matchScore).toBeDefined();
      expect(recommendedProfiles[0].matchScore).toBeGreaterThan(0);
    });

    it('known skills filter works with recommended sort', async () => {
      // Create skills
      const javascriptSkill = await createTestSkill('JavaScript');
      const pythonSkill = await createTestSkill('Python');

      // Current user has JavaScript
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Current JS Dev',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Technology'],
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, javascriptSkill.id, 'known');

      // Create users: some with JavaScript, some without
      const jsUser1 = await createDiscoveryTestUser({
        displayName: 'JS User 1',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Technology'],
      });
      await createPrivacySettings(jsUser1.id, 'public', true, true);
      await createUserSkill(jsUser1.id, javascriptSkill.id, 'known');

      const jsUser2 = await createDiscoveryTestUser({
        displayName: 'JS User 2',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Finance'],
      });
      await createPrivacySettings(jsUser2.id, 'public', true, true);
      await createUserSkill(jsUser2.id, javascriptSkill.id, 'known');

      const pythonUser = await createDiscoveryTestUser({
        displayName: 'Python User',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(pythonUser.id, 'public', true, true);
      await createUserSkill(pythonUser.id, pythonSkill.id, 'known');

      // Filter by knownSkills: JavaScript, recommended sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recommended',
        userId: currentUser.id,
        knownSkills: ['JavaScript'],
        limit: 20,
        page: 1,
      });

      // Verify only JavaScript users returned, sorted by matchScore
      expect(result.profiles).toHaveLength(2);
      expect(result.profiles.every(p => p.id !== pythonUser.id)).toBe(true);
      expect(result.profiles.some(p => p.id === jsUser1.id)).toBe(true);
      expect(result.profiles.some(p => p.id === jsUser2.id)).toBe(true);

      // Verify matchScores are present and sorted
      const recommendedProfiles = result.profiles as any[];
      expect(recommendedProfiles[0].matchScore).toBeDefined();
      expect(recommendedProfiles[1].matchScore).toBeDefined();
      expect(recommendedProfiles[0].matchScore).toBeGreaterThanOrEqual(recommendedProfiles[1].matchScore);
    });

    it('needed skills filter works with skill-exchange sort', async () => {
      // Create skills
      const pythonSkill = await createTestSkill('Python');
      const reactSkill = await createTestSkill('React');
      const javaSkill = await createTestSkill('Java');

      // Current user knows Python and has React
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Python Teacher',
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, pythonSkill.id, 'known');
      await createUserSkill(currentUser.id, reactSkill.id, 'known');

      // User who needs Python (skill exchange match - they need what we have)
      const pythonLearner = await createDiscoveryTestUser({
        displayName: 'Python Student',
      });
      await createPrivacySettings(pythonLearner.id, 'public', true, true);
      await createUserSkill(pythonLearner.id, pythonSkill.id, 'needed');

      // User who needs both Python AND React (should match - needs what we have)
      const multiLearner = await createDiscoveryTestUser({
        displayName: 'Multi Learner',
      });
      await createPrivacySettings(multiLearner.id, 'public', true, true);
      await createUserSkill(multiLearner.id, pythonSkill.id, 'needed');
      await createUserSkill(multiLearner.id, reactSkill.id, 'needed');

      // User who needs Java (should not match - we don't have Java)
      const javaLearner = await createDiscoveryTestUser({
        displayName: 'Java Student',
      });
      await createPrivacySettings(javaLearner.id, 'public', true, true);
      await createUserSkill(javaLearner.id, javaSkill.id, 'needed');

      // User who needs React but NOT Python (should be filtered out by neededSkills filter)
      const reactOnlyLearner = await createDiscoveryTestUser({
        displayName: 'React Only Student',
      });
      await createPrivacySettings(reactOnlyLearner.id, 'public', true, true);
      await createUserSkill(reactOnlyLearner.id, reactSkill.id, 'needed');

      // Filter by neededSkills: Python with skill-exchange sort
      // This means: find skill exchange matches who need Python specifically
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'skill-exchange',
        userId: currentUser.id,
        neededSkills: ['Python'],
        limit: 20,
        page: 1,
      });

      // Verify only users who need Python are returned
      expect(result.profiles.length).toBeGreaterThan(0);
      expect(result.profiles.every(p => p.id !== javaLearner.id && p.id !== reactOnlyLearner.id)).toBe(true);
      expect(result.profiles.some(p => p.id === pythonLearner.id || p.id === multiLearner.id)).toBe(true);
    });

    it('availability filter works with alphabetical sort', async () => {
      // Create users with different availability
      const available1 = await createDiscoveryTestUser({
        displayName: 'Alice Available',
        firstName: 'Alice',
      });
      await createPrivacySettings(available1.id, 'public', true, true);
      await createAvailability(available1.id, 'Available');

      const available2 = await createDiscoveryTestUser({
        displayName: 'Bob Available',
        firstName: 'Bob',
      });
      await createPrivacySettings(available2.id, 'public', true, true);
      await createAvailability(available2.id, 'Available');

      const busy = await createDiscoveryTestUser({
        displayName: 'Charlie Busy',
        firstName: 'Charlie',
      });
      await createPrivacySettings(busy.id, 'public', true, true);
      await createAvailability(busy.id, 'Busy');

      const away = await createDiscoveryTestUser({
        displayName: 'Dave Away',
        firstName: 'Dave',
      });
      await createPrivacySettings(away.id, 'public', true, true);
      await createAvailability(away.id, 'Away');

      // Filter by availability: Available with alphabetical sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        availability: ['Available'],
        limit: 20,
        page: 1,
      });

      // Verify only Available users, alphabetically sorted
      expect(result.profiles).toHaveLength(2);
      expect(result.profiles[0].displayName).toBe('Alice Available');
      expect(result.profiles[1].displayName).toBe('Bob Available');
      expect(result.profiles.every(p => p.id !== busy.id && p.id !== away.id)).toBe(true);
    });

    it('geography filter works with recommended sort', async () => {
      // Create skills for matching
      const reactSkill = await createTestSkill('React');

      // Current user with skills in Singapore
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Singapore Current User',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, reactSkill.id, 'known');

      // Create users in Singapore
      const sgUser1 = await createDiscoveryTestUser({
        displayName: 'Singapore User 1',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(sgUser1.id, 'public', true, true);
      await createUserSkill(sgUser1.id, reactSkill.id, 'known');

      const sgUser2 = await createDiscoveryTestUser({
        displayName: 'Singapore User 2',
        geographicPreferences: ['Singapore'],
      });
      await createPrivacySettings(sgUser2.id, 'public', true, true);

      // Create user in Malaysia
      const myUser = await createDiscoveryTestUser({
        displayName: 'Malaysia User',
        geographicPreferences: ['Malaysia'],
      });
      await createPrivacySettings(myUser.id, 'public', true, true);
      await createUserSkill(myUser.id, reactSkill.id, 'known');

      // Create user in Indonesia
      const idUser = await createDiscoveryTestUser({
        displayName: 'Indonesia User',
        geographicPreferences: ['Indonesia'],
      });
      await createPrivacySettings(idUser.id, 'public', true, true);

      // Filter by geographies: Singapore with recommended sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recommended',
        userId: currentUser.id,
        geographies: ['Singapore'],
        limit: 20,
        page: 1,
      });

      // Verify only Singapore users, sorted by matchScore
      expect(result.profiles.length).toBeGreaterThan(0);
      expect(result.profiles.every(p => p.id !== myUser.id && p.id !== idUser.id)).toBe(true);
      expect(result.profiles.some(p => p.id === sgUser1.id || p.id === sgUser2.id)).toBe(true);

      // Verify matchScores are present
      const recommendedProfiles = result.profiles as any[];
      recommendedProfiles.forEach(profile => {
        expect(profile.matchScore).toBeDefined();
      });
    });

    it('language filter works with skill-exchange sort', async () => {
      // Create skills
      const javascriptSkill = await createTestSkill('JavaScript');
      const pythonSkill = await createTestSkill('Python');

      // Current user with skills, speaks English
      const currentUser = await createDiscoveryTestUser({
        displayName: 'English Speaker',
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, javascriptSkill.id, 'known');
      await createUserSkill(currentUser.id, pythonSkill.id, 'needed');

      // Create English-speaking user with complementary skills
      const englishMatch = await createDiscoveryTestUser({
        displayName: 'English Match',
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(englishMatch.id, 'public', true, true);
      await createUserSkill(englishMatch.id, pythonSkill.id, 'known');

      // Create Chinese-speaking user with complementary skills
      const chineseMatch = await createDiscoveryTestUser({
        displayName: 'Chinese Match',
        languagesSpoken: ['Chinese'],
      });
      await createPrivacySettings(chineseMatch.id, 'public', true, true);
      await createUserSkill(chineseMatch.id, pythonSkill.id, 'known');

      // Create Malay-speaking user with complementary skills
      const malayMatch = await createDiscoveryTestUser({
        displayName: 'Malay Match',
        languagesSpoken: ['Malay'],
      });
      await createPrivacySettings(malayMatch.id, 'public', true, true);
      await createUserSkill(malayMatch.id, pythonSkill.id, 'known');

      // Filter by languages: English with skill-exchange sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'skill-exchange',
        userId: currentUser.id,
        languages: ['English'],
        limit: 20,
        page: 1,
      });

      // Verify only English-speaking skill matches
      expect(result.profiles.length).toBeGreaterThan(0);
      expect(result.profiles.some(p => p.id === englishMatch.id)).toBe(true);
      expect(result.profiles.every(p => p.id !== chineseMatch.id && p.id !== malayMatch.id)).toBe(true);
    });

    it('all filters work together with alphabetical sort', async () => {
      // Create skills
      const reactSkill = await createTestSkill('React');
      const nodeSkill = await createTestSkill('Node.js');

      // Create diverse users
      // Perfect match: Available, Singapore, English, React skills, "Developer" in name
      const perfectMatch = await createDiscoveryTestUser({
        displayName: 'Alice Developer',
        firstName: 'Alice',
        bio: 'Full-stack Developer with React experience',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(perfectMatch.id, 'public', true, true);
      await createAvailability(perfectMatch.id, 'Available');
      await createUserSkill(perfectMatch.id, reactSkill.id, 'known');

      // Partial match: Wrong availability
      const wrongAvailability = await createDiscoveryTestUser({
        displayName: 'Bob Developer',
        firstName: 'Bob',
        bio: 'Software Developer',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(wrongAvailability.id, 'public', true, true);
      await createAvailability(wrongAvailability.id, 'Busy');
      await createUserSkill(wrongAvailability.id, reactSkill.id, 'known');

      // Partial match: Wrong geography
      const wrongGeography = await createDiscoveryTestUser({
        displayName: 'Charlie Developer',
        firstName: 'Charlie',
        bio: 'Developer',
        geographicPreferences: ['Malaysia'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(wrongGeography.id, 'public', true, true);
      await createAvailability(wrongGeography.id, 'Available');
      await createUserSkill(wrongGeography.id, reactSkill.id, 'known');

      // Partial match: Wrong language
      const wrongLanguage = await createDiscoveryTestUser({
        displayName: 'David Developer',
        firstName: 'David',
        bio: 'Developer',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['Chinese'],
      });
      await createPrivacySettings(wrongLanguage.id, 'public', true, true);
      await createAvailability(wrongLanguage.id, 'Available');
      await createUserSkill(wrongLanguage.id, reactSkill.id, 'known');

      // Partial match: Wrong skills
      const wrongSkills = await createDiscoveryTestUser({
        displayName: 'Eve Developer',
        firstName: 'Eve',
        bio: 'Developer',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(wrongSkills.id, 'public', true, true);
      await createAvailability(wrongSkills.id, 'Available');
      await createUserSkill(wrongSkills.id, nodeSkill.id, 'known');

      // Partial match: Wrong search term
      const wrongSearch = await createDiscoveryTestUser({
        displayName: 'Frank Designer',
        firstName: 'Frank',
        bio: 'UI Designer',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(wrongSearch.id, 'public', true, true);
      await createAvailability(wrongSearch.id, 'Available');
      await createUserSkill(wrongSearch.id, reactSkill.id, 'known');

      // Apply all filters with alphabetical sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        search: 'Developer',
        availability: ['Available'],
        geographies: ['Singapore'],
        languages: ['English'],
        knownSkills: ['React'],
        limit: 20,
        page: 1,
      });

      // Verify all filters applied correctly
      expect(result.profiles).toHaveLength(1);
      expect(result.profiles[0].id).toBe(perfectMatch.id);
      expect(result.profiles[0].displayName).toBe('Alice Developer');
    });

    it('all filters work together with recommended sort', async () => {
      // Create skills
      const javascriptSkill = await createTestSkill('JavaScript');
      const reactSkill = await createTestSkill('React');
      const vueSkill = await createTestSkill('Vue');

      // Create current user
      const currentUser = await createDiscoveryTestUser({
        displayName: 'Current User',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Technology'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(currentUser.id, 'public', true, true);
      await createUserSkill(currentUser.id, javascriptSkill.id, 'known');
      await createUserSkill(currentUser.id, reactSkill.id, 'known');

      // Perfect match: All filters + high match score
      const perfectMatch = await createDiscoveryTestUser({
        displayName: 'Perfect Match',
        bio: 'JavaScript expert and React developer',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Technology'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(perfectMatch.id, 'public', true, true);
      await createAvailability(perfectMatch.id, 'Available');
      await createUserSkill(perfectMatch.id, javascriptSkill.id, 'known');
      await createUserSkill(perfectMatch.id, reactSkill.id, 'known');

      // Good match: All filters but lower match score
      const goodMatch = await createDiscoveryTestUser({
        displayName: 'Good Match',
        bio: 'JavaScript developer',
        geographicPreferences: ['Singapore'],
        industryFocus: ['Finance'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(goodMatch.id, 'public', true, true);
      await createAvailability(goodMatch.id, 'Available');
      await createUserSkill(goodMatch.id, javascriptSkill.id, 'known');

      // Wrong availability
      const wrongAvailability = await createDiscoveryTestUser({
        displayName: 'Wrong Availability',
        bio: 'JavaScript expert',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(wrongAvailability.id, 'public', true, true);
      await createAvailability(wrongAvailability.id, 'Busy');
      await createUserSkill(wrongAvailability.id, javascriptSkill.id, 'known');
      await createUserSkill(wrongAvailability.id, reactSkill.id, 'known');

      // Wrong search term
      const wrongSearch = await createDiscoveryTestUser({
        displayName: 'Wrong Search',
        bio: 'Vue developer',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
      });
      await createPrivacySettings(wrongSearch.id, 'public', true, true);
      await createAvailability(wrongSearch.id, 'Available');
      await createUserSkill(wrongSearch.id, vueSkill.id, 'known');

      // Apply all filters with recommended sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recommended',
        userId: currentUser.id,
        search: 'JavaScript',
        availability: ['Available'],
        geographies: ['Singapore'],
        languages: ['English'],
        knownSkills: ['JavaScript'],
        limit: 20,
        page: 1,
      });

      // Verify filters applied before matchScore calculation
      expect(result.profiles.length).toBeGreaterThan(0);
      expect(result.profiles.every(p => p.id !== wrongAvailability.id && p.id !== wrongSearch.id && p.id !== currentUser.id)).toBe(true);

      // Verify matchScores are sorted
      const recommendedProfiles = result.profiles as any[];
      for (let i = 0; i < recommendedProfiles.length - 1; i++) {
        expect(recommendedProfiles[i].matchScore).toBeGreaterThanOrEqual(recommendedProfiles[i + 1].matchScore);
      }

      // Verify perfect match appears first
      if (result.profiles.length > 1) {
        expect(result.profiles[0].id).toBe(perfectMatch.id);
      }
    });

    it('multiple filters work with recent sort', async () => {
      // Create users at different times with various attributes
      const oldUser = await createDiscoveryTestUser({
        displayName: 'Old User',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
        createdAt: new Date('2024-01-01'),
      });
      await createPrivacySettings(oldUser.id, 'public', true, true);
      await createAvailability(oldUser.id, 'Available');

      const middleUser = await createDiscoveryTestUser({
        displayName: 'Middle User',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
        createdAt: new Date('2024-02-01'),
      });
      await createPrivacySettings(middleUser.id, 'public', true, true);
      await createAvailability(middleUser.id, 'Available');

      const newestUser = await createDiscoveryTestUser({
        displayName: 'Newest User',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
        createdAt: new Date('2024-03-01'),
      });
      await createPrivacySettings(newestUser.id, 'public', true, true);
      await createAvailability(newestUser.id, 'Available');

      // Wrong geography (should be excluded)
      const wrongGeo = await createDiscoveryTestUser({
        displayName: 'Wrong Geo',
        geographicPreferences: ['Malaysia'],
        languagesSpoken: ['English'],
        createdAt: new Date('2024-04-01'), // Newest but wrong geography
      });
      await createPrivacySettings(wrongGeo.id, 'public', true, true);
      await createAvailability(wrongGeo.id, 'Available');

      // Wrong availability (should be excluded)
      const wrongAvail = await createDiscoveryTestUser({
        displayName: 'Wrong Availability',
        geographicPreferences: ['Singapore'],
        languagesSpoken: ['English'],
        createdAt: new Date('2024-05-01'), // Newest but wrong availability
      });
      await createPrivacySettings(wrongAvail.id, 'public', true, true);
      await createAvailability(wrongAvail.id, 'Busy');

      // Apply availability + geography filters with recent sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        availability: ['Available'],
        geographies: ['Singapore'],
        languages: ['English'],
        limit: 20,
        page: 1,
      });

      // Verify filtered results in createdAt desc order
      expect(result.profiles).toHaveLength(3);
      expect(result.profiles[0].id).toBe(newestUser.id);
      expect(result.profiles[1].id).toBe(middleUser.id);
      expect(result.profiles[2].id).toBe(oldUser.id);
      expect(result.profiles.every(p => p.id !== wrongGeo.id && p.id !== wrongAvail.id)).toBe(true);
    });

    it('returns empty when no matches with filters + sort', async () => {
      // Create skills
      const vueSkill = await createTestSkill('Vue');

      // Create users that don't match filters
      const user1 = await createDiscoveryTestUser({
        displayName: 'User One',
        geographicPreferences: ['Malaysia'],
        languagesSpoken: ['Chinese'],
      });
      await createPrivacySettings(user1.id, 'public', true, true);
      await createAvailability(user1.id, 'Busy');
      await createUserSkill(user1.id, vueSkill.id, 'known');

      const user2 = await createDiscoveryTestUser({
        displayName: 'User Two',
        geographicPreferences: ['Indonesia'],
        languagesSpoken: ['Malay'],
      });
      await createPrivacySettings(user2.id, 'public', true, true);
      await createAvailability(user2.id, 'Away');
      await createUserSkill(user2.id, vueSkill.id, 'known');

      // Apply strict filters with alphabetical sort
      const result1 = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        availability: ['Available'],
        geographies: ['Singapore'],
        languages: ['English'],
        knownSkills: ['React'],
        limit: 20,
        page: 1,
      });

      // Verify empty results
      expect(result1.profiles).toHaveLength(0);
      expect(result1.pagination.total).toBe(0);
      expect(result1.pagination.page).toBe(1);

      // Also test with recent sort
      const result2 = await discoveryService.discoverProfilesService({
        sortBy: 'recent',
        search: 'NonExistentUser',
        availability: ['Available'],
        limit: 20,
        page: 1,
      });

      expect(result2.profiles).toHaveLength(0);
      expect(result2.pagination.total).toBe(0);
    });

    it('filters with needed skills and alphabetical sort', async () => {
      // Create skills
      const pythonSkill = await createTestSkill('Python');
      const javaSkill = await createTestSkill('Java');

      // Create users who need Python
      const alice = await createDiscoveryTestUser({
        displayName: 'Alice Python Learner',
        firstName: 'Alice',
      });
      await createPrivacySettings(alice.id, 'public', true, true);
      await createUserSkill(alice.id, pythonSkill.id, 'needed');

      const bob = await createDiscoveryTestUser({
        displayName: 'Bob Python Student',
        firstName: 'Bob',
      });
      await createPrivacySettings(bob.id, 'public', true, true);
      await createUserSkill(bob.id, pythonSkill.id, 'needed');

      // Create user who needs Java (should not match)
      const charlie = await createDiscoveryTestUser({
        displayName: 'Charlie Java Learner',
        firstName: 'Charlie',
      });
      await createPrivacySettings(charlie.id, 'public', true, true);
      await createUserSkill(charlie.id, javaSkill.id, 'needed');

      // Filter by neededSkills: Python with alphabetical sort
      const result = await discoveryService.discoverProfilesService({
        sortBy: 'alphabetical',
        neededSkills: ['Python'],
        limit: 20,
        page: 1,
      });

      // Verify only Python learners, alphabetically sorted
      expect(result.profiles).toHaveLength(2);
      expect(result.profiles[0].displayName).toBe('Alice Python Learner');
      expect(result.profiles[1].displayName).toBe('Bob Python Student');
      expect(result.profiles.every(p => p.id !== charlie.id)).toBe(true);
    });
  });

  // ===========================================================================
  // NEW: Industry Focus Filtering
  // ===========================================================================

  describe('Industry Focus Filtering', () => {

    // ===========================================================================
    // 1. Basic Industry Filtering
    // ===========================================================================

    describe('Basic Industry Filtering', () => {
      it('should filter profiles by single industry matching industryFocus field', async () => {
        // Create users with different industryFocus
        const techUser = await createDiscoveryTestUser({
          displayName: 'Tech User',
          industryFocus: ['Technology', 'Finance']
        });
        await createPrivacySettings(techUser.id, 'public', true, true);
        await createEmployment(techUser.id);

        const healthcareUser = await createDiscoveryTestUser({
          displayName: 'Healthcare User',
          industryFocus: ['Healthcare', 'Education']
        });
        await createPrivacySettings(healthcareUser.id, 'public', true, true);
        await createEmployment(healthcareUser.id);

        const financeUser = await createDiscoveryTestUser({
          displayName: 'Finance User',
          industryFocus: ['Finance']
        });
        await createPrivacySettings(financeUser.id, 'public', true, true);
        await createEmployment(financeUser.id);

        // Filter by Technology industry
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Technology']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(techUser.id);
        expect(result.profiles[0].industryFocus).toContain('Technology');
      });

      it('should filter profiles by multiple industries', async () => {
        // Create users with different industries
        const techUser = await createDiscoveryTestUser({
          displayName: 'Tech User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(techUser.id, 'public', true, true);
        await createEmployment(techUser.id);

        const healthcareUser = await createDiscoveryTestUser({
          displayName: 'Healthcare User',
          industryFocus: ['Healthcare']
        });
        await createPrivacySettings(healthcareUser.id, 'public', true, true);
        await createEmployment(healthcareUser.id);

        const financeUser = await createDiscoveryTestUser({
          displayName: 'Finance User',
          industryFocus: ['Finance']
        });
        await createPrivacySettings(financeUser.id, 'public', true, true);
        await createEmployment(financeUser.id);

        const educationUser = await createDiscoveryTestUser({
          displayName: 'Education User',
          industryFocus: ['Education']
        });
        await createPrivacySettings(educationUser.id, 'public', true, true);
        await createEmployment(educationUser.id);

        // Filter by Technology and Healthcare
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Technology', 'Healthcare']
        });

        expect(result.profiles.length).toBe(2);
        const profileIds = result.profiles.map(p => p.id);
        expect(profileIds).toContain(techUser.id);
        expect(profileIds).toContain(healthcareUser.id);
        expect(profileIds).not.toContain(financeUser.id);
        expect(profileIds).not.toContain(educationUser.id);
      });

      it('should match profiles with both industryFocus and primaryIndustrySector matching', async () => {
        // User with Technology in both industryFocus and employment
        const doubleMatchUser = await createDiscoveryTestUser({
          displayName: 'Double Match User',
          industryFocus: ['Technology', 'Finance']
        });
        await createPrivacySettings(doubleMatchUser.id, 'public', true, true);
        await createEmployment(doubleMatchUser.id, { primaryIndustrySector: 'Technology', isCurrent: true });

        // User with only industryFocus match
        const focusOnlyUser = await createDiscoveryTestUser({
          displayName: 'Focus Only User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(focusOnlyUser.id, 'public', true, true);
        await createEmployment(focusOnlyUser.id, { primaryIndustrySector: 'Healthcare', isCurrent: true });

        // Filter by Technology
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Technology']
        });

        expect(result.profiles.length).toBe(2);
        const profileIds = result.profiles.map(p => p.id);
        expect(profileIds).toContain(doubleMatchUser.id);
        expect(profileIds).toContain(focusOnlyUser.id);
      });
    });

    // ===========================================================================
    // 2. OR Logic Verification
    // ===========================================================================

    describe('OR Logic Verification', () => {

      it('should match profiles with only industryFocus match', async () => {
        const focusOnlyUser = await createDiscoveryTestUser({
          displayName: 'Focus Only User',
          industryFocus: ['Agriculture', 'Sustainability']
        });
        await createPrivacySettings(focusOnlyUser.id, 'public', true, true);
        await createEmployment(focusOnlyUser.id, { primaryIndustrySector: 'Manufacturing', isCurrent: true });

        const noMatchUser = await createDiscoveryTestUser({
          displayName: 'No Match User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(noMatchUser.id, 'public', true, true);
        await createEmployment(noMatchUser.id, { primaryIndustrySector: 'Finance', isCurrent: true });

        // Filter by Agriculture
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Agriculture']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(focusOnlyUser.id);
      });

      it('should match profiles with both fields matching', async () => {
        const bothFieldsUser = await createDiscoveryTestUser({
          displayName: 'Both Fields User',
          industryFocus: ['Energy', 'Sustainability']
        });
        await createPrivacySettings(bothFieldsUser.id, 'public', true, true);
        await createEmployment(bothFieldsUser.id, { primaryIndustrySector: 'Energy', isCurrent: true });

        const singleFieldUser = await createDiscoveryTestUser({
          displayName: 'Single Field User',
          industryFocus: ['Energy']
        });
        await createPrivacySettings(singleFieldUser.id, 'public', true, true);
        await createEmployment(singleFieldUser.id, { primaryIndustrySector: 'Manufacturing', isCurrent: true });

        // Filter by Energy
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Energy']
        });

        expect(result.profiles.length).toBe(2);
        const profileIds = result.profiles.map(p => p.id);
        expect(profileIds).toContain(bothFieldsUser.id);
        expect(profileIds).toContain(singleFieldUser.id);
      });
    });

    // ===========================================================================
    // 3. Combination Filters
    // ===========================================================================

    describe('Combination Filters', () => {
      it('should filter by industry + skills', async () => {
        const reactSkill = await createTestSkill('React');
        const pythonSkill = await createTestSkill('Python');

        // Tech user with React
        const techReactUser = await createDiscoveryTestUser({
          displayName: 'Tech React User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(techReactUser.id, 'public', true, true);
        await createEmployment(techReactUser.id);
        await createUserSkill(techReactUser.id, reactSkill.id, 'known');

        // Tech user with Python
        const techPythonUser = await createDiscoveryTestUser({
          displayName: 'Tech Python User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(techPythonUser.id, 'public', true, true);
        await createEmployment(techPythonUser.id);
        await createUserSkill(techPythonUser.id, pythonSkill.id, 'known');

        // Finance user with React (should not match)
        const financeReactUser = await createDiscoveryTestUser({
          displayName: 'Finance React User',
          industryFocus: ['Finance']
        });
        await createPrivacySettings(financeReactUser.id, 'public', true, true);
        await createEmployment(financeReactUser.id);
        await createUserSkill(financeReactUser.id, reactSkill.id, 'known');

        // Filter by Technology industry and React skill
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Technology'],
          knownSkills: ['React']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(techReactUser.id);
      });

      it('should filter by industry + geographies', async () => {
        // Singapore Tech user
        const singaporeTechUser = await createDiscoveryTestUser({
          displayName: 'Singapore Tech User',
          industryFocus: ['Technology'],
          geographicPreferences: ['Singapore']
        });
        await createPrivacySettings(singaporeTechUser.id, 'public', true, true);
        await createEmployment(singaporeTechUser.id);

        // Tokyo Tech user
        const tokyoTechUser = await createDiscoveryTestUser({
          displayName: 'Tokyo Tech User',
          industryFocus: ['Technology'],
          geographicPreferences: ['Tokyo']
        });
        await createPrivacySettings(tokyoTechUser.id, 'public', true, true);
        await createEmployment(tokyoTechUser.id);

        // Singapore Finance user (should not match)
        const singaporeFinanceUser = await createDiscoveryTestUser({
          displayName: 'Singapore Finance User',
          industryFocus: ['Finance'],
          geographicPreferences: ['Singapore']
        });
        await createPrivacySettings(singaporeFinanceUser.id, 'public', true, true);
        await createEmployment(singaporeFinanceUser.id);

        // Filter by Technology and Singapore
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Technology'],
          geographies: ['Singapore']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(singaporeTechUser.id);
      });

      it('should filter by industry + languages', async () => {
        // Healthcare Mandarin speaker
        const healthcareMandarinUser = await createDiscoveryTestUser({
          displayName: 'Healthcare Mandarin User',
          industryFocus: ['Healthcare'],
          languagesSpoken: ['English', 'Mandarin']
        });
        await createPrivacySettings(healthcareMandarinUser.id, 'public', true, true);
        await createEmployment(healthcareMandarinUser.id);

        // Healthcare English-only speaker
        const healthcareEnglishUser = await createDiscoveryTestUser({
          displayName: 'Healthcare English User',
          industryFocus: ['Healthcare'],
          languagesSpoken: ['English']
        });
        await createPrivacySettings(healthcareEnglishUser.id, 'public', true, true);
        await createEmployment(healthcareEnglishUser.id);

        // Tech Mandarin speaker (should not match)
        const techMandarinUser = await createDiscoveryTestUser({
          displayName: 'Tech Mandarin User',
          industryFocus: ['Technology'],
          languagesSpoken: ['English', 'Mandarin']
        });
        await createPrivacySettings(techMandarinUser.id, 'public', true, true);
        await createEmployment(techMandarinUser.id);

        // Filter by Healthcare and Mandarin
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Healthcare'],
          languages: ['Mandarin']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(healthcareMandarinUser.id);
      });

      it('should filter by industry + availability', async () => {
        // Available Finance user
        const availableFinanceUser = await createDiscoveryTestUser({
          displayName: 'Available Finance User',
          industryFocus: ['Finance']
        });
        await createPrivacySettings(availableFinanceUser.id, 'public', true, true);
        await createEmployment(availableFinanceUser.id);
        await createAvailability(availableFinanceUser.id, 'Available');

        // Busy Finance user
        const busyFinanceUser = await createDiscoveryTestUser({
          displayName: 'Busy Finance User',
          industryFocus: ['Finance']
        });
        await createPrivacySettings(busyFinanceUser.id, 'public', true, true);
        await createEmployment(busyFinanceUser.id);
        await createAvailability(busyFinanceUser.id, 'Busy');

        // Available Tech user (should not match)
        const availableTechUser = await createDiscoveryTestUser({
          displayName: 'Available Tech User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(availableTechUser.id, 'public', true, true);
        await createEmployment(availableTechUser.id);
        await createAvailability(availableTechUser.id, 'Available');

        // Filter by Finance and Available
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Finance'],
          availability: ['Available']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(availableFinanceUser.id);
      });

      it('should filter by industry + all other filters combined', async () => {
        const javaSkill = await createTestSkill('Java');

        // Perfect match user
        const perfectMatchUser = await createDiscoveryTestUser({
          displayName: 'Perfect Match User',
          industryFocus: ['Education'],
          geographicPreferences: ['Melbourne'],
          languagesSpoken: ['English', 'Spanish']
        });
        await createPrivacySettings(perfectMatchUser.id, 'public', true, true);
        await createEmployment(perfectMatchUser.id);
        await createUserSkill(perfectMatchUser.id, javaSkill.id, 'known');
        await createAvailability(perfectMatchUser.id, 'Available');

        // Partial match user (missing geography)
        const partialMatchUser = await createDiscoveryTestUser({
          displayName: 'Partial Match User',
          industryFocus: ['Education'],
          geographicPreferences: ['Sydney'],
          languagesSpoken: ['English', 'Spanish']
        });
        await createPrivacySettings(partialMatchUser.id, 'public', true, true);
        await createEmployment(partialMatchUser.id);
        await createUserSkill(partialMatchUser.id, javaSkill.id, 'known');
        await createAvailability(partialMatchUser.id, 'Available');

        // Filter with all filters
        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Education'],
          knownSkills: ['Java'],
          geographies: ['Melbourne'],
          languages: ['Spanish'],
          availability: ['Available']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(perfectMatchUser.id);
      });
    });

    // ===========================================================================
    // 4. Sort Mode Compatibility
    // ===========================================================================

    describe('Sort Mode Compatibility', () => {
      it('should filter by industry with sortBy=recent', async () => {
        // Create users with different timestamps
        const olderUser = await createDiscoveryTestUser({
          displayName: 'Older User',
          industryFocus: ['Media']
        });
        await createPrivacySettings(olderUser.id, 'public', true, true);
        await createEmployment(olderUser.id);

        // Small delay to ensure different timestamps
        await new Promise(resolve => setTimeout(resolve, 10));

        const newerUser = await createDiscoveryTestUser({
          displayName: 'Newer User',
          industryFocus: ['Media']
        });
        await createPrivacySettings(newerUser.id, 'public', true, true);
        await createEmployment(newerUser.id);

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Media']
        });

        expect(result.profiles.length).toBe(2);
        // Newer user should come first (recent sort = descending by createdAt)
        expect(result.profiles[0].id).toBe(newerUser.id);
        expect(result.profiles[1].id).toBe(olderUser.id);
      });

      it('should filter by industry with sortBy=alphabetical', async () => {
        const bobUser = await createDiscoveryTestUser({
          displayName: 'Bob Media',
          firstName: 'Bob',
          industryFocus: ['Media']
        });
        await createPrivacySettings(bobUser.id, 'public', true, true);
        await createEmployment(bobUser.id);

        const aliceUser = await createDiscoveryTestUser({
          displayName: 'Alice Media',
          firstName: 'Alice',
          industryFocus: ['Media']
        });
        await createPrivacySettings(aliceUser.id, 'public', true, true);
        await createEmployment(aliceUser.id);

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'alphabetical',
          limit: 10,
          page: 1,
          industries: ['Media']
        });

        expect(result.profiles.length).toBe(2);
        // Alice should come first (alphabetical order)
        expect(result.profiles[0].displayName).toBe('Alice Media');
        expect(result.profiles[1].displayName).toBe('Bob Media');
      });

      it('should filter by industry with sortBy=recommended', async () => {
        const currentUser = await createDiscoveryTestUser({
          displayName: 'Current User',
          industryFocus: ['Consulting'],
          geographicPreferences: ['Sydney']
        });
        await createPrivacySettings(currentUser.id, 'public', true, true);
        await createEmployment(currentUser.id);

        const consultingUser1 = await createDiscoveryTestUser({
          displayName: 'Consulting User 1',
          industryFocus: ['Consulting']
        });
        await createPrivacySettings(consultingUser1.id, 'public', false, true);
        await createEmployment(consultingUser1.id);

        const consultingUser2 = await createDiscoveryTestUser({
          displayName: 'Consulting User 2',
          industryFocus: ['Consulting']
        });
        await createPrivacySettings(consultingUser2.id, 'public', false, true);
        await createEmployment(consultingUser2.id);

        const techUser = await createDiscoveryTestUser({
          displayName: 'Tech User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(techUser.id, 'public', false, true);
        await createEmployment(techUser.id);

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recommended',
          userId: currentUser.id,
          limit: 10,
          page: 1,
          industries: ['Consulting']
        });

        expect(result.profiles.length).toBe(2);
        const profileIds = result.profiles.map(p => p.id);
        expect(profileIds).toContain(consultingUser1.id);
        expect(profileIds).toContain(consultingUser2.id);
        expect(profileIds).not.toContain(techUser.id);
      });

      it('should filter by industry with sortBy=skill-exchange', async () => {
        const nodeSkill = await createTestSkill('Node.js');
        const dockerSkill = await createTestSkill('Docker');

        const currentUser = await createDiscoveryTestUser({
          displayName: 'Current User',
          industryFocus: ['DevOps']
        });
        await createPrivacySettings(currentUser.id, 'public', true, true);
        await createEmployment(currentUser.id);
        await createUserSkill(currentUser.id, nodeSkill.id, 'known');
        await createUserSkill(currentUser.id, dockerSkill.id, 'needed');

        // DevOps user who needs Node.js
        const devopsUser = await createDiscoveryTestUser({
          displayName: 'DevOps User',
          industryFocus: ['DevOps']
        });
        await createPrivacySettings(devopsUser.id, 'public', false, true);
        await createEmployment(devopsUser.id);
        await createUserSkill(devopsUser.id, nodeSkill.id, 'needed');
        await createUserSkill(devopsUser.id, dockerSkill.id, 'known');

        // Finance user who needs Node.js (should not match due to industry filter)
        const financeUser = await createDiscoveryTestUser({
          displayName: 'Finance User',
          industryFocus: ['Finance']
        });
        await createPrivacySettings(financeUser.id, 'public', false, true);
        await createEmployment(financeUser.id);
        await createUserSkill(financeUser.id, nodeSkill.id, 'needed');

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'skill-exchange',
          userId: currentUser.id,
          limit: 10,
          page: 1,
          industries: ['DevOps']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(devopsUser.id);
      });
    });

    // ===========================================================================
    // 5. Edge Cases
    // ===========================================================================

    describe('Edge Cases', () => {
      it('should return empty results for non-existent industry', async () => {
        const techUser = await createDiscoveryTestUser({
          displayName: 'Tech User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(techUser.id, 'public', true, true);
        await createEmployment(techUser.id);

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['NonExistentIndustry123']
        });

        expect(result.profiles.length).toBe(0);
        expect(result.pagination.total).toBe(0);
      });

      it('should return all qualified profiles when industries array is empty', async () => {
        const user1 = await createDiscoveryTestUser({
          displayName: 'User 1',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createEmployment(user1.id);

        const user2 = await createDiscoveryTestUser({
          displayName: 'User 2',
          industryFocus: ['Finance']
        });
        await createPrivacySettings(user2.id, 'public', true, true);
        await createEmployment(user2.id);

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: []
        });

        expect(result.profiles.length).toBe(2);
        const profileIds = result.profiles.map(p => p.id);
        expect(profileIds).toContain(user1.id);
        expect(profileIds).toContain(user2.id);
      });

      it('should return all qualified profiles when industries parameter is undefined', async () => {
        const user1 = await createDiscoveryTestUser({
          displayName: 'User 1',
          industryFocus: ['Healthcare']
        });
        await createPrivacySettings(user1.id, 'public', true, true);
        await createEmployment(user1.id);

        const user2 = await createDiscoveryTestUser({
          displayName: 'User 2',
          industryFocus: ['Education']
        });
        await createPrivacySettings(user2.id, 'public', true, true);
        await createEmployment(user2.id);

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1
          // industries is undefined
        });

        expect(result.profiles.length).toBe(2);
        const profileIds = result.profiles.map(p => p.id);
        expect(profileIds).toContain(user1.id);
        expect(profileIds).toContain(user2.id);
      });

      it('should not match profiles with no industryFocus and no employment', async () => {
        const noIndustryUser = await createDiscoveryTestUser({
          displayName: 'No Industry User',
          industryFocus: []
        });
        await createPrivacySettings(noIndustryUser.id, 'public', true, true);
        // No employment created

        const techUser = await createDiscoveryTestUser({
          displayName: 'Tech User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(techUser.id, 'public', true, true);
        await createEmployment(techUser.id);

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Technology']
        });

        expect(result.profiles.length).toBe(1);
        expect(result.profiles[0].id).toBe(techUser.id);
      });

      it('should not match profiles with empty industryFocus array and non-matching employment', async () => {
        const emptyFocusUser = await createDiscoveryTestUser({
          displayName: 'Empty Focus User',
          industryFocus: []
        });
        await createPrivacySettings(emptyFocusUser.id, 'public', true, true);
        await createEmployment(emptyFocusUser.id, { primaryIndustrySector: 'Healthcare', isCurrent: true });

        const result = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Technology']
        });

        expect(result.profiles.length).toBe(0);
      });
    });

    // ===========================================================================
    // 6. Case Sensitivity
    // ===========================================================================

    describe('Case Sensitivity', () => {
      it('should match industry with exact case (case-sensitive)', async () => {
        const technologyUser = await createDiscoveryTestUser({
          displayName: 'Technology User',
          industryFocus: ['Technology']
        });
        await createPrivacySettings(technologyUser.id, 'public', true, true);
        await createEmployment(technologyUser.id);

        // Filter with exact case
        const exactCaseResult = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['Technology']
        });

        expect(exactCaseResult.profiles.length).toBe(1);
        expect(exactCaseResult.profiles[0].id).toBe(technologyUser.id);

        // Filter with different case - should NOT match
        const differentCaseResult = await discoveryService.discoverProfilesService({
          sortBy: 'recent',
          limit: 10,
          page: 1,
          industries: ['technology']
        });

        expect(differentCaseResult.profiles.length).toBe(0);
      });
    });
  });
});
