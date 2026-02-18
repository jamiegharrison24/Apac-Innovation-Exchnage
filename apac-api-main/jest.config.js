/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/index.{js,ts}',
    '!src/prisma/seed/seed.ts',
    '!src/modules/auth/google.ts',   // exclude unused Google auth from coverage
    '!src/modules/content/content.validator.ts', // temporarily exclude complex validator
  ],
  coverageDirectory: './coverage',
  coverageReporters: ['json', 'lcov', 'text', 'clover'],

  // Enforce minimum coverage thresholds
  coverageThreshold: {
    global: {
      // At least 80% coverage
      branches: 60, // Need to improve more branch testing
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },

  // Only run TypeScript tests, ignore compiled JS tests and seed files
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',                        // ignore compiled JavaScript tests
    '/src/prisma/seed/seed.ts',           // skip seed.ts during test runs
    '/dist/',
  ],
  
  // Only look for tests in the tests directory
  testMatch: [
    '**/tests/**/*.test.{js,ts}',
  ],
  
  // Run tests in series to avoid database conflicts
  maxWorkers: 1,
  
  // Load environment variables before tests
  setupFilesAfterEnv: ['./jest.setup.js'],
};
