// La pantalla de la TV (adaptada de MegaVideo src/ui/tv.js): el Inicio (siempre "Los momentos", lo arma screen.js) y las
// secciones del menú (Películas, Series, Anime, Kids, En vivo, Explorar, Más) bajo el mismo menú.
// Es una vista pura del estado; las dependencias de screen.js llegan en `deps` (evita un import circular).
import { adultsSupported } from "../adultGate.js";
import { tvShell, capsOf, sp, SECTIONS } from "./shell.js";

const twin = (es, en, k = "text") => ({ [k]: es, [k + "En"]: en });
const isLive = (r) => r && Array.isArray(r.items) && r.items.length > 0 && r.items[0].kind === "live";

const gridHead = (es, en) => ({ type: "Text", key: "tvSectionTitle", style: "h3", bold: true, padding: { x: 16, y: 8 }, ...twin(es, en) });
const scroll = (children, side) => ({ type: "SingleChildScrollView", key: "tvSection", flex: 1, gap: 16, padding: { top: 0, bottom: 24, start: side, end: side }, children });

// Mundos paginados: Column sin scroll para que el titleGrid (flex:1) sea una LazyVerticalGrid y pida más con el D-pad.
const gridCol = (children, side) => ({ type: "Column", key: "tvSection", flex: 1, gap: 16, padding: { top: 0, bottom: 0, start: side, end: side }, children });

function menuBody(c) {
  const side = sp(8 + c.insets.left);
  const tile = (key, icon, es, en, onTap) => ({ type: "ListTile", key, leading: { type: "Icon", key: key + "-icon", name: icon }, ...twin(es, en, "title"), onTap });
  return { type: "SingleChildScrollView", key: "menu", flex: 1, padding: { top: 0, bottom: 0, start: side, end: sp(8 + c.insets.right) }, children: [
    { type: "Text", key: "menuTitle", style: "h4", bold: true, padding: { x: 16, y: 8 }, ...twin("Más", "More") },
    // la barra del Inicio no lleva Kids ni Explorar: quedan aquí
    tile("menu-kids", "movie", "Kids", "Kids", "nav.kids"), tile("menu-explore", "search", "Explorar", "Explore", "nav.explore"),
    tile("menu-settings", "settings", "Ajustes", "Settings", "toSettings"),
    ...(adultsSupported() ? [tile("menu-adult", "lock", "+18", "+18", "toAdult")] : []), // +18: solo si Kino informa su bloqueo
  ] };
}

/** La vista de la TV para `state.section` (home por omisión). `deps`: { filterBody(state, columns), home() }. */
export function tvView(ctx, deps) {
  const state = (ctx && ctx.state) || {};
  const section = SECTIONS.some((s) => s.id === state.section) || state.section === "menu" ? state.section : "home";
  if (section === "home") return deps.home();
  const c = capsOf(ctx);
  const side = sp(48 + c.insets.left);
  const sec = SECTIONS.find((s) => s.id === section);
  const frame = (body) => tvShell(ctx, { section, body, root: { onBack: "nav.home" } });

  if (section === "menu") return frame(menuBody(c));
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
