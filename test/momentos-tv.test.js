// El Inicio de la TV según la hora: orden, foco (lo que manda), relleno de la portada, idiomas y límites de Kino.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { checkScreenTree, countNodes } from "../sdk/screen.mjs";

const store = new Map();
let net = () => null;
globalThis.kino = { log() {}, storage: { get: (k) => store.get(k) ?? null, set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) },
  fetch: async (url) => { const b = net(url); if (!b) return { status: 404, text: async () => "" }; return { status: 200, text: async () => JSON.stringify(b) }; } };

const { screen, screenEvent } = await import("../src/screen.js");
const { refreshMoments, resetMoments, MOMENTS } = await import("../src/momentos.js");
(await import("../src/adultGate.js")).noteAdults({ adultsUnlocked: false });

let seq = 0;
const item = (extra = {}) => { const n = ++seq, id = n.toString(16).padStart(32, "0");
  return { id, ref: `v:${id}:1`, title: "Título bastante largo de ejemplo " + n, kind: "movie", year: "2026", ids: { tmdb: n },
    poster: `https://image.tmdb.org/t/p/w342/p${n}.jpg`, backdrop: `https://image.tmdb.org/t/p/w1280/b${n}.jpg`, ...extra }; };
const moment = (rows, per, heroes) => ({
  hero: Array.from({ length: heroes }, () => item({ genre: { es: "Terror", en: "Horror" } })),
  rows: Array.from({ length: rows }, (_, j) => ({ id: "r" + j, title: "Fila " + j, titleEn: "Row " + j, ...(j === 0 ? { wide: true } : {}), items: Array.from({ length: per }, () => item()) })) });
const load = async ({ rows = 3, per = 8, heroes = 3 } = {}) => {
  const f = { v: 1, generatedAt: new Date().toISOString(), moments: Object.fromEntries(MOMENTS.map((k) => [k, moment(rows, per, heroes)])) };
  net = () => f;
  assert.equal(await refreshMoments(), true);
};

const match = (i) => ({ id: "ch" + i, ref: "live:ch" + i, title: "Alfa vs Beta", kind: "live", teamA: "Alfa", teamB: "Beta", crestA: "https://c/a.png", crestB: "https://c/b.png", league: "Liga X" });
const state = (extra, matches = 2) => ({ ready: true, welcomed: true, account: { email: "a@b.co" }, featured: [], ...extra,
  home: [{ id: "en-vivo-ahora", title: "En vivo", ref: "", items: Array.from({ length: matches }, (_, i) => match(i)) }, { id: "A", title: "Acción", ref: "g:A", items: [{ id: "C1", ref: "v:C1:1", title: "Peli", kind: "movie", poster: "https://img.test/1.jpg" }] }] });
const ON = ["immersive", "focusDetails", "focusLogo", "searchHere"];
const tv = (st, caps = ON) => screen({ state: st, route: { name: "main" }, caps, insets: {}, device: "tv" });
const nodes = (t, out = []) => { if (t && typeof t === "object") { if (typeof t.type === "string") out.push(t); for (const v of Object.values(t)) nodes(v, out); } return out; };
const byKey = (t, k) => nodes(t).find((n) => n.key === k);
const focused = (t) => nodes(t).filter((n) => n.autofocus).map((n) => n.key);
const page = (t) => byKey(t, "tvHome").children;
const depth = (n) => (n && typeof n === "object" ? (n.type ? 1 : 0) + Math.max(0, ...Object.values(n).map(depth)) : 0);
const at = (t, iso) => t.mock.timers.enable({ apis: ["Date"], now: new Date(iso).getTime() });

beforeEach(() => { store.clear(); store.set("pin1", "1"); resetMoments(); });

test("orden: el cielo fijo detrás y la página con barra, saludo, píldoras, portada, en vivo y las filas", async (t) => {
  at(t, "2026-12-26T19:00:00");
  await load();
  const tree = await tv(state());
  assert.deepEqual(tree.body.children.map((n) => n.key), ["mtvBg", "mtvSky", "mtvStars", "mtvOrb", "tvHome"]);
  assert.deepEqual(page(tree).map((n) => n.key), ["mtvTop", "mtvLiveT", "mtvLive-row", "mtvT-r0", "mtv-r0-row", "mtvT-r1", "mtv-r1-row", "mtvT-r2", "mtv-r2-row", "mtvEnd"]);
  assert.deepEqual(byKey(tree, "mtvTop").children.map((n) => n.key), ["mtvBox", "tvMark", "tvNav", "mtvHello", "mtvDay", "moments", "mtvHero"]);
  assert.deepEqual(byKey(tree, "tvNav").children.map((n) => nodes(n).find((x) => x.type === "Text").text), ["Buscar", "Inicio", "En vivo", "Películas", "Series", "Anime", "Menú"]);
  assert.deepEqual([byKey(tree, "mtvHello").text, byKey(tree, "mtvDay").text], ["Buenas noches", "Sábado, para quedarse despierto"]);
  assert.equal(byKey(tree, "mtvHero").children.length, 4);
  assert.equal(tree.immersive, true);
});

test("los cuatro momentos, y el de la hora al abrir", async (t) => {
  await load();
  for (const [hour, k, hello] of [["08", "manana", "Buenos días"], ["14", "tarde", "Buenas tardes"], ["19", "noche", "Buenas noches"], ["02", "trasnocho", "Para el trasnocho"]]) {
    t.mock.timers.reset();
    at(t, `2026-12-26T${hour}:00:00`);
    const tree = await tv(state());
    assert.equal(byKey(tree, "mtvHello").text, hello);
    assert.deepEqual(byKey(tree, "moments").children.filter((n) => n.children.some((x) => x.background === "primary")).map((n) => n.key), ["moment-" + k]);
    assert.equal(!!byKey(tree, "mtvStars"), k === "noche" || k === "trasnocho");
    const chosen = await tv(state({ moment: "manana" }));
    assert.equal(byKey(chosen, "mtvHello").text, "Buenos días");
  }
});

test("foco: un solo autofocus, en la portada grande; al pulsar una píldora se queda en ella", async (t) => {
  at(t, "2026-12-26T19:00:00");
  await load();
  const tree = await tv(state());
  assert.deepEqual(focused(tree), [byKey(tree, "mtvHero").children[0].key]);
  const press = byKey(tree, "moment-manana").onTap;
  assert.deepEqual(press, { event: "moment", arg: "manana", ui: [{ focus: "moment-manana" }] });
  const ans = await screenEvent({ name: press.event, arg: press.arg, state: state() });
  assert.deepEqual(focused(await tv(state(ans.state))), ["moment-manana"]);
  // Kino rehace (y le quita el foco) un Stack que gana o pierde su último hijo `positioned`
  assert.ok(byKey(await tv(state(ans.state)), "moments").children.every((n) => n.children.some((x) => x.positioned)));
});

test("foco: cada parada es una caja con onTap, radio y clave propia; las de una fila, hijas de un Row; lo que abre algo deja el foco en ella", async (t) => {
  at(t, "2026-12-26T19:00:00");
  await load();
  const tree = await tv(state());
  const stops = nodes(tree).filter((n) => n.onTap);
  assert.ok(stops.length > 30);
  for (const n of stops) {
    assert.ok(["Stack", "Row", "Column"].includes(n.type) && n.radius && n.key, n.key);
    assert.deepEqual(n.onTap.ui, [{ focus: n.key }], n.key);
    assert.ok(n.onTap.go || n.onTap.event, n.key);
  }
  const rows = nodes(tree).filter((n) => n.type === "Row");
  for (const n of stops) assert.ok(rows.some((r) => r.children?.includes(n)), "hija de un Row: " + n.key);
  const keys = nodes(tree).map((n) => n.key).filter(Boolean);
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(nodes(tree).filter((n) => n.type === "Image" && (n.onTap || !(n.aspect || n.h))), []);
  // el aviso solo donde el nombre no se ve
  const [wide, posters] = ["mtv-r0-strip", "mtv-r1-strip"].map((k) => byKey(tree, k).children);
  assert.ok(wide.every((c) => !c.tooltip && c.focusData));
  assert.match(posters[0].tooltip, /· Película · 2026$|…$/);
  // un archivo nuevo con los mismos títulos no cambia las claves
  seq = 0; store.clear(); resetMoments(); await load();
  const a = nodes(await tv(state())).map((n) => n.key);
  seq = 0; store.clear(); resetMoments(); await load();
  assert.deepEqual(nodes(await tv(state())).map((n) => n.key), a);
});

test("portada: con menos de cuatro se completa con los primeros de la primera fila, que allí ya no salen", async (t) => {
  at(t, "2026-12-26T19:00:00");
  for (const [heroes, fromRow] of [[1, 3], [3, 1], [4, 0]]) {
    store.clear(); resetMoments();
    await load({ heroes });
    const tree = await tv(state());
    const hero = byKey(tree, "mtvHero").children.map((n) => n.onTap.go.title.id);
    const row = byKey(tree, "mtv-r0-strip").children.map((n) => n.onTap.go.title.id);
    assert.equal(hero.length, 4);
    assert.equal(row.length, 8 - fromRow);
    assert.deepEqual(row.filter((id) => hero.includes(id)), []);
  }
});

test("menú: Kids y Explorar quedan en él cuando el Inicio es el de la hora", async () => {
  await load();
  const tree = await tv(state({ section: "menu" }));
  assert.deepEqual(["menu-kids", "menu-explore"].map((k) => byKey(tree, k).onTap), ["nav.kids", "nav.explore"]);
});

test("límites con todo lleno, en los dos idiomas: nada descartado, <= 560 nodos y 10 niveles", async (t) => {
  at(t, "2026-12-26T19:00:00");
  await load({ rows: 5, per: 15, heroes: 4 });
  for (const lang of ["es", "en"]) for (const caps of [ON, ["immersive", "focusDetails", "focusLogo"], []]) {
    const tree = await tv(state({ moment: "trasnocho" }, 15), caps);
    const r = checkScreenTree(tree, lang, undefined, { apiVersion: 35 });
    assert.deepEqual(r.dropped, []);
    assert.ok(countNodes(r.tree) <= 560 && depth(tree) <= 10, `${countNodes(r.tree)} nodos, ${depth(tree)} niveles`);
    assert.equal(page(tree).filter((n) => /^mtv-r\d-row$/.test(n.key)).length, 5);
    for (const n of nodes(tree).filter((x) => x.type === "Text")) assert.ok(typeof n.textEn === "string" && typeof n.text === "string", n.key);
    t.diagnostic(`TV ${lang}: ${countNodes(r.tree)} nodos, ${depth(tree)} niveles`);
  }
});
