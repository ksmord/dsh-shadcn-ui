#!/usr/bin/env node
/**
 * Validate data/components.json against the upstream _registry.ts:
 *  - 62/62 coverage, no extras, no duplicates
 *  - status and category are in the allowed sets
 *  - every entry has a non-empty dsh array, title and note
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const registryPath = path.resolve(
  root,
  "../../upstream/ui/apps/v4/registry/new-york-v4/ui/_registry.ts",
);
const dataPath = path.join(root, "data/components.json");

const STATUS = new Set(["native", "composed", "app", "canvas"]);
const CATEGORY = new Set(["基础", "布局", "表单", "数据展示", "反馈", "导航", "浮层", "聊天"]);

const registryText = readFileSync(registryPath, "utf8");
const names = [...new Set([...registryText.matchAll(/\bname:\s*["']([^"']+)["']/g)].map((m) => m[1]))];
const list = JSON.parse(readFileSync(dataPath, "utf8"));

const errors = [];
if (!Array.isArray(list)) errors.push("components.json is not a JSON array");
if (names.length !== 62) errors.push(`upstream registry: expected 62 names, got ${names.length}`);
if (list.length !== 62) errors.push(`components.json: expected 62 entries, got ${list.length}`);

const seen = new Set();
const nameSet = new Set(names);
for (const [i, item] of list.entries()) {
  const at = `#${i} ${item?.name ?? "?"}`;
  if (!item || typeof item !== "object") {
    errors.push(`${at}: not an object`);
    continue;
  }
  if (typeof item.name !== "string" || !item.name) errors.push(`${at}: missing name`);
  if (seen.has(item.name)) errors.push(`${at}: duplicate name`);
  seen.add(item.name);
  if (!nameSet.has(item.name)) errors.push(`${at}: extra (not in upstream registry)`);
  if (typeof item.title !== "string" || !item.title.trim()) errors.push(`${at}: missing title`);
  if (!CATEGORY.has(item.category)) errors.push(`${at}: invalid category ${JSON.stringify(item.category)}`);
  if (!STATUS.has(item.status)) errors.push(`${at}: invalid status ${JSON.stringify(item.status)}`);
  if (!Array.isArray(item.dsh) || item.dsh.length === 0 || item.dsh.some((x) => typeof x !== "string" || !x.trim()))
    errors.push(`${at}: dsh must be a non-empty string array`);
  if (typeof item.note !== "string" || !item.note.trim()) errors.push(`${at}: missing note`);
}
for (const n of names) if (!seen.has(n)) errors.push(`missing from components.json: ${n}`);

const byStatus = {};
for (const x of list) byStatus[x.status] = (byStatus[x.status] ?? 0) + 1;
const byCategory = {};
for (const x of list) byCategory[x.category] = (byCategory[x.category] ?? 0) + 1;

console.log("component-map validate");
console.log(`  upstream: ${names.length}, entries: ${list.length}, covered: ${seen.size}/${names.length}`);
console.log(`  status: ${JSON.stringify(byStatus)}`);
console.log(`  category: ${JSON.stringify(byCategory)}`);
if (errors.length) {
  console.error(`FAIL (${errors.length}):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log("OK 62/62 coverage, no extras, statuses valid, dsh non-empty.");
