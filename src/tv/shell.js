// Marco de la TV (adaptado de MegaVideo src/ui/shell.js, solo la rama TV): menú de texto arriba (logo · secciones · Buscar · Más).
//   immersive: el menú flota sobre el cuerpo (Stack) y el Close de Kino queda a la derecha; sin immersive: Column [menú, cuerpo]
//   bajo la barra de Kino. `inset:false` (el inicio) dibuja siempre el Stack para que el fondo y la cabecera corran bajo el menú.
import { LOGO } from "../logo.js";
import { SCRIM_TOP } from "./art.js";

const PILL_TOP = 8; // dp bajo el borde superior
const TV_RIGHT = 96; // el menú se detiene antes del Close de Kino
const SIZES = [16, 24, 32, 40, 48, 64, 80, 96, 120, 160, 200, 240, 320, 400, 480, 560, 640]; // escala de tamaños de Kino
const SPACES = [0, 4, 8, 12, 16, 24, 32, 48]; // escala de espacios de Kino
export const snap = (n) => SIZES.find((x) => x >= n) || SIZES[SIZES.length - 1];
export const sp = (n) => { const v = SPACES.find((x) => x >= n); return v === undefined ? SPACES[SPACES.length - 1] : v; };

const dp = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, 400) : 0; };
/** `{ immersive, focusDetails, searchHere, insets }` del contexto de pantalla; lo que falte = false / 0. */
export function capsOf(ctx) {
  const c = ctx && typeof ctx === "object" ? ctx : {};
  const list = Array.isArray(c.caps) ? c.caps : [];
  const i = c.insets && typeof c.insets === "object" ? c.insets : {};
  return { immersive: list.includes("immersive"), focusDetails: list.includes("focusDetails"), searchHere: list.includes("searchHere"), focusLogo: list.includes("focusLogo"),
    insets: { top: dp(i.top), bottom: dp(i.bottom), left: dp(i.left), right: dp(i.right) } };
}

/** Destinos del menú; `id` es la sección (state.section) y el evento es "nav." + id. */
export const SECTIONS = [
  { id: "home", label: "Inicio", labelEn: "Home" },
  { id: "movies", label: "Películas", labelEn: "Movies", columnId: 3723 },
  { id: "series", label: "Series", labelEn: "Series", columnId: 3724 },
  { id: "anime", label: "Anime", labelEn: "Anime", columnId: 71841 },
  { id: "kids", label: "Kids", labelEn: "Kids", columnId: 3725 },
  { id: "live", label: "En vivo", labelEn: "Live" },
  { id: "explore", label: "Explorar", labelEn: "Explore" },
];
const NAV_RE = /^nav\.(home|movies|series|anime|kids|live|explore|menu)$/;
/** La sección que nombra un evento "nav.<sección>", o null para cualquier otro evento. */
export const navSection = (name) => { const m = typeof name === "string" ? NAV_RE.exec(name) : null; return m ? m[1] : null; };

const twin = (es, en, k = "labelText") => ({ [k]: es, [k + "En"]: en });

function tvNav(section, c) {
  const search = c.searchHere ? { go: { search: { q: "" } } } : { go: { searchScreen: true } };
  const tabs = [...SECTIONS, { id: "menu", label: "Más", labelEn: "More" }].map((s) => ({ value: s.id, label: s.label, labelEn: s.labelEn }));
  return { type: "Row", key: "tvNav", gap: 8, crossAxisAlignment: "center", children: [
    { type: "Image", key: "tvWordmark", url: LOGO, aspect: "1:1", fit: "contain", h: 32, alt: "Oleada TV", altEn: "Oleada TV" },
    { type: "tabs", key: "tvTabs", flex: 1, divider: false, onChange: "nav", tabs, ...(tabs.some((t) => t.value === section) ? { value: section } : {}) },
    { type: "IconButton", key: "nav-search", icon: "search", ...twin("Buscar", "Search"), ...twin("Buscar", "Search", "tooltip"), onPressed: search },
  ] };
}

/** El marco alrededor de `body` (nodo o lista) para [section]. `root` agrega campos al Scaffold (onBack, every). */
// Kino (TvScreenFocusRules.tvMultiAcross) trata un scroll horizontal como una columna: al subir a una fila entra por su última
// tarjeta («Ver todo») y no por la más cercana. Con las tarjetas dentro de un Row, Kino ve "varias lado a lado" y deja que
// Android elija por geometría. shortcut: quitar cuando Kino trate el scroll horizontal como fila.
function rowWrap(n) {
  if (!n || typeof n !== "object" || Array.isArray(n)) return n;
  let out = Array.isArray(n.children) ? { ...n, children: n.children.map(rowWrap) } : n;
  if (out.type === "SingleChildScrollView" && out.direction === "horizontal" && out.children.length > 1) {
    const { gap, children, ...rest } = out;
    out = { ...rest, children: [{ type: "Row", key: out.key + "-in", ...(gap != null ? { gap } : {}), children }] };
  }
  return out;
}

export function tvShell(ctx, { section = "home", body, root = {}, inset = true, back = [] } = {}) {
  const c = capsOf(ctx);
  const nodes = (Array.isArray(body) ? body : [body]).map(rowWrap);
  const { insets } = c;
  if (c.immersive || !inset) {
    const content = inset ? [{ type: "Column", key: "cineBody", positioned: { top: 0, left: 0, right: 0, bottom: 0 }, children: [
      { type: "Spacer", key: "cineTop", h: snap(PILL_TOP + 56) },
      { type: "Column", key: "cineContent", flex: 1, padding: { start: sp(insets.left), end: sp(insets.right), bottom: sp(insets.bottom) }, children: nodes }] }] : nodes;
    const nav = { ...tvNav(section, c), positioned: { top: PILL_TOP + insets.top, left: 48 + insets.left, right: TV_RIGHT + insets.right } };
    // franja superior detrás del menú: sus pestañas se leen sobre un fondo claro; entre el fondo y el cuerpo (no oscurece la cabecera)
    const topScrim = { type: "Image", key: "tvScrimTop", url: SCRIM_TOP, fit: "cover", alt: "", altEn: "", h: snap(140 + insets.top), positioned: { top: 0, left: 0, right: 0, height: snap(140 + insets.top) } };
    return { type: "Scaffold", ...(c.immersive ? { immersive: true } : {}), ...root, body: { type: "Stack", key: "cine", children: [...back, topScrim, ...content, nav] } };
  }
  return { type: "Scaffold", ...root, body: { type: "Column", key: "cine", children: [tvNav(section, c), { type: "Column", key: "cineContent", flex: 1, children: nodes }] } };
}
