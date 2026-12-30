// Inicio de la TV "según la hora": el cielo del momento llena la pantalla y sobre él una página que baja: la barra de secciones,
// el saludo, las píldoras, la portada (una ancha y tres afiches), En vivo y las filas del momento. Vista pura, en los 960 x 540 dp
// del dibujo. Lo que manda es el foco: cada parada es una caja con clave propia y estable, hija de un Row de verdad, y lo que abre
// algo deja primero el foco en ella.
import { MOMENTS } from "../momentos.js";
import { ART, VEIL, CLEAR, TV_ORB, TV_MORNING, TV_STARS, TV_SHADE } from "./momentosArt.js";
import { PILLS, PHRASE, DAYS, rowTitle } from "./momentos.js";

const SIDE = 48, TOP_H = 448, BIG = [402, 226], SMALL = [142, 226], WIDE = [214, 120], POSTER_H = 160;
const NODE_BUDGET = 560, LIVE_MAX = 8;
const FILL = { top: 0, left: 0, right: 0, bottom: 0 };
const HELLO = { manana: ["Buenos días", "Good morning"], tarde: ["Buenas tardes", "Good afternoon"], noche: ["Buenas noches", "Good evening"], trasnocho: ["Para el trasnocho", "For late night"] };
const KIND = { movie: ["Película", "Movie"], series: ["Serie", "Series"] };
const NIGHT = (k) => k === "noche" || k === "trasnocho";

const t = (key, es, en, extra) => ({ type: "Text", key, ...extra, text: es, textEn: en });
const img = (key, url, aspect, alt = "", extra) => ({ type: "Image", key, url, fit: "cover", aspect, alt, altEn: alt, ...extra });
const slug = (id) => String(id).replace(/[^A-Za-z0-9_-]/g, "_");
const cut = (s) => (s.length > 80 ? s.slice(0, 79) + "…" : s); // el tope de Kino para el tooltip
const count = (n) => (Array.isArray(n) ? n.reduce((a, x) => a + count(x), 0)
  : n && typeof n === "object" ? (n.type ? 1 : 0) + Object.values(n).reduce((a, x) => a + count(x), 0) : 0);
/** Pulsar deja primero el foco en la caja pulsada: al volver queda donde estaba. */
const press = (key, action) => ({ ...action, ui: [{ focus: key }] });
const titleGo = (c) => ({ go: { title: { ref: c.ref, kind: c.kind, id: c.id, title: c.title } } });
const lineOf = (c) => (c.genre ? [c.genre.es, c.genre.en] : KIND[c.kind] || KIND.movie);
const focusData = (c) => {
  const [es, en] = lineOf(c);
  return { ...(c.backdrop ? { backdrop: c.backdrop } : {}), title: c.title, titleEn: c.title, subtitle: es, subtitleEn: en };
};

/** Las tarjetas de una fila son hijas de un Row: solo así Kino conserva la columna al subir y bajar. */
const strip = (key, cells) => ({ type: "SingleChildScrollView", key: key + "-row", direction: "horizontal", children: [
  { type: "Row", key: key + "-strip", gap: 12, padding: { start: SIDE, end: SIDE }, children: cells }] });
const heading = (key, es, en) => t(key, es, en, { style: "h4", bold: true, maxLines: 1, padding: { top: 8, bottom: 8, start: SIDE, end: SIDE } });

/** Ancha (con su nombre) o afiche (el nombre va en el aviso de Kino). */
function card(rowKey, c, wide) {
  const key = `${rowKey}-${c.id}`, radius = wide ? "large" : "medium";
  const [es, en] = KIND[c.kind] || KIND.movie;
  const hint = (kind) => cut([c.title, kind, c.year].filter(Boolean).join(" · "));
  return { type: "Stack", key, radius, onTap: press(key, titleGo(c)), focusData: focusData(c), ...(wide ? {} : { tooltip: hint(es), tooltipEn: hint(en) }), children: [
    img(key + "-i", (wide && c.backdrop) || c.poster, wide ? `${WIDE[0]}:${WIDE[1]}` : "2:3", c.title, { radius, h: wide ? WIDE[1] : POSTER_H }),
    ...(wide ? [
      img(key + "-s", TV_SHADE, `${WIDE[0]}:${WIDE[1]}`, "", { radius, positioned: FILL }),
      t(key + "-t", c.title, c.title, { style: "caption", bold: true, maxLines: 1, positioned: { left: 13, right: 13, bottom: 9 } }),
    ] : []),
  ] };
}

/** Una de las cuatro de la portada. Pesos 11/4/4/4: Kino no pasa de 12, y dan 396 y 144 dp (el dibujo, 402 y 142). */
function cover(c, i, autofocus) {
  const big = i === 0, [w, h] = big ? BIG : SMALL, key = "mtv-hero-" + c.id;
  const [es, en] = lineOf(c);
  return { type: "Stack", key, weight: big ? 11 : 4, radius: "large", onTap: press(key, titleGo(c)), focusData: focusData(c), ...(autofocus ? { autofocus: true } : {}), children: [
    img(key + "-i", (big && c.backdrop && c.backdrop.replace("/w1280/", "/w780/")) || c.poster, `${w}:${h}`, c.title, { radius: "large" }),
    img(key + "-s", TV_SHADE, `${w}:${h}`, "", { radius: "large", positioned: FILL }),
    { type: "Column", key: key + "-c", positioned: { left: 13, right: 10, bottom: 9 }, children: [
      t(key + "-t", c.title, c.title, { style: big ? "h3" : "p", bold: true, maxLines: 2 }),
      t(key + "-l", es, en, { style: "caption", maxLines: 1, opacity: 0.85 }),
    ] },
  ] };
}

/** El final de una fila del catálogo: la lista entera. */
function more(rowKey, r, wide) {
  const key = rowKey + "-more", radius = wide ? "large" : "medium", h = wide ? WIDE[1] : POSTER_H;
  return { type: "Stack", key, radius, background: "surface", onTap: press(key, { event: "openGenre", arg: r.id }), children: [
    img(key + "-i", CLEAR, wide ? `${WIDE[0]}:${WIDE[1]}` : "2:3", "", { radius, h }),
    t(key + "-t", "Ver más", "See more", { style: "label", bold: true, textAlign: "center", positioned: { left: 4, right: 4, bottom: 8 } })] };
}

// Los bloques grises de la carga: las cuatro portadas y dos filas de afiches.
const block = (key, extra, aspect) => ({ type: "Stack", key, radius: "large", background: "surface", ...extra, children: [img(key + "-i", CLEAR, aspect, "", extra?.h ? { h: extra.h } : {})] });
const ghostCovers = [BIG, SMALL, SMALL, SMALL].map(([w, h], i) => block("mtv-ghost-" + i, { weight: i === 0 ? 11 : 4 }, `${w}:${h}`));
const ghostRow = (n) => strip("mtv-ghost" + n, [0, 1, 2, 3, 4, 5].map((i) => block(`mtv-ghost${n}-${i}`, { h: POSTER_H }, "2:3")));

/** El aviso con Reintentar: en el sitio de la portada, o bajo ella cuando hay una copia que pintar. */
const sentence = (notice, below, autofocus) => ({ type: "Column", key: "mtvNotice", gap: 16, ...(below ? { padding: { top: 16, bottom: 16, start: SIDE, end: SIDE } } : { positioned: { top: 250, left: SIDE, right: SIDE } }), children: [
  ...(notice.title ? [t("mtvNoticeH", ...notice.title, { style: "h3", bold: true, maxLines: 1 })] : []),
  t("mtvNoticeT", notice.es, notice.en, { style: notice.title ? "p" : "h4", bold: !notice.title, maxLines: 2 }),
  { type: "Row", key: "mtvRetryRow", children: [{ type: "Stack", key: "mtvRetry", radius: "full", background: "primary", ...(autofocus ? { autofocus: true } : {}),
    onTap: press("mtvRetry", { event: "retry" }), children: [
      { type: "Row", key: "mtvRetry-b", padding: { x: 24, y: 8 }, children: [t("mtvRetry-t", "Reintentar", "Retry", { style: "label", bold: true, maxLines: 1 })] }] }] }] });

/** La barra de secciones, dentro de la página (se va al bajar): un Row, igual que las filas. */
function bar(searchHere) {
  const items = [
    ["search", "Buscar", "Search", { go: searchHere ? { search: { q: "" } } : { searchScreen: true } }],
    ["home", "Inicio", "Home", { event: "nav.home" }],
    ["live", "En vivo", "Live", { event: "nav.live" }],
    ["movies", "Películas", "Movies", { event: "nav.movies" }],
    ["series", "Series", "Series", { event: "nav.series" }],
    ["anime", "Anime", "Anime", { event: "nav.anime" }],
    ["menu", "Menú", "Menu", { event: "nav.menu" }],
  ];
  return { type: "Row", key: "tvNav", gap: 4, positioned: { top: 18, right: SIDE - 8 }, children: items.map(([id, es, en, action]) => ({
    type: "Stack", key: "tvNav-" + id, radius: "medium", onTap: press("tvNav-" + id, action), children: [
      { type: "Row", key: `tvNav-${id}-b`, padding: { x: 8, y: 8 }, children: [t(`tvNav-${id}-t`, es, en, { style: "caption", bold: true, maxLines: 1, ...(id === "home" ? {} : { opacity: 0.7 }) })] },
      ...(id === "home" ? [{ type: "Row", key: "tvNavLine", background: "primary", positioned: { left: 8, right: 8, bottom: 2, height: 3 } }] : []),
    ] })) };
}

// El velo está siempre, también bajo el color de la elegida: Kino rehace un Stack que gana o pierde su último hijo `positioned`, y el foco se iría a "Buscar".
const pill = (k, selected, autofocus) => ({ type: "Stack", key: "moment-" + k, radius: "full", ...(autofocus ? { autofocus: true } : {}),
  onTap: press("moment-" + k, { event: "moment", arg: k }), children: [
    // sin `aspect`: con él, el velo sale como un cuadro en el centro
    { type: "Image", key: "moment-" + k + "-v", url: VEIL, fit: "cover", h: 32, alt: "", altEn: "", positioned: FILL },
    { type: "Row", key: "moment-" + k + "-b", radius: "full", ...(selected ? { background: "primary" } : {}), children: [
      t("moment-" + k + "-t", ...PILLS[k], { style: "caption", bold: true, maxLines: 1, padding: { top: 8, bottom: 8, start: 16, end: 16 } })] }] });

/** Un partido como tarjeta: lo que dibuja la del teléfono, en una caja que toma el foco (una Card no lo marca igual). */
function match(m) {
  const key = "mtv-" + slug(m.key), go = m.onTap;
  return { type: "Stack", key, w: 320, radius: "large", background: "surface", padding: 12, onTap: press(key, go),
    focusData: { title: go.go.play.title, titleEn: go.go.play.title, subtitle: "En vivo", subtitleEn: "Live" }, children: m.children };
}

/** La portada son cuatro: si el momento trae menos, se completan con los primeros de su primera fila, que allí ya no salen. */
function four(data) {
  const hero = data.hero.slice(0, 4), [first, ...rest] = data.rows;
  const take = first ? first.items.slice(0, 4 - hero.length) : [];
  const left = first ? { ...first, items: first.items.slice(take.length) } : null;
  return { hero: [...hero, ...take], rows: [...(left && left.items.length ? [left] : []), ...rest] };
}

/**
 * `chosen` el momento elegido, `data` = { hero, rows } o null (cargando, o el aviso `notice` = { es, en }), `date` la hora local, `live` las tarjetas de partido de hoy (o nada).
 * `ctx.moment` es la píldora que pulsó la persona: el autofocus se queda en ella y no salta a la portada al redibujar.
 */
export function momentTvView(ctx, { chosen, data, date, live, liveTitle, notice, account }) {
  const caps = Array.isArray(ctx.caps) ? ctx.caps : [];
  const onPill = MOMENTS.includes(ctx.moment) ? ctx.moment : null;
  const { hero, rows } = data ? four(data) : { hero: [], rows: [] };
  const day = date.getDay(), [dayEs, dayEn] = DAYS[day];
  const top = { type: "Stack", key: "mtvTop", fill: true, children: [
    img("mtvBox", CLEAR, `960:${TOP_H}`),
    { type: "Row", key: "tvMark", gap: 4, positioned: { top: 22, left: SIDE }, children: [
      t("tvMarkA", "Oleada", "Oleada", { style: "h4", bold: true }),
      t("tvMarkB", "TV", "TV", { style: "h4", bold: true, ...(NIGHT(chosen) ? { color: "primary" } : {}) })] },
    ...(account ? [bar(caps.includes("searchHere"))] : []), // sin cuenta ninguna pestaña sirve
    t("mtvHello", ...HELLO[chosen], { style: "h1", bold: true, maxLines: 1, positioned: { top: 70, left: SIDE } }),
    t("mtvDay", `${dayEs}, ${PHRASE[chosen][0]}`, `${dayEn}, ${PHRASE[chosen][1]}`, { style: "label", maxLines: 1, positioned: { top: 130, left: SIDE } }),
    { type: "Row", key: "moments", gap: 16, positioned: { top: 166, left: SIDE }, children: MOMENTS.map((k) => pill(k, k === chosen, k === onPill)) },
    ...(notice && !data ? [sentence(notice, false, !onPill)] : [{ type: "Row", key: "mtvHero", gap: 12, positioned: { top: 214, left: SIDE, right: SIDE },
      children: data ? hero.map((c, i) => cover(c, i, i === 0 && !onPill && !notice)) : ghostCovers }]),
  ] };
  const matches = (live || []).slice(0, LIVE_MAX).map(match);
  const fixed = [top, ...(notice && data ? [sentence(notice, true, !onPill)] : []), ...(matches.length ? [heading("mtvLiveT", ...(liveTitle || ["En vivo ahora", "Live now"])), strip("mtvLive", matches)] : [])];
  const lists = data || notice ? rows.map((r) => { const key = "mtv-" + slug(r.id);
    return [heading("mtvT-" + r.id, ...rowTitle(r, date)), strip(key, [...r.items.map((c) => card(key, c, r.wide)), ...(r.ref ? [more(key, r, r.wide)] : [])])]; })
    : [[ghostRow(0)], [ghostRow(1)]];
  const room = NODE_BUDGET - count(fixed) - 12; // 12: Scaffold, Stack, fondos, página y cierre
  let used = count(lists);
  while (used > room && lists.length) used -= count(lists.pop()); // Kino corta en silencio: mejor una fila menos
  const art = ART[chosen];
  return { type: "Scaffold", ...(caps.includes("immersive") ? { immersive: true } : {}), body: { type: "Stack", key: "cine", children: [
    img("mtvBg", art.bg, "16:9", "", { positioned: FILL }),
    // el cielo del dibujo: de noche se apaga al 62 % de la pantalla
    img("mtvSky", chosen === "manana" ? TV_MORNING : art.sky, NIGHT(chosen) ? "960:335" : "16:9", "", { positioned: { top: 0, left: 0, width: "100%", height: NIGHT(chosen) ? "62%" : "100%" } }),
    ...(NIGHT(chosen) ? [img("mtvStars", TV_STARS, "960:250", "", { positioned: { top: 0, left: 0, right: 0 } })] : []),
    // 104 dp de sol o luna a 92 de la derecha y 74 de arriba, dentro de su halo de 252
    img("mtvOrb", TV_ORB[chosen], "1:1", "", { positioned: { top: 0, right: "1.875%", width: "26.25%", height: "46.6667%" } }),
    { type: "SingleChildScrollView", key: "tvHome", gap: 0, positioned: FILL, children: [...fixed, ...lists.flat(), { type: "Spacer", key: "mtvEnd", h: 24 }] },
  ] } };
}
