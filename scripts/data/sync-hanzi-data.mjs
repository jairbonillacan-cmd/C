import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");
const dataDir = path.join(rootDir, "src", "data");
const sourceDir = path.join(rootDir, "node_modules", "hanzi-writer-data");
const outDir = path.join(rootDir, "public", "hanzi-data");

const dataFiles = [
  "module0-phonetics.ts",
  "module1-components.ts",
  "module1-lexemes.ts",
  "module1-dialogues.ts",
  "module1-patterns.ts",
  "trainingExtras.ts",
];

const hanziSet = new Set();
const hanRegex = /\p{Script=Han}/gu;

for (const file of dataFiles) {
  const fullPath = path.join(dataDir, file);
  if (!fs.existsSync(fullPath)) continue;
  const content = fs.readFileSync(fullPath, "utf8");
  for (const match of content.matchAll(hanRegex)) {
    hanziSet.add(match[0]);
  }
}

fs.mkdirSync(outDir, { recursive: true });

let copied = 0;
let totalBytes = 0;
const missing = [];

for (const ch of Array.from(hanziSet).sort()) {
  const srcFile = path.join(sourceDir, `${ch}.json`);
  const dstFile = path.join(outDir, `${ch}.json`);
  if (fs.existsSync(srcFile)) {
    fs.copyFileSync(srcFile, dstFile);
    totalBytes += fs.statSync(dstFile).size;
    copied += 1;
  } else {
    missing.push(ch);
  }
}

console.log(
  `[sync-hanzi-data] Copied ${copied} offline character JSON files (${(totalBytes / 1024).toFixed(1)} KB) to public/hanzi-data/`,
);
if (missing.length > 0) {
  console.log(`[sync-hanzi-data] Not found in hanzi-writer-data (${missing.length}): ${missing.join(", ")}`);
}
