import prisma from '../../prisma/client';
import { calculateEnhancedProfileCompletion } from '../../utils/profileCompletion';
import { User, Employment, Education, Certification, UserSkill, SocialLinks, UserInnovationArea, Availability, PrivacySettings } from '@prisma/client';

export interface OnboardingData {
  personalInfo?: {
    firstName?: string;
    lastName?: string;
    displayName?: string;
    mobile?: string;
    bio?: string;
  };
  employment?: Array<{
    company: string;
    jobTitle: string;
    primaryIndustrySector?: string;
    startDate: string | Date;
    endDate?: string | Date;
    description?: string;
    isCurrent?: boolean;
  }>;
  education?: Array<{
    degree: string;
    institution: string;
    startDate: string | Date;
    endDate?: string | Date;
    description?: string;
  }>;
  certifications?: Array<{
    name: string;
    issuer: string;
    issueDate: string | Date;
    expiryDate?: string | Date;
    credentialId?: string;
  }>;
  skills?: Array<{
    skillName: string;
    type: 'known' | 'needed';
  }>;
  socialLinks?: {
    linkedinUrl?: string;
    githubUrl?: string;
    twitterUrl?: string;
    websiteUrl?: string;
  };
  innovationAreaIds?: string[];
  
  // Legacy format support
  collaborationInterestIds?: string[];
  
  // New format with goal descriptors  
  collaborationInterests?: Array<{
    collaborationInterestId: string;
    goalDescriptor?: string;
  }>;
  availability?: {
    status?: 'Available' | 'Busy' | 'Away';
    availableForTypes?: string[];
    timeCommitment?: string;
    preferredMeetingTimes?: string[];
    location?: 'Remote' | 'InPerson' | 'Both';
    responseTime?: string;
    nextAvailable?: string | Date;
  };
  privacySettings?: {
    profileVisibility?: 'public' | 'members' | 'private';
    showInSearch?: boolean;
    appearInSuggestions?: boolean;
    messagingOptions?: 'everyone' | 'connections' | 'off';
    newsletter?: boolean;
    recommendedMatches?: boolean;
    industryAlert?: boolean;
    marketingEmails?: boolean;
    profileAnalytics?: boolean;
  };
  industryFocus?: string[];
  geographicPreferences?: string[];
  markCompleted?: boolean;
}

interface OnboardingResults {
  personalInfo: User | null;
  employment: Employment[];
  education: Education[];
  certifications: Certification[];
  skills: (UserSkill & { skill: { id: string; name: string } })[];
  socialLinks: SocialLinks | null;
  innovationAreas: (UserInnovationArea & { innovationArea: { id: string; name: string; description: string | null } })[];
  collaborationInterests: Array<{
    collaborationInterestId: string;
    goalDescriptor: string | null;
    collaborationInterest: { id: string; name: string; description: string | null };
  }>;
  availability: Availability | null;
  privacySettings: PrivacySettings | null;
  profileCompletionPercentage: number;
}

export const completeOnboarding = async (userId: string, data: OnboardingData) => {
  return await prisma.$transaction(async (tx) => {
    const results: OnboardingResults = {
      personalInfo: null,
      employment: [],
      education: [],
      certifications: [],
      skills: [],
      socialLinks: null,
      innovationAreas: [],
      collaborationInterests: [],
      availability: null,
      privacySettings: null,
      profileCompletionPercentage: 0,
    };

    // 1. Update personal info and collaboration targeting
    const userUpdateData: any = {
      profileCompletionPercentage: 0, // Will be calculated at the end
    };
    
    if (data.personalInfo) {
      Object.assign(userUpdateData, data.personalInfo);
    }
    
    if (data.industryFocus || data.geographicPreferences) {
      if (data.industryFocus) {
        userUpdateData.industryFocus = data.industryFocus;
      }
      if (data.geographicPreferences) {
        userUpdateData.geographicPreferences = data.geographicPreferences;
      }
    }
    
    // Only update if there's something to update
    if (Object.keys(userUpdateData).length > 1) { // More than just profileCompletionPercentage
      results.personalInfo = await tx.user.update({
        where: { id: userId },
        data: userUpdateData,
      });
    }

    // 2. Add employment entries
    if (data.employment && data.employment.length > 0) {
      // First, ensure only one employment can be current
      const currentJobsCount = data.employment.filter(emp => emp.isCurrent || !emp.endDate).length;
      
      for (let i = 0; i < data.employment.length; i++) {
        const emp = data.employment[i];
        const isCurrent = emp.isCurrent || (!emp.endDate && currentJobsCount === 1) || (!emp.endDate && i === 0);
        
        // If this is current employment, mark others as not current
        if (isCurrent) {
          await tx.employment.updateMany({
            where: { userId, isCurrent: true },
            data: { isCurrent: false },
          });
        }
        
        const employment = await tx.employment.create({
          data: {
            userId,
            company: emp.company,
            jobTitle: emp.jobTitle,
            primaryIndustrySector: emp.primaryIndustrySector || null,
            startDate: typeof emp.startDate === 'string' ? new Date(emp.startDate) : emp.startDate,
            endDate: emp.endDate ? (typeof emp.endDate === 'string' ? new Date(emp.endDate) : emp.endDate) : null,
            description: emp.description || null,
            isCurrent,
          },
        });
        results.employment.push(employment);
      }
    }

    // 3. Add education entries
    if (data.education && data.education.length > 0) {
      for (const edu of data.education) {
        const education = await tx.education.create({
          data: {
            userId,
            degree: edu.degree,
            institution: edu.institution,
            startDate: typeof edu.startDate === 'string' ? new Date(edu.startDate) : edu.startDate,
            endDate: edu.endDate ? (typeof edu.endDate === 'string' ? new Date(edu.endDate) : edu.endDate) : null,
            description: edu.description || null,
          },
        });
        results.education.push(education);
      }
    }

    // 4. Add certification entries
    if (data.certifications && data.certifications.length > 0) {
      for (const cert of data.certifications) {
        const certification = await tx.certification.create({
          data: {
            userId,
            name: cert.name,
            issuer: cert.issuer,
            issueDate: typeof cert.issueDate === 'string' ? new Date(cert.issueDate) : cert.issueDate,
            expiryDate: cert.expiryDate ? (typeof cert.expiryDate === 'string' ? new Date(cert.expiryDate) : cert.expiryDate) : null,
            credentialId: cert.credentialId || null,
          },
        });
        results.certifications.push(certification);
      }
    }

    // 5. Add skills
    if (data.skills && data.skills.length > 0) {
      for (const skillData of data.skills) {
        // Find or create skill
        let skill = await tx.skill.findFirst({
          where: { name: skillData.skillName },
        });

        if (!skill) {
          skill = await tx.skill.create({
            data: { name: skillData.skillName },
          });
        }

        // Check if user already has this skill
        const existingUserSkill = await tx.userSkill.findUnique({
          where: {
            userId_skillId: {
              userId,
              skillId: skill.id,
            },
          },
        });

        if (!existingUserSkill) {
          const userSkill = await tx.userSkill.create({
            data: {
              userId,
              skillId: skill.id,
              type: skillData.type,
            },
            include: {
              skill: true,
            },
          });
          results.skills.push(userSkill);
        }
      }
    }

    // 6. Update social links
    if (data.socialLinks) {
      results.socialLinks = await tx.socialLinks.upsert({
        where: { userId },
        update: data.socialLinks,
        create: { userId, ...data.socialLinks },
      });
    }

    // 7. Update innovation areas
    if (data.innovationAreaIds && data.innovationAreaIds.length > 0) {
      await tx.userInnovationArea.deleteMany({
        where: { userId },
      });

      await tx.userInnovationArea.createMany({
        data: data.innovationAreaIds.map(innovationAreaId => ({
          userId,
          innovationAreaId,
        })),
      });

      results.innovationAreas = await tx.userInnovationArea.findMany({
        where: { userId },
        include: {
          innovationArea: true,
        },
      });
    }

    // 8. Update collaboration interests
    if (data.collaborationInterests !== undefined || data.collaborationInterestIds !== undefined) {
      await tx.userCollaborationInterest.deleteMany({
        where: { userId },
      });

      let collaborationData;
      if (data.collaborationInterests !== undefined) {
        // New format with goal descriptors
        collaborationData = data.collaborationInterests;
      } else if (data.collaborationInterestIds !== undefined) {
        // Legacy format - convert to new format without goal descriptors
        collaborationData = data.collaborationInterestIds.map(collaborationInterestId => ({
          collaborationInterestId,
          goalDescriptor: null,
        }));
      }

      if (collaborationData && collaborationData.length > 0) {
        await tx.userCollaborationInterest.createMany({
          data: collaborationData.map(item => ({
            userId,
            collaborationInterestId: item.collaborationInterestId,
            goalDescriptor: item.goalDescriptor || null,
          })),
        });
      }

      results.collaborationInterests = await tx.userCollaborationInterest.findMany({
        where: { userId },
        select: {
          collaborationInterestId: true,
          goalDescriptor: true,
          collaborationInterest: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
        },
      });
    }

    // 9. Update availability
    if (data.availability) {
      const availabilityData: Partial<Omit<Availability, 'id' | 'userId'>> = {};
      if (data.availability.status !== undefined) availabilityData.status = data.availability.status;
      if (data.availability.availableForTypes !== undefined) availabilityData.availableForTypes = data.availability.availableForTypes;
      if (data.availability.timeCommitment !== undefined) availabilityData.timeCommitment = data.availability.timeCommitment;
      if (data.availability.preferredMeetingTimes !== undefined) availabilityData.preferredMeetingTimes = data.availability.preferredMeetingTimes;
      if (data.availability.location !== undefined) availabilityData.location = data.availability.location;
      if (data.availability.responseTime !== undefined) availabilityData.responseTime = data.availability.responseTime;
      if (data.availability.nextAvailable !== undefined) {
        availabilityData.nextAvailable = data.availability.nextAvailable ? 
          (typeof data.availability.nextAvailable === 'string' ? new Date(data.availability.nextAvailable) : data.availability.nextAvailable) : null;
      }

      results.availability = await tx.availability.upsert({
        where: { userId },
        update: availabilityData,
        create: { userId, ...availabilityData },
      });
    }

    // 10. Update privacy settings
    if (data.privacySettings) {
      results.privacySettings = await tx.privacySettings.upsert({
        where: { userId },
        update: data.privacySettings,
        create: { userId, ...data.privacySettings },
      });
    }

    // 11. Calculate and update profile completion percentage and onboarding status
    const updatedUser = await tx.user.findUnique({
      where: { id: userId },
      include: {
        skills: true,
        employmentHistory: true,
        education: true,
        certifications: true,
        socialLinks: true,
        availability: true,
        privacySettings: true,
        innovationAreas: true,
        collaborationInterests: true,
      },
    });
    const completionPercentage = await calculateEnhancedProfileCompletion(updatedUser);
    
    const finalUpdateData: any = {
      profileCompletionPercentage: completionPercentage,
    };
    
    // If markCompleted is true, set onboarding as completed regardless of profile completion percentage
    if (data.markCompleted) {
      finalUpdateData.onboardingCompleted = true;
    }
    
    await tx.user.update({
      where: { id: userId },
      data: finalUpdateData,
    });

    results.profileCompletionPercentage = completionPercentage;

    return results;
  });
};

export const getOnboardingProgress = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      skills: {
        include: { skill: true }
      },
      employmentHistory: true,
      education: true,
      certifications: true,
      socialLinks: true,
      availability: true,
      privacySettings: true,
      innovationAreas: {
        include: { innovationArea: true }
      },
      collaborationInterests: {
        select: {
          collaborationInterestId: true,
          goalDescriptor: true,
          collaborationInterest: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Analyze completion status for each section
  const progress = {
    overallCompletion: user.profileCompletionPercentage,
    sections: {
      basicInfo: {
        completed: !!(user.firstName && user.lastName && user.displayName),
        fields: {
          firstName: !!user.firstName,
          lastName: !!user.lastName,
          displayName: !!user.displayName,
          mobile: !!user.mobile,
          profileImage: !!user.profileImageUrl,
        }
      },
      professionalInfo: {
        completed: !!(user.employmentHistory && user.employmentHistory.length > 0 && user.bio),
        fields: {
          currentEmployment: user.employmentHistory && user.employmentHistory.length > 0 && 
            user.employmentHistory.some(job => job.isCurrent || !job.endDate),
          bio: !!user.bio,
        }
      },
      experience: {
        completed: user.employmentHistory.length > 0 && user.education.length > 0,
        counts: {
          employment: user.employmentHistory.length,
          education: user.education.length,
          certifications: user.certifications.length,
        }
      },
      skills: {
        completed: user.skills.length > 0,
        counts: {
          total: user.skills.length,
          known: user.skills.filter(s => s.type === 'known').length,
          needed: user.skills.filter(s => s.type === 'needed').length,
        }
      },
      networking: {
        completed: (user.socialLinks && (
          user.socialLinks.linkedinUrl || user.socialLinks.githubUrl || 
          user.socialLinks.twitterUrl || user.socialLinks.websiteUrl
        )) && user.innovationAreas.length > 0 && user.collaborationInterests.length > 0,
        fields: {
          socialLinks: !!(user.socialLinks && (
            user.socialLinks.linkedinUrl || user.socialLinks.githubUrl || 
            user.socialLinks.twitterUrl || user.socialLinks.websiteUrl
          )),
          innovationAreas: user.innovationAreas.length > 0,
          collaborationInterests: user.collaborationInterests.length > 0,
        }
      },
      engagement: {
        completed: !!user.availability,
        fields: {
          availability: !!user.availability,
        }
      },
      privacy: {
        completed: !!user.privacySettings,
        configured: !!user.privacySettings,
      },
      verification: {
        completed: user.emailVerified,
        emailVerified: user.emailVerified,
      }
    },
    recommendations: generateOnboardingRecommendations(user),
  };

  return progress;
};

interface OnboardingRecommendation {
  priority: 'high' | 'medium' | 'low';
  category: string;
  message: string;
  action: string;
}

type UserWithRelations = User & {
  employmentHistory: Employment[];
  socialLinks: SocialLinks | null;
  innovationAreas: UserInnovationArea[];
  skills: UserSkill[];
  availability: Availability | null;
  privacySettings: PrivacySettings | null;
};

const generateOnboardingRecommendations = (user: UserWithRelations): OnboardingRecommendation[] => {
  const recommendations: OnboardingRecommendation[] = [];

  if (!user.firstName) {
    recommendations.push({
      priority: 'high' as const,
      category: 'basicInfo',
      message: 'Add your first name to personalize your profile',
      action: 'updatePersonalInfo'
    });
  }

  if (!user.lastName) {
    recommendations.push({
      priority: 'high' as const,
      category: 'basicInfo',
      message: 'Add your last name to complete your identity',
      action: 'updatePersonalInfo'
    });
  }

  if (!user.profileImageUrl) {
    recommendations.push({
      priority: 'medium' as const,
      category: 'basicInfo',
      message: 'Upload a profile photo to make your profile more engaging',
      action: 'uploadAvatar'
    });
  }

  if (!user.bio) {
    recommendations.push({
      priority: 'high' as const,
      category: 'professionalInfo',
      message: 'Write a bio to tell others about yourself',
      action: 'updatePersonalInfo'
    });
  }

  if (user.employmentHistory.length === 0) {
    recommendations.push({
      priority: 'high' as const,
      category: 'experience',
      message: 'Add your work experience to showcase your background',
      action: 'addEmployment'
    });
  }

  if (user.skills.length === 0) {
    recommendations.push({
      priority: 'high' as const,
      category: 'skills',
      message: 'Add skills to connect with relevant opportunities',
      action: 'addSkills'
    });
  }

  if (!user.socialLinks || (!user.socialLinks.linkedinUrl && !user.socialLinks.githubUrl)) {
    recommendations.push({
      priority: 'medium' as const,
      category: 'networking',
      message: 'Add your LinkedIn or GitHub profile to expand your network',
      action: 'updateSocialLinks'
    });
  }

  if (user.innovationAreas.length === 0) {
    recommendations.push({
      priority: 'medium' as const,
      category: 'networking',
      message: 'Select innovation areas that interest you',
      action: 'updateInnovationAreas'
    });
  }

  if (!user.availability) {
    recommendations.push({
      priority: 'low' as const,
      category: 'engagement',
      message: 'Set your availability preferences for collaboration',
      action: 'updateAvailability'
    });
  }

  if (!user.privacySettings) {
    recommendations.push({
      priority: 'medium' as const,
      category: 'privacy',
      message: 'Configure your privacy settings to control who can see your profile',
      action: 'updatePrivacySettings'
    });
  }

  return recommendations.slice(0, 5); // Return top 5 recommendations
};