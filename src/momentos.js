// "Según la hora" (teléfono): momentos.json, el Inicio de cada momento del día. Se carga como home.json (src/homeCache.js): la
// rama `data` por raw y, si falla o está vieja, el Release; copia compacta en kino.storage que la pantalla lee sin tocar la red.
import { packItem, unpackItem } from "./screen.js"; // ciclo con screen.js: solo se usa en tiempo de llamada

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

/** Los cuatro momentos validados y compactos, o null (forma, antigüedad). */
export function parseMoments(j, now = Date.now()) {
  const at = Date.parse(j?.generatedAt);
  if (j?.v !== 1 || !Number.isFinite(at) || now - at > MAX_AGE_MS) return null;
  const moments = {};
  for (const k of MOMENTS) if (!(moments[k] = parseMoment(j.moments?.[k]))) return null;
  return moments;
}

let mem = null; // { raw, value }: la copia ya leída (o la que no cupo en el storage)
const storedRaw = () => { try { return globalThis.kino.storage.get(KEY) || null; } catch (_) { return null; } };

function stored() {
  const raw = storedRaw();
  if (!raw) return mem && mem.raw === null ? mem.value : null;
  if (mem && mem.raw === raw) return mem.value;
  try {
    const s = JSON.parse(raw);
    if (!MOMENTS.every((k) => s.moments[k].hero.length && s.moments[k].rows.length)) return null;
    mem = { raw, value: { at: s.at, moments: s.moments } };
    return mem.value;
  } catch (_) { return null; }
}

/** La copia guardada del momento `key`, lista para dibujar, o null. Sin red. */
export function readMoment(key) {
  const m = stored()?.moments[key];
  return m ? { hero: m.hero.map(unpackItem), rows: m.rows.map((r) => ({ ...r, items: r.items.map(unpackItem) })) } : null;
}

export const momentsStale = (now = Date.now()) => { const s = stored(); return !s || !(now - s.at < TTL_MS); };

async function fetchFrom(url) {
  try {
    const res = await globalThis.kino.fetch(url, { method: "GET", cookies: false, timeoutMs: TIMEOUT_MS });
    const st = Number(res?.status) || 0;
    if (st && (st < 200 || st >= 300)) return null;
    return parseMoments(JSON.parse(typeof res?.text === "function" ? await res.text() : String(res?.body || "")));
  } catch (_) { return null; }
}

/** Si la copia falta o tiene >= 2 h, baja la nueva y la guarda. true si guardó. Nunca lanza. */
export async function refreshMoments() {
  if (!momentsStale()) return false;
  const moments = (await fetchFrom(MOMENTS_RAW_URL)) || (await fetchFrom(MOMENTS_URL));
  if (!moments) return false;
  const at = Date.now();
  let raw = JSON.stringify({ at, moments });
  try {
    if (raw.length > MAX_STORED) throw new Error("big");
    globalThis.kino.storage.set(KEY, raw);
  } catch (_) { raw = null; } // shortcut: sin espacio queda solo en memoria (se vuelve a bajar en la próxima sesión)
  mem = { raw, value: { at, moments } };
  return true;
}
export const resetMoments = () => { mem = null; };
