import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Componentes copiados desde registries (shadcn/ui, React Bits, Magic UI,
    // Aceternity UI, Motion Primitives). Son código de terceros que se actualiza
    // con el CLI, así que no les aplicamos las reglas más estrictas del
    // React Compiler ni de tipos.
    files: [
      "src/components/ui/**/*.{ts,tsx}",
      "src/components/react-bits/**/*.{ts,tsx}",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/exhaustive-deps": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  globalIgnores([
    ".next/**",
    ".vercel/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);
