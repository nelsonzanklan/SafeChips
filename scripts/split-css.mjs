#!/usr/bin/env node
/**
 * Découpe globals.css en modules ≤500 lignes.
 * Usage: node scripts/split-css.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src/styles/globals.css");
const outDir = join(root, "src/styles/modules");

const CHUNKS = [
  { file: "01-tokens-base.css", start: 1, end: 450 },
  { file: "02-nav-layout.css", start: 451, end: 794 },
  { file: "03-ideas-cards.css", start: 795, end: 1294 },
  { file: "04-ideas-detail.css", start: 1295, end: 1794 },
  { file: "05-pages-misc.css", start: 1795, end: 2352 },
  { file: "06-modals-dock.css", start: 2353, end: 2869 },
  { file: "07-challenge-ai.css", start: 2870, end: 3344 },
  { file: "08-home-shell.css", start: 3345, end: 3795 },
  { file: "09-news-needs.css", start: 3796, end: Infinity },
];

const lines = readFileSync(src, "utf8").split("\n");
mkdirSync(outDir, { recursive: true });

const imports = [];
for (const chunk of CHUNKS) {
  const slice = lines.slice(chunk.start - 1, chunk.end === Infinity ? undefined : chunk.end);
  if (!slice.length) continue;
  const path = join(outDir, chunk.file);
  writeFileSync(path, slice.join("\n") + "\n");
  imports.push(`@import "./modules/${chunk.file}";`);
  console.log(`${chunk.file}: ${slice.length} lines`);
}

const globals = `/* SafeChips — styles modulaires (max 500 lignes/fichier) */\n${imports.join("\n")}\n`;
writeFileSync(src, globals);
console.log("globals.css → imports only");
