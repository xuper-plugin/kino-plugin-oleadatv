// Transporte del portal (/api/portalCore/*): request cifrado con key_d, respuesta descifrada.
import { gunzipSync } from "fflate";
import { contentEncrypt, contentDecrypt, contentDecryptNative, utf8Encode, utf8Decode } from "./crypto.js";
import { cookieHeader } from "./session.js";
import { PORTAL_HOST, PORTAL_HOST_SPARE } from "./constants.js";
import { needConsts } from "./consts.js";

// Failover de host como en Xuper (hostOrder): el que respondió último va primero. Comparten sesión.
let _preferred = null;
function hostOrder() {
  const all = [PORTAL_HOST, PORTAL_HOST_SPARE];
  return _preferred ? [_preferred, ...all.filter((h) => h !== _preferred)] : all;
}
export function _resetHosts() {
  _preferred = null;
}
// Falla de transporte (red, HTML, 5xx, no descifrable): vale la pena otro host. Un returnCode del portal no.
function isTransport(e) {
  return !(e instanceof PortalError) || /^(http|decode)/.test(String(e.returnCode));
}

export class PortalError extends Error {
  constructor(returnCode, message, path) {
    super(`${path}: returnCode=${returnCode} ${JSON.stringify(message)}`);
    this.name = "PortalError";
    this.returnCode = returnCode;
    this.detail = message;
  }
}

export function buildRequestBody(sess, endpoint, bean, { authed = true, host } = {}) {
  const C = needConsts();
  const deviceBody = { ...C.device, sn: sess.sn || "", deviceToken: "", reserve1: "" };
  const body = {
    ...deviceBody,
    ...(authed ? { userId: sess.userId || "", userToken: sess.userToken } : {}),
    ...(bean || {}),
  };
  const wire = contentEncrypt(utf8Encode(JSON.stringify(body)), sess.keyD);
  return {
    url: "https://" + (host || PORTAL_HOST) + "/api/portalCore/" + endpoint,
    headers: {
      apk: C.apk,
      apkVer: C.apkVer,
      spkgVer: C.spkgVer,
      "Content-type": "application/json;charset=utf-8",
      "Cache-Control": "no-store",
      Cookie: cookieHeader(sess),
    },
    body: wire,
  };
}

// Texto de la respuesta cifrada vía kino.crypto (gunzip nativo si hace falta); null => usar la ruta JS.
function nativeText(txt, keyD) {
  const b64 = contentDecryptNative(txt, keyD, "base64");
  if (b64 === null) return null;
  if (b64.startsWith("H4sI")) {
    const k = globalThis.kino.crypto;
    if (typeof k.gunzip !== "function") return null;
    try {
      const t = k.gunzip(b64);
      return typeof t === "string" ? t : null;
    } catch (_) {
      return null;
    }
  }
  const k = globalThis.kino.crypto;
  if (typeof k.convert === "function") { try { const t = k.convert(b64, "base64", "utf8"); if (typeof t === "string") return t; } catch (_) { /* segundo descifrado */ } }
  return contentDecryptNative(txt, keyD, "utf8");
}

// medición (temporal): cuánto tarda cada paso de la última respuesta del portal y por qué ruta se descifró
export const lastDecode = {};
export function decodeResponse(rawText, keyD, status = 0) {
  const txt = String(rawText == null ? "" : rawText).trim();
  lastDecode.len = txt.length; lastDecode.path = "plain"; lastDecode.decMs = 0; lastDecode.parseMs = 0;
  try {
    const obj = JSON.parse(txt);
    if (obj && typeof obj === "object" && !Array.isArray(obj)) return obj;
  } catch (_) {
    // no es JSON en claro
  }
  if (!txt || txt[0] === "<" || txt[0] === "!" || status >= 400) {
    throw new PortalError(
      "http" + (status || "?"),
      "respuesta no-JSON (" + txt.slice(0, 80) + ")",
      "portal",
    );
  }
  let obj;
  try {
    const t0 = Date.now();
    let text = nativeText(txt, keyD);
    lastDecode.path = text === null ? "js" : "native";
    if (text === null) {
      let pt = contentDecrypt(txt, keyD);
      if (pt[0] === 0x1f && pt[1] === 0x8b) pt = gunzipSync(pt);
      text = utf8Decode(pt);
    }
    const t1 = Date.now();
    obj = JSON.parse(text);
    lastDecode.decMs = t1 - t0; lastDecode.parseMs = Date.now() - t1; lastDecode.textLen = text.length;
  } catch (e) {
    throw new PortalError("decode", "respuesta no descifrable: " + (e && e.name), "portal");
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    throw new PortalError("decode", "respuesta descifrada no es objeto JSON", "portal");
  }
  return obj;
}

export async function call(sess, endpoint, bean, { authed = true, host, fetchImpl } = {}) {
  const f = fetchImpl || globalThis.kino?.fetch;
  if (typeof f !== "function") throw new PortalError("transport", "fetch no disponible", endpoint);
  let lastErr;
  for (const h of host ? [host] : hostOrder()) {
    let ans;
    try {
      const { url, headers, body } = buildRequestBody(sess, endpoint, bean, { authed, host: h });
      const res = await f(url, { method: "POST", headers, body, cookies: false });
      const status = Number(res?.status) || 0;
      let text;
      if (typeof res?.text === "function") text = await res.text();
      else if (typeof res?.body === "string") text = res.body;
      else if (res?.body instanceof Uint8Array) text = utf8Decode(res.body);
      else text = "";
      ans = decodeResponse(text, sess.keyD, status);
    } catch (e) {
      if (!isTransport(e)) throw e;
      lastErr = e;
      continue;
    }
    if (!host) _preferred = h;
    if (String(ans.returnCode) !== "0") {
      throw new PortalError(ans.returnCode, ans.errorMessage, endpoint);
    }
    return ans;
  }
  throw lastErr;
}

// GET sin cuerpo cifrado (epg/*): mismos headers y failover de host que call(); la respuesta va en claro o cifrada.
export async function callGet(sess, pathWithQuery, { fetchImpl } = {}) {
  const f = fetchImpl || globalThis.kino?.fetch;
  if (typeof f !== "function") throw new PortalError("transport", "fetch no disponible", pathWithQuery);
  const { headers } = buildRequestBody(sess, "x", {});
  let lastErr;
  for (const h of hostOrder()) {
    let ans;
    try {
      const tf = Date.now();
      const res = await f("https://" + h + "/api/portalCore/" + pathWithQuery, { method: "GET", headers, cookies: false });
      const status = Number(res?.status) || 0;
      const tt = Date.now();
      const text = typeof res?.text === "function" ? await res.text() : typeof res?.body === "string" ? res.body : "";
      lastDecode.fetchMs = tt - tf; lastDecode.textMs = Date.now() - tt;
      ans = decodeResponse(text, sess.keyD, status);
    } catch (e) {
      if (!isTransport(e)) throw e;
      lastErr = e;
      continue;
    }
    _preferred = h;
    if (String(ans.returnCode) !== "0") throw new PortalError(ans.returnCode, ans.errorMessage, pathWithQuery);
    return ans;
  }
  throw lastErr;
}
