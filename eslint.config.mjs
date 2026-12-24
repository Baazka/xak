import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,

  // Build гаралт ба гадны файлуудыг lint хийхгүй
  globalIgnores([".next/**", "out/**", "build/**", "uploads/**", "next-env.d.ts"]),

  // ⭐ Custom rules
  {
    rules: {
      quotes: ["error", "double", { avoidEscape: true }],
    },
  },
]);
