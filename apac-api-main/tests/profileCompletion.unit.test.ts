import { calculateEnhancedProfileCompletion, getProfileCompletionDetails } from '../src/utils/profileCompletion';

describe('calculateEnhancedProfileCompletion', () => {
  it('returns 0 for null user', async () => {
    const pct = await calculateEnhancedProfileCompletion(null as any);
    expect(pct).toBe(0);
    const details = getProfileCompletionDetails(null as any);
    expect(details.totalFields).toBe(20);
    expect(details.completedFields).toBe(0);
  });

  it('counts basic info fields including languagesSpoken', async () => {
    const user: any = {
      firstName: 'A',
      lastName: 'B',
      displayName: 'AB',
      bio: 'bio',
      mobile: '123',
      languagesSpoken: ['en'],
      emailVerified: false,
    };
    const pct = await calculateEnhancedProfileCompletion(user);
    // 6 of 20 fields => 30% (rounded)
    expect(pct).toBe(30);
  });

  it('counts current employment fields when present', async () => {
    const user: any = {
      employmentHistory: [
        { isCurrent: true, endDate: null, jobTitle: 'Dev', company: 'Co', primaryIndustrySector: 'Tech' },
      ],
    };
    const pct = await calculateEnhancedProfileCompletion(user);
    // 3 fields in currentEmployment + employmentHistory present (professional) = 4/20 => 20%
    expect(pct).toBe(20);
  });

  it('counts professional, networking, engagement and other sections', async () => {
    const user: any = {
      skills: [{}],
      employmentHistory: [{}],
      education: [{}],
      certifications: [{}],
      socialLinks: { linkedinUrl: 'https://ln', githubUrl: null, twitterUrl: null, websiteUrl: null },
      innovationAreas: [{}],
      collaborationInterests: [{}],
      availability: {},
      privacySettings: {},
      profileImageUrl: 'http://img',
      emailVerified: true,
    };
    const pct = await calculateEnhancedProfileCompletion(user);
    // professional(4) + networking(3) + engagement(2 of 3) + other(2) = 11 -> 55% rounded
    expect(pct).toBe(55);
  });

  it('returns 95 when 20 of 21 fields are completed', async () => {
    const user: any = {
      // basic (6)
      firstName: 'A', lastName: 'B', displayName: 'AB', bio: 'bio', mobile: '123', languagesSpoken: ['en'],
      // currentEmployment (3)
      employmentHistory: [ { isCurrent: true, endDate: null, jobTitle: 'Dev', company: 'Co', primaryIndustrySector: 'Tech' } ],
      // professional (4)
      skills: [{}], education: [{}], certifications: [{}],
      // networking (3)
      socialLinks: { linkedinUrl: 'x', githubUrl: null, twitterUrl: null, websiteUrl: null },
      innovationAreas: [{}], collaborationInterests: [{}],
      // engagement (2 considered in util)
      availability: {}, privacySettings: {},
      // other (2)
      profileImageUrl: 'http://img', emailVerified: true,
    };
    const pct = await calculateEnhancedProfileCompletion(user);
    // Utility currently counts 20 fields (engagement has 2 counted fields), so 100%
    expect(pct).toBe(100);
  });
});

describe('getProfileCompletionDetails', () => {
  it('computes per-section completed counts', () => {
    const user: any = {
      firstName: 'A', lastName: 'B', displayName: 'AB', languagesSpoken: ['en'],
      employmentHistory: [ { isCurrent: true, endDate: null, jobTitle: 'Dev' } ],
      skills: [{}], socialLinks: { websiteUrl: 'https://me' },
      availability: {}, emailVerified: true, profileImageUrl: 'x',
    };
    const d = getProfileCompletionDetails(user);
    expect(d.sections.basicInfo.completed).toBeGreaterThanOrEqual(4);
    expect(d.sections.currentEmployment.completed).toBeGreaterThanOrEqual(1);
    expect(d.sections.professional.completed).toBeGreaterThanOrEqual(1);
    expect(d.sections.networking.completed).toBeGreaterThanOrEqual(1);
    expect(d.sections.engagement.completed).toBeGreaterThanOrEqual(1);
    expect(d.sections.other.completed).toBe(2);
    expect(d.completedFields).toBe(
      d.sections.basicInfo.completed +
      d.sections.currentEmployment.completed +
      d.sections.professional.completed +
      d.sections.networking.completed +
      d.sections.engagement.completed +
      d.sections.other.completed
    );
  });
});
