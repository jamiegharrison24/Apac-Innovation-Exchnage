/**
 * Storage Types
 *
 * Types for localStorage, sessionStorage, and caching mechanisms.
 * Includes data persistence structures and cache management.
 */

import type { OnboardingStep, OnboardingPrivacyFormData } from './shared.types';

import type {
  ApiSkill,
  ApiInnovationArea,
  ApiCollaborationInterest,
} from './api.types';

// Import schema types for onboarding storage
import type { OnboardingPersonalInfoFormData } from '@/lib/schemas/personal-info';
import type { OnboardingExpertiseInterestFormData } from '@/lib/schemas/expertise-interest';
import type { OnboardingCollaborationFormData } from '@/lib/schemas/collaboration';

// ============================================
// Storage Keys
// ============================================

export const STORAGE_KEYS = {
  // Authentication
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',

  // User data
  USER_PROFILE: 'user_profile',
  USER_PREFERENCES: 'user_preferences',

  // Onboarding
  ONBOARDING_DATA: 'apac-onboarding-data',

  // Cache
  REFERENCE_DATA_CACHE: 'apac-reference-data-cache',
  API_CACHE_PREFIX: 'apac-api-cache-',
} as const;

// ============================================
// Storage Expiry Configuration
// ============================================

export const STORAGE_EXPIRY = {
  // Onboarding
  ONBOARDING_HOURS: 24,

  // Cache
  CACHE_MINUTES: 15,
  REFERENCE_DATA_MINUTES: 60,

  // Authentication
  TOKEN_DAYS: 7,
  REFRESH_TOKEN_DAYS: 30,
} as const;

// ============================================
// Onboarding Storage
// ============================================

/**
 * Onboarding data structure in localStorage
 * Matches the 4-step onboarding flow
 */
export interface OnboardingStorageData {
  // Step 1: Personal Information
  personalInformation?: Partial<OnboardingPersonalInfoFormData>;

  // Step 2: Expertise & Interest
  expertiseInterest?: Partial<OnboardingExpertiseInterestFormData>;

  // Step 3: Collaboration (optional step)
  collaboration?: Partial<OnboardingCollaborationFormData>;

  // Step 4: Privacy Settings
  privacySettings?: Partial<OnboardingPrivacyFormData>;

  // Metadata
  completedSteps: OnboardingStep[];
  lastUpdated: string;
  expiresAt: string;
}

// ============================================
// Reference Data Cache
// ============================================

/**
 * Cache for API reference data
 * Reduces unnecessary API calls for static data
 */
export interface ReferenceDataCache {
  skills: CachedData<ApiSkill[]> | null;
  innovationAreas: CachedData<ApiInnovationArea[]> | null;
  collaborationInterests: CachedData<ApiCollaborationInterest[]> | null;
}

/**
 * Wrapper for cached data with expiry
 */
export interface CachedData<T> {
  data: T;
  timestamp: string;
  expiresAt: string;
}

// ============================================
// User Preferences Storage
// ============================================

export interface UserPreferencesStorage {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    inApp: boolean;
  };
  display: {
    compactMode: boolean;
    showAvatars: boolean;
    animationsEnabled: boolean;
  };
}

// ============================================
// Session Storage Types
// ============================================

export interface SessionData {
  sessionId: string;
  userId: string;
  startTime: string;
  lastActivity: string;
  deviceInfo?: {
    userAgent: string;
    platform: string;
    language: string;
  };
}

// ============================================
// API Cache Types
// ============================================

export interface ApiCacheEntry<T = unknown> {
  url: string;
  method: string;
  data: T;
  timestamp: string;
  expiresAt: string;
  etag?: string;
}

// ============================================
// Storage Utilities
// ============================================

/**
 * Options for storage operations
 */
export interface StorageOptions {
  encrypt?: boolean;
  compress?: boolean;
  expiryMinutes?: number;
}

/**
 * Result of storage operations
 */
export interface StorageResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================
// Type Guards
// ============================================

export function isCachedData<T>(value: unknown): value is CachedData<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    'timestamp' in value &&
    'expiresAt' in value
  );
}

export function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date();
}

// ============================================
// Storage Migration Types
// ============================================

/**
 * For handling storage schema migrations
 */
export interface StorageMigration {
  version: number;
  migrate: (oldData: unknown) => unknown;
  description: string;
}

export interface StorageSchema {
  version: number;
  migrations: StorageMigration[];
}
