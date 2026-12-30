// El Inicio es siempre "Los momentos" (teléfono y TV, es y en): nunca el Inicio liso de antes.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { checkScreenTree, countNodes } from "../sdk/screen.mjs";

const store = new Map();
let net = () => null, calls = [], full = false;
globalThis.kino = { log() {}, storage: { get: (k) => store.get(k) ?? null, set: (k, v) => { if (full) throw new Error("too_large"); store.set(k, v); }, remove: (k) => void store.delete(k) },
  fetch: async (url) => { calls.push(url); const b = net(url); if (b === "down") throw new Error("network"); if (!b) return { status: 404, text: async () => "" }; return { status: 200, text: async () => JSON.stringify(b) }; } };

const { screen, screenEvent } = await import("../src/screen.js");
const { parseMoments, readMoment, refreshMoments, momentsStale, resetMoments, MOMENTS, MOMENTS_URL, MOMENTS_RAW_URL } = await import("../src/momentos.js");
(await import("../src/adultGate.js")).noteAdults({ adultsUnlocked: false });

const hex = (n) => n.toString(16).padStart(32, "0");
let seq = 5000;
const fileItem = () => { const n = ++seq, id = hex(n); return { id, ref: `v:${id}:1`, title: "Del archivo " + n, kind: "movie", poster: `https://i.test/f${n}.jpg`, backdrop: `https://i.test/fb${n}.jpg` }; };
const fileMoment = () => ({ hero: [fileItem(), fileItem(), fileItem(), fileItem()], rows: [{ id: "f0", title: "Fila del archivo", titleEn: "File row", items: [fileItem(), fileItem()] }] });
const file = (ageMs = 0, keys = MOMENTS) => ({ v: 1, generatedAt: new Date(Date.now() - ageMs).toISOString(), moments: Object.fromEntries(keys.map((k) => [k, fileMoment()])) });
const YEAR = 365 * 24 * 3600e3;

const movie = (n, extra) => ({ id: hex(n), ref: `v:${hex(n)}:1`, title: "Peli " + n, kind: "movie", year: "2024", poster: `https://i.test/${n}.jpg`, ...extra });
const row = (j, per = 15) => ({ id: "R" + j, title: "Fila " + j, titleEn: "Row " + j, ref: "g:R" + j, items: Array.from({ length: per }, (_, k) => movie(j * 100 + k + 1, j === 1 ? { kind: "series", ref: `v:${hex(j * 100 + k + 1)}:0`, bd: `/b${k}.jpg` } : {})) });
const match = (i) => ({ id: "ch" + i, ref: "live:ch" + i, title: "Alfa vs Beta", kind: "live", teamA: "Alfa", teamB: "Beta", crestA: "https://c/a.png", crestB: "https://c/b.png", league: "Liga X" });
const liveRow = (n = 2) => ({ id: "en-vivo-ahora", title: "En vivo", ref: "", items: Array.from({ length: n }, (_, i) => match(i)) });
const featured = () => Array.from({ length: 5 }, (_, i) => ({ id: hex(9000 + i), ref: `v:${hex(9000 + i)}:1`, title: "Destacada " + i, kind: "movie", backdrop: `https://i.test/d${i}.jpg`, genre: "Acción" }));
const state = (extra) => ({ ready: true, welcomed: true, account: { email: "a@b.co" }, home: [liveRow(), row(0), row(1), row(2)], featured: featured(), homeError: null, ...extra });

const DEVICES = [["phone", "momentStack"], ["tv", "mtvTop"]];
const ON = ["immersive", "focusDetails", "searchHere"];
const draw = (st, device = "phone", caps = ON) => screen({ state: st, route: { name: "main" }, caps, insets: {}, device });
const nodes = (t, out = []) => { if (t && typeof t === "object") { if (typeof t.type === "string") out.push(t); for (const v of Object.values(t)) nodes(v, out); } return out; };
const byKey = (t, k) => nodes(t).find((n) => n.key === k);
const texts = (t, lang) => nodes(t).map((n) => (lang === "en" ? n.textEn ?? n.labelTextEn : n.text ?? n.labelText)).filter(Boolean);
const goes = (t) => nodes(t).filter((n) => n.onTap?.go?.title).map((n) => n.onTap.go.title.id);

beforeEach(() => { store.clear(); store.set("pin1", "1"); store.set("welcomed", "1"); resetMoments(); calls = []; net = () => null; full = false; });

async function walk(name, st, { notice, setup } = {}) {
  for (const [device, root] of DEVICES) {
    store.clear(); store.set("pin1", "1"); store.set("welcomed", "1"); resetMoments(); net = () => null;
    if (setup) await setup();
    const tree = await draw(st(), device);
    assert.ok(byKey(tree, root), `${name} (${device}): no está el diseño`);
    for (const gone of ["worlds", "featured", "tvRows", "tvHead", "loading"]) assert.equal(byKey(tree, gone), undefined, `${name} (${device}): ${gone}`);
    for (const lang of ["es", "en"]) {
      assert.deepEqual(checkScreenTree(tree, lang, undefined, { apiVersion: 35 }).dropped, [], `${name} (${device}, ${lang})`);
      if (notice) assert.ok(texts(tree, lang).includes(notice[lang]), `${name} (${device}, ${lang}): ${texts(tree, lang).join(" | ")}`);
      if (notice) assert.ok(texts(tree, lang).includes(lang === "en" ? "Retry" : "Reintentar"), name);
    }
    if (!notice) assert.ok(!texts(tree, "es").includes("Reintentar"), name);
    else assert.ok(nodes(tree).some((n) => (n.onPressed ?? n.onTap?.event) === "retry"), name);
  }
}

test("primera vez, antes de cualquier respuesta: la página de carga del diseño", async () => {
  await walk("sin respuesta", () => ({ welcomed: true }));
  await walk("Ingresar con la carga detrás", () => ({ welcomed: true, bgLoad: true }));
  await walk("lista sin cuenta", () => ({ ready: true, welcomed: true, account: null }));
  const tree = await draw({ welcomed: true });
  assert.ok(nodes(tree).filter((n) => n.background === "surfaceVariant").length >= 6, "bloques grises");
  assert.deepEqual(goes(tree), []);
});

test("el archivo responde 404: el diseño armado con las filas", async () => {
  await walk("404", state, { setup: async () => assert.equal(await refreshMoments(), false) });
});

test("sin red al abrir, y el catálogo que no llegó: el diseño con una frase y Reintentar", async () => {
  await walk("sin red", () => state({ account: null, home: null, loadError: "Sin conexión." }), { notice: { es: "Sin conexión.", en: "We couldn't load your Home. Check your internet connection." } });
  await walk("homeError", () => state({ home: null, featured: null, homeError: "No llegó." }), { notice: { es: "No llegó.", en: "We couldn't load your Home. Check your internet connection." } });
  await walk("sin filas", () => state({ home: [], featured: [] }), { notice: { es: "No hay títulos por ahora", en: "No titles for now" } });
});

test("un archivo rechazado no se guarda: el diseño armado con las filas", async () => {
  await walk("rechazado", state, { setup: async () => { net = () => ({ v: 2 }); assert.equal(await refreshMoments(), false); assert.equal(store.has("oltv:moments"), false); } });
});

test("una copia de hace un año se dibuja; la vieja publicada se acepta si no hay nada mejor", async () => {
  await walk("un año", state, { setup: async () => { net = () => file(YEAR); assert.equal(await refreshMoments(), true); } });
  assert.ok(texts(await draw(state()), "es").includes("Fila del archivo"));
});

test("si la vista falla: el diseño con una frase y Reintentar", async () => {
  await walk("la vista falla", () => state({ home: [{ id: "A", title: "A", items: null }], featured: [] }), { notice: { es: "No pudimos mostrar tu Inicio.", en: "We couldn't show your Home." } });
});

test("regla 3: las cuatro portadas salen de las filas, cada título y Ver más abren lo suyo", async () => {
  for (const [device] of DEVICES) {
    const tree = await draw(state(), device);
    for (const lang of ["es", "en"]) for (const n of [0, 1, 2]) assert.ok(texts(tree, lang).includes((lang === "en" ? "Row " : "Fila ") + n), `${device} ${lang} fila ${n}`);
    const ids = new Set(goes(tree));
    for (const f of featured()) assert.ok(ids.has(f.id), `${device}: ${f.title}`);
    for (const r of [row(0), row(1), row(2)]) for (const i of r.items.slice(0, 10)) assert.ok(ids.has(i.id), `${device}: ${i.title}`);
    const more = nodes(tree).filter((n) => (n.onPressed ?? n.onTap)?.event === "openGenre").map((n) => (n.onPressed ?? n.onTap).arg);
    assert.deepEqual(more, ["R0", "R1", "R2"], device);
  }
  const [, big] = byKey(await draw(state()), "hero").children;
  assert.deepEqual(big.onTap.go.title, { ref: featured()[0].ref, kind: "movie", id: featured()[0].id, title: "Destacada 0" });
  for (const moment of MOMENTS) assert.ok(goes(await draw(state({ moment }))).length, moment);
});

test("un archivo sin uno de los momentos se acepta: el que falta sale de las filas", async () => {
  net = () => file(0, ["manana"]);
  assert.equal(await refreshMoments(), true);
  assert.ok(readMoment("manana") && !readMoment("noche"));
  assert.ok(texts(await draw(state({ moment: "manana" })), "es").includes("Fila del archivo"));
  assert.ok(texts(await draw(state({ moment: "noche" })), "es").includes("Fila 0"));
  assert.equal(parseMoments({ v: 1, generatedAt: new Date().toISOString(), moments: {} }), null);
});

test("la copia solo se cambia por una mejor, y una vieja no tapa a una más nueva", async (t) => {
  const kept = file(3600e3);
  net = () => kept;
  assert.equal(await refreshMoments(), true);
  const title = readMoment("tarde").hero[0].title;
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + YEAR });
  for (const answer of [null, { v: 2 }, file(2 * YEAR), "down"]) {
    net = () => answer;
    assert.equal(await refreshMoments(), false);
    assert.equal(readMoment("tarde").hero[0].title, title);
    assert.equal(momentsStale(), true);
  }
});

test("la publicada vieja: antes se prueba el Release, y gana la más nueva", async () => {
  const old = file(2 * YEAR), newer = file(YEAR);
  net = (u) => (u === MOMENTS_RAW_URL ? old : newer);
  assert.equal(await refreshMoments(), true);
  assert.deepEqual(calls, [MOMENTS_RAW_URL, MOMENTS_URL]);
  assert.equal(readMoment("noche").hero[0].title, newer.moments.noche.hero[0].title);
});

test("una copia que no cupo o no se puede leer no impide volver a pedirlo", async () => {
  net = () => file();
  assert.equal(await refreshMoments(), true);
  store.set("oltv:moments", JSON.stringify({ at: Date.now(), moments: { noche: { hero: [null], rows: [{ items: [] }] } } }));
  assert.equal(readMoment("noche"), null);
  assert.equal(momentsStale(), true);
  store.set("oltv:moments", "{roto");
  assert.equal(momentsStale(), true);
  resetMoments(); store.clear(); full = true;
  assert.equal(await refreshMoments(), true);
  assert.ok(readMoment("noche"), "queda en memoria");
});

test("Reintentar solo: el aviso se vuelve a pedir a los minutos, y el archivo que falta también", async () => {
  const broken = state({ home: null, featured: null, homeError: "No llegó." });
  for (const [device] of DEVICES) {
    assert.deepEqual((await draw(broken, device)).every, { ms: 180000, event: "homeAgain" });
    assert.deepEqual((await draw(state({ account: null, loadError: "x" }), device)).every, { ms: 180000, event: "homeAgain" });
    assert.deepEqual((await draw(state(), device)).every, { ms: 180000, event: "momentsLoad" });
  }
  assert.equal((await draw(state({ section: "movies" }), "tv")).every, undefined);
  net = () => file();
  const answer = await screenEvent({ name: "momentsLoad", state: state() });
  assert.equal(answer.state.momentsPending, false);
  assert.ok(answer.state.momentsAt, "un cambio de estado para que Kino redibuje");
  assert.equal((await draw(state())).every, undefined);
});

test("los menús conservan los mundos, +18 y ajustes; la TV, Kids y Explorar", async () => {
  const tv = await draw(state({ section: "menu" }), "tv");
  assert.deepEqual(["menu-kids", "menu-explore", "menu-settings", "menu-adult"].map((k) => !!byKey(tv, k)), [true, true, true, true]);
  assert.equal(byKey(await draw(state()), "momentMenu").items.length, 8);
});

test("lo más lleno: 12 filas de 15, 15 partidos y la invitación caben en 590 nodos sin perder filas", async (t) => {
  store.delete("pin1");
  const home = [liveRow(15), ...Array.from({ length: 12 }, (_, j) => row(j))];
  for (const [device] of DEVICES) for (const caps of [ON, []]) {
    const tree = await draw(state({ home }), device, caps);
    const checked = checkScreenTree(tree, "es", undefined, { apiVersion: 35 });
    const n = countNodes(checked.tree);
    t.diagnostic(`${device} ${caps.length}: ${n} nodos`);
    assert.ok(n <= 590, `${device}: ${n}`);
    assert.equal(nodes(tree).filter((x) => (x.onPressed ?? x.onTap)?.event === "openGenre").length, 12, device);
  }
});

const NO_NET = { es: "Sin conexión.", en: "We couldn't load your Home. Check your internet connection." };
const snapshot = () => store.set("homeSnap", JSON.stringify({ v: 2, at: Date.now() - YEAR, home: [row(0), row(1)], featured: featured() }));
const offline = (extra) => ({ ready: true, welcomed: true, account: null, loadError: "Sin conexión.", ...extra });

test("sin sesión y con copia guardada (filas o momentos): el diseño con ella, la frase y Reintentar", async () => {
  for (const [name, setup, title] of [["filas", snapshot, "Destacada 0"], ["momentos", async () => { net = () => file(); await refreshMoments(); }, null]]) {
    await walk(name, offline, { notice: NO_NET, setup });
    for (const [device] of DEVICES) {
      const tree = await draw(offline(), device);
      assert.ok(goes(tree).length >= 3, `${name} (${device}): sin portadas`);
      if (title) assert.ok(texts(tree, "es").includes(title), `${name} (${device})`);
      else assert.ok(texts(tree, "es").includes("Fila del archivo"), `${name} (${device})`);
      assert.equal(nodes(tree).filter((n) => (n.onPressed ?? n.onTap)?.event === "openGenre").length, 0, "Ver más pide sesión");
      assert.deepEqual(tree.every, { ms: 180000, event: "homeAgain" });
    }
    store.clear(); resetMoments();
  }
});

// Lo que dice hoy cada código; el último es uno que el plugin no conoce.
const GENERIC = ["No se pudo activar Oleada TV. Reintenta.", "Could not activate Oleada TV. Retry."];
const CODES = {
  unavailable: GENERIC,
  session_expired: ["La sesión venció. Pulsa Reintentar para reconectarte.", "The session expired. Tap Retry to reconnect."],
  not_available: ["Revisa tu internet y valida tu Telegram en Kino para activar Oleada TV.", "Check your internet and validate your Telegram in Kino to activate Oleada TV."],
  not_member: ["Oleada TV solo funciona para miembros del grupo de Kino en Telegram.", "Oleada TV only works for members of Kino's Telegram group."],
  region: ["Oleada TV no está disponible en tu región.", "Oleada TV is not available in your region."],
  update_kino: ["Actualiza Kino para seguir usando Oleada TV.", "Update Kino to keep using Oleada TV."],
  permission_denied: GENERIC,
};
const retryOf = (t) => nodes(t).find((n) => (n.onPressed ?? n.onTap?.event) === "retry");

test("todo código de activación dibuja el diseño con su título, su frase y Reintentar, con o sin copia", async () => {
  for (const [code, [es, en]] of Object.entries(CODES)) {
    const st = () => offline({ loadError: null, constsError: code });
    for (const setup of [undefined, snapshot]) {
      await walk(code, st, { notice: { es, en }, setup });
      for (const [device] of DEVICES) {
        store.clear(); store.set("welcomed", "1"); resetMoments(); if (setup) setup();
        const tree = await draw(st(), device);
        assert.ok(texts(tree, "es").includes("Oleada TV no está activo"), code);
        assert.ok(texts(tree, "en").includes("Oleada TV is not active"), code);
        assert.equal(!!goes(tree).length, !!setup, `${code} (${device})`);
        assert.ok(!nodes(tree).some((n) => n.type === "MaterialBanner"), code);
        // con copia, la primera portada (la página no abre desplazada); sin ella, Reintentar
        if (device === "tv") assert.deepEqual(nodes(tree).filter((n) => n.autofocus), [setup ? byKey(tree, "mtvHero").children[0] : retryOf(tree)], `${code}: foco`);
      }
    }
  }
});

test("TV sin cuenta (cargando o con aviso): sin barra de secciones; con cuenta, sí", async () => {
  for (const st of [{ welcomed: true }, offline(), offline({ loadError: null, constsError: "unavailable" })]) {
    const tree = await draw(st, "tv");
    assert.equal(byKey(tree, "tvNav"), undefined);
    assert.ok(!nodes(tree).some((n) => String(n.onTap?.event).startsWith("nav.") || n.onTap?.go?.search || n.onTap?.go?.searchScreen));
  }
  assert.ok(byKey(await draw(state(), "tv"), "tvNav"));
});

test("momentos.json pendiente sin copia: es el primer tic, también sin catálogo", async () => {
  for (const [device] of DEVICES) {
    assert.deepEqual((await draw(offline({ momentsPending: true }), device)).every, { ms: 1500, event: "momentsLoad" });
    assert.deepEqual((await draw(state({ momentsPending: true, livePending: true }), device)).every, { ms: 1500, event: "momentsLoad" });
  }
  net = () => file(); await refreshMoments();
  assert.equal((await draw(state({ momentsPending: true, livePending: true }))).every.event, "liveLoad");
});
