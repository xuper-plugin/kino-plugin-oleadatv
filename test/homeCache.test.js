import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { trialRoute, epOf } from "./trial-route.js";
import { withConsts } from "./helpers/consts.js";

const fixture = () => JSON.parse(readFileSync(new URL("./fixtures/home.json", import.meta.url), "utf8"));
const enc = (o) => ({ status: 200, headers: {}, text: async () => JSON.stringify(o) });
const asset = (id) => ({ contentId: id, name: "Peli " + id, type: "1", posterList: [{ fileUrl: "http://p/" + id + ".jpg", fileType: "poster" }] });

let homeBody, homeFails, portalCalls, games = [];
const _store = new Map();
globalThis.kino = withConsts({
  crypto: { randomBytes: (n) => "ab".repeat(n) },
  storage: { get: (k) => _store.get(k) ?? null, set: (k, v) => void _store.set(k, v), remove: (k) => void _store.delete(k) },
  fetch: async (url) => {
    if (/^https:\/\/(github\.com|raw\.githubusercontent\.com)\//.test(String(url))) { // el home: rama data por raw, o el Release
      if (homeFails) throw new Error("network");
      return enc(homeBody);
    }
    const ep = epOf(url);
    const tr = trialRoute(ep, 1);
    if (tr) return enc(tr);
    portalCalls.push(ep);
    if (ep === "getNextColumns") return enc({ returnCode: "0", data: { recommendList: [{ name: "Portal Fila", columnId: 1, assetList: [asset("P1")] }] } });
    if (ep === "v3/getRecommends") return enc({ returnCode: "0", data: { recommendList: [] } });
    if (/epg/.test(url)) return enc({ returnCode: "0", data: { teamList: games } });
    return enc({ returnCode: "1", errorMessage: "no route " + ep });
  },
  error: (c, d) => Object.assign(new Error(c + ": " + d), { code: c }),
});

const { fetchHomeCache, writeLiveCache } = await import("../src/homeCache.js");
const { resetSession } = await import("../src/auth.js");
const { screen, screenEvent } = await import("../src/plugin.js");
const { default: BADGES } = await import("../src/badges.js");
const { home } = await import("../src/catalog.js");
const { countNodes, slimHome, packItem, unpackItem, fitHome } = await import("../src/screen.js");
const { STATE_BUDGET } = await import("../src/fitState.js");

// generatedAt fijo del fixture vencía a las 12 h (MAX_AGE_MS) y fetchHomeCache daba null: cada test lo pone fresco
beforeEach(() => { resetSession(); _store.clear(); _store.set("welcomed", "{}"); homeBody = { ...fixture(), generatedAt: new Date().toISOString() }; homeFails = false; portalCalls = []; games = []; });

test("fetchHomeCache: ok devuelve featured y rows", async () => {
  const c = await fetchHomeCache();
  assert.equal(c.rows[0].items.length, 2);
  assert.equal(c.featured[0].id, "F1000000000000000000000000000000");
});

test("fetchHomeCache: descarta ids que no son de Oleada (cortos, de TeleLatino) y títulos sin forma", async () => {
  homeBody.featured.push({ ...homeBody.featured[0], id: "78933", ref: "v:78933:1" });
  homeBody.rows[0].items.push({ ...homeBody.rows[0].items[0], id: "74772", ref: "v:74772:1" });
  const c = await fetchHomeCache();
  assert.deepEqual(c.featured.map((f) => f.id), ["F1000000000000000000000000000000"]);
  assert.equal(c.rows[0].items.length, 2);
});

test("fetchHomeCache: el home.json real (gen_home_v2, filas con ref filter:) pasa entero", async () => {
  homeBody = { ...real(), generatedAt: new Date().toISOString() };
  const c = await fetchHomeCache();
  assert.equal(c.rows.length, 12);
  assert.ok(c.rows.every((r) => r.ref.startsWith("filter:") && r.items.length));
  assert.equal(c.rows.reduce((a, r) => a + r.items.length, 0), 176); // ids de 32 hex: ninguno se descarta
  assert.equal(c.featured.length, 5);
});

// ── presupuesto del estado: Kino rechaza un patch de más de 64 KB y se queda con el estado viejo (livePending nunca se apaga) ──
const real = () => JSON.parse(readFileSync(new URL("./fixtures/home-real.json", import.meta.url), "utf8"));
const BUDGET = 56 * 1024;
const bytes = (o) => Buffer.byteLength(JSON.stringify(o));
// 15 partidos con escudos reales (mapa estático de TheSportsDB), nombres y liga: como los arma epgItems
const teams = Object.keys(BADGES).slice(0, 30);
const games15 = () => Array.from({ length: 15 }, (_, n) => ({ gameState: "in", gameName: `${teams[2 * n]} vs ${teams[2 * n + 1]}`, matchName: "UEFA Champions League",
  team_a: { teamName: teams[2 * n] }, team_b: { teamName: teams[2 * n + 1] }, channelInfoList: [{ channelCode: "CHANNEL" + String(n).padStart(9, "0") }] }));

// snap: el open sale del snapshot; sin él, de home.json
async function openWithLive(snap) {
  homeBody = { ...real(), generatedAt: new Date().toISOString() };
  games = games15();
  const warm = (await screenEvent({ name: "open", state: {} })).state; // deja la fila en vivo en storage (< 15 min: sale al abrir)
  await screenEvent({ name: "liveLoad", state: warm });
  resetSession();
  if (!snap) _store.delete("homeSnap");
  return (await screenEvent({ name: "open", state: {} })).state;
}

test("estado del open cabe con margen: home.json real + 15 partidos <= 56 KB, teléfono y TV", async (t) => {
  for (const snap of [false, true]) {
    const st = await openWithLive(snap);
    assert.equal(st.home[0].id, "en-vivo-ahora");
    assert.equal(st.home[0].items.length, 15);
    // TV: el tic logoEnrich puede dejar un logo en cada título (destacados y filas)
    const lg = (i) => (i.kind === "live" || i.lg ? i : { ...i, lg: "/" + "x".repeat(27) + ".png" });
    const tv = { ...st, section: "home", home: st.home.map((r) => ({ ...r, items: r.items.map(lg) })), featured: st.featured.map(lg) };
    t.diagnostic(`${snap ? "snapshot" : "home.json"}: open ${bytes(st)} B, TV con logos ${bytes(tv)} B`);
    assert.ok(bytes(st) <= BUDGET, `open: ${bytes(st)} B`);
    assert.ok(bytes(tv) <= BUDGET, `open TV con logos: ${bytes(tv)} B`);
    for (const device of ["phone", "tv"]) {
      const tree = await screen({ state: device === "tv" ? tv : st, route: { name: "main" }, caps: ["focusLogo", "focusDetails"], insets: {}, device });
      assert.ok(countNodes(tree) <= 600, `${device}: ${countNodes(tree)} nodos`);
    }
  }
});

test("estado tras el tic liveLoad cabe con margen (home.json real + 15 partidos)", async (t) => {
  const st = await openWithLive(false);
  games = games15();
  const r = await screenEvent({ name: "liveLoad", state: st });
  assert.equal(r.state.livePending, false);
  const after = { ...st, ...r.state };
  assert.equal(after.home.filter((x) => x.id === "en-vivo-ahora").length, 1);
  t.diagnostic(`liveLoad: ${bytes(after)} B (patch ${bytes(r.state)} B)`);
  assert.ok(bytes(after) <= BUDGET, `liveLoad: ${bytes(after)} B`);
});

test("packItem/unpackItem: ida y vuelta exacta (home.json real, destacados de slimHome y partidos en vivo)", () => {
  const j = real();
  const raw = [...j.rows.flatMap((r) => r.items), ...j.featured];
  const crest = BADGES[teams[0]], crest2 = BADGES[teams[1]];
  const live = [
    { id: "CH1", ref: "live:CH1", title: "A vs B", kind: "live", poster: crest2, teamA: "A", teamB: "B", crestA: crest, crestB: crest2, league: "Liga" },
    { id: "CH2", ref: "live:CH2", title: "A vs B", kind: "live", poster: crest, teamA: "A", crestA: crest }, // solo escudo A
    { id: "CH3", ref: "live:CH3", title: "A vs B", kind: "live", poster: "https://m/logo.png", teamA: "A", teamB: "B" }, // matchLogo, sin escudos
    { id: "CH4", ref: "live:CH4", title: "A vs B", kind: "live", teamA: "A", teamB: "B" }, // sin imagen
    { id: "CH5", ref: "live:CH5", title: "A vs B", kind: "live", poster: "https://x/otro.png", crestA: crest, crestB: crest2 }, // póster distinto del escudo
  ];
  const portal = [{ id: "P1", ref: "v:P1:1", title: "P", kind: "movie", poster: "https://p/P1.jpg" }, { id: "P2", ref: "v:P2:", title: "P", kind: "movie" }];
  const slim = slimHome(j.rows.map((r) => ({ ...r, items: r.items.map((i) => ({ ...i })) })));
  const all = [...raw, ...live, ...portal, ...slim.featured.map(unpackItem), ...slim.home.flatMap((r) => r.items.map(unpackItem))];
  for (const x0 of all) {
    const x = JSON.parse(JSON.stringify(x0));
    assert.deepEqual(unpackItem(JSON.parse(JSON.stringify(packItem(x)))), x, x.id);
  }
});

// forma que escribía 0.6.23 y anteriores: refs enteros, pósters https y destacados completos (overview, poster, backdropLarge, logo)
function oldSnap() {
  const j = real();
  const home = j.rows.map((r) => ({ id: r.id, title: r.title, titleEn: r.titleEn || r.title, ref: r.ref, img: r.items[0].backdrop,
    items: r.items.slice(0, 15).map((i) => ({ id: i.id, ref: i.ref, title: i.title, kind: i.kind, poster: i.poster, year: i.year,
      ...(i.kind === "series" ? { backdrop: i.backdrop } : {}), bd: i.backdrop.slice("https://image.tmdb.org/t/p/w780".length) })) }));
  return { v: 1, at: Date.now(), home, featured: j.featured };
}

test("homeSnap viejo (v1, URLs y refs enteros) abre y se dibuja con refs completos y pósters https", async () => {
  const sn = oldSnap();
  _store.set("homeSnap", JSON.stringify(sn));
  homeFails = true; // sin home.json: solo el snapshot
  const st = (await screenEvent({ name: "open", state: {} })).state;
  assert.equal(st.home.length, sn.home.length);
  assert.ok(st.home.every((r) => r.items.every((i) => i.ref === undefined && i.poster.startsWith("/"))), "el estado queda compacto");
  assert.equal(st.featured[0].overview, undefined);
  for (const r of sn.home) {
    const tree = await screen({ state: st, route: { name: "category", params: { id: r.id } }, caps: [], insets: {}, device: "phone" });
    const grid = tree.body.children[0].children.find((n) => n.type === "titleGrid");
    const byId = new Map(grid.items.map((i) => [i.id, i]));
    for (const i of r.items) {
      assert.equal(byId.get(i.id).ref, i.ref);
      assert.equal(byId.get(i.id).poster, i.poster);
      assert.ok(byId.get(i.id).poster.startsWith("https://"));
    }
  }
  const tv = JSON.stringify(await screen({ state: st, route: { name: "main" }, caps: ["focusLogo", "focusDetails"], insets: {}, device: "tv" }));
  assert.ok(tv.includes(`"ref":"${sn.home[0].items[0].ref}"`));
});

test("homeSnap: se escribe v2 y se leen v1 y v2", async () => {
  await screenEvent({ name: "open", state: {} });
  const w = JSON.parse(_store.get("homeSnap"));
  assert.equal(w.v, 2);
  for (const v of [1, 2]) {
    resetSession();
    _store.set("homeSnap", JSON.stringify({ ...oldSnap(), v }));
    homeFails = true;
    const st = (await screenEvent({ name: "open", state: {} })).state;
    assert.equal(st.fromCache, true, "v" + v);
    assert.equal(st.home.length, 12, "v" + v);
    homeFails = false;
  }
});

test("tope del estado: un home de 20 filas + 15 partidos quita filas VOD del final, nunca la en vivo ni los destacados", async (t) => {
  const logs = [];
  globalThis.kino.log = (m) => logs.push(String(m));
  try {
    const j = real();
    const rows = [...j.rows, ...j.rows.slice(0, 8).map((r) => ({ ...r, id: r.id + "-2" }))];
    assert.equal(rows.length, 20);
    homeBody = { ...j, rows, generatedAt: new Date().toISOString() };
    games = games15();
    const warm = (await screenEvent({ name: "open", state: {} })).state;
    await screenEvent({ name: "liveLoad", state: warm });
    resetSession();
    _store.delete("homeSnap");
    logs.length = 0;
    const st = (await screenEvent({ name: "open", state: {} })).state; // una línea de log por estado recortado, con la cuenta
    assert.ok(bytes(st) <= STATE_BUDGET, `open: ${bytes(st)} B`);
    assert.equal(st.home[0].id, "en-vivo-ahora");
    assert.equal(st.home[0].items.length, 15);
    assert.equal(st.featured.length, 5);
    const kept = st.home.slice(1).map((r) => r.id);
    assert.ok(kept.length >= 12 && kept.length < 20, `${kept.length} filas`);
    assert.deepEqual(kept, rows.slice(0, kept.length).map((r) => r.id), "se quitan las del final");
    const cap = logs.filter((m) => /tope del estado/.test(m));
    assert.equal(cap.length, 1, cap.join(" | "));
    assert.ok(cap[0].includes(String(20 - kept.length)), cap[0]);
    t.diagnostic(`20 filas: quedan ${kept.length}, ${bytes(st)} B`);
  } finally { delete globalThis.kino.log; }
});

test("fitHome no suelta filas si el estado cabe bajo STATE_BUDGET", async () => {
  const st = await openWithLive(false);
  const catItems = [];
  while (bytes({ ...st, catItems }) < STATE_BUDGET - 1200) catItems.push({ id: "K" + catItems.length, ref: "v:K" + catItems.length + ":1", title: "Peli de la categoría", kind: "movie", poster: "https://p/k.jpg" });
  const prev = { ...st, catId: "cartelera", catItems };
  const size = bytes(prev);
  assert.ok(size > 57344 && size <= STATE_BUDGET, `${size} B`); // ~59 KB: sobre 56 KB, bajo el tope de fitList
  const out = fitHome(prev, { state: { home: st.home, livePending: false } }); // un tic que trae home (liveLoad, enrich…)
  assert.equal(out.state.home.length, st.home.length);
});

test("fetchHomeCache: viejo (>12h), corrupto o fetch que falla -> null", async () => {
  homeBody.generatedAt = new Date(Date.now() - 13 * 3600 * 1000).toISOString();
  assert.equal(await fetchHomeCache(), null);
  homeBody = { v: 1, generatedAt: new Date().toISOString(), rows: "x" };
  assert.equal(await fetchHomeCache(), null);
  homeFails = true;
  assert.equal(await fetchHomeCache(), null);
});

test("open con cache: pinta el cache sin llamar al portal y pide el tic liveLoad", async () => {
  homeBody.generatedAt = new Date().toISOString();
  const ans = await screenEvent({ name: "open", state: {} });
  assert.deepEqual(ans.state.home.map((r) => r.title), ["Terror corporal"]); // ROW_ES de Oleada
  assert.equal(ans.state.featured[0].id, "F1000000000000000000000000000000");
  assert.equal(ans.state.enrichPending, false);
  assert.equal(ans.state.livePending, true);
  assert.deepEqual(portalCalls.filter((e) => !/xkplugins/.test(e)), []); // el mint del relay no es el portal
});

test("liveLoad antepone la fila en vivo y la cachea en storage", async () => {
  homeBody.generatedAt = new Date().toISOString();
  const st = (await screenEvent({ name: "open", state: {} })).state;
  games = [{ gameState: "in", gameName: "A vs B", team_a: { teamName: "A" }, team_b: { teamName: "B" }, channelInfoList: [{ channelCode: "CH1" }] }];
  const r = await screenEvent({ name: "liveLoad", state: st });
  assert.equal(r.state.livePending, false);
  assert.deepEqual(r.state.home.map((x) => x.id), ["en-vivo-ahora", "Body_Horror"]);
  assert.equal(r.state.home[0].items[0].kind, "live");
  assert.equal(JSON.parse(_store.get("oltv:liveCache")).items[0].id, "CH1");
  games = [];
  const r0 = await screenEvent({ name: "liveLoad", state: st }); // sin partidos: no antepone, apaga el tic
  assert.equal(r0.state.livePending, false);
  assert.equal(r0.state.home, undefined);
});

test("home() nativo: cache + live de storage; sin cache cae al portal", async () => {
  homeBody.generatedAt = new Date().toISOString();
  await screenEvent({ name: "open", state: {} }); // activa sesión
  writeLiveCache([{ id: "m1", ref: "live:m1", title: "A vs B", teamA: "A", teamB: "B" }]);
  portalCalls.length = 0;
  const rows = await home();
  assert.deepEqual(rows.map((r) => r.id), ["en-vivo-ahora", "Body_Horror"]);
  assert.equal(rows[0].items[0].kind, "live");
  assert.deepEqual(portalCalls, []);
  homeFails = true;
  const fb = await home();
  assert.deepEqual(fb.map((r) => r.title), ["Portal Fila"]);
});

test("fetchHomeCache: primero la rama data por raw (rápida); si falla o está vieja, el Release", async () => {
  const { HOME_URL, HOME_RAW_URL } = await import("../src/homeCache.js");
  const home = (ageMs) => JSON.stringify({ v: 1, generatedAt: new Date(Date.now() - ageMs).toISOString(), featured: [],
    rows: [{ id: "r1", title: "Fila", items: [{ id: "0123456789ABCDEF0123456789ABCDEF", ref: "v:0123456789ABCDEF0123456789ABCDEF:1", title: "Uno" }] }] });
  const run = async (answers) => {
    const asked = [];
    const out = await fetchHomeCache({ fetchImpl: async (url, opts) => { asked.push([url, opts.timeoutMs]); const a = answers[url]; if (a instanceof Error) throw a; return { status: a[0], text: async () => a[1] }; } });
    return { out, asked };
  };
  const fresh = await run({ [HOME_RAW_URL]: [200, home(0)], [HOME_URL]: [200, home(0)] });
  assert.ok(fresh.out && fresh.out.rows.length === 1);
  assert.deepEqual(fresh.asked.map((a) => a[0]), [HOME_RAW_URL], "raw bastó: el Release no se pide");
  assert.ok(fresh.asked[0][1] > 0, "raw con un límite corto");
  for (const raw of [[404, "Not Found"], new Error("timeout"), [200, home(13 * 3600 * 1000)], [200, "{"]]) {
    const r = await run({ [HOME_RAW_URL]: raw, [HOME_URL]: [200, home(0)] });
    assert.ok(r.out && r.out.rows.length === 1, "cae al Release");
    assert.deepEqual(r.asked.map((a) => a[0]), [HOME_RAW_URL, HOME_URL]);
  }
});
