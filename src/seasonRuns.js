// Portado de kino-plugin-xuper/src/seasonRuns.js (mismo portal, mismo kino.tmdb).
// A portal season that TMDB splits into several (ported from Xuper 2.x seasonRuns.js). The portal lists "Dragon Ball Kai"
// as T1 with 98 chapters and T2 with 69, TMDB as seasons of ~26: crossing a chapter's number with TMDB's season of the same
// number is wrong, so stills are not attached when the totals differ. When SEVERAL CONSECUTIVE TMDB seasons add up to EXACTLY
// the portal season's declared total, at season boundaries and in one way only, the portal's chapters are those seasons'
// chapters in order, and the stills can be crossed by their continuous number. Anything else (no exact sum, more than one
// way) is no run: the caller attaches nothing.

/** `[{ season, count }]` of a TMDB /tv/{id} answer: the real seasons (1 and up) that have chapters, in order. `null` when it is not an object. */
export function parseSeasonCounts(body) {
  const o = typeof body === "string" ? safeParse(body) : body;
  if (o === null || typeof o !== "object" || Array.isArray(o)) return null;
  const seasons = Array.isArray(o.seasons) ? o.seasons : [];
  const out = [];
  for (const s of seasons) {
    if (s === null || typeof s !== "object") continue;
    const season = Number(s.season_number);
    const count = Number(s.episode_count);
    if (Number.isInteger(season) && season >= 1 && Number.isInteger(count) && count > 0) out.push({ season, count });
  }
  out.sort((a, b) => a.season - b.season);
  return out;
}

function safeParse(text) {
  try { return JSON.parse(text); } catch (_) { return null; }
}

/**
 * The consecutive TMDB seasons, `[{ season, count }]` in order, whose counts add up to exactly `total`, or `null`.
 * `portalSeason` 1 starts at TMDB's first season; a later one may start at any season boundary, and counts only when ONE run adds up.
 */
export function pickSeasonRun(counts, total, portalSeason) {
  if (!Array.isArray(counts) || counts.length === 0 || !Number.isInteger(total) || total <= 0) return null;
  const runs = [];
  const starts = portalSeason === 1 ? [0] : counts.map((_, i) => i);
  for (const from of starts) {
    let sum = 0;
    for (let i = from; i < counts.length; i++) {
      sum += counts[i].count;
      if (sum === total) { runs.push(counts.slice(from, i + 1)); break; }
      if (sum > total) break;
    }
  }
  return runs.length === 1 ? runs[0] : null;
}

/**
 * A portal that splits ONE TMDB season into several seasons (Tokyo Revengers: portal 24/13/13/12, TMDB one season of 63): portal
 * season k episode n is TMDB absolute episode offset(k)+n, offset = the counts of portal seasons 1..k-1. `portalSeasons` is
 * `[{ number, count }]`; `tmdbCounts` is `[{ season, count }]` (seasons >= 1). → `{ offset, tmdbSeasons: [season numbers that overlap
 * the own episodes] }`, or `null` when any guard fails (never attach a wrong still).
 */
export function absoluteRange(portalSeasons, ownNumber, tmdbCounts) {
  if (!Array.isArray(portalSeasons) || portalSeasons.length < 2 || !Array.isArray(tmdbCounts) || tmdbCounts.length === 0) return null;
  const sorted = [...portalSeasons].sort((a, b) => a.number - b.number);
  if (!sorted.every((s, i) => s.number === i + 1 && Number.isInteger(s.count) && s.count > 0)) return null; // contiguous 1..N, counts known
  const own = sorted.find((s) => s.number === ownNumber);
  if (!own) return null;
  const portalTotal = sorted.reduce((n, s) => n + s.count, 0);
  const tmdbTotal = tmdbCounts.reduce((n, s) => n + s.count, 0);
  const offset = sorted.filter((s) => s.number < ownNumber).reduce((n, s) => n + s.count, 0);
  // +1 tolerates a double-length finale
  if (portalTotal > tmdbTotal + 1 || offset + own.count > tmdbTotal + 1) return null;
  const tmdbSeasons = [];
  let start = 0;
  for (const t of tmdbCounts) {
    if (start < offset + own.count && start + t.count > offset) tmdbSeasons.push(t.season);
    start += t.count;
  }
  return tmdbSeasons.length ? { offset, tmdbSeasons } : null;
}
