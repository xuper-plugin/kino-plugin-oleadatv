// Pantalla del plugin: paywall → activar trial anónimo → Home.
// Sin credenciales: cada "Ingresar" crea un device con 3 días de trial.
import { noteAdults, adultsSupported, adultsOpen } from "./adultGate.js";
import { getSession, activate, resetSession, membershipExpired, daysLeft, connect } from "./auth.js";
import { mintOnOpen } from "./relay/mint.js";
import { currentBearer, notMemberActive } from "./relay/api.js";
import { relayMode, clearRelayMode } from "./relay/mode.js";
import { lang } from "./relay/config.js";
import { kinoTooOld } from "./relay/kinoGate.js";
import { home, featured, browse } from "./catalog.js";
import { makeTmdb, esTitle } from "./tmdb.js";
import { cachedArt, rememberArt, saveArt, cachedLogo, rememberLogo, saveLogos } from "./artCache.js";
import { PortalError } from "./portal.js";
import { LOGO } from "./logo.js";
import { filterSections, filterFacets, filterResults, DEFAULT_SECTION, PAGE_SIZE } from "./filters.js";
import { adultCategories, adultTitles, adultSearch } from "./adult.js";
import { KOFI, CAFECITO, paywallView, isWelcomed, markWelcomed } from "./paywall.js";
import { refreshConsts, hasConsts, constsFresh } from "./consts.js";
import { fetchHomeCache, liveRow, writeLiveCache, readLiveCache } from "./homeCache.js";
import { liveNow as fetchLive } from "./live.js";
import { tvView } from "./tv/view.js";
import { fitList, STATE_BUDGET } from "./fitState.js";
import { navSection, SECTIONS } from "./tv/shell.js";
import { MOMENTS, momentAt, readMoment, momentsStale, refreshMoments } from "./momentos.js";
import { momentPage, menuButton, pinRow, kickoff, liveTitle, brand as momentBrand } from "./ui/momentos.js";
import { momentTvView } from "./ui/momentosTv.js";

const t = (text, textEn, extra) => ({ type: "Text", text, textEn, ...extra });

function bar(title, titleEn, leading) {
  return { type: "AppBar", mergeWithKinoBar: true, dense: true, title, titleEn, leading };
}
const closeBtn = { type: "IconButton", icon: "close", labelText: "Cerrar", labelTextEn: "Close", onPressed: { close: true } };
const backBtn = { type: "IconButton", icon: "arrow_back", labelText: "Atrás", labelTextEn: "Back", onPressed: "back" };

function page(appBar, children) {
  return {
    type: "Scaffold", appBar,
    body: { type: "SingleChildScrollView", children: [{ type: "Column", padding: { compact: 16, expanded: 32 }, gap: 16, children }] },
  };
}

// Página cuya pieza es un titleGrid paginado: SIN scroll envolvente, para que el renderer use LazyVerticalGrid y pida más con el D-pad.
function gridPage(appBar, kids) {
  return { type: "Scaffold", appBar, body: { type: "Column", key: "gridPage", flex: 1, padding: { compact: 16, expanded: 32 }, gap: 16, children: kids } };
}

function fmtPortalDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ""));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}



// ── Home helpers ──

const goTitle = (c) => ({ go: { title: { ref: c.ref, kind: c.kind, id: c.id, title: c.title } } });
// Cabecera de sección: título a la izquierda, "Ver más" (primary) a la derecha si hay ref.
const sectionHead = (r) => ({ type: "Row", key: "head-" + r.id, crossAxisAlignment: "center", padding: { start: 16, end: 8 }, children: [
  t(r.title, r.titleEn || r.title, { style: "h3", bold: true, flex: 1, maxLines: 1 }),
  ...(r.ref ? [{ type: "TextButton", labelText: "Ver más", labelTextEn: "See more", onPressed: { event: "openGenre", arg: r.id } }] : [])] });
// titleRail ignora la forma pedida (usa la preferencia de la persona): la fila de pósters 2:3 se dibuja a mano.
// 120 = escala de tamaños de Kino más cercana a 112; el alto lo da aspect 2:3 (180).
function posterRow(r) {
  const rowId = r.id;
  const items = r.items.filter((c) => c.poster);
  if (!items.length) return [];
  const card = (c) => ({ type: "Card", key: `poster-${rowId}-${c.id}`, flush: true, radius: "medium", background: SURFACE, w: 120, onTap: goTitle(c), children: [
    { type: "Image", url: c.poster, aspect: "2:3", fit: "cover", alt: c.title, altEn: c.title }] });
  return [sectionHead(r), { type: "SingleChildScrollView", key: "row-" + r.id, direction: "horizontal", gap: 12, padding: { start: 16, end: 16 }, children: items.slice(0, 10).map(card) }];
}
// Sección = Column con gap 12 entre cabecera y contenido (el gap 24 entre secciones lo pone el scroll).
const section = (key, kids) => (kids.length ? [{ type: "Column", key: "sec-" + key, gap: 12, children: kids }] : []);
const heading = (es, en) => t(es, en, { style: "h3", bold: true, padding: { start: 16, end: 16 } });
// Rol "surface" = azul marino del tema (surfaceVariant es el gris neutro de Kino).
const SURFACE = "surface";
const SPACING = [0, 4, 8, 12, 16, 24, 32, 48];

// Píldora compacta enfocable (~36dp): una acción distinta por píldora (Chips es una sola elección con un único onChanged).
const pill = (key, label, labelEn, onTap, background = SURFACE, variant) => ({ type: "Card", key, radius: "full", background, ...(variant ? { variant } : {}), onTap,
  padding: { top: 8, bottom: 8, start: 16, end: 16 }, children: [t(label, labelEn, { style: "label", maxLines: 1 })] });

// Mundos: 3723 Películas, 3724 Series, 3725 Kids, 71841 Anime (secciones de filters.js). "En vivo" solo si hay partidos (abre la fila en vivo).
const WORLDS = [["3723", "Películas", "Movies"], ["3724", "Series", "Series"], ["3725", "Kids", "Kids"], ["71841", "Anime", "Anime"]];
function worldChips(hasLive) {
  const chips = [...(hasLive ? [pill("world-live", "En vivo", "Live", { event: "openWorld", arg: "live" }, "primary")] : []),
    ...WORLDS.map(([id, es, en]) => pill("world-" + id, es, en, { event: "openWorld", arg: id }))];
  return { type: "SingleChildScrollView", key: "worlds", direction: "horizontal", gap: 8, padding: { start: 16, end: 16 }, children: chips };
}

// Un Row con wrap es una cuadrícula de 12 columnas en Kino: solo botones/badges/íconos conservan su ancho natural y saltan
// de línea (ScreenTableViews.kt keepsNaturalWidth); una Card se reparte la línea y su texto desaparece. Por eso son botones.
const genreBtn = (key, label, labelEn, onPressed) => ({ type: "Button", variant: "secondary", key, labelText: label, labelTextEn: labelEn, onPressed });
function genreChips(rows) {
  const chips = [...rows.filter((r) => !isLiveRow(r)).map((r) => genreBtn("genre-" + r.id, r.title, r.titleEn || r.title, { event: "openGenre", arg: r.id })),
    ...(adultsSupported() ? [genreBtn("genre-adult", "+18", "+18", "toAdult")] : []), genreBtn("genre-filter", "Filtrar…", "Filter…", "toFilter")];
  return [heading("Explorar por género", "Browse by genre"),
    { type: "Row", key: "genres", wrap: true, gap: 8, padding: { start: 16, end: 16 }, children: chips }];
}

const isLiveRow = (r) => r && Array.isArray(r.items) && r.items.length > 0 && r.items[0].kind === "live";

// Tarjeta de partido (liga, EN VIVO, escudos y "vs"); go.play reproduce el canal al tocar. La usan el PageView del teléfono y la fila de la TV.
export function liveCard(m) {
  // fallback balón: si el escudo no carga (URL muerta del portal) o no hay, dibuja ⚽ en vez de la imagen rota.
  const ballBox = t("⚽", "⚽", { style: "h3", textAlign: "center" });
  const logo = (u, alt) => ({ type: "Image", ...(String(u).startsWith("https://") ? { url: u } : {}), aspect: "1:1", fit: "contain", h: 48, w: 48, alt, altEn: alt, fallback: ballBox });
  const soon = kickoff(m.start);
  // Stack con hijos positioned (flex no vale dentro de un PageView): liga arriba a la izquierda, badge a la derecha, equipos en mitades.
  const teamCol = (crest, name, at) => ({ type: "Column", justify: "center", crossAxisAlignment: "center", gap: 8, positioned: { ...at, top: 28, bottom: 0, width: "40%" }, children: [
    logo(crest, name), t(name || "", name || "", { bold: true, maxLines: 2, textAlign: "center", style: "label" }) ] });
  return { type: "Card", key: "live-" + m.id, radius: "large", background: SURFACE, padding: 12, margin: { end: 4 },
    onTap: { go: { play: { ref: m.ref, kind: "live", id: m.id, title: m.title } } },
    children: [{ type: "Stack", h: 120, children: [
      t(m.league || "", m.league || "", { style: "caption", color: "muted", maxLines: 1, positioned: { left: 0, top: 0, right: soon ? 140 : 80 } }),
      { type: "Badge", text: soon ? soon[0] : "EN VIVO", textEn: soon ? soon[1] : "LIVE", color: soon ? "muted" : "primary", positioned: { right: 0, top: 0 } },
      teamCol(m.crestA, m.teamA, { left: 0 }),
      { type: "Column", justify: "center", crossAxisAlignment: "center", positioned: { left: "40%", right: "40%", top: 28, bottom: 0 }, children: [t("vs", "vs", { style: "caption", color: "muted" })] },
      teamCol(m.crestB, m.teamB, { right: 0 }),
    ] }] };
}

// "En vivo ahora": PageView de tarjetas de partido.
function liveNow(row) {
  return [{ type: "Row", key: "live-head", crossAxisAlignment: "center", padding: { start: 16, end: 8 }, children: [
      t(...liveTitle(row.items), { style: "h3", bold: true, flex: 1 }),
      { type: "TextButton", labelText: "Ver canales", labelTextEn: "See channels", onPressed: { event: "openWorld", arg: "live" } }] },
    { type: "PageView", key: "live-grid", viewportFraction: 0.82, padEnds: false, padding: { start: 16 }, h: 160, children: row.items.slice(0, 8).map(liveCard) }];
}

// "Destacados": PageView de tarjetas 16:9 (~200dp) con franja inferior oscura (título, metadato y "Ver").
// Card > Stack > Row > Column > Text = 5 niveles bajo PageView: lejos del tope de 10 de Kino.
function featuredSection(featured) {
  if (!featured.length) return [];
  const strip = { left: 0, right: 0, bottom: 0, height: 64 };
  const slides = featured.map((f) => {
    const play = { go: { play: { ref: f.ref, kind: f.kind, id: f.id, title: f.title } } };
    const meta = [f.year, f.genre].filter(Boolean).join(" · ") + (Number(f.score) > 0 ? ` · ★ ${Number(f.score).toFixed(1)}` : "");
    // `flex` (weight) no vale en una Row dentro de un PageView (Kino lo ignora en scroll horizontal): título y botón van posicionados en la franja.
    return { type: "Card", key: "hero-" + f.id, flush: true, radius: "large", background: SURFACE, h: 200, margin: { end: 4 }, onTap: play, children: [{ type: "Stack", h: 200, children: [
      ...(f.backdrop || f.poster ? [{ type: "Image", url: f.backdrop || f.poster, fit: "cover", h: 200, alt: f.title, altEn: f.title, positioned: { left: 0, top: 0, right: 0, bottom: 0 } }] : []),
      { type: "Column", background: SURFACE, opacity: 0.75, children: [], positioned: strip },
      { type: "Column", justify: "center", gap: 4, positioned: { left: 16, right: 104, bottom: 0, height: 64 }, children: [t(f.title, f.title, { style: "h4", bold: true, maxLines: 1 }), t(meta, meta, { style: "caption", color: "muted", maxLines: 1 })] },
      { type: "ElevatedButton", labelText: "Ver", labelTextEn: "Watch", onPressed: play, positioned: { right: 12, bottom: 12 } },
    ] }] };
  });
  return [heading("Destacados", "Featured"),
    { type: "PageView", key: "featured", autoPlayMs: 8000, viewportFraction: 0.82, padEnds: false, padding: { start: 16 }, h: 200, children: slides }];
}

// Primera fila de series: tarjetas 16:9 (backdrop = poster 1920x1080 del portal) con título + año, y "Ver más".
function wideRow(r) {
  const items = r.items.filter((c) => c.backdrop || c.poster);
  if (!items.length) return [];
  const card = (c) => ({ type: "Column", key: `wide-${r.id}-${c.id}`, w: 240, gap: 8, children: [
    { type: "Card", flush: true, radius: "medium", background: SURFACE, onTap: goTitle(c), children: [
      { type: "Image", url: c.backdrop || c.poster, aspect: "16:9", fit: "cover", alt: c.title, altEn: c.title }] },
    t(c.title, c.title, { bold: true, maxLines: 1 }),
    ...(c.year ? [t(String(c.year), String(c.year), { style: "caption", color: "muted", maxLines: 1 })] : [])] });
  return [sectionHead(r), { type: "SingleChildScrollView", key: "wide-" + r.id, direction: "horizontal", gap: 12, padding: { start: 16, end: 16 }, children: items.slice(0, 10).map(card) }];
}

const NODE_BUDGET = 560;
export const countNodes = (n) => (Array.isArray(n) ? n.reduce((a, x) => a + countNodes(x), 0)
  : n && typeof n === "object" ? (n.type ? 1 : 0) + Object.values(n).reduce((a, x) => a + countNodes(x), 0) : 0);

const PIN_KEY = "pin1";
const askPin = (device) => device !== "tv" && (() => { try { return !globalThis.kino.storage.get(PIN_KEY); } catch (_) { return false; } })();
// Kino atiende una llamada a la vez y descarta un go.addShortcut que llega más de 5 s después del toque: la tarjeta espera a
// que el home no tenga tics de fondo pendientes, así "Agregar" nunca queda en fila detrás de uno.
const homeBusy = (s) => !!(s && (s.livePending || s.homeRefreshPending || s.enrichPending || s.momentsPending || s.bgLoad));
// plano a propósito (Column, sin Card): Kino limita la profundidad de nodos
const pinInvite = () => ({ type: "Column", key: "home-pin", background: "surfaceVariant", radius: "large", padding: 16, gap: 12, children: [
  { type: "Row", key: "home-pin-r", crossAxisAlignment: "center", gap: 12, children: [
    { type: "CircleAvatar", key: "home-pin-av", image: LOGO, radius: 20, labelText: "Oleada TV" },
    t("Agrega Oleada TV a tu pantalla de inicio", "Add Oleada TV to your home screen", { key: "home-pin-h", style: "p", bold: true, flex: 1 })] },
  t("Ábrelo de un toque, sin buscarlo en Kino.", "Open it with one tap, without looking for it in Kino.", { key: "home-pin-s", style: "caption", color: "muted" }),
  { type: "Row", key: "home-pin-b", fill: true, justify: "end", gap: 8, children: [
    { type: "TextButton", key: "home-pin-no", labelText: "Ahora no", labelTextEn: "Not now", onPressed: { event: "pinNo" } },
    { type: "Button", variant: "primary", key: "home-pin-yes", icon: "add", labelText: "Agregar", labelTextEn: "Add", onPressed: { event: "pinYes" } }] }] });

function homePage(state, caps = [], insets = {}, device) {
  const rows = Array.isArray(state.home) ? state.home : null;
  const featured = Array.isArray(state.featured) ? state.featured : [];
  const search = { type: "IconButton", icon: "search", labelText: "Buscar", labelTextEn: "Search",
    onPressed: { go: caps.includes("searchHere") ? { search: { q: "" } } : { searchScreen: true } } };
  const immersive = caps.includes("immersive");
  const logo = { type: "Image", key: "brandLogo", url: LOGO, aspect: "1:1", fit: "contain", h: immersive ? 40 : 32, alt: "", altEn: "" };
  const brand = { type: "Row", key: "brand", gap: 8, crossAxisAlignment: "center", children: [logo, t("Oleada TV", "Oleada TV", { style: "h4", bold: true })] };
  // Botón redondo en surface (como el mockup); el IconButton va dentro para conservar etiqueta y foco.
  const round = (b) => ({ type: "Card", key: "round-" + b.icon, flush: true, radius: "full", background: SURFACE, w: 48, h: 48, children: [b] });

  // Con momentos.json (solo teléfono): el Inicio según la hora; sin él, todo lo de abajo sigue igual.
  const when = device !== "tv" ? momentWhen(state) : null; // la TV sin filas cae aquí: pinta la de siempre
  if (when) return momentsHome(state, when, { immersive, insets, device, search });

  const children = askPin(device) && !homeBusy(state) ? [pinInvite()] : [];
  if (state.homeError) {
    children.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar el catálogo", titleEn: "Could not load the catalog", text: state.homeError });
    children.push({ type: "ElevatedButton", key: "retry", icon: "refresh", labelText: "Reintentar", labelTextEn: "Retry", onPressed: "retry" });
  } else if (!rows) {
    for (let i = 0; i < 3; i++) children.push({ type: "Skeleton", key: "sk" + i, shape: "card" });
  } else if (!rows.length) {
    children.push(t("No hay títulos por ahora", "No titles for now", { color: "muted" }));
  } else {
    const live = rows.find(isLiveRow);
    const vod = rows.filter((r) => !isLiveRow(r));
    children.push(worldChips(!!live));
    if (live) children.push(...section("live", liveNow(live)));
    children.push(...section("featured", featuredSection(featured)));
    const wideIdx = vod.findIndex((r) => r.items.some((i) => i.kind === "series") && r.items.some((i) => i.backdrop || i.poster));
    const rowSecs = vod.map((r, i) => section("r-" + r.id, i === wideIdx ? wideRow({ ...r, items: r.items.filter((c) => c.kind === "series") }) : posterRow(r)));
    const tail = section("genres", genreChips(rows));
    // Kino corta el árbol a 600 nodos: se quitan filas del final (siguen en sus chips de género) para que los géneros siempre quepan.
    let used = countNodes([...children, ...tail]) + 8; // +8: cabecera inmersiva y Scaffold
    for (const rs of rowSecs) { used += countNodes(rs); }
    while (used > NODE_BUDGET && rowSecs.length) used -= countNodes(rowSecs.pop());
    rowSecs.forEach((rs) => children.push(...rs));
    children.push(...tail);
  }
  // Con "immersive" Kino no dibuja barra (ni fondo ni divisor): cabecera propia con el mismo fondo que la página; Kino pone su Close flotante arriba a la derecha (hueco ~56dp).
  // Sin "immersive" queda la barra fusionada (leading obligatorio), sin divisor.
  const body = { type: "SingleChildScrollView", gap: 24, padding: { bottom: 24 }, children };
  if (immersive) {
    body.padding = { bottom: SPACING.find((v) => v >= (insets.bottom || 0) + 24) || 48 };
    const top = SPACING.find((v) => v >= (insets.top || 0) + 8) || 48;
    children.unshift({ type: "Row", key: "header", crossAxisAlignment: "center", gap: 8, padding: { top, start: 16, end: 48 }, children: [
      { ...brand, flex: 1 }, round(search), { type: "Column", w: 16, children: [] }] });
    return { type: "Scaffold", immersive: true, body };
  }
  return { type: "Scaffold", appBar: { type: "AppBar", mergeWithKinoBar: true, dense: true, divider: false, title: brand, leading: closeBtn, actions: [search] }, body };
}

/** El momento a pintar y sus datos, o null: sin momentos.json (o sin el catálogo de hoy) se pinta el Inicio de siempre. */
function momentWhen(state) {
  if (state.homeError || !Array.isArray(state.home) || !state.home.length) return null;
  const date = new Date(), current = momentAt(date.getHours()); // hora local del aparato
  const chosen = MOMENTS.includes(state.moment) ? state.moment : current;
  const data = readMoment(chosen);
  return data ? { chosen, current, data, date } : null;
}

function momentsHome(state, when, { immersive, insets, device, search }) {
  const live = state.home.find(isLiveRow);
  const top = immersive ? insets.top || 0 : 0;
  const header = immersive ? [{ type: "Row", key: "header", crossAxisAlignment: "center",
    padding: { top: SPACING.find((v) => v >= top + 8) || 48, bottom: 12, start: 16, end: 48 }, // end: el Close flotante de Kino
    children: [{ ...momentBrand(when.chosen), flex: 1 }, search, menuButton] }] : [];
  const [liveHead, liveList] = live ? liveNow(live) : [];
  const middle = [
    ...(askPin(device) && !homeBusy(state) ? [pinRow(LOGO)] : []),
    ...(live ? [{ ...liveHead, margin: { top: 16 } }, liveList] : [])];
  const body = momentPage({ ...when, header, top, middle, goTitle, hasLive: !!live, adults: adultsSupported(),
    bottom: immersive ? SPACING.find((v) => v >= (insets.bottom || 0) + 24) || 48 : 24,
    budget: (fixed) => ({ count: countNodes, max: NODE_BUDGET - countNodes(fixed) - 10 }) }); // 10: Scaffold, barra, Stack y fondos
  if (immersive) return { type: "Scaffold", immersive: true, body };
  return { type: "Scaffold", appBar: { type: "AppBar", mergeWithKinoBar: true, dense: true, divider: false, title: momentBrand(when.chosen), leading: closeBtn, actions: [search, menuButton] }, body };
}

// el fondo de un título para la cabecera de TV (focusData), corto porque el estado de Kino tope 64 KB: de TMDB solo "/<id>.jpg"
export const TMDB_BD = "https://image.tmdb.org/t/p/w780";
const bdOf = (u) => (typeof u !== "string" ? undefined : u.startsWith(TMDB_BD + "/") ? u.slice(TMDB_BD.length) : u.length <= 120 ? u : undefined); // shortcut: un fondo que no es de TMDB y es largo no se guarda

// el logo del título para la cabecera de TV: solo la ruta TMDB ("/x.png"), de la cache de logos
const lgOf = (i) => { const p = i.lg || cachedLogo(i.id); return i.kind !== "live" && typeof p === "string" && p ? { lg: p } : {}; };

// El estado tiene tope de 64 KB y ~180 títulos: cada uno se guarda compacto y screen() lo rearma igual antes de dibujar. Póster TMDB
// w342 como "/<id>.jpg"; el ref "v:<id>:<1 película|0 serie>" se omite cuando se deduce; en vivo, el póster que repite el escudo.
const TMDB_PS = "https://image.tmdb.org/t/p/w342";
const vRef = (i) => `v:${i.id}:${i.kind === "series" ? 0 : 1}`;
const crestOf = (i) => i.crestB || i.crestA || "";
export function packItem(i) {
  const { ref, poster, ...o } = i;
  if (ref !== undefined && (i.kind === "live" || ref !== vRef(i))) o.ref = ref;
  if (poster !== undefined && !(i.kind === "live" && poster === crestOf(i) && poster.startsWith("https://")))
    o.poster = typeof poster === "string" && poster.startsWith(TMDB_PS + "/") ? poster.slice(TMDB_PS.length) : poster;
  return o;
}
// Supuestos del rearmado: un póster que empieza con "/" solo pudo salir de recortar TMDB w342 (los del portal y los escudos
// son siempre "https://", catalog.https()); un título VOD sin ref es uno cuyo ref era exactamente vRef (okItem y el portal
// siempre dan ref); un partido sin póster con escudo https es uno cuyo póster era ese escudo (epgItems: crestB || crestA).
export function unpackItem(i) {
  const o = { ...i };
  if (o.ref === undefined && i.kind !== "live") o.ref = vRef(i);
  if (typeof o.poster === "string" && o.poster.startsWith("/")) o.poster = TMDB_PS + o.poster;
  if (o.poster === undefined && i.kind === "live" && crestOf(i).startsWith("https://")) o.poster = crestOf(i);
  return o;
}
const mapItems = (rows, f) => (Array.isArray(rows) ? rows.map((r) => (r && Array.isArray(r.items) ? { ...r, items: r.items.map(f) } : r)) : rows);
const mapList = (l, f) => (Array.isArray(l) ? l.map(f) : l);
// destacado: solo lo que dibujan el carrusel del teléfono (backdrop || poster) y la cabecera de TV; ids para buscar su logo (logoRound)
const slimFeat = (f) => packItem({ id: f.id, ref: f.ref, title: f.title, kind: f.kind, year: f.year, ...(f.score ? { score: f.score } : {}), genre: f.genre,
  backdrop: f.backdrop, ...(f.backdrop ? {} : { poster: f.poster }), ...(f.ids ? { ids: f.ids } : {}), ...(f.lg ? { lg: f.lg } : {}) });

export function slimHome(rows) {
  const pick = (r, key) => r.items.find((i) => i[key]);
  const anyBackdrop = rows.some((r) => pick(r, "backdrop"));
  const featured = [];
  for (const r of rows) {
    const key = anyBackdrop ? "backdrop" : "poster";
    const i = r.items.find((x) => x[key] && !featured.some((f) => f.id === x.id));
    if (i && featured.length < 5) {
      featured.push({ id: i.id, ref: i.ref, title: i.title, kind: i.kind, year: i.year, ...(i.score ? { score: i.score } : {}),
        backdrop: anyBackdrop ? i.backdropLarge || i.backdrop : i.poster, genre: r.title, ...lgOf(i) });
    }
  }
  return {
    featured: featured.map(packItem),
    home: rows.map((r) => ({
      id: r.id, title: r.title, titleEn: r.titleEn || r.title, ref: r.ref,
      img: (pick(r, "backdrop") || pick(r, "poster") || {})[pick(r, "backdrop") ? "backdrop" : "poster"] || "",
      items: r.items.slice(0, 15).map((i) => ({ id: i.id, ref: i.ref, title: i.title, kind: i.kind, poster: i.poster, year: i.year,
        ...(i.kind === "series" && i.backdrop ? { backdrop: i.backdrop } : {}),
        ...lgOf(i),
        ...(/^tt\d{5,10}$/.test(i.ids?.imdb) ? { ids: { imdb: i.ids.imdb } } : {}), // para trailer(): IMDb sin red
        ...(bdOf(i.backdrop) ? { bd: bdOf(i.backdrop) } : {}), // el fondo de la cabecera de TV al enfocar; las tarjetas no lo usan
        ...(i.kind === "live" ? { teamA: i.teamA, teamB: i.teamB, crestA: i.crestA, crestB: i.crestB, league: i.league, start: i.start } : {}) })).map(packItem),
    })),
  };
}

const MAX_ART = 40, BATCH = 6;

const paint = (i, a, hero) => {
  if (a.title) i.title = esTitle(i.title, a.title);
  if (a.poster) i.poster = a.poster;
  if (a.backdrop) i.backdrop = hero ? a.backdropLarge : a.backdrop;
  if (a.backdropLarge) i.backdropLarge = a.backdropLarge;
};

/**
 * Best-effort: TMDB art (poster 2:3, backdrop 16:9) over the portal's, in the item copies given; misses keep the portal image.
 * Matching (tmdb.artRaw): IMDb id (`ids.imdb`) when the item has one, else cleaned title + year (+ kind movie/tv); with no year
 * only an exact title counts. Cached in kino.storage (artCache): what is known paints at once and costs no call; the rest is
 * looked up in batches of 6, at most MAX_ART calls and until `deadline`. A TMDB failure is never remembered as "no match".
 */
export async function enrichArt(rows, feat, tmdb = makeTmdb(), deadline = Date.now() + 9000, maxFresh = MAX_ART) {
  const seen = new Set(), todo = [];
  const add = (i, hero) => { if (i && i.id && i.kind !== "live" && !seen.has(i.id)) { seen.add(i.id); todo.push({ i, hero }); } };
  feat.forEach((i) => add(i, true));
  rows.forEach((r) => add(r.items.find((i) => i.backdrop) || r.items.find((i) => i.poster), false));
  rows.forEach((r) => r.items.forEach((i) => add(i, false)));
  const fresh = [];
  for (const e of todo) {
    const c = cachedArt(e.i.id);
    if (c === undefined) fresh.push(e); else if (c) paint(e.i, c, e.hero);
  }
  let dirty = false, answered = 0;
  const cap = fresh.slice(0, maxFresh);
  for (let n = 0; n < cap.length && deadline - Date.now() > 2000; n += BATCH) {
    await Promise.all(cap.slice(n, n + BATCH).map(async ({ i, hero }) => {
      const a = await (tmdb.artRaw || tmdb.art).call(tmdb, { title: i.title, year: i.year, kind: i.kind, imdb: i.ids && i.ids.imdb }, deadline).catch(() => undefined);
      if (a === undefined) return; // TMDB no respondió: se reintenta en la próxima carga
      answered++; rememberArt(i.id, a); dirty = true;
      if (a) paint(i, a, hero);
    }));
  }
  if (dirty) saveArt();
  return fresh.length - answered; // títulos que TMDB aún no contestó (rechazo, tiempo o tope de la ronda)
}

// Kino deja 20 consultas TMDB cada 10 s por plugin con su clave (más, y las rechaza: rate_limited). Una ronda busca a lo sumo 8
// títulos nuevos (1 o 2 consultas cada uno); lo que quede sin respuesta se reintenta 10 s después, hasta 6 rondas.
const TMDB_PER_ROUND = 8, TMDB_WINDOW_MS = 10000, ENRICH_ROUNDS = 6;
async function enrichRound(state, key, p) {
  const list = state[key];
  if (!Array.isArray(list) || !list.length) return { state: { [p + "Pending"]: false } };
  if (state[p + "At"] && Date.now() - state[p + "At"] < TMDB_WINDOW_MS) return null; // el tic sigue cada 1,2 s: espera la ventana
  const items = list.map((i) => ({ ...i }));
  const left = await enrichArt([{ items }], [], undefined, Date.now() + 9000, TMDB_PER_ROUND).catch(() => 0);
  const round = (state[p + "Round"] || 0) + 1, more = left > 0 && round < ENRICH_ROUNDS;
  return { state: { [key]: fitList(state, key, items), [p + "Pending"]: more, [p + "Round"]: more ? round : 0, [p + "At"]: more ? Date.now() : 0 } };
}
// Logos del título (TV con caps focusLogo): tic de fondo "logoEnrich", mismas rondas que enrichRound. Solo el home de la TV: los
// destacados y las filas. El id de TMDB sale de la cache de arte (se busca si falta); lo ya cacheado se pinta sin consultas.
export async function logoRound(state, tmdb = makeTmdb()) {
  const p = "logoEnrich", home = state.home;
  if (!Array.isArray(home) || !home.length) return { state: { [p + "Pending"]: false } };
  if (state[p + "At"] && Date.now() - state[p + "At"] < TMDB_WINDOW_MS) return null;
  const seen = new Set(), todo = [];
  const add = (i) => { if (i && i.id && i.kind !== "live" && !seen.has(i.id)) { seen.add(i.id); if (cachedLogo(i.id) === undefined) todo.push(i); } };
  (Array.isArray(state.featured) ? state.featured : []).forEach(add);
  home.forEach((r) => add(r.items && r.items[0]));
  home.forEach((r) => (r.items || []).forEach(add));
  const deadline = Date.now() + 9000, cap = todo.slice(0, TMDB_PER_ROUND);
  let answered = 0;
  await Promise.all(cap.map(async (i) => {
    try {
      let id = (cachedArt(i.id) || {}).tmdbId;
      if (!id) {
        const a = await tmdb.artRaw({ title: i.title, year: i.year, kind: i.kind, imdb: i.ids && i.ids.imdb }, deadline);
        if (a === undefined) return;
        rememberArt(i.id, a);
        id = a && a.tmdbId;
      }
      const l = id ? await tmdb.logo({ tmdbId: id, kind: i.kind }, deadline) : null;
      if (l === undefined) return;
      answered++; rememberLogo(i.id, l);
    } catch (_) { /* se reintenta en la próxima ronda */ }
  }));
  if (answered) { saveLogos(); saveArt(); }
  const paint = (i) => ({ ...i, ...lgOf(i) });
  const round = (state[p + "Round"] || 0) + 1, left = cap.length - answered + (todo.length - cap.length), more = left > 0 && round < ENRICH_ROUNDS;
  return { state: {
    home: home.map((r) => ({ ...r, items: (r.items || []).map(paint) })),
    ...(Array.isArray(state.featured) ? { featured: state.featured.map(paint) } : {}),
    [p + "Pending"]: more, [p + "Round"]: more ? round : 0, [p + "At"]: more ? Date.now() : 0 } };
}
const ENRICH_RESET = (p) => ({ [p + "Round"]: 0, [p + "At"]: 0 });


let rng = Math.random;
export const setShuffleRng = (f) => { rng = typeof f === "function" ? f : Math.random; }; // inyectable para tests

// Orden de presentación de las filas VOD (no la de en vivo): Fisher–Yates por carga (open/retry); con `prev` (state.home) se
// conserva el orden ya mostrado, emparejando por id, para que los tics de enriquecido no hagan saltar las tarjetas.
export function orderRows(rows, prev) {
  const before = new Map((Array.isArray(prev) ? prev : []).map((r) => [r.id, new Map(r.items.map((i, n) => [i.id, n]))]));
  return rows.map((r) => {
    if (isLiveRow(r)) return r;
    const items = r.items.slice(), pos = before.get(r.id);
    if (pos) items.sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 1e9) - (pos.has(b.id) ? pos.get(b.id) : 1e9));
    else for (let n = items.length - 1; n > 0; n--) { const k = Math.floor(rng() * (n + 1)); [items[n], items[k]] = [items[k], items[n]]; }
    return { ...r, items };
  });
}

// `hc` = home pre-generado ya validado (fetchHomeCache): se pinta sin tocar el portal; sin él, el flujo de siempre.
async function loadHome(deadline = Date.now() + 15000, enrich = true, prev = null, hc = null) {
  try {
    if (hc) {
      const rows = orderRows(hc.rows.map((r) => ({ ...r, items: r.items.map((i) => ({ ...i })) })), prev);
      const s = slimHome(rows);
      return { ...s, ...(hc.featured.length ? { featured: hc.featured.map((f) => slimFeat({ ...f, ...lgOf(f) })) } : {}), homeError: null, fromCache: true };
    }
    const [rows0, feat0] = await Promise.all([home(), featured().catch(() => [])]);
    const rows = orderRows(rows0.map((r) => ({ ...r, items: r.items.map((i) => ({ ...i })) })), prev);
    const feat = feat0.map((i) => ({ ...i }));
    // getRecommends no trae nota: se toma de la misma película si está en las filas del home.
    const scores = new Map(rows.flatMap((r) => r.items).filter((i) => i.score).map((i) => [i.id, i.score]));
    for (const f of feat) if (!f.score && scores.has(f.id)) f.score = scores.get(f.id);
    if (enrich) await enrichArt(rows, feat, undefined, deadline).catch(() => {});
    const s = slimHome(rows);
    feat.forEach((f) => Object.assign(f, lgOf(f)));
    return { ...s, ...(feat.length ? { featured: feat.map(slimFeat) } : {}), homeError: null, fromCache: false };
  }
  catch (e) { return { home: null, featured: null, fromCache: false, homeError: errorText(e), homeErrStatus: Number(e && e.status) || 0 }; }
}

function settingsPage(a) {
  if (a.relay) {
    return page(bar("Configuración", "Settings", backBtn), [
      { type: "MaterialBanner", role: "info", title: "Modo alterno activo", titleEn: "Alternate mode active",
        text: "Oleada TV está usando el servidor alterno. Volverá al modo normal automáticamente.", textEn: "Oleada TV is using the alternate server. It will return to normal mode automatically." },
      t("Oleada TV · plugin de Kino", "Oleada TV · Kino plugin", { style: "caption", color: "muted", textAlign: "center" }),
    ]);
  }
  const until = fmtPortalDay(a.memberUntil);
  const days = a.remainingDays;
  const membershipCard = days != null && days > 0
    ? { type: "Card", key: "membership", radius: "large", background: "surface", children: [
        { type: "Column", padding: 16, gap: 12, children: [
          { type: "Row", mainAxisAlignment: "spaceBetween", children: [
            t("Prueba gratis", "Free trial", { style: "caption", color: "muted" }),
            ...(until ? [t("hasta el " + until, "until " + until, { style: "caption", color: "muted" })] : []),
          ] },
          { type: "Row", crossAxisAlignment: "end", gap: 8, children: [
            t(String(days), String(days), { style: "hero", bold: true }),
            t("días restantes", "days left", { color: "muted" }),
          ] },
          { type: "LinearProgressIndicator", key: "trialbar", value: Math.max(0, Math.min(1, days / 3)) },
        ] },
      ] }
    : { type: "MaterialBanner", role: "warning", title: "Prueba vencida", titleEn: "Trial expired",
        text: "Se acabaron los 3 días de esta sesión.", textEn: "This session's 3 days are over." };
  const children = [
    { type: "Card", key: "account", radius: "large", background: "surface", children: [
      { type: "Row", padding: 16, gap: 12, crossAxisAlignment: "center", children: [
        { type: "Image", key: "avatar", url: LOGO, aspect: "1:1", w: 48, h: 48, radius: "full", fit: "cover", alt: "", altEn: "" },
        { type: "Column", gap: 4, flex: 1, children: [
          t("Sesión anónima", "Anonymous session", { bold: true }),
          t("Oleada TV", "Oleada TV", { style: "caption", color: "muted" }),
        ] },
      ] },
    ] },
    membershipCard,
  ];
  children.push(t("Oleada TV · plugin de Kino", "Oleada TV · Kino plugin", { style: "caption", color: "muted", textAlign: "center" }));
  return page(bar("Configuración", "Settings", backBtn), children);
}

// ── Filtrar ──

const FACETS = [
  { id: "tags", es: "Género", en: "Genre", list: (f) => f.genres },
  { id: "originalCountry", es: "País", en: "Country", list: (f) => f.countries },
  { id: "year", es: "Año", en: "Year", list: (f) => f.years },
  { id: "audio", es: "Audio", en: "Audio", list: (f) => f.audios.map((a) => a.key) },
];
const NO_FILTER = { tags: "", year: "", audio: "", originalCountry: "" };
const facetLabel = (f, facets, v) => (!v ? "Todos" : f.id === "audio" ? (facets.audios.find((a) => a.key === v) || { value: v }).value : v);

function filterBody(state, columns = 3) {
  const filter = { columnId: DEFAULT_SECTION, ...NO_FILTER, ...(state.filter || {}) };
  const facets = state.filterFacets;
  const sections = state.filterSections || [];
  const body = [];
  if (state.filterError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo filtrar", titleEn: "Could not filter", text: state.filterError });
  body.push({ type: "SingleChildScrollView", key: "fsections", direction: "horizontal", gap: 8, children: sections.map((s) => ({
    type: s.id === filter.columnId ? "ElevatedButton" : "TextButton", key: "sec-" + s.id, labelText: s.name, labelTextEn: s.name,
    onPressed: { event: "setSection", arg: String(s.id) } })) });
  if (facets && !(state.account && state.account.relay)) { // modo alterno: sin facetas (el relay no filtra)
    body.push({ type: "GridView", key: "ffacets", columns: 2, gap: 8, children: FACETS.map((f) => ({
      type: "Card", key: "facet-" + f.id, radius: "large", background: "surfaceVariant", onTap: { event: "pickFacet", arg: f.id },
      children: [{ type: "Column", padding: 12, gap: 2, children: [
        t(f.es, f.en, { style: "caption", color: "muted" }),
        t(facetLabel(f, facets, filter[f.id]), facetLabel(f, facets, filter[f.id]), { bold: true, maxLines: 1 })] }] })) });
    if (FACETS.some((f) => filter[f.id])) body.push({ type: "TextButton", key: "fclear", icon: "close", labelText: "Limpiar filtros", labelTextEn: "Clear filters", onPressed: "clearFilter" });
  }
  const res = state.filterResults;
  if (!res) body.push({ type: "Skeleton", key: "fload", lines: 4 });
  else if (!res.length) body.push(t("Sin resultados con estos filtros", "No results for these filters", { color: "muted" }));
  else {
    const n = `${state.filterTotal || res.length} títulos`;
    body.push(t(n, n.replace("títulos", "titles"), { style: "caption", color: "muted" }));
    body.push({ type: "titleGrid", key: "fres", items: res, columns }); // shortcut: solo la primera página (48), sin "ver más"
  }
  return body;
}

function filterPage(state) {
  const res = state.filterResults;
  const body = filterBody(state);
  const fTree = page(bar("Filtrar", "Filter", backBtn), body);
  if (state.filterEnrichPending && Array.isArray(res) && res.length) fTree.every = { ms: 1200, event: "filterEnrich" }; // enriquecido TMDB de fondo
  return fTree;
}

function filterPickPage(state, facetId) {
  const f = FACETS.find((x) => x.id === facetId);
  const facets = state.filterFacets;
  if (!f || !facets) return null;
  const cur = (state.filter || {})[f.id] || "";
  const opt = (v) => {
    const label = facetLabel(f, facets, v);
    return { type: "Card", key: "opt-" + (v || "all"), radius: "large", background: v === cur ? "primary" : "surfaceVariant",
      onTap: { event: "setFilter", arg: v }, children: [{ type: "Column", padding: 12, children: [t(label, label, { bold: v === cur, maxLines: 1 })] }] };
  };
  return page(bar(f.es, f.en, backBtn), [{ type: "GridView", key: "fopts", columns: 2, gap: 8, children: ["", ...f.list(facets)].map(opt) }]);
}

async function runFilter(filter) {
  try {
    const r = await filterResults({ ...filter, language: "es" });
    // Pósters TMDB: lazy por tic de fondo (filterEnrich); enriquecer inline hace que Kino corte por lento. Lo cacheado se pinta ya.
    const items = r.items.map((i) => ({ ...i }));
    await enrichArt([{ items }], [], { artRaw: async () => undefined }).catch(() => {});
    return { filter, filterResults: items, filterTotal: r.total, filterError: null, filterEnrichPending: items.length > 0, ...ENRICH_RESET("filterEnrich") };
  } catch (e) { return { filter, filterResults: [], filterTotal: 0, filterError: errorText(e) }; }
}

// ── Adulto +18 ──

function adultPage(state) {
  if (!adultsOpen()) return adultLockedPage();
  const cats = state.adultCats;
  const body = [];
  if (state.adultError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar", titleEn: "Could not load", text: state.adultError });
  body.push({ type: "textInput", key: "adultq", label: "Buscar en +18", hint: "Buscar en +18", onSubmit: "adultSearch" });
  const found = state.adultSearchItems;
  if (Array.isArray(found)) {
    body.push({ type: "TextButton", key: "aclear", icon: "close", labelText: "Limpiar búsqueda", labelTextEn: "Clear search", onPressed: "adultClear" });
    body.push(found.length ? { type: "titleGrid", key: "asearch", items: found, columns: 3 } : t("Sin resultados", "No results", { color: "muted" }));
  } else if (!cats) body.push({ type: "Skeleton", key: "aload", lines: 4 });
  else body.push({ type: "GridView", key: "acats", columns: 2, gap: 8, children: cats.map((c) => {
    const label = t(c.name, c.name, { style: "h4", bold: true, maxLines: 2, positioned: { left: 12, right: 12, bottom: 10 } });
    const kids = c.poster
      ? [{ type: "Image", url: c.poster, fit: "cover", alt: c.name, altEn: c.name, positioned: { left: 0, top: 0, right: 0, bottom: 0 } },
         { type: "Column", background: "surface", opacity: 0.6, children: [], positioned: { left: 0, top: 0, right: 0, bottom: 0 } }, label]
      : [label];
    return { type: "Card", key: "acat-" + c.id, flush: true, radius: "large", background: "surfaceVariant",
      onTap: { event: "openAdultCat", arg: c.id }, children: [{ type: "Stack", h: 96, children: kids }] };
  }) });
  const out = page(bar("Adulto +18", "Adult +18", backBtn), body);
  if (!cats && !Array.isArray(found)) out.every = { ms: 1000, event: "adultLoad" }; // recién desbloqueado (Kino redibujó): llegan solas
  return out;
}

function adultCatPage(state, id, device) {
  if (!adultsOpen()) return adultLockedPage();
  const cat = (state.adultCats || []).find((c) => c.id === id) || { name: "Adulto +18" };
  const items = state.adultItems;
  const body = [];
  if (state.adultError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar", titleEn: "Could not load", text: state.adultError });
  if (!items) body.push({ type: "Skeleton", key: "aiload", lines: 4 });
  else if (!items.length) body.push(t("Sin títulos", "No titles", { color: "muted" }));
  else body.push({ type: "titleGrid", key: "adult-" + id, items, columns: device === "tv" ? 6 : 3, flex: 1 });
  return (items && items.length ? gridPage : page)(bar(cat.name, cat.name, backBtn), body);
}

// +18: lo gobierna el bloqueo nativo de Kino (src/adultGate.js). La marca "oltv:adultOk" (el desbloqueo sin código de 0.6.29 y
// antes) se borra; el ajuste "parental" de 0.6.30/0.6.31 ya no existe.
const OLD_ADULT_FLAG = "oltv:adultOk";
const forgetOldUnlock = () => { try { globalThis.kino?.storage?.remove?.(OLD_ADULT_FLAG); } catch (_) {} };
const UNLOCK = { go: { adultUnlock: true } }; // abre el pedido de código +18 nativo de Kino (solo desde un toque de la persona)
/** La sección +18 con el contenido bloqueado en Kino: el aviso y "Desbloquear" (el código de Kino); al aceptarlo Kino redibuja. */
function adultLockedPage() {
  return page(bar("Adulto +18", "Adult +18", backBtn), [
    { type: "MaterialBanner", key: "adultLocked", role: "info", title: "Contenido +18 bloqueado", titleEn: "18+ content locked",
      text: "Desbloquéalo con el código +18 de Kino para entrar.", textEn: "Unlock it with Kino's 18+ code to enter." },
    { type: "ElevatedButton", key: "adultUnlockBtn", icon: "lock", labelText: "Desbloquear", labelTextEn: "Unlock", onPressed: UNLOCK },
  ]);
}

// ── Routing ──

// Mientras la bienvenida está a la vista (o ya se entró y falta carga), el tic "bgLoad" carga el home de fondo.
export async function screen(args) {
  noteAdults(args);
  const st = args.state;
  const tree = await screenTree(st ? { ...args, state: { ...st, home: mapItems(st.home, unpackItem), featured: mapList(st.featured, unpackItem) } } : args);
  if (args.state && args.state.bgLoad && tree && !tree.every) tree.every = { ms: 1200, event: "bgLoad" };
  return tree;
}

async function screenTree({ state, route, caps, insets, device, size }) {
  if (route && route.name === "settings" && state.account) return settingsPage(state.account);
  if (route && route.name === "filtrar" && state.account) return filterPage(state);
  if (route && route.name === "filterPick" && state.account) {
    const p = filterPickPage(state, route.params && route.params.facet);
    if (p) return p;
  }
  if (route && route.name === "adultos" && state.account) return adultPage(state);
  if (route && route.name === "adultos-cat" && state.account) return adultCatPage(state, route.params && route.params.id, device);
  if (route && route.name === "category" && Array.isArray(state.home)) {
    const id = route.params && route.params.id;
    const row = state.home.find((r) => r.id === id);
    const head = row ? [row.title, row.titleEn || row.title] : ["", ""];
    if (state.catId === id) { // browse real paginado (openGenre/catMore)
      const body = [];
      if (state.catError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar", titleEn: "Could not load", text: state.catError });
      if (state.catItems == null) body.push({ type: "Skeleton", key: "catload", lines: 4 });
      else if (!state.catItems.length) body.push(t("Sin títulos", "No titles", { color: "muted" }));
      else body.push({ type: "titleGrid", key: "cat-" + id, items: state.catItems, columns: device === "tv" ? 6 : 3, flex: 1, onEndReached: { event: "catMore" }, loadingMore: !!state.catLoading, done: !state.catNext });
      if (state.catNext && state.catItems && state.catItems.length) body.push({ type: "Text", key: "catMoreHint", text: "Cargando más contenido…", textEn: "Loading more…", style: "caption", color: "muted", textAlign: "center" }); // aviso: la página siguiente llega sola al bajar (onEndReached)
      const catTree = (Array.isArray(state.catItems) && state.catItems.length ? gridPage : page)(bar(head[0], head[1], backBtn), body);
      if (state.catEnrichPending && Array.isArray(state.catItems) && state.catItems.length) catTree.every = { ms: 1200, event: "catEnrich" }; // enriquecido TMDB de fondo
      return catTree;
    }
    if (row) return page(bar(head[0], head[1], backBtn), // fallback: sin ref (fila en vivo) o datos viejos
      [{ type: "titleGrid", key: "cat-" + row.id, items: row.items, columns: 3 }]);
  }
  if (state.welcomed === false && (!route || route.name === "main")) return paywallView({ device, caps, insets, size, busy: !state.ready || !!state.bgLoad }); // Ingresar "ocupado" (spinner de Kino, sin pulsar) hasta que el home esté listo // una sola vez; los errores salen tras "Ingresar"
  // primera vez: la bienvenida desde el primer cuadro (no espera la clave ni la credencial del "open", ~4 s en el TV)
  if (!state.ready && state.welcomed === undefined && !isWelcomed() && (!route || route.name === "main")) return paywallView({ device, caps, insets, size, busy: true });
  if (state.constsError) return constsPage(state.constsError);
  if (!state.ready) return page(bar("Oleada TV", "Oleada TV", closeBtn), [{ type: "Skeleton", key: "loading", lines: 4 }]);
  if (state.loadError) {
    return page(bar("Oleada TV", "Oleada TV", closeBtn), [
      { type: "MaterialBanner", role: "error", title: "Sin conexión con Oleada TV", titleEn: "Cannot reach Oleada TV", text: state.loadError },
      { type: "ElevatedButton", key: "retry", icon: "refresh", labelText: "Reintentar", labelTextEn: "Retry", onPressed: "retry" },
    ]);
  }
  if (!state.account) return page(bar("Oleada TV", "Oleada TV", closeBtn), [{ type: "Skeleton", key: "loading", lines: 4 }]);
  const capList = Array.isArray(caps) ? caps : [];
  const phone = () => homePage(state, capList, insets || {}, device);
  // En la TV (solo ahí): el menú de texto + inicio con foco / secciones (src/tv); el teléfono dibuja lo de siempre.
  const tvWhen = device === "tv" ? momentWhen(state) : null;
  const momentsTv = tvWhen && (() => {
    const live = state.home.find(isLiveRow);
    return momentTvView({ caps: capList, moment: state.moment }, { ...tvWhen, live: live && live.items.map(liveCard), liveTitle: live && liveTitle(live.items) });
  });
  const tree = device === "tv" ? tvView({ device, caps: capList, insets, state }, { liveCard, filterBody, homeFallback: phone, momentsTv }) : phone();
  if (tree.every) { /* la sección de la TV ya trae su tic (enriquecido del filtro) */ }
  else if (state.livePending) tree.every = { ms: 1500, event: "liveLoad" }; // "En vivo ahora" después del home pre-generado
  else if (state.homeRefreshPending && state.ready && Array.isArray(state.home)) tree.every = { ms: 1500, event: "homeRefresh" }; // snapshot viejo: home fresco de fondo
  else if (state.enrichPending) tree.every = { ms: 1500, event: "enrich" }; // dispara el enriquecido TMDB de fondo una vez
  else if (state.momentsPending && Array.isArray(state.home)) tree.every = { ms: 1500, event: "momentsLoad" }; // momentos.json falta o tiene >= 2 h
  else if (device === "tv" && !momentsTv && capList.includes("focusLogo") && capList.includes("focusDetails") && state.logoEnrichPending !== false && (!state.section || state.section === "home") && Array.isArray(state.home) && state.home.length) tree.every = { ms: 1200, event: "logoEnrich" }; // logos del título de fondo
  return tree;
}

const CONSTS_MSG = {
  not_member: ["Oleada TV solo funciona para miembros del grupo de Kino en Telegram.", "Oleada TV only works for members of Kino's Telegram group."],
  not_available: ["Valida tu Telegram en Kino para activar Oleada TV.", "Validate your Telegram in Kino to activate Oleada TV."],
  region: ["Oleada TV no está disponible en tu región.", "Oleada TV is not available in your region."],
  update_kino: ["Actualiza Kino para seguir usando Oleada TV.", "Update Kino to keep using Oleada TV."],
  session_expired: ["La sesión venció. Pulsa Reintentar para reconectarte.", "The session expired. Tap Retry to reconnect."],
};
function constsPage(code) {
  const m = CONSTS_MSG[code] || ["No se pudo activar Oleada TV. Reintenta.", "Could not activate Oleada TV. Retry."];
  return page(bar("Oleada TV", "Oleada TV", closeBtn), [
    { type: "MaterialBanner", role: "warning", title: "Oleada TV no está activo", titleEn: "Oleada TV is not active", text: m[0], textEn: m[1] },
    { type: "ElevatedButton", key: "retry", icon: "refresh", labelText: "Reintentar", labelTextEn: "Retry", onPressed: "retry" },
  ]);
}

function errorText(e) {
  if (e && e.relayOnly) return lang() === "en" ? "This section isn't available in alternate mode." : "Esta sección no está disponible en el modo alterno.";
  if (e && typeof e.userMessage === "string" && e.userMessage) return e.userMessage; // errores del relay (ya en español)
  if (e instanceof PortalError) return "El portal respondió: " + String(e.message || "error");
  return "No se pudo conectar con Oleada TV. Revisa tu internet e inténtalo otra vez.";
}

// Bloqueo del modo relay (código de CONSTS_MSG) o "": miembro del grupo, Kino viejo, sin Bearer, región (451), sesión (401).
async function relayBlock(hint, homeStatus = 0) {
  if (notMemberActive()) return "not_member";
  if (kinoTooOld()) return "update_kino";
  if (homeStatus === 451) return "region";
  if (homeStatus === 401) return "session_expired";
  if (!(await currentBearer())) {
    const b = hint || "unavailable";
    if (b === "unavailable") clearRelayMode(); // el relay no anda sin Bearer: la próxima apertura vuelve a probar el directo
    return b;
  }
  return "";
}

// Snapshot del home ya armado (salida de slimHome) en kino.storage: el open lo usa siempre, sin bajar ni armar el catálogo;
// con >= 2 h (el generador refresca cada 2 h) deja homeRefreshPending y el tic "homeRefresh" lo renueva de fondo.
const HOME_SNAP_KEY = "homeSnap", HOME_SNAP_TTL_MS = 2 * 3600 * 1000, HOME_SNAP_MAX = 80 * 1024; // tope total del storage del plugin: 256 KB
function readHomeSnap() {
  try {
    const raw = globalThis.kino.storage.get(HOME_SNAP_KEY);
    const s = typeof raw === "string" ? JSON.parse(raw) : raw;
    return (s.v === 1 || s.v === 2) && Number.isFinite(s.at) && Array.isArray(s.home) && s.home.length && Array.isArray(s.featured)
      ? { ...s, home: mapItems(s.home, packItem), featured: s.featured.map(slimFeat) } : null; // v1 (0.6.23 y antes): URLs y refs enteros, se compacta; v2 ya viene compacto
  } catch (_) { return null; }
}
/** IMDb de un título del snapshot del home en storage (sin red, sin importar su edad), o null. */
export function snapImdb(contentId) {
  const sn = readHomeSnap();
  if (!sn) return null;
  const all = [...sn.featured, ...sn.home.flatMap((r) => r.items || [])];
  const f = all.find((i) => i && i.id === contentId && /^tt\d{5,10}$/.test(i.ids?.imdb));
  return f ? f.ids.imdb : null;
}
function writeHomeSnap(h) {
  try {
    if (!Array.isArray(h.home) || !h.home.length) return;
    const txt = JSON.stringify({ v: 2, at: Date.now(), home: h.home, featured: h.featured || [] });
    if (txt.length <= HOME_SNAP_MAX) globalThis.kino.storage.set(HOME_SNAP_KEY, txt);
  } catch (_) { /* sin espacio: sin snapshot */ }
}

// Kino llama al home() del plugin al instalarlo ("Preparando…") y desde su pestaña Inicio, sin clave (vault) ni sesión. El
// catálogo pre-generado de GitHub no necesita clave: se baja ahí y queda como snapshot, así la primera apertura no lo descarga.
// Solo si no hay snapshot o tiene >= 2 h (el Inicio de Kino llama seguido). Nunca lanza.
export async function prefetchHomeSnap() {
  try {
    const sn = readHomeSnap();
    if (sn && Date.now() - sn.at < HOME_SNAP_TTL_MS) return false;
    const [hc] = await Promise.all([fetchHomeCache(), refreshMoments()]); // momentos.json queda listo para la primera apertura
    if (!hc) return false;
    const h = await loadHome(Date.now() + 8000, false, null, hc);
    if (h.homeError || !Array.isArray(h.home) || !h.home.length) return false;
    writeHomeSnap(h);
    return true;
  } catch (_) { return false; }
}

// snap: el open puede usar el snapshot del home; "retry" lo ignora.
// hint: el bloqueo del mint de esta apertura (código, promesa del código o función que lo saca: mint no lanzado); solo el
// modo relay lo espera, el directo nunca. direct: prueba el directo aunque el modo relay siga vigente (Reintentar).
async function load(hint, { snap = false, direct = false } = {}) {
  const deadline = Date.now() + 15000; // reloj único desde el arranque: activación + carga + enriquecido, con margen bajo los 20s de Kino
  try {
    const sn = snap ? readHomeSnap() : null;
    const [c, hc] = await Promise.all([connect({ direct }), sn ? null : fetchHomeCache()]); // el JSON baja en paralelo a la activación; el home no espera al portal
    const stale = !!sn && !(Date.now() - sn.at < HOME_SNAP_TTL_MS), pend = { homeRefreshPending: stale };
    const loadH = async () => (sn ? { home: sn.home, featured: sn.featured, homeError: null, fromCache: true } : loadHome(deadline, false, null, hc));
    const momentsPending = momentsStale(); // momentos.json se baja en un tic: el open no lo espera
    if (c.relay) { // modo alterno: catálogo por el backend (src/relay)
      const h = await (typeof hint === "function" ? hint() : hint); // el Bearer recién sacado (mint) antes de leerlo
      const pre = await relayBlock(h);
      if (pre) return { state: { ready: true, account: null, constsError: pre } };
      const home = await loadH();
      const post = await relayBlock(h, home.homeErrStatus);
      if (post) return { state: { ready: true, account: null, constsError: post } };
      if (!sn) writeHomeSnap(home);
      return { state: { ready: true, account: { relay: true }, ...home, ...pend, momentsPending, enrichPending: !home.fromCache && Array.isArray(home.home) && home.home.length > 0, livePending: !!home.fromCache && Array.isArray(home.home) && home.home.length > 0 } };
    }
    const sess = c.sess;
    // Dibujo rápido: imágenes del portal, sin TMDB. El enriquecido TMDB corre después en el tic de fondo "enrich".
    const home = await loadH();
    const ok = Array.isArray(home.home) && home.home.length > 0;
    if (ok && !sn) writeHomeSnap(home);
    return { state: { ready: true, account: sess.meta, ...home, ...pend, momentsPending, enrichPending: ok && !home.fromCache, livePending: ok && !!home.fromCache } };
  } catch (e) {
    return { state: { ready: true, account: null, loadError: errorText(e) } };
  }
}

// Tic de fondo (una vez): re-carga el home CON enriquecido TMDB y reemplaza el estado por imágenes livianas, sin bloquear el primer dibujado.
async function enrichTick(state = {}) {
  const r = await loadHome(Date.now() + 15000, true, state.home);
  if (r.homeError || !Array.isArray(r.home) || !r.home.length) return { state: { enrichPending: false } };
  writeHomeSnap(r); // el snapshot guarda el home ya con pósters TMDB: la próxima apertura sale enriquecida
  return { state: { ...r, enrichPending: false } };
}

// Tic de fondo (una vez): trae el live DESPUÉS del home, antepone la fila y la cachea en storage para el home() nativo.
async function liveTick(state = {}) {
  const done = { livePending: false };
  try {
    const t0 = Date.now();
    await getSession().catch(() => null); // medido aparte: la sesión (heartbeat/cookies) vs. la programación
    const t1 = Date.now();
    const live = (await fetchLive()).map((i) => ({ ...i, kind: "live" })).slice(0, 15);
    try { kino.log(`info: live: sesion ${t1 - t0} ms, programacion ${Date.now() - t1} ms, ${live.length} partidos`); } catch (_) { /* sin log */ }
    writeLiveCache(live);
    const row = liveRow(live);
    if (!row || !Array.isArray(state.home)) return { state: done };
    return { state: { ...done, home: [slimHome([row]).home[0], ...state.home.filter((r) => r.id !== row.id)] } };
  } catch (_) { return { state: done }; }
}

// Al abrir: la última fila "En vivo" guardada, si tiene < 15 min (más vieja podría mostrar partidos ya terminados), se pinta
// ya con el home; el tic liveLoad la reemplaza con la fresca.
const LIVE_SHOW_MS = 15 * 60 * 1000;
function withCachedLive(st) {
  if (!st || !st.livePending || !Array.isArray(st.home) || st.home.some((r) => r.id === "en-vivo-ahora")) return st;
  const row = liveRow(readLiveCache(LIVE_SHOW_MS));
  return row ? { ...st, home: [slimHome([row]).home[0], ...st.home] } : st;
}

// Tic de fondo (una vez): el snapshot que se pintó tenía >= 2 h; baja el home fresco y lo reemplaza (conserva la fila en vivo y no toca navegación).
async function homeRefreshTick(state = {}) {
  const off = { homeRefreshPending: false };
  try {
    const r = await loadHome(Date.now() + 15000, false, state.home, await fetchHomeCache());
    if (r.homeError || !Array.isArray(r.home) || !r.home.length) return { state: off };
    writeHomeSnap(r);
    const live = (Array.isArray(state.home) ? state.home : []).find(isLiveRow);
    return { state: { ...off, home: live ? [live, ...r.home.filter((x) => x.id !== live.id)] : r.home, featured: r.featured, fromCache: r.fromCache, enrichPending: !r.fromCache } };
  } catch (_) { return { state: off }; } // sin error visible: queda el snapshot
}

// Abre "Filtrar" con la sección `columnId` preseleccionada (reusa secciones/facetas ya cargadas).
async function openFilter(state, columnId) {
  const filter = { ...NO_FILTER, columnId };
  const [secs, facets, res] = await Promise.all([
    state.filterSections ? state.filterSections : filterSections().catch(() => []),
    state.filterFacets ? state.filterFacets : filterFacets().catch(() => null),
    runFilter(filter)]);
  return { route: { push: "filtrar" }, state: { ...res, filterSections: secs, filterFacets: facets || { genres: [], countries: [], years: [], audios: [] } } };
}

// Menú de la TV: "nav.<sección>" fija state.section; las de datos cargan lo suyo sin empujar ruta (reusan openFilter / openGenre).
const WORLD_COLUMN = Object.fromEntries(SECTIONS.filter((s) => s.columnId).map((s) => [s.id, s.columnId]));
async function navEvent(id, state) {
  const section = (st) => ({ state: { ...st, section: id } });
  if (WORLD_COLUMN[id]) {
    const { route, ...r } = await openFilter(state, WORLD_COLUMN[id]);
    const n = (r.state.filterResults || []).length;
    return section({ ...r.state, secPage: 1, secDone: n < PAGE_SIZE || n >= (r.state.filterTotal || 0) }); // paginación de los mundos de la TV
  }
  if (id === "explore") { const { route, ...r } = await openFilter(state, DEFAULT_SECTION); return section(r.state); }
  if (id === "live") {
    const r = await screenEvent({ name: "openGenre", arg: "en-vivo-ahora", state });
    return section(r && r.state); // sin ref (la fila en vivo): la vista cae a los ítems cacheados
  }
  return section({}); // home | menu
}

// Presupuesto del open (Kino corta a los 20 s): el mint termina a los 17 s del inicio; la recarga con constantes nuevas
// solo si el open lleva <= 8 s (una segunda carga más tarde se pasaría).
const OPEN_MINT_MS = 17000, RELOAD_LATE_MS = 8000;

// Último recurso del tope de 64 KB de Kino: si el estado (ya compacto) aún pasa STATE_BUDGET (el mismo de fitList), se quitan filas
// VOD del final: desaparecen del inicio (y de sus chips/géneros, que salen del mismo state.home) hasta la próxima carga. La fila en
// vivo y los destacados nunca. El home.json de hoy (12 filas) + 15 partidos queda en ~51 KB.
const utf8Len = (s) => { let n = 0; for (let k = 0; k < s.length; k++) { const c = s.charCodeAt(k); n += c < 0x80 ? 1 : c < 0x800 || (c >= 0xd800 && c <= 0xdfff) ? 2 : 3; } return n; };
export function fitHome(prev, out) {
  const st = out && out.state;
  if (!st || !Array.isArray(st.home)) return out;
  const len = (o) => utf8Len(JSON.stringify(o));
  const before = len({ ...prev, ...st });
  if (before <= STATE_BUDGET) return out;
  const home = st.home.slice();
  let size = before, n = 0;
  for (let k = home.length - 1; k >= 0 && size > STATE_BUDGET; k--) if (!isLiveRow(home[k])) { size -= len(home[k]) + 1; home.splice(k, 1); n++; }
  try { globalThis.kino.log(`info: tope del estado: ${n} filas quitadas del final (${before} -> ${size} B)`); } catch (_) { /* sin log */ }
  return { ...out, state: { ...st, home } };
}

export async function screenEvent(args) { noteAdults(args); return fitHome(args.state || {}, await onEvent(args)); }

async function onEvent({ name, value, arg, state = {}, route }) {
  if (name === "nav" && typeof value === "string") return screenEvent({ name: "nav." + value, arg, state, route });
  const nav = navSection(name);
  if (nav) return navEvent(nav, state);
  switch (name) {
    case "open":
    case "retry": {
      // kino.vault e identity solo responden en "open"/"retry" (llamada de la persona), nunca en un tic: van aquí.
      const welcomed = isWelcomed(), retry = name === "retry", t0 = Date.now();
      const rawBlob = () => { try { return JSON.stringify(globalThis.kino.storage.get("oltv:consts")); } catch (_) { return null; } };
      const done = (out) => { const w = isWelcomed(); return { ...out, state: { ...withCachedLive(out.state), welcomed: w, constsError: out.state.constsError || null, bgLoad: false, moment: null }, ...(w ? {} : { focus: "pwEnter" }) }; }; // se mira al terminar: Ingresar pudo pulsarse durante la carga // la TV abre con el foco en Ingresar, no en la X
      const failed = (o) => !!(o.state.loadError || o.state.homeError || o.state.constsError);
      // Con aportes apagados y en directo no se pide identity: load() lo saca solo si cae al relay (una vez por apertura).
      let lazy = null;
      const mint = () => lazy || (lazy = mintOnOpen({ force: retry, deadline: t0 + OPEN_MINT_MS }).then((m) => m.block));
      const wantMint = () => { try { return !!relayMode() || globalThis.kino.config.get("contributeSeeds") !== false; } catch (_) { return true; } };
      const minting = wantMint() ? mint() : null, hint = minting || mint;
      if (hasConsts()) {
        // Con constantes guardadas el home carga con ellas mientras el vault trae las nuevas (~2,6 s en el TV). El Bearer (mint)
        // corre a la vez: solo el modo relay lo espera dentro de load(); un backend colgado no atrasa el modo directo.
        const before = rawBlob();
        const skipVault = !retry && constsFresh(); // renovadas hace < 24 h: ni se pide el vault
        const [, out] = await Promise.all([skipVault ? null : refreshConsts(), load(hint, { snap: !retry, direct: retry }), minting]);
        if (failed(out) && skipVault && Date.now() - t0 <= RELOAD_LATE_MS) await refreshConsts(); // falló con las guardadas: ahora sí, por si cambiaron (tarde no: la recarga ya no correría)
        if (failed(out) && rawBlob() !== before && Date.now() - t0 <= RELOAD_LATE_MS) { resetSession(); return done(await load(hint, { snap: !retry, direct: true })); } // la carga usó constantes viejas: una vez con las nuevas
        return done(out);
      }
      // primera vez: la clave del vault y el Bearer del backend a la vez (el mint no usa las constantes)
      const r = await refreshConsts();
      if (!r.ok) { await minting; return { state: { ready: true, welcomed, account: null, constsError: r.code || "unavailable", bgLoad: false }, ...(welcomed ? {} : { focus: "pwEnter" }) }; }
      // sin bienvenida aún: la bienvenida ya se ve (screenTree) mientras esto carga el home detrás, sin esperar un tic
      const [out] = await Promise.all([load(hint, { snap: !retry, direct: retry }), minting]); // el directo carga en cuanto llegan las constantes
      return done(out);
    }
    case "bgLoad": { // tic: conexión/trial + home mientras se ve la bienvenida
      if (!state.bgLoad) return null;
      const out = await load(state.mintBlock, { snap: true });
      return { state: { ...out.state, constsError: out.state.constsError || null, bgLoad: false, mintBlock: null } };
    }
    case "pwEnter":
      markWelcomed();
      return { state: { welcomed: true } };
    case "enrich":
      return enrichTick(state);
    case "homeRefresh":
      return state.homeRefreshPending && state.welcomed !== false ? homeRefreshTick(state) : null;
    case "logoEnrich":
      return logoRound(state);
    case "liveLoad":
      return liveTick(state);
    case "momentsLoad": // tic: momentos.json de fondo
      await refreshMoments();
      return { state: { momentsPending: false } };
    case "moment": { // píldora Mañana/Tarde/Noche/Trasnocho: todo sale de la copia guardada, sin red
      const moment = String(arg ?? value ?? "");
      return MOMENTS.includes(moment) ? { state: { moment } } : null;
    }
    case "catEnrich":
      return enrichRound(state, "catItems", "catEnrich");
    case "filterEnrich":
      return enrichRound(state, "filterResults", "filterEnrich");
    case "secMore": { // TV: siguiente página del mismo filtro del mundo; anexa sin repetir ids y corta ante error
      if (state.secDone || !Array.isArray(state.filterResults) || !state.filter) return null;
      const page = (state.secPage || 1) + 1;
      try {
        const r = await filterResults({ ...state.filter, language: "es", page });
        const seen = new Set(state.filterResults.map((i) => i.id));
        const fresh = r.items.filter((i) => !seen.has(i.id));
        const all = [...state.filterResults, ...fresh];
        return { state: { filterResults: fitList(state, "filterResults", all), secPage: page, secDone: !fresh.length || r.items.length < PAGE_SIZE || all.length >= (r.total || 0), filterEnrichPending: true, ...ENRICH_RESET("filterEnrich") } };
      } catch (_) { return { state: { secDone: true } }; }
    }
    case "pwKofi":
      return { go: { url: { href: KOFI, title: "Oleada TV" } } };
    case "pwCafecito":
      return { go: { url: { href: CAFECITO, title: "Oleada TV" } } };
    case "back":
      return { route: { pop: true } };
    case "openGenre": {
      const id = arg ?? value;
      const route = { push: "category", params: { id } };
      const row = (Array.isArray(state.home) ? state.home : []).find((r) => r.id === id);
      if (!row || !row.ref) return { route }; // sin ref (p.ej. la fila en vivo): cae a los ítems cacheados
      try { const { items, next } = await browse(row.ref);
        return { route, state: { catId: id, catItems: items, catNext: next || null, catError: null, catEnrichPending: Array.isArray(items) && items.length > 0, ...ENRICH_RESET("catEnrich") } }; }
      catch (e) { return { route, state: { catId: id, catItems: null, catNext: null, catError: errorText(e) } }; }
    }
    case "catMore": {
      const id = state.catId, row = (Array.isArray(state.home) ? state.home : []).find((r) => r.id === id);
      if (!row || !row.ref || !state.catNext) return null;
      try { const { items, next } = await browse(row.ref, state.catNext);
        const seen = new Set((state.catItems || []).map((i) => i.id));
        const fresh = items.filter((i) => !seen.has(i.id)); // el browse por nombre puede repetir entre páginas
        return { state: { catItems: fitList(state, "catItems", [...(state.catItems || []), ...fresh]), catNext: next || null, catEnrichPending: true, ...ENRICH_RESET("catEnrich") } }; }
      catch (_) { return { state: { catNext: null } }; } // corta la paginación ante error
    }
    case "openWorld": {
      const id = String(arg ?? value ?? "");
      if (id === "live") return screenEvent({ name: "openGenre", arg: "en-vivo-ahora", state });
      if (!WORLDS.some(([w]) => w === id)) return null;
      return openFilter(state, Number(id));
    }
    case "toFilter": {
      if (state.filterFacets && state.filterResults) return { route: { push: "filtrar" } };
      return openFilter(state, DEFAULT_SECTION);
    }
    case "pickFacet":
      return { route: { push: "filterPick", params: { facet: arg ?? value } } };
    case "setFilter": {
      const facet = route && route.params && route.params.facet; // el facet viene de la ruta (filterPick), no de un arg objeto que Kino no entrega
      if (!FACETS.some((f) => f.id === facet)) return null;
      return { route: { pop: true }, state: await runFilter({ ...state.filter, [facet]: String(arg ?? value ?? "") }) };
    }
    case "setSection": {
      const id = Number(arg ?? value);
      if (!id) return null;
      return { state: await runFilter({ ...NO_FILTER, ...state.filter, columnId: id }) };
    }
    case "clearFilter":
      return { state: await runFilter({ ...NO_FILTER, columnId: (state.filter || {}).columnId || DEFAULT_SECTION }) };
    case "toAdult":
    case "adultUnlock": {
      // "adultUnlock" es el botón del aviso de 0.6.29 y antes (una pantalla vieja aún puede mandarlo): hace lo mismo que entrar.
      forgetOldUnlock();
      if (!adultsSupported()) return null; // un Kino sin la función no muestra el botón; por si llega igual
      // Bloqueado en Kino: un aviso; "Desbloquear" abre el pedido de código +18 nativo de Kino (adultGate).
      if (!adultsOpen()) return { dialog: {
        title: "Contenido para adultos", titleEn: "Adult content",
        body: "Está bloqueado. Desbloquéalo con el código +18 de Kino para entrar.",
        bodyEn: "It's locked. Unlock it with Kino's 18+ code to enter.",
        buttons: [
          { label: "Desbloquear", labelEn: "Unlock", event: "adultGate", variant: "primary" },
          { label: "Cancelar", labelEn: "Cancel", variant: "text" },
        ] } };
      if (state.adultCats) return { route: { push: "adultos" } };
      try { return { route: { push: "adultos" }, state: { adultCats: await adultCategories(), adultError: null } }; }
      catch (e) { return { route: { push: "adultos" }, state: { adultCats: [], adultError: errorText(e) } }; }
    }
    case "adultGate": // "Desbloquear" del aviso: el código +18 de Kino; la sección se abre y Kino la redibuja al aceptarlo
      return adultsOpen() ? { route: { push: "adultos" } } : { route: { push: "adultos" }, ...UNLOCK };
    case "adultLoad": { // desbloqueado en Kino y sin categorías: se piden
      if (!adultsOpen() || state.adultCats) return null;
      try { return { state: { adultCats: await adultCategories(), adultError: null } }; }
      catch (e) { return { state: { adultCats: [], adultError: errorText(e) } }; }
    }
    case "adultSearch": {
      if (!adultsOpen()) return null;
      const q = String((typeof value === "string" ? value : arg) ?? (state.inputs || {}).adultq ?? "").trim();
      if (!q) return null;
      try { return { state: { adultSearchItems: (await adultSearch(q)).items, adultError: null } }; }
      catch (e) { return { state: { adultSearchItems: [], adultError: errorText(e) } }; }
    }
    case "adultClear":
      return { state: { adultSearchItems: null, adultError: null } };
    case "openAdultCat": {
      const id = String(arg ?? value ?? ""); // arg string (como los tiles de género); Kino no entrega bien un arg objeto
      if (!id || !adultsOpen()) return null; // bloqueado en Kino: nada del +18 se pide
      const route = { push: "adultos-cat", params: { id } };
      try { return { route, state: { adultItems: (await adultTitles(id)).items, adultError: null } }; }
      catch (e) { return { route, state: { adultItems: [], adultError: errorText(e) } }; }
    }
    case "pinYes":
    case "pinNo": { // tarjeta "agrega Oleada TV a tu pantalla de inicio": se pregunta una vez; Agregar fija el atajo de Kino
      try { globalThis.kino.storage.set(PIN_KEY, "1"); } catch (_) { /* sin storage: la tarjeta vuelve */ }
      return name === "pinYes" ? { state: { pinDone: 1 }, go: { addShortcut: true } } : { state: { pinDone: 1 } }; // un estado nuevo redibuja sin la tarjeta
    }
    case "toSettings":
      return { route: { push: "settings" } };
    default:
      return null;
  }
}
