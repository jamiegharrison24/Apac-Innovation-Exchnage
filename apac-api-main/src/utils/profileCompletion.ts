// Enhanced profile completion calculation utility
import { User, Employment, Education, Certification, UserSkill, SocialLinks, UserInnovationArea, UserCollaborationInterest, Availability, PrivacySettings } from '@prisma/client';

type UserWithRelations = User & {
  employmentHistory?: Employment[];
  education?: Education[];
  certifications?: Certification[];
  skills?: UserSkill[];
  socialLinks?: SocialLinks | null;
  innovationAreas?: UserInnovationArea[];
  collaborationInterests?: UserCollaborationInterest[];
  availability?: Availability | null;
  privacySettings?: PrivacySettings | null;
};

export const calculateEnhancedProfileCompletion = async (user: UserWithRelations | null): Promise<number> => {
  if (!user) return 0;

  let completedFields = 0;
  const totalFields = 20; // Enhanced field count (added languagesSpoken)

  // Basic profile fields (6 fields) - including languagesSpoken
  if (user.firstName) completedFields++;
  if (user.lastName) completedFields++;
  if (user.displayName) completedFields++;
  if (user.bio) completedFields++;
  if (user.mobile) completedFields++;
  if (user.languagesSpoken && user.languagesSpoken.length > 0) completedFields++;

  // Current employment info (3 fields) - check from employment history
  if (user.employmentHistory && user.employmentHistory.length > 0) {
    const currentJob = user.employmentHistory.find(job => job.isCurrent || !job.endDate);
    if (currentJob) {
      if (currentJob.jobTitle) completedFields++;
      if (currentJob.company) completedFields++;
      if (currentJob.primaryIndustrySector) completedFields++;
    }
  }

  // Professional fields (4 fields)
  if (user.skills && user.skills.length > 0) completedFields++;
  if (user.employmentHistory && user.employmentHistory.length > 0) completedFields++;
  if (user.education && user.education.length > 0) completedFields++;
  if (user.certifications && user.certifications.length > 0) completedFields++;

  // Social and networking fields (3 fields)
  if (user.socialLinks && (
    user.socialLinks.linkedinUrl || 
    user.socialLinks.githubUrl || 
    user.socialLinks.twitterUrl || 
    user.socialLinks.websiteUrl
  )) completedFields++;
  if (user.innovationAreas && user.innovationAreas.length > 0) completedFields++;
  if (user.collaborationInterests && user.collaborationInterests.length > 0) completedFields++;

  // Engagement and availability fields (3 fields)
  if (user.availability) completedFields++;
  if (user.privacySettings) completedFields++;

  // Profile image (1 field)
  if (user.profileImageUrl) completedFields++;

  // Email verification (1 field)
  if (user.emailVerified) completedFields++;

  return Math.round((completedFields / totalFields) * 100);
};

export const getProfileCompletionDetails = (user: UserWithRelations | null) => {
  if (!user) {
    return {
      totalFields: 20,
      completedFields: 0,
      sections: {
        basicInfo: { total: 6, completed: 0, fields: {} },
        currentEmployment: { total: 3, completed: 0, fields: {} },
        professional: { total: 4, completed: 0, fields: {} },
        networking: { total: 3, completed: 0, fields: {} },
        engagement: { total: 2, completed: 0, fields: {} },
        other: { total: 2, completed: 0, fields: {} }
      }
    };
  }

  const details = {
    totalFields: 20,
    completedFields: 0,
    sections: {
      basicInfo: {
        total: 6,
        completed: 0,
        fields: {
          firstName: !!user.firstName,
          lastName: !!user.lastName,
          displayName: !!user.displayName,
          bio: !!user.bio,
          mobile: !!user.mobile,
          languagesSpoken: !!(user.languagesSpoken && user.languagesSpoken.length > 0),
        }
      },
      currentEmployment: {
        total: 3,
        completed: 0,
        fields: (() => {
          const currentJob = user.employmentHistory?.find(job => job.isCurrent || !job.endDate);
          return {
            jobTitle: !!(currentJob?.jobTitle),
            company: !!(currentJob?.company),
            primaryIndustrySector: !!(currentJob?.primaryIndustrySector),
          };
        })()
      },
      professional: {
        total: 4,
        completed: 0,
        fields: {
          skills: !!(user.skills && user.skills.length > 0),
          employment: !!(user.employmentHistory && user.employmentHistory.length > 0),
          education: !!(user.education && user.education.length > 0),
          certifications: !!(user.certifications && user.certifications.length > 0),
        }
      },
      networking: {
        total: 3,
        completed: 0,
        fields: {
          socialLinks: !!(user.socialLinks && (
            user.socialLinks.linkedinUrl || user.socialLinks.githubUrl || 
            user.socialLinks.twitterUrl || user.socialLinks.websiteUrl
          )),
          innovationAreas: !!(user.innovationAreas && user.innovationAreas.length > 0),
          collaborationInterests: !!(user.collaborationInterests && user.collaborationInterests.length > 0),
        }
      },
      engagement: {
        total: 2,
        completed: 0,
        fields: {
          availability: !!user.availability,
          privacySettings: !!user.privacySettings,
        }
      },
      other: {
        total: 2,
        completed: 0,
        fields: {
          profileImage: !!user.profileImageUrl,
          emailVerified: !!user.emailVerified,
        }
      }
    }
  };

  // Count completed fields in each section
  Object.keys(details.sections).forEach(sectionKey => {
    const section = details.sections[sectionKey as keyof typeof details.sections];
    section.completed = Object.values(section.fields).filter(Boolean).length;
    details.completedFields += section.completed;
  });

  return details;
};