/** @type {import('ts-jest').JestConfigWithTsJest} */
export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.ts'], // matches backend/tests/auth.test.ts
  moduleFileExtensions: ['ts', 'js', 'json', 'node'
  ]
};
