import { getAllSkills, updateUserProfileCompletion } from '../src/modules/profile/services/profile-common.service';
import { prisma, cleanDatabase, connectDatabase, disconnectDatabase } from './utils/database-cleanup';

describe('Profile Common Service', () => {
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

  describe('getAllSkills', () => {
    it('should return all skills ordered by name', async () => {
      // Create test skills
      await prisma.skill.createMany({
        data: [
          { name: 'Zebra' },
          { name: 'Alpha' },
          { name: 'Mike' },
        ],
      });

      const skills = await getAllSkills();

      expect(skills).toHaveLength(3);
      expect(skills[0].name).toBe('Alpha');
      expect(skills[1].name).toBe('Mike');
      expect(skills[2].name).toBe('Zebra');
    });

    it('should return empty array when no skills exist', async () => {
      const skills = await getAllSkills();
      expect(skills).toEqual([]);
    });
  });

  describe('updateUserProfileCompletion', () => {
    it('should return 0 for non-existent user', async () => {
      // Test line 26: if (!user) return 0;
      const completion = await updateUserProfileCompletion('non-existent-user-id');
      expect(completion).toBe(0);
    });

    it('should calculate and update profile completion percentage', async () => {
      // Create a user with some profile data
      const user = await prisma.user.create({
        data: {
          email: `test-${Date.now()}@example.com`,
          password: 'hashedpassword',
          emailVerified: true,
          firstName: 'Test',
          lastName: 'User',
          displayName: 'Test User',
        },
      });

      const completion = await updateUserProfileCompletion(user.id);

      // Verify completion was calculated
      expect(completion).toBeGreaterThan(0);
      expect(completion).toBeLessThanOrEqual(100);

      // Verify user record was updated
      const updatedUser = await prisma.user.findUnique({
        where: { id: user.id },
      });

      expect(updatedUser?.profileCompletionPercentage).toBe(completion);
    });
  });
});
