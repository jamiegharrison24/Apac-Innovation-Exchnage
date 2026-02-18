import prisma from '../../src/prisma/client';

/**
 * Cleans up all database tables in the correct order to respect foreign key constraints
 */
export async function cleanDatabase() {
  // Delete in order of dependencies (child tables first)
  await prisma.chatMessage.deleteMany();
  await prisma.chatSession.deleteMany();
  await prisma.courseSkill.deleteMany();
  await prisma.eventSkill.deleteMany();
  await prisma.userSkill.deleteMany();
  
  // Delete user profile-related tables (child records first)
  await prisma.userInnovationArea.deleteMany();
  await prisma.userCollaborationInterest.deleteMany();
  await prisma.education.deleteMany();
  await prisma.certification.deleteMany();
  await prisma.socialLinks.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.privacySettings.deleteMany();
  
  await prisma.course.deleteMany();
  await prisma.event.deleteMany();
  await prisma.employment.deleteMany();
  await prisma.media.deleteMany();
  await prisma.skill.deleteMany();
  
  // Delete lookup tables (parent records)
  await prisma.innovationArea.deleteMany();
  await prisma.collaborationInterest.deleteMany();
  
  await prisma.user.deleteMany({});

}

/**
 * Connects to the database - useful for beforeAll hooks
 */
export async function connectDatabase() {
  await prisma.$connect();
}

/**
 * Disconnects from the database - useful for afterAll hooks  
 */
export async function disconnectDatabase() {
  await prisma.$disconnect();
}

export { prisma };