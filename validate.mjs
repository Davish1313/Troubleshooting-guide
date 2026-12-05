import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

const categories = read("src/data/categories.json");
const legacy = read("src/data/legacy.json");
const additions = fs
  .readdirSync(path.join(ROOT, "src/data"))
  .filter((f) => /^additions-.*\.json$/.test(f))
  .sort()
  .flatMap((f) => read(`src/data/${f}`));

const PLATFORMS = ["windows", "macos", "ios", "linux", "docker", "kubernetes"];
const LEVELS = ["L1", "L2", "L3"];
const RISKS = ["low", "medium", "high"];
const BAD_TAG = /<(script|style|img|div|span|a|iframe|details|summary|button)\b/i;

const errors = [];
const warnings = [];
const ids = new Set();
const all = [];

const checkBi = (where, obj, required = true) => {
  if (!obj) {
    if (required) errors.push(`${where}: missing bilingual field`);
    return;
  }
  if (typeof obj === "string") {
    if (BAD_TAG.test(obj)) errors.push(`${where}: html tag in content`);
    if (!obj.trim()) errors.push(`${where}: empty string`);
    return;
  }
  if (!obj.es || !obj.en) errors.push(`${where}: missing es/en`);
  for (const k of ["es", "en"]) {
    if (obj[k] && BAD_TAG.test(obj[k])) errors.push(`${where}.${k}: html tag in content`);
  }
};

for (const block of legacy) {
  block.items.forEach((it, i) => {
    const where = `legacy ${block.id}[${i}] ${it.id}`;
    if (!it.id) errors.push(`${where}: no id`);
    if (ids.has(it.id)) errors.push(`${where}: duplicate id`);
    ids.add(it.id);
    if (!LEVELS.includes(it.level)) errors.push(`${where}: bad level ${it.level}`);
    if (!RISKS.includes(it.risk)) errors.push(`${where}: bad risk ${it.risk}`);
    if (!Array.isArray(it.platforms)) errors.push(`${where}: platforms not array`);
    else it.platforms.forEach((p) => PLATFORMS.includes(p) || errors.push(`${where}: bad platform ${p}`));
    checkBi(where + " q", it.q);
    if (!Array.isArray(it.steps) || !it.steps.length) errors.push(`${where}: no steps`);
    else it.steps.forEach((s, j) => checkBi(`${where} step${j}`, s));
    all.push(it);
  });
}

for (const it of additions) {
  const where = `addition ${it.cat}/${it.id}`;
  if (!it.id) errors.push(`${where}: no id`);
  if (ids.has(it.id)) errors.push(`${where}: duplicate id`);
  ids.add(it.id);
  if (!LEVELS.includes(it.level)) errors.push(`${where}: bad level ${it.level}`);
  if (!RISKS.includes(it.risk)) errors.push(`${where}: bad risk ${it.risk}`);
  it.platforms.forEach((p) => PLATFORMS.includes(p) || errors.push(`${where}: bad platform ${p}`));
  checkBi(where + " q", it.q);
  ["why", "cause", "verify", "escalate", "followup"].forEach((k) => it[k] && checkBi(`${where} ${k}`, it[k]));
  ["triage", "diag", "fix", "prevent"].forEach((k) => {
    if (!it[k]) return;
    it[k].forEach((s, j) => checkBi(`${where} ${k}[${j}]`, s));
  });
  if (!it.diag && !it.steps) warnings.push(`${where}: no diagnostic steps`);
  if (!it.verify) warnings.push(`${where}: no verify step`);
  if (it.q && it.q.es && it.q.es.trim().endsWith("?") && !it.q.es.trim().startsWith("¿"))
    warnings.push(`${where}: q.es missing ¿`);
  all.push(it);
}

const catIds = new Set(categories.map((c) => c.id));
additions.forEach((it) => catIds.has(it.cat) || errors.push(`addition ${it.id}: unknown category ${it.cat}`));

const perCat = {};
categories.forEach((c) => (perCat[c.id] = 0));
legacy.forEach((b) => (perCat[b.id] = b.items.length));
additions.forEach((it) => (perCat[it.cat] = (perCat[it.cat] || 0) + 1));

const emptyCats = Object.entries(perCat).filter(([id, n]) => n === 0 && id !== "windows");
emptyCats.forEach(([id]) => warnings.push(`category ${id}: no items`));

const risk = { low: 0, medium: 0, high: 0 };
all.forEach((it) => risk[it.risk]++);
const levels = { L1: 0, L2: 0, L3: 0 };
all.forEach((it) => levels[it.level]++);

console.log(`items: ${all.length}`);
console.log(`levels: ${JSON.stringify(levels)}`);
console.log(`risk: ${JSON.stringify(risk)}`);
console.log(`categories with items: ${Object.values(perCat).filter(Boolean).length}/${categories.length}`);
console.log(`thin categories (<=2): ${Object.entries(perCat).filter(([, n]) => n > 0 && n <= 2).map(([id, n]) => id + ":" + n).join(", ")}`);

if (warnings.length) {
  console.log(`\nwarnings (${warnings.length}):`);
  warnings.slice(0, 20).forEach((w) => console.log("  - " + w));
  if (warnings.length > 20) console.log(`  … ${warnings.length - 20} more`);
}
if (errors.length) {
  console.error(`\nERRORS (${errors.length}):`);
  errors.slice(0, 40).forEach((e) => console.error("  - " + e));
  process.exit(1);
}
console.log("\nvalidation OK");
