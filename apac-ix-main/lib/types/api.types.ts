// API Types aligned with backend

// ============================================
// Base API Response Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  profileCompletionPercentage?: number;
  [key: string]: unknown;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================
// Core Profile Types (from API)
// ============================================

export interface ApiUserProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  email: string;
  profileImageUrl: string | null;
  mobile: string | null;
  bio: string | null;
  languagesSpoken: string[];
  industryFocus: string[];
  geographicPreferences: string[];
  profileCompletionPercentage: number;
  createdAt: string;
  skills: ApiUserSkill[];
  employmentHistory: ApiEmployment[];
  education: ApiEducation[];
  certifications: ApiCertification[];
  innovationAreas: ApiUserInnovationArea[];
  collaborationInterests: ApiUserCollaborationInterest[];
  availability: ApiAvailability | null;
  privacySettings: ApiPrivacySettings | null;
  socialLinks: ApiSocialLinks | null;
  currentEmployment: {
    company: string;
    jobTitle: string;
    primaryIndustrySector: string;
  } | null;
}

// ============================================
// Employment Types
// ============================================

export interface ApiEmployment {
  id: string;
  company: string;
  jobTitle: string;
  location?: string;
  primaryIndustrySector?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  isCurrent: boolean;
  userId: string;
}

export interface ApiEmploymentRequest {
  company: string;
  jobTitle: string;
  location?: string;
  primaryIndustrySector?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  isCurrent?: boolean;
}

// ============================================
// Skills Types
// ============================================

export interface ApiSkill {
  id: string;
  name: string;
}

export interface ApiUserSkill {
  id: string;
  type: 'known' | 'needed';
  userId: string;
  skillId: string;
  skill: ApiSkill;
}

export interface ApiSkillRequest {
  skillName: string;
  type: 'known' | 'needed';
}

// Public reference data response for skills/all endpoint
export type ApiSkillsAllResponse = ApiResponse<ApiSkill[]>;

// ============================================
// Education Types
// ============================================

export interface ApiEducation {
  id: string;
  degree: string;
  institution: string;
  startDate: string;
  endDate?: string;
  description?: string;
  isCurrent?: boolean;
  userId: string;
}

export interface ApiEducationRequest {
  degree: string;
  institution: string;
  startDate: string;
  endDate?: string;
  description?: string;
  isCurrent?: boolean;
}

// ============================================
// Certification Types
// ============================================

export interface ApiCertification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  userId: string;
}

export interface ApiCertificationRequest {
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
}

// ============================================
// Social Links Types
// ============================================

export interface ApiSocialLinks {
  id?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  twitterUrl?: string;
  websiteUrl?: string;
  userId?: string;
}

export interface ApiSocialLinksRequest {
  linkedinUrl?: string;
  githubUrl?: string;
  twitterUrl?: string;
  websiteUrl?: string;
}

// ============================================
// Innovation Areas Types
// ============================================

export interface ApiInnovationArea {
  id: string;
  name: string;
  description?: string;
}

export interface ApiUserInnovationArea {
  id: string;
  userId: string;
  innovationAreaId: string;
  innovationArea: ApiInnovationArea;
}

export interface ApiInnovationAreasRequest {
  innovationAreaIds: string[];
}

// Public reference data response for innovation-areas/all endpoint
export type ApiInnovationAreasAllResponse = ApiResponse<ApiInnovationArea[]>;

// ============================================
// Collaboration Interests Types
// ============================================

export interface ApiCollaborationInterest {
  id: string;
  name: string;
  description?: string;
}

export interface ApiUserCollaborationInterest {
  id: string;
  userId: string;
  collaborationInterestId: string;
  goalDescriptor?: string;
  collaborationInterest: ApiCollaborationInterest;
}

export interface ApiCollaborationInterestsRequest {
  collaborationInterests: Array<{
    collaborationInterestId: string;
    goalDescriptor?: string;
  }>;
}

// Public reference data response for collaboration-interests/all endpoint
export type ApiCollaborationInterestsAllResponse = ApiResponse<
  ApiCollaborationInterest[]
>;

// ============================================
// Industry and Geographic Preferences Types
// ============================================

export interface ApiIndustryFocusRequest {
  industries: string[];
}

export interface ApiGeographicPreferencesRequest {
  countries: string[];
}

// ============================================
// Availability Types
// ============================================

export interface ApiAvailability {
  id: string;
  status: 'Available' | 'Busy' | 'Away';
  availableForTypes?: string[];
  timeCommitment?: string;
  preferredMeetingTimes?: string[];
  location?: 'Remote' | 'InPerson' | 'Both';
  responseTime?: string;
  nextAvailable?: string;
  userId: string;
}

export interface ApiAvailabilityRequest {
  status?: 'Available' | 'Busy' | 'Away';
  availableForTypes?: string[];
  timeCommitment?: string;
  preferredMeetingTimes?: string[];
  location?: 'Remote' | 'InPerson' | 'Both';
  responseTime?: string;
  nextAvailable?: string;
}

// ============================================
// Privacy Settings Types
// ============================================

export interface ApiPrivacySettings {
  id: string;
  profileVisibility: 'public' | 'members' | 'private';
  showInSearch: boolean;
  appearInSuggestions: boolean;
  messagingOptions: 'everyone' | 'connections' | 'off';
  newsletter: boolean;
  recommendedMatches: boolean;
  industryAlert: boolean;
  marketingEmails: boolean;
  userId: string;
}

export interface ApiPrivacySettingsRequest {
  profileVisibility?: 'public' | 'members' | 'private';
  showInSearch?: boolean;
  appearInSuggestions?: boolean;
  messagingOptions?: 'everyone' | 'connections' | 'off';
  newsletter?: boolean;
  recommendedMatches?: boolean;
  industryAlert?: boolean;
  marketingEmails?: boolean;
}

// ============================================
// Personal Info Update Request
// ============================================

export interface ApiPersonalInfoRequest {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  mobile?: string;
  bio?: string;
  languagesSpoken?: string[];
}

// ============================================
// User Status Types
// ============================================

export interface ApiUserStatus {
  id: string;
  email: string;
  isEmailVerified: boolean;
  onboardingCompleted: boolean;
  profileCompletionPercentage: number;
}

export type ApiUserStatusResponse = ApiResponse<ApiUserStatus>;

// ============================================
// Avatar Management
// ============================================

export interface ApiAvatarRequest {
  imageUrl: string;
}

export interface ApiAvatarResponse {
  id: string;
  profileImageUrl: string | null;
}

// ============================================
// Search & Discovery Types
// ============================================

export interface ApiSearchParams {
  skills?: string;
  type?: 'known' | 'needed';
  sort?: 'asc' | 'desc';
  limit?: number;
  page?: number;
}

export interface ApiDiscoverParams {
  sort?: 'asc' | 'desc';
  limit?: number;
  page?: number;
}

// ============================================
// Onboarding Types
// ============================================

export interface ApiOnboardingCompleteRequest {
  personalInfo?: ApiPersonalInfoRequest;
  employment?: ApiEmploymentRequest[];
  education?: ApiEducationRequest[];
  certifications?: ApiCertificationRequest[];
  skills?: ApiSkillRequest[];
  socialLinks?: ApiSocialLinksRequest;
  innovationAreaIds?: string[];
  collaborationInterests?: Array<{
    collaborationInterestId: string;
    goalDescriptor?: string;
  }>;
  industryFocus?: string[];
  geographicPreferences?: string[];
  availability?: ApiAvailabilityRequest;
  privacySettings?: ApiPrivacySettingsRequest;
  markCompleted?: boolean;
}

export interface ApiOnboardingCompleteResponse {
  personalInfo: ApiUserProfile;
  employment: ApiEmployment[];
  education: ApiEducation[];
  certifications: ApiCertification[];
  skills: ApiUserSkill[];
  socialLinks: ApiSocialLinks;
  innovationAreas: ApiUserInnovationArea[];
  collaborationInterests: ApiUserCollaborationInterest[];
  availability: ApiAvailability;
  privacySettings: ApiPrivacySettings;
  profileCompletionPercentage: number;
}

// ============================================
// Onboarding Progress Types
// ============================================

export interface ApiOnboardingProgress {
  overallCompletion: number;
  sections: {
    basicInfo: {
      completed: boolean;
      fields: {
        firstName: boolean;
        lastName: boolean;
        displayName: boolean;
        mobile: boolean;
        profileImage: boolean;
      };
    };
    professionalInfo: {
      completed: boolean;
      fields: {
        currentEmployment: boolean;
        bio: boolean;
      };
    };
    experience: {
      completed: boolean;
      counts: {
        employment: number;
        education: number;
        certifications: number;
      };
    };
    skills: {
      completed: boolean;
      counts: {
        total: number;
        known: number;
        needed: number;
      };
    };
    networking: {
      completed: boolean;
      fields: {
        socialLinks: boolean;
        innovationAreas: boolean;
        collaborationInterests: boolean;
      };
    };
    engagement: {
      completed: boolean;
      fields: {
        availability: boolean;
      };
    };
    privacy: {
      completed: boolean;
      configured: boolean;
    };
    verification: {
      completed: boolean;
      emailVerified: boolean;
    };
  };
  recommendations: Array<{
    priority: 'high' | 'medium' | 'low';
    category: string;
    message: string;
    action: string;
  }>;
}

// ============================================
// Error Types
// ============================================

export interface ApiError {
  success: false;
  message: string;
  errors?: string[];
}

// ============================================
// Type Guards
// ============================================

export function isApiError(response: unknown): response is ApiError {
  return (response as ApiError)?.success === false;
}

export function isApiSuccess<T>(
  response: ApiResponse<T>,
): response is ApiResponse<T> & { data: T } {
  return response.success === true && response.data !== undefined;
}

// ============================================
// Reference Data Types (for onboarding forms)
// ============================================

export interface ReferenceData {
  industries: string[];
  regions: string[];
  languages: string[];
  employmentIndustries: string[];
}

export interface CollaborationGoalDescriptors {
  [interestId: string]: string[];
}
