// Inicio del teléfono según la hora (momentos.json): carga, momento por hora, orden, sin red y límites.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkScreenTree, countNodes } from "../sdk/screen.mjs";
import { momentArt } from "../scripts/render-ui-art.mjs";

const store = new Map();
let net = () => null, calls = [];
globalThis.kino = { log() {}, storage: { get: (k) => store.get(k) ?? null, set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) },
  fetch: async (url) => { calls.push(url); const b = net(url); if (!b) return { status: 404, text: async () => "" }; return { status: 200, text: async () => JSON.stringify(b) }; } };

const { screen, screenEvent } = await import("../src/screen.js");
const { momentAt, parseMoments, readMoment, refreshMoments, momentsStale, resetMoments, MOMENTS, MOMENTS_URL, MOMENTS_RAW_URL } = await import("../src/momentos.js");
(await import("../src/adultGate.js")).noteAdults({ adultsUnlocked: false });

let seq = 0;
const item = (extra = {}) => { const n = ++seq, id = n.toString(16).padStart(32, "0");
  return { id, ref: `v:${id}:1`, title: "Título bastante largo de ejemplo " + n, kind: "movie", year: "2026", ids: { tmdb: n },
    poster: `https://image.tmdb.org/t/p/w342/abcdefghijklmnopqrstuvwxyz${n}.jpg`, backdrop: `https://image.tmdb.org/t/p/w780/abcdefghijklmnopqrstuvwxyz${n}.jpg`, ...extra }; };
const moment = (rows = 3, per = 8) => ({
  hero: [0, 1, 2].map(() => item({ tag: { es: "Para todos", en: "For everyone" }, genre: { es: "Animación · familia", en: "Animation · family" } })),
  rows: Array.from({ length: rows }, (_, j) => ({ id: "r" + j, title: "Fila " + j, titleEn: "Row " + j, ...(j === 0 ? { wide: true } : {}), items: Array.from({ length: per }, () => item()) })) });
const file = (rows, per) => ({ v: 1, generatedAt: new Date().toISOString(), moments: Object.fromEntries(MOMENTS.map((k) => [k, moment(rows, per)])) });

const movie = (i) => ({ id: "C" + i, ref: "v:C" + i + ":1", title: "Peli " + i, kind: "movie", poster: "https://img.test/" + i + ".jpg" });
const liveRow = { id: "en-vivo-ahora", title: "En vivo", ref: "", items: [{ id: "ch1", ref: "live:ch1", title: "Alfa vs Beta", kind: "live", teamA: "Alfa", teamB: "Beta", crestA: "https://c/a.png", crestB: "https://c/b.png", league: "Liga X" }] };
const state = (extra) => ({ ready: true, welcomed: true, account: { email: "a@b.co" }, home: [liveRow, { id: "A", title: "Acción", ref: "g:A", items: [movie(1)] }], featured: [], ...extra });
const phone = (st, caps = ["immersive", "searchHere"], device = "phone") => screen({ state: st, route: { name: "main" }, caps, insets: { top: 37, bottom: 0 }, device });
const nodes = (t, out = []) => { if (t && typeof t === "object") { if (typeof t.type === "string") out.push(t); for (const v of Object.values(t)) nodes(v, out); } return out; };
const byKey = (t, k) => nodes(t).find((n) => n.key === k);
const page = (t) => [...byKey(t, "momentPage").children, ...byKey(t, "momentScroll").items.slice(1, -1)].map((n) => n.key);
const load = async (f = file()) => { net = (u) => (u === MOMENTS_RAW_URL ? f : null); assert.equal(await refreshMoments(), true); calls = []; return f; };
const at = (t, iso) => t.mock.timers.enable({ apis: ["Date"], now: new Date(iso).getTime() }); // sin zona: hora local

beforeEach(() => { store.clear(); store.set("pin1", "1"); resetMoments(); calls = []; net = () => null; });

test("momento por la hora local, en los bordes", () => {
  const h = (s) => momentAt(new Date("2026-12-26T" + s).getHours());
  assert.deepEqual(["04:59", "05:00", "11:59", "12:00", "17:59", "18:00", "22:59", "23:00"].map(h),
    ["trasnocho", "manana", "manana", "tarde", "tarde", "noche", "noche", "trasnocho"]);
});

test("forma del JSON: exige v, fecha reciente y los cuatro momentos; sin repetidos, sin póster fuera, hero fuera de las filas", () => {
  const f = file();
  assert.ok(parseMoments(f));
  assert.equal(parseMoments({ ...f, v: 2 }), null);
  assert.equal(parseMoments({ ...f, generatedAt: new Date(Date.now() - 13 * 3600e3).toISOString() }), null);
  assert.equal(parseMoments({ ...f, moments: { manana: f.moments.manana } }), null);
  const m = f.moments.noche, [h] = m.hero, row = m.rows[1];
  const bare = item({ poster: undefined }), twin = item({ ids: { tmdb: row.items[0].ids.tmdb } });
  row.items.push(h, bare, twin);
  const out = parseMoments(f).noche;
  assert.equal(out.hero.length, 3);
  assert.deepEqual(out.rows[1].items.map((i) => i.id), f.moments.noche.rows[1].items.slice(0, 8).map((i) => i.id));
});

test("carga: raw primero y luego el Release; copia en storage; fresca no vuelve a la red; >= 2 h sí", async (t) => {
  const f = file();
  net = (u) => (u === MOMENTS_URL ? f : null);
  assert.equal(await refreshMoments(), true);
  assert.deepEqual(calls, [MOMENTS_RAW_URL, MOMENTS_URL]);
  resetMoments(); calls = [];
  assert.equal(readMoment("tarde").hero[0].poster, f.moments.tarde.hero[0].poster);
  assert.equal(readMoment("tarde").hero[0].ref, f.moments.tarde.hero[0].ref);
  assert.equal(await refreshMoments(), false);
  assert.deepEqual(calls, []);
  assert.equal(momentsStale(Date.now() + 2 * 3600e3), true);
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 3 * 3600e3 });
  net = () => null;
  assert.equal(await refreshMoments(), false); // sin red nueva: queda la copia
  assert.ok(readMoment("tarde"));
});

test("orden del Inicio: cielo, marca con buscar y menú, saludo, píldoras, hero, agregar a inicio, en vivo, filas", async (t) => {
  at(t, "2026-12-26T19:00:00"); // sábado
  await load();
  store.delete("pin1");
  const tree = await phone(state());
  assert.deepEqual(page(tree), ["header", "greeting", "moments", "hero", "home-pin", "live-head", "live-grid", "momentMenu",
    "mhead-r0", "mrow-r0", "mhead-r1", "mrow-r1", "mhead-r2", "mrow-r2"]);
  assert.deepEqual(byKey(tree, "header").children.map((n) => n.key), ["brand", undefined, "momentMenuBtn"]);
  assert.deepEqual(byKey(tree, "greeting").children.map((n) => n.text), ["Buenas noches", "Sábado, para quedarse despierto"]);
  assert.deepEqual(byKey(tree, "moments").children.filter((n) => n.background === "primary").map((n) => n.key), ["moment-noche"]);
  const [size, big, ...small] = byKey(tree, "hero").children;
  assert.deepEqual([size.aspect, small.length], ["1:1", 2]);
  assert.deepEqual([big, ...small].map((n) => n.positioned), [ // 219 x 380 y dos de 151 x 185, a 10 dp, en partes de 380
    { left: "0%", top: "0%", width: "57.6316%", height: "100%" }, { left: "60.2632%", top: "0%", width: "39.7368%", height: "48.6842%" },
    { left: "60.2632%", top: "51.3158%", width: "39.7368%", height: "48.6842%" }]);
  assert.equal(big.onTap.go.title.ref.startsWith("v:"), true);
  assert.equal(nodes(big).some((n) => n.key === "hero-tag" && n.children[0].text === "Para todos"), true);
  assert.equal(byKey(tree, "mrow-r0").children[0].w, 240);
  assert.equal(byKey(tree, "mrow-r1").children[0].w, 120);
  assert.equal(byKey(tree, "momentScroll").type, "ListView");
  // toda tarjeta abre al tocarla: la pulsación va en una caja con radio, nunca en la imagen
  assert.deepEqual(nodes(tree).filter((n) => n.type === "Image" && n.onTap), []);
  for (const card of [big, ...small, ...byKey(tree, "mrow-r0").children, ...byKey(tree, "mrow-r1").children])
    assert.ok(card.radius && card.onTap?.go.title && ["Stack", "Column"].includes(card.type), card.key);
  // una imagen sin aspect ni h sale 16:9 dentro de cualquier hueco: el cielo, el fondo y los degradados llevan uno
  assert.deepEqual(nodes(byKey(tree, "momentStack")).filter((n) => n.type === "Image" && !n.aspect && !n.h).map((n) => n.key || n.url.slice(0, 40)), []);
  assert.deepEqual(byKey(tree, "momentMenu").items.map((i) => i.label), ["Películas", "Series", "Kids", "Anime", "En vivo", "Filtrar", "+18", "Ajustes"]);
});

test("tocar otro momento cambia saludo, hero y filas sin pedir red", async (t) => {
  at(t, "2026-12-26T19:00:00");
  await load();
  const before = await phone(state());
  const ans = await screenEvent({ name: "moment", arg: "manana", state: state() });
  assert.deepEqual(ans, { state: { moment: "manana" } });
  const tree = await phone(state(ans.state));
  assert.equal(byKey(tree, "greeting").children[0].text, "Para la mañana");
  assert.notEqual(byKey(tree, "hero").children[1].key, byKey(before, "hero").children[1].key);
  assert.deepEqual(calls, []);
  assert.equal(await screenEvent({ name: "moment", arg: "x", state: state() }), null);
});

test("Maratón de fin de semana: de lunes a jueves es 'Para seguir entre semana'", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-28T19:00:00").getTime() }); // lunes
  const f = file();
  f.moments.noche.rows[1].title = "Maratón de fin de semana";
  await load(f);
  assert.equal(byKey(await phone(state()), "mhead-r1").text, "Para seguir entre semana");
  t.mock.timers.setTime(new Date("2026-12-26T19:00:00").getTime());
  assert.equal(byKey(await phone(state()), "mhead-r1").text, "Maratón de fin de semana");
});

test("sin el archivo, el Inicio de hoy; y la TV no cambia aunque exista", async () => {
  const today = await phone(state());
  assert.ok(byKey(today, "worlds") && !byKey(today, "momentPage"));
  const tv = JSON.stringify(await phone(state(), undefined, "tv"));
  const tvEmpty = JSON.stringify(await phone(state({ home: [] }), undefined, "tv"));
  await load();
  assert.equal(JSON.stringify(await phone(state(), undefined, "tv")), tv);
  assert.equal(JSON.stringify(await phone(state({ home: [] }), undefined, "tv")), tvEmpty);
});

test("el tic momentsLoad baja el archivo sin bloquear el dibujo (solo teléfono)", async () => {
  const st = state({ momentsPending: true });
  assert.deepEqual((await phone(st)).every, { ms: 1500, event: "momentsLoad" });
  assert.equal((await phone(st, ["immersive"], "tv")).every?.event === "momentsLoad", false);
  assert.deepEqual(calls, []);
  const f = file();
  net = () => f;
  assert.deepEqual(await screenEvent({ name: "momentsLoad", state: st }), { state: { momentsPending: false } });
  assert.ok(readMoment("manana"));
});

test("límites con todo lleno: nada descartado por el SDK, <= 600 nodos, 10 niveles, estado chico", async (t) => {
  at(t, "2026-12-26T19:00:00");
  await load(file(5, 15));
  store.delete("pin1");
  const live = { ...liveRow, items: Array.from({ length: 15 }, (_, i) => ({ ...liveRow.items[0], id: "ch" + i })) };
  for (const caps of [["immersive", "searchHere"], []]) {
    const st = state({ home: [live], moment: "trasnocho" });
    const tree = await phone(st, caps);
    const r = checkScreenTree(tree, "es", undefined, { apiVersion: 35 });
    assert.deepEqual(r.dropped.filter((d) => !/avatar image/.test(d)), []); // la tarjeta de agregar (como hoy) usa un logo data:
    assert.equal(page(tree).filter((k) => k.startsWith("mrow-")).length, 5);
    const depth = (n) => (n && typeof n === "object" ? (n.type ? 1 : 0) + Math.max(0, ...Object.values(n).map(depth)) : 0);
    t.diagnostic(`nodos ${countNodes(r.tree)}, niveles ${depth(tree)}, estado ${Buffer.byteLength(JSON.stringify(st))} B, copia ${store.get("oltv:moments").length} B, árbol ${JSON.stringify(tree).length} B`);
    assert.ok(countNodes(r.tree) <= 600);
    assert.ok(depth(tree) <= 10);
  }
  assert.ok(store.get("oltv:moments").length <= 64 * 1024);
});

test("src/ui/momentosArt.js es la salida del script", () => {
  assert.equal(readFileSync(new URL("../src/ui/momentosArt.js", import.meta.url), "utf8").replace(/\r\n/g, "\n"), momentArt());
});
