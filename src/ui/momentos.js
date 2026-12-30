// Inicio del teléfono "según la hora": cielo, saludo, píldoras, hero de revista y filas. Vista pura: los datos llegan ya leídos.
// Medidas del diseño (412 dp de ancho). Kino solo admite su escala de tamaños y espacios: lo que no está en ella se logra con
// `positioned` en porcentajes, que crece con el ancho del teléfono, y con el `aspect` de cada imagen. Una imagen sin `aspect` ni
// `h` sale 16:9 dentro de cualquier hueco, por más que se la posicione a los cuatro lados: aquí todas llevan uno de los dos.
import { MOMENTS } from "../momentos.js";
import { ART, VEIL, CLEAR } from "./momentosArt.js";

const t = (text, textEn, extra) => ({ type: "Text", text, textEn, ...extra });
const picture = (url, extra) => ({ type: "Image", url, fit: "cover", alt: "", altEn: "", ...extra });
const FILL = { top: 0, left: 0, right: 0, bottom: 0 };
const PAD = { start: 16, end: 16 };
const pct = (v) => `${Math.min(100, Math.round(v * 1e6) / 1e4)}%`;
/** El sitio x, y, w, h (en dp del dibujo) dentro de un Stack que dibuja W x H de él. */
const place = (x, y, w, h, W, H) => ({ left: pct(x / W), top: pct(y / H), width: pct(w / W), height: pct(h / H) });
/** El dibujo es de un teléfono: en una tablet, o acostado, el hero se queda de ese ancho y en el centro. */
const PHONE = { alignSelf: "center", maxWidth: { medium: 480, expanded: 480 } };

export const PILLS = { manana: ["Mañana", "Morning"], tarde: ["Tarde", "Afternoon"], noche: ["Noche", "Night"], trasnocho: ["Trasnocho", "Late night"] };
const NOW = { manana: ["Buenos días", "Good morning"], tarde: ["Buenas tardes", "Good afternoon"], noche: ["Buenas noches", "Good evening"], trasnocho: ["Buenas noches", "Good evening"] };
const LATER = { manana: ["Para la mañana", "For the morning"], tarde: ["Para la tarde", "For the afternoon"], noche: ["Para la noche", "For the evening"], trasnocho: ["Para el trasnocho", "For late night"] };
export const PHRASE = {
  manana: ["con los niños en la casa", "with the kids at home"], tarde: ["anime y acción", "anime and action"],
  noche: ["para quedarse despierto", "a night to stay up"], trasnocho: ["con la luz apagada", "with the lights off"] };
export const DAYS = [["Domingo", "Sunday"], ["Lunes", "Monday"], ["Martes", "Tuesday"], ["Miércoles", "Wednesday"], ["Jueves", "Thursday"], ["Viernes", "Friday"], ["Sábado", "Saturday"]];
/** Cuándo empieza un partido, a la hora de este aparato: [es, en], o null si ya empezó o no se sabe. Sin Intl: QuickJS no lo trae. */
export function kickoff(start, now = new Date()) {
  const d = new Date(start || NaN);
  if (!(d.getTime() > now.getTime())) return null;
  const midnight = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((midnight(d) - midnight(now)) / 86400000), pm = d.getHours() >= 12;
  const [es, en] = days === 0 ? ["Hoy", "Today"] : days === 1 ? ["Mañana", "Tomorrow"] : DAYS[d.getDay()];
  const hm = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
  return [`${es} ${hm} ${pm ? "p. m." : "a. m."}`, `${en} ${hm} ${pm ? "PM" : "AM"}`];
}
/** El título de la fila de partidos: el portal da los próximos cuando no hay ninguno en juego. */
export const liveTitle = (items) => (items.length && items.every((m) => kickoff(m.start)) ? ["Próximos partidos", "Upcoming matches"] : ["En vivo ahora", "Live now"]);

const WEEKEND_TITLE = "Maratón de fin de semana"; // de lunes a jueves el teléfono la llama "Para seguir entre semana"

export const brand = (key) => ({ type: "Row", key: "brand", gap: 4, crossAxisAlignment: "center", children: [
  t("Oleada", "Oleada", { style: "h3", bold: true }),
  t("TV", "TV", { style: "h3", bold: true, ...(key === "noche" || key === "trasnocho" ? { color: "primary" } : {}) })] });

export const retryButton = { type: "Button", variant: "primary", key: "retry", icon: "refresh", labelText: "Reintentar", labelTextEn: "Retry", onPressed: "retry", alignSelf: "center" };

export const menuButton = { type: "IconButton", key: "momentMenuBtn", icon: "more_vert", labelText: "Menú", labelTextEn: "Menu", onPressed: { ui: [{ open: "momentMenu" }] } };

function menu(hasLive, adults) {
  const item = (label, labelEn, onTap) => ({ label, labelEn, onTap });
  const world = (label, labelEn, id) => item(label, labelEn, { event: "openWorld", arg: id });
  return { type: "PopupMenuButton", key: "momentMenu", anchor: "momentMenuBtn", items: [
    world("Películas", "Movies", "3723"), world("Series", "Series", "3724"), world("Kids", "Kids", "3725"), world("Anime", "Anime", "71841"),
    ...(hasLive ? [world("En vivo", "Live", "live")] : []),
    item("Filtrar", "Filter", { event: "toFilter" }),
    ...(adults ? [item("+18", "+18", { event: "toAdult" })] : []),
    item("Ajustes", "Settings", { event: "toSettings" })] };
}

// El velo blanco va primero (debajo del texto): Kino no tiene un color translúcido.
const pill = (k, selected) => ({ type: "Stack", key: "moment-" + k, radius: "full", ...(selected ? { background: "primary" } : {}),
  onTap: { event: "moment", arg: k }, children: [
    ...(selected ? [] : [picture(VEIL, { h: 48, positioned: FILL })]),
    t(...PILLS[k], { style: "p", bold: true, maxLines: 1, padding: { top: 8, bottom: 8, ...PAD } })] });

// Portada de revista, 380 x 380 del dibujo: la grande (219 x 380) y dos pequeñas (151 x 185) a 10 de distancia.
const HERO = 380, SPOTS = [[0, 0, 219, 380], [229, 0, 151, 185], [229, 195, 151, 185]];
function heroCard(i, n, scrim, goTitle) {
  const [x, y, w, h] = SPOTS[n], big = n === 0, aspect = `${w}:${h}`;
  return { type: "Stack", key: "hero-" + i.id, radius: "large", onTap: goTitle(i), positioned: place(x, y, w, h, HERO, HERO), children: [
    picture(i.poster, { aspect, alt: i.title, altEn: i.title }),
    picture(scrim, { aspect, positioned: FILL }),
    { type: "Column", key: "hero-t-" + i.id, gap: 4, positioned: { left: 13, right: 10, bottom: 11 }, children: [
      ...(big && i.tag ? [{ type: "Row", key: "hero-tag", alignSelf: "start", background: "primary", radius: "full", padding: { x: 8, y: 4 }, children: [
        t(i.tag.es, i.tag.en, { style: "caption", bold: true, maxLines: 1 })] }] : []),
      t(i.title, i.title, { style: big ? "h2" : "h4", bold: true, maxLines: 2 }),
      ...(i.genre ? [t(i.genre.es, i.genre.en, { style: "caption", maxLines: 1, opacity: 0.8 })] : [])] }] };
}

// Sin Column alrededor: dentro del ListView quedaba en 11 niveles y Kino corta en 10. `fill` + PHONE lo centran en la columna.
function hero(items, art, goTitle) {
  return { type: "Stack", key: "hero", fill: true, ...PHONE, margin: PAD, children: [
    picture(CLEAR, { key: "hero-size", aspect: "1:1" }), ...items.slice(0, 3).map((i, n) => heroCard(i, n, art.scrim, goTitle))] };
}

// 236x134 (w 240 menos 4 de padding) y 108x162 (w 120 menos 12): Kino no admite 236 ni 108 como tamaño.
/** El título de una fila en el día `date`: [es, en]. */
export const rowTitle = (r, date) => (r.title === WEEKEND_TITLE && date.getDay() >= 1 && date.getDay() <= 4
  ? ["Para seguir entre semana", "Keep watching this week"] : [r.title, r.titleEn]);

function row(r, goTitle, date) {
  const [es, en] = rowTitle(r, date);
  const card = (c) => ({ type: "Column", key: `m-${r.id}-${c.id}`, w: r.wide ? 240 : 120, padding: { end: r.wide ? 4 : 12 }, radius: r.wide ? "large" : "medium", onTap: goTitle(c), children: [
    picture((r.wide && c.backdrop) || c.poster, { aspect: r.wide ? "236:134" : "2:3", radius: r.wide ? "large" : "medium", alt: c.title, altEn: c.title })] });
  const style = { style: "h3", bold: true, maxLines: 1 };
  // solo las filas del catálogo traen `ref` (las del archivo, no): esas abren la lista entera
  const head = r.ref
    ? { type: "Row", key: "mhead-" + r.id, crossAxisAlignment: "center", padding: { top: 16, start: 16, end: 8 }, children: [
      t(es, en, { ...style, flex: 1 }), { type: "TextButton", key: "mmore-" + r.id, labelText: "Ver más", labelTextEn: "See more", onPressed: { event: "openGenre", arg: r.id } }] }
    : t(es, en, { key: "mhead-" + r.id, ...style, padding: { top: 24, bottom: 8, ...PAD } });
  return [head, { type: "SingleChildScrollView", key: "mrow-" + r.id, direction: "horizontal", gap: r.wide ? 8 : 0, padding: { start: 16, end: 4 }, children: r.items.map(card) }];
}

// Los bloques grises de la carga: la portada en su sitio y dos filas de afiches.
const block = (key, extra, children = []) => ({ type: "Column", key, radius: "large", background: "surfaceVariant", children, ...extra });
const ghostHero = { type: "Stack", key: "hero", fill: true, ...PHONE, margin: PAD, children: [
  picture(CLEAR, { key: "hero-size", aspect: "1:1" }), ...SPOTS.map(([x, y, w, h], n) => block("ghost-" + n, { positioned: place(x, y, w, h, HERO, HERO) }))] };
const ghostRow = (n) => [block("ghost-head-" + n, { w: 160, h: 24, margin: { top: 24, bottom: 8, start: 16 } }),
  { type: "SingleChildScrollView", key: "ghost-row-" + n, direction: "horizontal", gap: 12, padding: { start: 16 }, children: [0, 1, 2, 3].map((i) =>
    block(`ghost-${n}-${i}`, { w: 120 }, [picture(CLEAR, { aspect: "2:3" })])) }];

const sentence = (notice) => ({ type: "Column", key: "notice", gap: 16, padding: { top: 24, bottom: 24, ...PAD }, children: [
  ...(notice.title ? [t(...notice.title, { style: "h3", bold: true, textAlign: "center" })] : []),
  t(notice.es, notice.en, { style: notice.title ? "p" : "h4", bold: !notice.title, textAlign: "center" }), retryButton] });

/** La invitación a la pantalla de inicio en una sola fila (al dueño la tarjeta le quedaba grande, 2026-12-26). */
export const pinRow = (logo) => ({ type: "Row", key: "home-pin", background: "surface", radius: "large", margin: { top: 16, start: 16, end: 16 }, padding: { top: 8, bottom: 8, start: 12, end: 4 },
  gap: 8, crossAxisAlignment: "center", children: [
    { type: "Image", key: "home-pin-av", url: logo, aspect: "1:1", fit: "contain", w: 32, h: 32, radius: "medium", alt: "", altEn: "" },
    t("Ponla en tu pantalla de inicio", "Put it on your home screen", { key: "home-pin-h", style: "p", bold: true, flex: 1, maxLines: 2 }),
    { type: "TextButton", key: "home-pin-yes", labelText: "Agregar", labelTextEn: "Add", onPressed: { event: "pinYes" } },
    { type: "IconButton", key: "home-pin-no", icon: "close", labelText: "Ahora no", labelTextEn: "Not now", onPressed: { event: "pinNo" } }] });

/**
 * El árbol de la página: `chosen` el momento elegido, `current` el de la hora, `data` = { hero, rows } o null (cargando, o el
 * aviso `notice` = { es, en } con Reintentar), `date` la hora local, `header` los nodos de arriba (vacío sin immersive), `top` el
 * inset superior, `middle` lo que va entre el hero y las filas, `popup` si hay cuenta y por tanto menú.
 * `budget(nodos)` recibe lo fijo y devuelve cuántos nodos quedan para las filas.
 */
export function momentPage({ chosen, current, data, date, header, top, bottom, middle, popup, hasLive, adults, goTitle, budget, notice }) {
  const art = ART[chosen], day = date.getDay();
  const [es, en] = chosen === current ? NOW[chosen] : LATER[chosen];
  const body = [...(notice ? [sentence(notice)] : []), ...(data ? (data.hero.length ? [hero(data.hero, art, goTitle)] : []) : notice ? [] : [ghostHero])];
  const head = [
    ...header,
    { type: "Column", key: "greeting", gap: 4, padding: { bottom: 16, ...PAD }, children: [
      t(es, en, { style: "h1", bold: true, maxLines: 2 }),
      t(`${DAYS[day][0]}, ${PHRASE[chosen][0]}`, `${DAYS[day][1]}, ${PHRASE[chosen][1]}`, { style: "label" })] },
    { type: "SingleChildScrollView", key: "moments", direction: "horizontal", gap: 8, padding: { bottom: 16, ...PAD },
      children: MOMENTS.map((k) => pill(k, k === chosen)) },
    ...body,
    ...middle,
    ...(popup ? [menu(hasLive, adults)] : []),
  ];
  const rows = data ? data.rows.map((r) => row(r, goTitle, date)) : notice ? [] : [ghostRow(0), ghostRow(1)];
  const room = budget(head);
  let used = rows.reduce((n, r) => n + room.count(r), 0);
  while (used > room.max && rows.length) used -= room.count(rows.pop()); // Kino corta en silencio: mejor una fila menos
  const lead = header.length + 2 + body.length; // lo que va sobre el cielo: cabecera, saludo, píldoras y hero
  // ListView: Kino baja 4 imágenes a la vez y en orden; así la portada no espera detrás de todos los afiches.
  return { type: "Stack", key: "momentStack", flex: 1, children: [
    // el color de la página: el tema de Kino es uno solo, así que se cubre con una imagen fija detrás
    picture(art.bg, { key: "bg", aspect: "9:20", positioned: FILL }),
    { type: "ListView", key: "momentScroll", gap: 0, positioned: FILL, items: [
      { type: "Stack", key: "momentTop", fill: true, children: [
        picture(art.sky, { key: "sky", aspect: `412:${340 + top}`, positioned: { top: 0, left: 0, right: 0 } }),
        picture(art.deco, { aspect: "220:180", positioned: { top, right: 0, width: 220, height: 180 } }),
        { type: "Column", key: "momentPage", fill: true, children: head.slice(0, lead) },
      ] },
      ...head.slice(lead),
      ...rows.flat(),
      { type: "Spacer", key: "momentEnd", h: bottom },
    ] },
  ] };
}
