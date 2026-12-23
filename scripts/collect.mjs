// Reads all sources, keeps what matters, merges the same story, writes news.json and bulletins.json. No AI, no keys.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { SOURCES, pull, pool } from "./sources.mjs";
import { FILES, classify, toks, alike, toll } from "./rules.mjs";
const DIR = process.env.OUT || "out", H = 36e5, TZ = 3 * H;
const YE_SIDES = new Set(["واس", "سبأ (عدن)"]);
const SRC = Object.fromEntries(SOURCES.flatMap(s => [s.n, ...Object.values(s.by || {})].map(n => [n, s]))), KIND = Object.fromEntries(Object.entries(SRC).map(([n, s]) => [n, s.kind || ""]));
// A story counts as an official statement when a ministry published it, or a state agency relayed a ministry.
const SAY = /(?<!\p{L})[و]?(تُ?دين|يُ?دين|إدان(?:ة|ات)|تستنكر|تندد|بيان|(?:وزارة )?الخارجية)(?!\p{L})/u;
const load = (f, d) => { try { return JSON.parse(readFileSync(`${DIR}/${f}`, "utf8")); } catch { return d; } };
async function tr(q) {
  const r = await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&q=" + encodeURIComponent(q), { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(r.status);
  return (await r.json())[0].map(x => x[0]).join("").trim();
}
const EN_KEEP = /yemen|houthi|sanaa|aden\b|saudi|riyadh|gulf|emirat|\buae\b|dubai|qatar|doha|kuwait|bahrain|oman|muscat|hormuz|red sea|mandab|suez|iran|tehran|irgc|israel|gaza|hamas|palestin|west bank|leban|hezbollah|beirut|syria|damascus|iraq|baghdad|egypt|jordan|sudan|libya|turk|centcom|ukmto|middle east|tanker|ukrain|russia|china|taiwan|afghan|pakistan|pentagon|hegseth|nuclear|ceasefire|strike|missile/i;
export async function process_(items, state, now) {
  // 1. new raw items join the store (72 hours)
  const seen = new Map(state.map(i => [i.u, i]));
  for (const i of items) {
    if (i.at > now + 10 * 6e4 || i.at < now - 48 * H) continue;
    const old = seen.get(i.u); if (old) continue;
    if (SRC[i.n]?.en || !/[\u0600-\u06ff]/.test(i.t)) { if (!EN_KEEP.test(i.t) || /JMMI|dashboard|factsheet|snapshot|CMWG|cluster|situation report|3W\b/i.test(i.t)) continue; i.en = i.t; }
    delete i.raw; seen.set(i.u, i);
  }
  let all = [...seen.values()].filter(i => i.at > now - 72 * H);
  // 2. translate English headlines and summaries once
  const todo = all.filter(i => i.en && !i.tr).sort((a, b) => b.at - a.at).slice(0, 400);
  for (let i = 0; i < todo.length; i += 8) await Promise.all(todo.slice(i, i + 8).map(async x => { try { const [t, s] = await Promise.all([tr(x.en), x.s && x.s.length < 260 ? tr(x.s) : ""]); x.t = t; x.s = s; x.tr = 1; } catch {} }));
  all = all.filter(i => !i.en || i.tr);
  // 3. file, topic, place; then merge
  const st = [];
  for (const i of [...all].sort((a, b) => a.at - b.at)) {
    const c = classify(i.t, i.s, SRC[i.n]); if (!c) continue;
    const w = toks(i.t); let g = null;
    for (let j = st.length - 1; j >= 0 && !g; j--) { const q = st[j]; if (i.at - q.first < 20 * H && (i.d || i.at - q.last < 12 * H) && q.w.some((x, y) => alike(x, w, c.p && q.m[y].c.p?.[0] == c.p[0] && q.m[y].c.k == c.k && i.at - q.last < 8 * H))) g = q; }
    if (g) { g.m.push({ ...i, c }); g.w.push(w); g.last = i.at; } else st.push({ first: i.at, last: i.at, w: [w], m: [{ ...i, c }] });
  }
  const stories = st.map(g => {
    // on Yemen the state agencies of the warring sides carry the same label as each other (economy news aside)
    const ye = g.m.some(m => m.c.f.includes("ye") && m.c.k != "e"), kind = n => ye && YE_SIDES.has(n) ? "party" : KIND[n];
    const ms = g.m.slice().reverse(), names = [...new Set(ms.map(m => m.n))], ind = names.filter(n => kind(n) !== "party" && kind(n) !== "gov");
    // headline: newest from an independent Arabic outlet, then any independent one
    const soft = / \| |شاهد|فيديو|مباشر|[؟?]|^خاص|\.\.\.?$/;
    const lead = ms.find(m => !m.en && !kind(m.n) && !soft.test(m.t)) || ms.find(m => !m.en && !kind(m.n)) || ms.find(m => !kind(m.n)) || ms.find(m => kind(m.n) != "party") || ms[0];
    const sum = lead.s || ms.find(m => m.s && !kind(m.n))?.s || ms.find(m => m.s)?.s || "";
    const sumBy = lead.s ? lead.n : ms.find(m => m.s === sum)?.n;
    const tolls = new Map(); for (const m of ms) { const v = toll(m.t); if (v && ![...tolls.values()].includes(m.n) && !tolls.has(v)) tolls.set(v, m.n); }
    const tv = [...tolls.keys()], real = tv.length > 1 && Math.max(...tv) <= Math.min(...tv) * 3;
    return { id: lead.u, t: lead.t, tr: lead.tr ? 1 : 0, s: sum, sn: sumBy, at: g.last, first: g.first, d: ms[0].d, g: ms.some(m => kind(m.n) == "gov" || (kind(m.n) == "official" && SAY.test(m.t))) ? 1 : undefined, f: lead.c.f, k: lead.c.k, p: lead.c.p || ms.find(m => m.c.p)?.c.p || null, far: ms.every(m => m.c.far),
      src: names.map(n => { const m = ms.find(m => m.n == n); return { n, u: m.u, ...(kind(n) ? { k: kind(n) } : {}) }; }), out: ind.length, toll: real ? [...tolls].map(([v, n]) => [v, n]) : undefined };
  }).filter(s => !s.far || s.out >= 2).sort((a, b) => b.at - a.at);
  return { all, stories };
}
const RANK = { ye: 5, sa: 3.5, gu: 3, ho: 4, rs: 4, ir: 3, wo: 1 };
export function bulletin(stories, end) {
  const g = stories.filter(s => s.at >= end - 6 * H && s.at < end).map(s => ({ s, v: RANK[s.f[0]] + Math.min(s.out, 6) * 1.6 + (s.k == "m" || s.k == "s" ? 1 : 0) + (s.p ? .3 : 0) - (s.src.every(x => x.k && x.k != "gov") ? 1.5 : 0) })).sort((a, b) => b.v - a.v);
  const pick = [], n = {};
  for (const x of g) { const f = x.s.f[0]; if ((n[f] || 0) < (f == "ye" ? 4 : 3) && pick.length < 12) { pick.push(x.s); n[f] = (n[f] || 0) + 1; } }
  return { end, parts: FILES.map(([k, t]) => ({ t, i: pick.filter(s => s.f[0] == k).map(({ t, s, sn, src, k, at }) => ({ t, s, sn, src: src.slice(0, 4), k, at })) })).filter(p => p.i.length) };
}
export async function run(raw, now = Date.now()) {
  mkdirSync(DIR, { recursive: true });
  const { all, stories } = await process_(raw.flatMap(r => r.items), load("store.json", []), now);
  const B = load("bulletins.json", []), last = Math.floor((now + TZ) / (6 * H)) * 6 * H - TZ;
  for (let e = last - 18 * H; e <= last; e += 6 * H) if (!B.some(b => b.end == e)) { const b = bulletin(stories, e); if (b.parts.length) B.push(b); }
  B.sort((a, b) => b.end - a.end);
  writeFileSync(`${DIR}/store.json`, JSON.stringify(all));
  writeFileSync(`${DIR}/bulletins.json`, JSON.stringify(B.slice(0, 40)));
  writeFileSync(`${DIR}/news.json`, JSON.stringify({ at: now, files: FILES, down: raw.filter(r => !r.ok).map(r => r.n), stories: stories.filter(s => s.at > now - 48 * H).map(({ far, first, ...s }) => s) }));
  console.log(new Date(now).toISOString(), "stories", stories.length, "store", all.length, "down", raw.filter(r => !r.ok).map(r => r.n).join(", ") || "none");
  return stories;
}
if (process.argv[2] == "--loop") {
  const end = Date.now() + 5.5 * H; let k = 0, cache = {};
  const { execSync } = await import("node:child_process");
  while (Date.now() < end) {
    const t0 = Date.now();
    try {
      // the public Google index is asked every second round only, ministries every third
      const raw = await pool(SOURCES, async s => { const every = s.kind == "gov" || s.by ? 3 : s.g ? 2 : 1; if (k % every && cache[s.n]) return { ...cache[s.n], items: [] }; const r = await pull(s); return cache[s.n] = { n: s.n, ok: r.ok, items: r.items }; });
      await run(raw); execSync("bash scripts/push.sh", { stdio: "inherit" });
    } catch (e) { console.log("round failed:", e.message); }
    k++; await new Promise(r => setTimeout(r, Math.max(1e4, 5 * 6e4 - (Date.now() - t0))));
  }
}
