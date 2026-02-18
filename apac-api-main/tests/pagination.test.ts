import { buildPaginationMetadata, normalizePaginationParams, calculateSkip } from '../src/utils/pagination';
import { prisma, cleanDatabase, connectDatabase, disconnectDatabase } from './utils/database-cleanup';
import { Prisma } from '@prisma/client';

describe('Pagination Utils', () => {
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

  describe('buildPaginationMetadata', () => {
    it('should build correct pagination metadata with users', async () => {
      // Create 25 test users
      const users = Array.from({ length: 25 }, (_, i) => ({
        email: `user${i}@test.com`,
        password: 'hashedpassword',
        emailVerified: true,
      }));

      await prisma.user.createMany({ data: users });

      const whereClause: Prisma.UserWhereInput = { emailVerified: true };
      const metadata = await buildPaginationMetadata(1, 10, whereClause);

      expect(metadata).toEqual({
        page: 1,
        limit: 10,
        total: 25,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: false,
      });
    });

    it('should handle last page correctly', async () => {
      // Create 25 users, page 3 of 10 per page
      const users = Array.from({ length: 25 }, (_, i) => ({
        email: `user${i}@test.com`,
        password: 'hashedpassword',
        emailVerified: true,
      }));

      await prisma.user.createMany({ data: users });

      const metadata = await buildPaginationMetadata(3, 10, {});

      expect(metadata).toEqual({
        page: 3,
        limit: 10,
        total: 25,
        totalPages: 3,
        hasNextPage: false,
        hasPreviousPage: true,
      });
    });

    it('should handle middle page correctly', async () => {
      // Create 30 users, page 2 of 10 per page
      const users = Array.from({ length: 30 }, (_, i) => ({
        email: `user${i}@test.com`,
        password: 'hashedpassword',
        emailVerified: true,
      }));

      await prisma.user.createMany({ data: users });

      const metadata = await buildPaginationMetadata(2, 10, {});

      expect(metadata).toEqual({
        page: 2,
        limit: 10,
        total: 30,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      });
    });

    it('should handle empty results', async () => {
      const metadata = await buildPaginationMetadata(1, 10, { emailVerified: false });

      expect(metadata).toEqual({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });
  });

  describe('normalizePaginationParams', () => {
    it('should use defaults when no params provided', async () => {
      const result = normalizePaginationParams();
      expect(result).toEqual({ page: 1, limit: 20 });
    });

    it('should normalize valid params', async () => {
      const result = normalizePaginationParams(2, 50);
      expect(result).toEqual({ page: 2, limit: 50 });
    });

    it('should handle string params', async () => {
      const result = normalizePaginationParams('3', '15');
      expect(result).toEqual({ page: 3, limit: 15 });
    });

    it('should enforce minimum page of 1', async () => {
      // Test line 46: Math.max(1, ...)
      const result = normalizePaginationParams(0, 10);
      expect(result.page).toBe(1);
    });

    it('should enforce minimum page of 1 for negative values', async () => {
      const result = normalizePaginationParams(-5, 10);
      expect(result.page).toBe(1);
    });

    it('should enforce maximum limit', async () => {
      // Test line 47-50: Math.min(maxLimit, ...)
      const result = normalizePaginationParams(1, 200, 20, 100);
      expect(result.limit).toBe(100); // Capped at maxLimit
    });

    it('should enforce minimum limit of 1', async () => {
      const result = normalizePaginationParams(1, 0);
      // When limit is 0, parseInt returns 0, then || defaultLimit (20) is used
      expect(result.limit).toBe(20);
    });

    it('should handle invalid string params', async () => {
      // Test parseInt fallback with invalid strings
      const result = normalizePaginationParams('invalid', 'bad');
      expect(result).toEqual({ page: 1, limit: 20 });
    });

    it('should use custom default limit', async () => {
      const result = normalizePaginationParams(undefined, undefined, 50);
      expect(result.limit).toBe(50);
    });

    it('should handle undefined and use defaultLimit fallback', async () => {
      // Test line 49: || defaultLimit
      const result = normalizePaginationParams(1, undefined, 30);
      expect(result.limit).toBe(30);
    });
  });

  describe('calculateSkip', () => {
    it('should calculate skip for page 1', async () => {
      // Test line 66: (page - 1) * limit
      expect(calculateSkip(1, 10)).toBe(0);
    });

    it('should calculate skip for page 2', async () => {
      expect(calculateSkip(2, 10)).toBe(10);
    });

    it('should calculate skip for page 5 with limit 20', async () => {
      expect(calculateSkip(5, 20)).toBe(80);
    });

    it('should handle page 1 with different limits', async () => {
      expect(calculateSkip(1, 25)).toBe(0);
      expect(calculateSkip(1, 100)).toBe(0);
    });
  });
});
