// La bienvenida "Entre todos hacemos la ola": voluntaria; el botón principal deja entrar sin pagar nada.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkScreenTree, countNodes } from "../sdk/screen.mjs";
import { paywallArt } from "../scripts/render-ui-art.mjs";

const store = new Map();
globalThis.kino = { log() {}, fetch: async () => { throw new Error("offline"); }, storage: { get: (k) => store.get(k) ?? null, set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) } };
const { screen, screenEvent } = await import("../src/screen.js");

const nodes = (t, out = []) => { if (t && typeof t === "object") { if (typeof t.type === "string") out.push(t); for (const v of Object.values(t)) nodes(v, out); } return out; };
const depth = (n) => (n && typeof n === "object" ? (n.type ? 1 : 0) + Math.max(0, ...Object.values(n).map(depth)) : 0);
const INSETS = { top: 24, bottom: 48, left: 0, right: 0 };
const size = (widthClass, heightClass) => ({ widthClass, heightClass });
const SHAPES = {
  phone: { device: "phone", caps: ["immersive"], insets: INSETS, size: size("compact", "medium") },
  "old Kino": { device: "phone" },
  landscape: { device: "phone", caps: ["immersive"], insets: INSETS, size: size("medium", "compact") },
  tablet: { device: "phone", caps: ["immersive"], insets: INSETS, size: size("expanded", "expanded") },
  tv: { device: "tv", size: size("expanded", "medium") },
  "tv immersive": { device: "tv", caps: ["immersive"], size: size("expanded", "medium") },
};

test("la bienvenida vale en toda forma y en los dos idiomas: nada descartado, eventos, foco y QR", async () => {
  for (const lang of ["es", "en"]) for (const [name, shape] of Object.entries(SHAPES)) {
    store.clear();
    const tree = await screen({ ...shape, state: {} });
    const r = checkScreenTree(tree, lang, undefined, { apiVersion: 35 });
    assert.deepEqual(r.dropped, [], name);
    assert.ok(countNodes(r.tree) <= 60 && depth(tree) <= 10, name);
    const all = nodes(tree), keys = all.map((n) => n.key).filter(Boolean);
    assert.equal(new Set(keys).size, keys.length, name);
    for (const n of all.filter((x) => x.type === "Image")) assert.ok((n.aspect || n.h) && !n.onTap, `${name}: ${n.key}`);
    const tv = shape.device === "tv";
    const taps = all.filter((n) => n.onTap);
    assert.deepEqual(taps.map((n) => n.onTap), tv ? ["pwEnter"] : ["pwKofi", "pwCafecito", "pwEnter"], name);
    for (const n of taps) assert.ok(["Stack", "Row"].includes(n.type) && n.radius && n.key, name);
    assert.deepEqual(all.filter((n) => n.autofocus).map((n) => n.key), tv ? ["pwEnter"] : [], name);
    const codes = all.filter((n) => n.type === "QrImage");
    assert.deepEqual(codes.map((n) => n.value), tv ? ["https://ko-fi.com/xuperplugins", "https://cafecito.app/xuperpluginx"] : [], name);
    for (const n of codes) assert.ok(n.positioned.width >= 184 && n.positioned.height >= 184, name);
    const said = all.flatMap((n) => [n.text, n.textEn, n.alt, n.altEn, n.labelText, n.labelTextEn]).filter(Boolean).join(" ");
    assert.doesNotMatch(said, /cuota|alquil|cobr|\bpag[ao]|suscri|\brent|\bfee\b|\bpay|subscri/i);
    assert.match(said, /voluntario, desde 1 dólar/);
    assert.match(said, /voluntary, from 1 dollar/);
    assert.equal(!!tree.immersive, !!shape.caps, name);
    assert.equal(!!tree.appBar, !tv && !shape.caps, name);
    assert.equal(all.some((n) => n.key === "pwWaves"), name !== "landscape", name); // acostado: solo las palabras
  }
});

test("los botones de apoyo abren Ko-fi o Cafecito sin guardar nada; el principal deja entrar", async () => {
  store.clear();
  assert.equal((await screenEvent({ name: "pwKofi", state: {} })).go.url.href, "https://ko-fi.com/xuperplugins");
  assert.equal((await screenEvent({ name: "pwCafecito", state: {} })).go.url.href, "https://cafecito.app/xuperpluginx");
  assert.equal(store.has("welcomed"), false);
  assert.deepEqual(await screenEvent({ name: "pwEnter", state: {} }), { state: { welcomed: true } });
  assert.equal(store.has("welcomed"), true);
});

test("src/ui/paywallArt.js es la salida del script", () => {
  assert.equal(readFileSync(new URL("../src/ui/paywallArt.js", import.meta.url), "utf8").replace(/\r\n/g, "\n"), paywallArt());
});
