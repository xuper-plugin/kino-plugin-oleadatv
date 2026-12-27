import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { randomBytes as nodeRandomBytes } from "node:crypto";
import { trialRoute, epOf } from "./trial-route.js";
import { withConsts } from "./helpers/consts.js";

const enc = (o) => ({ status: 200, headers: {}, text: async () => JSON.stringify(o) });
const b64url = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const IAT = Math.floor(Date.now() / 1000);
const JWT = `h.${b64url({ iat: IAT, exp: IAT + 12 * 3600 })}.s`;

const asset = (id, extra) => ({ contentId: id, name: "Peli " + id, type: "1", releaseTime: "2022-01-04",
  posterList: [{ fileUrl: "http://p/" + id + ".jpg", fileType: "poster" }, { fileUrl: "http://p/s" + id + ".jpg", fileType: "stage" }], ...extra });
const ROWS = [
  { name: "2026 Películas", code: "c1", assetList: [asset("C1", { score: "8.2" }), asset("C2")] },
  { name: "Telenovelas", code: "c2", assetList: [asset("S1", { type: "0", name: "Novela T1" })] },
];
let rowsAns = ROWS;
let featAns = [];
let failTrial = false;
const _store = new Map();
globalThis.kino = withConsts({
  crypto: { randomBytes: (n) => nodeRandomBytes(n).toString("hex") },
  storage: { get: (k) => _store.get(k) ?? null, set: (k, v) => void _store.set(k, v), remove: (k) => void _store.delete(k) },
  fetch: async (url) => {
    const ep = epOf(url);
    if (failTrial) throw new Error("network");
    const tr = trialRoute(ep, 1);
    if (tr) return enc(tr);
    if (ep === "getNextColumns") return enc({ returnCode: "0", data: { recommendList: rowsAns } });
    if (ep === "v3/getRecommends") return enc({ returnCode: "0", data: { recommendList: featAns } });
    if (ep === "blSearchByName") return enc({ returnCode: "0", data: { searchItemList: [{ itemList: [asset("X1"), asset("X2")] }] } });
    return enc({ returnCode: "1", errorMessage: "no route " + ep });
  },
  error: (c, d) => Object.assign(new Error(c + ": " + d), { code: c }),
});

const { accountMeta, resetSession } = await import("../src/auth.js");
const { screen, screenEvent } = await import("../src/plugin.js");

const { setShuffleRng, orderRows } = await import("../src/screen.js");
const { resetArtCache, cachedArt } = await import("../src/artCache.js");
beforeEach(() => { _store.clear(); _store.set("welcomed", "{}"); _store.set("pin1", "1"); resetArtCache(); setShuffleRng(() => 0.9999999); resetSession(); rowsAns = ROWS; featAns = []; failTrial = false; });

test("accountMeta: exp del JWT y fin de la membresía activa", () => {
  const data = { jwtToken: JWT, remainingDays: 5, authInfoList: [{ status: "1", invalidTime: "2030-12-13 18:11:20" }, { status: "0", invalidTime: "2027-01-01 00:00:00" }] };
  const m = accountMeta(data, 5);
  assert.equal(m.tokenExp, (IAT + 12 * 3600) * 1000);
  assert.equal(m.remainingDays, 5);
  assert.equal(m.memberUntil, "2030-12-13 18:11:20");
  assert.equal(accountMeta({}, 5).tokenExp, 0);
});

test("open activa el trial anónimo, carga las filas reales del portal y main dibuja el Home", async () => {
  const ans = await screenEvent({ name: "open", state: {} });
  assert.equal(ans.state.account.remainingDays, 3);
  assert.equal(ans.state.homeError, null);
  assert.deepEqual(ans.state.home.map((r) => r.title), ["2026 Películas", "Telenovelas"]);
  const tree = JSON.stringify(await screen({ state: ans.state, route: { name: "main" } }));
  assert.match(tree, /"poster-/);
  assert.doesNotMatch(tree, /titleRail/);
  assert.doesNotMatch(tree, /toSettings/); // sin botón de ajustes en la cabecera
  // Configuración: sesión anónima y días de prueba (sin cuentas ni cerrar sesión)
  assert.deepEqual((await screenEvent({ name: "toSettings", state: ans.state })).route, { push: "settings" });
  const set = JSON.stringify(await screen({ state: ans.state, route: { name: "settings" } }));
  assert.match(set, /días restantes/);
  assert.match(set, /"text":"3"/);
  assert.match(set, /Sesión anónima/);
});

test("sin red: open deja la pantalla de reintento", async () => {
  failTrial = true;
  const open = await screenEvent({ name: "open", state: {} });
  assert.equal(open.state.account, null);
  assert.ok(open.state.loadError);
  assert.match(JSON.stringify(await screen({ state: open.state, route: { name: "main" } })), /retry/);
});

test("el estado con 12 filas x 15 ítems cabe en el tope de 64 KB", async () => {
  const big = (i) => ({ name: "Fila " + i, code: "c" + i, assetList: Array.from({ length: 15 }, (_, j) => asset("C" + i + "_" + j, {
    name: "Una película con un título bastante largo " + j, description: "x".repeat(900),
    posterList: [{ fileUrl: "http://img.example.com/" + "p".repeat(150) + j + ".jpg", fileType: "poster" },
      { fileUrl: "http://img.example.com/" + "s".repeat(150) + j + ".jpg", fileType: "stage" }] })) });
  rowsAns = Array.from({ length: 12 }, (_, i) => big(i));
  const open = await screenEvent({ name: "open", state: {} });
  const st = open.state;
  assert.ok(st.home.length >= 4); // las 3 secciones devuelven las mismas filas: dedupe por nombre
  assert.equal(st.home[0].items.length, 15);
  const full = { ...st, home: Array.from({ length: 12 }, (_, i) => ({ ...st.home[0], id: "R" + i })) };
  assert.ok(JSON.stringify(full).length < 64000, String(JSON.stringify(full).length));
});

test("featured: usa los destacados reales (poster 1920x1080 horizontal) y, si no hay, deriva del Home", async () => {
  featAns = [{ recommendCode: "magispro_Recommend01", contentList: [asset("F1", { posterList: [
    { fileUrl: "http://p/pf.jpg", fileType: "poster" }, { fileUrl: "http://p/bf.jpg", fileType: "banner" }, { fileUrl: "http://p/if.jpg", fileType: "icon" }], tags: "Horror,Sci-Fi" }),
    asset("C1", { tags: "Action" })] }];
  let open = await screenEvent({ name: "open", state: {} });
  assert.equal(open.state.featured.length, 2);
  assert.equal(open.state.featured[0].genre, "Terror"); // primer tag, en español
  assert.equal(open.state.featured[0].score, undefined); // getRecommends no trae nota y F1 no está en el home
  assert.equal(open.state.featured[1].score, 8.2); // la nota sale de la misma película en las filas del home
  assert.equal(open.state.featured[0].id, "F1");
  assert.equal(open.state.featured[0].backdrop, "https://p/pf.jpg");
  featAns = [];
  resetSession();
  _store.delete("homeSnap"); // el open usa el snapshot del home si lo hay
  open = await screenEvent({ name: "open", state: {} });
  assert.equal(open.state.featured[0].id, "C1"); // derivado de la primera fila
  assert.equal(open.state.featured[0].backdrop, "https://p/C1.jpg");
});

// Estado a mano para el Home D: 2 filas, 2 destacados.
const item = (i) => ({ id: "C" + i, ref: "v:C" + i + ":1", title: "Peli " + i, kind: "movie", poster: "http://p/" + i + ".jpg", year: "2022" });
const homeState = (extra) => ({
  ready: true, welcomed: true, account: { email: "a@b.co", remainingDays: 5, memberUntil: "2030-12-13 18:11:20" },
  home: [{ id: "A", title: "Acción", ref: "g:A", items: [item(1)] }, { id: "B", title: "Drama", ref: "g:B", items: [item(2)] }],
  featured: [{ id: "C1", ref: "v:C1:1", title: "Peli 1", kind: "movie", year: "2022", score: 7.46, backdrop: "http://p/s1.jpg", genre: "Acción" }],
  ...extra,
});
const has = (tree, t) => JSON.stringify(tree).includes(t);

// aplana las secciones ("sec-*": Column con gap 12) para leer sus hijos por clave
const fl = (tree) => JSON.parse(JSON.stringify(tree)).body.children.flatMap((n) => (String(n.key).startsWith("sec-") ? n.children : [n]));
const liveRow = { id: "en-vivo-ahora", title: "⚽ En vivo ahora", titleEn: "⚽ Live now", ref: "", items: [
  { id: "ch1", ref: "live:ch1", title: "Alfa vs Beta", kind: "live", teamA: "Alfa", teamB: "Beta", crestA: "https://c/a.png", crestB: "https://c/b.png", league: "Liga X" }] };
const serie = (n) => ({ ...item(n), kind: "series", backdrop: "http://p/h" + n + ".jpg" });

test("Home: cabecera compacta (logo + marca, buscar, ajustes), sin pastilla de días ni tarjeta de prueba", async () => {
  for (const caps of [[], ["immersive", "searchHere"]]) {
    const tree = await screen({ state: homeState(), route: { name: "main" }, caps, insets: { top: 37 } });
    if (caps.includes("immersive")) { // sin barra de Kino: cabecera propia con logo, marca y botones redondos
      assert.equal(tree.immersive, true); assert.equal(tree.appBar, undefined);
      const head = JSON.parse(JSON.stringify(tree)).body.children[0];
      assert.equal(head.key, "header"); assert.ok(head.padding.top >= 40); // insets.top 37 + 8 → 48
      assert.ok(has(head, "Oleada TV") && has(head, "brandLogo") && has(head, '"search"') && !has(head, '"settings"'));
    } else {
      assert.equal(tree.appBar.mergeWithKinoBar, true); assert.equal(tree.appBar.divider, false);
      assert.ok(tree.appBar.leading, "mergeWithKinoBar exige leading");
      assert.ok(has(tree.appBar.title, "Oleada TV") && has(tree.appBar.title, "brandLogo"));
      assert.deepEqual(tree.appBar.actions.map((a) => a.icon), ["search"]);
    }
    assert.equal(has(tree, '"badge"'), false);
    assert.equal(has(tree, "días"), false);
    assert.equal(has(tree, "TU PRUEBA GRATIS"), false);
    assert.equal(has(tree, "Prueba vencida"), false);
    assert.equal(has(tree, "Top 10"), false);
  }
  assert.ok(has(await screen({ state: homeState(), route: { name: "main" }, caps: ["searchHere"] }), '"q":""'));
  assert.ok(has(await screen({ state: homeState(), route: { name: "main" } }), "searchScreen"));
});

test("Home: orden = chips de mundos, en vivo, destacados, filas, géneros (+18 y Filtrar…) al final", async () => {
  (await import("../src/adultGate.js")).noteAdults({ adultsUnlocked: false }); // un Kino que informa su bloqueo +18: el chip +18 se ofrece
  const st = homeState({ home: [liveRow, { id: "A", title: "Acción", ref: "g:A", items: [item(1)] }, { id: "S", title: "Series", ref: "g:S", items: [serie(2)] }, { id: "B", title: "Drama", ref: "g:B", items: [item(3)] }] });
  const kids = fl(await screen({ state: st, route: { name: "main" } }));
  const order = kids.map((n) => n.key);
  const at = (k) => order.indexOf(k);
  assert.equal(order[0], "worlds");
  assert.ok(at("worlds") < at("live-grid") && at("live-grid") < at("featured") && at("featured") < at("row-A") && at("row-A") < at("genres"));
  assert.equal(order[order.length - 1], "genres"); // el inicio termina en "Explorar por género"
  assert.deepEqual(kids[0].children.map((c) => c.key), ["world-live", "world-3723", "world-3724", "world-3725", "world-71841"]);
  assert.deepEqual(kids[0].children.map((c) => c.onTap.arg), ["live", "3723", "3724", "3725", "71841"]);
  // PageView de en vivo (0.82), heroCard compacto
  const live = kids.find((n) => n.key === "live-grid"), feat = kids.find((n) => n.key === "featured");
  assert.equal(live.type, "PageView"); assert.equal(live.viewportFraction, 0.82);
  assert.equal(feat.viewportFraction, 0.82); assert.equal(feat.children[0].type, "Card"); assert.equal(feat.children[0].h, 200);
  assert.ok(has(feat.children[0], '"Ver"') && has(feat.children[0], "Peli 1"));
  // "Ver" pegado al borde derecho: posicionado (flex no vale en una Row de un PageView) y sin Row en la franja
  const hero = JSON.parse(JSON.stringify(feat.children[0])), stack = hero.children[0].children;
  assert.deepEqual(stack.find((n) => n.type === "ElevatedButton").positioned, { right: 12, bottom: 12 });
  assert.equal(JSON.stringify(hero).includes('"Row"') || JSON.stringify(hero).includes('"flex"'), false);
  assert.ok(has(hero, "2022 · Acción · ★ 7.5"));
  // 8 del PageView + 4 de margen = los 12 del mockup, en destacados y en vivo
  assert.deepEqual(hero.margin, { end: 4 }); assert.deepEqual(live.children[0].margin, { end: 4 });
  // cabeceras de sección: h3
  assert.ok(kids.filter((n) => n.key === "head-A" || n.key === "head-S").every((n) => n.children[0].style === "h3"));
  assert.equal(kids.find((n) => n.key === "live-head").children[0].style, "h3");
  // sin gris neutro: ninguna tarjeta usa surfaceVariant; las filas de pósters van sin backdrop y en size small
  assert.equal(has(kids, "surfaceVariant"), false);
  assert.equal(has(kids, "titleRail"), false);
  const posters = kids.find((n) => n.key === "row-A").children;
  assert.ok(posters.length && posters.every((c) => c.children[0].aspect === "2:3" && c.children[0].fit === "cover" && c.w === 120 && c.onTap.go.title));
  assert.ok(feat.autoPlayMs >= 8000);
  // la primera fila de series va en tarjetas 16:9; las demás, pósters 2:3 propios
  assert.ok(order.includes("wide-S") && !order.includes("row-S"));
  assert.ok(has(kids.find((n) => n.key === "wide-S"), '"aspect":"16:9"'));
  assert.ok(order.includes("row-A") && order.includes("row-B"));
  // géneros: sin la fila en vivo; +18 con el mismo flujo que antes (toAdult) y Filtrar…
  const g = kids.find((n) => n.key === "genres");
  assert.deepEqual(g.children.map((c) => c.key), ["genre-A", "genre-S", "genre-B", "genre-adult", "genre-filter"]);
  assert.deepEqual(g.children[1].onPressed, { event: "openGenre", arg: "S" });
  assert.ok(g.children.every((c) => c.type === "Button")); // botones: conservan su ancho en el wrap de Kino
  assert.equal(g.children[3].onPressed, "toAdult");
  assert.equal(g.children[4].onPressed, "toFilter");
  assert.equal(has(kids, "PINK"), false);
});

test("Home sin partidos: sin chip En vivo ni sección; sin destacados: no hay PageView", async () => {
  const kids = fl(await screen({ state: homeState({ featured: [] }), route: { name: "main" } }));
  assert.deepEqual(kids[0].children.map((c) => c.key), ["world-3723", "world-3724", "world-3725", "world-71841"]);
  assert.equal(kids.some((n) => n.key === "live-grid" || n.key === "featured"), false);
  assert.ok(kids.some((n) => n.key === "genres"));
});

test("openWorld: un mundo abre Filtrar con su sección; en vivo abre la categoría en vivo", async () => {
  const live = await screenEvent({ name: "openWorld", arg: "live", state: homeState({ home: [liveRow] }) });
  assert.deepEqual(live.route, { push: "category", params: { id: "en-vivo-ahora" } });
  assert.equal(await screenEvent({ name: "openWorld", arg: "999", state: homeState() }), null);
  const prev = globalThis.kino.fetch;
  globalThis.kino.fetch = async (url, opts) => {
    const ep = epOf(url);
    if (ep === "v3/getColumnContents") return enc({ returnCode: "0", data: { childColumnList: [3723, 3724].map((columnId) => ({ columnId })) } });
    if (ep === "v3/filterGenre") return enc({ returnCode: "0", data: { tags: ["Action"] } });
    if (ep === "v3/filterByContent") return enc({ returnCode: "0", data: { totalSize: 0, assetList: [] } });
    return prev(url, opts);
  };
  try {
    const r = await screenEvent({ name: "openWorld", arg: "3724", state: homeState() });
    assert.deepEqual(r.route, { push: "filtrar" });
    assert.equal(r.state.filter.columnId, 3724);
  } finally { globalThis.kino.fetch = prev; }
});

test("openGenre carga la categoría con browse real y la pinta paginada", async () => {
  const ans = await screenEvent({ name: "openGenre", arg: "B", state: homeState() });
  assert.equal(ans.route.push, "category");
  assert.equal(ans.route.params.id, "B");
  assert.equal(ans.state.catId, "B"); // guardó el browse en el estado (no reusa el preview del home)
  // render con ítems cargados a mano (browse no corre sin sesión en el test)
  const st = homeState({ catId: "B", catItems: [item(1), item(2)], catNext: "2" });
  const tree = JSON.parse(JSON.stringify(await screen({ state: st, route: { name: "category", params: { id: "B" } } })));
  assert.equal(tree.appBar.title, "Drama");
  const grid = tree.body.children.find((n) => n.type === "titleGrid");
  assert.equal(grid.items.length, 2);
  assert.deepEqual(grid.onEndReached, { event: "catMore" }); // pagina al llegar al final
  assert.equal(grid.done, false); // hay catNext
  // sin SingleChildScrollView ancestro (si no, el renderer pinta la grilla plana y nunca pide más) y con flex:1; 3 cols en teléfono, 6 en TV
  const ancestors = (n, target, path = []) => n === target ? path : Object.values(n || {}).flatMap((v) => (v && typeof v === "object" ? ancestors(v, target, [...path, n]) : []));
  for (const [device, cols] of [["phone", 3], ["tv", 6]]) {
    const t = JSON.parse(JSON.stringify(await screen({ state: st, route: { name: "category", params: { id: "B" } }, device })));
    const g = (function find(n) { if (!n || typeof n !== "object") return null; if (n.type === "titleGrid") return n; for (const v of Object.values(n)) { const r = find(v); if (r) return r; } return null; })(t);
    assert.equal(g.flex, 1); assert.equal(g.columns, cols); assert.deepEqual(g.onEndReached, { event: "catMore" });
    assert.ok(!ancestors(t, g).some((a) => a.type === "SingleChildScrollView"), device);
  }
  assert.equal(await screenEvent({ name: "catMore", state: homeState({ catId: "B", catItems: [item(1)], catNext: null }) }), null); // sin next no pagina
});

test("fila en vivo: tarjetas con liga, EN VIVO, escudos, vs sin marcador y go.play (no titleRail)", async () => {
  const st = homeState({ home: [liveRow, { id: "A", title: "Acción", ref: "g:A", items: [item(1)] }] });
  const kids = fl(await screen({ state: st, route: { name: "main" } }));
  const card = JSON.stringify(kids.find((n) => n.key === "live-grid").children[0]);
  assert.match(card, /"play":\{"ref":"live:ch1","kind":"live"/);
  for (const x of ["Alfa", "Beta", "c/a.png", "c/b.png", "Liga X", "EN VIVO", "vs"]) assert.ok(card.includes(x), x);
  assert.equal(kids.some((n) => n.key === "row-en-vivo-ahora"), false);
  assert.ok(JSON.stringify(kids.find((n) => n.key === "live-head")).includes("En vivo ahora"));
});

test("un partido que no ha empezado dice cuándo, no EN VIVO; al llegar la hora vuelve a EN VIVO", async () => {
  const draw = async (start) => {
    const row = { ...liveRow, items: liveRow.items.map((i) => ({ ...i, start })) };
    const st = homeState({ home: [row, { id: "A", title: "Acción", ref: "g:A", items: [item(1)] }] });
    const kids = fl(await screen({ state: st, route: { name: "main" } }));
    return [JSON.stringify(kids.find((n) => n.key === "live-head")), JSON.stringify(kids.find((n) => n.key === "live-grid").children[0])];
  };
  const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0);
  const [head, card] = await draw(d.toISOString());
  assert.ok(head.includes("Próximos partidos"));
  assert.ok(card.includes("Mañana 9:00 a. m.") && card.includes("Tomorrow 9:00 AM") && !card.includes("EN VIVO"));
  const [head2, card2] = await draw(new Date(Date.now() - 60000).toISOString());
  assert.ok(head2.includes("En vivo ahora") && card2.includes("EN VIVO"));
});

test("slimHome: sin top10/picks; serie conserva backdrop y el partido, liga y marcador", async () => {
  const { slimHome } = await import("../src/screen.js");
  const r = slimHome([{ id: "S", title: "Series", ref: "g:S", items: [{ ...serie(1), score: 8 }] }, { ...liveRow, items: [{ ...liveRow.items[0] }] }]);
  assert.equal(r.top10, undefined); assert.equal(r.picks, undefined);
  assert.equal(r.home[0].items[0].backdrop, "http://p/h1.jpg");
  assert.equal(r.home[1].items[0].league, "Liga X");
  assert.equal(r.home[1].items[0].score, undefined);
});

test("pwKofi y pwCafecito abren la URL", async () => {
  assert.deepEqual(await screenEvent({ name: "pwKofi", state: {} }), { go: { url: { href: "https://ko-fi.com/xuperplugins", title: "Oleada TV" } } });
  assert.equal((await screenEvent({ name: "pwCafecito", state: {} })).go.url.href, "https://cafecito.app/xuperpluginx");
});

// ── enriquecido TMDB de la pantalla ──
const tmdbFake = (log) => async (path, params) => {
  log.push([path, params]);
  const q = params.query;
  if (q === "Sin match") return { results: [] };
  const tv = path === "/search/tv";
  return { results: [{ id: 7, [tv ? "name" : "title"]: q, poster_path: "/p.jpg", backdrop_path: "/b.jpg", popularity: 5 }] };
};

test("lazy: open pinta portal y pide el tic; el tic enrich mete TMDB (w342/w780/w1280) y apaga el timer", async () => {
  const log = [];
  globalThis.kino.tmdb = tmdbFake(log);
  rowsAns = [{ name: "Fila", code: "c1", assetList: [asset("C1"), asset("S1", { type: "0", name: "Novela T1" }), asset("N1", { name: "Sin match" })] }];
  try {
    // open: imágenes del portal (rápido, sin TMDB) y pide el tic de fondo
    const open = (await screenEvent({ name: "open", state: {} })).state;
    assert.equal(open.home[0].items[0].poster, "https://p/C1.jpg");
    assert.equal(open.enrichPending, true);
    const tree = await screen({ state: open, route: { name: "main" }, caps: [], insets: {} });
    assert.deepEqual(tree.every, { ms: 1500, event: "enrich" });
    // tic enrich: TMDB con tamaños por superficie, y apaga enrichPending
    const st = (await screenEvent({ name: "enrich", state: open })).state;
    assert.equal(st.enrichPending, false);
    const items = Object.fromEntries(st.home[0].items.map((i) => [i.id, i]));
    assert.equal(items.C1.poster, "/p.jpg"); // el estado guarda el póster TMDB w342 corto; screen() lo rearma
    assert.ok(has(await screen({ state: { ...open, ...st }, route: { name: "category", params: { id: st.home[0].id } }, caps: [], insets: {} }), '"poster":"https://image.tmdb.org/t/p/w342/p.jpg"'));
    assert.equal(items.N1.poster, "https://p/N1.jpg");
    assert.equal(st.home[0].img, "https://image.tmdb.org/t/p/w780/b.jpg");
    assert.equal(st.featured[0].backdrop, "https://image.tmdb.org/t/p/w1280/b.jpg");
    assert.ok(log.some(([p, q]) => p === "/search/tv" && q.first_air_date_year === "2022"));
    assert.ok(log.some(([p, q]) => p === "/search/movie" && q.year === "2022"));
    // ya enriquecido: screen() no vuelve a pedir el tic
    assert.equal((await screen({ state: st, route: { name: "main" }, caps: [], insets: {} })).every, undefined);
  } finally { delete globalThis.kino.tmdb; }
});

test("open sin kino.tmdb: todo cae a la imagen del portal", async () => {
  const st = (await screenEvent({ name: "open", state: {} })).state;
  assert.equal(st.home[0].items[0].poster, "https://p/C1.jpg");
  assert.equal(st.home[0].img, "https://p/C1.jpg");
});

test("enrichArt: tope MAX=40 y respeta el deadline", async () => {
  const { enrichArt } = await import("../src/screen.js");
  const mk = () => [{ id: "R", items: Array.from({ length: 60 }, (_, i) => ({ id: "I" + i, title: "T" + i, kind: "movie", poster: "x" })) }];
  let n = 0;
  const tmdb = { art: async () => { n++; return { poster: "P", backdrop: "B", backdropLarge: "L" }; } };
  const rows = mk();
  await enrichArt(rows, [], tmdb, Date.now() + 9000);
  assert.equal(n, 40);
  assert.equal(rows[0].items[0].poster, "P");
  assert.equal(rows[0].items[59].poster, "x");
  n = 0;
  await enrichArt(mk(), [], tmdb, Date.now() + 100); // menos de 500 ms: nada
  assert.equal(n, 0);
  await enrichArt(mk(), [], { art: async () => { throw new Error("x"); } }); // no rompe
});

// ── Filtrar ──
test("Filtrar: toFilter carga secciones+facetas+resultados; setFilter/setSection re-consultan", async () => {
  const seen = [];
  const prev = globalThis.kino.fetch;
  globalThis.kino.fetch = async (url, opts) => {
    const ep = epOf(url);
    if (ep === "v3/getColumnContents") return enc({ returnCode: "0", data: { childColumnList: [3721, 3723, 3724, 3725, 71841].map((columnId) => ({ columnId })) } });
    if (ep === "v3/filterGenre") return enc({ returnCode: "0", data: { tags: ["Action"], originalCountry: ["US"], year: ["2026"], audio: [{ key: "spa", value: "Spanish" }] } });
    if (ep === "v3/filterByContent") { seen.push(ep); return enc({ returnCode: "0", data: { totalSize: 1, assetList: [{ contentId: 5, name: "F", programType: "movie", posterList: [{ fileUrl: "http://p/5.jpg", fileType: "icon" }] }] } }); }
    return prev(url, opts);
  };
  try {
    const open = (await screenEvent({ name: "open", state: {} })).state;
    const a = await screenEvent({ name: "toFilter", state: open });
    assert.deepEqual(a.route, { push: "filtrar" });
    assert.deepEqual(a.state.filterSections.map((s) => s.id), [3723, 3724, 3725, 71841]);
    const st = { ...open, ...a.state };
    const tree = JSON.stringify(await screen({ state: st, route: { name: "filtrar" } }));
    for (const x of ["titleGrid", "pickFacet", "setSection", "Género", "https://p/5.jpg"]) assert.ok(tree.includes(x), x);
    const b = await screenEvent({ name: "setFilter", arg: "spa", state: st, route: { name: "filterPick", params: { facet: "audio" } } });
    assert.deepEqual(b.route, { pop: true });
    assert.equal(b.state.filter.audio, "spa");
    assert.equal(b.state.filter.columnId, 3723);
    const st2 = { ...st, ...b.state };
    assert.ok(JSON.stringify(await screen({ state: st2, route: { name: "filtrar" } })).includes("Spanish"));
    assert.ok(JSON.stringify(await screen({ state: st2, route: { name: "filterPick", params: { facet: "audio" } } })).includes("setFilter"));
    const c = await screenEvent({ name: "setSection", arg: 3724, state: st2 });
    assert.equal(c.state.filter.columnId, 3724);
    assert.equal(c.state.filter.audio, "spa");
    const d = await screenEvent({ name: "clearFilter", state: { ...st2, ...c.state } });
    assert.deepEqual(d.state.filter, { columnId: 3724, tags: "", year: "", audio: "", originalCountry: "" });
    assert.equal(seen.length, 4); // 1 filterByContent por cambio
  } finally { globalThis.kino.fetch = prev; }
});

test("+18: lo gobierna el bloqueo nativo de Kino (adultsUnlocked del contexto, go.adultUnlock); sin ajuste ni código del plugin", async () => {
  const { resetAdults } = await import("../src/adultGate.js");
  const removed = [];
  const store = new Map([["oltv:adultOk", "1"]]); // el desbloqueo sin código de 0.6.29: ya no cuenta
  globalThis.kino.storage = { get: (k) => store.get(k) ?? null, set: (k, v) => void store.set(k, v), remove: (k) => { removed.push(k); store.delete(k); } };
  const m = JSON.parse((await import("node:fs")).readFileSync(new URL("../kino-plugin.json", import.meta.url), "utf8"));
  assert.ok(!m.settings.some((s) => s.key === "parental"), "sin ajuste propio de control parental");
  // un Kino que no informa su bloqueo: el +18 no se ofrece
  resetAdults();
  assert.equal(await screenEvent({ name: "toAdult", state: {} }), null);
  // Kino bloqueado: aviso; "Desbloquear" abre la sección y pide el código nativo (go.adultUnlock)
  const r = await screenEvent({ name: "toAdult", state: {}, adultsUnlocked: false });
  assert.ok(r.dialog && !r.route);
  assert.ok(removed.includes("oltv:adultOk") && !store.has("oltv:adultOk"), "la marca vieja se borra");
  assert.deepEqual(r.dialog.buttons.map((b) => b.event), ["adultGate", undefined]);
  assert.deepEqual(await screenEvent({ name: "adultGate", state: {}, adultsUnlocked: false }), { route: { push: "adultos" }, go: { adultUnlock: true } });
  const locked = JSON.stringify(await screen({ route: { name: "adultos" }, state: { account: {}, adultCats: [{ id: "1", name: "X" }] }, adultsUnlocked: false }));
  assert.match(locked, /"onPressed":\{"go":\{"adultUnlock":true\}\}/);
  assert.doesNotMatch(locked, /acat-1/, "nada del +18 a la vista");
  assert.equal(await screenEvent({ name: "adultSearch", value: "x", state: {}, adultsUnlocked: false }), null);
  assert.equal(await screenEvent({ name: "openAdultCat", arg: "1", state: {}, adultsUnlocked: false }), null);
  assert.equal(await screenEvent({ name: "adultLoad", state: {}, adultsUnlocked: false }), null);
  // Kino desbloqueado (aceptó su código y redibujó): la sección pide sus categorías sola y entrar va directo
  const open = await screen({ route: { name: "adultos" }, state: { account: {} }, adultsUnlocked: true });
  assert.deepEqual(open.every, { ms: 1000, event: "adultLoad" });
  const loaded = await screenEvent({ name: "adultLoad", state: {}, adultsUnlocked: true });
  assert.ok(Array.isArray(loaded.state.adultCats));
  assert.deepEqual(await screenEvent({ name: "toAdult", state: { adultCats: [] }, adultsUnlocked: true }), { route: { push: "adultos" } });
  resetAdults();
  globalThis.kino.storage = withConsts({ storage: { get: (k) => _store.get(k) ?? null, set: (k, v) => void _store.set(k, v), remove: (k) => void _store.delete(k) } }).storage;
});

test("adultSearch: parcha adultSearchItems; vacio no rompe", async () => {
  const { noteAdults, resetAdults } = await import("../src/adultGate.js");
  noteAdults({ adultsUnlocked: true }); // el +18 de Kino desbloqueado
  try {
  const r = await screenEvent({ name: "adultSearch", value: "hola", state: {} });
  assert.deepEqual(r.state.adultSearchItems.map((i) => i.id), ["X1", "X2"]);
  assert.equal(await screenEvent({ name: "adultSearch", value: "  ", state: {} }), null);
  assert.deepEqual((await screenEvent({ name: "adultClear", state: {} })).state.adultSearchItems, null);
  } finally { resetAdults(); }
});

test("openAdultCat: arg string empuja la ruta con ese id (no objeto)", async () => {
  const { noteAdults, resetAdults } = await import("../src/adultGate.js");
  noteAdults({ adultsUnlocked: true }); // el +18 de Kino desbloqueado
  try {
  const r = await screenEvent({ name: "openAdultCat", arg: "4030", state: { adultCats: [{ id: "4030", name: "X" }] } });
  assert.equal(r.route.push, "adultos-cat");
  assert.equal(r.route.params.id, "4030"); // arg objeto daría "[object Object]"
  assert.equal(await screenEvent({ name: "openAdultCat", arg: "", state: {} }), null);
  } finally { resetAdults(); }
});

test("open sin constantes (vault no disponible) muestra la página de activación con retry", async () => {
  const { _resetConsts } = await import("../src/consts.js");
  const prev = globalThis.kino;
  globalThis.kino = { ...prev, storage: { get: () => null, set() {}, remove() {} }, vault: { get: async () => { throw Object.assign(new Error("x"), { code: "not_member" }); } } };
  _resetConsts();
  try {
    const ans = await screenEvent({ name: "open", state: {} });
    assert.equal(ans.state.constsError, "not_member");
    assert.match(JSON.stringify(await screen({ state: ans.state, route: null })), /pwEnter/); // sin storage: bienvenida primero
    const tree = JSON.stringify(await screen({ state: { ...ans.state, welcomed: true }, route: null, caps: [], insets: {} }));
    assert.match(tree, /miembros del grupo de Kino/);
    assert.match(tree, /"onPressed":"retry"/);
  } finally {
    globalThis.kino = prev;
    _resetConsts();
  }
});

// ── TMDB por defecto con cache, emparejamiento y shuffle ──
test("enrichArt: cache persistente; sin match recordado; un fallo de TMDB no se recuerda", async () => {
  const { enrichArt } = await import("../src/screen.js");
  let n = 0;
  const mk = () => [{ id: "R", items: [{ id: "A", title: "A", kind: "movie", poster: "x" }, { id: "B", title: "B", kind: "movie", poster: "x" }, { id: "F", title: "F", kind: "movie", poster: "x" }] }];
  const tmdb = { artRaw: async ({ title }) => { n++; if (title === "A") return { poster: "https://image.tmdb.org/t/p/w342/a.jpg", backdrop: "https://image.tmdb.org/t/p/w780/a.jpg", backdropLarge: "https://image.tmdb.org/t/p/w1280/a.jpg" }; if (title === "B") return null; return undefined; } };
  const r1 = mk();
  await enrichArt(r1, [], tmdb, Date.now() + 9000);
  assert.equal(r1[0].items[0].poster, "https://image.tmdb.org/t/p/w342/a.jpg");
  assert.equal(r1[0].items[1].poster, "x");
  assert.equal(cachedArt("B"), null);
  assert.equal(cachedArt("F"), undefined);
  resetArtCache(); // relee de kino.storage
  n = 0;
  const r2 = mk();
  await enrichArt(r2, [], tmdb, Date.now() + 9000);
  assert.equal(r2[0].items[0].poster, "https://image.tmdb.org/t/p/w342/a.jpg"); // de la cache
  assert.equal(n, 1); // solo F se reintenta
});

test("makeTmdb.artRaw: IMDb, título+año, rechazo de dudoso, fallo distinto de sin match", async () => {
  const { makeTmdb } = await import("../src/tmdb.js");
  const calls = [];
  const res = (id, t) => ({ id, title: t, original_title: t, poster_path: `/p${id}.jpg`, backdrop_path: `/b${id}.jpg`, popularity: 1 });
  globalThis.kino.tmdb = async (path, params) => {
    calls.push(path);
    if (path.startsWith("/find/")) return { movie_results: [res(9, "X")], tv_results: [] };
    if (params.query === "Casa") return { results: [res(1, "Casa roja"), res(2, "Casa azul")] };
    if (params.query === "Boom") throw new Error("rate_limited");
    return { results: [res(5, params.query)] };
  };
  try {
    const t = makeTmdb();
    assert.match((await t.artRaw({ title: "Z", kind: "movie", imdb: "tt1234567" })).poster, /\/w342\/p9\.jpg$/);
    assert.equal(calls.at(-1), "/find/tt1234567");
    assert.match((await t.artRaw({ title: "Peli", year: "2020", kind: "movie" })).poster, /p5\.jpg$/);
    assert.equal(await t.artRaw({ title: "Casa", kind: "movie" }), null); // sin año: parcial ("Casa roja") no vale
    assert.equal(await t.artRaw({ title: "Boom", kind: "movie" }), undefined); // falló: no es "sin match"
    assert.equal(await t.art({ title: "Boom", kind: "movie" }), null);
  } finally { delete globalThis.kino.tmdb; }
});

test("shuffle: cambia entre cargas, se mantiene en re-render/tic, mismos items; destacados y en vivo no", () => {
  const items = (p) => Array.from({ length: 12 }, (_, n) => ({ id: p + n, kind: "movie" }));
  const rows = () => [{ id: "live", items: [{ id: "L1", kind: "live" }, { id: "L2", kind: "live" }] }, { id: "r", items: items("m") }];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  setShuffleRng(rnd);
  const a = orderRows(rows(), null), b = orderRows(rows(), null);
  const ids = (r) => r.items.map((i) => i.id);
  assert.notDeepEqual(ids(a[1]), ids(rows()[1]));
  assert.notDeepEqual(ids(a[1]), ids(b[1])); // otra carga, otro orden
  assert.deepEqual([...ids(a[1])].sort(), ids(rows()[1]).sort()); // mismo conjunto
  assert.deepEqual(ids(a[0]), ["L1", "L2"]); // en vivo intacto
  const again = orderRows(rows(), a); // tic: mismo orden, emparejado por id
  assert.deepEqual(ids(again[1]), ids(a[1]));
});

test("artCache: rutas de cualquier tamaño (w500/w1280) se cachean; entrada dañada = desconocida; art vacío no pisa el portal", async () => {
  const { rememberArt, cachedArt: ca, resetArtCache: reset } = await import("../src/artCache.js");
  reset();
  rememberArt("W1", { poster: "https://image.tmdb.org/t/p/w500/p.jpg", backdrop: "https://image.tmdb.org/t/p/w1280/b.jpg" });
  assert.equal(ca("W1").poster, "https://image.tmdb.org/t/p/w342/p.jpg");
  assert.equal(ca("W1").backdropLarge, "https://image.tmdb.org/t/p/w1280/b.jpg");
  rememberArt("W2", { poster: "", backdrop: "" });
  assert.equal(ca("W2"), undefined);
  const { withCachedArt } = await import("../src/catalog.js");
  rememberArt("W3", { poster: "", backdrop: "https://image.tmdb.org/t/p/w780/b.jpg" });
  const [i] = withCachedArt([{ id: "W3", kind: "movie", poster: "https://portal/p.jpg" }]);
  assert.equal(i.poster, "https://portal/p.jpg");
});

test("artCache: tope de 300 entradas en art3 y logo1 (caben en los 256 KB del storage)", async () => {
  const ac = await import("../src/artCache.js");
  ac.resetArtCache(); ac.resetLogoCache();
  for (let i = 0; i < 310; i++) { ac.rememberArt("A" + i, { poster: `https://image.tmdb.org/t/p/w342/p${i}.jpg`, backdrop: "" }); ac.rememberLogo("A" + i, `/l${i}.png`); }
  ac.saveArt(); ac.saveLogos();
  assert.equal(Object.keys(JSON.parse(_store.get("oltv:art3"))).length, 300);
  assert.equal(Object.keys(JSON.parse(_store.get("oltv:logo1"))).length, 300);
  assert.equal(ac.cachedArt("A0"), undefined, "sale la más vieja");
  assert.ok(ac.cachedArt("A309"));
});

test("En vivo: tarjeta sin tamaños fuera de la escala (h 120) y keys de póster únicas por fila", async () => {
  const st = homeState({ home: [liveRow, { id: "A", title: "A", ref: "g:A", items: [item(1)] }, { id: "B", title: "B", ref: "g:B", items: [item(1)] }] });
  const s = JSON.stringify(await screen({ state: st, route: { name: "main" }, caps: [] }));
  assert.ok(!s.includes('"h":136'));
  assert.ok(s.includes('"poster-A-C1"') && s.includes('"poster-B-C1"'));
});

test("Home con 30 filas x 10 títulos: el árbol cabe en 600 nodos y conserva los chips de género", async () => {
  (await import("../src/adultGate.js")).noteAdults({ adultsUnlocked: false }); // un Kino que informa su bloqueo +18: el chip +18 se ofrece
  const { countNodes: cn } = await import("../src/screen.js");
  const home = [liveRow, ...Array.from({ length: 30 }, (_, j) => ({ id: "R" + j, title: "Fila " + j, ref: "g:R" + j, items: Array.from({ length: 10 }, (_, k) => item(j * 10 + k)) }))];
  const tree = await screen({ state: homeState({ home }), route: { name: "main" }, caps: ["immersive"] });
  assert.ok(cn(tree) <= 600, "nodos " + cn(tree));
  const s = JSON.stringify(tree);
  assert.ok(s.includes('"sec-genres"') && s.includes('"genre-R29"') && s.includes('"genre-adult"') && s.includes('"live-grid"') && s.includes('"featured"'));
});

test("bienvenida: solo la primera vez; se ve desde el primer cuadro y el open carga el home detrás; Ingresar lo muestra", async () => {
  _store.delete("welcomed");
  // primer cuadro, antes de que el open conteste (clave + credencial, ~4 s en el TV): ya es la bienvenida
  let tree = await screen({ state: {}, device: "tv" });
  assert.ok(has(tree, "pwEnter") && has(tree, "pwQr") && !has(tree, "\"key\":\"loading\""));
  const open = await screenEvent({ name: "open", state: {} });
  assert.equal(open.state.welcomed, false);
  assert.equal(open.focus, "pwEnter"); // la TV abre con el foco en Ingresar, no en la X
  assert.equal(open.state.bgLoad, false);
  assert.ok(Array.isArray(open.state.home) && open.state.home.length); // el open ya cargó el home, sin tic
  let st = open.state;
  tree = await screen({ state: st, device: "tv" });
  assert.ok(has(tree, "pwEnter") && !has(tree, "pwKofi") && !has(tree, "pwLogo") && has(tree, "pwQr")); // TV: Ingresar y QR, sin logo ni botones de pago
  assert.ok(!tree.every || tree.every.event !== "bgLoad");
  st = { ...st, ...(await screenEvent({ name: "pwEnter", state: st })).state };
  assert.equal(isWelcomedT(), true);
  tree = await screen({ state: st });
  assert.ok(!has(tree, "pwEnter") && !has(tree, "loading")); // el home al instante
  // reabrir: ya no sale la bienvenida (ni en el primer cuadro) y el home carga directo
  assert.ok(!has(await screen({ state: {} }), "pwEnter"));
  const again = await screenEvent({ name: "open", state: {} });
  assert.equal(again.state.welcomed, true);
  assert.ok(Array.isArray(again.state.home));
});

test("bienvenida: Ingresar después del open muestra el home al instante; el error sale tras Ingresar", async () => {
  _store.delete("welcomed");
  let st = (await screenEvent({ name: "open", state: {} })).state;
  assert.ok(has(await screen({ state: st }), "pwEnter")); // aún en la bienvenida
  st = { ...st, ...(await screenEvent({ name: "pwEnter", state: st })).state };
  const tree = await screen({ state: st });
  assert.ok(!has(tree, "pwEnter") && !has(tree, "loading"));
  // error de consts: se oculta tras la bienvenida
  const bad = { ready: true, welcomed: false, constsError: "not_member", account: null };
  assert.ok(has(await screen({ state: bad }), "pwEnter"));
  assert.ok(has(await screen({ state: { ...bad, welcomed: true } }), "retry"));
});
const isWelcomedT = () => _store.has("welcomed");

test("género: aviso catMoreHint solo con catNext (teléfono y TV)", async () => {
  for (const device of ["phone", "tv"]) {
    const get = async (catNext) => JSON.parse(JSON.stringify(await screen({ device, state: homeState({ catId: "B", catItems: [item(1), item(2)], catNext }), route: { name: "category", params: { id: "B" } } })));
    const kids = (await get("2")).body.children;
    const btn = kids.find((n) => n.key === "catMoreHint");
    assert.equal(btn.text, "Cargando más contenido…", device);
    assert.ok(kids.indexOf(btn) > kids.findIndex((n) => n.type === "titleGrid"), "debajo del grid");
    assert.equal(kids.find((n) => n.type === "titleGrid").key, "cat-B");
    assert.ok(!(await get(null)).body.children.some((n) => n.key === "catMoreHint"), device + " sin catNext");
  }
});

test("catEnrich: TMDB rechaza (rate_limited) → sigue pendiente y espera 10 s antes de otra ronda; tras 6 rondas para", async () => {
  const items = Array.from({ length: 12 }, (_, n) => ({ id: "rl" + n, ref: "r" + n, title: "Sin respuesta " + n, kind: "movie", poster: "https://portal/p.jpg" }));
  const had = globalThis.kino.tmdb;
  globalThis.kino.tmdb = async () => { throw Object.assign(new Error("rate_limited"), { code: "rate_limited" }); };
  try {
    const a = await screenEvent({ name: "catEnrich", state: { catItems: items, catEnrichPending: true } });
    assert.equal(a.state.catEnrichPending, true);
    assert.equal(a.state.catEnrichRound, 1);
    assert.ok(a.state.catEnrichAt > 0);
    assert.equal(a.state.catItems.length, 12, "the page is kept");
    assert.equal(await screenEvent({ name: "catEnrich", state: { catItems: items, catEnrichPending: true, catEnrichRound: 1, catEnrichAt: Date.now() } }), null, "inside the 10 s window: no call");
    const last = await screenEvent({ name: "catEnrich", state: { catItems: items, catEnrichPending: true, catEnrichRound: 5, catEnrichAt: Date.now() - 11000 } });
    assert.equal(last.state.catEnrichPending, false, "6 rounds at most");
  } finally { globalThis.kino.tmdb = had; }
});

test("bienvenida: Ingresar ocupado (loading) mientras el home carga detrás; libre cuando está listo", async () => {
  _store.delete("welcomed");
  const enter = (tree) => { let hit; const walk = (n) => { if (!n || typeof n !== "object" || hit) return; if (n.key === "pwEnter") { hit = n; return; } Object.values(n).forEach(walk); }; walk(tree); return hit; };
  const first = await screen({ state: {}, device: "tv" });
  assert.equal(enter(first).loading, undefined, "primer cuadro: enfocable (un botón con loading no toma el foco)");
  assert.equal(enter(first).children[0].text, "Cargando…");
  const open = await screenEvent({ name: "open", state: {} });
  assert.equal(enter(await screen({ state: open.state, device: "tv" })).loading, undefined, "home listo: se puede pulsar");
  assert.equal(enter(await screen({ state: open.state, device: "tv" })).children[0].text, "Ingresar ahora");
});

test("bienvenida: Ingresar pulsado mientras open carga (pwEnter antes de que open termine): open no vuelve a mostrar la bienvenida", async () => {
  _store.delete("welcomed");
  const pending = screenEvent({ name: "open", state: {} });
  await screenEvent({ name: "pwEnter", state: {} });
  const open = await pending;
  assert.equal(open.state.welcomed, true);
  assert.equal(open.focus, undefined);
});

test("invitación a la pantalla de inicio: teléfono una vez arriba del todo; la TV nunca; Agregar fija el atajo, Ahora no solo guarda", async () => {
  _store.delete("pin1");
  for (const caps of [[], ["immersive"]]) {
    const tree = await screen({ state: homeState(), route: { name: "main" }, caps, device: "phone" });
    const kids = JSON.parse(JSON.stringify(tree)).body.children;
    assert.equal(kids[caps.length ? 1 : 0].key, "home-pin"); // bajo la cabecera, antes de todo lo demás
    assert.equal(JSON.stringify(tree).split('"home-pin"').length - 1, 1);
  }
  assert.ok(!has(await screen({ state: homeState(), device: "tv" }), "home-pin"));
  const yes = await screenEvent({ name: "pinYes", state: homeState() });
  assert.deepEqual(yes, { state: { pinDone: 1 }, go: { addShortcut: true } });
  assert.equal(_store.get("pin1"), "1");
  assert.ok(!has(await screen({ state: homeState(), device: "phone" }), "home-pin"));
  _store.delete("pin1");
  assert.ok(has(await screen({ state: homeState() }), "home-pin"));
  const no = await screenEvent({ name: "pinNo", state: homeState() });
  assert.deepEqual(no, { state: { pinDone: 1 } });
  assert.ok(!has(await screen({ state: homeState() }), "home-pin"));
});

test("invitación: no sale mientras el home tiene un tic de fondo pendiente (Kino descartaría el atajo de un toque en fila)", async () => {
  _store.delete("pin1");
  for (const busy of [{ livePending: true }, { homeRefreshPending: true }, { enrichPending: true }, { bgLoad: true }]) {
    assert.ok(!has(await screen({ state: { ...homeState(), ...busy }, route: { name: "main" }, device: "phone" }), "home-pin"), JSON.stringify(busy));
  }
  assert.ok(has(await screen({ state: homeState(), route: { name: "main" }, device: "phone" }), "home-pin"));
});
