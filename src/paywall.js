// Bienvenida con donación voluntaria (copiada de MegaVideo): se muestra una vez; el botón principal guarda kino.storage "welcomed".
// "Entre todos hacemos la ola": un atardecer con olas. Vista pura; el celular en los 404 dp del dibujo, la TV en 960 x 540.
import { PHONE_SKY, TV_SKY, SUN, PHONE_WAVES, TV_WAVES, PANEL } from "./ui/paywallArt.js";
import { CLEAR, VEIL } from "./ui/momentosArt.js";
export const KOFI = "https://ko-fi.com/xuperplugins";
export const CAFECITO = "https://cafecito.app/xuperpluginx";

export const isWelcomed = () => { try { return !!kino.storage.get("welcomed"); } catch { return false; } };
export const markWelcomed = () => { try { kino.storage.set("welcomed", JSON.stringify({ at: Date.now() })); } catch { /* sin storage: se vuelve a mostrar */ } };

const T = {
  es: {
    title: "Entre todos hacemos la ola",
    body: "Si Oleada te acompaña en la mañana, en la tarde o en el trasnocho, ayúdanos a mantenerla viva. Es voluntario, desde 1 dólar.",
    kofi: "☕ Ko-fi", cafecito: "☕ Cafecito", scan: "Para apoyar, escanea con tu celular:",
    enter: "Ingresar ahora", busy: "Cargando…", enterHint: "Puedes entrar ahora, apoyes o no.",
  },
  en: {
    title: "Together we make the wave",
    body: "If Oleada keeps you company in the morning, the afternoon or late at night, help us keep it alive. It is voluntary, from 1 dollar.",
    kofi: "☕ Ko-fi", cafecito: "☕ Cafecito", scan: "To support, scan with your phone:",
    enter: "Enter now", busy: "Loading…", enterHint: "You can come in now, whether you support or not.",
  },
};

const FILL = { top: 0, left: 0, right: 0, bottom: 0 };
const PHONE = { alignSelf: "center", maxWidth: { medium: 480, expanded: 480 } };
const SPACING = [0, 4, 8, 12, 16, 24, 32, 48];
const sp = (n) => SPACING.find((v) => v >= n) || 48;
const pct = (v, of) => `${Math.round((v / of) * 1e6) / 1e4}%`;
const img = (key, url, aspect, extra) => ({ type: "Image", key, url, fit: "cover", aspect, alt: "", altEn: "", ...extra });
const text = (key, id, style, extra) => ({ type: "Text", key, style, ...extra, text: T.es[id], textEn: T.en[id] });

/** El botón principal; su clave es el nombre del evento (con ella el "open" pone el foco de la TV). El color del texto lo pone Kino. */
const enterButton = (busy, extra) => ({ type: "Row", key: "pwEnter", background: "primary", radius: "full", justify: "center", crossAxisAlignment: "center",
  onTap: "pwEnter", ...extra, children: [text("pwEnterT", busy ? "busy" : "enter", "h4", { bold: true, maxLines: 1 })] });
const coffee = (key, id) => ({ type: "Stack", key, weight: 1, radius: "full", onTap: key, children: [
  // sin `aspect` (con él, el velo sale como un cuadro en el centro) y con `fill`, o el nombre se pega a la izquierda
  { type: "Image", key: key + "Veil", url: VEIL, fit: "cover", h: 48, alt: "", altEn: "", positioned: FILL },
  { type: "Row", key: key + "Row", fill: true, justify: "center", padding: { y: 16 }, children: [text(key + "T", id, "p", { bold: true, maxLines: 1 })] }] });

/** El celular: la página se desliza y los botones quedan fijos al pie; acostado, solo las palabras. */
function phone(ctx) {
  const insets = ctx.insets || {};
  const low = !!ctx.size && ctx.size.heightClass === "compact";
  const column = (key, top, bottom, children) => ({ type: "Column", key, gap: 8, fill: true, ...PHONE, crossAxisAlignment: "stretch",
    padding: { start: 24, end: 24, top, bottom }, children });
  const name = { type: "Text", key: "pwName", style: "h3", bold: true, textAlign: "center", text: "Oleada TV", textEn: "Oleada TV" };
  return [
    img("pwSky", PHONE_SKY, "404:886", { positioned: FILL }),
    ...(low ? [] : [
      img("pwSun", SUN, "1:1", { fit: "contain", positioned: { left: pct(57, 404), width: pct(290, 404), top: pct(75, 886), height: pct(290, 886) } }),
      img("pwWaves", PHONE_WAVES, "404:670", { positioned: { left: 0, right: 0, top: pct(210, 886), bottom: 0 } }),
    ]),
    { type: "Column", key: "pwPage", positioned: FILL, crossAxisAlignment: "stretch", children: [
      { type: "SingleChildScrollView", key: "paywall", flex: 1, gap: 0, children: [{ type: "Column", key: "pwCol", fill: true, crossAxisAlignment: "center", children: [ // fill: sin él no centra nada
        // el alto del dibujo hasta las palabras, proporcional al ancho como el paisaje
        low ? { type: "Spacer", key: "pwTop", h: sp((insets.top || 0) + 16) }
          : { type: "Stack", key: "pwScene", fill: true, ...PHONE, children: [img("pwSceneBox", CLEAR, "404:470"),
            { type: "Column", key: "pwNameBox", fill: true, crossAxisAlignment: "stretch", positioned: { left: 0, right: 0, top: pct(78, 470) }, children: [name] }] },
        column("pwWords", 0, 16, [
          text("pwTitle", "title", "h3", { bold: true, textAlign: "center" }),
          text("pwBody", "body", "p", { textAlign: "center" }),
        ]),
      ] }] },
      column("pwButtons", 8, sp(16 + (insets.bottom || 0)), [
        { type: "Row", key: "pwCoffee", gap: 12, children: [coffee("pwKofi", "kofi"), coffee("pwCafecito", "cafecito")] },
        enterButton(ctx.busy, { padding: { x: 16, y: 16 } }),
        text("pwEnterHint", "enterHint", "caption", { color: "muted", textAlign: "center" }),
      ]),
    ] },
  ];
}

/** Un QR de 184 dp: puesto a mano porque los tamaños de Kino paran en el 30 % del alto de la TV. Su blanco es su caja. */
const qr = (key, value, name, x) => [
  { type: "QrImage", key, value, labelText: name, positioned: { left: pct(x, 960), top: pct(317, 540), width: 184, height: 184 } },
  { type: "Column", key: key + "Name", crossAxisAlignment: "center", positioned: { left: pct(x, 960), top: pct(505, 540), width: 184 },
    children: [{ type: "Text", key: key + "T", style: "label", bold: true, text: name, textEn: name }] },
];

/** La TV: el atardecer a la izquierda; a la derecha, sobre un panel, las palabras, el botón y los dos códigos (con el control no hay nada que abrir). */
function tv(ctx) {
  const at = (x, y, w, h) => ({ left: pct(x, 960), top: pct(y, 540), width: pct(w, 960), height: pct(h, 540) });
  const column = (key, positioned, children, extra) => ({ type: "Column", key, positioned, crossAxisAlignment: "stretch", ...extra, children });
  const right = (y) => ({ left: pct(500, 960), width: pct(412, 960), top: pct(y, 540) });
  const title = text("pwTitle", "title", "h2", { bold: true });
  return [
    img("pwSky", TV_SKY, "16:9", { positioned: FILL }),
    { type: "SingleChildScrollView", key: "paywall", gap: 0, positioned: FILL, children: [{ type: "Stack", key: "pwTv", children: [
      img("pwTvBox", CLEAR, "960:540"),
      img("pwSun", SUN, "1:1", { positioned: at(77, 1, 352, 352) }),
      img("pwWaves", TV_WAVES, "960:360", { positioned: at(0, 180, 960, 360) }),
      img("pwPanel", PANEL, "460:512", { radius: "large", positioned: at(470, 14, 460, 512) }),
      // anclada por el pie: con más líneas crece hacia arriba, nunca sobre el botón. El salto es el del dibujo.
      column("pwWords", { left: pct(500, 960), width: pct(412, 960), bottom: pct(540 - 188, 540) }, [
        { ...title, text: title.text.replace("todos ", "todos\n"), textEn: title.textEn.replace("make ", "make\n") },
        text("pwBody", "body", "p"),
      ], { gap: 4 }),
      enterButton(ctx.busy, { autofocus: true, positioned: at(500, 196, 412, 58) }),
      column("pwHint", right(262), [text("pwEnterHint", "enterHint", "caption", { color: "muted", textAlign: "center" })]),
      column("pwScanBox", right(290), [text("pwScan", "scan", "label", { bold: true })]),
      ...qr("pwQr", KOFI, "Ko-fi", 500),
      ...qr("pwQr2", CAFECITO, "Cafecito", 714),
    ] }] },
  ];
}

/** Pantalla de bienvenida (vista pura): celular y TV. */
export function paywallView(ctx) {
  const onTv = !!ctx && ctx.device === "tv";
  const immersive = !!(ctx && Array.isArray(ctx.caps) && ctx.caps.includes("immersive"));
  const bar = !onTv && !immersive;
  return { type: "Scaffold",
    ...(immersive ? { immersive: true } : {}),
    // TV: no app bar of the plugin's (Kino's own bar, with its close, is shown instead). Kino < 1.1.2 drops the D-pad focus
    // when the enter button turns busy and it lands on the screen's first stop: with the plugin's X there a second OK closed it.
    ...(bar ? { appBar: { type: "AppBar", title: "Oleada TV", titleEn: "Oleada TV", mergeWithKinoBar: true, dense: true,
      leading: { type: "IconButton", icon: "close", labelText: "Cerrar", labelTextEn: "Close", onPressed: { close: true } } } } : {}),
    body: { type: "Stack", key: "pwRoot", ...(bar ? { flex: 1 } : {}), children: onTv ? tv(ctx) : phone(ctx || {}) } };
}
