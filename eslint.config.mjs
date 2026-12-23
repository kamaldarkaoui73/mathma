import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

// `compat.extends` does not add `files` patterns, and ESLint 9 only lints
// `.js/.mjs/.cjs` by default — attach TS/TSX patterns so `eslint .` covers
// the whole source tree.
const files = ["**/*.{js,jsx,mjs,cjs,ts,tsx}"];
const nextConfigs = compat.extends("next/core-web-vitals", "next/typescript").map((config) => ({
  ...config,
  files,
}));

const eslintConfig = [
  {
    ignores: [".next/**", "node_modules/**", "out/**", "next-env.d.ts"],
  },
  ...nextConfigs,
];

export default eslintConfig;
