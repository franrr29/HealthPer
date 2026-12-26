const { createDefaultPreset } = require("ts-jest");

const tsJestTransformCfg = createDefaultPreset().transform;

module.exports = {
  testEnvironment: "node",

  // loading better auth as esm makes the first hooks of each suite slow
  testTimeout: 30000,

  setupFiles: [
    "<rootDir>/src/tests/setup.ts"
  ],

  transform: {
    ...tsJestTransformCfg,
  },
};