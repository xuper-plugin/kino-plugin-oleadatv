// Renders the small PNG pictures the screens draw as data: images (Kino has no gradient, and no outlined text):
//   SCRIM_TOP    1024 x 64     vertical ramp, #070D24 (0.88) at the top to transparent at the bottom (TV: behind the top nav)
// Also src/ui/momentosArt.js: the phone Home "by time of day" (sky, page colour, hero scrim and sun/moon/stars per moment).
// Node built-ins only (zlib). Run `node scripts/render-ui-art.mjs` to rewrite src/tv/art.js; the test compares it with this output.
// The scrims are wide (or tall) on purpose: Kino's Image has `cover` and `contain` but no stretch, and a ramp whose lines are all
// the same looks the same however `cover` crops it, so it fills any box.
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const BG = [0x07, 0x0d, 0x24]; // Oleada TV theme background #070D24

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const head = Buffer.alloc(8); head.writeUInt32BE(data.length, 0); head.write(type, 4, "ascii");
  const tail = Buffer.alloc(4); tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, tail]);
};

/** An indexed PNG: `palette` = [[r,g,b,a], ...], `pixel(x, y)` = its index. 1, 2, 4 or 8 bits per pixel by the palette's size. */
function png(w, h, palette, pixel) {
  const bits = palette.length <= 2 ? 1 : palette.length <= 4 ? 2 : palette.length <= 16 ? 4 : 8;
  const stride = Math.ceil((w * bits) / 8);
  const raw = Buffer.alloc((stride + 1) * h);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const line = Buffer.alloc(stride);
    for (let x = 0; x < w; x++) {
      const v = pixel(x, y);
      if (bits === 8) line[x] = v;
      else { const at = x * bits; line[at >> 3] |= v << (8 - bits - (at & 7)); }
    }
    // filter "Up" when the line equals the one above (a run of zeros deflates to almost nothing), else "None"
    const same = y > 0 && line.equals(prev);
    raw[y * (stride + 1)] = same ? 2 : 0;
    if (!same) line.copy(raw, y * (stride + 1) + 1);
    prev = line;
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = bits; ihdr[9] = 3;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr),
    chunk("PLTE", Buffer.from(palette.flatMap((c) => [c[0], c[1], c[2]]))), chunk("tRNS", Buffer.from(palette.map((c) => c[3]))),
    chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
const dataUrl = (buf) => "data:image/png;base64," + buf.toString("base64");

/** A ramp of alpha over `stops` ([[position 0..1, alpha 0..1], ...]) in colour BG. `across`: along x (else along y). */
function ramp(w, h, stops, across, color = BG) {
  const at = (t) => {
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [a, p] = stops[i - 1], [b, q] = stops[i]; return p + ((q - p) * (t - a)) / (b - a || 1); }
    return stops[stops.length - 1][1];
  };
  const n = across ? w : h;
  const alphas = Array.from({ length: n }, (_, i) => Math.round(at(n === 1 ? 0 : i / (n - 1)) * 255));
  const levels = [...new Set(alphas)].sort((a, b) => a - b);
  return png(w, h, levels.map((a) => [...color, a]), (x, y) => levels.indexOf(alphas[across ? x : y]));
}

// ---- phone Home by time of day (src/ui/momentos.js): colours and positions of the approved drawing, in dp of a 412 dp phone ----
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const MOMENT_ART = {
  manana: { bg: "#0b2148", sky: [[0, "#f0a03c"], [0.55, "#3f6fb0"], [1, "#0b2148"]], orb: { x: 347, y: 83, r: 31, color: "#ffd45e", glow: "#ffc93c", blur: 60 } },
  tarde: { bg: "#141a40", sky: [[0, "#c2502f"], [0.58, "#5a3570"], [1, "#141a40"]], orb: { x: 350, y: 94, r: 32, color: "#ff8a4a", glow: "#ff7a3c", blur: 60 } },
  noche: { bg: "#070D24", sky: [[0, "#1b3f86"], [1, "#070D24"]], orb: { x: 347, y: 83, r: 31, color: "#eaf3ff", glow: "#9cc7ff", blur: 50 } },
  trasnocho: { bg: "#05040d", sky: [[0, "#2a1450"], [1, "#05040d"]], crescent: { x: 364, y: 76, r: 22, dx: -12, dy: 6, color: "#dfe6ff" },
    stars: [[250, 40, 0.9], [300, 84, 0.6], [352, 46, 1], [334, 128, 0.7], [376, 98, 0.5], [282, 142, 0.8], [226, 96, 0.5], [366, 160, 0.8], [198, 30, 0.6]] },
};
const DECO = { w: 220, h: 180, s: 2, left: 412 - 220, top: 0 }; // the box of sun/moon/stars, against the right edge

/** A vertical gradient, one colour per line: 1024 x 256, so `cover` keeps the whole ramp in any box narrower than 4:1. */
function sky(stops) {
  const at = (t) => {
    const i = Math.max(1, stops.findIndex(([p]) => t <= p));
    const [a, c] = stops[i - 1], [b, d] = stops[i], from = hex(c), to = hex(d);
    return from.map((v, k) => Math.round(v + ((to[k] - v) * (t - a)) / (b - a)));
  };
  return png(1024, 256, Array.from({ length: 256 }, (_, y) => [...at(y / 255), 255]), (x, y) => y);
}

/** CSS `box-shadow: 0 0 blur` of a circle of radius r: the disk under a gaussian (sigma = blur/2), by distance from its centre. */
function glowOf(r, blur) {
  const s = blur / 2;
  const table = Array.from({ length: 2 * (r + blur) + 1 }, (_, n) => {
    let sum = 0;
    for (let x = -r + 0.5; x < r; x++) for (let y = -r + 0.5; y < r; y++) if (x * x + y * y <= r * r) sum += Math.exp(-((x - n / 2) ** 2 + y * y) / (2 * s * s));
    return Math.min(1, sum / (2 * Math.PI * s * s));
  });
  return (d) => table[Math.round(d * 2)] ?? 0;
}

function deco({ orb, crescent, stars = [] }, box = DECO, levels = 64) {
  const main = orb || crescent, color = hex(main.color), glow = orb ? hex(orb.glow) : color;
  const halo = orb ? glowOf(orb.r, orb.blur) : () => 0;
  const cover = (d, r) => Math.max(0, Math.min(1, (r - d) * box.s + 0.5)); // anti-aliased disk
  const palette = [], seen = new Map();
  const index = (rgb, a) => {
    const k = a ? `${rgb},${a}` : "0";
    if (!seen.has(k)) { seen.set(k, palette.length); palette.push(a ? [...rgb, a] : [0, 0, 0, 0]); }
    return seen.get(k);
  };
  const w = box.w * box.s, h = box.h * box.s, cells = new Uint8Array(w * h);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const x = box.left + (px + 0.5) / box.s, y = box.top + (py + 0.5) / box.s;
    const d = Math.hypot(x - main.x, y - main.y);
    let f = cover(d, main.r);
    if (crescent) f = Math.min(cover(Math.hypot(x - main.x - crescent.dx, y - main.y - crescent.dy), main.r), 1 - f); // CSS shadow: outside its own circle
    f = Math.round(f * 4) / 4;
    const g = (Math.round(halo(d) * levels) / levels) * (1 - f), a = f + g;
    let rgb = color.map((c, k) => (a ? Math.round((c * f + glow[k] * g) / a) : 0)), alpha = Math.round(a * 255);
    for (const [sx, sy, op] of stars) {
      const s = cover(Math.hypot(x - sx - 1.5, y - sy - 1.5), 1.5);
      if (s > 0) { rgb = [255, 255, 255]; alpha = Math.round((Math.round(s * 4) / 4) * op * 255); }
    }
    cells[py * w + px] = index(rgb, alpha);
  }
  return png(w, h, palette, (x, y) => cells[y * w + x]);
}

// ---- the same Home on the TV (src/ui/momentosTv.js), in the drawing's 960 x 540 dp ----
// The sun or moon is 104 dp in the middle of a 252 dp box (its halo fades out before the edge); the crescent's bite grows with it.
const TV_ORB = { w: 252, h: 252, s: 1.5, left: -126, top: -126 };
const TV_MOONS = {
  manana: { orb: { x: 0, y: 0, r: 52, color: "#ffe08a", glow: "#ffd060", blur: 80 } },
  tarde: { orb: { x: 0, y: 0, r: 52, color: "#ff8a4a", glow: "#ff7a3c", blur: 80 } },
  noche: { orb: { x: 0, y: 0, r: 52, color: "#eaf3ff", glow: "#9cc7ff", blur: 70 } },
  trasnocho: { crescent: { x: 0, y: 0, r: 52, dx: -28, dy: 14, color: "#dfe6ff" } },
};
/** The drawing's sixty stars over the top 250 dp of the screen, in one picture. */
function stars() {
  const W = 1440, H = 375, cells = new Uint8Array(W * H), levels = [0];
  for (let i = 0; i < 60; i++) {
    const r = ((1 + (i % 3)) / 2) * 1.5, cx = ((i * 173) % 960) * 1.5 + r, cy = ((i * 97) % 250) * 1.5 + r, a = 0.35 + (i % 5) / 9;
    for (let y = Math.floor(cy - r); y < cy + r + 1 && y < H; y++) for (let x = Math.floor(cx - r); x < cx + r + 1 && x < W; x++) {
      const v = Math.round(Math.max(0, Math.min(1, r - Math.hypot(x + 0.5 - cx, y + 0.5 - cy) + 0.5)) * a * 8) / 8;
      if (!v) continue;
      if (!levels.includes(v)) levels.push(v);
      cells[y * W + x] = levels.indexOf(v);
    }
  }
  return png(W, H, levels.map((a) => [255, 255, 255, Math.round(a * 255)]), (x, y) => cells[y * W + x]);
}

/** What src/ui/momentosArt.js holds. */
export function momentArt() {
  const moments = Object.entries(MOMENT_ART).map(([key, m]) => `  ${key}: ${JSON.stringify({
    bg: dataUrl(png(8, 8, [[...hex(m.bg), 255]], () => 0)),
    sky: dataUrl(sky(m.sky)),
    scrim: dataUrl(ramp(1024, 256, [[0, 0], [0.35, 0], [1, 0xf2 / 255]], false, hex(m.bg))),
    deco: dataUrl(deco(m)),
  })},`);
  return [
    "// Generated by scripts/render-ui-art.mjs (node scripts/render-ui-art.mjs). Do not edit by hand.",
    `export const VEIL = ${JSON.stringify(dataUrl(png(8, 8, [[255, 255, 255, 0x24]], () => 0)))};`,
    `export const CLEAR = ${JSON.stringify(dataUrl(png(8, 8, [[0, 0, 0, 0]], () => 0)))};`,
    "export const ART = {",
    ...moments,
    "};",
    "export const TV_ORB = {",
    ...Object.entries(TV_MOONS).map(([key, m]) => `  ${key}: ${JSON.stringify(dataUrl(deco(m, TV_ORB)))},`),
    "};",
    // the TV drawing's morning has a pink band the phone's does not
    `export const TV_MORNING = ${JSON.stringify(dataUrl(sky([[0, "#f7a64b"], [0.34, "#e8799a"], [0.68, "#2a3f86"], [1, "#0b1433"]])))};`,
    `export const TV_STARS = ${JSON.stringify(dataUrl(stars()))};`,
    `export const TV_SHADE = ${JSON.stringify(dataUrl(ramp(1024, 256, [[0, 0], [0.25, 0], [1, 0xdd / 255]], false, [0, 0, 0])))};`,
    "",
  ].join("\n");
}

/** What src/tv/art.js holds. */
export function art() {
  const scrimTop = dataUrl(ramp(1024, 64, [[0, 0.88], [0.55, 0.6], [1, 0]], false));
  return [
    "// Generated by scripts/render-ui-art.mjs (node scripts/render-ui-art.mjs). Do not edit by hand.",
    "// Kino draws no gradient and no outlined text: these are the small PNGs the Cine screens use instead (see brand.js).",
    `export const SCRIM_TOP = ${JSON.stringify(scrimTop)};`,
    "",
  ].join("\n");
}

// ---- the support screen (src/paywall.js): the sunset of the drawing, its sun and its layered waves ----
const PHONE_WAVES = { w: 404, h: 670, paths: [
  ["#2b7fc4", "M0 92C60 40 118 40 170 84s110 60 160 10 60-30 74-22V670H0z"],
  ["#1c5aa3", "M0 150c44-44 96-52 146-10 30 26 74 34 112 6 44-34 90-40 146 6V670H0z"],
  ["#eaf6ff", "M0 92C60 40 118 40 170 84c12 10 24 18 36 24-30 2-50-10-70-24C90 54 50 62 0 104z"],
  ["#0f3672", "M0 214c50-34 104-34 156-2 52 30 102 30 150 0 36-22 66-24 98-10V670H0z"],
  ["#0a1f4a", "M0 300c60-26 116-24 170 0 60 26 120 26 234-6V670H0z"]] };
const TV_WAVES = { w: 960, h: 360, paths: [
  ["#2b7fc4", "M0 92C60 40 118 40 170 84s110 60 160 10 120-40 190 6 130 40 190-4 160-30 250 14V360H0z"],
  ["#eaf6ff", "M0 92C60 40 118 40 170 84c12 10 24 18 36 24-30 2-50-10-70-24C90 54 50 62 0 104z"],
  ["#1c5aa3", "M0 150c44-44 96-52 146-10 30 26 74 34 112 6 60-46 130-40 200 6s150 40 220 0 190-30 282 10V360H0z"],
  ["#0f3672", "M0 224c80-40 160-34 240 0s170 30 250-4 170-30 240 2 150 26 230-2V360H0z"],
  ["#0a1f4a", "M0 296c90-26 180-20 270 4s190 20 280-6 260-20 410 6V360H0z"]] };

/** The points of an SVG path made of M, C, c, S, s, V, H and z, its curves cut into straight pieces. */
function outline(d) {
  const tok = d.match(/[a-zA-Z]|-?(?:\d*\.)?\d+/g), pts = [];
  let cmd = "", i = 0, x = 0, y = 0, cx = 0, cy = 0;
  const num = () => Number(tok[i++]);
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === "z") continue;
    if (cmd === "M") { x = cx = num(); y = cy = num(); pts.push([x, y]); continue; }
    if (cmd === "V" || cmd === "H") { if (cmd === "V") y = num(); else x = num(); cx = x; cy = y; pts.push([x, y]); continue; }
    const rel = cmd === cmd.toLowerCase(), bx = rel ? x : 0, by = rel ? y : 0;
    const a = /c/i.test(cmd) ? [bx + num(), by + num()] : [2 * x - cx, 2 * y - cy]; // S: the last control, mirrored
    const b = [bx + num(), by + num()], e = [bx + num(), by + num()];
    for (let k = 1; k <= 24; k++) {
      const t = k / 24, u = 1 - t;
      pts.push([u * u * u * x + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * e[0], u * u * u * y + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * e[1]]);
    }
    [cx, cy] = b; [x, y] = e;
  }
  return pts;
}

/** The paths filled one over the other on a clear ground, 1.5 px per unit, four samples a pixel. */
function waves({ w, h, paths }) {
  const S = 1.5, W = Math.round(w * S), H = Math.round(h * S), N = 2;
  const layer = new Uint8Array(W * N * H * N);
  paths.forEach(([, d], p) => {
    const pts = outline(d).map(([x, y]) => [x * S * N, y * S * N]);
    for (let row = 0; row < H * N; row++) {
      const y = row + 0.5, xs = [];
      for (let k = 0; k < pts.length; k++) {
        const [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % pts.length];
        if ((ay <= y) !== (by <= y)) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) layer.fill(p + 1, row * W * N + Math.max(0, Math.round(xs[k])), row * W * N + Math.min(W * N, Math.round(xs[k + 1])));
    }
  });
  const colours = paths.map(([c]) => hex(c)), palette = [], seen = new Map(), cells = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const on = [];
    for (let j = 0; j < N * N; j++) { const l = layer[(y * N + (j >> 1)) * W * N + x * N + (j % N)]; if (l) on.push(l); }
    const rgba = on.length ? [0, 1, 2].map((c) => Math.round(on.reduce((s, l) => s + colours[l - 1][c], 0) / on.length)).concat(Math.round((on.length * 255) / (N * N))) : [0, 0, 0, 0];
    const k = rgba.join();
    if (!seen.has(k)) { seen.set(k, palette.length); palette.push(rgba); }
    cells[y * W + x] = seen.get(k);
  }
  return png(W, H, palette, (x, y) => cells[y * W + x]);
}

/** What src/ui/paywallArt.js holds. */
export function paywallArt() {
  const sun = deco({ orb: { x: 0, y: 0, r: 70, color: "#ffe08a", glow: "#ffd060", blur: 85 } }, { w: 290, h: 290, s: 1.5, left: -145, top: -145 });
  const line = (name, url) => `export const ${name} = ${JSON.stringify(dataUrl(url))};`;
  return [
    "// Generated by scripts/render-ui-art.mjs (node scripts/render-ui-art.mjs). Do not edit by hand.",
    line("PHONE_SKY", sky([[0, "#f7a64b"], [0.26, "#e8799a"], [0.44, "#5a4aa0"], [0.6, "#0d2a5e"], [1, "#0d2a5e"]])),
    line("TV_SKY", sky([[0, "#f7a64b"], [0.34, "#e8799a"], [0.62, "#5a4aa0"], [1, "#0d2a5e"]])),
    line("SUN", sun),
    line("PHONE_WAVES", waves(PHONE_WAVES)),
    line("TV_WAVES", waves(TV_WAVES)),
    line("PANEL", png(8, 8, [[...hex("#070D24"), 0xb8]], () => 0)),
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "src", "tv", "art.js"), art());
  writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "src", "ui", "momentosArt.js"), momentArt());
  writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "src", "ui", "paywallArt.js"), paywallArt());
}
