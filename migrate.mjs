import fs from "node:fs";
import path from "node:path";

// One-off migration: reads the legacy v2 single-file guide and emits typed data
// under src/data/legacy.json. Reproducible so the old content never gets lost.

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const LEGACY = path.join(ROOT, "troubleshooting-guide-v2.html");
const OUT = path.join(ROOT, "src", "data", "legacy.json");

const src = fs.readFileSync(LEGACY, "utf8");
const a = src.indexOf("const data = {");
const b = src.indexOf("const i18n = {");
const literal = src.slice(a + "const data = ".length, b).trim().replace(/;\s*$/, "");
const data = (0, eval)(`(${literal})`);

const catMeta = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "data", "categories.json"), "utf8"));
const idFor = Object.fromEntries(catMeta.map((c) => [c.legacyKey, c.id]));
const platformsFor = Object.fromEntries(catMeta.map((c) => [c.legacyKey, c.platforms]));

const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

const HIGH = /cluster-admin|rm -rf|chmod 777|mkfs|diskpart|format \/[a-z]|drop table|kill -9|--force\b|del \/[fsq]|remove-item[^\n]*-recurse|prune -a/i;
const MED = /chmod|chown|systemctl restart|reboot|restart|remove-item|uninstall|purge|reset|disable|revoke/i;

// Per-item platform inference: category-level tags lied (VPN and Servers were
// tagged WINDOWS, hiding cross-platform items on macOS). We only narrow a
// category's platform list; universal categories stay universal so nothing is
// hidden by a filter.
const SIGNALS = {
  windows: /\bipconfig|netsh|powershell|get-[a-z]+|set-[a-z]+|test-[a-z]+|restart-service|services\.msc|event viewer|reg (?:add|query)|gpupdate|gpresult|wmic|dism|sfc \/|certutil|chkdsk|bootrec|bcdedit|winhttp|w32tm|\.msi|task manager|resource monitor|windirstat|treesize|smb|ntfs|active directory|iLO|iDRAC\b/gi,
  macos: /\bnetworksetup|scutil|launchctl|defaults write|dscl|pkgutil|softwareupdate|system_profiler|keychain|jamf|\/applications|\.dmg|filevault\b/gi,
  linux: /\bsystemctl|journalctl|\bapt(?:-get)?\b|dpkg|yum|dnf \/|\/etc\/|chmod|chown|nmcli|\bss -|iptables|ufw|\bmount\b|df -h|\btop\b|htop|tail -f|\/var\/log|mdadm|smartctl\b/gi
};
const hits = (text, re) => (text.match(re) || []).length;
function platformsForItem(text, base) {
  if (!base || !base.length) return base; // universal stays universal
  const score = {};
  for (const [p, re] of Object.entries(SIGNALS)) score[p] = hits(text, re);
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  if (!best || best[1] === 0) return base;
  const picked = Object.entries(score).filter(([, n]) => n === best[1]).map(([p]) => p);
  const narrowed = base.filter((p) => picked.includes(p));
  return narrowed.length ? narrowed : base;
}

const used = new Set();
const out = [];

for (const [legacyKey, cat] of Object.entries(data)) {
  if (!idFor[legacyKey]) throw new Error(`unknown category: ${legacyKey}`);
  const items = cat.items.map((it) => {
    let id = slug(it.q_en);
    while (used.has(id)) id += "-2";
    used.add(id);
    const text = it.q_en + " " + it.a_en.join(" ") + " " + it.a_es.join(" ");
    const steps = it.a_es.map((es, i) => ({ es, en: it.a_en[i] ?? es }));
    return {
      id,
      level: it.level || "L2",
      platforms: platformsForItem(text, platformsFor[legacyKey]),
      risk: HIGH.test(text) ? "high" : MED.test(text) ? "medium" : "low",
      q: {
        es: /[?]$/.test(it.q_es) && !it.q_es.startsWith("¿") ? "¿" + it.q_es : it.q_es,
        en: it.q_en
      },
      steps,
    };
  });
  out.push({ id: idFor[legacyKey], items });
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
const n = out.reduce((s, c) => s + c.items.length, 0);
console.log(`wrote ${OUT}: ${out.length} categories, ${n} items`);
const risk = { low: 0, medium: 0, high: 0 };
for (const c of out) for (const i of c.items) risk[i.risk]++;
console.log("risk:", risk);
