// trailer(ref): tráiler de IMDb (puerta "imdb"); toda falla es null.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { randomBytes as nodeRandomBytes } from "node:crypto";
import { resetSession, activate } from "../src/auth.js";
import { trialRoute, epOf, fakeFetch as trialFetch } from "./trial-route.js";
import { withConsts } from "./helpers/consts.js";
import { rememberArt, resetArtCache } from "../src/artCache.js";

let routes = {}, calls = [], handler;
globalThis.kino = withConsts({
  crypto: { randomBytes: (n) => nodeRandomBytes(n).toString("hex") },
  error: (c, d) => Object.assign(new Error(c + ": " + d), { code: c }),
  plugins: { call: async (alias, call, arg) => { calls.push([alias, call, arg]); return handler(call, arg); } },
  fetch: async (url) => {
    const ep = epOf(url);
    const body = trialRoute(ep, 1) || routes[ep] || routes[ep.split("?")[0]] || { returnCode: "1", errorMessage: "no route " + ep };
    return { status: 200, headers: {}, text: async () => JSON.stringify(body) };
  },
});
const { trailer } = await import("../src/plugin.js");

const SRC = [{ url: "https://imdb-video.media-imdb.com/a.m3u8", mime: "application/x-mpegURL", height: 1080 }];
const OK = { sources: SRC, expiresInSeconds: 600, thumbnail: "https://m.media-amazon.com/t.jpg", name: "Matrix: Trailer", subtitles: [] };
const item = (kw) => ({ returnCode: "0", data: { assetData: { contentId: "C1", name: "Peli", ...(kw ? { keyWords: kw } : {}) } } });

beforeEach(async () => {
  resetSession(); resetArtCache(); routes = {}; calls = [];
  handler = (c) => (c === "trailer" ? OK : null);
  await activate({ fetchImpl: trialFetch() });
});

test("cachedArt.tmdbId -> fromTmdb (película y serie), sin tocar el portal", async () => {
  rememberArt("C1", { tmdbId: 603, poster: "" , title: "x", backdrop: "https://image.tmdb.org/t/p/w780/b.jpg" });
  handler = (c) => (c === "fromTmdb" ? { id: "tt0133093" } : OK);
  assert.deepEqual(await trailer("v:C1:1"), { sources: SRC, expiresInSeconds: 600, thumbnail: OK.thumbnail, title: "Matrix: Trailer" });
  assert.deepEqual(calls.map((c) => [c[1], c[2]]), [["fromTmdb", { tmdb: 603, kind: "movie" }], ["trailer", { id: "tt0133093" }]]);
  calls = [];
  await trailer("v:C1:0");
  assert.deepEqual(calls[0][2], { tmdb: 603, kind: "series" });
});

test("sin cache: keyWords del portal; título de respaldo; url/mime viejo", async () => {
  routes["v4/getItemData"] = item("tt1234567");
  handler = (c) => (c === "trailer" ? { url: "https://imdb-video.media-imdb.com/a.mp4", mime: "video/mp4" } : null);
  assert.deepEqual(await trailer("v:C1:1"), { sources: [{ url: "https://imdb-video.media-imdb.com/a.mp4", mime: "video/mp4" }], title: "Peli" });
  assert.deepEqual(calls.map((c) => [c[1], c[2]]), [["trailer", { id: "tt1234567" }]]);
});

test("fromTmdb null: cae al portal", async () => {
  rememberArt("C1", { tmdbId: 5, title: "x", backdrop: "https://image.tmdb.org/t/p/w780/b.jpg" });
  routes["v4/getItemData"] = item("tt7654321");
  assert.ok(await trailer("v:C1:1"));
  assert.deepEqual(calls.map((c) => c[1]), ["fromTmdb", "trailer"]);
  assert.deepEqual(calls[1][2], { id: "tt7654321" });
});

test("refs rechazadas -> null sin llamar a nadie", async () => {
  for (const r of ["e:SER:3:EP", "live:cyx_1", "zzz", "", "v:C1:", undefined]) assert.equal(await trailer(r), null);
  assert.equal(calls.length, 0);
});

test("fallos -> null", async () => {
  assert.equal(await trailer("v:C1:1"), null); // portal sin ruta
  routes["v4/getItemData"] = item(); // sin IMDb
  assert.equal(await trailer("v:C1:1"), null);
  routes["v4/getItemData"] = item("tt1234567");
  handler = () => null;
  assert.equal(await trailer("v:C1:1"), null);
  handler = () => { throw Object.assign(new Error("x"), { code: "provider_missing" }); };
  assert.equal(await trailer("v:C1:1"), null);
  handler = () => { throw new Error("boom"); };
  assert.equal(await trailer("v:C1:1"), null);
});

test("funciona sin setTimeout/clearTimeout (sandbox de Kino)", async () => {
  routes["v4/getItemData"] = item("tt1234567");
  const saved = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
  delete globalThis.setTimeout; delete globalThis.clearTimeout;
  try { assert.equal((await trailer("v:C1:1")).sources[0].height, 1080); }
  finally { Object.assign(globalThis, saved); }
});

test("orden: IMDb del home cacheado primero (sin fromTmdb ni portal), aunque haya tmdb", async () => {
  rememberArt("C1", { tmdbId: 603, title: "x", backdrop: "https://image.tmdb.org/t/p/w780/b.jpg" });
  const row = { id: "r", title: "R", items: [{ id: "OTRO", ref: "v:OTRO:1", title: "O", kind: "movie" }, { id: "C1", ref: "v:C1:1", title: "P", kind: "movie", ids: { imdb: "tt0133093" } }] };
  globalThis.kino.storage = { get: () => JSON.stringify({ v: 2, at: Date.now() - 99 * 3600e3, home: [row], featured: [] }), set() {} };
  try {
    assert.ok(await trailer("v:C1:1"));
    assert.deepEqual(calls.map((c) => [c[1], c[2]]), [["trailer", { id: "tt0133093" }]]); // portal sin ruta: si lo tocara, fallaría
  } finally { delete globalThis.kino.storage; }
});
