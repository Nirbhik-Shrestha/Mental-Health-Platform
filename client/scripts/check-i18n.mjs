// Verifies translations: every static t("key") used in src exists in en.js,
// and en.js / ne.js define exactly the same keys. Run: npm run check:i18n
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src");
const load = async (file) => (await import(pathToFileURL(path.join(root, "i18n", file)).href)).default;
const [en, ne] = await Promise.all([load("en.js"), load("ne.js")]);

// Leaf keys; plural objects ({ one, other }) and arrays count as one key.
function flatten(node, prefix = "", out = new Set()) {
  for (const [key, value] of Object.entries(node)) {
    const full = prefix ? `${prefix}.${key}` : key;
    const isLeaf = typeof value === "string" || Array.isArray(value) || value?.other !== undefined;
    if (isLeaf) out.add(full);
    else flatten(value, full, out);
  }
  return out;
}

const enKeys = flatten(en);
const neKeys = flatten(ne);
const problems = [];

for (const key of enKeys) if (!neKeys.has(key)) problems.push(`missing in ne.js: ${key}`);
for (const key of neKeys) if (!enKeys.has(key)) problems.push(`only in ne.js: ${key}`);

const sourceFiles = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(jsx?|mjs)$/.test(entry.name) && !full.includes(`${path.sep}i18n${path.sep}`)) sourceFiles.push(full);
  }
};
walk(root);

const used = new Set();
for (const file of sourceFiles) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(/\bt\(\s*["']([\w.-]+)["']/g)) used.add(match[1]);
  for (const match of source.matchAll(/\?\s*["']([a-zA-Z]+\.[\w.-]+)["']\s*:\s*["']([a-zA-Z]+\.[\w.-]+)["']/g)) {
    used.add(match[1]);
    used.add(match[2]);
  }
}
const lookup = (key) => key.split(".").reduce((node, part) => node?.[part], en);
for (const key of used) if (lookup(key) === undefined) problems.push(`used but not defined: ${key}`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`i18n OK: ${enKeys.size} keys in both languages, ${used.size} static keys used.`);
