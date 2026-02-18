// eslint-disable-next-line @typescript-eslint/no-require-imports
const nextJest = require('next/jest');

const createJestConfig = nextJest({
  dir: './',
});

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',

  // Update this line to include .test.tsx and .test.ts files
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],

  // Module name mapping for mocks
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@/components/(.*)$': '<rootDir>/components/$1',
    '^@/lib/(.*)$': '<rootDir>/lib/$1',
    '^@/app/(.*)$': '<rootDir>/app/$1',
    '^next/navigation$': '<rootDir>/tests/unit/__mocks__/next/navigation.ts',
    '^next/image$': '<rootDir>/tests/unit/__mocks__/next/image.tsx',
    '^next/link$': '<rootDir>/tests/unit/__mocks__/next/link.tsx',
    '^js-cookie$': '<rootDir>/tests/unit/__mocks__/js-cookie.ts',
    '^framer-motion$': '<rootDir>/tests/unit/__mocks__/framer-motion.ts',
    '^uuid$': '<rootDir>/tests/unit/__mocks__/uuid.ts',
  },

  // Use default coverage behavior (only files touched by tests)
  coveragePathIgnorePatterns: [
    '<rootDir>/components/auth/AuthContext.tsx',
    '<rootDir>/components/navigation/LogInPromoBanner.tsx',
  ],

  // Enforce minimum coverage thresholds
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};

module.exports = createJestConfig(customJestConfig);
