export interface UpdatePersonalInfoDto {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  mobile?: string;
  bio?: string;
  languagesSpoken?: string[];
}

export interface CreateEmploymentDto {
  company: string;
  jobTitle: string;
  location?: string;
  primaryIndustrySector?: string;
  startDate: Date | string;
  endDate?: Date | string;
  description?: string;
  isCurrent?: boolean;
}

export interface UpdateEmploymentDto {
  company?: string;
  jobTitle?: string;
  location?: string;
  primaryIndustrySector?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  description?: string;
  isCurrent?: boolean;
}

export interface CreateEducationDto {
  degree: string;
  institution: string;
  startDate: string | Date;
  endDate?: string | Date;
  description?: string;
  isCurrent?: boolean;
}

export interface UpdateEducationDto {
  degree?: string;
  institution?: string;
  startDate?: string | Date;
  endDate?: string | Date | null;
  description?: string;
  isCurrent?: boolean;
}

export interface CreateCertificationDto {
  name: string;
  issuer: string;
  issueDate: string | Date;
  expiryDate?: string | Date;
  credentialId?: string;
}

export interface UpdateCertificationDto {
  name?: string;
  issuer?: string;
  issueDate?: string | Date;
  expiryDate?: string | Date | null;
  credentialId?: string;
}

export interface ProfileSearchOptions {
  sort?: 'asc' | 'desc';
  limit?: number;
  page?: number;
}


export interface CreateSkillDto {
  skillName: string;
  type: 'known' | 'needed';
}

export interface UpdateSkillDto {
  type?: 'known' | 'needed';
}

// Profile Discovery Types

export interface UserSkillWithRelation {
  skillId: string;
  type: 'known' | 'needed';
  skill: {
    name: string;
  };
}

export interface EmploymentHistoryData {
  company: string;
  jobTitle: string;
  location: string | null;
  primaryIndustrySector: string | null;
}

interface CurrentEmployment {
  company: string;
  jobTitle: string;
  location?: string | null;
  primaryIndustrySector?: string | null;
}

export interface DiscoverProfileBase {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  bio?: string | null;
  geographicPreferences?: string[];
  industryFocus: string[];
}

export interface DiscoverProfileWithSkills extends DiscoverProfileBase {
  skills: UserSkillWithRelation[];
}

export interface DiscoverProfileWithEmployment extends DiscoverProfileWithSkills {
  employmentHistory: EmploymentHistoryData[];
}

export interface SimilarProfile extends DiscoverProfileBase {
  skills: UserSkillWithRelation[];
  employmentHistory: EmploymentHistoryData[];
  currentEmployment: CurrentEmployment | null;
  matchScore: number;
  sharedSkills: string[];
  sharedIndustries: string[];
}

export interface SkillExchangeProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  bio: string | null;
  geographicPreferences: string[];
  industryFocus: string[];
  currentEmployment: CurrentEmployment | null;
  skills: UserSkillWithRelation[];
  availability: { status: 'Available' | 'Busy' | 'Away' } | null;
  matchingSkills: string[];
  otherSkills: string[];
}

export interface SkillExchangeMatches {
  peopleWhoNeedYourSkills: SkillExchangeProfile[];
  peopleWhoHaveSkillsYouNeed: SkillExchangeProfile[];
}

// User with skills for formatUsers function
export interface UserWithSkillsForExchange {
  id: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  bio: string | null;
  skills: UserSkillWithRelation[];
  employmentHistory: {
    company: string;
    jobTitle: string;
    location: string | null;
  }[];
}

// Pagination Types
export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Privacy Settings Types (Public subset)
export interface PrivacySettingsPublic {
  profileVisibility: 'public' | 'members' | 'private';
  showInSearch: boolean;
}

// Enhanced Discovery Profile with all required fields
export interface EnhancedDiscoverProfile extends DiscoverProfileBase {
  languagesSpoken: string[];
  privacySettings: PrivacySettingsPublic | null;
  currentEmployment: CurrentEmployment | null;
  skills: UserSkillWithRelation[];
  availability: { status: 'Available' | 'Busy' | 'Away' } | null;
}

// Enhanced types with privacy and languages
export interface EnhancedSimilarProfile extends SimilarProfile {
  languagesSpoken: string[];
  privacySettings: PrivacySettingsPublic | null;
}

export interface EnhancedSkillExchangeProfile extends SkillExchangeProfile {
  languagesSpoken: string[];
  privacySettings: PrivacySettingsPublic | null;
}