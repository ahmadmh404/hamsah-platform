module.exports = {
  preset: "jest-expo",
  setupFiles: ["<rootDir>/jest.setup.ts"],
  setupFilesAfterEnv: [
    "@testing-library/react-native/matchers",
    "<rootDir>/jest.setup-after-env.ts",
  ],

  transformIgnorePatterns: [
    "/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|react-native-safe-area-context|expo|@expo|@expo-google-fonts|expo-modules-core|react-native-css-interop|nativewind|@gorhom|@testing-library)/)",
    "/node_modules/react-native-reanimated/plugin/",
    "/node_modules/@react-native/babel-preset/",
  ],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
    "^@hamsa/contracts$": "<rootDir>/../../packages/contracts/src",
  },
  testMatch: ["**/__tests__/**/*.test.{ts,tsx}", "**/*.test.{ts,tsx}"],
  testPathIgnorePatterns: ["/node_modules/", "<rootDir>/.inspiration/"],
  collectCoverageFrom: [
    "app/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "lib/**/*.{ts,tsx}",
    "hooks/**/*.{ts,tsx}",
  ],
};
