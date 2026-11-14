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
    // Vendored agent skills installed by `uipro init` — third-party scripts,
    // not this project's source.
    ".claude/**",
    // iCloud duplicate-on-conflict copies ("Envelope 2.tsx"), never intentional.
    "**/* [0-9].*",
  ]),
]);

export default eslintConfig;
