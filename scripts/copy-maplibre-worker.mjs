// Copia el worker de MapLibre a /public para servirlo con una URL estable.
// Next/Turbopack reescribe `import.meta.url`, así que MapLibre no puede
// resolver su worker por sí solo y se le indica con `setWorkerUrl()`.
import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const pkgPath = require.resolve("maplibre-gl/package.json");
const pkgDir = path.dirname(pkgPath);
const source = path.join(pkgDir, "dist", "maplibre-gl-worker.mjs");
const targetDir = path.join(process.cwd(), "public", "maplibre");

await mkdir(targetDir, { recursive: true });
await copyFile(source, path.join(targetDir, "maplibre-gl-worker.mjs"));
