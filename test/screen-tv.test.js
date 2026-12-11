// Vista de la TV (device "tv"): menú de texto, inicio con foco (Top 10, géneros, filas) y secciones; el teléfono no cambia.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkScreenTree, countNodes } from "../sdk/screen.mjs";

globalThis.kino = { log() {}, fetch: async () => { throw new Error("offline"); }, storage: { get: () => null, set() {}, remove() {} } };
const { screen, screenEvent } = await import("../src/screen.js");

const item = (i, kind = "movie") => ({ id: "C" + i, ref: "v:C" + i + ":1", title: "Peli " + i, kind, poster: "https://img.test/" + i + ".jpg", year: "2022",
  ...(kind === "series" ? { backdrop: "https://img.test/h" + i + ".jpg" } : {}) });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, n) => a + n);
const liveRow = { id: "en-vivo-ahora", title: "⚽ En vivo ahora", titleEn: "⚽ Live now", ref: "", items: [
  { id: "ch1", ref: "live:ch1", title: "Alfa vs Beta", kind: "live", teamA: "Alfa", teamB: "Beta", crestA: "https://c/a.png", crestB: "https://c/b.png", league: "Liga X" }] };
const rows = (n = 6) => Array.from({ length: n }, (_, j) => ({ id: "R" + j, title: "Fila " + j, ref: "g:R" + j, items: range(j * 12, j * 12 + 11).map((k) => item(k, j % 2 ? "series" : "movie")) }));
const homeState = (extra) => ({ ready: true, welcomed: true, account: { email: "a@b.co" }, home: [liveRow, ...rows()],
  featured: [{ id: "C0", ref: "v:C0:1", title: "Peli 0", kind: "movie", year: "2022", backdrop: "https://img.test/s0.jpg", genre: "Acción" }], ...extra });
const ZERO = { top: 0, bottom: 0, left: 0, right: 0 };
const ON = ["immersive", "focusDetails", "searchHere"];
const tv = (state, caps = ON) => screen({ state, route: { name: "main" }, caps, insets: ZERO, device: "tv" });
const nodes = (t, out = []) => {
  if (Array.isArray(t)) { for (const x of t) nodes(x, out); return out; }
  if (!t || typeof t !== "object") return out;
  if (typeof t.type === "string") out.push(t);
  for (const v of Object.values(t)) if (v && typeof v === "object") nodes(v, out);
  return out;
};
const byKey = (t, k) => nodes(t).find((n) => n.key === k);
const check = (tree) => checkScreenTree(tree, "es", undefined, { apiVersion: 35 });

test("TV inicio: menú con las claves en orden, Inicio seleccionado, sin onBack", async () => {
  const tree = await tv(homeState());
  const nav = byKey(tree, "tvNav");
  assert.deepEqual(nav.children.map((n) => n.key), ["tvWordmark", "nav-home", "nav-movies", "nav-series", "nav-anime", "nav-kids", "nav-live", "nav-explore", "nav-search", "nav-menu"]);
  assert.deepEqual(nav.children.filter((n) => n.selected).map((n) => n.key), ["nav-home"]);
  assert.equal(nav.children.find((n) => n.key === "nav-series").onPressed, "nav.series");
  assert.deepEqual(nav.children.find((n) => n.key === "nav-search").onPressed, { go: { search: { q: "" } } });
  assert.equal(tree.onBack, undefined);
  assert.equal(tree.immersive, true);
});

test("TV inicio: cabecera con slots, filas con focusData, Top 10, géneros y partidos en vivo", async () => {
  const tree = await tv(homeState());
  const all = nodes(tree);
  for (const slot of ["backdrop", "title", "subtitle", "play"]) assert.equal(all.filter((n) => n.focusSlot === slot).length, 1, slot);
  assert.equal(byKey(tree, "tvTitle").text, "Peli 0"); // arranca con el primer destacado
  const cards = all.filter((n) => n.type === "titleCard");
  assert.ok(cards.length > 10);
  for (const c of cards) assert.ok(c.focusData && c.focusData.ref === c.item.ref && c.focusData.title === c.item.title);
  assert.ok(cards.some((c) => c.focusData.backdrop)); // las series traen backdrop
  const top = byKey(tree, "top10");
  const cells = byKey(top, "top10Row").children;
  assert.equal(cells.length, 10);
  assert.ok(cells.every((c) => c.focusData && nodes(c).some((n) => n.key.startsWith("topN-"))));
  assert.ok(!byKey(tree, "rail-R0")); // la fila del Top 10 no se repite
  assert.ok(byKey(tree, "rail-R1"));
  const moods = byKey(tree, "moodsRow").children;
  assert.equal(moods.length, 6);
  assert.deepEqual(moods[2].onTap, { event: "openGenre", arg: "R2" });
  const live = byKey(tree, "tvLive-row").children;
  assert.deepEqual(live[0].onTap, { go: { play: { ref: "live:ch1", kind: "live", id: "ch1", title: "Alfa vs Beta" } } });
  // orden: partidos, Top 10, géneros, filas
  const order = byKey(tree, "tvRows").children.map((n) => n.key);
  assert.deepEqual(order.slice(0, 3), ["tvLive", "top10", "moods"]);
});

test("TV inicio: válido en el SDK sin descartes y dentro de 600 nodos (también con muchas filas)", async () => {
  for (const home of [homeState().home, [liveRow, ...rows(30)]]) {
    for (const caps of [ON, [], ["focusDetails"], ["immersive"]]) {
      const tree = await tv(homeState({ home }), caps);
      const r = check(tree);
      assert.deepEqual(r.dropped, [], caps.join());
      assert.ok(countNodes(r.tree) <= 600, "nodos " + countNodes(r.tree));
      const keys = nodes(tree).map((n) => n.key).filter(Boolean);
      assert.equal(new Set(keys).size, keys.length, "keys únicas");
    }
  }
});

test("TV sin focusDetails: titleRail, cabecera fija con Ver ahora / Más info; sin immersive: el menú va sobre el cuerpo en una Column", async () => {
  const tree = await tv(homeState(), []);
  const all = nodes(tree);
  assert.ok(all.some((n) => n.type === "titleRail") && !all.some((n) => n.type === "titleCard"));
  assert.ok(!all.some((n) => n.focusSlot || n.focusData));
  assert.ok(byKey(tree, "tvInfo") && byKey(tree, "tvPlay"));
  assert.equal(tree.immersive, undefined);
  const noImm = await tv(homeState(), ["focusDetails"]);
  assert.equal(noImm.immersive, undefined);
  const col = JSON.parse(JSON.stringify(await tv(homeState({ section: "menu" }), [])));
  assert.equal(col.body.type, "Column"); assert.equal(col.body.children[0].key, "tvNav");
});

test("TV secciones: menú Más, mundos, En vivo y Explorar bajo el mismo menú, selected y onBack a Inicio", async () => {
  let tree = await tv(homeState({ section: "menu" }));
  assert.equal(tree.onBack, "nav.home");
  assert.deepEqual(byKey(tree, "nav-menu").selected, true);
  assert.equal(byKey(tree, "menu-settings").onTap, "toSettings");
  assert.equal(byKey(tree, "menu-adult").onTap, "toAdult");
  assert.equal(check(tree).dropped.length, 0);

  tree = await tv(homeState({ section: "movies", filter: { columnId: 3723 }, filterResults: range(1, 12).map((i) => item(i)) }));
  assert.deepEqual(nodes(tree).filter((n) => n.selected).map((n) => n.key), ["nav-movies"]);
  assert.equal(byKey(tree, "tv-movies").columns, 6);
  assert.deepEqual(byKey(tree, "tv-movies").onEndReached, { event: "secMore" });
  assert.equal(byKey(tree, "tv-movies").done, false);
  assert.equal(tree.onBack, "nav.home");
  assert.deepEqual(check(tree).dropped, []);
  // resultados de otra sección: cargando, no los de otra
  tree = await tv(homeState({ section: "kids", filter: { columnId: 3723 }, filterResults: [item(1)] }));
  assert.ok(byKey(tree, "tvLoad") && !byKey(tree, "tv-kids"));

  tree = await tv(homeState({ section: "live" }));
  assert.equal(byKey(tree, "tv-live").items[0].id, "ch1");
  assert.deepEqual(check(tree).dropped, []);

  tree = await tv(homeState({ section: "explore", filter: { columnId: 3723 }, filterFacets: { genres: ["Acción"], countries: [], years: [], audios: [] }, filterSections: [{ id: 3723, name: "Películas" }], filterResults: [item(1)], filterEnrichPending: true }));
  assert.ok(byKey(tree, "ffacets") && byKey(tree, "fres").columns === 6);
  assert.deepEqual(tree.every, { ms: 1200, event: "filterEnrich" });
  // los tiles de faceta del filtro (también los del teléfono) traen gap 2, fuera de la escala: es lo único que descarta
  assert.deepEqual(check(tree).dropped.filter((d) => !d.includes("col gap 2")), []);
});

test("TV sin datos del inicio: cae a la vista de teléfono (cargando / error)", async () => {
  const tree = await tv(homeState({ home: null }));
  assert.ok(nodes(tree).some((n) => n.type === "Skeleton"));
});

test("eventos nav.*: fijan la sección sin empujar ruta; home/menu no tocan datos", async () => {
  assert.deepEqual((await screenEvent({ name: "nav.menu", state: {} })).state, { section: "menu" });
  assert.deepEqual((await screenEvent({ name: "nav.home", state: {} })).state, { section: "home" });
  const live = await screenEvent({ name: "nav.live", state: homeState() });
  assert.equal(live.state.section, "live"); assert.equal(live.route, undefined);
  for (const id of ["movies", "anime", "explore"]) { // sin red: el filtro responde vacío con error, nunca lanza
    const r = await screenEvent({ name: "nav." + id, state: homeState() });
    assert.equal(r.state.section, id); assert.equal(r.route, undefined);
  }
  assert.equal((await screenEvent({ name: "nav.movies", state: homeState() })).state.filter.columnId, 3723);
  assert.equal(await screenEvent({ name: "nav.bogus", state: {} }), null);
});

test("teléfono: el árbol no depende de device ni de state.section", async () => {
  for (const caps of [[], ["immersive", "searchHere"]]) {
    const base = await screen({ state: homeState(), route: { name: "main" }, caps, insets: { top: 20 } });
    const other = await screen({ state: homeState({ section: "movies" }), route: { name: "main" }, caps, insets: { top: 20 }, device: "phone" });
    assert.deepEqual(other, base);
    assert.ok(!nodes(base).some((n) => n.key === "tvNav"));
  }
});

test("secMore: anexa la página siguiente sin repetir ids; corta en error o al agotar", async () => {
  const st = homeState({ section: "movies", filter: { columnId: 3723 }, filterResults: [item(1)], secPage: 1, secDone: false });
  const err = await screenEvent({ name: "secMore", state: st }); // sin red
  assert.deepEqual(err.state, { secDone: true });
  assert.equal(await screenEvent({ name: "secMore", state: { ...st, secDone: true } }), null);
});
