#!/usr/bin/env node
/**
 * Vérifie qu'aucun fichier source ne dépasse MAX_LINES.
 * Usage: node scripts/check-lines.mjs [--max 500]
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const MAX = Number(process.argv.find((a) => a.startsWith("--max="))?.split("=")[1] ?? 500);

const SKIP_DIRS = new Set(["node_modules", "dist", ".git", "data", "__pycache__"]);
const EXT = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".css",
  ".py",
  ".mjs",
  ".cjs",
]);

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, files);
    else {
      const ext = name.slice(name.lastIndexOf("."));
      if (EXT.has(ext)) files.push(path);
    }
  }
  return files;
}

const offenders = [];
for (const file of walk(ROOT)) {
  const lines = readFileSync(file, "utf8").split("\n").length;
  if (lines > MAX) offenders.push({ file: relative(ROOT, file), lines });
}

offenders.sort((a, b) => b.lines - a.lines);

if (offenders.length) {
  console.error(`\n❌ ${offenders.length} fichier(s) dépassent ${MAX} lignes:\n`);
  for (const { file, lines } of offenders) {
    console.error(`  ${lines.toString().padStart(5)}  ${file}`);
  }
  process.exit(1);
}

console.log(`✓ Tous les fichiers source respectent la limite de ${MAX} lignes.`);
