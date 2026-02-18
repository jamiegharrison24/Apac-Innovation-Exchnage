// Load environment variables from .env file for tests
require('dotenv').config();

// Ensure tests run in a stable 'test' environment regardless of .env
// This avoids picking up development-only behavior and ensures Prisma
// uses TEST_DATABASE_URL as intended by src/prisma/client.
process.env.NODE_ENV = 'test';
