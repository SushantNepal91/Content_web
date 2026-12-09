module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^next/(.*)$': '<rootDir>/node_modules/next/dist/$1',
    '^.+\\.(css|less|scss)$': 'identity-obj-proxy',
    '^next/image$': '<rootDir>/test/__mocks__/next-image.js',
    '^next/link$': '<rootDir>/test/__mocks__/next-link.js'
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest'
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
};
