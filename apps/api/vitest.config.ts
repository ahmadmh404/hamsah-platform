import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@hamsa/contracts": resolve(
        import.meta.dirname,
        "../../packages/contracts/src/index.ts",
      ),
    },
  },
  test: {
    environment: "node",
    globals: true,
    // PGlite applies the full v1 baseline migration in beforeAll hooks.
    hookTimeout: 30000,
    testTimeout: 30000,
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
    },
  },
});
