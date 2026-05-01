import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Enforce no unused variables
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      // Disallow explicit `any`
      "@typescript-eslint/no-explicit-any": "error",
      // Ensure consistent type imports
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      // No console.log in domain or application layers
      "no-console": ["warn", { allow: ["warn", "error", "info"] }],
      // Enforce clean architecture layer boundaries via import restrictions
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["*/infrastructure/*"],
              message:
                "Do not import infrastructure directly. Use dependency injection via application ports.",
            },
          ],
        },
      ],
    },
  },
  {
    // Relax infrastructure layer — it's allowed to import third-party libs
    files: ["src/infrastructure/**/*.ts"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    // Interfaces layer may import from application only
    files: ["src/interfaces/**/*.ts", "src/interfaces/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["*/domain/*"],
              message:
                "Interfaces layer must not import from domain. Use DTOs from application layer.",
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
