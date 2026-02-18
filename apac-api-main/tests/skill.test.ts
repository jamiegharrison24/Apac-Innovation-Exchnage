import request from 'supertest';
import app from '../src/app';
import prisma from '../src/prisma/client';

describe('Skills API', () => {
  beforeAll(async () => {
    await prisma.$connect();
    await prisma.userSkill.deleteMany();
    await prisma.eventSkill?.deleteMany();
    await prisma.courseSkill?.deleteMany();
    await prisma.employment?.deleteMany();
    await prisma.skill.deleteMany();
    await prisma.user.deleteMany();
    await prisma.skill.createMany({
      data: [
        { name: 'JavaScript' },
        { name: 'TypeScript' },
        { name: 'GraphQL' },
      ],
    });
  });

  afterAll(async () => {
    await prisma.userSkill.deleteMany();
    await prisma.eventSkill?.deleteMany();
    await prisma.courseSkill?.deleteMany();
    await prisma.employment?.deleteMany();
    await prisma.skill.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it('GET /api/skills - should return all skills', async () => {
    const res = await request(app).get('/api/skills');
    expect(res.statusCode).toBe(200);
    expect(res.body).toBeInstanceOf(Array);
    expect(res.body.length).toBe(3);
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0]).toHaveProperty('name');
  });
});
