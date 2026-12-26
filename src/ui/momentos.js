// Inicio del teléfono "según la hora": cielo, saludo, píldoras, hero de revista y filas. Vista pura: los datos llegan ya leídos.
// Medidas del diseño (412 dp de ancho); Kino solo admite su escala de tamaños y espacios, así que lo que no está en ella se
// logra con `positioned` (cualquier dp), `aspect` o un padding alrededor de la imagen.
import { MOMENTS } from "../momentos.js";
import { ART, VEIL } from "./momentosArt.js";

const t = (text, textEn, extra) => ({ type: "Text", text, textEn, ...extra });
const picture = (url, extra) => ({ type: "Image", url, fit: "cover", alt: "", altEn: "", ...extra });
const FILL = { top: 0, left: 0, right: 0, bottom: 0 };
const PAD = { start: 16, end: 16 };

const PILLS = { manana: ["Mañana", "Morning"], tarde: ["Tarde", "Afternoon"], noche: ["Noche", "Night"], trasnocho: ["Trasnocho", "Late night"] };
const NOW = { manana: ["Buenos días", "Good morning"], tarde: ["Buenas tardes", "Good afternoon"], noche: ["Buenas noches", "Good evening"], trasnocho: ["Buenas noches", "Good evening"] };
const LATER = { manana: ["Para la mañana", "For the morning"], tarde: ["Para la tarde", "For the afternoon"], noche: ["Para la noche", "For the evening"], trasnocho: ["Para el trasnocho", "For late night"] };
const PHRASE = {
  manana: ["con los niños en la casa", "with the kids at home"], tarde: ["anime y acción", "anime and action"],
  noche: ["para quedarse despierto", "a night to stay up"], trasnocho: ["con la luz apagada", "with the lights off"] };
const DAYS = [["Domingo", "Sunday"], ["Lunes", "Monday"], ["Martes", "Tuesday"], ["Miércoles", "Wednesday"], ["Jueves", "Thursday"], ["Viernes", "Friday"], ["Sábado", "Saturday"]];
const WEEKEND_TITLE = "Maratón de fin de semana"; // de lunes a jueves el teléfono la llama "Para seguir entre semana"

export const brand = (key) => ({ type: "Row", key: "brand", gap: 4, crossAxisAlignment: "center", children: [
  t("Oleada", "Oleada", { style: "h3", bold: true }),
  t("TV", "TV", { style: "h3", bold: true, ...(key === "noche" || key === "trasnocho" ? { color: "primary" } : {}) })] });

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
    ...(selected ? [] : [picture(VEIL, { positioned: FILL })]),
    t(...PILLS[k], { style: "label", bold: true, maxLines: 1, padding: { top: 8, bottom: 8, ...PAD } })] });

// Tarjeta de revista: el póster da el alto (a 412 dp, 380 la grande y 186 cada pequeña), el degradado y el texto van encima.
function heroCard(i, big, scrim, goTitle, extra) {
  return { type: "Stack", key: "hero-" + i.id, radius: "large", onTap: goTitle(i), ...extra, children: [
    picture(i.poster, { aspect: big ? "219:380" : "153:186", alt: i.title, altEn: i.title }),
    picture(scrim, { positioned: FILL }),
    { type: "Column", gap: 4, positioned: { left: 13, right: 10, bottom: 11 }, children: [
      ...(big && i.tag ? [{ type: "Badge", text: i.tag.es, textEn: i.tag.en, color: "primary" }] : []),
      t(i.title, i.title, { style: big ? "h2" : "h4", bold: true, maxLines: 2 }),
      ...(i.genre ? [t(i.genre.es, i.genre.en, { style: "p", maxLines: 1, opacity: 0.8 })] : [])] }] };
}

function hero(items, scrim, goTitle) {
  const [first, ...rest] = items;
  return { type: "Row", key: "hero", gap: 8, padding: PAD, children: [
    heroCard(first, true, scrim, goTitle, { flex: 10 }),
    { type: "Column", key: "hero-side", flex: 7, gap: 8, children: rest.map((i) => heroCard(i, false, scrim, goTitle)) }] };
}

// 236x134 (w 240 menos 4 de padding) y 108x162 (w 120 menos 12): Kino no admite 236 ni 108 como tamaño.
function row(r, goTitle, weekday) {
  const es = r.title === WEEKEND_TITLE && weekday ? "Para seguir entre semana" : r.title;
  const en = es !== r.title ? "Keep watching this week" : r.titleEn;
  const card = (c) => ({ type: "Column", key: `m-${r.id}-${c.id}`, w: r.wide ? 240 : 120, padding: { end: r.wide ? 4 : 12 }, onTap: goTitle(c), children: [
    picture((r.wide && c.backdrop) || c.poster, { aspect: r.wide ? "236:134" : "2:3", radius: r.wide ? "large" : "medium", alt: c.title, altEn: c.title })] });
  return [t(es, en, { key: "mhead-" + r.id, style: "h3", bold: true, maxLines: 1, padding: { top: 24, bottom: 8, ...PAD } }),
    { type: "SingleChildScrollView", key: "mrow-" + r.id, direction: "horizontal", gap: r.wide ? 8 : 0, padding: { start: 16, end: 4 }, children: r.items.map(card) }];
}

/**
 * El árbol de la página: `chosen` el momento elegido, `current` el de la hora, `data` = { hero, rows }, `date` la hora local,
 * `header` los nodos de arriba (vacío sin immersive), `top` el inset superior, `middle` lo que va entre el hero y las filas.
 * `budget(nodos)` recibe lo fijo y devuelve cuántos nodos quedan para las filas.
 */
export function momentPage({ chosen, current, data, date, header, top, bottom, middle, hasLive, adults, goTitle, budget }) {
  const art = ART[chosen], day = date.getDay(), weekday = day >= 1 && day <= 4;
  const [es, en] = chosen === current ? NOW[chosen] : LATER[chosen];
  const head = [
    ...header,
    { type: "Column", key: "greeting", gap: 4, padding: { bottom: 16, ...PAD }, children: [
      t(es, en, { style: "h1", bold: true, maxLines: 2 }),
      t(`${DAYS[day][0]}, ${PHRASE[chosen][0]}`, `${DAYS[day][1]}, ${PHRASE[chosen][1]}`, { style: "label" })] },
    { type: "SingleChildScrollView", key: "moments", direction: "horizontal", gap: 8, padding: { bottom: 16, ...PAD },
      children: MOMENTS.map((k) => pill(k, k === chosen)) },
    hero(data.hero, art.scrim, goTitle),
    ...middle,
    menu(hasLive, adults),
  ];
  const rows = data.rows.map((r) => row(r, goTitle, weekday));
  const room = budget(head);
  let used = rows.reduce((n, r) => n + room.count(r), 0);
  while (used > room.max && rows.length) used -= room.count(rows.pop()); // Kino corta en silencio: mejor una fila menos
  return { type: "SingleChildScrollView", key: "momentScroll", children: [{ type: "Stack", key: "momentStack", children: [
    picture(art.bg, { positioned: FILL }),
    picture(art.sky, { positioned: { top: 0, left: 0, right: 0, height: 340 + top } }),
    picture(art.deco, { aspect: "220:180", positioned: { top, right: 0, width: 220, height: 180 } }),
    { type: "Column", key: "momentPage", fill: true, padding: { bottom }, children: [...head, ...rows.flat()] },
  ] }] };
}
