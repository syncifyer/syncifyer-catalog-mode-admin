/**
 * Copies the production build into the plugin: dist/main.js, dist/main.css -> ../plugin/assets/admin/
 */
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assets = resolve(root, "../plugin/assets/admin");
rmSync(assets, { recursive: true, force: true });
mkdirSync(assets, { recursive: true });
for (const file of ["main.js", "main.css"]) {
  const from = resolve(root, "dist", file);
  if (!existsSync(from)) {
    console.error(`Missing build file: ${from} (run npm run build)`);
    process.exit(1);
  }
  cpSync(from, resolve(assets, file));
}
console.log(`Copied build to ${assets}`);
