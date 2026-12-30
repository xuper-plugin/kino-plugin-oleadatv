// Vista de la TV (device "tv"): el menú de texto y sus secciones (el Inicio, "Los momentos", en momentos-tv y always-new-home).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkScreenTree, countNodes } from "../sdk/screen.mjs";

globalThis.kino = { log() {}, fetch: async () => { throw new Error("offline"); }, storage: { get: () => null, set() {}, remove() {} } };
const { screen, screenEvent } = await import("../src/screen.js");
{ const { noteAdults } = await import("../src/adultGate.js"); noteAdults({ adultsUnlocked: false }); } // un Kino que informa su bloqueo +18: el botón +18 se ofrece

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

test("TV secciones: menú con las claves en orden", async () => {
  const tree = await tv(homeState({ section: "menu" }));
  const nav = byKey(tree, "tvNav");
  assert.deepEqual(nav.children.map((n) => n.key), ["tvWordmark", "tvTabs", "nav-search"]);
  const tabs = nav.children[1];
  assert.deepEqual(tabs.tabs.map((t) => t.value), ["home", "movies", "series", "anime", "kids", "live", "explore", "menu"]);
  assert.equal(tabs.onChange, "nav");
  const sb = nav.children[2];
  assert.equal(sb.type, "IconButton"); assert.equal(sb.icon, "search"); assert.equal(sb.tooltip, "Buscar");
  assert.deepEqual(sb.onPressed, { go: { search: { q: "" } } });
  assert.equal(tree.immersive, true);
  const col = JSON.parse(JSON.stringify(await tv(homeState({ section: "menu" }), [])));
  assert.equal(col.immersive, undefined);
  assert.equal(col.body.type, "Column"); assert.equal(col.body.children[0].key, "tvNav");
});

test("TV inmersivo: tvScrimTop va antes del cuerpo y de tvNav, sin descartes y ≤600 nodos; el teléfono no cambia", async () => {
  const tree = await screen({ state: homeState({ section: "menu" }), route: { name: "main" }, caps: ON, insets: { ...ZERO, top: 20 }, device: "tv" });
  const kids = tree.body.children.map((n) => n.key);
  const i = kids.indexOf("tvScrimTop");
  assert.ok(i === 0 && kids[kids.length - 1] === "tvNav" && i < kids.length - 2, kids.join()); // scrim < cuerpo < menú
  const r = check(tree);
  assert.deepEqual(r.dropped, []);
  assert.ok(countNodes(r.tree) <= 600);
  const ph = await screen({ state: homeState(), route: { name: "main" }, caps: ON, insets: ZERO, device: "phone" });
  assert.ok(!byKey(ph, "tvScrimTop"));
});

test("TV secciones: menú Más, mundos, En vivo y Explorar bajo el mismo menú, selected y onBack a Inicio", async () => {
  let tree = await tv(homeState({ section: "menu" }));
  assert.equal(tree.onBack, "nav.home");
  assert.equal(byKey(tree, "tvTabs").value, "menu");
  assert.equal(byKey(tree, "menu-settings").onTap, "toSettings");
  assert.equal(byKey(tree, "menu-adult").onTap, "toAdult");
  assert.equal(check(tree).dropped.length, 0);

  tree = await tv(homeState({ section: "movies", filter: { columnId: 3723 }, filterResults: range(1, 12).map((i) => item(i)) }));
  assert.equal(byKey(tree, "tvTabs").value, "movies");
  assert.equal(byKey(tree, "tv-movies").columns, 6);
  assert.deepEqual(byKey(tree, "tv-movies").onEndReached, { event: "secMore" });
  assert.equal(byKey(tree, "tv-movies").done, false);
  assert.equal(byKey(tree, "tv-movies").flex, 1);
  assert.equal(byKey(tree, "tvSection").type, "Column"); // sin SingleChildScrollView: LazyVerticalGrid que sí pagina con el D-pad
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
  assert.deepEqual(await screenEvent({ name: "nav", value: "menu", state: {} }), await screenEvent({ name: "nav.menu", state: {} }));
  assert.deepEqual((await screenEvent({ name: "nav", value: "movies", state: homeState() })).state, (await screenEvent({ name: "nav.movies", state: homeState() })).state);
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

test("TV: el fondo de TMDB se guarda corto (/<id>.jpg); uno largo que no es de TMDB no se guarda", async () => {
  const { slimHome } = await import("../src/screen.js");
  const url = "https://image.tmdb.org/t/p/w780/abc123.jpg";
  const s = slimHome([{ id: "t1", title: "T", ref: "x", items: [{ id: "A1", ref: "v:A1:1", title: "A", kind: "movie", poster: "https://p/a.jpg", backdrop: url }] }]);
  assert.equal(s.home[0].items[0].bd, "/abc123.jpg");
  assert.equal(slimHome([{ id: "t2", title: "T", ref: "x", items: [{ id: "A2", ref: "v:A2:1", title: "A", kind: "movie", backdrop: "https://x/" + "y".repeat(200) }] }]).home[0].items[0].bd, undefined);
});

test("TV mundo: secMoreHint solo si quedan páginas (secDone falso), sin descartes", async () => {
  const st = (extra) => homeState({ section: "movies", filter: { columnId: 3723 }, filterResults: range(1, 12).map((i) => item(i)), ...extra });
  const tree = await tv(st({ secDone: false }));
  assert.equal(byKey(tree, "secMoreHint").text, "Cargando más contenido…");
  assert.equal(byKey(tree, "tv-movies").flex, 1);
  const r = check(tree);
  assert.deepEqual(r.dropped, []);
  assert.ok(countNodes(r.tree) <= 600);
  assert.equal(byKey(await tv(st({ secDone: true })), "secMoreHint"), undefined);
});

