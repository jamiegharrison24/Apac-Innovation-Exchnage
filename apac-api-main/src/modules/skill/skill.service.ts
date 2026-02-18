import prisma from '../../prisma/client';
import { Skill } from '@prisma/client';

export const getAllSkills = async (): Promise<Skill[]> => {
  return prisma.skill.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
    },
  });
};