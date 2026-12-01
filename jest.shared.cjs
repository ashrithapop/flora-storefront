// Jest settings shared by every app. Each app's jest.config.cjs loads this file.
const path = require('node:path');

const fromRoot = (...parts) => path.join(__dirname, ...parts);

module.exports = {
  testEnvironment: fromRoot('jest/environment.cjs'),
  testEnvironmentOptions: { url: 'http://localhost:3000/' },
  testMatch: ['<rootDir>/test/**/*.test.{ts,tsx}'],
  setupFilesAfterEnv: [fromRoot('jest/setup.cjs')],
  resetMocks: true,
  restoreMocks: true,
  transform: {
    '^.+\\.[jt]sx?$': [
      'babel-jest',
      {
        babelrc: false,
        configFile: false,
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          ['@babel/preset-react', { runtime: 'automatic' }],
          '@babel/preset-typescript',
        ],
        plugins: [fromRoot('jest/vite-env-plugin.cjs')],
      },
    ],
  },
  moduleNameMapper: {
    '\\.css$': fromRoot('jest/style.cjs'),
    // These packages only export ES modules, which Jest's resolver can't find.
    '^@flora/(contracts|api|store|ui)$': fromRoot('packages/$1/dist/index.js'),
  },
};
