import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePlaySources, vodCdns, buildCdnUrl, resolve, episodes } from "../src/vod.js";
import { resetSession } from "../src/auth.js";
import { trialRoute, epOf } from "./trial-route.js";
import { randomBytes as nodeRandomBytes } from "node:crypto";
import { withConsts, C } from "./helpers/consts.js";

// Shim de Kino autocontenido (crypto para la sesión + config = formulario de Ajustes).
globalThis.kino = withConsts({
  crypto: { randomBytes: (n) => nodeRandomBytes(n).toString("hex") },
  error: (c, d) => Object.assign(new Error(c + ": " + d), { code: c }),
});

const fixture = (movieList) => ({
  name: "Peli",
  vodFreeFlag: 1,
  seriesFlag: 0,
  episodeList: [
    {
      totalMovieList: [{ quality: "1080p", movieList }],
      subtitleList: [{ language: "es", file: [{ url: "http://s/es.vtt", fileType: "vtt" }] }],
    },
  ],
});

const MOVIE = [{ contentId: "MC1", quality: "1080p", licenseList: [{ license: "token=abc&x=1" }] }];

test("parsePlaySources extrae variants y subtitles", () => {
  const ps = parsePlaySources(fixture(MOVIE));
  assert.equal(ps.variants[0].mediaCode, "MC1");
  assert.equal(ps.variants[0].token, "abc");
  assert.equal(ps.subtitles[0].url, "http://s/es.vtt");
});

test("parsePlaySources movieList vacío -> variants []", () => {
  assert.deepEqual(parsePlaySources(fixture([])).variants, []);
});

// forma real de v15/getSlbInfo de Oleada TV (tokens recortados)
const SLB = {
  cdn_list: [
    { cdn_id: "vod_Lt_mob_X", tag: "vod", main_addr: "pqgd.x.com", spared_addr: "cnbf.x.com",
      url_list: [{ tag: "free", url: "sign_type=cs&main_addr=pqgd.x.com&spared_addr=cnbf.x.com&token=C" }] },
    { cdn_id: "vod_aws_slb_ltmob01", tag: "vod", main_addr: "http://aws.x", spared_addr: "http://aws.x",
      url_list: [{ tag: "short", url: "sign_type=aws&token=S" }, { tag: "free", url: "sign_type=aws&main_addr=http://aws.x&spared_addr=http://aws.x&token=A&user_id=U" }] },
    { cdn_id: "vod_google_media_02", tag: "vod", main_addr: "http://goog.x", spared_addr: "http://goog2.x",
      url_list: [{ tag: "free", url: "sign_type=goog&main_addr=http://goog.x&spared_addr=http://goog2.x&token=G&user_id=U" }] },
    { cdn_id: "live_cf", tag: "live", main_addr: "http://live.x", url_list: [{ tag: "free", url: "sign_type=cfl&token=L" }] },
  ],
};

test("vodCdns: solo vod con token en URL (sin 'cs' ni vivo), google primero, principal + respaldo sin repetir", () => {
  const c = vodCdns(SLB);
  assert.deepEqual(c.map((x) => x.host), ["goog.x", "goog2.x", "aws.x"]);
  assert.equal(c[0].auth.token, "G"); // la entrada 'free'
  assert.equal(c[2].auth.token, "A");
});

test("buildCdnUrl arma la URL del CDN", () => {
  const u = buildCdnUrl("MC1", { main_addr: "goovdme.x", token: "T", user_id: "U" }, "goovdme.x");
  assert.ok(u.startsWith("http://goovdme.x/vod/MC1_media.ts?"));
  assert.ok(u.includes("media_code=MC1"));
  assert.ok(u.includes("token=T"));
  assert.ok(u.includes("app_id=" + C.apk));
});

function makeFetch(startPlay) {
  return async (url) => {
    let o;
    if (trialRoute(epOf(url), 1)) o = trialRoute(epOf(url), 1);
    else if (url.endsWith("/v10/startPlayVOD")) o = { returnCode: "0", data: startPlay };
    else if (url.endsWith("/v15/getSlbInfo"))
      o = {
        returnCode: "0",
        data: {
          cdn_list: [
            {
              cdn_id: "vod_google_media_02",
              tag: "vod",
              url_list: [{ tag: "free", url: "sign_type=goog&main_addr=http://goovdme.x/&token=T&user_id=U" }],
            },
          ],
        },
      };
    else o = { returnCode: "1", errorMessage: "unexpected " + url };
    return { status: 200, headers: {}, text: async () => JSON.stringify(o) };
  };
}

test("resolve sin variants lanza error claro", async () => {
  resetSession();
  await assert.rejects(resolve("v:C1:1", { fetchImpl: makeFetch(fixture([])) }), /VOD sin fuentes/);
  resetSession();
});

test("resolve camino feliz", async () => {
  resetSession();
  const r = await resolve("v:C1:1", { fetchImpl: makeFetch(fixture(MOVIE)) });
  assert.equal(r.mime, "video/mp4");
  assert.match(r.url, /^http:\/\/goovdme\.x\/vod\/MC1_media\.mp4\?/);
  assert.equal(r.subtitles[0].lang, "es");
  assert.equal(r.expiresInSeconds, undefined); // sin expired en la URL
  resetSession();
});

test("resolve arma url + alternatives: mejor pista en cada CDN/servidor, luego las demás pistas", async () => {
  resetSession();
  const tracks = [
    { contentId: "M480", quality: "480p", encodeFormat: "h264", videoFormat: "mp4" },
    { contentId: "M1080", quality: "1080p", encodeFormat: "h264", videoFormat: "mp4" },
    { contentId: "M720", quality: "720p", encodeFormat: "h265", videoFormat: "mp4" },
  ];
  const play = { episodeList: [{ totalMovieList: [{ movieList: tracks }] }] };
  const f = async (url) => {
    const u = String(url);
    const o = trialRoute(epOf(u), 1) ? trialRoute(epOf(u), 1)
      : u.endsWith("/v10/startPlayVOD") ? { returnCode: "0", data: play }
      : { returnCode: "0", data: SLB };
    return { status: 200, headers: {}, text: async () => JSON.stringify(o) };
  };
  const r = await resolve("v:C1:1", { fetchImpl: f });
  const all = [r, ...r.alternatives].map((x) => new URL(x.url).host + "/" + x.url.split("/vod/")[1].split("_")[0]);
  assert.deepEqual(all.slice(0, 4), ["goog.x/M1080", "goog2.x/M1080", "aws.x/M1080", "goog.x/M720"]);
  assert.ok(r.alternatives.length <= 8);
  assert.ok([r, ...r.alternatives].every((x) => x.mime === "video/mp4" && x.url.includes("token=")));
  resetSession();
});

test("resolve devuelve expiresInSeconds cuando hay expired", async () => {
  resetSession();
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const f = async (url) => {
    const u = String(url);
    let o;
    if (trialRoute(epOf(u), 1)) o = trialRoute(epOf(u), 1);
    else if (u.endsWith("/v10/startPlayVOD")) o = { returnCode: "0", data: fixture(MOVIE) };
    else
      o = {
        returnCode: "0",
        data: {
          cdn_list: [
            {
              cdn_id: "vod_google_media_02",
              tag: "vod",
              url_list: [{ tag: "free", url: "sign_type=goog&main_addr=http://goovdme.x/&token=T&user_id=U&expired=" + exp }],
            },
          ],
        },
      };
    return { status: 200, headers: {}, text: async () => JSON.stringify(o) };
  };
  const r = await resolve("v:C1:1", { fetchImpl: f });
  assert.ok(r.expiresInSeconds >= 30 && r.expiresInSeconds <= 86400);
  assert.ok(Math.abs(r.expiresInSeconds - 3300) <= 5); // 5 min de margen (Xuper): Kino re-resuelve antes de que venza el token
  resetSession();
});

test("episodes lee assetData.simpleProgramList (forma real del portal) con number y season", async () => {
  resetSession();
  const asset = {
    contentId: "S2",
    name: "Serie T2",
    simpleProgramList: [
      { contentId: "E1", name: "Serie T2_Serie T2-1", seriesNumber: 1 },
      { contentId: "E2", name: "Serie T2_Serie T2-2", seriesNumber: 2 },
    ],
    sameSeasonSeriesList: [{ contentId: "S1", seasonNumber: 1 }, { contentId: "S2", seasonNumber: 2 }],
  };
  const f = async (url) => {
    const u = String(url);
    const payload = trialRoute(epOf(u), 1)
      ? trialRoute(epOf(u), 1)
      : u.endsWith("/v4/getItemData")
        ? { returnCode: "0", data: { assetData: asset } }
        : { returnCode: "1", errorMessage: "no route" };
    return { status: 200, headers: {}, text: async () => JSON.stringify(payload) };
  };
  const r = await episodes("v:S2:0", { fetchImpl: f });
  assert.deepEqual(r.episodes.map((e) => [e.season, e.number, e.ref, e.title]), [[2, 1, "e:S2:1:E1", "Capítulo 1"], [2, 2, "e:S2:2:E2", "Capítulo 2"]]);
  assert.equal(r.series.title, "Serie");
  // chips de temporada (como Xuper): cada temporada es un título de serie del portal
  assert.deepEqual(r.seasons, [
    { id: "S1", ref: "v:S1:0", title: "Temporada 1", number: 1, current: false },
    { id: "S2", ref: "v:S2:0", title: "Temporada 2", number: 2, current: true },
  ]);
  resetSession();
});

test("subtitlesOf: formato en minúsculas (VTT→vtt), deducido de la URL si falta, ass/ssa aceptados, repetidos una vez, tope 30", async () => {
  const { subtitlesOf } = await import("../src/vod.js");
  const out = subtitlesOf([
    { language: "Spanish", url: "https://c/es.vtt", fileType: "VTT" },
    { language: "en", url: "https://c/en.srt?sig=1", fileType: "" },
    { language: "pt", url: "https://c/pt.ass", fileType: "ass" },
    { language: "fr", url: "https://c/fr", fileType: "WebVTT" },
    { language: "de", url: "https://c/de" },
    { language: "es", url: "https://c/es.vtt", fileType: "vtt" },
    { url: "" }, null,
  ]);
  assert.deepEqual(out, [
    { url: "https://c/es.vtt", lang: "Spanish", format: "vtt" },
    { url: "https://c/en.srt?sig=1", lang: "en", format: "srt" },
    { url: "https://c/pt.ass", lang: "pt", format: "ass" },
    { url: "https://c/fr", lang: "fr", format: "vtt" },
    { url: "https://c/de", lang: "de" },
  ]);
  assert.equal(subtitlesOf(Array.from({ length: 40 }, (_, i) => ({ url: `https://c/${i}.vtt` }))).length, 30);
});

test("audio: la versión que arranca en español va primero (MP4 con español, o español como primera pista); sin español, al final", async () => {
  const { rankVariants, spanishTier, audioLabel, parsePlaySources } = await import("../src/vod.js");
  const ps = parsePlaySources({ episodeList: [{ totalMovieList: [{ quality: "1080p", movieList: [
    { contentId: "TS-POR", quality: "1080p", encodeFormat: "h265", videoFormat: "ts", audioInfo: "por,spa,eng", licenseList: [{ license: "token=a" }] },
    { contentId: "MP4-SPA", quality: "720p", encodeFormat: "h264", videoFormat: "mp4", audioInfo: "spa,eng", licenseList: [{ license: "token=b" }] },
  ] }] }] });
  assert.deepEqual(ps.variants.map((v) => v.audio), [["por", "spa", "eng"], ["spa", "eng"]]);
  assert.deepEqual(rankVariants(ps.variants).map((v) => v.mediaCode), ["MP4-SPA", "TS-POR"], "Spanish from the start beats 1080p");
  assert.equal(spanishTier({ audio: ["eng"] }), 2);
  assert.equal(spanishTier({ audio: ["spa", "eng"], videoFormat: "ts" }), 0);
  assert.equal(spanishTier({ audio: ["por", "spa"], videoFormat: "mp4" }), 0);
  assert.equal(spanishTier({ audio: [] }), 0, "no tracks named: not punished");
  const best = rankVariants([{ mediaCode: "ENG", quality: "1080p", audio: ["eng"] }, { mediaCode: "SPA", quality: "480p", audio: ["spa"] }]);
  assert.equal(best[0].mediaCode, "SPA");
  assert.equal(audioLabel({ audio: ["por", "spa", "eng", "xyz"] }), "Portugués, Español, Inglés, XYZ");
});

test("enrichEpisodes: episodes without a still get the season's landscape art, never the icon", async () => {
  const { enrichEpisodes } = await import("../src/vod.js");
  const answer = { episodes: [{ number: 1, title: "Capítulo 1" }, { number: 2, title: "Capítulo 2", still: "https://x/own.jpg" }] };
  const asset = { posterList: [{ fileType: "icon", fileUrl: "http://x/icon.jpg" }, { fileType: "stage", fileUrl: "http://x/stage.jpg" }] };
  await enrichEpisodes(answer, asset, "S1", undefined);
  assert.equal(answer.episodes[0].still, "https://x/stage.jpg");
  assert.equal(answer.episodes[1].still, "https://x/own.jpg");
  const only = { episodes: [{ number: 1, title: "x" }] };
  await enrichEpisodes(only, { posterList: [{ fileType: "icon", fileUrl: "http://x/icon.jpg" }] }, "S1", undefined);
  assert.equal(only.episodes[0].still, undefined);
});
