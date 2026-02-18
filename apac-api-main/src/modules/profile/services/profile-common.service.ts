import prisma from '../../../prisma/client';
import { calculateEnhancedProfileCompletion } from '../../../utils/profileCompletion';

export const getAllSkills = async () => {
  return await prisma.skill.findMany({
    orderBy: { name: 'asc' },
  });
};

export const updateUserProfileCompletion = async (userId: string) => {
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

  const completionPercentage = await calculateEnhancedProfileCompletion(user);

  await prisma.user.update({
    where: { id: userId },
    data: { profileCompletionPercentage: completionPercentage },
  });

  return completionPercentage;
};