import typescriptEslint from "@typescript-eslint/eslint-plugin";
import typescriptParser from "@typescript-eslint/parser";
import prettierConfig from "eslint-config-prettier";

export default [
  {
    files: ["src/**/*.ts"],
    ignores: ["dist", "node_modules"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parser: typescriptParser,
      parserOptions: {
        project: "./tsconfig.json",
      },
    },
    plugins: {
      "@typescript-eslint": typescriptEslint,
    },
    rules: {
      ...typescriptEslint.configs.recommended.rules,
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["src/features/home/presentation/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../../../db",
                "../../../db/*",
                "@/db/*",
                "../infrastructure",
                "../infrastructure/*",
                "@/features/home/infrastructure",
                "@/features/home/infrastructure/*",
                "../../infrastructure",
                "../../infrastructure/*",
              ],
              message:
                "Home presentation must use application ports, never database or infrastructure adapters.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/home/infrastructure/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "hono",
                "hono/*",
                "@hamsa/contracts",
                "../presentation",
                "../presentation/*",
                "@/features/*",
              ],
              message:
                "Home infrastructure may implement application ports but must not depend on presentation or other features.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/home/application/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            "hono",
            "drizzle-orm",
            "@hamsa/contracts",
            "../../../db",
            "../../../middleware",
            "@/db",
            "@/middleware",
          ],
          patterns: [
            {
              group: [
                "hono/*",
                "drizzle-orm/*",
                "../../../db/*",
                "../../../middleware/*",
                "@/db/*",
                "@/middleware/*",
                "@/features/*",
                "../../features/*",
                "../infrastructure",
                "../infrastructure/*",
                "../presentation",
                "../presentation/*",
              ],
              message:
                "Home application must depend only on its own application and domain types.",
            },
          ],
        },
      ],
    },
  },
  prettierConfig,
];
