import { Prisma } from '@prisma/client';
import prisma from '../prisma/client';
import { PaginationMetadata } from '../types/profile';

/**
 * Builds pagination metadata for discovery endpoints
 *
 * @param page - Current page number (1-indexed)
 * @param limit - Number of items per page
 * @param whereClause - Prisma where clause for counting total matching records
 * @returns PaginationMetadata object with all pagination fields
 */
export async function buildPaginationMetadata(
  page: number,
  limit: number,
  whereClause: Prisma.UserWhereInput
): Promise<PaginationMetadata> {
  const total = await prisma.user.count({ where: whereClause });
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

/**
 * Validates and normalizes pagination parameters
 *
 * @param page - Raw page parameter (may be undefined or invalid)
 * @param limit - Raw limit parameter (may be undefined or invalid)
 * @param defaultLimit - Default limit to use if not provided
 * @param maxLimit - Maximum allowed limit
 * @returns Normalized pagination parameters
 */
export function normalizePaginationParams(
  page?: number | string,
  limit?: number | string,
  defaultLimit: number = 20,
  maxLimit: number = 100
): { page: number; limit: number } {
  const normalizedPage = Math.max(1, parseInt(String(page || 1), 10) || 1);
  const normalizedLimit = Math.min(
    maxLimit,
    Math.max(1, parseInt(String(limit || defaultLimit), 10) || defaultLimit)
  );

  return {
    page: normalizedPage,
    limit: normalizedLimit,
  };
}

/**
 * Calculates skip value for Prisma queries based on page and limit
 *
 * @param page - Current page number (1-indexed)
 * @param limit - Number of items per page
 * @returns Skip value for Prisma query
 */
export function calculateSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}
