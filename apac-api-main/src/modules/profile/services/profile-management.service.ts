import prisma from '../../../prisma/client';
import {
  UpdatePersonalInfoDto,
  CreateEmploymentDto,
  UpdateEmploymentDto,
  CreateEducationDto,
  UpdateEducationDto,
  CreateCertificationDto,
  UpdateCertificationDto,
  CreateSkillDto,
  UpdateSkillDto
} from '../../../types/profile';
import { Employment, Education, Certification, Availability, SocialLinks, PrivacySettings } from '@prisma/client';
import { updateUserProfileCompletion } from './profile-common.service';
import { calculateEnhancedProfileCompletion } from '../../../utils/profileCompletion';

export const updatePersonalInfo = async (userId: string, data: UpdatePersonalInfoDto) => {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...data,
      profileCompletionPercentage: await calculateProfileCompletion(userId, data),
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      displayName: true,
      mobile: true,
      bio: true,
      languagesSpoken: true,
      profileImageUrl: true,
      profileCompletionPercentage: true,
    },
  });

  return updatedUser;
};

export const createEmployment = async (userId: string, data: CreateEmploymentDto) => {
  const startDate = typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate;
  
  const existingEmployment = await prisma.employment.findFirst({
    where: {
      userId,
      company: data.company,
      jobTitle: data.jobTitle,
      startDate
    },
  });

  if (existingEmployment) {
    throw new Error('An employment record with the same company, job title, and start date already exists');
  }

  if (data.isCurrent || !data.endDate) {
    await prisma.employment.updateMany({
      where: { userId, isCurrent: true },
      data: { isCurrent: false },
    });
  }

  const employment = await prisma.employment.create({
    data: {
      userId,
      company: data.company,
      jobTitle: data.jobTitle,
      location: data.location,
      primaryIndustrySector: data.primaryIndustrySector,
      startDate,
      endDate: data.endDate ? (typeof data.endDate === 'string' ? new Date(data.endDate) : data.endDate) : null,
      description: data.description,
      isCurrent: data.isCurrent || !data.endDate,
    },
  });

  await updateUserProfileCompletion(userId);

  return employment;
};

export const updateEmployment = async (employmentId: string, userId: string, data: UpdateEmploymentDto) => {
  const existingEmployment = await prisma.employment.findFirst({
    where: { id: employmentId, userId },
  });

  if (!existingEmployment) {
    throw new Error('Employment record not found or access denied');
  }

  if (data.isCurrent || (data.endDate === null && data.endDate !== undefined)) {
    await prisma.employment.updateMany({
      where: { userId, isCurrent: true, NOT: { id: employmentId } },
      data: { isCurrent: false },
    });
  }

  const updateData: Partial<Employment> = {};
  if (data.company !== undefined) updateData.company = data.company;
  if (data.jobTitle !== undefined) updateData.jobTitle = data.jobTitle;
  if (data.location !== undefined) updateData.location = data.location;
  if (data.primaryIndustrySector !== undefined) updateData.primaryIndustrySector = data.primaryIndustrySector;
  if (data.startDate !== undefined) {
    updateData.startDate = typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate;
  }
  if (data.endDate !== undefined) {
    updateData.endDate = data.endDate ? (typeof data.endDate === 'string' ? new Date(data.endDate) : data.endDate) : null;
  }
  if (data.description !== undefined) updateData.description = data.description;
  if (data.isCurrent !== undefined) {
    updateData.isCurrent = data.isCurrent;
  } else if (data.endDate === null) {
    updateData.isCurrent = true;
  }

  if (data.company !== undefined || data.jobTitle !== undefined || data.startDate !== undefined) {
    const finalCompany = data.company ?? existingEmployment.company;
    const finalJobTitle = data.jobTitle ?? existingEmployment.jobTitle;
    const finalStartDate = updateData.startDate ?? existingEmployment.startDate;

    const duplicateEmployment = await prisma.employment.findFirst({
      where: {
        userId,
        company: finalCompany,
        jobTitle: finalJobTitle,
        startDate: finalStartDate,
        NOT: { id: employmentId },
      },
    });

    if (duplicateEmployment) {
      throw new Error('An employment record with the same company, job title, and start date already exists');
    }
  }

  const employment = await prisma.employment.update({
    where: { id: employmentId },
    data: updateData,
  });

  await updateUserProfileCompletion(userId);

  return employment;
};

export const deleteEmployment = async (employmentId: string, userId: string) => {
  const existingEmployment = await prisma.employment.findFirst({
    where: { id: employmentId, userId },
  });

  if (!existingEmployment) {
    throw new Error('Employment record not found or access denied');
  }

  const deleted = await prisma.employment.delete({
    where: { id: employmentId },
  });

  await updateUserProfileCompletion(userId);

  return deleted;
};

export const getEmploymentHistory = async (userId: string) => {
  return await prisma.employment.findMany({
    where: { userId },
    orderBy: { startDate: 'desc' },
  });
};

export const createUserSkill = async (userId: string, data: CreateSkillDto) => {
  let skill = await prisma.skill.findFirst({
    where: { name: data.skillName },
  });

  if (!skill) {
    skill = await prisma.skill.create({
      data: { name: data.skillName },
    });
  }

  const existingUserSkill = await prisma.userSkill.findUnique({
    where: {
      userId_skillId: {
        userId,
        skillId: skill.id,
      },
    },
  });

  if (existingUserSkill) {
    throw new Error('Skill already exists for this user');
  }

  const userSkill = await prisma.userSkill.create({
    data: {
      userId,
      skillId: skill.id,
      type: data.type,
    },
    include: {
      skill: true,
    },
  });

  await updateUserProfileCompletion(userId);

  return userSkill;
};

export const updateUserSkill = async (userSkillId: string, userId: string, data: UpdateSkillDto) => {
  const userSkill = await prisma.userSkill.findFirst({
    where: { id: userSkillId, userId },
  });

  if (!userSkill) {
    throw new Error('Skill not found or access denied');
  }

  const updated = await prisma.userSkill.update({
    where: { id: userSkillId },
    data,
    include: {
      skill: true,
    },
  });

  await updateUserProfileCompletion(userId);

  return updated;
};

export const deleteUserSkill = async (userSkillId: string, userId: string) => {
  const userSkill = await prisma.userSkill.findFirst({
    where: { id: userSkillId, userId },
  });

  if (!userSkill) {
    throw new Error('Skill not found or access denied');
  }

  const deleted = await prisma.userSkill.delete({
    where: { id: userSkillId },
  });

  await updateUserProfileCompletion(userId);

  return deleted;
};

export const getUserSkills = async (userId: string) => {
  return await prisma.userSkill.findMany({
    where: { userId },
    include: {
      skill: true,
    },
  });
};

export const updateProfileImage = async (userId: string, imageUrl: string) => {
  return await prisma.user.update({
    where: { id: userId },
    data: { profileImageUrl: imageUrl },
    select: {
      id: true,
      profileImageUrl: true,
    },
  });
};

export const deleteProfileImage = async (userId: string) => {
  return await prisma.user.update({
    where: { id: userId },
    data: { profileImageUrl: null },
    select: {
      id: true,
      profileImageUrl: true,
    },
  });
};

export const getEducationHistory = async (userId: string) => {
  return await prisma.education.findMany({
    where: { userId },
    orderBy: { startDate: 'desc' },
  });
};

export const createEducation = async (userId: string, data: CreateEducationDto) => {
  // If this education is marked as current or has no end date, set all other educations to not current
  if (data.isCurrent || !data.endDate) {
    await prisma.education.updateMany({
      where: { userId, isCurrent: true },
      data: { isCurrent: false },
    });
  }

  const education = await prisma.education.create({
    data: {
      userId,
      degree: data.degree,
      institution: data.institution,
      startDate: typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate,
      endDate: data.endDate ? (typeof data.endDate === 'string' ? new Date(data.endDate) : data.endDate) : null,
      description: data.description || null,
      isCurrent: data.isCurrent || !data.endDate,
    },
  });

  await updateUserProfileCompletion(userId);

  return education;
};

export const updateEducation = async (educationId: string, userId: string, data: UpdateEducationDto) => {
  const existingEducation = await prisma.education.findFirst({
    where: { id: educationId, userId },
  });

  if (!existingEducation) {
    throw new Error('Education record not found or access denied');
  }

  // If this education is being set to current or end date is being removed, set all other educations to not current
  if (data.isCurrent || (data.endDate === null && data.endDate !== undefined)) {
    await prisma.education.updateMany({
      where: { userId, isCurrent: true, NOT: { id: educationId } },
      data: { isCurrent: false },
    });
  }

  const updateData: Partial<Education> = {};
  if (data.degree !== undefined) updateData.degree = data.degree;
  if (data.institution !== undefined) updateData.institution = data.institution;
  if (data.startDate !== undefined) {
    updateData.startDate = typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate;
  }
  if (data.endDate !== undefined) {
    updateData.endDate = data.endDate ? (typeof data.endDate === 'string' ? new Date(data.endDate) : data.endDate) : null;
  }
  if (data.description !== undefined) updateData.description = data.description;
  if (data.isCurrent !== undefined) {
    updateData.isCurrent = data.isCurrent;
  } else if (data.endDate === null) {
    updateData.isCurrent = true;
  }

  const education = await prisma.education.update({
    where: { id: educationId },
    data: updateData,
  });

  await updateUserProfileCompletion(userId);

  return education;
};

export const deleteEducation = async (educationId: string, userId: string) => {
  const existingEducation = await prisma.education.findFirst({
    where: { id: educationId, userId },
  });

  if (!existingEducation) {
    throw new Error('Education record not found or access denied');
  }

  const deleted = await prisma.education.delete({
    where: { id: educationId },
  });

  await updateUserProfileCompletion(userId);

  return deleted;
};

export const getCertifications = async (userId: string) => {
  return await prisma.certification.findMany({
    where: { userId },
    orderBy: { issueDate: 'desc' },
  });
};

export const createCertification = async (userId: string, data: CreateCertificationDto) => {
  const certification = await prisma.certification.create({
    data: {
      userId,
      name: data.name,
      issuer: data.issuer,
      issueDate: typeof data.issueDate === 'string' ? new Date(data.issueDate) : data.issueDate,
      expiryDate: data.expiryDate ? (typeof data.expiryDate === 'string' ? new Date(data.expiryDate) : data.expiryDate) : null,
      credentialId: data.credentialId || null,
    },
  });

  await updateUserProfileCompletion(userId);

  return certification;
};

export const updateCertification = async (certificationId: string, userId: string, data: UpdateCertificationDto) => {
  const existingCertification = await prisma.certification.findFirst({
    where: { id: certificationId, userId },
  });

  if (!existingCertification) {
    throw new Error('Certification record not found or access denied');
  }

  const updateData: Partial<Certification> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.issuer !== undefined) updateData.issuer = data.issuer;
  if (data.issueDate !== undefined) {
    updateData.issueDate = typeof data.issueDate === 'string' ? new Date(data.issueDate) : data.issueDate;
  }
  if (data.expiryDate !== undefined) {
    updateData.expiryDate = data.expiryDate ? (typeof data.expiryDate === 'string' ? new Date(data.expiryDate) : data.expiryDate) : null;
  }
  if (data.credentialId !== undefined) updateData.credentialId = data.credentialId;

  const certification = await prisma.certification.update({
    where: { id: certificationId },
    data: updateData,
  });

  await updateUserProfileCompletion(userId);

  return certification;
};

export const deleteCertification = async (certificationId: string, userId: string) => {
  const existingCertification = await prisma.certification.findFirst({
    where: { id: certificationId, userId },
  });

  if (!existingCertification) {
    throw new Error('Certification record not found or access denied');
  }

  const deleted = await prisma.certification.delete({
    where: { id: certificationId },
  });

  await updateUserProfileCompletion(userId);

  return deleted;
};

export const getSocialLinks = async (userId: string) => {
  return await prisma.socialLinks.findUnique({
    where: { userId },
  });
};

export const upsertSocialLinks = async (userId: string, data: Partial<Omit<SocialLinks, 'id' | 'userId'>>) => {
  return await prisma.socialLinks.upsert({
    where: { userId },
    update: data,
    create: { userId, ...data },
  });
};

export const getInnovationAreas = async () => {
  return await prisma.innovationArea.findMany({
    orderBy: { name: 'asc' },
  });
};

export const getUserInnovationAreas = async (userId: string) => {
  return await prisma.userInnovationArea.findMany({
    where: { userId },
    include: {
      innovationArea: true,
    },
  });
};

export const updateUserInnovationAreas = async (userId: string, innovationAreaIds: string[]) => {
  const result = await prisma.$transaction(async (tx) => {
    await tx.userInnovationArea.deleteMany({
      where: { userId },
    });

    if (innovationAreaIds.length > 0) {
      await tx.userInnovationArea.createMany({
        data: innovationAreaIds.map(innovationAreaId => ({
          userId,
          innovationAreaId,
        })),
      });
    }

    return tx.userInnovationArea.findMany({
      where: { userId },
      include: {
        innovationArea: true,
      },
    });
  });

  await updateUserProfileCompletion(userId);

  return result;
};

export const getCollaborationInterests = async () => {
  return await prisma.collaborationInterest.findMany({
    orderBy: { name: 'asc' },
  });
};

export const getUserCollaborationInterests = async (userId: string) => {
  return await prisma.userCollaborationInterest.findMany({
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
};

export const updateUserCollaborationInterests = async (
  userId: string, 
  collaborationData: Array<{
    collaborationInterestId: string;
    goalDescriptor?: string;
  }>
) => {
  const result = await prisma.$transaction(async (tx) => {
    await tx.userCollaborationInterest.deleteMany({
      where: { userId },
    });

    if (collaborationData.length > 0) {
      await tx.userCollaborationInterest.createMany({
        data: collaborationData.map(item => ({
          userId,
          collaborationInterestId: item.collaborationInterestId,
          goalDescriptor: item.goalDescriptor || null,
        })),
      });
    }

    return tx.userCollaborationInterest.findMany({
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
  });

  await updateUserProfileCompletion(userId);

  return result;
};

export const getAvailability = async (userId: string) => {
  return await prisma.availability.findUnique({
    where: { userId },
  });
};

export const upsertAvailability = async (userId: string, data: Partial<Omit<Availability, 'id' | 'userId'>>) => {
  const updateData: Partial<Availability> = {};
  if (data.status !== undefined) updateData.status = data.status;
  if (data.availableForTypes !== undefined) updateData.availableForTypes = data.availableForTypes;
  if (data.timeCommitment !== undefined) updateData.timeCommitment = data.timeCommitment;
  if (data.preferredMeetingTimes !== undefined) updateData.preferredMeetingTimes = data.preferredMeetingTimes;
  if (data.location !== undefined) updateData.location = data.location;
  if (data.responseTime !== undefined) updateData.responseTime = data.responseTime;
  if (data.nextAvailable !== undefined) {
    updateData.nextAvailable = data.nextAvailable ? (typeof data.nextAvailable === 'string' ? new Date(data.nextAvailable) : data.nextAvailable) : null;
  }

  const availability = await prisma.availability.upsert({
    where: { userId },
    update: updateData,
    create: { userId, ...updateData },
  });

  await updateUserProfileCompletion(userId);

  return availability;
};

export const getPrivacySettings = async (userId: string) => {
  return await prisma.privacySettings.findUnique({
    where: { userId },
  });
};

export const upsertPrivacySettings = async (userId: string, data: Partial<Omit<PrivacySettings, 'id' | 'userId'>>) => {
  return await prisma.privacySettings.upsert({
    where: { userId },
    update: data,
    create: { userId, ...data },
  });
};

export const getCollaborationTargetingPreferences = async (userId: string) => {
  return await prisma.user.findUnique({
    where: { id: userId },
    select: {
      industryFocus: true,
      geographicPreferences: true,
    },
  });
};

export const updateCollaborationTargetingPreferences = async (userId: string, data: { industryFocus?: string[], geographicPreferences?: string[] }) => {
  return await prisma.user.update({
    where: { id: userId },
    data: {
      industryFocus: data.industryFocus || [],
      geographicPreferences: data.geographicPreferences || [],
    },
    select: {
      industryFocus: true,
      geographicPreferences: true,
    },
  });
};

const calculateProfileCompletion = async (userId: string, updates?: UpdatePersonalInfoDto) => {
  const user = await prisma.user.findUnique({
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

  if (!user) return 0;

  const profileData = {
    ...user,
    ...updates,
  };

  return await calculateEnhancedProfileCompletion(profileData);
};