// La pantalla de la TV (adaptada de MegaVideo src/ui/tv.js + rows.js + menu.js): inicio con fondo, cabecera con foco y filas;
// y las secciones del menú (Películas, Series, Anime, Kids, En vivo, Explorar, Más) bajo el mismo menú.
// Con `caps.focusDetails` el fondo, el título, la línea y "Ver ahora" son SLOTS que Kino llena con el `focusData` de la tarjeta
// enfocada (sin llamar al plugin); sin él, la cabecera es fija (el primer destacado) y las filas son `titleRail`.
// Es una vista pura del estado; las dependencias de screen.js llegan en `deps` (evita un import circular).
import { adultsSupported } from "../adultGate.js";
import { tvShell, capsOf, sp, snap, SECTIONS } from "./shell.js";
import { SCRIM_DOWN, SCRIM_RIGHT, NUMBERS } from "./art.js";
import { liveTitle } from "../ui/momentos.js";
// «Ver todo»: Kino solo muestra pósters https (nunca data:); los PNG viven en assets/ de este repo (scripts/render-ui-art.mjs).
const ART = "https://raw.githubusercontent.com/xuper-plugin/kino-plugin-oleadatv/main/assets/";
const MORE_POSTER = ART + "more-poster.png", MORE_BACKDROP = ART + "more-backdrop.png";

export const INFO_H = 240; // dp: bloque de arriba a la izquierda (hueco del menú, título, línea, botón)
const NAV_CLEAR = 64; // dp bajo el borde superior: la fila del menú
const POSTER_H = 160; // pósters del Top 10 (sus números miden tres cuartos)
const TOP_N = 10;
const NODE_BUDGET = 560; // Kino corta el árbol en 600
const FILL = { top: 0, left: 0, right: 0, bottom: 0 };
const KIND = { movie: ["Película", "Movie"], series: ["Serie", "Series"] };

const twin = (es, en, k = "text") => ({ [k]: es, [k + "En"]: en });
const slug = (id) => String(id).replace(/[^A-Za-z0-9_-]/g, "_");
const heading = (key, es, en) => ({ type: "Text", key, style: "h5", bold: true, ...twin(es, en) });
const count = (n) => (Array.isArray(n) ? n.reduce((a, x) => a + count(x), 0)
  : n && typeof n === "object" ? (n.type ? 1 : 0) + Object.values(n).reduce((a, x) => a + count(x), 0) : 0);
const isLive = (r) => r && Array.isArray(r.items) && r.items.length > 0 && r.items[0].kind === "live";
const titleGo = (c) => ({ ref: c.ref, kind: c.kind, id: c.id, title: c.title });

/** Un título como ítem de tarjeta, con su fondo horizontal (o el `bd` de TMDB): la tarjeta apaisada lo usa en vez de recortar el póster. */
const cardItem = (c) => {
  const bd = c.backdrop || (typeof c.bd === "string" && c.bd ? (c.bd.startsWith("/") ? "https://image.tmdb.org/t/p/w780" + c.bd : c.bd) : "");
  return { id: c.id, ref: c.ref, kind: c.kind, title: c.title, poster: c.poster || bd, ...(bd ? { backdrop: bd } : {}), ...(c.year ? { year: c.year } : {}) };
};
const lineOf = (c) => {
  const [es, en] = KIND[c.kind] || KIND.movie;
  return [[es, c.year, c.genre].filter(Boolean).join(" · "), [en, c.year, c.genre].filter(Boolean).join(" · ")];
};

/** «Ver todo» como última tarjeta de la fila: un titleCard de Kino (mismo tamaño, forma y foco que las demás, póster o apaisada
 * según el estilo que eligió la persona) con arte propio y onTap propio; se llega siguiendo a la derecha, sin subir a la cabecera. */
const moreCard = (key, onTap, size = "medium") => ({ type: "titleCard", key: key + "-more", size, onTap,
  item: { id: key + "-more", ref: key + "-more", title: "Ver todo", kind: "movie", poster: MORE_POSTER, backdrop: MORE_BACKDROP } });

/** Fila con foco: cabecera (título; "Ver todo" es la última tarjeta) y scroll horizontal de `titleCard` con su `focusData`; sin `focus`, el `titleRail` de Kino. */
function railNode(row, items, focus) {
  const key = "rail-" + slug(row.id);
  const titleEn = row.titleEn || row.title;
  const cards = items.map(cardItem);
  if (!focus) return { type: "titleRail", key, title: row.title, titleEn, ...(row.ref ? { ref: row.ref } : {}), items: cards };
  return { type: "Column", key, gap: 8, children: [
    { type: "Text", key: key + "-title", style: "h5", bold: true, ...twin(row.title, titleEn) },
    { type: "SingleChildScrollView", key: key + "-row", direction: "horizontal", gap: 12, children: [...cards.map((it, i) => ({
      type: "titleCard", key: `${key}-${it.id}`, item: it, size: "medium", focusData: focus(items[i]) })),
      ...(row.ref ? [moreCard(key, { event: "openGenre", arg: row.id })] : [])] },
  ] };
}

/** Top 10: número gigante (PNG) sobre el borde izquierdo del póster, en un scroll horizontal. */
function top10Node(items, focus) {
  const h = POSTER_H;
  const numH = snap(h * 0.75);
  const posterW = Math.round((h * 2) / 3);
  const cell = (c, i) => {
    const [url, aspect] = NUMBERS[i];
    const [aw, ah] = aspect.split(":").map(Number);
    const numW = Math.round((numH * aw) / ah);
    const lap = Math.round(numW * 0.45); // cuánto entra el número sobre el póster
    return { type: "Stack", key: "top-" + c.id, w: snap(numW - lap + posterW), h, onTap: { go: { title: titleGo(c) } }, ...(focus ? { focusData: focus(c) } : {}), children: [
      { type: "Image", key: "topPoster-" + c.id, url: c.poster || c.backdrop, aspect: "2:3", fit: "cover", h, w: snap(posterW), radius: "medium", alt: c.title, altEn: c.title, positioned: { left: numW - lap, top: 0 } },
      { type: "Image", key: "topN-" + c.id, url, aspect, fit: "contain", h: numH, w: snap(numW), alt: String(i + 1), altEn: String(i + 1), positioned: { left: 0, bottom: 0 } }] };
  };
  return { type: "Column", key: "top10", gap: 8, children: [
    heading("top10Title", "Top 10 de la semana", "This week's Top 10"),
    { type: "SingleChildScrollView", key: "top10Row", direction: "horizontal", gap: 16, children: items.map(cell) },
  ] };
}

const ROLES = ["primaryContainer", "surfaceVariant"];
/** "¿Qué te provoca?": una fila de tiles 160x80, uno por género (fila del catálogo); cada uno abre el género. */
function moodsNode(rows) {
  const tile = (r, i) => ({ type: "Column", key: "mood-" + slug(r.id), w: 160, h: 80, radius: "medium", background: ROLES[i % ROLES.length], align: "center", justify: "center",
    onTap: { event: "openGenre", arg: r.id },
    children: [{ type: "Text", key: "moodLabel-" + slug(r.id), style: "label", bold: true, textAlign: "center", maxLines: 2, ...twin(r.title, r.titleEn || r.title) }] });
  return { type: "Column", key: "moods", gap: 8, children: [
    heading("moodsTitle", "¿Qué te provoca?", "What are you in the mood for?"),
    { type: "SingleChildScrollView", key: "moodsRow", direction: "horizontal", gap: 8, children: rows.map(tile) },
  ] };
}

/** Partidos en vivo: las mismas tarjetas del teléfono en un scroll horizontal; tocar una reproduce el canal. */
function liveNode(row, liveCard) {
  return { type: "Column", key: "tvLive", gap: 8, children: [
    { type: "Row", key: "tvLive-head", gap: 8, crossAxisAlignment: "center", children: [
      { type: "Text", key: "tvLive-title", style: "h5", bold: true, flex: 1, ...twin(...liveTitle(row.items)) },
      { type: "TextButton", key: "tvLive-more", ...twin("Ver canales", "See channels", "labelText"), onPressed: "nav.live" }] },
    { type: "SingleChildScrollView", key: "tvLive-row", direction: "horizontal", gap: 12, children: row.items.slice(0, 8).map((m) => { const { margin, ...card } = liveCard(m); return { ...card, w: 320 }; }) },
  ] };
}

function homeView(ctx, state, deps) {
  const c = capsOf(ctx);
  const fd = c.focusDetails;
  const side = sp(48 + c.insets.left);
  const rows = state.home;
  const featured = Array.isArray(state.featured) ? state.featured : [];
  const backdropOf = new Map(featured.filter((f) => f.backdrop).map((f) => [f.id, f.backdrop]));
  const fl = fd && c.focusLogo; // el logo del título (caps focusLogo): Kino lo pinta en el slot "logo" y oculta el texto del título mientras haya uno
  const logoOf = (card) => (fl && card && typeof card.lg === "string" && card.lg.startsWith("/") ? "https://image.tmdb.org/t/p/w500" + card.lg : "");
  const focus = fd ? (card) => {
    const [es, en] = lineOf(card);
    const bd = card.backdrop || (card.bd ? (card.bd.startsWith("/") ? "https://image.tmdb.org/t/p/w780" + card.bd : card.bd) : "") || backdropOf.get(card.id);
    return { ...(bd ? { backdrop: bd } : {}), title: card.title, titleEn: card.title, subtitle: es, subtitleEn: en, ref: card.ref, kind: card.kind, id: card.id, ...(logoOf(card) ? { logo: logoOf(card) } : {}) };
  } : null;

  const live = rows.find(isLive);
  const vod = rows.filter((r) => !isLive(r) && r.items.some((i) => i.poster || i.backdrop));
  // Top 10 variado: el primer título de cada fila, luego el segundo de cada una… (sin repetir) hasta TOP_N.
  const topItems = [], topSeen = new Set();
  for (let k = 0; topItems.length < TOP_N && vod.some((r) => k < r.items.length); k++) {
    for (const r of vod) {
      const i = r.items[k];
      if (i && (i.poster || i.backdrop) && !topSeen.has(i.id)) { topSeen.add(i.id); topItems.push(i); if (topItems.length >= TOP_N) break; }
    }
  }
  const restRows = vod;

  const lead = featured[0] || (vod[0] && vod[0].items[0]) || null;
  const firstBackdrop = (lead && lead.backdrop) || (featured.find((f) => f.backdrop) || {}).backdrop || "";
  const slot = (name) => (fd ? { focusSlot: name } : {});
  const back = [
    ...(lead && firstBackdrop ? [{ type: "Image", key: "tvBackdrop", url: firstBackdrop, fit: "cover", alt: lead.title, altEn: lead.title, positioned: FILL, ...slot("backdrop") }] : []),
    { type: "Image", key: "tvScrimRight", url: SCRIM_RIGHT, fit: "cover", alt: "", altEn: "", positioned: FILL },
    { type: "Image", key: "tvScrimDown", url: SCRIM_DOWN, fit: "cover", h: 320, alt: "", altEn: "", positioned: { left: 0, right: 0, bottom: 0, height: 320 } },
  ];
  const leadLogo = logoOf(lead) || (fl ? [...topItems, ...restRows.flatMap((r) => r.items)].map(logoOf).find(Boolean) || "" : "");
  const [subEs, subEn] = lead ? lineOf(lead) : ["", ""];
  const info = { type: "Column", key: "tvHead", padding: { top: 0, bottom: 0, start: side, end: 0 }, positioned: { top: 0, left: 0, right: 0, height: INFO_H }, children: [
    { type: "Spacer", key: "tvHeadTop", h: NAV_CLEAR },
    ...(lead ? [{ type: "Column", key: "tvHeadText", w: 560, gap: 8, children: [
      ...(leadLogo ? [{ type: "Image", key: "tvLogoSlot", url: leadLogo, fit: "contain", w: 320, h: 120, alignSelf: "start", alt: lead.title, altEn: lead.title, focusSlot: "logo" }] : []),
      { type: "Text", key: "tvTitle", style: "h1", bold: true, maxLines: 1, text: lead.title, textEn: lead.title, ...slot("title") },
      { type: "Text", key: "tvSub", style: "caption", color: "muted", maxLines: 2, text: subEs, textEn: subEn, ...slot("subtitle") },
    ] }] : []),
  ] };

  const build = (n) => {
    const list = { type: "SingleChildScrollView", key: "tvRows", gap: 24, padding: { top: 0, bottom: 24, start: side, end: sp(16 + c.insets.right) },
      positioned: { top: INFO_H, left: 0, right: 0, bottom: 0 }, children: [
        ...(live ? [liveNode(live, deps.liveCard)] : []),
        ...(topItems.length ? [top10Node(topItems, focus)] : []),
        ...(vod.length ? [moodsNode(vod)] : []),
        ...restRows.slice(0, n).map((r) => railNode(r, r.items.filter((i) => i.poster || i.backdrop), focus)),
      ] };
    return tvShell(ctx, { section: "home", body: [info, list], back, inset: false });
  };
  let n = restRows.length, tree = build(n);
  while (n > 0 && count(tree) > NODE_BUDGET) tree = build(--n); // las filas del final siguen en sus tiles de género
  return tree;
}

const gridHead = (es, en) => ({ type: "Text", key: "tvSectionTitle", style: "h3", bold: true, padding: { x: 16, y: 8 }, ...twin(es, en) });
const scroll = (children, side) => ({ type: "SingleChildScrollView", key: "tvSection", flex: 1, gap: 16, padding: { top: 0, bottom: 24, start: side, end: side }, children });

// Mundos paginados: Column sin scroll para que el titleGrid (flex:1) sea una LazyVerticalGrid y pida más con el D-pad.
const gridCol = (children, side) => ({ type: "Column", key: "tvSection", flex: 1, gap: 16, padding: { top: 0, bottom: 0, start: side, end: side }, children });

function menuBody(c, moments) {
  const side = sp(8 + c.insets.left);
  const tile = (key, icon, es, en, onTap) => ({ type: "ListTile", key, leading: { type: "Icon", key: key + "-icon", name: icon }, ...twin(es, en, "title"), onTap });
  return { type: "SingleChildScrollView", key: "menu", flex: 1, padding: { top: 0, bottom: 0, start: side, end: sp(8 + c.insets.right) }, children: [
    { type: "Text", key: "menuTitle", style: "h4", bold: true, padding: { x: 16, y: 8 }, ...twin("Más", "More") },
    // la barra del Inicio "según la hora" no lleva Kids ni Explorar: quedan aquí
    ...(moments ? [tile("menu-kids", "movie", "Kids", "Kids", "nav.kids"), tile("menu-explore", "search", "Explorar", "Explore", "nav.explore")] : []),
    tile("menu-settings", "settings", "Ajustes", "Settings", "toSettings"),
    ...(adultsSupported() ? [tile("menu-adult", "lock", "+18", "+18", "toAdult")] : []), // +18: solo si Kino informa su bloqueo
  ] };
}

/**
 * La vista de la TV para `state.section` (home por omisión). `deps`: { liveCard, filterBody(state, columns), homeFallback() }.
 * Sin datos del inicio (cargando, error, vacío) dibuja `homeFallback()`: la vista de teléfono, que ya sabe esos estados.
 */
export function tvView(ctx, deps) {
  const state = (ctx && ctx.state) || {};
  const section = SECTIONS.some((s) => s.id === state.section) || state.section === "menu" ? state.section : "home";
  const c = capsOf(ctx);
  const root = section === "home" ? {} : { onBack: "nav.home" };
  const side = sp(48 + c.insets.left);
  const sec = SECTIONS.find((s) => s.id === section);
  const frame = (body, extra = {}) => ({ ...tvShell(ctx, { section, body, root }), ...extra });

  if (section === "home" && deps.momentsTv) return deps.momentsTv();
  if (section === "home") return Array.isArray(state.home) && state.home.some((r) => r.items && r.items.length) ? homeView(ctx, state, deps) : deps.homeFallback();
  if (section === "menu") return frame(menuBody(c, !!deps.momentsTv));
  if (section === "explore") {
    const tree = frame(scroll([gridHead("Explorar", "Explore"), ...deps.filterBody(state, 6)], side));
    if (state.filterEnrichPending && Array.isArray(state.filterResults) && state.filterResults.length) tree.every = { ms: 1200, event: "filterEnrich" };
    return tree;
  }
  if (section === "live") {
    const row = (state.home || []).find(isLive);
    const items = state.catId === "en-vivo-ahora" && Array.isArray(state.catItems) ? state.catItems : row ? row.items : null;
    return frame(scroll([gridHead("En vivo", "Live"), !items ? { type: "Skeleton", key: "tvLoad", lines: 4 }
      : items.length ? { type: "titleGrid", key: "tv-live", items, columns: 6 } : { type: "Text", key: "tvEmpty", color: "muted", ...twin("Sin canales ahora", "No channels now") }], side));
  }
  // Películas / Series / Anime / Kids: los resultados del filtro de esa sección (src/filters.js)
  const res = state.filter && Number(state.filter.columnId) === sec.columnId ? state.filterResults : null;
  const body = [gridHead(sec.label, sec.labelEn)];
  if (state.filterError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar", titleEn: "Could not load", text: state.filterError });
  if (!res) body.push({ type: "Skeleton", key: "tvLoad", lines: 4 });
  else if (!res.length) body.push({ type: "Text", key: "tvEmpty", color: "muted", ...twin("Sin títulos", "No titles") });
  else body.push({ type: "titleGrid", key: "tv-" + section, items: res, columns: 6, flex: 1, onEndReached: { event: "secMore" }, loadingMore: !!state.secLoading, done: !!state.secDone });
  if (res && res.length && !state.secDone) body.push({ type: "Text", key: "secMoreHint", text: "Cargando más contenido…", textEn: "Loading more…", style: "caption", color: "muted", textAlign: "center" }); // aviso: la página siguiente llega sola al bajar (onEndReached)
  const tree = frame((res && res.length ? gridCol : scroll)(body, side));
  if (state.filterEnrichPending && Array.isArray(res) && res.length) tree.every = { ms: 1200, event: "filterEnrich" };
  return tree;
}
