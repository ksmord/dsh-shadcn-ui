#!/usr/bin/env node
/**
 * Build the component map:
 *  1. Extract the canonical 62 component names from upstream _registry.ts
 *  2. Compare with data/components.json
 *  3. Append missing names as status:"canvas" (auto placeholder) and write back
 *  4. Print statistics
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const registryPath = path.resolve(
  root,
  "../../upstream/ui/apps/v4/registry/new-york-v4/ui/_registry.ts",
);
const dataPath = path.join(root, "data/components.json");

export function extractRegistryNames(registryText) {
  const names = [...registryText.matchAll(/\bname:\s*["']([^"']+)["']/g)].map((m) => m[1]);
  return [...new Set(names)];
}

export function titleCase(name) {
  return name
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function countBy(list, key) {
  const out = {};
  for (const item of list) out[item[key]] = (out[item[key]] ?? 0) + 1;
  return out;
}

function main() {
  const registryText = readFileSync(registryPath, "utf8");
  const names = extractRegistryNames(registryText);
  const list = JSON.parse(readFileSync(dataPath, "utf8"));
  if (!Array.isArray(list)) throw new Error("data/components.json must be a JSON array");

  const have = new Set(list.map((x) => x.name));
  const missing = names.filter((n) => !have.has(n));
  let added = 0;
  for (const name of missing) {
    list.push({
      name,
      title: titleCase(name),
      category: "基础",
      dsh: ["text"],
      status: "canvas",
      note: "自动补全：上游新增组件，尚未手工映射。",
    });
    added++;
  }
  if (added > 0) writeFileSync(dataPath, JSON.stringify(list, null, 2) + "\n", "utf8");

  const extras = list.filter((x) => !names.includes(x.name)).map((x) => x.name);
  const statusCounts = countBy(list, "status");
  const categoryCounts = countBy(list, "category");
  const covered = names.filter((n) => new Set(list.map((x) => x.name)).has(n)).length;

  console.log("component-map build");
  console.log(`  upstream registry : ${names.length}`);
  console.log(`  components.json   : ${list.length}`);
  console.log(`  added (canvas)    : ${added}`);
  console.log(`  coverage          : ${covered}/${names.length} (${((covered / names.length) * 100).toFixed(1)}%)`);
  console.log(`  status            : ${JSON.stringify(statusCounts)}`);
  console.log(`  category          : ${JSON.stringify(categoryCounts)}`);
  if (extras.length) console.log(`  extras (not in registry): ${extras.join(", ")}`);

  if (names.length !== 62) throw new Error(`expected 62 upstream names, got ${names.length}`);
  if (covered !== names.length) throw new Error(`coverage incomplete: ${covered}/${names.length}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
