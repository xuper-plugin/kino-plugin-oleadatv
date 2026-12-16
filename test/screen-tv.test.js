// Vista de la TV (device "tv"): menú de texto, inicio con foco (Top 10, géneros, filas) y secciones; el teléfono no cambia.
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

test("TV inicio: menú con las claves en orden, Inicio seleccionado, sin onBack", async () => {
  const tree = await tv(homeState());
  const nav = byKey(tree, "tvNav");
  assert.deepEqual(nav.children.map((n) => n.key), ["tvWordmark", "tvTabs", "nav-search"]);
  const tabs = nav.children[1];
  assert.deepEqual(tabs.tabs.map((t) => t.value), ["home", "movies", "series", "anime", "kids", "live", "explore", "menu"]);
  assert.equal(tabs.value, "home"); assert.equal(tabs.onChange, "nav");
  const sb = nav.children[2];
  assert.equal(sb.type, "IconButton"); assert.equal(sb.icon, "search"); assert.equal(sb.tooltip, "Buscar");
  assert.deepEqual(sb.onPressed, { go: { search: { q: "" } } });
  assert.equal(tree.onBack, undefined);
  assert.equal(tree.immersive, true);
});

test("TV inicio: cabecera con slots, filas con focusData, Top 10, géneros y partidos en vivo", async () => {
  const tree = await tv(homeState());
  const all = nodes(tree);
  for (const slot of ["backdrop", "title", "subtitle"]) assert.equal(all.filter((n) => n.focusSlot === slot).length, 1, slot);
  assert.equal(byKey(tree, "tvTitle").text, "Peli 0"); // arranca con el primer destacado
  const cards = all.filter((n) => n.type === "titleCard" && !n.key.endsWith("-more")); // «Ver todo» no lleva focusData
  assert.ok(cards.length > 10);
  for (const c of cards) assert.ok(c.focusData && c.focusData.ref === c.item.ref && c.focusData.title === c.item.title);
  assert.ok(cards.some((c) => c.focusData.backdrop)); // las series traen backdrop
  const top = byKey(tree, "top10");
  const cells = byKey(top, "top10Row-in").children; // las tarjetas van en un Row dentro del scroll (foco de Kino)
  assert.equal(cells.length, 10);
  assert.ok(cells.every((c) => c.focusData && nodes(c).some((n) => n.key.startsWith("topN-"))));
  assert.equal(new Set(cells.map((c) => c.key)).size, 10); // Top 10 variado: el primero de cada fila, sin repetir
  assert.ok(byKey(tree, "rail-R1"));
  const moods = byKey(tree, "moodsRow-in").children;
  assert.equal(moods.length, 6);
  assert.deepEqual(moods[2].onTap, { event: "openGenre", arg: "R2" });
  const live = (byKey(tree, "tvLive-row-in") || byKey(tree, "tvLive-row")).children;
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

test("TV sin focusDetails: titleRail, cabecera fija sin botones; sin immersive: el menú va sobre el cuerpo en una Column", async () => {
  const tree = await tv(homeState(), []);
  const all = nodes(tree);
  assert.ok(all.some((n) => n.type === "titleRail") && !all.some((n) => n.type === "titleCard"));
  assert.ok(!all.some((n) => n.focusSlot || n.focusData));
  assert.ok(!byKey(tree, "tvInfo") && !byKey(tree, "tvPlay") && !byKey(tree, "tvButtons"));
  assert.equal(tree.immersive, undefined);
  const noImm = await tv(homeState(), ["focusDetails"]);
  assert.equal(noImm.immersive, undefined);
  const col = JSON.parse(JSON.stringify(await tv(homeState({ section: "menu" }), [])));
  assert.equal(col.body.type, "Column"); assert.equal(col.body.children[0].key, "tvNav");
});

test("TV inmersivo: tvScrimTop va tras el fondo, antes del cuerpo y de tvNav, sin descartes y ≤600 nodos; el teléfono no cambia", async () => {
  const tree = await screen({ state: homeState(), route: { name: "main" }, caps: ON, insets: { ...ZERO, top: 20 }, device: "tv" });
  const kids = tree.body.children.map((n) => n.key);
  const i = kids.indexOf("tvScrimTop");
  assert.ok(i >= 1 && kids[kids.length - 1] === "tvNav" && i < kids.length - 2, kids.join()); // fondo < scrim < cuerpo < menú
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

test("TV: una película del inicio lleva su propio fondo en el focusData (slimHome guarda bd)", async () => {
  const { slimHome } = await import("../src/screen.js");
  const raw = [{ id: "R9", title: "Fila 9", ref: "g:R9", items: [{ ...item(900), backdrop: "https://img.test/bd900.jpg" }, ...range(901, 911).map((k) => item(k))] }];
  const s = slimHome(raw);
  assert.equal(s.home[0].items[0].bd, "https://img.test/bd900.jpg");
  const tree = await tv(homeState({ home: [...rows(), ...s.home] }));
  const card = nodes(tree).find((n) => n.type === "titleCard" && n.item.id === "C900");
  assert.equal(card.focusData.backdrop, "https://img.test/bd900.jpg");
  assert.equal(card.item.bd, undefined);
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

const LOGO = ["immersive", "focusDetails", "searchHere", "focusLogo"];
const withLg = () => { const s = homeState(); s.home = s.home.map((r) => (r.id === "R1" ? { ...r, items: r.items.map((i, n) => (n === 2 ? { ...i, lg: "/abc.png" } : i)) } : r)); return s; };

test("TV focusLogo: el focusData trae el logo expandido y existe tvLogoSlot; sin la capacidad no hay nada", async () => {
  const on = await tv(withLg(), LOGO);
  const card = nodes(on).find((n) => n.type === "titleCard" && n.item.id === "C14");
  assert.equal(card.focusData.logo, "https://image.tmdb.org/t/p/w500/abc.png");
  assert.equal(card.item.lg, undefined);
  const slot = byKey(on, "tvLogoSlot");
  assert.equal(slot.focusSlot, "logo"); assert.equal(slot.url, "https://image.tmdb.org/t/p/w500/abc.png");
  assert.deepEqual(check(on).dropped, []);
  assert.deepEqual(on.every, { ms: 1200, event: "logoEnrich" });
  const off = await tv(withLg());
  assert.equal(byKey(off, "tvLogoSlot"), undefined);
  assert.equal(nodes(off).filter((n) => n.focusData && n.focusData.logo).length, 0);
  assert.equal(off.every, undefined);
});

test("logoEnrich: pinta lg, respeta la ventana de 10 s y se detiene al terminar las rondas", async () => {
  const { logoRound } = await import("../src/screen.js");
  const { resetArtCache, resetLogoCache } = await import("../src/artCache.js");
  resetArtCache(); resetLogoCache();
  const calls = [];
  const tmdb = { artRaw: async ({ title }) => { calls.push(title); return { tmdbId: 7, poster: "p" }; }, logo: async () => "/zz.png" };
  const st = homeState({ featured: [], home: rows(2) });
  const r = (await logoRound(st, tmdb)).state;
  assert.equal(calls.length, 8); // a lo sumo 8 títulos por ronda
  assert.equal(r.logoEnrichPending, true); assert.equal(r.logoEnrichRound, 1);
  assert.equal(r.home.flatMap((x) => x.items).filter((i) => i.lg === "/zz.png").length, 8);
  assert.equal(await logoRound({ ...st, logoEnrichAt: Date.now() - 2000 }, tmdb), null); // dentro de la ventana
  assert.ok(await logoRound({ ...st, logoEnrichAt: Date.now() - 11000 }, tmdb));
  const last = (await logoRound({ ...st, logoEnrichRound: 5 }, tmdb)).state;
  assert.equal(last.logoEnrichPending, false);
  assert.ok(JSON.stringify(r).length < 60000);
  resetArtCache(); resetLogoCache();
});

test("tmdb.logo: es > en > sin idioma, prefiere .png; null sin logos; undefined si TMDB no contesta", async () => {
  const { makeTmdb } = await import("../src/tmdb.js");
  const prev = globalThis.kino;
  let body, path;
  globalThis.kino = { ...prev, tmdb: async (p) => { path = p; if (body === "fail") throw new Error("x"); return body; } };
  try {
    const t = makeTmdb();
    body = { logos: [{ file_path: "/n.png", iso_639_1: null }, { file_path: "/en.png", iso_639_1: "en" }, { file_path: "/es.svg", iso_639_1: "es" }, { file_path: "/es.png", iso_639_1: "es" }] };
    assert.equal(await t.logo({ tmdbId: 5, kind: "series" }), "/es.png"); assert.equal(path, "/tv/5/images");
    body = { logos: [{ file_path: "/n.png", iso_639_1: null }, { file_path: "/en.jpg", iso_639_1: "en" }] };
    assert.equal(await t.logo({ tmdbId: 5, kind: "movie" }), "/en.jpg"); assert.equal(path, "/movie/5/images");
    body = { logos: [{ file_path: "/n.png", iso_639_1: null }, { file_path: "/fr.png", iso_639_1: "fr" }] };
    assert.equal(await t.logo({ tmdbId: 5, kind: "movie" }), "/n.png");
    body = { logos: [{ file_path: "/fr.png", iso_639_1: "fr" }] };
    assert.equal(await t.logo({ tmdbId: 5, kind: "movie" }), null);
    body = "fail";
    assert.equal(await t.logo({ tmdbId: 5, kind: "movie" }), undefined);
  } finally { globalThis.kino = prev; }
});

test("Ver todo es la última tarjeta de cada fila con ref (abre el género), no un botón en la cabecera", async () => {
  const tree = await tv(homeState());
  const rows = nodes(tree).filter((n) => n.type === "Row" && /^rail-.*-row-in$/.test(n.key));
  assert.ok(nodes(tree).filter((n) => n.type === "SingleChildScrollView" && /^rail-.*-row$/.test(n.key)).every((sc) => sc.children.length === 1 && sc.children[0].type === "Row"));
  const withMore = rows.filter((r) => r.children[r.children.length - 1].key.endsWith("-more"));
  assert.ok(withMore.length > 0, "alguna fila con Ver todo");
  const more = withMore[0].children[withMore[0].children.length - 1];
  assert.equal(more.onTap.event, "openGenre");
  assert.ok(!nodes(tree).some((n) => n.type === "TextButton" && n.labelText === "Ver todo"));
  check(tree);
});

test("TV home sin destacados no revienta", async () => {
  const st = homeState({ featured: [], home: [{ id: "R9", title: "Fila 9", ref: "g:R9", items: [item(5), item(6, "series")] }] });
  const tree = await tv(st);
  assert.equal(byKey(tree, "tvTitle").text, "Peli 5"); // la cabecera usa el primer título VOD
  check(tree);
});
