/**
 * Profile Discovery Types
 *
 * Types for public profile pages and discovery features.
 */

import { ApiUserProfile } from './api.types';

// ============================================
// Public Profile Types
// ============================================

export interface PublicProfile extends ApiUserProfile {
  // Additional computed or display-specific properties
  fullName: string;
  profileImageWithFallback: string;
}

// ============================================
// Profile Discovery API Response Types
// ============================================

export interface SimilarProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  geographicPreferences: string[];
  languagesSpoken: string[];
  currentEmployment: {
    company: string;
    jobTitle: string;
    location?: string;
  } | null;
  topSkills: Array<{
    id: string;
    name: string;
    type: 'known' | 'needed';
  }>;
  matchScore?: number;
  sharedSkills?: string[];
  sharedIndustries?: string[];
  privacySettings: {
    profileVisibility: 'public' | 'members' | 'private';
    showInSearch: boolean;
  } | null;
}

/**
 * Backend Skill Exchange Match Response
 * This type represents the actual structure returned by the backend API
 * for skill exchange matches (from profile-discovery.service.ts).
 *
 * The backend returns skills as simple string arrays:
 * - matchingSkills: The key skills that make this a match
 * - otherSkills: Additional context skills (complementary skills)
 */
export interface BackendSkillExchangeMatch {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  bio: string | null;
  geographicPreferences?: string[];
  languagesSpoken: string[];
  currentEmployment: {
    company: string;
    jobTitle: string;
    location?: string | null;
    primaryIndustrySector?: string | null;
  } | null;
  matchingSkills: string[]; // Primary skills for the match
  otherSkills: string[]; // Additional context skills
  privacySettings: {
    profileVisibility: 'public' | 'members' | 'private';
    showInSearch: boolean;
  } | null;
}

// ============================================
// Profile Discovery Types (Based on Backend)
// ============================================

export interface DiscoverProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  bio?: string | null;
  geographicPreferences?: string[];
  industryFocus?: string[];
  languagesSpoken: string[];
  currentEmployment: {
    company: string;
    jobTitle: string;
    location?: string | null;
    primaryIndustrySector?: string | null;
  } | null;
  skills: Array<{
    type: 'known' | 'needed';
    skill: {
      name: string;
    };
  }>;
  availability?: {
    status: 'Available' | 'Busy' | 'Away';
  } | null;
  privacySettings: {
    profileVisibility: 'public' | 'members' | 'private';
    showInSearch: boolean;
  } | null;
  // Optional for similar/skill-exchange contexts
  matchScore?: number;
  relevantSkills?: string[];
  matchingSkills?: string[]; // For skill-exchange: the key skills for the match
  otherSkills?: string[]; // For skill-exchange: additional context skills
  sharedSkills?: string[];
  sharedIndustries?: string[];
}

// ============================================
// Pagination Metadata
// ============================================

export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// ============================================
// API Response Types
// ============================================

export interface PublicProfileResponse {
  success: boolean;
  data: ApiUserProfile;
  message?: string;
}

export interface SimilarProfilesResponse {
  success: boolean;
  data: SimilarProfile[];
  pagination?: PaginationMetadata;
  message?: string;
}

export interface SkillExchangeResponse {
  success: boolean;
  data: {
    peopleWhoNeedYourSkills: BackendSkillExchangeMatch[];
    peopleWhoHaveSkillsYouNeed: BackendSkillExchangeMatch[];
  };
  pagination?: PaginationMetadata;
  message?: string;
}

export interface DiscoverProfilesResponse {
  success: boolean;
  data: DiscoverProfile[];
  pagination?: PaginationMetadata;
  message?: string;
}
