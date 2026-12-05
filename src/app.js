/* global DB */
(() => {
  "use strict";

  const L = {
    es: {
      search: "Buscar síntoma, comando, error o etiqueta",
      filters: "Filtros",
      close: "Cerrar filtros",
      level: "Nivel",
      platform: "Plataforma",
      categories: "Categorías",
      all: "Todos",
      allF: "Todas",
      universal: "Multiplataforma",
      results: "resultados",
      result: "resultado",
      items: "ítems",
      clear: "Limpiar filtros",
      emptyTitle: "Sin resultados para esa búsqueda",
      emptyBody: "Probá con el código de error, el nombre del sistema o una palabra del síntoma. La búsqueda ignora tildes y mayúsculas.",
      emptyClear: "Limpiar búsqueda y filtros",
      copy: "Copiar",
      copied: "Copiado",
      confirm: "Confirmar",
      copyLink: "Copiar enlace",
      linkCopied: "Enlace copiado",
      known: "Marcar como sabido",
      unmark: "Quitar de sabidos",
      knownYes: "Sabido",
      study: "Estudio",
      random: "Ítem al azar",
      onlyUnknown: "Solo no sabidos",
      progress: "sabidos",
      export: "Exportar",
      theme: "Cambiar tema",
      lang: "Idioma",
      skip: "Saltar al contenido",
      version: "Versión",
      updated: "Actualizado",
      riskHigh: "Alto riesgo",
      riskMedium: "Revisar",
      why: "Por qué pasa",
      triage: "Triaje",
      diag: "Diagnóstico",
      steps: "Diagnóstico y solución",
      cause: "Causa probable",
      fix: "Solución",
      verify: "Verificación",
      escalate: "Escalar si",
      prevent: "Prevención",
      followup: "Pregunta de entrevista",
      cat: "Categoría",
      copyCmd: "Copiar comando",
      multimatch: "Multiplataforma",
      railNote: "Los ítems multiplataforma tienen su propio filtro y no se mezclan con las plataformas.",
      print: "Imprimir",
      source: "Fuente"
    },
    en: {
      search: "Search symptom, command, error or tag",
      filters: "Filters",
      close: "Close filters",
      level: "Level",
      platform: "Platform",
      categories: "Categories",
      all: "All",
      allF: "All",
      universal: "Cross-platform",
      results: "results",
      result: "result",
      items: "items",
      clear: "Clear filters",
      emptyTitle: "No results for that search",
      emptyBody: "Try the error code, the system name, or a word from the symptom. Search ignores accents and case.",
      emptyClear: "Clear search and filters",
      copy: "Copy",
      copied: "Copied",
      confirm: "Confirm",
      copyLink: "Copy link",
      linkCopied: "Link copied",
      known: "Mark as known",
      unmark: "Remove from known",
      knownYes: "Known",
      study: "Study",
      random: "Random item",
      onlyUnknown: "Unknown only",
      progress: "known",
      export: "Export",
      theme: "Toggle theme",
      lang: "Language",
      skip: "Skip to content",
      version: "Version",
      updated: "Updated",
      riskHigh: "High risk",
      riskMedium: "Check first",
      why: "Why it happens",
      triage: "Triage",
      diag: "Diagnose",
      steps: "Diagnose and fix",
      cause: "Likely cause",
      fix: "Fix",
      verify: "Verify",
      escalate: "Escalate if",
      prevent: "Prevent",
      followup: "Interview question",
      cat: "Category",
      copyCmd: "Copy command",
      multimatch: "Cross-platform",
      railNote: "Cross-platform items have their own filter and are not mixed into platform views.",
      print: "Print",
      source: "Source"
    }
  };

  const PLATFORMS = [
    ["windows", "Windows"],
    ["macos", "macOS"],
    ["ios", "iOS"],
    ["linux", "Linux"],
    ["docker", "Docker"],
    ["kubernetes", "Kubernetes"]
  ];

  const LEVELS = [
    ["L1", "L1"],
    ["L2", "L2"],
    ["L3", "L3"]
  ];

  const GROUPS = [
    ["cliente", "Cliente", "Client"],
    ["sistema", "Sistema operativo", "Operating systems"],
    ["infra", "Infraestructura", "Infrastructure"],
    ["contenedores", "Contenedores", "Containers"],
    ["oficio", "Oficio y proceso", "Craft & process"]
  ];

  const KEY = "tsg.v3";
  const state = {
    lang: "es",
    level: "all",
    platform: "all",
    cat: "all",
    q: "",
    theme: null,
    study: false,
    onlyUnknown: false,
    known: new Set()
  };

  const t = (k) => (L[state.lang] && L[state.lang][k]) || L.es[k] || k;

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const FOLD_MAP = { a: "aáàâä", e: "eéèêë", i: "iíìîï", o: "oóòôö", u: "uúùûü", n: "nñ" };
  function regexFor(query) {
    let out = "";
    for (const ch of query) {
      const low = ch.toLowerCase();
      if (FOLD_MAP[low]) out += `[${FOLD_MAP[low]}]`;
      else out += ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    return new RegExp(out, "i");
  }

  /* ---------- data index ---------- */

  const items = [];
  const byId = new Map();
  DB.categories.forEach((cat) => {
    cat.items.forEach((it) => {
      const rec = { ...it, cat: cat.id, catName: cat, labels: catNames(cat) };
      rec.hay = haystack(rec);
      items.push(rec);
      byId.set(rec.id, rec);
    });
  });

  function catNames(cat) {
    return { es: cat.es, en: cat.en };
  }

  function texts(rec) {
    const out = [rec.q.es, rec.q.en, rec.labels.es, rec.labels.en, rec.id, (rec.tags || []).join(" ")];
    if (rec.why) out.push(rec.why.es, rec.why.en);
    ["triage", "diag", "fix", "prevent"].forEach((k) => {
      (rec[k] || []).forEach((s) => out.push(s.es, s.en, s.cmd || ""));
    });
    (rec.steps || []).forEach((s) => out.push(s.es, s.en));
    ["cause", "verify", "escalate", "followup"].forEach((k) => {
      if (rec[k]) out.push(rec[k].es, rec[k].en);
    });
    return out.filter(Boolean);
  }

  function haystack(rec) {
    return fold(texts(rec).join(" \n "));
  }

  /* ---------- filters ---------- */

  const UNIVERSAL = "universal";

  function matchPlatform(rec, p) {
    if (p === "all") return true;
    if (p === UNIVERSAL) return !rec.platforms || !rec.platforms.length;
    if (!rec.platforms || !rec.platforms.length) return false;
    return rec.platforms.includes(p);
  }

  function matchQuery(rec, tokens) {
    return tokens.every((tk) => rec.hay.includes(tk));
  }

  function filtered(opts = {}) {
    const tokens = state.q ? fold(state.q).split(/\s+/).filter(Boolean) : [];
    return items.filter((rec) => {
      if (!opts.ignoreLevel && state.level !== "all" && rec.level !== state.level) return false;
      if (!opts.ignorePlatform && !matchPlatform(rec, state.platform)) return false;
      if (!opts.ignoreCat && state.cat !== "all" && rec.cat !== state.cat) return false;
      if (state.study && state.onlyUnknown && state.known.has(rec.id)) return false;
      if (tokens.length && !matchQuery(rec, tokens)) return false;
      return true;
    });
  }

  function score(rec, tokens) {
    if (!tokens.length) return 0;
    const q = fold(rec.q.es + " " + rec.q.en);
    let s = 0;
    tokens.forEach((tk) => {
      if (q.includes(tk)) s += 10;
      if (fold((rec.tags || []).join(" ")).includes(tk)) s += 6;
    });
    return s;
  }

  /* ---------- sidebar ---------- */

  const $ = (sel, root = document) => root.querySelector(sel);

  function renderRail() {
    const counts = {
      level: {},
      platform: {},
      cat: {}
    };
    LEVELS.forEach(([l]) => (counts.level[l] = 0));
    PLATFORMS.forEach(([p]) => (counts.platform[p] = 0));
    counts.universal = 0;
    DB.categories.forEach((c) => (counts.cat[c.id] = 0));

    filtered({ ignoreLevel: true }).forEach((r) => {
      counts.level[r.level] = (counts.level[r.level] || 0) + 1;
    });
    filtered({ ignoreLevel: true, ignorePlatform: true }).forEach((r) => {
      if (!r.platforms || !r.platforms.length) counts.universal++;
      else PLATFORMS.forEach(([p]) => {
        if (r.platforms.includes(p)) counts.platform[p]++;
      });
    });
    filtered({ ignoreCat: true }).forEach((r) => (counts.cat[r.cat] = (counts.cat[r.cat] || 0) + 1));

    const lv = $("#levelList");
    lv.innerHTML = "";
    const allRow = row(t("all"), counts.level.L1 + counts.level.L2 + counts.level.L3, state.level === "all", () => {
      state.level = "all";
      commit();
    });
    lv.appendChild(allRow);
    LEVELS.forEach(([l]) => {
      const b = row(l, counts.level[l] || 0, state.level === l, () => {
        state.level = state.level === l ? "all" : l;
        commit();
      });
      b.classList.add("lvlrow");
      const pip = document.createElement("i");
      pip.className = "pip";
      pip.style.color = `var(--${l.toLowerCase()})`;
      b.querySelector("span").prepend(pip);
      lv.appendChild(b);
    });

    const pl = $("#platformList");
    pl.innerHTML = "";
    pl.appendChild(
      row(t("allF"), filtered({ ignorePlatform: true }).length, state.platform === "all", () => {
        state.platform = "all";
        commit();
      })
    );
    pl.appendChild(
      row(t("universal"), counts.universal || 0, state.platform === UNIVERSAL, () => {
        state.platform = state.platform === UNIVERSAL ? "all" : UNIVERSAL;
        commit();
      })
    );
    PLATFORMS.forEach(([p, label]) => {
      pl.appendChild(
        row(label, counts.platform[p] || 0, state.platform === p, () => {
          state.platform = state.platform === p ? "all" : p;
          commit();
        })
      );
    });

    const cl = $("#catList");
    cl.innerHTML = "";
    cl.appendChild(
      row(t("allF"), filtered({ ignoreCat: true }).length, state.cat === "all", () => {
        state.cat = "all";
        commit();
      })
    );
    GROUPS.forEach(([gid, es, en]) => {
      const cats = DB.categories.filter((c) => c.group === gid && (counts.cat[c.id] || state.cat === c.id));
      if (!cats.length) return;
      const head = document.createElement("li");
      head.className = "grp";
      head.textContent = state.lang === "en" ? en : es;
      cl.appendChild(head);
      cats.forEach((c) => {
        cl.appendChild(
          row(c[state.lang] || c.es, counts.cat[c.id] || 0, state.cat === c.id, () => {
            state.cat = state.cat === c.id ? "all" : c.id;
            commit();
          })
        );
      });
    });
  }

  function row(label, n, active, onClick) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-current", active ? "true" : "false");
    if (active) b.setAttribute("aria-pressed", "true");
    const span = document.createElement("span");
    span.textContent = label;
    const num = document.createElement("span");
    num.className = "n" + (n ? "" : " zero");
    num.textContent = String(n);
    b.append(span, num);
    b.addEventListener("click", () => {
      onClick();
      const rail = $("#rail");
      if (window.innerWidth <= 900 && rail) {
        rail.dataset.open = "false";
        $("#filtersBtn").setAttribute("aria-expanded", "false");
      }
    });
    li.appendChild(b);
    return li;
  }

  /* ---------- controls ---------- */

  function renderControls() {
    document.documentElement.lang = state.lang;
    document.title = state.lang === "es" ? "Guía de troubleshooting IT" : "IT troubleshooting guide";
    $("#brandTitle").textContent = document.title;
    $("#filtersBtn span").textContent = t("filters");
    $("#studyBtn span").textContent = t("study");
    $("#randomBtn").textContent = t("random");
    $("#onlyUnknownLabel").textContent = t("onlyUnknown");
    $("#clearBtn").textContent = t("clear");
    $("#searchInput").placeholder = t("search");
    $("#searchInput").setAttribute("aria-label", t("search"));
    $("#filtersBtn").setAttribute("aria-label", t("filters"));
    $("#filtersBtn").title = t("filters");
    $("#themeBtn").title = t("theme");
    $("#themeBtn").setAttribute("aria-label", t("theme"));
    $("#exportBtn").title = t("export");
    $("#exportBtn").setAttribute("aria-label", t("export"));
    $("#skipLink").textContent = t("skip");
    $("#brandSub").textContent =
      state.lang === "es"
        ? `${items.length} ítems · L1/L2/L3 · ES/EN · sin conexión`
        : `${items.length} items · L1/L2/L3 · ES/EN · offline`;
    document.querySelectorAll("[data-set-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.setLang === state.lang ? "true" : "false");
    });
    $("#levelLabel").textContent = t("level");
    $("#platformLabel").textContent = t("platform");
    $("#catLabel").textContent = t("categories");
    $("#railNote").textContent = t("railNote");
    $("#studyBarLabel").textContent =
      `${t("study")} · ${state.known.size} ${t("progress")} · ${state.lang === "es" ? "resto" : "remaining"} ${
        items.filter((i) => !state.known.has(i.id)).length
      }`;
    $("#metaVersion").textContent = "v" + DB.meta.version;
    $("#metaUpdated").textContent = `${t("updated")} ${DB.meta.updated}`;
  }

  /* ---------- list ---------- */

  function plain(text) {
    // Legacy steps: detect commands on the raw text, stash them, escape the
    // rest, then re-inject so placeholders like <pod> survive as text.
    const CMD =
      /(?:sudo\s+)?\b(?:kubectl|docker(?:-compose)?|systemctl|journalctl|apt(?:-get)?|dpkg|brew|defaults|dscl|networksetup|scutil|launchctl|ipconfig|netsh|reg|wmic|dism|sfc|chkdsk|bootrec|bcdedit|certutil|openssl|gpupdate|gpresult|nslookup|ping|tracert|traceroute|netstat|ifconfig|dig|host|ssh|scp|curl|tar|chmod|chown|mount|umount|df|du|lsof|truncate|mdadm|smartctl|qm|az|aws|gcloud|ufw|iptables|firewall-cmd|verifier|rm|cp|mv|ls|cat|grep|find|kill|ps|top|tail|head|mkdir|touch|(?:Get|Set|Test|New|Remove|Restart|Repair|Unlock|Enable|Disable|Reset|Import|Export|Invoke|Start|Stop)-[A-Za-z]+)\b(?:\s+(?:-{1,2}[\w-]+|\/[\w-]+|\+[\w]+|[0-9]{1,3}(?:\.[0-9]{1,3}){3}|(?!(?:and|or|the|to|in|on|at|with|for|if|then|than|from|is|are|was|were|be|been|check|run|open|use|verify|review|confirm|try|see|look|wait|ensure|so|as|by|of|it|this|that|which|when|where|while|after|before|until|into|over|under|between|an|a|en|al|la|el|los|las|un|una|unos|unas|de|del|y|e|o|u|por|para|con|sin|que|si|es|son|se|su|sus|lo|le|les|ver|revisar|comprobar|ejecutar|usar|abrir|confirmar|desde|hasta|sobre|entre|cuando|donde|mientras|después|antes|también|pero|más|muy|ya|no|ni|luego)\b)[A-Za-z0-9_<>À-ÿ][\w<>.:\/@={}-À-ÿ]*)){0,6}/g;
    const SAFE = [CMD];
    const found = [];
    let raw = String(text);
    SAFE.forEach((re) => {
      raw = raw.replace(re, (m) => {
        const clean = m.trim().replace(/[.]$/, "");
        if (clean.length < 3) return m;
        found.push(clean);
        return `\u0000${found.length - 1}\u0000`;
      });
    });
    const html = esc(raw).replace(/\u0000(\d+)\u0000/g, (_, i) => `<code class="cm">${esc(found[+i])}</code>`);
    return { html, cmds: [...new Set(found)] };
  }

  function section(label, contentHtml, tag = "div") {
    if (!contentHtml) return "";
    return `<div class="sec"><h3>${esc(label)}</h3>${contentHtml.replace(/^<div>|<\/div>$/g, "")}</div>`;
  }

  function listHtml(arr, ordered, risk) {
    if (!arr || !arr.length) return "";
    const tag = ordered ? "ol" : "ul";
    return `<${tag}>${arr
      .map((s) => {
        if (typeof s === "string") return `<li>${esc(s)}</li>`;
        const p = plain(s[state.lang] || s.es || "");
        const cmd = s.cmd ? `<div class="cmdline"><code>${esc(s.cmd)}</code>${copyBtn(s.cmd, risk)}</div>` : "";
        return `<li>${p.html}${cmd}</li>`;
      })
      .join("")}</${tag}>`;
  }

  function copyBtn(text, risk) {
    return `<button type="button" class="copy" data-copy="${esc(text)}"${
      risk === "high" ? ' data-confirm="1"' : ""
    } aria-label="${esc(t("copyCmd"))}">${copyGlyph()}<span>${esc(t("copy"))}</span></button>`;
  }

  const copyGlyph =
    () => `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/></svg>`;

  function itemHtml(rec) {
    const isKnown = state.known.has(rec.id);
    const badges = [];
    badges.push(`<span class="lvl ${rec.level.toLowerCase()}">${rec.level}</span>`);
    if (rec.platforms && rec.platforms.length) {
      badges.push(`<span class="plat">${rec.platforms.map((p) => PLATFORMS.find((x) => x[0] === p)?.[1] || p).join(" · ")}</span>`);
    } else {
      badges.push(`<span class="plat">${esc(t("universal"))}</span>`);
    }
    if (rec.risk === "high") badges.push(`<span class="risk">${esc(t("riskHigh"))}</span>`);

    const parts = [];
    if (rec.why) parts.push(`<p class="why">${plain(rec.why[state.lang] || rec.why.es).html}</p>`);
    if (rec.triage) parts.push(section(t("triage"), listHtml(rec.triage, true, rec.risk)));
    if (rec.diag) parts.push(section(t("diag"), listHtml(rec.diag, true, rec.risk)));
    if (rec.steps) parts.push(section(t("steps"), listHtml(rec.steps, true, rec.risk)));
    if (rec.cause) parts.push(section(t("cause"), `<p>${plain(rec.cause[state.lang] || rec.cause.es).html}</p>`));
    if (rec.fix) parts.push(section(t("fix"), listHtml(rec.fix, true, rec.risk)));
    if (rec.verify) parts.push(section(t("verify"), `<p>${plain(rec.verify[state.lang] || rec.verify.es).html}</p>`));
    if (rec.escalate) parts.push(section(t("escalate"), `<p>${plain(rec.escalate[state.lang] || rec.escalate.es).html}</p>`));
    if (rec.prevent) parts.push(section(t("prevent"), listHtml(rec.prevent, false, rec.risk)));
    if (rec.followup) parts.push(section(t("followup"), `<p>${plain(rec.followup[state.lang] || rec.followup.es).html}</p>`));

    const tags = (rec.tags || []).length
      ? `<span class="tags">${rec.tags.slice(0, 6).map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</span>`
      : "";

    const catLabel =
      state.cat === "all" && !state.q ? "" : `<span class="plat">${esc(rec.catName[state.lang] || rec.catName.es)}</span>`;

    return `<details class="item" id="${esc(rec.id)}" data-id="${esc(rec.id)}">
      <summary>
        <span class="twist" aria-hidden="true">›</span>
        <span class="q">${esc(rec.q[state.lang] || rec.q.es)}</span>
        <span class="badges">${catLabel}${badges.join("")}</span>
      </summary>
      <div class="body">${parts.join("")}
        <div class="item-foot">
          <button type="button" data-known="${esc(rec.id)}">${esc(isKnown ? t("unmark") : t("known"))}</button>
          <button type="button" data-link="${esc(rec.id)}">${esc(t("copyLink"))}</button>
          ${tags}
        </div>
      </div>
    </details>`;
  }

  function snippet(rec, tokens) {
    if (!tokens.length) return "";
    const rx = regexFor(state.q.trim());
    const pool = [
      rec.q[state.lang],
      rec.why && rec.why[state.lang],
      ...(rec.triage || []).map((s) => s[state.lang]),
      ...(rec.diag || []).map((s) => s[state.lang] + " " + (s.cmd || "")),
      ...(rec.steps || []).map((s) => s[state.lang]),
      ...(rec.fix || []).map((s) => s[state.lang] + " " + (s.cmd || "")),
      rec.cause && rec.cause[state.lang],
      rec.verify && rec.verify[state.lang],
      rec.escalate && rec.escalate[state.lang],
      (rec.tags || []).join(" · ")
    ].filter(Boolean);
    const hit = pool.find((s) => rx.test(s) && !rec.q[state.lang].includes(s));
    if (!hit) return "";
    const m = hit.match(rx);
    if (!m) return "";
    const i = m.index;
    const start = Math.max(0, i - 54);
    const end = Math.min(hit.length, i + m[0].length + 80);
    const before = (start ? "…" : "") + hit.slice(start, i);
    const mid = hit.slice(i, i + m[0].length);
    const after = hit.slice(i + m[0].length, end) + (end < hit.length ? "…" : "");
    return `<p class="snip">${esc(before)}<mark>${esc(mid)}</mark>${esc(after)}</p>`;
  }

  let openSet = new Set();

  function renderList() {
    const list = $("#list");
    const tokens = state.q ? fold(state.q).split(/\s+/).filter(Boolean) : [];
    let rows = filtered();
    if (tokens.length) rows = rows.slice().sort((a, b) => score(b, tokens) - score(a, tokens));

    const total = rows.length;
    $("#count").textContent = `${total} ${total === 1 ? t("result") : t("results")}`;
    const chips = [];
    if (state.level !== "all") chips.push(chip(t("level") + ": " + state.level, () => ((state.level = "all"), commit())));
    if (state.platform !== "all")
      chips.push(chip(t("platform") + ": " + (PLATFORMS.find((p) => p[0] === state.platform)?.[1] || state.platform), () => ((state.platform = "all"), commit())));
    if (state.cat !== "all") {
      const c = DB.categories.find((x) => x.id === state.cat);
      chips.push(chip(t("cat") + ": " + (c ? c[state.lang] || c.es : state.cat), () => ((state.cat = "all"), commit())));
    }
    if (state.q) chips.push(chip("“" + state.q + "”", () => ((state.q = ""), ($("#searchInput").value = ""), commit())));
    $("#activeFilters").innerHTML = chips.join("");
    $("#clearBtn").hidden = !chips.length;

    if (!total) {
      list.innerHTML = `<div class="empty">
        <h2>${esc(t("emptyTitle"))}</h2>
        <p>${esc(t("emptyBody"))}</p>
        <button type="button" id="emptyClear">${esc(t("emptyClear"))}</button>
      </div>`;
      $("#emptyClear").addEventListener("click", clearAll);
      return;
    }

    if (tokens.length || state.cat !== "all") {
      list.innerHTML = rows.map((r) => itemHtml(r) + snippet(r, tokens)).join("");
    } else {
      const groups = new Map();
      rows.forEach((r) => {
        if (!groups.has(r.cat)) groups.set(r.cat, []);
        groups.get(r.cat).push(r);
      });
      const html = [];
      groups.forEach((arr, catId) => {
        const c = DB.categories.find((x) => x.id === catId);
        html.push(`<h2 class="cat-head">${esc(c[state.lang] || c.es)}<span class="n">${arr.length}</span></h2>`);
        html.push(arr.map((r) => itemHtml(r)).join(""));
      });
      list.innerHTML = html.join("");
    }

    openSet.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.dataset.preset = "1";
        el.open = true;
      }
    });
  }

  function chip(label, onRemove) {
    return `<span class="chip">${esc(label)}<button type="button" data-chip aria-label="${esc(t("clear"))}">×</button></span>`;
  }

  function commit() {
    save();
    renderRail();
    renderControls();
    renderList();
  }

  /* ---------- persistence + url ---------- */

  function save() {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          lang: state.lang,
          level: state.level,
          platform: state.platform,
          cat: state.cat,
          theme: state.theme,
          study: state.study,
          onlyUnknown: state.onlyUnknown,
          known: [...state.known]
        })
      );
    } catch (e) {}
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (raw.lang === "es" || raw.lang === "en") state.lang = raw.lang;
      ["level", "platform", "cat"].forEach((k) => {
        if (typeof raw[k] === "string") state[k] = raw[k];
      });
      if (raw.theme === "light" || raw.theme === "dark") state.theme = raw.theme;
      state.study = !!raw.study;
      state.onlyUnknown = !!raw.onlyUnknown;
      (raw.known || []).forEach((id) => state.known.add(id));
    } catch (e) {}
  }

  function applyTheme() {
    const sys = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const theme = state.theme || sys;
    document.documentElement.setAttribute("data-theme", theme);
    $("#themeBtn").innerHTML = theme === "dark" ? sunGlyph() : moonGlyph();
  }

  const sunGlyph = () =>
    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="8" cy="8" r="3.1"/><path d="M8 1.2v1.4M8 13.4v1.4M1.2 8h1.4M13.4 8h1.4M3.2 3.2l1 1M11.8 11.8l1 1M12.8 3.2l-1 1M4.2 11.8l-1 1"/></svg>`;
  const moonGlyph = () =>
    `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M13.2 10.2A5.6 5.6 0 0 1 5.8 2.8a5.6 5.6 0 1 0 7.4 7.4Z"/></svg>`;

  function openFromHash() {
    const id = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    if (!id || !byId.has(id)) return;
    const rec = byId.get(id);
    const inView = filtered().some((r) => r.id === id);
    if (!inView) {
      state.q = "";
      state.level = "all";
      state.platform = "all";
      state.cat = "all";
      $("#searchInput").value = "";
      commit();
    }
    openSet.add(id);
    const el = document.getElementById(id);
    if (el) {
      el.dataset.preset = "1";
      el.open = true;
      el.scrollIntoView({ block: "center" });
    }
  }

  /* ---------- actions ---------- */

  function clearAll() {
    state.q = "";
    state.level = "all";
    state.platform = "all";
    state.cat = "all";
    $("#searchInput").value = "";
    commit();
    $("#searchInput").focus();
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (err) {}
      ta.remove();
      return true;
    }
  }

  function markCopy(btn, label) {
    const span = btn.querySelector("span");
    if (span) span.textContent = label;
    btn.dataset.state = "done";
    setTimeout(() => {
      if (span) span.textContent = t("copy");
      delete btn.dataset.state;
    }, 1600);
  }

  document.addEventListener("click", async (e) => {
    const cp = e.target.closest(".copy");
    if (cp) {
      const text = cp.dataset.copy;
      if (cp.dataset.confirm === "1" && cp.dataset.state !== "armed") {
        cp.dataset.state = "armed";
        const span = cp.querySelector("span");
        if (span) span.textContent = t("confirm");
        setTimeout(() => {
          if (cp.dataset.state === "armed") {
            delete cp.dataset.state;
            if (span) span.textContent = t("copy");
          }
        }, 4000);
        return;
      }
      await copyText(text);
      markCopy(cp, t("copied"));
      return;
    }

    const knownBtn = e.target.closest("[data-known]");
    if (knownBtn) {
      const id = knownBtn.dataset.known;
      if (state.known.has(id)) state.known.delete(id);
      else state.known.add(id);
      commit();
      return;
    }

    const linkBtn = e.target.closest("[data-link]");
    if (linkBtn) {
      const id = linkBtn.dataset.link;
      const url = location.href.split("#")[0] + "#" + id;
      await copyText(url);
      const old = linkBtn.textContent;
      linkBtn.textContent = t("linkCopied");
      setTimeout(() => (linkBtn.textContent = old), 1600);
      return;
    }

    const chipBtn = e.target.closest("[data-chip]");
    if (chipBtn) {
      const i = [...document.querySelectorAll("[data-chip]")].indexOf(chipBtn);
      const clears = [];
      if (state.level !== "all") clears.push("level");
      if (state.platform !== "all") clears.push("platform");
      if (state.cat !== "all") clears.push("cat");
      if (state.q) clears.push("q");
      const key = clears[i];
      if (key) {
        state[key] = "all";
        if (key === "q") {
          state.q = "";
          $("#searchInput").value = "";
        }
        commit();
      }
      return;
    }
  });

  document.addEventListener("toggle", (e) => {
    const el = e.target;
    if (!el.classList || !el.classList.contains("item")) return;
    if (el.dataset.preset === "1") {
      delete el.dataset.preset;
      return;
    }
    const id = el.dataset.id;
    if (el.open) {
      openSet.add(id);
      history.replaceState(null, "", "#" + id);
    } else {
      openSet.delete(id);
      if (location.hash === "#" + id) history.replaceState(null, "", location.pathname + location.search);
    }
  }, true);

  /* ---------- study + export ---------- */

  function randomItem() {
    const pool = filtered().filter((r) => !state.onlyUnknown || !state.known.has(r.id));
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const el = document.getElementById(pick.id);
    if (el) {
      el.open = true;
      el.scrollIntoView({ block: "center" });
      el.querySelector("summary").focus({ preventScroll: true });
    }
  }

  function toMarkdown() {
    const rows = filtered();
    const head = `# ${state.lang === "es" ? "Guía de troubleshooting IT" : "IT troubleshooting guide"}\n\n${DB.meta.version} · ${DB.meta.updated} · ${rows.length} ${
      state.lang === "es" ? "ítems" : "items"
    }\n\n`;
    const body = rows
      .map((r) => {
        const out = [`## ${r.q[state.lang] || r.q.es}`, `\n*${r.catName[state.lang] || r.catName.es} · ${r.level}${r.risk && r.risk !== "low" ? " · " + r.risk : ""}*\n`];
        if (r.why) out.push(`**${t("why")}:** ${r.why[state.lang] || r.why.es}\n`);
        const block = (key) => {
          const arr = r[key];
          if (!arr) return;
          out.push(`**${t(key === "steps" ? "steps" : key)}:**`);
          arr.forEach((s, i) => {
            if (typeof s === "string") out.push(`${i + 1}. ${s}`);
            else out.push(`${i + 1}. ${s[state.lang] || s.es}${s.cmd ? `\n   \`${s.cmd}\`` : ""}`);
          });
          out.push("");
        };
        block("triage");
        block("diag");
        block("steps");
        if (r.cause) out.push(`**${t("cause")}:** ${r.cause[state.lang] || r.cause.es}\n`);
        block("fix");
        if (r.verify) out.push(`**${t("verify")}:** ${r.verify[state.lang] || r.verify.es}\n`);
        if (r.escalate) out.push(`**${t("escalate")}:** ${r.escalate[state.lang] || r.escalate.es}\n`);
        block("prevent");
        if (r.followup) out.push(`**${t("followup")}:** ${r.followup[state.lang] || r.followup.es}\n`);
        return out.join("\n");
      })
      .join("\n---\n\n");
    return head + body;
  }

  function exportMd() {
    const blob = new Blob([toMarkdown()], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `troubleshooting-${state.lang}-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- wiring ---------- */

  function wire() {
    let timer;
    $("#searchInput").addEventListener("input", (e) => {
      clearTimeout(timer);
      const v = e.target.value;
      timer = setTimeout(() => {
        state.q = v;
        if (state.q && state.cat !== "all") state.cat = "all";
        commit();
      }, 90);
    });

    document.querySelectorAll("[data-set-lang]").forEach((b) => {
      b.addEventListener("click", () => {
        state.lang = b.dataset.setLang;
        commit();
      });
    });

    $("#themeBtn").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      state.theme = cur === "dark" ? "light" : "dark";
      applyTheme();
      save();
    });

    $("#exportBtn").addEventListener("click", exportMd);

    $("#filtersBtn").addEventListener("click", () => {
      const rail = $("#rail");
      rail.dataset.open = rail.dataset.open === "true" ? "false" : "true";
      $("#filtersBtn").setAttribute("aria-expanded", rail.dataset.open);
    });

    $("#clearBtn").addEventListener("click", clearAll);

    $("#studyBtn").addEventListener("click", () => {
      state.study = !state.study;
      document.body.dataset.study = state.study ? "on" : "off";
      $("#studyBtn").setAttribute("aria-pressed", state.study ? "true" : "false");
      commit();
    });

    $("#randomBtn").addEventListener("click", randomItem);
    $("#onlyUnknown").addEventListener("change", (e) => {
      state.onlyUnknown = e.target.checked;
      commit();
    });

    document.addEventListener("keydown", (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea" || tag === "select";
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        $("#searchInput").focus();
        $("#searchInput").select();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        $("#searchInput").focus();
      } else if (e.key === "Escape") {
        if ($("#rail").dataset.open === "true") {
          $("#rail").dataset.open = "false";
          $("#filtersBtn").setAttribute("aria-expanded", "false");
        } else if (state.q) {
          state.q = "";
          $("#searchInput").value = "";
          commit();
        }
      }
    });

    window.addEventListener("beforeprint", () => {
      document.querySelectorAll("details.item").forEach((d) => {
        d.dataset.preset = "1";
        d.open = true;
      });
    });
    window.addEventListener("afterprint", () => {
      document.querySelectorAll("details.item").forEach((d) => {
        d.dataset.preset = "1";
        d.open = openSet.has(d.dataset.id);
      });
    });

    window.addEventListener("hashchange", openFromHash);

    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        if (!state.theme) applyTheme();
      });
    }
  }

  function init() {
    load();
    const kbd = $(".search kbd");
    if (kbd) kbd.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";
    document.body.dataset.study = state.study ? "on" : "off";
    $("#studyBtn").setAttribute("aria-pressed", state.study ? "true" : "false");
    $("#onlyUnknown").checked = state.onlyUnknown;
    applyTheme();
    wire();
    commit();
    openFromHash();
    $("#count").setAttribute("aria-live", "polite");
  }

  init();
})();
