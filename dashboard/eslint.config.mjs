import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // SmoothUI ships these as upstream template code. Lint the Offskript
    // screens in dashboard-template, not the vendor chart and UI kit.
    "components/smoothui/**",
    "!components/smoothui/dashboard-template/**",
  ]),
]);

export default eslintConfig;
