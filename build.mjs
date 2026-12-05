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

const byCat = new Map();
categories.forEach((c) => byCat.set(c.id, []));

for (const block of legacy) {
  if (!byCat.has(block.id)) throw new Error(`legacy category not in categories.json: ${block.id}`);
  byCat.get(block.id).push(...block.items);
}

for (const item of additions) {
  if (!byCat.has(item.cat)) throw new Error(`addition with unknown cat: ${item.cat} (${item.id})`);
  const { cat, ...rest } = item;
  byCat.get(item.cat).push(rest);
}

const now = new Date();
const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

const data = {
  meta: {
    version: "3.0.0",
    updated: process.env.BUILD_DATE || localDate,
    repo: "https://github.com/davish/ops-troubleshooting"
  },
  categories: categories
    .map((c) => ({
      id: c.id,
      es: c.es,
      en: c.en,
      group: c.group,
      items: byCat.get(c.id)
    }))
    .filter((c) => c.items.length)
};

const fonts = {
  __FONT_SANS__: "ibm-plex-sans-latin.woff2",
  __FONT_COND__: "ibm-plex-sans-condensed-700-latin.woff2",
  __FONT_MONO__: "ibm-plex-mono-400-latin.woff2",
  __FONT_MONO_BOLD__: "ibm-plex-mono-700-latin.woff2"
};

let css = fs.readFileSync(path.join(ROOT, "src/styles.css"), "utf8");
for (const [token, file] of Object.entries(fonts)) {
  const b64 = fs.readFileSync(path.join(ROOT, "src/fonts", file)).toString("base64");
  css = css.replace(token, `data:font/woff2;base64,${b64}`);
}

const app = fs.readFileSync(path.join(ROOT, "src/app.js"), "utf8");
let html = fs.readFileSync(path.join(ROOT, "src/index.template.html"), "utf8");

const json = JSON.stringify(data).replace(/</g, "\\u003c");
const total = data.categories.reduce((s, c) => s + c.items.length, 0);

html = html
  .replace("/*__STYLES__*/", () => css)
  .replace("/*__DATA__*/", () => json)
  .replace("/*__APP__*/", () => app)
  .replace(
    '<meta name="description" content="Guía de troubleshooting IT offline, bilingüe, por niveles L1/L2/L3. 145 ítems con diagnóstico, causa, solución y verificación.">',
    `<meta name="description" content="Guía de troubleshooting IT offline, bilingüe, por niveles L1/L2/L3. ${total} ítems con diagnóstico, causa, solución y verificación.">`
  );

fs.writeFileSync(path.join(ROOT, "index.html"), html);
const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
console.log(`index.html · ${data.categories.length} categorías · ${total} ítems · ${kb} KB`);
