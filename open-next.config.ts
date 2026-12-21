import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = {
  ...defineCloudflareConfig({}),
  // `npm run build` ya es el build de OpenNext; aquí evitamos recursión y
  // ejecutamos solo el build de Next.js.
  buildCommand: "npm run build:next",
};

export default config;
