// Tráiler de IMDb del título (puerta "imdb"). Cualquier falla es null: Kino no muestra botón de tráiler.
import { decodeRef } from "./refs.js";
import { cachedArt } from "./artCache.js";
import { itemInfo } from "./catalog.js";
import { snapImdb } from "./screen.js";

const asNum = (v) => (Number.isFinite(Number(v)) ? Number(v) : undefined);

async function lookup(ref) {
  const d = decodeRef(ref);
  if (d.kind !== "item" || !d.contentId || (d.type !== "0" && d.type !== "1")) return null;
  const kind = d.type === "0" ? "series" : "movie";
  let id = snapImdb(d.contentId), name = ""; // 1) IMDb del home cacheado (kino.storage "homeSnap"), sin red
  const tmdb = asNum(cachedArt(d.contentId)?.tmdbId); // 2) TMDB cacheado -> fromTmdb
  if (!id && tmdb > 0) id = (await kino.plugins.call("imdb", "fromTmdb", { tmdb, kind }))?.id || null;
  if (!id) { // 3) keyWords del portal ya trae el tt
    const info = await itemInfo(d.contentId, d.type);
    id = info.ids?.imdb || null;
    name = info.title || "";
  }
  if (!id) return null;
  const a = await kino.plugins.call("imdb", "trailer", { id });
  if (!a) return null;
  const sources = Array.isArray(a.sources) && a.sources.length ? a.sources : a.url ? [{ url: a.url, ...(a.mime ? { mime: a.mime } : {}) }] : [];
  if (!sources.length) return null;
  return {
    sources,
    ...(asNum(a.expiresInSeconds) > 0 ? { expiresInSeconds: Number(a.expiresInSeconds) } : {}),
    ...(a.thumbnail ? { thumbnail: a.thumbnail } : {}),
    ...((a.name || name) ? { title: a.name || name } : {}),
  };
}

// Sin tope propio: el sandbox no tiene setTimeout y Kino corta la llamada a los 10 s.
export async function trailer(ref) {
  try { return await lookup(ref); } catch (_) { return null; }
}
