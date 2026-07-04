#!/usr/bin/env node
/**
 * Retire le bloc d'imports parasite (lignes 1-32) injecté par migrate.mjs.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const marker = 'import { AiMessage } from "@/features/ai/components/AiMessage"';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (path.endsWith(".tsx") || path.endsWith(".ts")) out.push(path);
  }
  return out;
}

const files = walk(join(root, "src"));

let cleaned = 0;
for (const file of files) {
  const content = readFileSync(file, "utf8");
  if (!content.includes(marker)) continue;

  const lines = content.split("\n");
  const markerIdx = lines.findIndex((l) => l.includes(marker));
  if (markerIdx < 0) continue;

  // Bloc parasite : react + lucide + constants jusqu'à ForumNavMenu (ou AiMessage seul)
  let start = 0;
  let end = markerIdx;
  if (lines[end + 1]?.includes("ForumNavMenu")) end += 1;
  // ligne vide après
  if (lines[end + 1] === "") end += 1;

  const rest = lines.slice(end + 1).join("\n");
  writeFileSync(file, rest.startsWith("\n") ? rest.slice(1) : rest);
  cleaned++;
  console.log("cleaned", file.replace(root + "/", ""));
}

console.log(`\n${cleaned} fichier(s) nettoyé(s).`);
