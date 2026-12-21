import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    ".open-next/**",
    ".vercel/**",
    ".wrangler/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Worker de MapLibre copiado por scripts/copy-maplibre-worker.mjs.
    "public/maplibre/**",
  ]),
]);
