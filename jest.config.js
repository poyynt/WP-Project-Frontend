module.exports = {
    preset: 'ts-jest',              // Use ts-jest preset for TypeScript support
    testEnvironment: 'jsdom',        // Simulates a browser-like environment
    transform: {
        "^.+\\.tsx?$": "ts-jest"      // Transform .ts and .tsx files using ts-jest
    },
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',  // If using aliases in imports (optional)
    },
    setupFiles: [
        '<rootDir>/src/setupTests.ts'
    ],
    setupFilesAfterEnv: ['@testing-library/jest-dom'], // For extending jest-dom matchers
};