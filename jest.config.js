export default {
  testEnvironment: 'node',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/**/index.js'
  ],
  coverageThreshold: {
    global: { lines: 70 }
  },
  coverageReporters: ['text', 'html'],
  restoreMocks: true
};
