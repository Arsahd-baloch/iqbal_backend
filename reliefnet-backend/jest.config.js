module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup/db.setup.js'],
  globalTeardown: '<rootDir>/tests/teardown.js',
  testPathIgnorePatterns: ['/node_modules/'],
  detectOpenHandles: true,
};