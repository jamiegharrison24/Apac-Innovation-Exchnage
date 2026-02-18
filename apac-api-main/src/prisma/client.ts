import { PrismaClient } from '@prisma/client';

const databaseUrl = process.env.NODE_ENV === 'test' 
  ? process.env.TEST_DATABASE_URL 
  : process.env.DATABASE_URL;

const prisma = databaseUrl 
  ? new PrismaClient({
      datasources: {
        db: {
          url: databaseUrl,
        },
      },
    })
  : new PrismaClient();

export default prisma;
