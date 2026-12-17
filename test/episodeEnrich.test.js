// Portado de kino-plugin-xuper/test/episode-enrich.test.mjs (sin los casos de su toEpisodes).
// The restored season grouping + TMDB enrichment on the NEW masnew path (src/catalog.js toEpisodes, src/episodeEnrich.js,
// src/tmdb.js, src/seasonRuns.js), ported from Xuper 2.x. The portal detail already carries the chapter list, the season
// number, the sibling seasons (sameSeasonSeriesList) and the IMDb id (keyWords); TMDB (through a fake kino.tmdb) adds the
// stills, real names and synopses. The season chips need no TMDB.
import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.kino = { lang: "es" };
const { enrich, rawDetail, isGenericTitle } = await import("../src/episodeEnrich.js");
const { makeTmdb, parseSeriesByImdb, parseSeasonEpisodes, pickSeriesByTitle } = await import("../src/tmdb.js");
const { parseSeasonCounts, pickSeasonRun } = await import("../src/seasonRuns.js");

/** A fake kino.tmdb routed by path; `season1` is /tv/42/season/1 (es-MX), `season1En` its en-US. */
function fakeTmdb({ find = null, tv = null, season = {} } = {}) {
  globalThis.kino.tmdb = async (path, params) => {
    if (path.startsWith("/find/")) return find;
    if (/^\/tv\/\d+$/.test(path)) return tv;
    const m = /^\/tv\/\d+\/season\/(\d+)$/.exec(path);
    if (m) { const key = params && params.language === "en-US" ? `${m[1]}en` : m[1]; return season[key] ?? null; }
    return null;
  };
}

// ── src/seasonRuns.js ──
test("parseSeasonCounts: only real seasons (>=1) with chapters, in order", () => {
  assert.deepEqual(parseSeasonCounts({ seasons: [{ season_number: 2, episode_count: 12 }, { season_number: 0, episode_count: 5 }, { season_number: 1, episode_count: 26 }] }),
    [{ season: 1, count: 26 }, { season: 2, count: 12 }]);
  assert.equal(parseSeasonCounts(null), null);
});

test("pickSeasonRun: consecutive TMDB seasons that sum to the portal total, in one way only", () => {
  const counts = [{ season: 1, count: 26 }, { season: 2, count: 26 }, { season: 3, count: 20 }];
  assert.deepEqual(pickSeasonRun(counts, 52, 1), [{ season: 1, count: 26 }, { season: 2, count: 26 }]);
  assert.equal(pickSeasonRun(counts, 30, 1), null);        // no exact sum
  assert.deepEqual(pickSeasonRun(counts, 26, 1), [{ season: 1, count: 26 }]);
});

// ── src/tmdb.js parsers ──
test("parseSeriesByImdb / parseSeasonEpisodes / pickSeriesByTitle", () => {
  assert.deepEqual(parseSeriesByImdb({ tv_results: [{ id: 42, name: "S", poster_path: "/p.jpg", backdrop_path: "/b.jpg" }] }),
    { tmdbId: 42, title: "S", poster: "https://image.tmdb.org/t/p/w500/p.jpg", backdrop: "https://image.tmdb.org/t/p/w1280/b.jpg" });
  assert.equal(parseSeriesByImdb({ tv_results: [] }), null);
  const eps = parseSeasonEpisodes({ episodes: [{ episode_number: 1, name: "Pilot", overview: "o", still_path: "/s.jpg", air_date: "2020-01-02", runtime: 22 }, { episode_number: 2, name: "", overview: "", still_path: null }] });
  assert.equal(eps[0].still, "https://image.tmdb.org/t/p/w300/s.jpg");
  assert.equal(eps[0].airDate, "2020-01-02");
  assert.equal(eps[0].runtimeMinutes, 22);
  assert.equal(eps[1].name, "Episodio 2");   // blank name
  assert.equal(eps[1].still, "");
  // one clear exact-title match
  assert.equal(pickSeriesByTitle({ results: [{ id: 7, name: "Dragon Ball Kai" }, { id: 8, name: "Otra" }] }, "Dragón Ball Kai").tmdbId, 7);
  assert.equal(pickSeriesByTitle({ results: [{ id: 7, name: "A" }, { id: 8, name: "B" }] }, "Nada"), null);
});

// ── toEpisodes: season chips + each episode's season (no TMDB) ──
test("enrich: matched by keyWords, maps stills/names and keeps TMDB's name only where the portal just numbers it", async () => {
  fakeTmdb({
    find: { tv_results: [{ id: 42, name: "Serie TMDB", poster_path: "/p.jpg", backdrop_path: "/b.jpg" }] },
    season: { "1": { episodes: [
      { episode_number: 1, name: "El comienzo", overview: "sinopsis 1", still_path: "/s1.jpg", air_date: "2020-01-01", runtime: 24 },
      { episode_number: 2, name: "Episodio 2", overview: "", still_path: "/s2.jpg" },
    ] }, "1en": { episodes: [{ episode_number: 2, name: "Episode 2", overview: "english synopsis", still_path: "/s2.jpg" }] } },
  });
  const raw = rawDetail({ name: "Serie", keyWords: "tt1234567", volumnCount: "2",
    simpleProgramList: [{ contentId: "E1", seriesNumber: "1", name: "1" }, { contentId: "E2", seriesNumber: "2", name: "2" }] }, "S1");
  const { extra, series } = await enrich(raw, makeTmdb());
  assert.equal(series.tmdbId, 42);
  assert.equal(extra.get(1).title, "El comienzo");
  assert.equal(extra.get(1).still, "https://image.tmdb.org/t/p/w300/s1.jpg");
  assert.equal(extra.get(1).runtimeMinutes, 24);
  assert.equal(extra.get(2).title, null);               // "Episodio 2" is generic → no better than the portal's number
  assert.equal(extra.get(2).still, "https://image.tmdb.org/t/p/w300/s2.jpg");
  assert.equal(extra.get(2).overview, "english synopsis");  // English fallback filled the empty synopsis
});

test("enrich: the numbering guard — a portal total TMDB cannot match attaches no stills (series still travels)", async () => {
  fakeTmdb({
    find: { tv_results: [{ id: 42, name: "S" }] },
    tv: { seasons: [{ season_number: 1, episode_count: 10 }] },     // TMDB season 1 has 10
    season: { "1": { episodes: [{ episode_number: 1, name: "a", overview: "", still_path: "/x.jpg" }] } },  // but only 1 came back
  });
  const raw = rawDetail({ keyWords: "tt1234567", volumnCount: "98", simpleProgramList: [{ contentId: "E1", seriesNumber: "1", name: "1" }] }, "S1");
  const { extra, series } = await enrich(raw, makeTmdb());
  assert.equal(series.tmdbId, 42);
  assert.equal(extra.size, 0);   // 98 declared ≠ 10 from TMDB, no single run adds up → nothing attached
});

test("enrich: no kino.tmdb (or no id) returns nothing, never throws", async () => {
  delete globalThis.kino.tmdb;
  const raw = rawDetail({ keyWords: "tt1234567", simpleProgramList: [{ contentId: "E1", seriesNumber: "1", name: "1" }] }, "S1");
  const got = await enrich(raw, makeTmdb());
  assert.deepEqual([...got.extra], []);
  assert.equal(got.series, null);
});

test("isGenericTitle: numbers and file names are generic; real names are not", () => {
  for (const s of ["Capítulo 3", "Episode 7", "3", "", "One Piece T1_8"]) assert.equal(isGenericTitle(s), true, s);
  for (const s of ["El comienzo", "La batalla final"]) assert.equal(isGenericTitle(s), false, s);
});

// ── absolute TMDB mapping (portal splits one TMDB season) + season-art fallback ──
const { absoluteRange } = await import("../src/seasonRuns.js");
const TR = (s) => `https://image.tmdb.org/t/p/w300/s${s}.jpg`;
const seasonBody = (from, n) => ({ episodes: Array.from({ length: n }, (_, i) => ({ episode_number: i + 1, name: `Batalla ${from + i}`, overview: "o", still_path: `/s${from + i}.jpg` })) });
const portalSeasons = [{ id: "T1", number: 1, n: 24 }, { id: "T2", number: 2, n: 13 }, { id: "T3", number: 3, n: 13 }, { id: "T4", number: 4, n: 12 }];
const asset = (id, listed) => {
  const s = portalSeasons.find((x) => x.id === id);
  return { volumnCount: String(s.n), sameSeasonSeriesList: portalSeasons.map((x) => ({ contentId: x.id, seasonNumber: x.number })),
    keyWords: "tt1234567", simpleProgramList: Array.from({ length: listed ?? s.n }, (_, i) => ({ contentId: `${id}E${i + 1}`, seriesNumber: String(i + 1), name: String(i + 1) })) };
};
const detailOf = async (id) => asset(id);
const tokyo = (tv = { seasons: [{ season_number: 0, episode_count: 5 }, { season_number: 1, episode_count: 63 }] }) =>
  fakeTmdb({ find: { tv_results: [{ id: 42, name: "S" }] }, tv, season: { "1": seasonBody(1, 63) } });

test("absoluteRange: offsets, overlap-only seasons and every guard", () => {
  const p = (...c) => c.map((count, i) => ({ number: i + 1, count }));
  assert.deepEqual(absoluteRange(p(24, 13, 13, 12), 4, [{ season: 1, count: 63 }]), { offset: 50, tmdbSeasons: [1] });
  assert.deepEqual(absoluteRange(p(24, 13, 13, 13), 3, [{ season: 1, count: 24 }, { season: 2, count: 13 }, { season: 3, count: 13 }, { season: 4, count: 13 }]), { offset: 37, tmdbSeasons: [3] });
  assert.equal(absoluteRange([{ number: 1, count: 24 }, { number: 2, count: 13 }, { number: 4, count: 12 }], 4, [{ season: 1, count: 63 }]), null); // gap
  assert.equal(absoluteRange(p(24, 13, 13, 12), 4, [{ season: 1, count: 40 }]), null);   // portal bigger than TMDB
  assert.equal(absoluteRange(p(24, 0, 13, 12), 4, [{ season: 1, count: 63 }]), null);    // unknown count
  assert.equal(absoluteRange(p(63), 1, [{ season: 1, count: 63 }]), null);               // single season
});

test("enrich: absolute mapping (Tokyo Revengers T4 declared 12, 11 published)", async () => {
  tokyo();
  const raw = rawDetail(asset("T4", 11), "T4");
  const { extra, series } = await enrich(raw, makeTmdb(), undefined, detailOf);
  assert.equal(series.tmdbId, 42);
  assert.equal(extra.get(1).still, TR(51));
  assert.equal(extra.get(11).still, TR(61));
  assert.equal(extra.get(1).title, "Batalla 51");
});

test("enrich: T1 (24 of 63) maps 1..24 and T2 episode 1 is absolute 25", async () => {
  tokyo();
  const t1 = await enrich(rawDetail(asset("T1"), "T1"), makeTmdb(), undefined, detailOf);
  assert.equal(t1.extra.get(1).still, TR(1));
  assert.equal(t1.extra.get(24).still, TR(24));
  assert.equal(t1.extra.has(25), false);
  const t2 = await enrich(rawDetail(asset("T2"), "T2"), makeTmdb(), undefined, detailOf);
  assert.equal(t2.extra.get(1).still, TR(25));
});

test("enrich: absolute mapping guards attach nothing", async () => {
  tokyo();
  const gap = rawDetail({ ...asset("T4"), sameSeasonSeriesList: [1, 2, 4].map((n) => ({ contentId: `T${n}`, seasonNumber: n })) }, "T4");
  assert.equal((await enrich(gap, makeTmdb(), undefined, detailOf)).extra.size, 0);
  tokyo({ seasons: [{ season_number: 1, episode_count: 40 }] });
  assert.equal((await enrich(rawDetail(asset("T4"), "T4"), makeTmdb(), undefined, detailOf)).extra.size, 0);
  tokyo();
  const failing = async (id) => { if (id === "T2") throw new Error("down"); return asset(id); };
  assert.equal((await enrich(rawDetail(asset("T4"), "T4"), makeTmdb(), undefined, failing)).extra.size, 0);
  assert.equal((await enrich(rawDetail(asset("T4"), "T4"), makeTmdb())).extra.size, 0); // no detail fetcher
});

test("enrich: the direct season match still wins and asks only its own season", async () => {
  const asked = [];
  globalThis.kino.tmdb = async (path) => {
    if (path.startsWith("/find/")) return { tv_results: [{ id: 42, name: "S" }] };
    if (/^\/tv\/\d+$/.test(path)) return { seasons: [1, 2, 3, 4].map((s) => ({ season_number: s, episode_count: s === 1 ? 24 : 13 })) };
    const m = /season\/(\d+)$/.exec(path); asked.push(m[1]);
    return seasonBody(1, 13);
  };
  const raw = rawDetail({ ...asset("T3"), volumnCount: "13" }, "T3");
  const { extra } = await enrich(raw, makeTmdb(), undefined, async () => { throw new Error("must not be called"); });
  assert.equal(extra.get(1).still, TR(1));
  assert.deepEqual([...new Set(asked)], ["3"]);
});
