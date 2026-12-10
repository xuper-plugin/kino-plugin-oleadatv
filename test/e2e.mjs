// E2E de red REAL contra el portal (no corre en `npm test`): `node test/e2e.mjs` (necesita .kino-vault.json).
// Trial anónimo -> home -> search -> details -> resolve de película, episodio y canal en vivo (GET firmado del playlist).
import { randomBytes } from "node:crypto";
import { withConsts } from "./helpers/consts.js";

const _store = new Map();
const base = {
  crypto: { randomBytes: (n) => randomBytes(n).toString("hex") },
  config: { get: () => "" },
  storage: { get: (k) => (_store.has(k) ? _store.get(k) : null), set: (k, v) => void _store.set(k, v), remove: (k) => void _store.delete(k), keys: () => [..._store.keys()] },
  fetch: async (url, opts = {}) => {
    const r = await fetch(url, { method: opts.method || "GET", headers: opts.headers || {}, body: opts.body, redirect: "follow" });
    const headers = {};
    for (const [k, v] of r.headers) headers[k.toLowerCase()] = v;
    const text = await r.text();
    return { ok: r.ok, status: r.status, url: r.url, headers, text: async () => text, json: async () => JSON.parse(text) };
  },
  error: (c, d) => Object.assign(new Error(c + ": " + d), { code: c }),
};
globalThis.kino = withConsts(base);

const P = await import("../src/plugin.js");
const { activate } = await import("../src/auth.js");
const short = (s) => String(s || "").slice(0, 8);
const step = async (name, fn) => {
  try { const r = await fn(); console.log("OK  ", name, "->", r); return true; }
  catch (e) { console.log("FAIL", name, "->", String(e.message || e).slice(0, 160)); return false; }
};

let rows = [], movie, series;
await step("trial (snToken/active/getFree)", async () => { const s = await activate(); return `user ${short(s.userId)} token ${short(s.userToken)} dias ${s.meta?.remainingDays}`; });
await step("home", async () => {
  rows = await P.home();
  return `${rows.length} filas: ` + rows.map((r) => `${r.title}(${r.items.length})`).join(" | ").slice(0, 400);
});
for (const r of rows) for (const i of r.items) { if (i.kind === "movie" && !movie) movie = i; if (i.kind === "series" && !series) series = i; }
await step("search", async () => { const r = await P.search({ q: "accion" }); movie ||= r.find((i) => i.kind === "movie"); series ||= r.find((i) => i.kind === "series"); return `${r.length} items`; });
await step("details", async () => { const d = await P.details((movie || series).ref); return d ? Object.keys(d).join(",") : "null"; });
const get = async (st) => { const r = await fetch(st.url, { headers: { ...(st.headers || {}), Range: "bytes=0-255" } }); await r.arrayBuffer(); return r.status; };
await step("resolve pelicula", async () => { const st = await P.resolve(movie.ref); return `${movie.title} HTTP ${await get(st)} ${new URL(st.url).host}`; });
await step("resolve episodio", async () => {
  const eps = await P.episodes(series.ref);
  const list = Array.isArray(eps) ? eps : eps.episodes || [];
  const st = await P.resolve(list[0].ref);
  return `${series.title} (${list.length} eps) HTTP ${await get(st)} ${new URL(st.url).host}`;
});
await step("live", async () => {
  const cats = await P.liveCategories();
  const ch = await P.liveChannels({ categoryId: cats.find((c) => /^\d+$/.test(c.id))?.id });
  const c = ch.items[0];
  const st = await P.resolve(c.ref);
  const hdr = { ...st.headers, ...(await P.sign({ context: st.signContext })).headers };
  const r = await fetch(st.url, { headers: hdr });
  const txt = await r.text();
  return `${cats.length} cats, ${ch.items.length} canales; ${c.title} HTTP ${r.status} ${txt.slice(0, 7)} ${new URL(st.url).host}`;
});
