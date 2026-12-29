import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const customJestConfig = {
  testEnvironment: "jsdom",
  testEnvironmentOptions: {
    customExportConditions: ["node", "node-addons"],
  },
  setupFiles: ["<rootDir>/jest.polyfills.mjs"],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  clearMocks: true,
  maxWorkers: "50%",
  modulePathIgnorePatterns: ["<rootDir>/.next/"],
  testPathIgnorePatterns: ["<rootDir>/node_modules/"],
  moduleNameMapper: {
    "^msw$": "<rootDir>/node_modules/msw/lib/core/index.js",
    "^msw/node$": "<rootDir>/node_modules/msw/lib/node/index.js",
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@app/(.*)$": "<rootDir>/src/app/$1",
    "^@features/(.*)$": "<rootDir>/src/features/$1",
    "^@common/(.*)$": "<rootDir>/src/common/$1",
    "^server-only$": "<rootDir>/test/mocks/server-only.ts",
  },
};

const buildJestConfig = createJestConfig(customJestConfig);

// Allowlist only ESM-only packages needed by MSW/tests so SWC skips CJS node_modules.
const esmPackages = "msw|@mswjs|@open-draft|rettime|until-async|outvariant|headers-polyfill|strict-event-emitter|@bundled-es-modules";
const esmNodeModulesPattern = `/node_modules/(?!(\\.pnpm/(?:${esmPackages})|${esmPackages}))`;

async function buildFinalJestConfig() {
  const config = await buildJestConfig();
  const { maxWorkers, ...projectConfig } = config;
  const browserTests = ["<rootDir>/src/common/hooks/**/*.test.ts"];
  const sharedConfig = {
    ...projectConfig,
    transformIgnorePatterns: [esmNodeModulesPattern, "^.+\\.module\\.(css|sass|scss)$"],
  };

  return {
    maxWorkers,
    projects: [
      {
        ...sharedConfig,
        displayName: "node",
        testEnvironment: "node",
        setupFiles: [],
        setupFilesAfterEnv: [],
        testMatch: ["<rootDir>/**/__tests__/**/*.?([mc])[jt]s", "<rootDir>/**/?(*.)+(spec|test).?([mc])[jt]s"],
        testPathIgnorePatterns: [...config.testPathIgnorePatterns, "<rootDir>/src/common/hooks/"],
      },
      {
        ...sharedConfig,
        displayName: "browser",
        testMatch: ["<rootDir>/**/__tests__/**/*.?([mc])[jt]sx", "<rootDir>/**/?(*.)+(spec|test).?([mc])[jt]sx", ...browserTests],
      },
    ],
  };
}

export default buildFinalJestConfig;
