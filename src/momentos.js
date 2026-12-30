// "Según la hora" (teléfono): momentos.json, el Inicio de cada momento del día. Se carga como home.json (src/homeCache.js): la
// rama `data` por raw y, si falla o está vieja, el Release; copia compacta en kino.storage que la pantalla lee sin tocar la red.
import { packItem, unpackItem, TMDB_BD } from "./screen.js"; // ciclo con screen.js: solo se usa en tiempo de llamada

export const MOMENTS_URL = "https://github.com/xuper-plugin/kino-plugin-oleadatv/releases/download/home/momentos.json";
export const MOMENTS_RAW_URL = "https://raw.githubusercontent.com/xuper-plugin/kino-plugin-oleadatv/data/momentos.json";
export const MOMENTS = ["manana", "tarde", "noche", "trasnocho"];
const KEY = "oltv:moments", TTL_MS = 2 * 3600 * 1000, MAX_AGE_MS = 12 * 3600 * 1000, TIMEOUT_MS = 4000;
const MAX_STORED = 80 * 1024; // cinco filas por momento son ~64 KB; el storage del plugin topa en 256 KB, compartidos con homeSnap (80 KB) y el arte

/** El momento de una hora local: 5-11 mañana, 12-17 tarde, 18-22 noche, 23-4 trasnocho. */
export const momentAt = (h) => (h >= 5 && h < 12 ? "manana" : h >= 12 && h < 18 ? "tarde" : h >= 18 && h < 23 ? "noche" : "trasnocho");

const okItem = (i) => !!(i && /^[0-9A-Fa-f]{32}$/.test(i.id) && typeof i.ref === "string" && i.ref && typeof i.title === "string" && i.title
  && typeof i.poster === "string" && i.poster.startsWith("https://"));
const pair = (p) => (p && typeof p.es === "string" && p.es ? { es: p.es, en: typeof p.en === "string" && p.en ? p.en : p.es } : undefined);

// Sin repetidos dentro de un momento (mismo TMDB + tipo, o mismo id): el hero va primero y no vuelve a salir en las filas.
function parseMoment(m) {
  if (!m || !Array.isArray(m.hero) || !Array.isArray(m.rows)) return null;
  const seen = new Set();
  const take = (i, extra) => {
    if (!okItem(i)) return null;
    const keys = [i.id, ...(i.ids?.tmdb ? [`${i.kind}:${i.ids.tmdb}`] : [])];
    if (keys.some((k) => seen.has(k))) return null;
    keys.forEach((k) => seen.add(k));
    return packItem({ id: i.id, ref: i.ref, title: i.title, kind: i.kind, poster: i.poster, ...(i.year ? { year: i.year } : {}), ...extra });
  };
  const hero = m.hero.map((i) => take(i, { ...(i?.backdrop ? { backdrop: i.backdrop } : {}), ...(pair(i?.tag) ? { tag: pair(i.tag) } : {}), ...(pair(i?.genre) ? { genre: pair(i.genre) } : {}) }))
    .filter(Boolean).slice(0, 4); // cuatro: la portada de la TV (el teléfono pinta tres)
  const rows = m.rows.filter((r) => r && typeof r.id === "string" && r.id && typeof r.title === "string" && r.title && Array.isArray(r.items))
    .slice(0, 5)
    .map((r) => ({ id: r.id, title: r.title, titleEn: r.titleEn || r.title, ...(r.wide ? { wide: true } : {}),
      items: r.items.map((i) => take(i, r.wide && i?.backdrop ? { backdrop: i.backdrop } : {})).filter(Boolean).slice(0, 15) }))
    .filter((r) => r.items.length);
  return hero.length && rows.length ? { hero, rows } : null;
}

/** Los momentos que se dejan leer, compactos, o null si no hay ninguno. El que falte se arma con las filas (momentFromRows). */
export function parseMoments(j) {
  if (j?.v !== 1 || !Number.isFinite(Date.parse(j.generatedAt))) return null;
  const moments = {};
  for (const k of MOMENTS) { const m = parseMoment(j.moments?.[k]); if (m) moments[k] = m; }
  return Object.keys(moments).length ? moments : null;
}

const ROW_MAX = 10; // como las filas del Inicio de antes; el resto queda en "Ver más"
/**
 * El momento armado con las filas y los destacados del Inicio, para cuando no hay archivo: sin mínimos. `covers` portadas
 * (3 en el teléfono, 4 en la TV); los destacados que no caben van en su fila. null sin filas.
 */
export function momentFromRows(rows, featured, covers) {
  if (!rows.length) return null;
  const backdropOf = (i) => i.backdrop || (typeof i.bd === "string" && i.bd ? (i.bd.startsWith("/") ? TMDB_BD + i.bd : i.bd) : "");
  const card = (i) => { const b = backdropOf(i);
    return { id: i.id, ref: i.ref, title: i.title, kind: i.kind, poster: i.poster || b, ...(i.year ? { year: i.year } : {}), ...(b ? { backdrop: b } : {}) }; };
  const vod = rows.map((r) => ({ ...r, items: r.items.filter((i) => i.kind !== "live" && (i.poster || backdropOf(i))) })).filter((r) => r.items.length);
  const byId = new Map(vod.flatMap((r) => r.items).map((i) => [i.id, i]));
  const seen = new Set();
  const lead = (featured.length ? featured : vod.map((r) => r.items[0])).filter((f) => !seen.has(f.id) && seen.add(f.id)).slice(0, 5).map((f) => {
    const own = byId.get(f.id);
    return { ...card({ ...f, poster: f.poster || own?.poster }), ...(f.genre ? { genre: { es: f.genre, en: f.genre } } : {}) };
  });
  const wide = vod.findIndex((r) => r.items.some((i) => i.kind === "series" && backdropOf(i))); // la primera fila de series, apaisada
  const out = vod.map((r, n) => ({ id: r.id, title: r.title, titleEn: r.titleEn || r.title, ref: r.ref, ...(n === wide ? { wide: true } : {}),
    items: (n === wide ? r.items.filter((i) => i.kind === "series") : r.items).slice(0, ROW_MAX).map(card) }));
  const rest = lead.slice(covers);
  return { hero: lead.slice(0, covers), rows: [...(rest.length ? [{ id: "destacados", title: "Destacados", titleEn: "Featured", items: rest }] : []), ...out] };
}

let mem = null; // { raw, value }: la copia ya leída (o la que no cupo en el storage)
const storedRaw = () => { try { return globalThis.kino.storage.get(KEY) || null; } catch (_) { return null; } };

const whole = (m) => !!(m?.hero?.length && m.rows?.length);
function stored() {
  const raw = storedRaw();
  if (mem && mem.raw === raw) return mem.value;
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    if (!MOMENTS.some((k) => whole(s.moments[k]))) return null;
    mem = { raw, value: { at: s.at, gen: s.gen || s.at - MAX_AGE_MS, moments: s.moments } }; // copias de 0.8.2: sin `gen`
    return mem.value;
  } catch (_) { return null; }
}

/** La copia guardada del momento `key`, lista para dibujar, o null. Sin red. Una que no se deja leer se borra: se vuelve a pedir. */
export function readMoment(key) {
  try {
    const m = stored()?.moments[key];
    return whole(m) ? { hero: m.hero.map(unpackItem), rows: m.rows.map((r) => ({ ...r, items: r.items.map(unpackItem) })) } : null;
  } catch (_) {
    mem = null;
    try { globalThis.kino.storage.remove(KEY); } catch (_) { /* sin storage */ }
    return null;
  }
}

export const hasMoments = () => !!stored();
export const momentsStale = (now = Date.now()) => { const s = stored(); return !s || !(now - s.at < TTL_MS); };

async function fetchFrom(url) {
  try {
    const res = await globalThis.kino.fetch(url, { method: "GET", cookies: false, timeoutMs: TIMEOUT_MS });
    const st = Number(res?.status) || 0;
    if (st && (st < 200 || st >= 300)) return null;
    const j = JSON.parse(typeof res?.text === "function" ? await res.text() : String(res?.body || ""));
    const moments = parseMoments(j);
    return moments && { moments, gen: Date.parse(j.generatedAt) };
  } catch (_) { return null; }
}

/**
 * Si la copia falta o tiene >= 2 h, baja la nueva y la guarda. true si guardó. Nunca lanza. Una publicada de más de 12 h se
 * acepta si no hay nada mejor; la guardada solo se cambia por una publicada igual o más nueva.
 */
export async function refreshMoments() {
  if (!momentsStale()) return false;
  let best = await fetchFrom(MOMENTS_RAW_URL);
  if (!best || Date.now() - best.gen > MAX_AGE_MS) {
    const release = await fetchFrom(MOMENTS_URL);
    if (release && !(best && best.gen >= release.gen)) best = release;
  }
  if (!best || best.gen < (stored()?.gen || 0)) return false;
  const value = { at: Date.now(), gen: best.gen, moments: best.moments };
  let raw = JSON.stringify(value);
  try {
    if (raw.length > MAX_STORED) throw new Error("big");
    globalThis.kino.storage.set(KEY, raw);
  } catch (_) { raw = storedRaw(); } // shortcut: sin espacio queda solo en memoria (se vuelve a bajar en la próxima sesión)
  mem = { raw, value };
  return true;
}
export const resetMoments = () => { mem = null; };
