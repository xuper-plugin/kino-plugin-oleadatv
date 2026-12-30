var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// node_modules/fflate/esm/browser.js
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
var max = function(a) {
  var m = a[0];
  for (var i2 = 1; i2 < a.length; ++i2) {
    if (a[i2] > m)
      m = a[i2];
  }
  return m;
};
var bits = function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
};
var bits16 = function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
};
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8;
  var noBuf = !buf, fst = st.i;
  var resize = noBuf || fst != 2;
  var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  if (!sl || final && !lm)
    return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
  if (noBuf)
    buf = new u8(sl * 3);
  var cbuf = function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf);
      buf = nbuf;
    }
  };
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      pos += 3;
      if (!type) {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t5 = s + l;
        if (t5 > sl) {
          if (fst)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + l);
        buf.set(dat.subarray(s, Math.min(t5, s + buf.length - bt)), bt);
        st.b = bt += l, st.p = pos = t5 * 8, st.f = final;
        continue;
      } else if (type == 1)
        lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
      else if (type == 2) {
        var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
        var tl = hLit + bits(dat, pos + 5, 31) + 1;
        pos += 14;
        var ldt = new u8(tl);
        var clt = new u8(19);
        for (var i2 = 0; i2 < hcLen; ++i2) {
          clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
        }
        pos += hcLen * 3;
        var clb = max(clt), clbmsk = (1 << clb) - 1;
        var clm = hMap(clt, clb, 1);
        for (var i2 = 0; i2 < tl; ) {
          var r = clm[bits(dat, pos, clbmsk)];
          pos += r & 15;
          var s = r >> 4;
          if (s < 16) {
            ldt[i2++] = s;
          } else {
            var c = 0, n = 0;
            if (s == 16)
              n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
            else if (s == 17)
              n = 3 + bits(dat, pos, 7), pos += 3;
            else if (s == 18)
              n = 11 + bits(dat, pos, 127), pos += 7;
            while (n--)
              ldt[i2++] = c;
          }
        }
        var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
        lbt = max(lt);
        dbt = max(dt);
        lm = hMap(lt, lbt, 1);
        dm = hMap(dt, dbt, 1);
      } else
        err(1);
      if (pos > tbts) {
        if (fst)
          err(0);
        break;
      }
    }
    if (resize)
      cbuf(bt + 131072);
    var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
    var lpos = pos;
    for (; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      pos += c & 15;
      if (pos > tbts) {
        if (fst)
          err(0);
        break;
      }
      if (!c)
        err(2);
      if (sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b = fleb[i2];
          add = bits(dat, pos, (1 << b) - 1) + fl[i2];
          pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        if (!d)
          err(3);
        pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          if (fst)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          if (shift + bt < 0)
            err(3);
          for (; bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final;
    if (lm)
      final = 1, st.m = lbt, st.d = dm, st.n = dbt;
  } while (!final && (resize || bt < buf.length));
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var et = /* @__PURE__ */ new u8(0);
var gzs = function(d) {
  if (d[0] != 31 || d[1] != 139 || d[2] != 8)
    err(6, "invalid gzip data");
  var flg = d[3];
  var st = 10;
  if (flg & 4)
    st += (d[10] | d[11] << 8) + 2;
  for (var zs = (flg >> 3 & 1) + (flg >> 4 & 1); zs > 0; zs -= !d[st++])
    ;
  return st + (flg & 2);
};
var gzl = function(d) {
  var l = d.length;
  return (d[l - 4] | d[l - 3] << 8 | d[l - 2] << 16 | d[l - 1] << 24) >>> 0;
};
function gunzipSync(data, opts) {
  var st = gzs(data), sc = data.length - st - 8, su = gzl(data);
  if (sc < 0 || su > sc * 1032)
    err(6, "invalid gzip data");
  return inflt(data.subarray(st, -8), { i: 2 }, opts && opts.out || new u8(su), opts && opts.dictionary);
}
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}

// node_modules/@noble/hashes/_u64.js
var fromNumH = (n) => n / 2 ** 32 | 0;
var fromNumL = (n) => n >>> 0;
function setU64FromNum(view, byteOffset, n, isLE2) {
  const h = fromNumH(n);
  const l = fromNumL(n);
  view.setUint32(byteOffset, isLE2 ? l : h, isLE2);
  view.setUint32(byteOffset + 4, isLE2 ? h : l, isLE2);
}

// node_modules/@noble/hashes/utils.js
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
var atitle = (title) => title ? `"${title}" ` : "";
function anumber(n, title = "") {
  if (typeof n !== "number")
    throw new TypeError(atitle(title) + "expected number, got " + typeof n);
  if (!Number.isSafeInteger(n) || n < 0)
    throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
  return n;
}
function abool(value, title = "") {
  if (typeof value !== "boolean")
    throw new TypeError(atitle(title) + "expected boolean, got type=" + typeof value);
  return value;
}
function abytes(value, length, title = "") {
  if (isBytes(value) && (length === void 0 || value.length === length))
    return value;
  if (length !== void 0)
    anumber(length, "length");
  const bytes = isBytes(value);
  const ofLen = length !== void 0 ? ` of length ${length}` : "";
  const got = bytes ? `length=${value.length}` : `type=${typeof value}`;
  const message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
  if (!bytes)
    throw new TypeError(message);
  throw new RangeError(message);
}
function aexists(instance, checkFinished = true) {
  if (checkFinished !== true && checkFinished !== false)
    throw new TypeError('"checkFinished" expected boolean, got type=' + typeof checkFinished);
  if (instance.destroyed)
    throw new Error("hash was destroyed");
  if (checkFinished && instance.finished)
    throw new Error("digest() was already called");
}
function aoutput(out, instance) {
  abytes(out, void 0, "output");
  const min = instance.outputLen;
  if (!(out.length >= min)) {
    throw new RangeError('"output" expected length >= ' + min);
  }
}
function createView(arr2) {
  return new DataView(arr2.buffer, arr2.byteOffset, arr2.byteLength);
}
var hasHexBuiltin = /* @__PURE__ */ (() => (
  // @ts-ignore
  typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
))();
var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i2) => i2.toString(16).padStart(2, "0"));
function bytesToHex(bytes) {
  abytes(bytes);
  if (hasHexBuiltin)
    return bytes.toHex();
  const batch = [];
  let hex = "";
  for (const byte of bytes) {
    batch.push(hexes[byte]);
    if (batch.length === 4096) {
      hex += batch.join("");
      batch.length = 0;
    }
  }
  return hex + batch.join("");
}
function asciiToBase16(ch) {
  return ch >= 48 && ch <= 57 ? ch - 48 : ch >= 65 && ch <= 70 ? ch - (65 - 10) : ch >= 97 && ch <= 102 ? ch - (97 - 10) : void 0;
}
function hexToBytes(hex) {
  if (typeof hex !== "string")
    throw new TypeError("hex string expected, got " + typeof hex);
  if (hasHexBuiltin) {
    try {
      return Uint8Array.fromHex(hex);
    } catch (error) {
      if (error instanceof SyntaxError)
        throw new RangeError(error.message);
      throw error;
    }
  }
  const hl = hex.length;
  const al = hl / 2;
  if (hl % 2)
    throw new RangeError("hex string expected, got unpadded hex of length " + hl);
  const array = new Uint8Array(al);
  for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
    const n1 = asciiToBase16(hex.charCodeAt(hi));
    const n2 = asciiToBase16(hex.charCodeAt(hi + 1));
    if (n1 === void 0 || n2 === void 0) {
      const char = hex[hi] + hex[hi + 1];
      throw new RangeError('hex string expected, got non-hex character "' + char + '" at index ' + hi);
    }
    array[ai] = n1 * 16 + n2;
  }
  return array;
}
function _initHasher(hashC, hashCons, info) {
  const tmp = hashCons(void 0);
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.canXOF = tmp.canXOF;
  hashC.create = (opts) => hashCons(opts);
  if (info)
    Object.assign(hashC, info);
  return Object.freeze(hashC);
}
function _createHasher(hashCons, info) {
  const hashC = (msg, opts) => {
    const h = hashCons(opts);
    try {
      return h.update(msg).digest();
    } catch (error) {
      h.destroy();
      throw error;
    }
  };
  return _initHasher(hashC, hashCons, info);
}
function randomBytes(bytesLength = 32) {
  anumber(bytesLength, "bytesLength");
  const cr = typeof globalThis === "object" ? globalThis.crypto : null;
  if (typeof cr?.getRandomValues !== "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (bytesLength > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${bytesLength}`);
  return cr.getRandomValues(new Uint8Array(bytesLength));
}

// node_modules/@noble/hashes/_md.js
var HashMD = class {
  constructor(blockLen, outputLen, padOffset, isLE2) {
    __publicField(this, "blockLen");
    __publicField(this, "outputLen");
    __publicField(this, "canXOF", false);
    __publicField(this, "padOffset");
    __publicField(this, "isLE");
    // For partial updates less than block size
    __publicField(this, "buffer");
    __publicField(this, "view");
    __publicField(this, "finished", false);
    __publicField(this, "length", 0);
    __publicField(this, "pos", 0);
    __publicField(this, "destroyed", false);
    anumber(blockLen, "blockLen");
    anumber(outputLen, "outputLen");
    anumber(padOffset, "padOffset");
    abool(isLE2, "isLE");
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE2;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView(this.buffer);
  }
  update(data) {
    aexists(this);
    abytes(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    let processed = false;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        if (len - pos < 2 * blockLen && data.byteLength - pos >= blockLen) {
          buffer.set(len === blockLen ? data : data.subarray(pos, pos + blockLen));
          this.process(view, 0);
          buffer.fill(0);
          pos += blockLen;
          processed = true;
          continue;
        }
        const dataView = createView(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        processed = true;
        continue;
      }
      buffer.set(pos === 0 && take === len ? data : data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
        processed = true;
      }
    }
    this.length += data.length;
    if (processed)
      this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE: isLE2 } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    buffer.fill(0, pos);
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      buffer.fill(0);
    }
    setU64FromNum(view, blockLen - 8, this.length * 8, isLE2);
    this.process(view, 0);
    this.roundClean();
    const len = this.outputLen;
    const outLen = len / 4;
    const state = this.get();
    if (len % 4 || outLen > state.length)
      throw new Error("invalid outputLen");
    for (let i2 = 0, p = 0; i2 < outLen; i2++, p += 4) {
      const w = state[i2];
      if (isLE2) {
        out[p] = w;
        out[p + 1] = w >>> 8;
        out[p + 2] = w >>> 16;
        out[p + 3] = w >>> 24;
      } else {
        out[p] = w >>> 24;
        out[p + 1] = w >>> 16;
        out[p + 2] = w >>> 8;
        out[p + 3] = w;
      }
    }
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneIntoMeta(to) {
    const { buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (pos)
      to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};

// node_modules/@noble/curves/utils.js
function aarray(item, title, inner = () => {
}) {
  if (!Array.isArray(item))
    throw new TypeError(`"${title}" expected array, got type=${typeof item}`);
  for (let i2 = 0; i2 < item.length; i2++)
    inner(item[i2], `${title}[${i2}]`);
  return item;
}
var abytes2 = (value, length, title) => abytes(value, length, title);
var anumber2 = anumber;
function aobject(value, title = "object") {
  if (value === null || typeof value !== "object" || Array.isArray(value) || ArrayBuffer.isView(value) || Object.prototype.toString.call(value) !== "[object Object]")
    throw new TypeError(title === "object" ? "expected valid options object" : `"${title}" expected object, got type=${typeof value}`);
  return value;
}
var hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function _getOwnOption(options, key) {
  const o = options;
  if (hasOwn(o, key))
    return options[key];
  if (!(key in o))
    return void 0;
  for (let p = Object.getPrototypeOf(o); p !== null; p = Object.getPrototypeOf(p)) {
    if (!hasOwn(p, key))
      continue;
    if (p === Object.prototype)
      return void 0;
    throw new TypeError(`param "${String(key)}" is invalid: expected own property`);
  }
  return void 0;
}
function afunction(value, title) {
  if (typeof value !== "function")
    throw new TypeError(`"${title}" is invalid: expected function, got ${typeof value}`);
  return value;
}
var bytesToHex2 = bytesToHex;
var hexToBytes2 = (hex) => hexToBytes(hex);
var isBytes2 = isBytes;
var randomBytes2 = (bytesLength) => randomBytes(bytesLength);
var _0n = /* @__PURE__ */ BigInt(0);
var _1n = /* @__PURE__ */ BigInt(1);
var atitle2 = (title) => title ? `"${title}" ` : "";
function abool2(value, title = "") {
  if (typeof value !== "boolean")
    throw new TypeError(atitle2(title) + "expected boolean, got type=" + typeof value);
  return value;
}
function abignumber(n) {
  if (typeof n === "bigint") {
    if (!isPosBig(n))
      throw new RangeError("positive bigint expected, got " + n);
  } else
    anumber2(n);
  return n;
}
function asafenumber(value, title = "") {
  if (typeof value !== "number") {
    const prefix = title && `"${title}" `;
    throw new TypeError(prefix + "expected number, got type=" + typeof value);
  }
  if (!Number.isSafeInteger(value)) {
    const prefix = title && `"${title}" `;
    throw new RangeError(prefix + "expected safe integer, got " + value);
  }
}
function hexToNumber(hex) {
  if (typeof hex !== "string")
    throw new TypeError("hex string expected, got " + typeof hex);
  return hex === "" ? _0n : BigInt("0x" + hex);
}
function bytesToNumberBE(bytes) {
  return hexToNumber(bytesToHex(bytes));
}
function bytesToNumberLE(bytes) {
  return hexToNumber(bytesToHex(copyBytes(abytes(bytes)).reverse()));
}
function numberToBytesBE(n, len) {
  anumber(len);
  if (len === 0)
    throw new Error("zero output length is invalid");
  n = abignumber(n);
  const expectedLen = len * 2;
  const hex = n.toString(16);
  if (hex.length > expectedLen)
    throw new RangeError("number is too large");
  return hexToBytes(hex.padStart(expectedLen, "0"));
}
function numberToBytesLE(n, len) {
  return numberToBytesBE(n, len).reverse();
}
function copyBytes(bytes) {
  return Uint8Array.from(abytes2(bytes));
}
function isPosBig(n) {
  return typeof n === "bigint" && _0n <= n;
}
function inRange(n, min, max2) {
  return isPosBig(n) && isPosBig(min) && isPosBig(max2) && min <= n && n < max2;
}
function aInRange(title, n, min, max2) {
  if (!inRange(n, min, max2))
    throw new RangeError("expected valid " + title + ": " + min + " <= n < " + max2 + ", got " + n);
}
function bitLen(n) {
  if (n < _0n)
    throw new Error("expected non-negative bigint, got " + n);
  return n === _0n ? 0 : n.toString(2).length;
}
var bitMask = (n) => {
  anumber2(n, "n");
  return (_1n << BigInt(n)) - _1n;
};
function validateObject(object, fields = {}, optFields = {}, title = "object") {
  aobject(object, title);
  aobject(fields, "fields");
  aobject(optFields, "optFields");
  function checkField(fieldName, expectedType, isOpt) {
    const label = title === "object" ? `param "${String(fieldName)}"` : `"${title}.${String(fieldName)}"`;
    let val;
    if (!isOpt && expectedType === "function") {
      val = object[fieldName];
    } else {
      try {
        val = _getOwnOption(object, fieldName);
      } catch {
        throw new TypeError(`${label} is invalid: expected own property`);
      }
    }
    if (isOpt && val === void 0)
      return;
    const current = typeof val;
    if (current !== expectedType || val === null)
      throw new TypeError(`${label} is invalid: expected ${expectedType}, got ${current}`);
  }
  const iter = (f, isOpt) => Object.entries(f).forEach(([k, v]) => checkField(k, v, isOpt));
  iter(fields, false);
  iter(optFields, true);
}

// node_modules/@noble/curves/abstract/modular.js
var _0n2 = /* @__PURE__ */ BigInt(0);
var _1n2 = /* @__PURE__ */ BigInt(1);
var _2n = /* @__PURE__ */ BigInt(2);
var _3n = /* @__PURE__ */ BigInt(3);
var _4n = /* @__PURE__ */ BigInt(4);
var _5n = /* @__PURE__ */ BigInt(5);
var _7n = /* @__PURE__ */ BigInt(7);
var _8n = /* @__PURE__ */ BigInt(8);
var _9n = /* @__PURE__ */ BigInt(9);
var _15n = /* @__PURE__ */ BigInt(15);
var _16n = /* @__PURE__ */ BigInt(16);
var POW_WINDOWED_MIN = /* @__PURE__ */ BigInt("0x10000000000000000");
function mod(a, b) {
  if (b <= _0n2)
    throw new Error("mod: expected positive modulus, got " + b);
  const result = a % b;
  return result >= _0n2 ? result : b + result;
}
function pow(num, power, modulo) {
  if (modulo <= _1n2)
    throw new Error("pow: expected modulus > 1, got " + modulo);
  if (typeof power !== "bigint")
    throw new TypeError("invalid exponent: expected bigint, got " + typeof power);
  if (power < _0n2)
    throw new Error("invalid exponent, negatives unsupported");
  if (power === _0n2)
    return _1n2;
  if (power === _1n2)
    return num;
  let d = num % modulo;
  if (d < _0n2)
    d += modulo;
  if (power < POW_WINDOWED_MIN) {
    let p2 = _1n2;
    while (power > _0n2) {
      if (power & _1n2)
        p2 = p2 * d % modulo;
      d = d * d % modulo;
      power >>= _1n2;
    }
    return p2;
  }
  const digits = [];
  while (power > _0n2) {
    digits.push(Number(power & _15n));
    power >>= _4n;
  }
  const table = new Array(16);
  table[0] = _1n2;
  table[1] = d;
  for (let i2 = 2; i2 < 16; i2++)
    table[i2] = table[i2 - 1] * d % modulo;
  let p = table[digits[digits.length - 1]];
  for (let w = digits.length - 2; w >= 0; w--) {
    p = p * p % modulo;
    p = p * p % modulo;
    p = p * p % modulo;
    p = p * p % modulo;
    const digit = digits[w];
    if (digit !== 0)
      p = p * table[digit] % modulo;
  }
  return p;
}
function pow2(x2, power, modulo) {
  if (modulo <= _1n2)
    throw new Error("pow2: expected modulus > 1, got " + modulo);
  if (power < _0n2)
    throw new Error("pow2: expected non-negative exponent, got " + power);
  let res = x2;
  while (power-- > _0n2) {
    res *= res;
    res %= modulo;
  }
  return res;
}
function invert(number, modulo) {
  if (number === _0n2)
    throw new Error("invert: expected non-zero number");
  if (modulo <= _1n2)
    throw new Error("invert: expected modulus > 1, got " + modulo);
  let a = mod(number, modulo);
  let b = modulo;
  let x2 = _0n2, u = _1n2;
  while (a !== _0n2) {
    const q = b / a;
    const r = b - a * q;
    const m = x2 - u * q;
    b = a, a = r, x2 = u, u = m;
  }
  const gcd = b;
  if (gcd !== _1n2)
    throw new Error("invert: does not exist");
  return mod(x2, modulo);
}
function assertIsSquare(Fp, root, n) {
  const F = Fp;
  if (!F.eql(F.sqr(root), n))
    throw new Error("Cannot find square root");
}
function aoddModulus(order, fnName) {
  if ((order & _1n2) === _0n2)
    throw new Error(fnName + ": expected odd modulus, got " + order);
}
function sqrt3mod4(Fp, n) {
  const F = Fp;
  const p1div4 = (F.ORDER + _1n2) / _4n;
  const root = F.pow(n, p1div4);
  assertIsSquare(F, root, n);
  return root;
}
function sqrt5mod8(Fp, n) {
  const F = Fp;
  const p5div8 = (F.ORDER - _5n) / _8n;
  const n2 = F.mul(n, _2n);
  const v = F.pow(n2, p5div8);
  const nv = F.mul(n, v);
  const i2 = F.mul(F.mul(nv, _2n), v);
  const root = F.mul(nv, F.sub(i2, F.ONE));
  assertIsSquare(F, root, n);
  return root;
}
function sqrt9mod16(P) {
  const Fp_ = Field(P);
  const tn = tonelliShanks(P);
  const c1 = tn(Fp_, Fp_.neg(Fp_.ONE));
  const c2 = tn(Fp_, c1);
  const c3 = tn(Fp_, Fp_.neg(c1));
  const c4 = (P + _7n) / _16n;
  return ((Fp, n) => {
    const F = Fp;
    let tv1 = F.pow(n, c4);
    let tv2 = F.mul(tv1, c1);
    const tv3 = F.mul(tv1, c2);
    const tv4 = F.mul(tv1, c3);
    const e1 = F.eql(F.sqr(tv2), n);
    const e2 = F.eql(F.sqr(tv3), n);
    tv1 = F.cmov(tv1, tv2, e1);
    tv2 = F.cmov(tv4, tv3, e2);
    const e3 = F.eql(F.sqr(tv2), n);
    const root = F.cmov(tv1, tv2, e3);
    assertIsSquare(F, root, n);
    return root;
  });
}
function tonelliShanks(P) {
  if (P < _3n)
    throw new Error("sqrt is not defined for small field");
  aoddModulus(P, "tonelliShanks");
  let Q = P - _1n2;
  let S2 = 0;
  while (Q % _2n === _0n2) {
    Q /= _2n;
    S2++;
  }
  let Z = _2n;
  const _Fp = Field(P);
  while (FpLegendre(_Fp, Z) === 1) {
    if (Z++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  }
  if (S2 === 1)
    return sqrt3mod4;
  let cc = _Fp.pow(Z, Q);
  const Q1div2 = (Q + _1n2) / _2n;
  return function tonelliSlow(Fp, n) {
    const F = Fp;
    if (F.is0(n))
      return n;
    if (FpLegendre(F, n) !== 1)
      throw new Error("Cannot find square root");
    let M = S2;
    let c = F.mul(F.ONE, cc);
    let t5 = F.pow(n, Q);
    let R = F.pow(n, Q1div2);
    while (!F.eql(t5, F.ONE)) {
      if (F.is0(t5))
        throw new Error("Cannot find square root: probably non-prime P");
      let i2 = 1;
      let t_tmp = F.sqr(t5);
      while (!F.eql(t_tmp, F.ONE)) {
        i2++;
        t_tmp = F.sqr(t_tmp);
        if (i2 === M)
          throw new Error("Cannot find square root");
      }
      const exponent = _1n2 << BigInt(M - i2 - 1);
      const b = F.pow(c, exponent);
      M = i2;
      c = F.sqr(b);
      t5 = F.mul(t5, c);
      R = F.mul(R, b);
    }
    return R;
  };
}
function FpSqrt(P) {
  aoddModulus(P, "Fp.sqrt");
  if (P % _4n === _3n)
    return sqrt3mod4;
  if (P % _8n === _5n)
    return sqrt5mod8;
  if (P % _16n === _9n)
    return sqrt9mod16(P);
  return tonelliShanks(P);
}
var isNegativeLE = (num, modulo) => (mod(num, modulo) & _1n2) === _1n2;
var FIELD_FIELDS = [
  "create",
  "isValid",
  "is0",
  "neg",
  "inv",
  "sqrt",
  "sqr",
  "eql",
  "add",
  "sub",
  "mul",
  "pow",
  "div",
  "addN",
  "subN",
  "mulN",
  "sqrN"
];
function validateField(field) {
  aobject(field, "field");
  if (typeof field.ORDER !== "bigint")
    throw new TypeError('param "ORDER" is invalid: expected bigint, got ' + typeof field.ORDER);
  asafenumber(field.BYTES, "BYTES");
  asafenumber(field.BITS, "BITS");
  for (const name of FIELD_FIELDS)
    afunction(field[name], "field." + name);
  if (field.BYTES < 1 || field.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (field.ORDER <= _1n2)
    throw new Error("invalid field: expected ORDER > 1, got " + field.ORDER);
  return field;
}
function FpInvertBatch(Fp, nums, passZero = false) {
  validateField(Fp);
  aarray(nums, "nums");
  abool2(passZero, "passZero");
  const F = Fp;
  const inverted = new Array(nums.length).fill(passZero ? F.ZERO : void 0);
  const multipliedAcc = nums.reduce((acc, num, i2) => {
    if (F.is0(num))
      return acc;
    inverted[i2] = acc;
    return F.mul(acc, num);
  }, F.ONE);
  const invertedAcc = F.inv(multipliedAcc);
  nums.reduceRight((acc, num, i2) => {
    if (F.is0(num))
      return acc;
    inverted[i2] = F.mul(acc, inverted[i2]);
    return F.mul(acc, num);
  }, invertedAcc);
  return inverted;
}
function FpLegendre(Fp, n) {
  validateField(Fp);
  const F = Fp;
  aoddModulus(F.ORDER, "FpLegendre");
  const p1mod2 = (F.ORDER - _1n2) / _2n;
  const powered = F.pow(n, p1mod2);
  const yes = F.eql(powered, F.ONE);
  const zero = F.eql(powered, F.ZERO);
  const no = F.eql(powered, F.neg(F.ONE));
  if (!yes && !zero && !no)
    throw new Error("invalid Legendre symbol result");
  return yes ? 1 : zero ? 0 : -1;
}
function nLength(n, nBitLength) {
  if (nBitLength !== void 0)
    anumber2(nBitLength);
  if (n <= _0n2)
    throw new Error("invalid n length: expected positive n, got " + n);
  if (nBitLength !== void 0 && nBitLength < 1)
    throw new Error("invalid n length: expected positive bit length, got " + nBitLength);
  const bits2 = bitLen(n);
  if (nBitLength !== void 0 && nBitLength < bits2)
    throw new Error(`invalid n length: expected nBitLength (${nBitLength}) >= bitLen(n) (${bits2})`);
  const _nBitLength = nBitLength !== void 0 ? nBitLength : bits2;
  const nByteLength = Math.ceil(_nBitLength / 8);
  return { nBitLength: _nBitLength, nByteLength };
}
var FIELD_SQRT = /* @__PURE__ */ new WeakMap();
var _Field = class {
  constructor(ORDER, opts = {}) {
    __publicField(this, "ORDER");
    __publicField(this, "BITS");
    __publicField(this, "BYTES");
    __publicField(this, "isLE");
    __publicField(this, "ZERO", _0n2);
    __publicField(this, "ONE", _1n2);
    __publicField(this, "_lengths");
    __publicField(this, "_mod");
    if (ORDER <= _1n2)
      throw new Error("invalid field: expected ORDER > 1, got " + ORDER);
    let _nbitLength = void 0;
    this.isLE = false;
    validateObject(opts, {}, {
      BITS: "number",
      sqrt: "function",
      isLE: "boolean",
      allowedLengths: "object",
      modFromBytes: "boolean"
    });
    const BITS = _getOwnOption(opts, "BITS");
    const sqrt = _getOwnOption(opts, "sqrt");
    const isLE2 = _getOwnOption(opts, "isLE");
    const allowedLengths = _getOwnOption(opts, "allowedLengths");
    const modFromBytes = _getOwnOption(opts, "modFromBytes");
    if (typeof BITS === "number")
      _nbitLength = BITS;
    if (typeof sqrt === "function")
      Object.defineProperty(this, "sqrt", { value: sqrt, enumerable: true });
    if (typeof isLE2 === "boolean")
      this.isLE = isLE2;
    if (allowedLengths)
      this._lengths = Object.freeze(allowedLengths.slice());
    if (typeof modFromBytes === "boolean")
      this._mod = modFromBytes;
    const { nBitLength, nByteLength } = nLength(ORDER, _nbitLength);
    if (nByteLength > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = ORDER;
    this.BITS = nBitLength;
    this.BYTES = nByteLength;
    Object.freeze(this);
  }
  create(num) {
    return mod(num, this.ORDER);
  }
  isValid(num) {
    if (typeof num !== "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof num);
    return _0n2 <= num && num < this.ORDER;
  }
  is0(num) {
    return num === _0n2;
  }
  // is valid and invertible
  isValidNot0(num) {
    return !this.is0(num) && this.isValid(num);
  }
  isOdd(num) {
    return (num & _1n2) === _1n2;
  }
  neg(num) {
    return mod(-num, this.ORDER);
  }
  eql(lhs, rhs) {
    return lhs === rhs;
  }
  sqr(num) {
    return mod(num * num, this.ORDER);
  }
  add(lhs, rhs) {
    return mod(lhs + rhs, this.ORDER);
  }
  sub(lhs, rhs) {
    return mod(lhs - rhs, this.ORDER);
  }
  mul(lhs, rhs) {
    return mod(lhs * rhs, this.ORDER);
  }
  pow(num, power) {
    return pow(num, power, this.ORDER);
  }
  div(lhs, rhs) {
    return mod(lhs * invert(rhs, this.ORDER), this.ORDER);
  }
  // Same as above, but doesn't normalize
  sqrN(num) {
    return num * num;
  }
  addN(lhs, rhs) {
    return lhs + rhs;
  }
  subN(lhs, rhs) {
    return lhs - rhs;
  }
  mulN(lhs, rhs) {
    return lhs * rhs;
  }
  inv(num) {
    return invert(num, this.ORDER);
  }
  sqrt(num) {
    let sqrt = FIELD_SQRT.get(this);
    if (!sqrt)
      FIELD_SQRT.set(this, sqrt = FpSqrt(this.ORDER));
    return sqrt(this, num);
  }
  toBytes(num) {
    return this.isLE ? numberToBytesLE(num, this.BYTES) : numberToBytesBE(num, this.BYTES);
  }
  fromBytes(bytes, skipValidation = false) {
    abytes2(bytes);
    abool2(skipValidation, "skipValidation");
    const { _lengths: allowedLengths, BYTES, isLE: isLE2, ORDER, _mod: modFromBytes } = this;
    if (allowedLengths) {
      if (bytes.length < 1 || !allowedLengths.includes(bytes.length) || bytes.length > BYTES) {
        throw new Error("Field.fromBytes: expected " + allowedLengths + " bytes, got " + bytes.length);
      }
      const padded = new Uint8Array(BYTES);
      padded.set(bytes, isLE2 ? 0 : padded.length - bytes.length);
      bytes = padded;
    }
    if (bytes.length !== BYTES)
      throw new Error("Field.fromBytes: expected " + BYTES + " bytes, got " + bytes.length);
    let scalar = isLE2 ? bytesToNumberLE(bytes) : bytesToNumberBE(bytes);
    if (modFromBytes)
      scalar = mod(scalar, ORDER);
    if (!skipValidation) {
      if (!this.isValid(scalar))
        throw new Error("invalid field element: outside of range 0..ORDER");
    }
    return scalar;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(lst) {
    return FpInvertBatch(this, lst, true);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(a, b, condition) {
    abool2(condition, "condition");
    return condition ? b : a;
  }
};
function Field(ORDER, opts = {}) {
  Object.freeze(_Field.prototype);
  return new _Field(ORDER, opts);
}

// node_modules/@noble/curves/abstract/curve.js
var _0n3 = /* @__PURE__ */ BigInt(0);
var _1n3 = /* @__PURE__ */ BigInt(1);
var _4n2 = /* @__PURE__ */ BigInt(4);
var BLIND_BYTES = 16;
var BLIND_BITS = 128;
var FW_WINDOW = 5;
var TABLE_BYTES_MAX = /* @__PURE__ */ (() => 2 ** 31)();
function validatePointCons(Point) {
  const pc = Point;
  if (typeof pc !== "function")
    throw new TypeError('"Point" expected constructor, got type=' + typeof Point);
  afunction(pc.fromAffine, "Point.fromAffine");
  afunction(pc.fromBytes, "Point.fromBytes");
  afunction(pc.fromHex, "Point.fromHex");
  aobject(pc.BASE, "Point.BASE");
  aobject(pc.ZERO, "Point.ZERO");
  validateField(pc.Fp);
  validateField(pc.Fn);
}
function normalizeZ(c, points) {
  validatePointCons(c);
  validateMSMPoints(points, c);
  const invertedZs = FpInvertBatch(c.Fp, points.map((p) => p.Z));
  return points.map((p, i2) => c.fromAffine(p.toAffine(invertedZs[i2])));
}
function validateW(W, bits2, min = 1) {
  anumber2(W, "windowSize");
  if (W < min || W > bits2)
    throw new RangeError("invalid window size, expected [" + min + ".." + bits2 + "], got W=" + W);
}
function validateTableBytes(numPoints, fpBytes) {
  const bytes = numPoints * (4 * fpBytes + 128);
  if (bytes > TABLE_BYTES_MAX)
    throw new RangeError("invalid window size: table would need ~" + Math.ceil(bytes / 2 ** 20) + " MiB, max " + TABLE_BYTES_MAX / 2 ** 20 + " MiB");
}
function probeRandomBytes(randomBytes3, length) {
  if (randomBytes3 === void 0)
    return void 0;
  afunction(randomBytes3, "randomBytes");
  try {
    const probe = randomBytes3(length);
    if (!isBytes2(probe) || probe.length !== length)
      return void 0;
  } catch {
    return void 0;
  }
  return randomBytes3;
}
function validateMSMPoints(points, c) {
  aarray(points, "points");
  points.forEach((p, i2) => {
    if (!(p instanceof c))
      throw new Error("invalid point at index " + i2);
  });
}
function validateMSMScalars(scalars, field, maxScalar) {
  if (!Array.isArray(scalars))
    throw new Error("array of scalars expected");
  scalars.forEach((s, i2) => {
    const ok = maxScalar === void 0 ? field.isValid(s) : isPosBig(s) && s < maxScalar;
    if (!ok)
      throw new Error("invalid scalar at index " + i2);
  });
}
var pointWindowSizes = /* @__PURE__ */ new WeakMap();
function getWindowSize(P) {
  return pointWindowSizes.get(P) || 1;
}
function oddMultiples(p, size) {
  const dbl = p.double();
  const t5 = [p];
  for (let j = 1; j < size; j++)
    t5.push(t5[j - 1].add(dbl));
  return t5;
}
function wnafDigits(n, W) {
  const size = 2 ** W;
  const half = size / 2;
  const mask = BigInt(size - 1);
  const d = [];
  while (n > _0n3) {
    let w = 0;
    if (n & _1n3) {
      w = Number(n & mask);
      if (w >= half)
        w -= size;
      n -= BigInt(w);
    }
    d.push(w);
    n >>= _1n3;
  }
  return d;
}
function signedWindowDigits(n, W, windows) {
  const size = 2 ** W;
  const half = size / 2;
  const mask = BigInt(size - 1);
  const shiftBy = BigInt(W);
  const d = [];
  for (let w = 0; w < windows; w++) {
    let v = Number(n & mask);
    n >>= shiftBy;
    if (v > half) {
      v -= size;
      n += _1n3;
    }
    d.push(v);
  }
  if (n !== _0n3)
    throw new Error("invalid wnaf");
  return d;
}
function wnafWalk(zero, tables, digits) {
  let max2 = 0;
  for (const d of digits)
    max2 = Math.max(max2, d.length);
  let acc = zero;
  for (let bit = max2 - 1; bit >= 0; bit--) {
    if (bit !== max2 - 1)
      acc = acc.double();
    for (let i2 = 0; i2 < digits.length; i2++) {
      const w = digits[i2][bit];
      if (w) {
        const item = tables[i2][Math.abs(w) - 1 >> 1];
        acc = acc.add(w < 0 ? item.negate() : item);
      }
    }
  }
  return acc;
}
var ScalarMultiplier = class {
  // Parametrized with a given Point class (not individual point)
  constructor(Point, randomBytes3) {
    __publicField(this, "Point");
    __publicField(this, "BASE");
    __publicField(this, "ZERO");
    __publicField(this, "randomBytes");
    __publicField(this, "wnafPrecomputes", /* @__PURE__ */ new WeakMap());
    __publicField(this, "baseCanBeBlinded");
    __publicField(this, "bits");
    validatePointCons(Point);
    this.randomBytes = probeRandomBytes(randomBytes3, BLIND_BYTES);
    this.Point = Point;
    this.BASE = Point.BASE;
    this.ZERO = Point.ZERO;
    this.bits = Point.Fn.BITS;
  }
  /**
   * Creates a signed fixed-window wNAF precomputation table: for every window w, the
   * multiples `[1..2^(W−1)]⋅2^(w⋅W)⋅P`, flattened. All doublings are baked into the table,
   * so cached multiplication is additions-only. `windows = ceil(bits/W) + 1`: the extra
   * window absorbs the final carry of signed-digit recoding.
   * For a 256-bit curve and W=6, the table is 44⋅32 = 1408 points.
   * @param point - Point instance
   * @param W - window size
   * @param bits - scalar bitlength the table must cover
   */
  buildWnafTable(point, W, bits2) {
    const windows = Math.ceil(bits2 / W) + 1;
    const half = 2 ** (W - 1);
    const comp = [];
    let base = point;
    for (let w = 0; w < windows; w++) {
      let acc = base;
      for (let i2 = 0; i2 < half; i2++) {
        comp.push(acc);
        acc = acc.add(base);
      }
      base = comp[comp.length - 1].double();
    }
    return { W, bits: bits2, windows, comp };
  }
  /**
   * Implements ec multiplication using precomputed signed fixed-window wNAF tables.
   * Constant-time: fixed window count with one table addition per window — zero digits feed
   * the fake accumulator — and no doublings; the lookup scans the whole window slice.
   * Scalar bounds are validated by the public entry points ({@link ScalarMultiplier.mulCT},
   * {@link ScalarMultiplier.mulCTBlinded}, {@link ScalarMultiplier.mulUnsafe});
   * signedWindowDigits throws if `n` exceeds the table.
   * @returns real and fake (for const-time) points
   */
  wnafCachedCT(precomputes, n) {
    const { W, windows, comp } = precomputes;
    const half = 2 ** (W - 1);
    const digits = signedWindowDigits(n, W, windows);
    let p = this.ZERO;
    let f = this.BASE;
    for (let w = 0; w < windows; w++) {
      const digit = digits[w];
      const start = w * half;
      const idx2 = Math.abs(digit) - 1;
      let sel = comp[start];
      for (let i2 = 1; i2 < half; i2++)
        sel = i2 === idx2 ? comp[start + i2] : sel;
      const neg = sel.negate();
      if (digit === 0)
        f = f.add(comp[start]);
      else
        p = p.add(digit < 0 ? neg : sel);
    }
    return { p, f };
  }
  // Cache key is point identity plus (W, bits); at most two entries exist per point (public-width
  // `Fn.BITS` and blinded `Fn.BITS + BLIND_BITS`). Callers must not reuse the same point with
  // incompatible `transform(...)` layouts and expect a separate cache entry.
  getWnafPrecomputes(W, point, bits2, transform) {
    let entries = this.wnafPrecomputes.get(point);
    let comp = entries?.find((entry) => entry.W === W && entry.bits === bits2);
    if (!comp) {
      comp = this.buildWnafTable(point, W, bits2);
      if (typeof transform === "function")
        comp = { ...comp, comp: transform(comp.comp) };
      if (!entries) {
        entries = [];
        this.wnafPrecomputes.set(point, entries);
      }
      entries.push(comp);
    }
    return comp;
  }
  assertPoint(point) {
    if (!(point instanceof this.Point))
      throw new TypeError('"point" expected Point instance, got type=' + typeof point);
  }
  // Shared prologue of the constant-time entry points. Rejects scalar 0: in key/signature-style
  // callers a zero scalar means broken upstream plumbing, and concrete Points already reject it.
  // Uses inRange instead of Fn.isValidNot0: validateField() only certifies the arithmetic subset.
  validateMulInput(point, scalar) {
    this.assertPoint(point);
    if (!inRange(scalar, _1n3, this.Point.Fn.ORDER))
      throw new Error("invalid scalar");
  }
  // Constant-time dispatch shared by mulCT / mulCTBlinded. Un-precomputed points (W===1, e.g.
  // ECDH peer keys) skip building a throwaway cached table in favor of a small fixed-window
  // multiply. `n` must be < 2^bits.
  runCT(point, n, bits2, transform) {
    const W = getWindowSize(point);
    if (W === 1)
      return this.fixedWindowCT(point, n, bits2);
    return this.wnafCachedCT(this.getWnafPrecomputes(W, point, bits2, transform), n);
  }
  mulCT(point, scalar, transform) {
    this.validateMulInput(point, scalar);
    return this.runCT(point, scalar, this.bits, transform);
  }
  mulCTBlinded(point, scalar, transform) {
    this.validateMulInput(point, scalar);
    if (this.randomBytes === void 0)
      throw new Error("randomBytes is required for scalar blinding");
    const bits2 = this.Point.Fn.BITS + BLIND_BITS;
    const blind = this.randomBytes(BLIND_BYTES);
    if (!isBytes2(blind) || blind.length !== BLIND_BYTES)
      throw new Error("randomBytes returned invalid byte array");
    blind[0] = blind[0] & 63 | 128;
    const n = scalar + bytesToNumberBE(blind) * this.Point.Fn.ORDER;
    return this.runCT(point, n, bits2, transform);
  }
  /**
   * Constant-time multiplication `n*point` for an un-precomputed point, via a small fixed window.
   * A cached wNAF table only pays off when reused; a flat 2^FW_WINDOW table (`size-1` adds) is
   * far cheaper to build for a single use. The point-operation sequence is independent of `n`:
   * build the table, then per window exactly FW_WINDOW doublings, a data-oblivious scan over
   * every table entry, and one addition (adds the identity when the window digit is 0 — never
   * skipped).
   *
   * `n` must be `< 2^bits`. Assumes complete addition (adding the identity costs the same as any
   * add), which holds for the Weierstrass/Edwards point types used here. The table is left in
   * projective form (no normalizeZ): normalizing this small a table costs more than the
   * mixed-add savings it would buy for a single multiply.
   * @returns real point `p`; `f` duplicates it only to match {@link wnafCachedCT}'s return shape
   * (this path needs no fake accumulator — its op-count is already scalar-independent).
   */
  fixedWindowCT(point, n, bits2) {
    const W = FW_WINDOW;
    const size = 1 << W;
    const mask = bitMask(W);
    const table = new Array(size);
    table[0] = this.ZERO;
    for (let i2 = 1; i2 < size; i2++)
      table[i2] = table[i2 - 1].add(point);
    const windows = Math.ceil(bits2 / W);
    let acc = this.ZERO;
    for (let window = windows - 1; window >= 0; window--) {
      if (window !== windows - 1)
        for (let d = 0; d < W; d++)
          acc = acc.double();
      const digit = Number(n >> BigInt(window * W) & mask);
      let sel = table[0];
      for (let i2 = 1; i2 < size; i2++)
        sel = i2 === digit ? table[i2] : sel;
      acc = acc.add(sel);
    }
    return { p: acc, f: acc };
  }
  shouldBlind(point, cofactor) {
    if (this.randomBytes === void 0)
      return false;
    if (cofactor === _1n3)
      return true;
    if (point !== this.BASE)
      return false;
    if (this.baseCanBeBlinded === void 0)
      this.baseCanBeBlinded = this.mulUnsafe(this.BASE, this.Point.Fn.ORDER).is0();
    return this.baseCanBeBlinded;
  }
  mulSecret(point, scalar, cofactor, transform) {
    return this.shouldBlind(point, cofactor) ? this.mulCTBlinded(point, scalar, transform) : this.mulCT(point, scalar, transform);
  }
  mulUnsafe(point, scalar, transform) {
    this.assertPoint(point);
    if (!isPosBig(scalar))
      throw new Error("invalid scalar");
    const W = getWindowSize(point);
    if (W === 1 || scalar >= this.Point.Fn.ORDER)
      return mulAddUnsafe(this.Point, [point], [scalar], true);
    const precomputes = this.getWnafPrecomputes(W, point, this.bits, transform);
    return this.wnafCachedCT(precomputes, scalar).p;
  }
  // Remembers the window size used for precomputed wNAF multiplication of the given point
  // and drops any previously built tables. Usually only the base point is precomputed.
  // W=1 resets the point to the un-precomputed (table-less) paths.
  // W is additionally capped so tables stay under ~2 GiB ({@link TABLE_BYTES_MAX}).
  setWindowSize(point, W) {
    this.assertPoint(point);
    validateW(W, this.bits);
    const windows = Math.ceil((this.bits + BLIND_BITS) / W) + 1;
    validateTableBytes(windows * 2 ** (W - 1), this.Point.Fp.BYTES);
    pointWindowSizes.set(point, W);
    this.wnafPrecomputes.delete(point);
  }
  // True when a window size is set: tables themselves are built lazily on first multiply.
  hasWindowSize(point) {
    return getWindowSize(point) !== 1;
  }
};
function mulAddUnsafe(c, points, scalars, allowOversized = false) {
  validatePointCons(c);
  validateMSMPoints(points, c);
  abool2(allowOversized, "allowOversized");
  validateMSMScalars(scalars, c.Fn, allowOversized ? c.Fn.ORDER ** _4n2 : void 0);
  if (points.length !== scalars.length)
    throw new Error("arrays of points and scalars must have equal length");
  const tables = points.map((p) => oddMultiples(p, 4));
  const digits = scalars.map((n) => wnafDigits(n, 4));
  return wnafWalk(c.ZERO, tables, digits);
}
function createField(order, field, isLE2) {
  if (field) {
    if (field.ORDER !== order)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    validateField(field);
    return field;
  } else {
    return Field(order, { isLE: isLE2 });
  }
}
function createCurveFields(type, CURVE, curveOpts = {}, FpFnLE) {
  if (type !== "weierstrass" && type !== "edwards")
    throw new Error('expected curve type "weierstrass" or "edwards"');
  if (FpFnLE === void 0)
    FpFnLE = type === "edwards";
  if (!CURVE || typeof CURVE !== "object")
    throw new Error(`expected valid ${type} CURVE object`);
  validateObject(curveOpts);
  const _b2 = type === "weierstrass" ? "b" : "d";
  const own = {};
  for (const p of ["p", "n", "h", "Gx", "Gy", "a", _b2]) {
    const val = _getOwnOption(CURVE, p);
    if (val !== void 0)
      own[p] = val;
  }
  for (const p of ["p", "n", "h"]) {
    const val = own[p];
    if (!(isPosBig(val) && val !== _0n3))
      throw new Error(`CURVE.${p} must be positive bigint`);
  }
  const Fp = createField(own.p, _getOwnOption(curveOpts, "Fp"), FpFnLE);
  const Fn = createField(own.n, _getOwnOption(curveOpts, "Fn"), FpFnLE);
  for (const p of ["Gx", "Gy", "a", _b2]) {
    if (!Fp.isValid(own[p]))
      throw new Error(`CURVE.${p} must be valid field element of CURVE.Fp`);
  }
  CURVE = Object.freeze({ ...CURVE, ...own });
  return { CURVE, Fp, Fn };
}
function createKeygen(randomSecretKey, getPublicKey) {
  return function keygen(seed) {
    const secretKey = randomSecretKey(seed);
    return { secretKey, publicKey: getPublicKey(secretKey) };
  };
}

// node_modules/@noble/curves/abstract/edwards.js
var _0n4 = /* @__PURE__ */ BigInt(0);
var _1n4 = /* @__PURE__ */ BigInt(1);
var _2n2 = /* @__PURE__ */ BigInt(2);
var _4n3 = /* @__PURE__ */ BigInt(4);
var _8n2 = /* @__PURE__ */ BigInt(8);
function isEdValidXY(Fp, CURVE, x2, y) {
  const x22 = Fp.sqr(x2);
  const y2 = Fp.sqr(y);
  const left = Fp.add(Fp.mul(CURVE.a, x22), y2);
  const right = Fp.add(Fp.ONE, Fp.mul(CURVE.d, Fp.mul(x22, y2)));
  return Fp.eql(left, right);
}
function edwards(params, extraOpts = {}) {
  validateObject(extraOpts, {}, { FpFnLE: "boolean" }, "extraOpts");
  const opts = extraOpts;
  const validated = createCurveFields("edwards", params, opts, _getOwnOption(opts, "FpFnLE"));
  const { Fp, Fn } = validated;
  let CURVE = validated.CURVE;
  const { h: cofactor } = CURVE;
  if (FpLegendre(Fp, CURVE.a) !== 1)
    throw new Error("edwards: CURVE.a must be a square in Fp for complete addition formulas");
  if (FpLegendre(Fp, CURVE.d) !== -1)
    throw new Error("edwards: CURVE.d must be a non-square in Fp for complete addition formulas");
  validateObject(opts, {}, { uvRatio: "function", randomBytes: "function" });
  const randomBytes3 = _getOwnOption(opts, "randomBytes") ?? randomBytes2;
  const uvRatioOpt = _getOwnOption(opts, "uvRatio");
  const MASK = _2n2 << BigInt(Fp.BYTES * 8) - _1n4;
  if (!Fp.isLE)
    throw new RangeError("edwards: Fp must be little-endian");
  if (Fp.ORDER >= MASK >> _1n4)
    throw new RangeError("edwards: Fp needs a spare top bit for the sign of x, use wider Fp");
  function isOdd(n) {
    if (!Fp.isOdd)
      throw new Error("Field does not have .isOdd()");
    return Fp.isOdd(n);
  }
  const uvRatio2 = uvRatioOpt === void 0 ? (u, v) => {
    try {
      return { isValid: true, value: Fp.sqrt(Fp.div(u, v)) };
    } catch (e) {
      return { isValid: false, value: _0n4 };
    }
  } : uvRatioOpt;
  if (!isEdValidXY(Fp, CURVE, CURVE.Gx, CURVE.Gy))
    throw new Error("bad curve params: generator point");
  const mulA = Fp.eql(CURVE.a, Fp.neg(Fp.ONE)) ? (x2) => Fp.neg(x2) : Fp.eql(CURVE.a, Fp.ONE) ? (x2) => x2 : (x2) => Fp.mul(CURVE.a, x2);
  function acoord(title, n, banZero = false) {
    const min = banZero ? _1n4 : _0n4;
    aInRange("coordinate " + title, n, min, Fp.ORDER);
    return n;
  }
  function aedpoint(other) {
    if (!(other instanceof Point))
      throw new Error("EdwardsPoint expected");
  }
  const _Point = class _Point {
    constructor(X, Y, Z, T3) {
      __publicField(this, "X");
      __publicField(this, "Y");
      __publicField(this, "Z");
      __publicField(this, "T");
      this.X = acoord("x", X);
      this.Y = acoord("y", Y);
      this.Z = acoord("z", Z, true);
      this.T = acoord("t", T3);
      Object.freeze(this);
    }
    static CURVE() {
      return CURVE;
    }
    /**
     * Create one extended Edwards point from affine coordinates.
     * Does NOT validate that the point is on-curve or torsion-free.
     * Use `.assertValidity()` on adversarial inputs.
     */
    static fromAffine(p) {
      if (p instanceof _Point)
        throw new Error("extended point not allowed");
      const { x: x2, y } = p || {};
      acoord("x", x2);
      acoord("y", y);
      return new _Point(x2, y, Fp.ONE, Fp.mul(x2, y));
    }
    // Uses algo from RFC8032 5.1.3.
    static fromBytes(bytes, zip215 = false) {
      const len = Fp.BYTES;
      const { a, d } = CURVE;
      bytes = copyBytes(abytes2(bytes, len, "point"));
      abool2(zip215, "zip215");
      const normed = copyBytes(bytes);
      const lastByte = bytes[len - 1];
      normed[len - 1] = lastByte & ~128;
      const y = bytesToNumberLE(normed);
      const max2 = zip215 ? MASK : Fp.ORDER;
      aInRange("point.y", y, _0n4, max2);
      const y2 = Fp.sqr(y);
      const u = Fp.sub(y2, Fp.ONE);
      const v = Fp.sub(Fp.mulN(d, y2), a);
      let { isValid, value: x2 } = uvRatio2(u, v);
      if (!isValid)
        throw new RangeError("bad point: invalid y coordinate");
      const isXOdd = isOdd(x2);
      const isLastByteOdd = (lastByte & 128) !== 0;
      if (!zip215 && Fp.is0(x2) && isLastByteOdd)
        throw new RangeError("bad point: x=0 and x_0=1");
      if (isLastByteOdd !== isXOdd)
        x2 = Fp.neg(x2);
      return _Point.fromAffine({ x: x2, y: zip215 ? Fp.create(y) : y });
    }
    static fromHex(hex, zip215 = false) {
      return _Point.fromBytes(hexToBytes2(hex), zip215);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    precompute(windowSize = 6, isLazy = true) {
      abool2(isLazy, "isLazy");
      wnaf.setWindowSize(this, windowSize);
      if (!isLazy)
        this.multiply(_2n2);
      return this;
    }
    // Useful in fromAffine() - not for fromBytes(), which always created valid points.
    assertValidity() {
      const p = this;
      const { a, d } = CURVE;
      if (p.is0())
        throw new RangeError("bad point: ZERO");
      const { X, Y, Z, T: T3 } = p;
      const X2 = Fp.sqr(X);
      const Y2 = Fp.sqr(Y);
      const Z2 = Fp.sqr(Z);
      const Z4 = Fp.sqr(Z2);
      const aX2 = Fp.mul(X2, a);
      const left = Fp.mul(Fp.add(aX2, Y2), Z2);
      const right = Fp.add(Z4, Fp.mul(d, Fp.mul(X2, Y2)));
      if (!Fp.eql(left, right))
        throw new RangeError("bad point: equation left != right (1)");
      const XY = Fp.mul(X, Y);
      const ZT = Fp.mul(Z, T3);
      if (!Fp.eql(XY, ZT))
        throw new RangeError("bad point: equation left != right (2)");
    }
    // Compare one point to another.
    equals(other) {
      aedpoint(other);
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const { X: X2, Y: Y2, Z: Z2 } = other;
      const X1Z2 = Fp.mul(X1, Z2);
      const X2Z1 = Fp.mul(X2, Z1);
      const Y1Z2 = Fp.mul(Y1, Z2);
      const Y2Z1 = Fp.mul(Y2, Z1);
      return Fp.eql(X1Z2, X2Z1) && Fp.eql(Y1Z2, Y2Z1);
    }
    is0() {
      return this.equals(_Point.ZERO);
    }
    negate() {
      return new _Point(Fp.neg(this.X), this.Y, this.Z, Fp.neg(this.T));
    }
    // Fast algo for doubling Extended Point.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#doubling-dbl-2008-hwcd
    // Cost: 4M + 4S + 1*a + 6add + 1*2.
    double() {
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const A = Fp.sqr(X1);
      const B2 = Fp.sqr(Y1);
      const C = Fp.mul(Fp.sqr(Z1), _2n2);
      const D = mulA(A);
      const x1y1 = Fp.addN(X1, Y1);
      const E2 = Fp.sub(Fp.subN(Fp.sqr(x1y1), A), B2);
      const G = Fp.addN(D, B2);
      const F = Fp.subN(G, C);
      const H = Fp.subN(D, B2);
      const X3 = Fp.mul(E2, F);
      const Y3 = Fp.mul(G, H);
      const T3 = Fp.mul(E2, H);
      const Z3 = Fp.mul(F, G);
      return new _Point(X3, Y3, Z3, T3);
    }
    // Fast algo for adding 2 Extended Points.
    // https://hyperelliptic.org/EFD/g1p/auto-twisted-extended.html#addition-add-2008-hwcd
    // Cost: 9M + 1*a + 1*d + 7add.
    add(other) {
      aedpoint(other);
      const { d } = CURVE;
      const { X: X1, Y: Y1, Z: Z1, T: T1 } = this;
      const { X: X2, Y: Y2, Z: Z2, T: T22 } = other;
      const A = Fp.mul(X1, X2);
      const B2 = Fp.mul(Y1, Y2);
      const C = Fp.mul(Fp.mulN(T1, d), T22);
      const D = Fp.mul(Z1, Z2);
      const E2 = Fp.sub(Fp.subN(Fp.mulN(Fp.addN(X1, Y1), Fp.addN(X2, Y2)), A), B2);
      const F = Fp.subN(D, C);
      const G = Fp.addN(D, C);
      const H = Fp.sub(B2, mulA(A));
      const X3 = Fp.mul(E2, F);
      const Y3 = Fp.mul(G, H);
      const T3 = Fp.mul(E2, H);
      const Z3 = Fp.mul(F, G);
      return new _Point(X3, Y3, Z3, T3);
    }
    subtract(other) {
      aedpoint(other);
      return this.add(other.negate());
    }
    // Constant-time multiplication.
    multiply(scalar) {
      if (!Fn.isValidNot0(scalar))
        throw new RangeError("invalid scalar: expected 1 <= sc < curve.n");
      const { p, f } = wnaf.mulSecret(this, scalar, cofactor, normalize);
      return normalize([p, f])[0];
    }
    // Non-constant-time multiplication. Uses double-and-add algorithm.
    // It's faster, but should only be used when you don't care about
    // an exposed private key e.g. sig verification.
    // Keeps the same subgroup-scalar contract: 0 is allowed for public-scalar callers, but
    // n and larger values are rejected instead of being reduced mod n to the identity point.
    multiplyUnsafe(scalar) {
      if (!Fn.isValid(scalar))
        throw new RangeError("invalid scalar: expected 0 <= sc < curve.n");
      if (scalar === _0n4)
        return _Point.ZERO;
      if (this.is0() || scalar === _1n4)
        return this;
      return wnaf.mulUnsafe(this, scalar, normalize);
    }
    // Checks if point is of small order.
    // If you add something to small order point, you will have "dirty"
    // point with torsion component.
    // Clears cofactor and checks if the result is 0.
    isSmallOrder() {
      return this.clearCofactor().is0();
    }
    // Multiplies point by curve order and checks if the result is 0.
    // Returns `false` is the point is dirty.
    isTorsionFree() {
      return wnaf.mulUnsafe(this, CURVE.n).is0();
    }
    // Converts Extended point to default (x, y) coordinates.
    // Can accept precomputed Z^-1 - for example, from invertBatch.
    toAffine(invertedZ) {
      const p = this;
      let iz = invertedZ;
      if (iz != null && typeof iz !== "bigint")
        throw new TypeError('"invertedZ" expected bigint, got type=' + typeof iz);
      const { X, Y, Z } = p;
      const is0 = p.is0();
      if (iz == null)
        iz = is0 ? Fp.create(_8n2) : Fp.inv(Z);
      const x2 = Fp.mul(X, iz);
      const y = Fp.mul(Y, iz);
      const zz = Fp.mul(Z, iz);
      if (is0)
        return { x: Fp.ZERO, y: Fp.ONE };
      if (!Fp.eql(zz, Fp.ONE))
        throw new Error("invZ was invalid");
      return { x: x2, y };
    }
    clearCofactor() {
      if (cofactor === _1n4)
        return this;
      if (cofactor === _2n2)
        return this.double();
      if (cofactor === _4n3)
        return this.double().double();
      if (cofactor === _8n2)
        return this.double().double().double();
      return this.multiplyUnsafe(cofactor);
    }
    toBytes() {
      const { x: x2, y } = this.toAffine();
      const bytes = Fp.toBytes(y);
      bytes[bytes.length - 1] |= isOdd(x2) ? 128 : 0;
      return bytes;
    }
    toHex() {
      return bytesToHex2(this.toBytes());
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  };
  __publicField(_Point, "BASE", new _Point(CURVE.Gx, CURVE.Gy, Fp.ONE, Fp.mul(CURVE.Gx, CURVE.Gy)));
  __publicField(_Point, "ZERO", new _Point(Fp.ZERO, Fp.ONE, Fp.ONE, Fp.ZERO));
  __publicField(_Point, "Fp", Fp);
  __publicField(_Point, "Fn", Fn);
  let Point = _Point;
  const normalize = (points) => normalizeZ(Point, points);
  const wnaf = new ScalarMultiplier(Point, randomBytes3);
  if (wnaf.bits >= 6)
    Point.BASE.precompute(6);
  Object.freeze(Point.prototype);
  Object.freeze(Point);
  return Point;
}

// node_modules/@noble/curves/abstract/montgomery.js
var _0n5 = /* @__PURE__ */ BigInt(0);
var _1n5 = /* @__PURE__ */ BigInt(1);
var _2n3 = /* @__PURE__ */ BigInt(2);
function cmask(P, swap) {
  return P + swap - (swap >> _1n5 << _1n5);
}
function cswap(P) {
  const offset = BigInt(6) * P;
  return (mask, x_2, x_3) => {
    const sum = x_2 + x_3;
    const d = offset + x_3 - x_2;
    const a = (d * mask + x_2) % P;
    return { x_2: a, x_3: sum - a };
  };
}
function validateOpts(curve) {
  validateObject(curve, {
    P: "bigint",
    type: "string",
    adjustScalarBytes: "function",
    powPminus2: "function"
  }, {
    randomBytes: "function",
    scalarMultBase: "function"
  });
  const c = curve;
  return Object.freeze({
    ...c,
    P: c.P,
    type: c.type,
    adjustScalarBytes: c.adjustScalarBytes,
    powPminus2: c.powPminus2,
    randomBytes: _getOwnOption(c, "randomBytes"),
    scalarMultBase: _getOwnOption(c, "scalarMultBase")
  });
}
function montgomery(curveDef) {
  const CURVE = validateOpts(curveDef);
  const { P, type, adjustScalarBytes: adjustScalarBytes2, powPminus2, randomBytes: rand } = CURVE;
  const mulBaseHook = CURVE.scalarMultBase;
  const is25519 = type === "x25519";
  if (!is25519 && type !== "x448")
    throw new Error("invalid type");
  const randomBytes_ = rand === void 0 ? randomBytes2 : rand;
  const montgomeryBits = is25519 ? 255 : 448;
  const swap = cswap(P);
  const fieldLen = is25519 ? 32 : 56;
  const Gu = is25519 ? BigInt(9) : BigInt(5);
  const a24 = is25519 ? BigInt(121665) : BigInt(39081);
  const minScalar = is25519 ? _2n3 ** BigInt(254) : _2n3 ** BigInt(447);
  const maxAdded = is25519 ? BigInt(8) * (_2n3 ** BigInt(251) - _1n5) : BigInt(4) * (_2n3 ** BigInt(445) - _1n5);
  const maxScalar = minScalar + maxAdded + _1n5;
  const modP = (n) => mod(n, P);
  const GuBytes = encodeU(Gu);
  function encodeU(u) {
    return numberToBytesLE(modP(u), fieldLen);
  }
  function decodeU(u) {
    const _u = copyBytes(abytes2(u, fieldLen, "uCoordinate"));
    if (is25519)
      _u[31] &= 127;
    return modP(bytesToNumberLE(_u));
  }
  function decodeScalar(scalar) {
    return bytesToNumberLE(adjustScalarBytes2(copyBytes(abytes2(scalar, fieldLen, "scalar"))));
  }
  const lowOrderU = new Set(is25519 ? [
    _0n5,
    _1n5,
    P - _1n5,
    BigInt("325606250916557431795983626356110631294008115727848805560023387167927233504"),
    BigInt("39382357235489614581723060781553021112529911719440698176882885853963445705823")
  ] : [_0n5, _1n5, P - _1n5]);
  function scalarMult(scalar, u) {
    const pointU = decodeU(u);
    if (lowOrderU.has(pointU))
      throw new Error("invalid private or public key received");
    const pu = montgomeryLadder(pointU, decodeScalar(scalar));
    if (pu === _0n5)
      throw new Error("invalid private or public key received");
    return encodeU(pu);
  }
  function scalarMultBase(scalar) {
    if (mulBaseHook === void 0)
      return scalarMult(scalar, GuBytes);
    const k = decodeScalar(scalar);
    aInRange("scalar", k, minScalar, maxScalar);
    const pu = modP(mulBaseHook(k));
    if (pu === _0n5)
      throw new Error("invalid private or public key received");
    return encodeU(pu);
  }
  const getPublicKey = scalarMultBase;
  const getSharedSecret = scalarMult;
  function montgomeryLadder(u, scalar) {
    aInRange("u", u, _0n5, P);
    aInRange("scalar", scalar, minScalar, maxScalar);
    const k = scalar;
    const x_1 = P + u;
    let x_2 = _1n5;
    let z_2 = _0n5;
    let x_3 = u;
    let z_3 = _1n5;
    const kx = k ^ k >> _1n5;
    for (let t5 = BigInt(montgomeryBits - 1); t5 >= _0n5; t5--) {
      const mask2 = cmask(P, kx >> t5);
      ({ x_2, x_3 } = swap(mask2, x_2, x_3));
      ({ x_2: z_2, x_3: z_3 } = swap(mask2, z_2, z_3));
      const A = x_2 + z_2;
      const AA = modP(A * A);
      const B2 = x_2 - z_2;
      const BB = modP(B2 * B2);
      const E2 = AA - BB;
      const C = x_3 + z_3;
      const D = x_3 - z_3;
      const DA = modP(D * A);
      const CB = modP(C * B2);
      const dacb = DA + CB;
      const da_cb = DA - CB;
      x_3 = modP(dacb * dacb);
      z_3 = modP(x_1 * modP(da_cb * da_cb));
      x_2 = modP(AA * BB);
      z_2 = modP(E2 * (AA + modP(a24 * E2)));
    }
    const mask = cmask(P, k);
    ({ x_2, x_3 } = swap(mask, x_2, x_3));
    ({ x_2: z_2, x_3: z_3 } = swap(mask, z_2, z_3));
    const z2 = powPminus2(z_2);
    return modP(x_2 * z2);
  }
  const lengths = {
    secretKey: fieldLen,
    publicKey: fieldLen,
    seed: fieldLen
  };
  const randomSecretKey = (seed) => {
    seed = seed === void 0 ? randomBytes_(fieldLen) : seed;
    abytes2(seed, lengths.seed, "seed");
    return seed;
  };
  const utils = { randomSecretKey };
  Object.freeze(lengths);
  Object.freeze(utils);
  return Object.freeze({
    keygen: createKeygen(randomSecretKey, getPublicKey),
    getSharedSecret,
    getPublicKey,
    scalarMult,
    scalarMultBase,
    utils,
    GuBytes: GuBytes.slice(),
    lengths
  });
}

// node_modules/@noble/curves/ed25519.js
var _0n6 = /* @__PURE__ */ BigInt(0);
var _1n6 = /* @__PURE__ */ BigInt(1);
var _2n4 = /* @__PURE__ */ BigInt(2);
var _3n2 = /* @__PURE__ */ BigInt(3);
var _5n2 = /* @__PURE__ */ BigInt(5);
var _8n3 = /* @__PURE__ */ BigInt(8);
var ed25519_CURVE_p = /* @__PURE__ */ BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffed");
var ed25519_CURVE = /* @__PURE__ */ (() => ({
  p: ed25519_CURVE_p,
  n: BigInt("0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3ed"),
  h: _8n3,
  a: BigInt("0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec"),
  d: BigInt("0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3"),
  Gx: BigInt("0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51a"),
  Gy: BigInt("0x6666666666666666666666666666666666666666666666666666666666666658")
}))();
function ed25519_pow_2_252_3(x2) {
  const _10n = BigInt(10), _20n = BigInt(20), _40n = BigInt(40), _80n = BigInt(80);
  const P = ed25519_CURVE_p;
  const x22 = x2 * x2 % P;
  const b2 = x22 * x2 % P;
  const b4 = pow2(b2, _2n4, P) * b2 % P;
  const b5 = pow2(b4, _1n6, P) * x2 % P;
  const b10 = pow2(b5, _5n2, P) * b5 % P;
  const b20 = pow2(b10, _10n, P) * b10 % P;
  const b40 = pow2(b20, _20n, P) * b20 % P;
  const b80 = pow2(b40, _40n, P) * b40 % P;
  const b160 = pow2(b80, _80n, P) * b80 % P;
  const b240 = pow2(b160, _80n, P) * b80 % P;
  const b250 = pow2(b240, _10n, P) * b10 % P;
  const pow_p_5_8 = pow2(b250, _2n4, P) * x2 % P;
  return { pow_p_5_8, b2 };
}
function adjustScalarBytes(bytes) {
  bytes[0] &= 248;
  bytes[31] &= 127;
  bytes[31] |= 64;
  return bytes;
}
var ED25519_SQRT_M1 = /* @__PURE__ */ BigInt("19681161376707505956807079304988542015446066515923890162744021073123829784752");
function uvRatio(u, v) {
  const P = ed25519_CURVE_p;
  const v3 = mod(v * v * v, P);
  const v7 = mod(v3 * v3 * v, P);
  const pow3 = ed25519_pow_2_252_3(u * v7).pow_p_5_8;
  let x2 = mod(u * v3 * pow3, P);
  const vx2 = mod(v * x2 * x2, P);
  const root1 = x2;
  const root2 = mod(x2 * ED25519_SQRT_M1, P);
  const useRoot1 = vx2 === u;
  const useRoot2 = vx2 === mod(-u, P);
  const noRoot = vx2 === mod(-u * ED25519_SQRT_M1, P);
  if (useRoot1)
    x2 = root1;
  if (useRoot2 || noRoot)
    x2 = root2;
  if (isNegativeLE(x2, P))
    x2 = mod(-x2, P);
  return { isValid: useRoot1 || useRoot2, value: x2 };
}
var ed25519_Point = /* @__PURE__ */ edwards(ed25519_CURVE, { uvRatio });
var x25519 = /* @__PURE__ */ (() => {
  const P = ed25519_CURVE_p;
  const powPminus2 = (x2) => {
    const { pow_p_5_8, b2 } = ed25519_pow_2_252_3(x2);
    return mod(pow2(pow_p_5_8, _3n2, P) * b2, P);
  };
  return montgomery({
    P,
    type: "x25519",
    powPminus2,
    adjustScalarBytes,
    // ~3x faster fixed-base: [k]B on the birationally-equivalent Edwards curve using cached
    // base tables, mapped back via u = (1+y)/(1-y) = (Z+Y)/(Z-Y) with one Fermat inversion.
    // Same construction as libsodium's crypto_scalarmult_curve25519_base.
    scalarMultBase: (k) => {
      const kn = mod(k, ed25519_Point.Fn.ORDER);
      if (kn === _0n6)
        return _0n6;
      const p = ed25519_Point.BASE.multiply(kn);
      return mod((p.Z + p.Y) * powPminus2(mod(p.Z - p.Y, P)), P);
    }
  });
})();

// node_modules/@noble/hashes/legacy.js
var SHA1_IV = /* @__PURE__ */ Uint32Array.from([
  1732584193,
  4023233417,
  2562383102,
  271733878,
  3285377520
]);
var p32 = /* @__PURE__ */ Math.pow(2, 32);
var K = /* @__PURE__ */ Int32Array.from({ length: 64 }, (_, i2) => Math.floor(p32 * Math.abs(Math.sin(i2 + 1))));
var md5F = (a, b, c, d, x2, s) => {
  const F = (a + x2 | 0) + (d ^ b & (c ^ d)) | 0;
  return b + (F << s | F >>> 32 - s) | 0;
};
var md5G = (a, b, c, d, x2, s) => {
  const F = (a + x2 | 0) + (b & d ^ c & ~d) | 0;
  return b + (F << s | F >>> 32 - s) | 0;
};
var md5H = (a, b, c, d, x2, s) => {
  const F = (a + x2 | 0) + (b ^ (c ^ d)) | 0;
  return b + (F << s | F >>> 32 - s) | 0;
};
var md5I = (a, b, c, d, x2, s) => {
  const F = (a + x2 | 0) + (c ^ (b | ~d)) | 0;
  return b + (F << s | F >>> 32 - s) | 0;
};
var MD5_IV = /* @__PURE__ */ SHA1_IV.slice(0, 4);
var MD5_W = /* @__PURE__ */ new Int32Array(/* @__PURE__ */ new ArrayBuffer(64));
var _MD5 = class extends HashMD {
  constructor() {
    super(64, 16, 8, true);
    __publicField(this, "A", MD5_IV[0] | 0);
    __publicField(this, "B", MD5_IV[1] | 0);
    __publicField(this, "C", MD5_IV[2] | 0);
    __publicField(this, "D", MD5_IV[3] | 0);
  }
  get() {
    const { A, B: B2, C, D } = this;
    return [A, B2, C, D];
  }
  set(A, B2, C, D) {
    this.A = A | 0;
    this.B = B2 | 0;
    this.C = C | 0;
    this.D = D | 0;
  }
  _cloneInto(to) {
    (to || (to = new this.constructor())).set(...this.get());
    return this._cloneIntoMeta(to);
  }
  // BEGIN generated MD5 compression
  // Generated by test/misc/unrolled-legacy.js from RFC 1321. Do not edit by hand.
  // prettier-ignore
  process(view, offset) {
    for (let i2 = 0; i2 < 16; i2++, offset += 4)
      MD5_W[i2] = view.getInt32(offset, true);
    let { A, B: B2, C, D } = this;
    for (let i2 = 0; i2 < 16; i2 += 4) {
      A = md5F(A, B2, C, D, K[i2] + MD5_W[i2] | 0, 7);
      D = md5F(D, A, B2, C, K[i2 + 1] + MD5_W[i2 + 1] | 0, 12);
      C = md5F(C, D, A, B2, K[i2 + 2] + MD5_W[i2 + 2] | 0, 17);
      B2 = md5F(B2, C, D, A, K[i2 + 3] + MD5_W[i2 + 3] | 0, 22);
    }
    for (let i2 = 16; i2 < 32; i2 += 4) {
      A = md5G(A, B2, C, D, K[i2] + MD5_W[5 * i2 + 1 & 15] | 0, 5);
      D = md5G(D, A, B2, C, K[i2 + 1] + MD5_W[5 * (i2 + 1) + 1 & 15] | 0, 9);
      C = md5G(C, D, A, B2, K[i2 + 2] + MD5_W[5 * (i2 + 2) + 1 & 15] | 0, 14);
      B2 = md5G(B2, C, D, A, K[i2 + 3] + MD5_W[5 * (i2 + 3) + 1 & 15] | 0, 20);
    }
    for (let i2 = 32; i2 < 48; i2 += 4) {
      A = md5H(A, B2, C, D, K[i2] + MD5_W[3 * i2 + 5 & 15] | 0, 4);
      D = md5H(D, A, B2, C, K[i2 + 1] + MD5_W[3 * (i2 + 1) + 5 & 15] | 0, 11);
      C = md5H(C, D, A, B2, K[i2 + 2] + MD5_W[3 * (i2 + 2) + 5 & 15] | 0, 16);
      B2 = md5H(B2, C, D, A, K[i2 + 3] + MD5_W[3 * (i2 + 3) + 5 & 15] | 0, 23);
    }
    for (let i2 = 48; i2 < 64; i2 += 4) {
      A = md5I(A, B2, C, D, K[i2] + MD5_W[7 * i2 & 15] | 0, 6);
      D = md5I(D, A, B2, C, K[i2 + 1] + MD5_W[7 * (i2 + 1) & 15] | 0, 10);
      C = md5I(C, D, A, B2, K[i2 + 2] + MD5_W[7 * (i2 + 2) & 15] | 0, 15);
      B2 = md5I(B2, C, D, A, K[i2 + 3] + MD5_W[7 * (i2 + 3) & 15] | 0, 21);
    }
    this.set(A + this.A | 0, B2 + this.B | 0, C + this.C | 0, D + this.D | 0);
  }
  // END generated MD5 compression
  roundClean() {
    for (let i2 = 0; i2 < 16; i2++)
      MD5_W[i2] = 0;
  }
  destroy() {
    this.destroyed = true;
    this.set(0, 0, 0, 0);
    this.buffer.fill(0);
  }
};
var md5 = /* @__PURE__ */ _createHasher(() => new _MD5());

// node_modules/@noble/ciphers/utils.js
function isBytes3(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
var atitle3 = (title) => title ? `"${title}" ` : "";
function abool3(value, title = "") {
  if (typeof value !== "boolean")
    throw new TypeError(atitle3(title) + "expected boolean, got type=" + typeof value);
  return value;
}
function anumber3(n, title = "") {
  if (typeof n !== "number")
    throw new TypeError(atitle3(title) + "expected number, got " + typeof n);
  if (!Number.isSafeInteger(n) || n < 0)
    throw new RangeError(atitle3(title) + "expected integer >= 0, got " + n);
  return n;
}
function abytes3(value, length, title = "") {
  if (isBytes3(value) && (length === void 0 || value.length === length))
    return value;
  if (length !== void 0)
    anumber3(length, "length");
  const bytes = isBytes3(value);
  const ofLen = length !== void 0 ? ` of length ${length}` : "";
  const got = bytes ? `length=${value.length}` : `type=${typeof value}`;
  const message = atitle3(title) + "expected Uint8Array" + ofLen + ", got " + got;
  if (!bytes)
    throw new TypeError(message);
  throw new RangeError(message);
}
var aobject2 = (value, label) => {
  if (value === null || typeof value !== "object" || Array.isArray(value) || ArrayBuffer.isView(value) || Object.prototype.toString.call(value) !== "[object Object]")
    throw new TypeError(label === "object" ? "expected valid options object" : `"${label}" expected object, got ${value === null ? "null" : "type=" + typeof value}`);
};
var hasOwn2 = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function _getOwnOption2(opts, key) {
  if (hasOwn2(opts, key))
    return opts[key];
  if (!(key in opts))
    return void 0;
  for (let p = Object.getPrototypeOf(opts); p !== null; p = Object.getPrototypeOf(p)) {
    if (!hasOwn2(p, key))
      continue;
    if (p === Object.prototype)
      return void 0;
    throw new TypeError(`"${key}" option must be an own property`);
  }
  return void 0;
}
function clean(...arrays) {
  for (let i2 = 0; i2 < arrays.length; i2++) {
    arrays[i2].fill(0);
  }
}
var isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
function overlapBytes(a, b) {
  if (!a.byteLength || !b.byteLength)
    return false;
  return a.buffer === b.buffer && // best we can do, may fail with an obscure Proxy
  a.byteOffset < b.byteOffset + b.byteLength && // a starts before b end
  b.byteOffset < a.byteOffset + a.byteLength;
}
function complexOverlapBytes(input, output) {
  if (overlapBytes(input, output) && input.byteOffset < output.byteOffset)
    throw new RangeError("complex overlap of input and output is not supported");
}
function checkOpts(defaults, opts) {
  aobject2(defaults, "defaults");
  aobject2(opts, "opts");
  if (hasOwn2(opts, "__proto__"))
    throw new TypeError('"opts.__proto__" is not allowed');
  const merged = defaults;
  const known = Object.keys(defaults);
  for (const k of known) {
    const v = _getOwnOption2(opts, k);
    if (hasOwn2(opts, k))
      merged[k] = v;
  }
  for (const k of Object.keys(opts))
    if (!hasOwn2(defaults, k))
      merged[k] = opts[k];
  return merged;
}
function _checkExtraAAD(args, withAAD, start = 0) {
  for (let i2 = start; i2 < args.length; i2++) {
    if (isBytes3(args[i2]))
      throw new TypeError(withAAD ? "AAD expected as a single argument" : "AAD not supported");
  }
}
function _consumeEncryption(consumed) {
  if (!consumed)
    return true;
  const error = new Error("cannot encrypt() twice with same key + nonce");
  Object.defineProperty(error, "code", { value: "ERR_CIPHER_ENCRYPT_TWICE" });
  throw error;
}
var wrapCipher = /* @__NO_SIDE_EFFECTS__ */ (params, constructor) => {
  function wrappedCipher(key, ...args) {
    abytes3(key, void 0, "key");
    if (params.nonceLength !== void 0) {
      const nonce = args[0];
      abytes3(nonce, params.varSizeNonce ? void 0 : params.nonceLength, "nonce");
      args[0] = copyBytes2(nonce);
    }
    const tagl = params.tagLength;
    const aadStart = params.nonceLength !== void 0 ? 1 : 0;
    if (!params.withAAD)
      _checkExtraAAD(args, false, aadStart);
    if (params.withAAD && args[aadStart] !== void 0)
      abytes3(args[aadStart], void 0, "AAD");
    const cipher = constructor(key, ...args);
    const checkOutput = (fnLength, output) => {
      if (output !== void 0) {
        if (fnLength !== 2)
          throw new TypeError("cipher output not supported");
        abytes3(output, void 0, "output");
      }
    };
    let consumed = false;
    const wrCipher = {
      encrypt(data, output) {
        consumed = _consumeEncryption(consumed);
        abytes3(data, void 0, "data");
        checkOutput(cipher.encrypt.length, output);
        return cipher.encrypt(data, output);
      },
      decrypt(data, output) {
        abytes3(data, void 0, "data");
        if (tagl && data.length < tagl)
          throw new Error('"ciphertext" expected length >= tagLength=' + tagl);
        checkOutput(cipher.decrypt.length, output);
        return cipher.decrypt(data, output);
      }
    };
    return wrCipher;
  }
  Object.assign(wrappedCipher, params);
  return wrappedCipher;
};
function getOutput(expectedLength, out, onlyAligned = true) {
  anumber3(expectedLength, "expectedLength");
  abool3(onlyAligned, "onlyAligned");
  if (out === void 0)
    return new Uint8Array(expectedLength);
  abytes3(out, expectedLength, "output");
  if (onlyAligned && !isAligned32(out))
    throw new Error("invalid output, must be aligned");
  return out;
}
function isAligned32(bytes) {
  return bytes.byteOffset % 4 === 0;
}
function copyBytes2(bytes) {
  abytes3(bytes);
  const res = new Uint8Array(bytes.length);
  res.set(bytes);
  return res;
}

// node_modules/@noble/ciphers/aes.js
var BLOCK_SIZE = 16;
var POLY = 283;
function validateKeyLength(key) {
  if (![16, 24, 32].includes(key.length))
    throw new Error('"aes key" expected Uint8Array of length 16/24/32, got length=' + key.length);
}
function mul2(n) {
  return n << 1 ^ POLY & -(n >> 7);
}
function mul(a, b) {
  let res = 0;
  for (; b > 0; b >>= 1) {
    res ^= a & -(b & 1);
    a = mul2(a);
  }
  return res;
}
var sbox = /* @__PURE__ */ (() => {
  const t5 = new Uint8Array(256);
  for (let i2 = 0, x2 = 1; i2 < 256; i2++, x2 ^= mul2(x2))
    t5[i2] = x2;
  const box = new Uint8Array(256);
  box[0] = 99;
  for (let i2 = 0; i2 < 255; i2++) {
    let x2 = t5[255 - i2];
    x2 |= x2 << 8;
    box[t5[i2]] = (x2 ^ x2 >> 4 ^ x2 >> 5 ^ x2 >> 6 ^ x2 >> 7 ^ 99) & 255;
  }
  clean(t5);
  return box;
})();
var invSbox = /* @__PURE__ */ (() => {
  const inv = new Uint8Array(256);
  for (let i2 = 0; i2 < 256; i2++)
    inv[sbox[i2]] = i2;
  return inv;
})();
var rotr32_8 = (n) => n << 24 | n >>> 8;
var rotl32_8 = (n) => n << 8 | n >>> 24;
var genEncT = (shift) => {
  const t5 = new Int32Array(256);
  for (let i2 = 0; i2 < 256; i2++) {
    const s = sbox[i2];
    let v = mul(s, 3) << 24 | s << 16 | s << 8 | mul(s, 2);
    for (let k = 0; k < shift; k++)
      v = rotl32_8(v);
    t5[i2] = v;
  }
  return t5;
};
var TE0 = /* @__PURE__ */ genEncT(0);
var TE1 = /* @__PURE__ */ genEncT(1);
var TE2 = /* @__PURE__ */ genEncT(2);
var TE3 = /* @__PURE__ */ genEncT(3);
var genDecT = (shift) => {
  const t5 = new Int32Array(256);
  for (let i2 = 0; i2 < 256; i2++) {
    const s = invSbox[i2];
    let v = mul(s, 11) << 24 | mul(s, 13) << 16 | mul(s, 9) << 8 | mul(s, 14);
    for (let k = 0; k < shift; k++)
      v = rotl32_8(v);
    t5[i2] = v;
  }
  return t5;
};
var TD0 = /* @__PURE__ */ genDecT(0);
var TD1 = /* @__PURE__ */ genDecT(1);
var TD2 = /* @__PURE__ */ genDecT(2);
var TD3 = /* @__PURE__ */ genDecT(3);
var xPowers = /* @__PURE__ */ (() => {
  const p = new Uint8Array(16);
  for (let i2 = 0, x2 = 1; i2 < 16; i2++, x2 = mul2(x2))
    p[i2] = x2;
  return p;
})();
var XK = /* @__PURE__ */ new Int32Array(60);
var BLK = /* @__PURE__ */ new Int32Array(4);
var IO_CHUNK = /* @__PURE__ */ new Int32Array(1024);
var CTR_TAIL = /* @__PURE__ */ new Uint8Array(BLOCK_SIZE);
var le32 = (b, i2) => b[i2] | b[i2 + 1] << 8 | b[i2 + 2] << 16 | b[i2 + 3] << 24;
var putLE32 = (o, i2, v) => {
  o[i2] = v;
  o[i2 + 1] = v >>> 8;
  o[i2 + 2] = v >>> 16;
  o[i2 + 3] = v >>> 24;
};
var subWord = (w) => sbox[w & 255] | sbox[w >>> 8 & 255] << 8 | sbox[w >>> 16 & 255] << 16 | sbox[w >>> 24] << 24;
function expandKeyInto(key, out) {
  abytes3(key, void 0, "aes key");
  validateKeyLength(key);
  const len = key.length;
  const nk = len >>> 2;
  const totalWords = len + 28;
  for (let i2 = 0, p = 0; i2 < nk; i2++, p += 4)
    out[i2] = le32(key, p);
  for (let i2 = nk; i2 < totalWords; i2++) {
    let t5 = out[i2 - 1];
    if (i2 % nk === 0)
      t5 = subWord(rotr32_8(t5)) ^ xPowers[i2 / nk - 1];
    else if (nk > 6 && (i2 & 7) === 4)
      t5 = subWord(t5);
    out[i2] = out[i2 - nk] ^ t5;
  }
  return totalWords;
}
function expandKeyDecInto(key, out) {
  const totalWords = expandKeyInto(key, out);
  const half = totalWords >>> 1;
  for (let i2 = 0; i2 < half; i2 += 4) {
    const j = totalWords - 4 - i2;
    for (let k = 0; k < 4; k++) {
      const a = out[i2 + k];
      out[i2 + k] = out[j + k];
      out[j + k] = a;
    }
  }
  for (let i2 = 4; i2 < totalWords - 4; i2++) {
    const w = out[i2];
    out[i2] = TD0[sbox[w & 255]] ^ TD1[sbox[w >>> 8 & 255]] ^ TD2[sbox[w >>> 16 & 255]] ^ TD3[sbox[w >>> 24]];
  }
  return totalWords;
}
function aesEncBlockXK(s0, s1, s2, s3, totalWords) {
  const rkEnd = totalWords - 4;
  s0 ^= XK[0];
  s1 ^= XK[1];
  s2 ^= XK[2];
  s3 ^= XK[3];
  let t0 = 0, t1 = 0, t22 = 0, t32 = 0;
  for (let k = 4; k < rkEnd - 4; k += 8) {
    t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ XK[k];
    t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ XK[k + 1];
    t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ XK[k + 2];
    t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ XK[k + 3];
    s0 = TE0[t0 & 255] ^ TE1[t1 >>> 8 & 255] ^ TE2[t22 >>> 16 & 255] ^ TE3[t32 >>> 24] ^ XK[k + 4];
    s1 = TE0[t1 & 255] ^ TE1[t22 >>> 8 & 255] ^ TE2[t32 >>> 16 & 255] ^ TE3[t0 >>> 24] ^ XK[k + 5];
    s2 = TE0[t22 & 255] ^ TE1[t32 >>> 8 & 255] ^ TE2[t0 >>> 16 & 255] ^ TE3[t1 >>> 24] ^ XK[k + 6];
    s3 = TE0[t32 & 255] ^ TE1[t0 >>> 8 & 255] ^ TE2[t1 >>> 16 & 255] ^ TE3[t22 >>> 24] ^ XK[k + 7];
  }
  t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ XK[rkEnd - 4];
  t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ XK[rkEnd - 3];
  t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ XK[rkEnd - 2];
  t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ XK[rkEnd - 1];
  BLK[0] = (sbox[t0 & 255] | sbox[t1 >>> 8 & 255] << 8 | sbox[t22 >>> 16 & 255] << 16 | sbox[t32 >>> 24] << 24) ^ XK[rkEnd];
  BLK[1] = (sbox[t1 & 255] | sbox[t22 >>> 8 & 255] << 8 | sbox[t32 >>> 16 & 255] << 16 | sbox[t0 >>> 24] << 24) ^ XK[rkEnd + 1];
  BLK[2] = (sbox[t22 & 255] | sbox[t32 >>> 8 & 255] << 8 | sbox[t0 >>> 16 & 255] << 16 | sbox[t1 >>> 24] << 24) ^ XK[rkEnd + 2];
  BLK[3] = (sbox[t32 & 255] | sbox[t0 >>> 8 & 255] << 8 | sbox[t1 >>> 16 & 255] << 16 | sbox[t22 >>> 24] << 24) ^ XK[rkEnd + 3];
}
var MAX_ALIGNED_CHUNK = 1073741824;
function validateBlockDecrypt(data, dst) {
  abytes3(data);
  if (data.length % BLOCK_SIZE !== 0) {
    throw new Error("ciphertext must be multiple of " + BLOCK_SIZE);
  }
  if (dst !== void 0) {
    getOutput(data.length, dst);
    complexOverlapBytes(data, dst);
  }
}
function validateBlockEncrypt(plaintext, pkcs5, dst) {
  abytes3(plaintext);
  let outLen = plaintext.length;
  const remaining = outLen % BLOCK_SIZE;
  if (!pkcs5 && remaining !== 0)
    throw new Error("plaintext must be multiple of " + BLOCK_SIZE);
  if (pkcs5) {
    let left = BLOCK_SIZE - remaining;
    if (!left)
      left = BLOCK_SIZE;
    outLen = outLen + left;
  }
  if (dst !== void 0) {
    getOutput(outLen, dst);
    complexOverlapBytes(plaintext, dst);
  }
  return outLen;
}
function validatePKCS(data, pkcs5) {
  if (!pkcs5)
    return data;
  const len = data.length;
  if (len === 0)
    throw new Error("pkcs7: empty ciphertext not allowed");
  const lastByte = data[len - 1];
  let valid = 1;
  valid &= lastByte - 1 >>> 31 ^ 1;
  valid &= 16 - lastByte >>> 31 ^ 1;
  for (let i2 = 0; i2 < 16; i2++) {
    const shouldCheck = i2 - lastByte >>> 31;
    const eq = (data[len - 1 - i2] ^ lastByte) === 0 ? 1 : 0;
    valid &= eq | shouldCheck ^ 1;
  }
  if (!valid) {
    clean(data);
    throw new Error("aes: bad decrypt");
  }
  return data.subarray(0, len - lastByte);
}
function paddingEnabled(opts) {
  const { disablePadding = false } = checkOpts({ disablePadding: false }, opts);
  return !abool3(disablePadding, "disablePadding");
}
function cbcEncLoop(c0, c1, c2, c3, src32, dst32, n32, o) {
  const k0 = XK[0], k1 = XK[1], k2 = XK[2], k3 = XK[3];
  const k4 = XK[4], k5 = XK[5], k6 = XK[6], k7 = XK[7];
  const k8 = XK[8], k9 = XK[9], k10 = XK[10], k11 = XK[11];
  const k12 = XK[12], k13 = XK[13], k14 = XK[14], k15 = XK[15];
  const k16 = XK[16], k17 = XK[17], k18 = XK[18], k19 = XK[19];
  const m0 = XK[o], m1 = XK[o + 1], m2 = XK[o + 2], m3 = XK[o + 3];
  const m4 = XK[o + 4], m5 = XK[o + 5], m6 = XK[o + 6], m7 = XK[o + 7];
  const m8 = XK[o + 8], m9 = XK[o + 9], m10 = XK[o + 10], m11 = XK[o + 11];
  const m12 = XK[o + 12], m13 = XK[o + 13], m14 = XK[o + 14], m15 = XK[o + 15];
  const m16 = XK[o + 16], m17 = XK[o + 17], m18 = XK[o + 18], m19 = XK[o + 19];
  const m20 = XK[o + 20], m21 = XK[o + 21], m22 = XK[o + 22], m23 = XK[o + 23];
  const m24 = XK[o + 24], m25 = XK[o + 25], m26 = XK[o + 26], m27 = XK[o + 27];
  const m28 = XK[o + 28], m29 = XK[o + 29], m30 = XK[o + 30], m31 = XK[o + 31];
  const m32 = XK[o + 32], m33 = XK[o + 33], m34 = XK[o + 34], m35 = XK[o + 35];
  const m36 = XK[o + 36], m37 = XK[o + 37], m38 = XK[o + 38], m39 = XK[o + 39];
  for (let p = 0; p < n32; p += 4) {
    let s0 = c0 ^ src32[p] ^ k0, s1 = c1 ^ src32[p + 1] ^ k1, s2 = c2 ^ src32[p + 2] ^ k2, s3 = c3 ^ src32[p + 3] ^ k3;
    let t0 = 0, t1 = 0, t22 = 0, t32 = 0;
    if (o > 4) {
      t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ k4;
      t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ k5;
      t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ k6;
      t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ k7;
      s0 = TE0[t0 & 255] ^ TE1[t1 >>> 8 & 255] ^ TE2[t22 >>> 16 & 255] ^ TE3[t32 >>> 24] ^ k8;
      s1 = TE0[t1 & 255] ^ TE1[t22 >>> 8 & 255] ^ TE2[t32 >>> 16 & 255] ^ TE3[t0 >>> 24] ^ k9;
      s2 = TE0[t22 & 255] ^ TE1[t32 >>> 8 & 255] ^ TE2[t0 >>> 16 & 255] ^ TE3[t1 >>> 24] ^ k10;
      s3 = TE0[t32 & 255] ^ TE1[t0 >>> 8 & 255] ^ TE2[t1 >>> 16 & 255] ^ TE3[t22 >>> 24] ^ k11;
      if (o > 12) {
        t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ k12;
        t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ k13;
        t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ k14;
        t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ k15;
        s0 = TE0[t0 & 255] ^ TE1[t1 >>> 8 & 255] ^ TE2[t22 >>> 16 & 255] ^ TE3[t32 >>> 24] ^ k16;
        s1 = TE0[t1 & 255] ^ TE1[t22 >>> 8 & 255] ^ TE2[t32 >>> 16 & 255] ^ TE3[t0 >>> 24] ^ k17;
        s2 = TE0[t22 & 255] ^ TE1[t32 >>> 8 & 255] ^ TE2[t0 >>> 16 & 255] ^ TE3[t1 >>> 24] ^ k18;
        s3 = TE0[t32 & 255] ^ TE1[t0 >>> 8 & 255] ^ TE2[t1 >>> 16 & 255] ^ TE3[t22 >>> 24] ^ k19;
      }
    }
    t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ m0;
    t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ m1;
    t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ m2;
    t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ m3;
    s0 = TE0[t0 & 255] ^ TE1[t1 >>> 8 & 255] ^ TE2[t22 >>> 16 & 255] ^ TE3[t32 >>> 24] ^ m4;
    s1 = TE0[t1 & 255] ^ TE1[t22 >>> 8 & 255] ^ TE2[t32 >>> 16 & 255] ^ TE3[t0 >>> 24] ^ m5;
    s2 = TE0[t22 & 255] ^ TE1[t32 >>> 8 & 255] ^ TE2[t0 >>> 16 & 255] ^ TE3[t1 >>> 24] ^ m6;
    s3 = TE0[t32 & 255] ^ TE1[t0 >>> 8 & 255] ^ TE2[t1 >>> 16 & 255] ^ TE3[t22 >>> 24] ^ m7;
    t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ m8;
    t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ m9;
    t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ m10;
    t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ m11;
    s0 = TE0[t0 & 255] ^ TE1[t1 >>> 8 & 255] ^ TE2[t22 >>> 16 & 255] ^ TE3[t32 >>> 24] ^ m12;
    s1 = TE0[t1 & 255] ^ TE1[t22 >>> 8 & 255] ^ TE2[t32 >>> 16 & 255] ^ TE3[t0 >>> 24] ^ m13;
    s2 = TE0[t22 & 255] ^ TE1[t32 >>> 8 & 255] ^ TE2[t0 >>> 16 & 255] ^ TE3[t1 >>> 24] ^ m14;
    s3 = TE0[t32 & 255] ^ TE1[t0 >>> 8 & 255] ^ TE2[t1 >>> 16 & 255] ^ TE3[t22 >>> 24] ^ m15;
    t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ m16;
    t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ m17;
    t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ m18;
    t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ m19;
    s0 = TE0[t0 & 255] ^ TE1[t1 >>> 8 & 255] ^ TE2[t22 >>> 16 & 255] ^ TE3[t32 >>> 24] ^ m20;
    s1 = TE0[t1 & 255] ^ TE1[t22 >>> 8 & 255] ^ TE2[t32 >>> 16 & 255] ^ TE3[t0 >>> 24] ^ m21;
    s2 = TE0[t22 & 255] ^ TE1[t32 >>> 8 & 255] ^ TE2[t0 >>> 16 & 255] ^ TE3[t1 >>> 24] ^ m22;
    s3 = TE0[t32 & 255] ^ TE1[t0 >>> 8 & 255] ^ TE2[t1 >>> 16 & 255] ^ TE3[t22 >>> 24] ^ m23;
    t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ m24;
    t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ m25;
    t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ m26;
    t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ m27;
    s0 = TE0[t0 & 255] ^ TE1[t1 >>> 8 & 255] ^ TE2[t22 >>> 16 & 255] ^ TE3[t32 >>> 24] ^ m28;
    s1 = TE0[t1 & 255] ^ TE1[t22 >>> 8 & 255] ^ TE2[t32 >>> 16 & 255] ^ TE3[t0 >>> 24] ^ m29;
    s2 = TE0[t22 & 255] ^ TE1[t32 >>> 8 & 255] ^ TE2[t0 >>> 16 & 255] ^ TE3[t1 >>> 24] ^ m30;
    s3 = TE0[t32 & 255] ^ TE1[t0 >>> 8 & 255] ^ TE2[t1 >>> 16 & 255] ^ TE3[t22 >>> 24] ^ m31;
    t0 = TE0[s0 & 255] ^ TE1[s1 >>> 8 & 255] ^ TE2[s2 >>> 16 & 255] ^ TE3[s3 >>> 24] ^ m32;
    t1 = TE0[s1 & 255] ^ TE1[s2 >>> 8 & 255] ^ TE2[s3 >>> 16 & 255] ^ TE3[s0 >>> 24] ^ m33;
    t22 = TE0[s2 & 255] ^ TE1[s3 >>> 8 & 255] ^ TE2[s0 >>> 16 & 255] ^ TE3[s1 >>> 24] ^ m34;
    t32 = TE0[s3 & 255] ^ TE1[s0 >>> 8 & 255] ^ TE2[s1 >>> 16 & 255] ^ TE3[s2 >>> 24] ^ m35;
    dst32[p] = c0 = (sbox[t0 & 255] | sbox[t1 >>> 8 & 255] << 8 | sbox[t22 >>> 16 & 255] << 16 | sbox[t32 >>> 24] << 24) ^ m36;
    dst32[p + 1] = c1 = (sbox[t1 & 255] | sbox[t22 >>> 8 & 255] << 8 | sbox[t32 >>> 16 & 255] << 16 | sbox[t0 >>> 24] << 24) ^ m37;
    dst32[p + 2] = c2 = (sbox[t22 & 255] | sbox[t32 >>> 8 & 255] << 8 | sbox[t0 >>> 16 & 255] << 16 | sbox[t1 >>> 24] << 24) ^ m38;
    dst32[p + 3] = c3 = (sbox[t32 & 255] | sbox[t0 >>> 8 & 255] << 8 | sbox[t1 >>> 16 & 255] << 16 | sbox[t22 >>> 24] << 24) ^ m39;
  }
  BLK[0] = c0;
  BLK[1] = c1;
  BLK[2] = c2;
  BLK[3] = c3;
}
function cbcDecLoop(c0, c1, c2, c3, src32, dst32, n32, o) {
  const k0 = XK[0], k1 = XK[1], k2 = XK[2], k3 = XK[3];
  const k4 = XK[4], k5 = XK[5], k6 = XK[6], k7 = XK[7];
  const k8 = XK[8], k9 = XK[9], k10 = XK[10], k11 = XK[11];
  const k12 = XK[12], k13 = XK[13], k14 = XK[14], k15 = XK[15];
  const k16 = XK[16], k17 = XK[17], k18 = XK[18], k19 = XK[19];
  const m0 = XK[o], m1 = XK[o + 1], m2 = XK[o + 2], m3 = XK[o + 3];
  const m4 = XK[o + 4], m5 = XK[o + 5], m6 = XK[o + 6], m7 = XK[o + 7];
  const m8 = XK[o + 8], m9 = XK[o + 9], m10 = XK[o + 10], m11 = XK[o + 11];
  const m12 = XK[o + 12], m13 = XK[o + 13], m14 = XK[o + 14], m15 = XK[o + 15];
  const m16 = XK[o + 16], m17 = XK[o + 17], m18 = XK[o + 18], m19 = XK[o + 19];
  const m20 = XK[o + 20], m21 = XK[o + 21], m22 = XK[o + 22], m23 = XK[o + 23];
  const m24 = XK[o + 24], m25 = XK[o + 25], m26 = XK[o + 26], m27 = XK[o + 27];
  const m28 = XK[o + 28], m29 = XK[o + 29], m30 = XK[o + 30], m31 = XK[o + 31];
  const m32 = XK[o + 32], m33 = XK[o + 33], m34 = XK[o + 34], m35 = XK[o + 35];
  const m36 = XK[o + 36], m37 = XK[o + 37], m38 = XK[o + 38], m39 = XK[o + 39];
  for (let p = 0; p < n32; p += 4) {
    const n0 = src32[p], n1 = src32[p + 1], n2 = src32[p + 2], n3 = src32[p + 3];
    let s0 = n0 ^ k0, s1 = n1 ^ k1, s2 = n2 ^ k2, s3 = n3 ^ k3;
    let t0 = 0, t1 = 0, t22 = 0, t32 = 0;
    if (o > 4) {
      t0 = TD0[s0 & 255] ^ TD1[s3 >>> 8 & 255] ^ TD2[s2 >>> 16 & 255] ^ TD3[s1 >>> 24] ^ k4;
      t1 = TD0[s1 & 255] ^ TD1[s0 >>> 8 & 255] ^ TD2[s3 >>> 16 & 255] ^ TD3[s2 >>> 24] ^ k5;
      t22 = TD0[s2 & 255] ^ TD1[s1 >>> 8 & 255] ^ TD2[s0 >>> 16 & 255] ^ TD3[s3 >>> 24] ^ k6;
      t32 = TD0[s3 & 255] ^ TD1[s2 >>> 8 & 255] ^ TD2[s1 >>> 16 & 255] ^ TD3[s0 >>> 24] ^ k7;
      s0 = TD0[t0 & 255] ^ TD1[t32 >>> 8 & 255] ^ TD2[t22 >>> 16 & 255] ^ TD3[t1 >>> 24] ^ k8;
      s1 = TD0[t1 & 255] ^ TD1[t0 >>> 8 & 255] ^ TD2[t32 >>> 16 & 255] ^ TD3[t22 >>> 24] ^ k9;
      s2 = TD0[t22 & 255] ^ TD1[t1 >>> 8 & 255] ^ TD2[t0 >>> 16 & 255] ^ TD3[t32 >>> 24] ^ k10;
      s3 = TD0[t32 & 255] ^ TD1[t22 >>> 8 & 255] ^ TD2[t1 >>> 16 & 255] ^ TD3[t0 >>> 24] ^ k11;
      if (o > 12) {
        t0 = TD0[s0 & 255] ^ TD1[s3 >>> 8 & 255] ^ TD2[s2 >>> 16 & 255] ^ TD3[s1 >>> 24] ^ k12;
        t1 = TD0[s1 & 255] ^ TD1[s0 >>> 8 & 255] ^ TD2[s3 >>> 16 & 255] ^ TD3[s2 >>> 24] ^ k13;
        t22 = TD0[s2 & 255] ^ TD1[s1 >>> 8 & 255] ^ TD2[s0 >>> 16 & 255] ^ TD3[s3 >>> 24] ^ k14;
        t32 = TD0[s3 & 255] ^ TD1[s2 >>> 8 & 255] ^ TD2[s1 >>> 16 & 255] ^ TD3[s0 >>> 24] ^ k15;
        s0 = TD0[t0 & 255] ^ TD1[t32 >>> 8 & 255] ^ TD2[t22 >>> 16 & 255] ^ TD3[t1 >>> 24] ^ k16;
        s1 = TD0[t1 & 255] ^ TD1[t0 >>> 8 & 255] ^ TD2[t32 >>> 16 & 255] ^ TD3[t22 >>> 24] ^ k17;
        s2 = TD0[t22 & 255] ^ TD1[t1 >>> 8 & 255] ^ TD2[t0 >>> 16 & 255] ^ TD3[t32 >>> 24] ^ k18;
        s3 = TD0[t32 & 255] ^ TD1[t22 >>> 8 & 255] ^ TD2[t1 >>> 16 & 255] ^ TD3[t0 >>> 24] ^ k19;
      }
    }
    t0 = TD0[s0 & 255] ^ TD1[s3 >>> 8 & 255] ^ TD2[s2 >>> 16 & 255] ^ TD3[s1 >>> 24] ^ m0;
    t1 = TD0[s1 & 255] ^ TD1[s0 >>> 8 & 255] ^ TD2[s3 >>> 16 & 255] ^ TD3[s2 >>> 24] ^ m1;
    t22 = TD0[s2 & 255] ^ TD1[s1 >>> 8 & 255] ^ TD2[s0 >>> 16 & 255] ^ TD3[s3 >>> 24] ^ m2;
    t32 = TD0[s3 & 255] ^ TD1[s2 >>> 8 & 255] ^ TD2[s1 >>> 16 & 255] ^ TD3[s0 >>> 24] ^ m3;
    s0 = TD0[t0 & 255] ^ TD1[t32 >>> 8 & 255] ^ TD2[t22 >>> 16 & 255] ^ TD3[t1 >>> 24] ^ m4;
    s1 = TD0[t1 & 255] ^ TD1[t0 >>> 8 & 255] ^ TD2[t32 >>> 16 & 255] ^ TD3[t22 >>> 24] ^ m5;
    s2 = TD0[t22 & 255] ^ TD1[t1 >>> 8 & 255] ^ TD2[t0 >>> 16 & 255] ^ TD3[t32 >>> 24] ^ m6;
    s3 = TD0[t32 & 255] ^ TD1[t22 >>> 8 & 255] ^ TD2[t1 >>> 16 & 255] ^ TD3[t0 >>> 24] ^ m7;
    t0 = TD0[s0 & 255] ^ TD1[s3 >>> 8 & 255] ^ TD2[s2 >>> 16 & 255] ^ TD3[s1 >>> 24] ^ m8;
    t1 = TD0[s1 & 255] ^ TD1[s0 >>> 8 & 255] ^ TD2[s3 >>> 16 & 255] ^ TD3[s2 >>> 24] ^ m9;
    t22 = TD0[s2 & 255] ^ TD1[s1 >>> 8 & 255] ^ TD2[s0 >>> 16 & 255] ^ TD3[s3 >>> 24] ^ m10;
    t32 = TD0[s3 & 255] ^ TD1[s2 >>> 8 & 255] ^ TD2[s1 >>> 16 & 255] ^ TD3[s0 >>> 24] ^ m11;
    s0 = TD0[t0 & 255] ^ TD1[t32 >>> 8 & 255] ^ TD2[t22 >>> 16 & 255] ^ TD3[t1 >>> 24] ^ m12;
    s1 = TD0[t1 & 255] ^ TD1[t0 >>> 8 & 255] ^ TD2[t32 >>> 16 & 255] ^ TD3[t22 >>> 24] ^ m13;
    s2 = TD0[t22 & 255] ^ TD1[t1 >>> 8 & 255] ^ TD2[t0 >>> 16 & 255] ^ TD3[t32 >>> 24] ^ m14;
    s3 = TD0[t32 & 255] ^ TD1[t22 >>> 8 & 255] ^ TD2[t1 >>> 16 & 255] ^ TD3[t0 >>> 24] ^ m15;
    t0 = TD0[s0 & 255] ^ TD1[s3 >>> 8 & 255] ^ TD2[s2 >>> 16 & 255] ^ TD3[s1 >>> 24] ^ m16;
    t1 = TD0[s1 & 255] ^ TD1[s0 >>> 8 & 255] ^ TD2[s3 >>> 16 & 255] ^ TD3[s2 >>> 24] ^ m17;
    t22 = TD0[s2 & 255] ^ TD1[s1 >>> 8 & 255] ^ TD2[s0 >>> 16 & 255] ^ TD3[s3 >>> 24] ^ m18;
    t32 = TD0[s3 & 255] ^ TD1[s2 >>> 8 & 255] ^ TD2[s1 >>> 16 & 255] ^ TD3[s0 >>> 24] ^ m19;
    s0 = TD0[t0 & 255] ^ TD1[t32 >>> 8 & 255] ^ TD2[t22 >>> 16 & 255] ^ TD3[t1 >>> 24] ^ m20;
    s1 = TD0[t1 & 255] ^ TD1[t0 >>> 8 & 255] ^ TD2[t32 >>> 16 & 255] ^ TD3[t22 >>> 24] ^ m21;
    s2 = TD0[t22 & 255] ^ TD1[t1 >>> 8 & 255] ^ TD2[t0 >>> 16 & 255] ^ TD3[t32 >>> 24] ^ m22;
    s3 = TD0[t32 & 255] ^ TD1[t22 >>> 8 & 255] ^ TD2[t1 >>> 16 & 255] ^ TD3[t0 >>> 24] ^ m23;
    t0 = TD0[s0 & 255] ^ TD1[s3 >>> 8 & 255] ^ TD2[s2 >>> 16 & 255] ^ TD3[s1 >>> 24] ^ m24;
    t1 = TD0[s1 & 255] ^ TD1[s0 >>> 8 & 255] ^ TD2[s3 >>> 16 & 255] ^ TD3[s2 >>> 24] ^ m25;
    t22 = TD0[s2 & 255] ^ TD1[s1 >>> 8 & 255] ^ TD2[s0 >>> 16 & 255] ^ TD3[s3 >>> 24] ^ m26;
    t32 = TD0[s3 & 255] ^ TD1[s2 >>> 8 & 255] ^ TD2[s1 >>> 16 & 255] ^ TD3[s0 >>> 24] ^ m27;
    s0 = TD0[t0 & 255] ^ TD1[t32 >>> 8 & 255] ^ TD2[t22 >>> 16 & 255] ^ TD3[t1 >>> 24] ^ m28;
    s1 = TD0[t1 & 255] ^ TD1[t0 >>> 8 & 255] ^ TD2[t32 >>> 16 & 255] ^ TD3[t22 >>> 24] ^ m29;
    s2 = TD0[t22 & 255] ^ TD1[t1 >>> 8 & 255] ^ TD2[t0 >>> 16 & 255] ^ TD3[t32 >>> 24] ^ m30;
    s3 = TD0[t32 & 255] ^ TD1[t22 >>> 8 & 255] ^ TD2[t1 >>> 16 & 255] ^ TD3[t0 >>> 24] ^ m31;
    t0 = TD0[s0 & 255] ^ TD1[s3 >>> 8 & 255] ^ TD2[s2 >>> 16 & 255] ^ TD3[s1 >>> 24] ^ m32;
    t1 = TD0[s1 & 255] ^ TD1[s0 >>> 8 & 255] ^ TD2[s3 >>> 16 & 255] ^ TD3[s2 >>> 24] ^ m33;
    t22 = TD0[s2 & 255] ^ TD1[s1 >>> 8 & 255] ^ TD2[s0 >>> 16 & 255] ^ TD3[s3 >>> 24] ^ m34;
    t32 = TD0[s3 & 255] ^ TD1[s2 >>> 8 & 255] ^ TD2[s1 >>> 16 & 255] ^ TD3[s0 >>> 24] ^ m35;
    dst32[p] = (invSbox[t0 & 255] | invSbox[t32 >>> 8 & 255] << 8 | invSbox[t22 >>> 16 & 255] << 16 | invSbox[t1 >>> 24] << 24) ^ m36 ^ c0;
    dst32[p + 1] = (invSbox[t1 & 255] | invSbox[t0 >>> 8 & 255] << 8 | invSbox[t32 >>> 16 & 255] << 16 | invSbox[t22 >>> 24] << 24) ^ m37 ^ c1;
    dst32[p + 2] = (invSbox[t22 & 255] | invSbox[t1 >>> 8 & 255] << 8 | invSbox[t0 >>> 16 & 255] << 16 | invSbox[t32 >>> 24] << 24) ^ m38 ^ c2;
    dst32[p + 3] = (invSbox[t32 & 255] | invSbox[t22 >>> 8 & 255] << 8 | invSbox[t1 >>> 16 & 255] << 16 | invSbox[t0 >>> 24] << 24) ^ m39 ^ c3;
    c0 = n0;
    c1 = n1;
    c2 = n2;
    c3 = n3;
  }
  BLK[0] = c0;
  BLK[1] = c1;
  BLK[2] = c2;
  BLK[3] = c3;
}
var cbc = /* @__PURE__ */ wrapCipher({ blockSize: 16, nonceLength: 16 }, function aescbc(key, iv, opts = {}) {
  const pkcs5 = paddingEnabled(opts);
  return {
    encrypt(plaintext, dst) {
      const outLen = validateBlockEncrypt(plaintext, pkcs5, dst);
      try {
        const tw = expandKeyInto(key, XK);
        const out = dst ?? new Uint8Array(outLen);
        let c0 = le32(iv, 0), c1 = le32(iv, 4), c2 = le32(iv, 8), c3 = le32(iv, 12);
        const len = plaintext.length;
        const full = len - len % BLOCK_SIZE;
        const o = tw - 40;
        if (full > 0) {
          if (isLE && ((plaintext.byteOffset | out.byteOffset) & 3) === 0) {
            let off = 0;
            while (off < full) {
              const chunk = full - off > MAX_ALIGNED_CHUNK ? MAX_ALIGNED_CHUNK : full - off;
              const n32 = chunk >>> 2;
              const s32 = new Int32Array(plaintext.buffer, plaintext.byteOffset + off, n32);
              const d32 = new Int32Array(out.buffer, out.byteOffset + off, n32);
              cbcEncLoop(c0, c1, c2, c3, s32, d32, n32, o);
              c0 = BLK[0];
              c1 = BLK[1];
              c2 = BLK[2];
              c3 = BLK[3];
              off += chunk;
            }
          } else {
            try {
              let off = 0;
              while (off < full) {
                const chunk = full - off > 4096 ? 4096 : full - off;
                const n32 = chunk >>> 2;
                for (let i2 = 0, p = off; i2 < n32; i2++, p += 4)
                  IO_CHUNK[i2] = le32(plaintext, p);
                cbcEncLoop(c0, c1, c2, c3, IO_CHUNK, IO_CHUNK, n32, o);
                c0 = BLK[0];
                c1 = BLK[1];
                c2 = BLK[2];
                c3 = BLK[3];
                for (let i2 = 0, p = off; i2 < n32; i2++, p += 4)
                  putLE32(out, p, IO_CHUNK[i2]);
                off += chunk;
              }
            } finally {
              IO_CHUNK.fill(0);
            }
          }
        }
        if (pkcs5) {
          const rem = len - full;
          const padByte = BLOCK_SIZE - rem;
          try {
            for (let i2 = 0; i2 < rem; i2++)
              CTR_TAIL[i2] = plaintext[full + i2];
            for (let i2 = rem; i2 < BLOCK_SIZE; i2++)
              CTR_TAIL[i2] = padByte;
            aesEncBlockXK(c0 ^ le32(CTR_TAIL, 0), c1 ^ le32(CTR_TAIL, 4), c2 ^ le32(CTR_TAIL, 8), c3 ^ le32(CTR_TAIL, 12), tw);
            putLE32(out, full, BLK[0]);
            putLE32(out, full + 4, BLK[1]);
            putLE32(out, full + 8, BLK[2]);
            putLE32(out, full + 12, BLK[3]);
          } finally {
            CTR_TAIL.fill(0);
          }
        }
        return out;
      } finally {
        XK.fill(0);
        BLK.fill(0);
      }
    },
    decrypt(ciphertext, dst) {
      validateBlockDecrypt(ciphertext, dst);
      const len = ciphertext.length;
      let out;
      try {
        const tw = expandKeyDecInto(key, XK);
        out = dst ?? new Uint8Array(len);
        let c0 = le32(iv, 0), c1 = le32(iv, 4), c2 = le32(iv, 8), c3 = le32(iv, 12);
        const o = tw - 40;
        if (len > 0) {
          if (isLE && ((ciphertext.byteOffset | out.byteOffset) & 3) === 0) {
            let off = 0;
            while (off < len) {
              const chunk = len - off > MAX_ALIGNED_CHUNK ? MAX_ALIGNED_CHUNK : len - off;
              const n32 = chunk >>> 2;
              const s32 = new Int32Array(ciphertext.buffer, ciphertext.byteOffset + off, n32);
              const d32 = new Int32Array(out.buffer, out.byteOffset + off, n32);
              cbcDecLoop(c0, c1, c2, c3, s32, d32, n32, o);
              c0 = BLK[0];
              c1 = BLK[1];
              c2 = BLK[2];
              c3 = BLK[3];
              off += chunk;
            }
          } else {
            try {
              let off = 0;
              while (off < len) {
                const chunk = len - off > 4096 ? 4096 : len - off;
                const n32 = chunk >>> 2;
                for (let i2 = 0, p = off; i2 < n32; i2++, p += 4)
                  IO_CHUNK[i2] = le32(ciphertext, p);
                cbcDecLoop(c0, c1, c2, c3, IO_CHUNK, IO_CHUNK, n32, o);
                c0 = BLK[0];
                c1 = BLK[1];
                c2 = BLK[2];
                c3 = BLK[3];
                for (let i2 = 0, p = off; i2 < n32; i2++, p += 4)
                  putLE32(out, p, IO_CHUNK[i2]);
                off += chunk;
              }
            } finally {
              IO_CHUNK.fill(0);
            }
          }
        }
      } finally {
        XK.fill(0);
        BLK.fill(0);
      }
      return validatePKCS(out, pkcs5);
    }
  };
});

// src/consts.js
var KEY = "oltv:consts";
var FIELDS = ["salt", "edc005", "b64", "cookieHeaders", "portalCode", "apk", "apkVer", "spkgVer", "device", "o3"];
var _memo = null;
function decryptBlob(blob) {
  const k = globalThis.kino;
  const txt = k.crypto.decrypt("aes-128-cbc", {
    key: k.secret("constKey"),
    iv: blob.iv,
    ivEncoding: "hex",
    data: blob.data,
    inputEncoding: "base64",
    outputEncoding: "utf8"
  });
  const o = JSON.parse(txt);
  for (const f of FIELDS) if (o[f] == null || o[f] === "") return null;
  const q = o.o3, n = (a, l) => Array.isArray(a) && a.length === l && a.every((x2) => typeof x2 === "number");
  if (!n(q.k, 64) || !n(q.round1, 16) || !/^([0-9a-f]{2})+$/i.test(String(q.salt))) return null;
  return o;
}
var validBlob = (b) => !!b && b.v === 1 && typeof b.iv === "string" && typeof b.data === "string";
function consts() {
  if (_memo) return _memo;
  try {
    const raw = globalThis.kino.storage.get(KEY);
    if (!raw) return null;
    const blob = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!validBlob(blob)) return null;
    _memo = decryptBlob(blob);
    return _memo;
  } catch (e) {
    return null;
  }
}
var hasConsts = () => consts() != null;
var AT_KEY = KEY + ":at";
var CONSTS_FRESH_MS = 24 * 3600 * 1e3;
function constsFresh() {
  try {
    return hasConsts() && Date.now() - Number(globalThis.kino.storage.get(AT_KEY) || 0) < CONSTS_FRESH_MS;
  } catch (_) {
    return false;
  }
}
function needConsts() {
  const c = consts();
  if (c) return c;
  const e = new Error("Oleada TV no est\xE1 activado (faltan constantes)");
  e.code = "no_consts";
  throw e;
}
async function refreshConsts() {
  const k = globalThis.kino;
  try {
    const blob = await k.vault.get();
    if (!validBlob(blob)) throw Object.assign(new Error("blob inv\xE1lido"), { code: "unavailable" });
    const prev = k.storage.get(KEY);
    k.storage.set(KEY, JSON.stringify({ v: 1, iv: blob.iv, data: blob.data }));
    _memo = null;
    if (!consts()) {
      if (prev != null) k.storage.set(KEY, prev);
      else k.storage.remove(KEY);
      _memo = null;
      throw Object.assign(new Error("no descifra"), { code: "unavailable" });
    }
    try {
      k.storage.set(AT_KEY, String(Date.now()));
    } catch (_) {
    }
    return { ok: true };
  } catch (e) {
    if (consts()) return { ok: true };
    return { ok: false, code: e && e.code || "unavailable" };
  }
}

// src/crypto.js
function utf8Encode(str4) {
  const s = String(str4 == null ? "" : str4);
  const out = [];
  for (let i2 = 0; i2 < s.length; i2++) {
    let c = s.charCodeAt(i2);
    if (c < 128) out.push(c);
    else if (c < 2048) out.push(192 | c >> 6, 128 | c & 63);
    else if (c >= 55296 && c <= 56319 && i2 + 1 < s.length) {
      const c2 = s.charCodeAt(i2 + 1);
      if (c2 >= 56320 && c2 <= 57343) {
        c = 65536 + (c - 55296 << 10) + (c2 - 56320);
        i2++;
        out.push(240 | c >> 18, 128 | c >> 12 & 63, 128 | c >> 6 & 63, 128 | c & 63);
      } else out.push(239, 191, 189);
    } else out.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63);
  }
  return new Uint8Array(out);
}
function utf8Decode(bytes) {
  const b = bytes || [];
  let s = "";
  let i2 = 0;
  while (i2 < b.length) {
    const c = b[i2++];
    if (c < 128) s += String.fromCharCode(c);
    else if (c >= 192 && c < 224) s += String.fromCharCode((c & 31) << 6 | b[i2++] & 63);
    else if (c >= 224 && c < 240)
      s += String.fromCharCode((c & 15) << 12 | (b[i2++] & 63) << 6 | b[i2++] & 63);
    else if (c >= 240) {
      const cp = (c & 7) << 18 | (b[i2++] & 63) << 12 | (b[i2++] & 63) << 6 | b[i2++] & 63;
      const u = cp - 65536;
      s += String.fromCharCode(55296 + (u >> 10), 56320 + (u & 1023));
    } else s += "\uFFFD";
  }
  return s;
}
var utf8 = utf8Encode;
function hexToBytes3(hex) {
  if (hex.length % 2 !== 0) throw new Error("hex: longitud impar");
  const out = new Uint8Array(hex.length / 2);
  for (let i2 = 0; i2 < out.length; i2++) {
    const v = parseInt(hex.substr(i2 * 2, 2), 16);
    if (Number.isNaN(v)) throw new Error("hex: car\xE1cter inv\xE1lido");
    out[i2] = v;
  }
  return out;
}
function bytesToHex3(b) {
  let s = "";
  for (let i2 = 0; i2 < b.length; i2++) s += b[i2].toString(16).padStart(2, "0");
  return s;
}
var COOKIE_S_MAGIC = new Uint8Array([111, 49]);
function md5Hex(input) {
  const b = typeof input === "string" ? utf8(input) : input;
  return bytesToHex3(md5(b));
}
function x25519Base(scalar) {
  return x25519.getPublicKey(scalar);
}
function x255192(scalar, point) {
  return x25519.getSharedSecret(scalar, point);
}
function field164(scalar) {
  return x25519Base(scalar);
}
function concat(...arrs) {
  let n = 0;
  for (const a of arrs) n += a.length;
  const out = new Uint8Array(n);
  let o = 0;
  for (const a of arrs) {
    out.set(a, o);
    o += a.length;
  }
  return out;
}
function deriveKeyD(scalar) {
  const EDC005 = hexToBytes3(needConsts().edc005);
  const shared = x255192(scalar, EDC005);
  return md5(concat(shared, EDC005, x25519Base(scalar)));
}
var _rev = null;
var _revFor = "";
function rev2() {
  const A = needConsts().b64;
  if (_revFor !== A) {
    _rev = {};
    for (let i2 = 0; i2 < A.length; i2++) _rev[A[i2]] = i2;
    _revFor = A;
  }
  return _rev;
}
function customB64Encode(bytes) {
  const B64_ALPHABET = needConsts().b64;
  let out = "";
  let i2 = 0;
  for (; i2 + 2 < bytes.length; i2 += 3) {
    const n = bytes[i2] << 16 | bytes[i2 + 1] << 8 | bytes[i2 + 2];
    out += B64_ALPHABET[n >> 18 & 63] + B64_ALPHABET[n >> 12 & 63] + B64_ALPHABET[n >> 6 & 63] + B64_ALPHABET[n & 63];
  }
  const rem = bytes.length - i2;
  if (rem === 1) {
    const n = bytes[i2] << 16;
    out += B64_ALPHABET[n >> 18 & 63] + B64_ALPHABET[n >> 12 & 63];
  } else if (rem === 2) {
    const n = bytes[i2] << 16 | bytes[i2 + 1] << 8;
    out += B64_ALPHABET[n >> 18 & 63] + B64_ALPHABET[n >> 12 & 63] + B64_ALPHABET[n >> 6 & 63];
  }
  return out;
}
function customB64Decode(str4) {
  let s = str4;
  while (s.length > 0 && s[s.length - 1] === "=") s = s.slice(0, -1);
  if (s.length % 4 === 1) throw new Error("custom_b64: longitud inv\xE1lida");
  const REV = rev2();
  const out = new Uint8Array(Math.floor(s.length * 6 / 8));
  let acc = 0;
  let bits2 = 0;
  let o = 0;
  for (let i2 = 0; i2 < s.length; i2++) {
    const v = REV[s[i2]];
    if (v === void 0) throw new Error("custom_b64: car\xE1cter fuera de alfabeto");
    acc = acc << 6 | v;
    bits2 += 6;
    if (bits2 >= 8) {
      bits2 -= 8;
      out[o++] = acc >> bits2 & 255;
      acc &= (1 << bits2) - 1;
    }
  }
  return out;
}
function contentEncryptJs(plain, keyD) {
  return customB64Encode(cbc(keyD, keyD).encrypt(plain));
}
var _mapFor = "";
var _toStd = null;
var _toCustom = null;
function maps() {
  const A = needConsts().b64;
  if (_mapFor !== A) {
    _toStd = new Int16Array(128).fill(-1);
    _toCustom = new Int16Array(128).fill(-1);
    for (let i2 = 0; i2 < 64; i2++) {
      _toStd[A.charCodeAt(i2)] = STD_B64.charCodeAt(i2);
      _toCustom[STD_B64.charCodeAt(i2)] = A.charCodeAt(i2);
    }
    _mapFor = A;
  }
}
function codesToString(u83) {
  let out = "";
  for (let i2 = 0; i2 < u83.length; i2 += 8192) out += String.fromCharCode.apply(null, u83.subarray(i2, i2 + 8192));
  return out;
}
function translate(str4, n, table, padTo4) {
  const pad = padTo4 ? (4 - n % 4) % 4 : 0;
  const out = new Uint8Array(n + pad);
  for (let i2 = 0; i2 < n; i2++) {
    const c = str4.charCodeAt(i2);
    const v = c < 128 ? table[c] : -1;
    if (v < 0) throw new Error("custom_b64: car\xE1cter fuera de alfabeto");
    out[i2] = v;
  }
  out.fill(61, n);
  return codesToString(out);
}
function customToStd(str4) {
  let n = str4.length;
  while (n > 0 && str4.charCodeAt(n - 1) === 61) n--;
  if (n % 4 === 1) throw new Error("custom_b64: longitud inv\xE1lida");
  maps();
  return translate(str4, n, _toStd, true);
}
function stdToCustom(b64) {
  let n = b64.length;
  while (n > 0 && b64.charCodeAt(n - 1) === 61) n--;
  maps();
  return translate(b64, n, _toCustom, false);
}
function nativeFn(name) {
  const c = globalThis.kino && globalThis.kino.crypto;
  return c && typeof c[name] === "function" ? c : null;
}
var AES = "aes-128-cbc";
function contentDecryptNative(blob, keyD, outputEncoding) {
  const c = nativeFn("decrypt");
  if (!c) return null;
  try {
    const k = bytesToHex3(keyD);
    const r = c.decrypt(AES, { key: k, keyEncoding: "hex", iv: k, ivEncoding: "hex", data: customToStd(blob), inputEncoding: "base64", outputEncoding });
    return typeof r === "string" ? r : null;
  } catch (e) {
    nativeErr.last = String(e && e.code || "") + " " + String(e && e.message || e).slice(0, 120);
    return null;
  }
}
var nativeErr = { last: "" };
function contentEncrypt(plain, keyD) {
  const c = nativeFn("encrypt");
  if (c) {
    try {
      const k = bytesToHex3(keyD);
      const r = c.encrypt(AES, { key: k, keyEncoding: "hex", iv: k, ivEncoding: "hex", data: stdB64Encode(plain), inputEncoding: "base64", outputEncoding: "base64" });
      if (typeof r === "string") return stdToCustom(r);
    } catch (_) {
    }
  }
  return contentEncryptJs(plain, keyD);
}
var STD_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function stdB64Encode(bytes) {
  let out = "";
  let i2 = 0;
  for (; i2 + 2 < bytes.length; i2 += 3) {
    const n = bytes[i2] << 16 | bytes[i2 + 1] << 8 | bytes[i2 + 2];
    out += STD_B64[n >> 18 & 63] + STD_B64[n >> 12 & 63] + STD_B64[n >> 6 & 63] + STD_B64[n & 63];
  }
  const rem = bytes.length - i2;
  if (rem === 1) {
    const n = bytes[i2] << 16;
    out += STD_B64[n >> 18 & 63] + STD_B64[n >> 12 & 63] + "==";
  } else if (rem === 2) {
    const n = bytes[i2] << 16 | bytes[i2 + 1] << 8;
    out += STD_B64[n >> 18 & 63] + STD_B64[n >> 12 & 63] + STD_B64[n >> 6 & 63] + "=";
  }
  return out;
}
function contentDecrypt(blob, keyD) {
  const hex = contentDecryptNative(blob, keyD, "hex");
  return hex !== null ? hexToBytes3(hex) : cbc(keyD, keyD).decrypt(customB64Decode(blob));
}
function mintCookieS(f164) {
  return customB64Encode(concat(COOKIE_S_MAGIC, f164));
}
function mintCookieD(scalar) {
  return contentEncrypt(utf8(needConsts().cookieHeaders), deriveKeyD(scalar));
}
function randomScalar() {
  const k = globalThis.kino;
  if (k && k.crypto && typeof k.crypto.randomBytes === "function") {
    return hexToBytes3(k.crypto.randomBytes(32));
  }
  const out = new Uint8Array(32);
  globalThis.crypto.getRandomValues(out);
  return out;
}

// src/session.js
function sessionFromScalar(scalar) {
  const pub = field164(scalar);
  return {
    scalar,
    pub,
    keyD: deriveKeyD(scalar),
    cookieD: mintCookieD(scalar),
    cookieS: mintCookieS(pub),
    userToken: "",
    userId: "",
    sn: ""
  };
}
function newSession() {
  return sessionFromScalar(randomScalar());
}
function cookieHeader(sess) {
  return `d=${sess.cookieD};s=${sess.cookieS}`;
}

// src/constants.js
var PORTAL_HOST = "cobgj.qw5ld24mj.com";
var PORTAL_HOST_SPARE = "koexy.78j1e2zk.com";
var VOD_SECTIONS = ["magispro_Recommend", "magispro_moviestv", "magispro_seriestv", "magispro_kids", "magispro_animetv"];
var FEATURED_CODES = ["magispro_Recommend01"];

// src/portal.js
var _preferred = null;
function hostOrder() {
  const all = [PORTAL_HOST, PORTAL_HOST_SPARE];
  return _preferred ? [_preferred, ...all.filter((h) => h !== _preferred)] : all;
}
function isTransport(e) {
  return !(e instanceof PortalError) || /^(http|decode)/.test(String(e.returnCode));
}
var PortalError = class extends Error {
  constructor(returnCode, message, path2) {
    super(`${path2}: returnCode=${returnCode} ${JSON.stringify(message)}`);
    this.name = "PortalError";
    this.returnCode = returnCode;
    this.detail = message;
  }
};
function buildRequestBody(sess, endpoint, bean, { authed: authed2 = true, host } = {}) {
  const C = needConsts();
  const deviceBody = { ...C.device, sn: sess.sn || "", deviceToken: "", reserve1: "" };
  const body = {
    ...deviceBody,
    ...authed2 ? { userId: sess.userId || "", userToken: sess.userToken } : {},
    ...bean || {}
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
      Cookie: cookieHeader(sess)
    },
    body: wire
  };
}
function nativeText(txt, keyD) {
  const b64 = contentDecryptNative(txt, keyD, "base64");
  if (b64 === null) return null;
  if (b64.startsWith("H4sI")) {
    const k2 = globalThis.kino.crypto;
    if (typeof k2.gunzip !== "function") return null;
    try {
      const t5 = k2.gunzip(b64);
      return typeof t5 === "string" ? t5 : null;
    } catch (_) {
      return null;
    }
  }
  const k = globalThis.kino.crypto;
  if (typeof k.convert === "function") {
    try {
      const t5 = k.convert(b64, "base64", "utf8");
      if (typeof t5 === "string") return t5;
    } catch (_) {
    }
  }
  return contentDecryptNative(txt, keyD, "utf8");
}
var lastDecode = {};
function decodeResponse(rawText, keyD, status = 0) {
  const txt = String(rawText == null ? "" : rawText).trim();
  lastDecode.len = txt.length;
  lastDecode.path = "plain";
  lastDecode.decMs = 0;
  lastDecode.parseMs = 0;
  try {
    const obj2 = JSON.parse(txt);
    if (obj2 && typeof obj2 === "object" && !Array.isArray(obj2)) return obj2;
  } catch (_) {
  }
  if (!txt || txt[0] === "<" || txt[0] === "!" || status >= 400) {
    throw new PortalError(
      "http" + (status || "?"),
      "respuesta no-JSON (" + txt.slice(0, 80) + ")",
      "portal"
    );
  }
  let obj;
  try {
    const t0 = Date.now();
    let text3 = nativeText(txt, keyD);
    lastDecode.path = text3 === null ? "js" : "native";
    if (text3 === null) {
      let pt = contentDecrypt(txt, keyD);
      if (pt[0] === 31 && pt[1] === 139) pt = gunzipSync(pt);
      text3 = utf8Decode(pt);
    }
    const t1 = Date.now();
    obj = JSON.parse(text3);
    lastDecode.decMs = t1 - t0;
    lastDecode.parseMs = Date.now() - t1;
    lastDecode.textLen = text3.length;
  } catch (e) {
    throw new PortalError("decode", "respuesta no descifrable: " + (e && e.name), "portal");
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    throw new PortalError("decode", "respuesta descifrada no es objeto JSON", "portal");
  }
  return obj;
}
async function call(sess, endpoint, bean, { authed: authed2 = true, host, fetchImpl } = {}) {
  const f = fetchImpl || globalThis.kino?.fetch;
  if (typeof f !== "function") throw new PortalError("transport", "fetch no disponible", endpoint);
  let lastErr;
  for (const h of host ? [host] : hostOrder()) {
    let ans;
    try {
      const { url, headers, body } = buildRequestBody(sess, endpoint, bean, { authed: authed2, host: h });
      const res = await f(url, { method: "POST", headers, body, cookies: false });
      const status = Number(res?.status) || 0;
      let text3;
      if (typeof res?.text === "function") text3 = await res.text();
      else if (typeof res?.body === "string") text3 = res.body;
      else if (res?.body instanceof Uint8Array) text3 = utf8Decode(res.body);
      else text3 = "";
      ans = decodeResponse(text3, sess.keyD, status);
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
async function callGet(sess, pathWithQuery, { fetchImpl } = {}) {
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
      const text3 = typeof res?.text === "function" ? await res.text() : typeof res?.body === "string" ? res.body : "";
      lastDecode.fetchMs = tt - tf;
      lastDecode.textMs = Date.now() - tt;
      ans = decodeResponse(text3, sess.keyD, status);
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

// src/relay/store.js
function storage() {
  return typeof kino !== "undefined" && kino && kino.storage ? kino.storage : null;
}
function log(m) {
  try {
    kino.log("store: " + m);
  } catch (_) {
  }
}
function getText(key) {
  const s = storage();
  if (!s) return null;
  try {
    const v = s.get(key);
    return typeof v === "string" ? v : null;
  } catch (_) {
    return null;
  }
}
function getJson(key) {
  const t5 = getText(key);
  if (t5 === null) return null;
  try {
    return JSON.parse(t5);
  } catch (_) {
    remove(key);
    return null;
  }
}
function setText(key, text3, opts) {
  if (typeof text3 !== "string") throw new TypeError("store.setText(" + key + "): the value must be a string");
  const s = storage();
  if (!s) return false;
  try {
    if (opts && opts.ttlMs) s.set(key, text3, { ttlMs: opts.ttlMs });
    else s.set(key, text3);
    return true;
  } catch (e) {
    log("set " + key + " failed: " + (e && (e.code || e.message) || e));
    return false;
  }
}
function setJson(key, obj, opts) {
  return setText(key, JSON.stringify(obj), opts);
}
function remove(key) {
  const s = storage();
  if (!s) return;
  try {
    s.remove(key);
  } catch (_) {
  }
}

// src/relay/mode.js
var MODE_KEY = "oltv:mode";
var RETRY_MS = 6 * 60 * 6e4;
function relayMode() {
  const o = getJson(MODE_KEY);
  return o && o.relay === true ? o : null;
}
function setRelayMode(now = Date.now()) {
  const prev = relayMode();
  setJson(MODE_KEY, { relay: true, since: prev && prev.since || now, retryAt: now + RETRY_MS });
}
function clearRelayMode() {
  remove(MODE_KEY);
}
function directRetryDue(now = Date.now()) {
  const m = relayMode();
  return !m || now >= Number(m.retryAt || 0);
}

// src/auth.js
var _cached = null;
function log2(...args) {
  try {
    const k = globalThis.kino;
    if (k && typeof k.log === "function") k.log(...args);
  } catch (_) {
  }
}
function store() {
  const s = globalThis.kino && globalThis.kino.storage;
  return s && typeof s.get === "function" && typeof s.set === "function" ? s : null;
}
var STORE_KEY = "oltv:session";
function loadStored() {
  const st = store();
  if (!st) return null;
  try {
    const o = JSON.parse(st.get(STORE_KEY) || "null");
    if (!o || !o.scalar || !o.userToken) return null;
    const sess = sessionFromScalar(hexToBytes3(o.scalar));
    sess.userToken = o.userToken;
    sess.userId = o.userId || "";
    sess.sn = o.sn || "";
    sess.meta = o.meta || null;
    return sess;
  } catch (_) {
    return null;
  }
}
function saveStored(sess) {
  const st = store();
  if (!st) return;
  try {
    st.set(STORE_KEY, JSON.stringify({
      scalar: bytesToHex3(sess.scalar),
      sn: sess.sn,
      userToken: sess.userToken,
      userId: sess.userId,
      meta: sess.meta || null
    }));
  } catch (_) {
  }
}
function stale(sess, now = Date.now()) {
  return !sess.meta || sess.meta.tokenExp > 0 && now >= sess.meta.tokenExp;
}
function hasSession() {
  if (!hasConsts()) return false;
  if (_cached && !stale(_cached)) return true;
  const s = loadStored();
  return !!(s && !stale(s));
}
function jwtPayload(token) {
  const seg = String(token || "").split(".")[1] || "";
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const out = [];
  let val = 0, bits2 = 0;
  for (const c of seg) {
    const i2 = A.indexOf(c);
    if (i2 < 0) continue;
    val = (val << 6 | i2) & 16777215;
    bits2 += 6;
    if (bits2 >= 8) {
      bits2 -= 8;
      out.push(val >> bits2 & 255);
    }
  }
  try {
    return JSON.parse(utf8Decode(Uint8Array.from(out)));
  } catch (_) {
    return null;
  }
}
function accountMeta(data, now = Date.now()) {
  const jwt = jwtPayload(data.jwtToken);
  let auths = data.authInfoList;
  if (typeof auths === "string") {
    try {
      auths = JSON.parse(auths);
    } catch (_) {
      auths = [];
    }
  }
  const until = (Array.isArray(auths) ? auths : []).filter((a) => a && String(a.status) === "1" && a.invalidTime).map((a) => String(a.invalidTime)).sort().pop();
  const days = Number(data.remainingDays);
  return {
    loginAt: now,
    tokenExp: jwt && Number(jwt.exp) > 0 ? Number(jwt.exp) * 1e3 : 0,
    remainingDays: Number.isFinite(days) ? days : null,
    memberUntil: until || "",
    getFreeAuthFlag: data.getFreeAuthFlag || "no",
    getFreeAuthDays: data.getFreeAuthDays || "",
    hasFreeAuth: data.hasFreeAuth || "0"
  };
}
function membershipExpired(meta, now = Date.now()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(String(meta?.memberUntil || ""));
  if (m) return now >= new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
  const days = meta?.remainingDays;
  if (typeof days === "number" && Number.isFinite(days) && meta.loginAt) return now >= meta.loginAt + days * 864e5;
  return false;
}
function canActivateTrial(meta) {
  return meta?.getFreeAuthFlag === "yes" && meta?.hasFreeAuth !== "1";
}
function randHex(n) {
  const rb = globalThis.kino && globalThis.kino.crypto && globalThis.kino.crypto.randomBytes;
  if (typeof rb === "function") {
    const h = String(rb(n)).toLowerCase().replace(/[^0-9a-f]/g, "");
    if (h.length >= n * 2) return h.slice(0, n * 2);
  }
  let s = "";
  for (let i2 = 0; i2 < n * 2; i2++) s += Math.floor(Math.random() * 16).toString(16);
  return s;
}
function randMac() {
  return randHex(6).match(/.{2}/g).join(":");
}
async function anonSession({ fetchImpl } = {}) {
  const sess = newSession();
  const fp = { sn: "", androidId: randHex(8), cpuId: randHex(8), serialNumber: randHex(8), etheMac: randMac(), wifiMac: randMac() };
  const tokData = (await call(sess, "v3/snToken", fp, { authed: false, fetchImpl })).data || {};
  const snTok = tokData.snToken;
  if (!snTok) throw Object.assign(new Error("Oleada TV no devolvi\xF3 snToken"), { code: "no_token" });
  const sn = (tokData.sn || md5Hex(snTok + needConsts().salt)).toLowerCase();
  sess.sn = sn;
  const act = (await call(sess, "v8/active", {
    snToken: snTok,
    authVersion: "",
    authCode: "",
    preCode: "",
    macAddr: randMac(),
    reserve1: "",
    openNum: 4,
    channel: "default",
    matadata: "",
    signdata: "",
    sn
  }, { authed: false, fetchImpl })).data || {};
  sess.userToken = act.userToken || "";
  sess.userId = act.userId || "";
  sess.meta = accountMeta(act);
  if (!sess.userToken) throw Object.assign(new Error("Oleada TV no devolvi\xF3 sesi\xF3n"), { code: "no_token" });
  log2("anon: active ok", { userId: sess.userId, free: act.getFreeAuthFlag });
  return sess;
}
function isTransport2(e) {
  return /^(http|decode|transport)/.test(String(e && e.returnCode));
}
function shouldRelay(e) {
  if (!e) return false;
  if (e.code === "no_token" || e.code === "getfree_denied") return true;
  return e instanceof PortalError && !isTransport2(e);
}
var inRelay = () => !!relayMode() && !hasSession();
async function connect({ fetchImpl, direct = false } = {}) {
  let sess = await getSession({ fetchImpl });
  if (sess && !membershipExpired(sess.meta)) {
    clearRelayMode();
    return { sess };
  }
  if (!direct && relayMode() && !directRetryDue()) return { relay: true };
  resetSession();
  try {
    sess = await activate({ fetchImpl });
    clearRelayMode();
    return { sess };
  } catch (e) {
    if (!shouldRelay(e)) throw e;
    setRelayMode();
    log2("relay: activaci\xF3n directa fall\xF3", e && (e.code || e.returnCode));
    return { relay: true };
  }
}
async function getSession({ fetchImpl } = {}) {
  if (_cached && !stale(_cached)) return _cached;
  const stored2 = loadStored();
  if (stored2 && !stale(stored2)) {
    _cached = stored2;
    return stored2;
  }
  if (stored2) {
    try {
      const hd = (await call(stored2, "v5/heartbeat", {}, { fetchImpl })).data || {};
      if (hd.userToken) {
        stored2.userToken = hd.userToken;
        stored2.meta = { ...stored2.meta || {}, loginAt: (stored2.meta || {}).loginAt || Date.now(), tokenExp: Date.now() + (Number(hd.availableTime) || 28800) * 1e3 };
        _cached = stored2;
        saveStored(stored2);
        return stored2;
      }
    } catch (_) {
    }
  }
  return null;
}
async function activate({ fetchImpl } = {}) {
  const sess = await anonSession({ fetchImpl });
  if (canActivateTrial(sess.meta)) {
    try {
      await call(sess, "v2/getFree", { portalCode: needConsts().portalCode }, { fetchImpl });
    } catch (e) {
      if (e instanceof PortalError && !isTransport2(e)) e.code = "getfree_denied";
      throw e;
    }
    const auth = (await call(sess, "v9/getAuthInfo", { type: "1", lang: "en" }, { fetchImpl })).data || {};
    sess.meta = { ...sess.meta, ...accountMeta(auth) };
    log2("activate: trial ok", { days: sess.meta.remainingDays });
  }
  _cached = sess;
  saveStored(sess);
  return sess;
}
function resetSession() {
  _cached = null;
  const st = store();
  if (st && typeof st.remove === "function") {
    try {
      st.remove(STORE_KEY);
    } catch (_) {
    }
  }
}
function isExpired(e) {
  if (!(e instanceof PortalError)) return false;
  const code = String(e.returnCode == null ? "" : e.returnCode);
  const msg = String(e.message || "") + String(e.detail || "");
  return code.startsWith("aaa") || msg.includes("\u767B\u5F55");
}
async function withAuth(fn, { fetchImpl } = {}) {
  if (inRelay()) throw Object.assign(new Error("Oleada TV: no disponible en modo alterno"), { code: "unavailable", relayOnly: true });
  let sess = await getSession({ fetchImpl });
  if (!sess || membershipExpired(sess.meta)) {
    resetSession();
    sess = await activate({ fetchImpl });
  }
  try {
    return await fn(sess);
  } catch (e) {
    if (!isExpired(e)) throw e;
    resetSession();
    const fresh = await activate({ fetchImpl });
    return await fn(fresh);
  }
}

// src/relay/config.js
var DEFAULT_SERVER = "https://x.xkplugins.site";
var PLUGIN_VERSION = "0.8.2";
var MIN_KINO_FLOOR = "0.9.91";
var PLUGIN_ID = "oleadatv";
function serverUrl() {
  return DEFAULT_SERVER;
}
function lang() {
  try {
    return (typeof kino !== "undefined" && kino.lang) === "en" ? "en" : "es";
  } catch (_) {
    return "es";
  }
}

// src/relay/kinoGate.js
var MIN_KEY = "oltv:relay:minKino";
var VER = /^(\d{1,4})\.(\d{1,4})\.(\d{1,4})/;
function parseVersion(v) {
  const m = typeof v === "string" ? VER.exec(v.trim()) : null;
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
function cmp(a, b) {
  for (let i2 = 0; i2 < 3; i2++) if (a[i2] !== b[i2]) return a[i2] - b[i2];
  return 0;
}
function kinoVersion() {
  try {
    return typeof kino.appVersion === "string" ? kino.appVersion : "";
  } catch (_) {
    return "";
  }
}
function minKino() {
  const floor = parseVersion(MIN_KINO_FLOOR);
  const told = parseVersion(getText(MIN_KEY) || "");
  return told && cmp(told, floor) > 0 ? told.join(".") : floor.join(".");
}
function learnMinKino(v) {
  const p = parseVersion(v || "");
  if (p) setText(MIN_KEY, p.join("."));
}
function kinoTooOld() {
  const have = parseVersion(kinoVersion());
  return !!have && cmp(have, parseVersion(minKino())) < 0;
}
function updateKinoText() {
  let en = false;
  try {
    en = String(kino.lang || "es").startsWith("en");
  } catch (_) {
  }
  return updateKinoTextIn(en ? "en" : "es");
}
function updateKinoError() {
  const e = kino.error("unavailable", "Oleada TV: Kino " + (kinoVersion() || "?") + " is older than " + minKino(), { userMessage: updateKinoText() });
  try {
    e.updateKino = true;
  } catch (_) {
  }
  return e;
}
function isUpdateKino(e) {
  return !!e && (e.updateKino === true || /is older than \d/.test(String(e.message || "")));
}
function updateKinoTextIn(lng) {
  const need = minKino();
  return lng === "en" ? `Oleada TV needs Kino ${need} or newer. Open Settings \u25B8 App \u25B8 Settings for all profiles \u25B8 Updates and tap "Check for updates".` : `Para usar Oleada TV necesitas Kino ${need} o m\xE1s reciente. Abre Ajustes \u25B8 App \u25B8 Ajustes de todos los perfiles \u25B8 Actualizaciones y toca \xABBuscar actualizaciones\xBB.`;
}

// src/relay/flight.js
var flights = /* @__PURE__ */ new Map();
var seq = 0;
var startedAt = 0;
function beginCall() {
  flights.clear();
  seq++;
  startedAt = Date.now();
}
function once(key, fn, opts) {
  const force = !!(opts && opts.force);
  let p = force ? void 0 : flights.get(key);
  if (!p) {
    p = Promise.resolve().then(fn);
    flights.set(key, p);
  }
  return p;
}
function inFlight(key) {
  return flights.has(key);
}
function callStartedAt() {
  return startedAt || Date.now();
}
var CLOCK_SKEW_MS = 60 * 1e3;

// src/relay/api.js
var _bearer = null;
var BEARER_KEY = "oltv:relay:bearer";
var RELOGIN_KEY = "oltv:relay:relogin";
var REAUTH_KEY = "oltv:relay:reauth";
var NOT_MEMBER_KEY = "oltv:relay:notmember";
function log3(m) {
  try {
    kino.log("" + m);
  } catch (_) {
  }
}
var t = (es, en) => lang() === "en" ? en : es;
function jsonBody(body) {
  return body === void 0 ? void 0 : { json: body };
}
async function rawBackend(method, path2, body, bearer, timeoutMs = 2e4, attempt) {
  const headers = { "Content-Type": "application/json", "X-Plugin-Version": PLUGIN_VERSION };
  if (bearer) headers["Authorization"] = "Bearer " + bearer;
  if (attempt) headers["X-Kino-Attempt"] = attempt;
  const kv = kinoVersion();
  if (kv) headers["X-Kino-Version"] = kv;
  const res = await kino.fetch(serverUrl() + path2, {
    method,
    headers,
    body: jsonBody(body),
    cookies: false,
    timeoutMs
  });
  if (res && res.status === 426) {
    learnMinKino(res.headers && res.headers["x-min-kino"]);
    log3("backend: 426 update_kino on " + path2 + " (Kino " + (kv || "?") + ", minimum " + (res.headers && res.headers["x-min-kino"] || "?") + ")");
    throw updateKinoError();
  }
  return res;
}
async function storedBearer() {
  if (_bearer) return _bearer;
  _bearer = getText(BEARER_KEY);
  return _bearer || null;
}
function dropBearer() {
  _bearer = null;
  remove(BEARER_KEY);
}
function notActivatedText(lng) {
  const es = "Abre Oleada TV desde el men\xFA para activarlo y vuelve a intentarlo.";
  const enText = "Open Oleada TV from the menu to activate it, then try again.";
  return lng === "en" ? enText : lng === "es" ? es : t(es, enText);
}
function notActivated() {
  return kino.error("auth_required", "Oleada TV: not activated", { userMessage: notActivatedText() });
}
function tokenMissing() {
  const e = kino.error("auth_required", "Oleada TV: identity answered without the token");
  try {
    e.noToken = true;
  } catch (_) {
  }
  return e;
}
function newAttempt() {
  const att = Math.floor(Math.random() * 16777216).toString(16).padStart(6, "0");
  return { att, t0: Date.now(), at: "ch", ms: {} };
}
function stage(a, next) {
  const now = Date.now();
  a.ms[a.at] = now - (a.mark || a.t0);
  a.mark = now;
  a.at = next;
}
function withAttempt(e, a) {
  try {
    if (e && typeof e === "object" && !e.actAtt) {
      a.ms[a.at] = Date.now() - (a.mark || a.t0);
      e.actAtt = a.att;
      e.actAt = a.at;
      e.actMs = { ...a.ms };
      e.actTot = Date.now() - a.t0;
    }
  } catch (_) {
  }
  return e;
}
function attemptFacts(e) {
  if (!e || typeof e.actAtt !== "string" || !/^[0-9a-f]{6}$/.test(e.actAtt)) return "";
  const ms = e.actMs || {};
  const num = (v) => Number.isFinite(v) && v >= 0;
  let out = " at=" + (["ch", "id", "se"].includes(e.actAt) ? e.actAt : "na") + " att=" + e.actAtt;
  for (const k of ["ch", "id", "se"]) if (num(ms[k])) out += " " + k + "=" + Math.round(ms[k]);
  if (num(e.actTot)) out += " tot=" + Math.round(e.actTot);
  return out;
}
async function mintSession(deadline) {
  const a = newAttempt();
  try {
    return await mintSteps(a, deadline);
  } catch (e) {
    withAttempt(e, a);
    log3("mint: FAILED" + attemptFacts(e) + " code=" + (e && e.code) + " cause=" + (e && e.actCause || "-"));
    throw e;
  }
}
var MINT_CHALLENGE_TIMEOUT_MS = 5e3;
var MINT_SESSION_TIMEOUT_MS = 6e3;
var MINT_MARGIN_MS = 1e3;
function mintHop(cap, deadline) {
  if (!deadline) return cap;
  const left = deadline - Date.now() - MINT_MARGIN_MS;
  if (left <= 0) throw withCause(kino.error("unavailable", "Oleada TV: sign-in out of time"), "mint_late");
  return Math.min(cap, left);
}
async function mintSteps(a, deadline) {
  log3("mint: start att=" + a.att);
  const ch = await rawBackend("POST", "/session/challenge", void 0, null, mintHop(MINT_CHALLENGE_TIMEOUT_MS, deadline), a.att);
  log3("mint: challenge -> " + ch.status + " in " + (Date.now() - a.t0) + " ms");
  if (!ch.ok) {
    const reason = reasonOf(ch);
    log3("mint: challenge FAIL status=" + ch.status + reason);
    throw withCause(kino.error("unavailable", t("Oleada TV: el servidor no respondi\xF3 (" + ch.status + ")", "Oleada TV: the server did not answer (" + ch.status + ")")), "challenge_" + ch.status + reason);
  }
  const challenge = ch.json().challenge;
  stage(a, "id");
  let idn;
  try {
    idn = await kino.identity.telegram({ challenge });
  } catch (e) {
    log3("mint: identity FAIL code=" + (e && e.code) + " msg=" + (e && (e.message || e)));
    throw e;
  }
  log3("mint: identity OK author=" + (idn && idn.author) + " token=" + !!(idn && idn.token) + " sig=" + !!(idn && idn.signature) + " dk=" + !!(idn && idn.deviceKey) + " ch=" + !!(idn && idn.codeHash));
  if (!idn || typeof idn.token !== "string" || !idn.token) throw tokenMissing();
  stage(a, "se");
  log3("mint: identity took " + a.ms.id + " ms");
  const res = await rawBackend("POST", "/session", {
    token: idn.token,
    challenge,
    deviceKey: idn.deviceKey,
    signature: idn.signature,
    author: idn.author,
    codeHash: idn.codeHash,
    pluginId: PLUGIN_ID
  }, null, mintHop(MINT_SESSION_TIMEOUT_MS, deadline), a.att);
  log3("mint: /session -> " + res.status + " in " + (Date.now() - a.mark) + " ms");
  if (!res.ok) {
    const reason = reasonOf(res);
    log3("mint: /session FAIL status=" + res.status + reason);
    if (res.status === 403 && reason === ":not_member") {
      markNotMember();
      throw withCause(notMember(), "session_403:not_member");
    }
    const msg = res.status === 403 ? t("Oleada TV: esta instalaci\xF3n no est\xE1 autorizada", "Oleada TV: this install is not authorized") : t("Oleada TV: no se pudo iniciar sesi\xF3n (" + res.status + ")", "Oleada TV: could not sign in (" + res.status + ")");
    throw withCause(kino.error("unavailable", msg), "session_" + res.status + reason);
  }
  const session = res.json().session;
  if (!session) throw withCause(kino.error("unavailable", t("Oleada TV: el servidor no devolvi\xF3 la sesi\xF3n", "Oleada TV: the server returned no session")), "no_session");
  return session;
}
function withCause(e, cause) {
  try {
    e.actCause = cause;
  } catch (_) {
  }
  return e;
}
function reasonOf(res) {
  try {
    const j = res.json();
    const d = j && typeof j.detail === "string" ? j.detail.slice(0, 40) : "";
    return d ? ":" + d.replace(/[^A-Za-z0-9]+/g, "_") : "";
  } catch (_) {
    return "";
  }
}
async function currentBearer() {
  return storedBearer();
}
function markNotMember() {
  setText(NOT_MEMBER_KEY, "1");
}
function notMemberActive() {
  return getText(NOT_MEMBER_KEY) === "1";
}
function isNotMember(e) {
  return !!e && Number(e && e.status) === 403 && (e && e.detail) === "not_member";
}
function notMemberText(lng) {
  const es = "Debes estar en el grupo de Kino en Telegram. \xDAnete al grupo y vuelve a validar tu Telegram.";
  const enText = "You must be in the Kino group on Telegram. Join the group, then re-validate your Telegram.";
  return lng === "en" ? enText : lng === "es" ? es : t(es, enText);
}
function notMember() {
  const e = kino.error("unavailable", "Oleada TV: not a Kino group member (403 not_member)", { userMessage: notMemberText() });
  try {
    e.status = 403;
    e.detail = "not_member";
  } catch (_) {
  }
  return e;
}
var _minting = null;
function mintInFlight() {
  return !!_minting;
}
async function ensureBearer({ deadline } = {}) {
  const b = await storedBearer();
  if (b) return b;
  if (_minting) return _minting;
  _minting = (async () => {
    try {
      const bearer = await mintSession(deadline);
      _bearer = bearer;
      setText(BEARER_KEY, String(bearer));
      remove(RELOGIN_KEY);
      remove(TRIAL_KEY);
      remove(REAUTH_KEY);
      remove(NOT_MEMBER_KEY);
      return bearer;
    } finally {
      _minting = null;
    }
  })();
  return _minting;
}
function sessionExpiredText(lng) {
  const es = "La sesi\xF3n venci\xF3. Abre la pantalla de Oleada TV para reconectarte.";
  const enText = "The session expired. Open the Oleada TV screen to reconnect.";
  return lng === "en" ? enText : lng === "es" ? es : t(es, enText);
}
function bearerRefused(b) {
  if (getText(BEARER_KEY) === b) {
    log3("session refused by the backend (401): forgotten; the screen signs in again on its next opening");
    dropBearer();
    setText(RELOGIN_KEY, "1");
  } else if (_bearer === b) _bearer = null;
}
var RL_KEY = "oltv:relay:rl";
var RL_MIN_MS = 6e4;
var RL_MAX_MS = 10 * 6e4;
var _rl = null;
function familyOf(path2) {
  const m = /^\/*([^/?#]+)/.exec(String(path2 == null ? "" : path2));
  return m ? m[1].toLowerCase() : "";
}
function rlMap() {
  if (!_rl) {
    _rl = {};
    const s = getJson(RL_KEY);
    if (s && typeof s === "object" && !Array.isArray(s)) for (const k of Object.keys(s)) {
      const v = Number(s[k]);
      if (v > 0) _rl[k] = v;
    }
  }
  return _rl;
}
function limitedUntil(fam, now = Date.now()) {
  const u = Number(rlMap()[fam]) || 0;
  return u > now && u - now <= RL_MAX_MS ? u : 0;
}
function retryAfterMs(res) {
  const h = res && res.headers || {};
  const v = Number(h["retry-after"] != null ? h["retry-after"] : h["Retry-After"]);
  return Number.isFinite(v) && v > 0 ? v * 1e3 : 0;
}
function noteLimited(fam, res) {
  const now = Date.now();
  const m = rlMap();
  m[fam] = Math.max(Number(m[fam]) || 0, now + Math.min(RL_MAX_MS, Math.max(RL_MIN_MS, retryAfterMs(res))));
  for (const k of Object.keys(m)) if (!(m[k] > now)) delete m[k];
  setJson(RL_KEY, m, { ttlMs: RL_MAX_MS });
  log3("backend 429 on /" + fam + ": that family waits " + Math.round((m[fam] - now) / 1e3) + " s");
}
function rateLimitedText(lng) {
  const es = "Demasiadas solicitudes. Prueba en un minuto.";
  const enText = "Too many requests. Try again in a minute.";
  return lng === "en" ? enText : lng === "es" ? es : t(es, enText);
}
function rateLimited(fam) {
  const e = kino.error("unavailable", "Oleada TV: backend rate limited (429) on " + fam, { userMessage: rateLimitedText() });
  try {
    e.rateLimited = true;
  } catch (_) {
  }
  return e;
}
function regionBlockedText(lng) {
  const es = "Oleada TV no est\xE1 disponible en tu regi\xF3n en este momento. Prueba m\xE1s tarde.";
  const enText = "Oleada TV is not available in your region right now. Try again later.";
  return lng === "en" ? enText : lng === "es" ? es : t(es, enText);
}
function regionBlocked(fam) {
  const e = kino.error("unavailable", "Oleada TV: backend 451 region_blocked " + fam, { userMessage: regionBlockedText() });
  try {
    e.status = 451;
    e.detail = "region_blocked";
  } catch (_) {
  }
  return e;
}
function isRateLimited(e) {
  return !!e && (e.rateLimited === true || /rate limited \(429\)/.test(String(e.message || "")));
}
async function authed(method, path2, body, timeoutMs, fam, deadline) {
  const family = fam || familyOf(path2);
  try {
    return await authedOnce(method, path2, body, timeoutBefore(deadline, timeoutMs, family), fam);
  } catch (e) {
    if (!trialNeeded(e)) throw e;
  }
  await trialForRetry(family, deadline);
  try {
    return await authedOnce(method, path2, body, timeoutBefore(deadline, timeoutMs, family), fam);
  } catch (e) {
    throw trialNeeded(e) ? trialError(family) : e;
  }
}
function authedStep(method, path2, body, timeoutMs, fam, deadline) {
  return authedOnce(method, path2, body, timeoutBefore(deadline, timeoutMs, fam || familyOf(path2)), fam);
}
async function authedOnce(method, path2, body, timeoutMs, fam) {
  const b = await storedBearer();
  if (!b) throw notActivated();
  if (notMemberActive()) throw notMember();
  const family = fam || familyOf(path2);
  if (limitedUntil(family)) throw rateLimited(family);
  const res = await rawBackend(method, path2, body, b, timeoutMs);
  if (res.status === 401) {
    bearerRefused(b);
    const e = kino.error("unavailable", "Oleada TV: session refused (401) on " + path2, { userMessage: sessionExpiredText() });
    try {
      e.status = 401;
    } catch (_) {
    }
    throw e;
  }
  if (res.status === 429) {
    noteLimited(family, res);
    throw rateLimited(family);
  }
  if (res.status === 451) throw regionBlocked(family);
  if (!res.ok) {
    let detail = "";
    try {
      const j = res.json();
      detail = j && typeof j.detail === "string" ? j.detail : "";
    } catch (_) {
    }
    if (res.status === 403 && detail === "not_member") {
      markNotMember();
      throw notMember();
    }
    const e = kino.error("unavailable", "Oleada TV: backend " + res.status + (detail ? " " + detail : "") + " " + family);
    try {
      e.status = Number(res.status) || 0;
      e.detail = detail;
    } catch (_) {
    }
    throw e;
  }
  return res.json();
}
function backendStatus(e) {
  if (e && Number(e.status) > 0) return Number(e.status);
  const m = /backend (\d{3})\b/.exec(String(e && e.message || ""));
  return m ? Number(m[1]) : 0;
}
var EGRESS_STEP = "/egress/step";
var SEARCH_STEP = "/search/step";
var RESOLVE_STEP = "/resolve/step";
var ROUTE_MISSING = "Not Found";
var MAX_EGRESS_STEPS = 6;
var MAX_BATCH_STEPS = 10;
var MIN_LEFT_MS = 800;
var BACKEND_HOP_TIMEOUT_MS = 8e3;
var RESOLVE_PORTAL_TIMEOUT_MS = 1e4;
var SEARCH_PORTAL_TIMEOUT_MS = 8e3;
var CATALOG_PORTAL_TIMEOUT_MS = 8e3;
var RESULT_KEYS = ["programResult", "seriesResult", "personResult", "resourceResult"];
var _noRoute = {};
var isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var detailOf = (e) => e && typeof e.detail === "string" ? e.detail : "";
var routeMissing = (e) => backendStatus(e) === 404 && detailOf(e) === ROUTE_MISSING || backendStatus(e) === 405;
var staleStep = (e) => backendStatus(e) === 400 && (detailOf(e) === "bad_step" || detailOf(e) === "step_mismatch");
var resultsOf = (r) => r && isObj(r.results) ? r.results : null;
var wasRefused = (e) => !!e && (typeof e.refused === "string" || / never sends /.test(String(e.message || "")));
function timeoutBefore(deadline, max2, family) {
  if (!deadline) return max2;
  const left = deadline - Date.now();
  if (left < MIN_LEFT_MS) throw kino.error("unavailable", "Oleada TV: " + family + " flow out of time");
  return max2 ? Math.min(max2, left) : left;
}
function timeoutIn(o, max2) {
  return timeoutBefore(o.deadline, max2, o.family);
}
async function postStep(body, o) {
  const path2 = o.stepPath === EGRESS_STEP && _noRoute.egressStep ? SEARCH_STEP : o.stepPath;
  const post = o.post === authed ? authedStep : o.post;
  try {
    return await post("POST", path2, body, timeoutIn(o, o.backendTimeoutMs), o.family, o.deadline);
  } catch (e) {
    if (path2 !== EGRESS_STEP || !routeMissing(e)) throw e;
    _noRoute.egressStep = true;
    log3("egress: the backend has no /egress/step: steps go to /search/step");
    return post("POST", SEARCH_STEP, body, timeoutIn(o, o.backendTimeoutMs), o.family, o.deadline);
  }
}
async function runEgress(first, o) {
  let r = first;
  let n = 0;
  while (r && (r.egress || Array.isArray(r.tickets))) {
    if (n++ >= (o.maxSteps || MAX_EGRESS_STEPS)) throw kino.error("unavailable", "Oleada TV: too many egress steps (" + o.family + ")");
    const refused = o.refuses ? o.refuses(r) : "";
    if (refused) throw refusedStep(o.family, refused);
    r = r.egress ? await postStep({ step: r.step, response: await askPortal(r.egress, o) }, o) : await postStep({ step: r.step, answers: await answerTickets(r.tickets, r.parallel === true, o) }, o);
  }
  return r;
}
function refusedStep(family, what) {
  const e = kino.error("unavailable", "Oleada TV: " + family + " never sends " + what);
  try {
    e.refused = what;
  } catch (_) {
  }
  return e;
}
async function askPortal(tk, o) {
  const resp = await kino.fetch(tk.url, {
    method: tk.method || "POST",
    headers: tk.headers || {},
    body: tk.body,
    // opaque ciphertext (string)
    cookies: false,
    timeoutMs: timeoutIn(o, o.portalTimeoutMs)
  });
  return resp.text();
}
async function answerTickets(tickets, parallel, o) {
  if (!tickets.length || tickets.some((tk) => !isObj(tk) || !tk.id || !tk.url)) {
    throw kino.error("unavailable", "Oleada TV: malformed batch step (" + o.family + ")");
  }
  const texts = [];
  if (parallel) texts.push(...await Promise.all(tickets.map((tk) => askPortal(tk, o))));
  else for (const tk of tickets) texts.push(await askPortal(tk, o));
  const answers = {};
  tickets.forEach((tk, i2) => {
    answers[tk.id] = { response: texts[i2] };
  });
  return answers;
}
async function egressFlow(o) {
  if (o.getPath && _noRoute[o.family]) return null;
  for (let attempt = 0; attempt < 2; attempt++) {
    let r;
    try {
      r = await o.post("POST", o.start, void 0, timeoutIn(o, o.backendTimeoutMs), o.family, o.deadline);
    } catch (e) {
      if (o.getPath && routeMissing(e)) {
        _noRoute[o.family] = true;
        log3(o.family + ": the backend has no " + o.family + " egress: GET path");
        return null;
      }
      if (o.getPath && backendStatus(e) === 404 && !detailOf(e)) {
        log3(o.family + ": 404 with no detail on the egress start: GET path this once");
        return null;
      }
      throw e;
    }
    try {
      r = await runEgress(r, o);
    } catch (e) {
      if (attempt === 0 && staleStep(e)) {
        log3(o.family + ": step refused (" + detailOf(e) + "): starting over");
        continue;
      }
      if (o.post === authed && trialNeeded(e)) {
        if (attempt > 0) throw trialError(o.family);
        await trialForRetry(o.family, o.deadline);
        log3(o.family + ": the trial was renewed mid-flow: starting over");
        continue;
      }
      throw e;
    }
    const out = o.done(r);
    if (out != null) return out;
    throw kino.error("unavailable", "Oleada TV: " + o.family + " answer without results");
  }
  throw kino.error("unavailable", "Oleada TV: " + o.family + " step refused twice");
}
async function relayResolve(tail, deadline, fresh = false) {
  const r = await egressFlow({
    start: "/resolve/" + tail + (tail.includes("?") ? "&" : "?") + "batch=1" + (fresh ? "&fresh=1" : ""),
    family: "resolve",
    stepPath: RESOLVE_STEP,
    backendTimeoutMs: BACKEND_HOP_TIMEOUT_MS,
    maxSteps: MAX_BATCH_STEPS,
    portalTimeoutMs: RESOLVE_PORTAL_TIMEOUT_MS,
    post: authed,
    deadline,
    done: (x2) => x2 || {}
  });
  const s = r.stream || (isObj(r.results) ? r.results.stream : null);
  if (!s || !s.url) throw kino.error("unavailable", t("Oleada TV: no se pudo abrir el video", "Oleada TV: could not open the video"));
  return s;
}
var PREPARE_START = "/resolve/prepare";
var PREPARE_FAMILY = "prepare";
var SLB_MAX_AHEAD_MS = 6 * 60 * 6e4;
var _prepared = { bearer: "", until: 0 };
function slbUntil(v, now = Date.now()) {
  const exp = epochMs(v);
  return exp > now && exp - now <= SLB_MAX_AHEAD_MS ? exp : 0;
}
function prepareRefuses(r) {
  if (r.egress || !Array.isArray(r.tickets)) return "a classic ticket";
  const plays = (tk) => isObj(tk) && (String(tk.id).toLowerCase() === "play" || /startplay/i.test(String(tk.url || "")));
  return r.tickets.some(plays) ? "a play" : "";
}
async function prepareRelay(deadline) {
  const b = await storedBearer();
  const now = Date.now();
  if (b && b === _prepared.bearer && now < _prepared.until) {
    log3("prepare: still ready for " + Math.round((_prepared.until - now) / 6e4) + " min: nothing asked");
    return { ready: true, slbExpiresAt: _prepared.until };
  }
  let res;
  try {
    res = await egressFlow({
      start: PREPARE_START,
      family: PREPARE_FAMILY,
      stepPath: RESOLVE_STEP,
      backendTimeoutMs: BACKEND_HOP_TIMEOUT_MS,
      maxSteps: MAX_BATCH_STEPS,
      portalTimeoutMs: RESOLVE_PORTAL_TIMEOUT_MS,
      post: authed,
      getPath: true,
      deadline,
      done: resultsOf,
      refuses: prepareRefuses
    });
  } catch (e) {
    if (!wasRefused(e)) throw e;
    _noRoute[PREPARE_FAMILY] = true;
    log3("prepare: the backend asked for " + (e.refused || "work prepare never sends") + ": nothing sent, no prepare for the rest of this runtime");
    return null;
  }
  if (res == null) return null;
  if (res.ready !== true) {
    log3("prepare: the backend answered not ready");
    return res;
  }
  const until = slbUntil(res.slbExpiresAt);
  if (until) _prepared = { bearer: b, until };
  log3("prepare: ready" + (until ? ", " + Math.round((until - Date.now()) / 6e4) + " min of CDN authorization left" : ""));
  return res;
}
async function egressSearch(q) {
  return egressFlow({
    start: "/search/egress?q=" + encodeURIComponent(q) + "&page=1&size=25",
    family: "search",
    stepPath: SEARCH_STEP,
    portalTimeoutMs: SEARCH_PORTAL_TIMEOUT_MS,
    post: authed,
    getPath: true,
    done: (r) => resultsOf(r) || (isObj(r) && RESULT_KEYS.some((k) => k in r) ? r : null)
    // a bare body: tolerated
  });
}
async function egressColumn(columnId, page2, size) {
  return egressFlow({
    start: "/column/egress?column_id=" + encodeURIComponent(columnId) + "&page=" + page2 + "&size=" + size,
    family: "column",
    stepPath: EGRESS_STEP,
    portalTimeoutMs: CATALOG_PORTAL_TIMEOUT_MS,
    post: authed,
    getPath: true,
    done: resultsOf
  });
}
async function egressItem(contentId, type, deadline) {
  return egressFlow({
    start: "/item/egress?content_id=" + encodeURIComponent(contentId) + "&language=en&type=" + encodeURIComponent(type == null ? "" : type),
    family: "item",
    stepPath: EGRESS_STEP,
    portalTimeoutMs: CATALOG_PORTAL_TIMEOUT_MS,
    post: authed,
    getPath: true,
    done: resultsOf,
    deadline,
    backendTimeoutMs: deadline ? BACKEND_HOP_TIMEOUT_MS : void 0
  });
}
var TRIAL_KEY = "oltv:relay:trial";
var TRIAL_FLIGHT = "xuper:trial";
var TRIAL_BUDGET_MS = 1e4;
var TRIAL_CALL_BUDGET_MS = 16e3;
var TRIAL_PORTAL_TIMEOUT_MS = 6e3;
var TRIAL_OPEN_EVERY_MS = 6 * 60 * 6e4;
var TRIAL_MAX_AHEAD_MS = 30 * 24 * 60 * 6e4;
function trialFailedText(lng) {
  const es = "No se pudo preparar tu sesi\xF3n de Oleada TV. Int\xE9ntalo de nuevo en un momento.";
  const enText = "Could not prepare your Oleada TV session. Try again in a moment.";
  return lng === "en" ? enText : lng === "es" ? es : t(es, enText);
}
var trialNeeded = (e) => backendStatus(e) === 409 && detailOf(e) === "trial_needed";
function trialStamp() {
  const s = getJson(TRIAL_KEY);
  return isObj(s) ? s : {};
}
function epochMs(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n < 1e12 ? n * 1e3 : n);
}
async function trialFlow(cap) {
  const deadline = Math.min(Date.now() + TRIAL_BUDGET_MS, callStartedAt() + TRIAL_CALL_BUDGET_MS, cap || Infinity);
  const res = await egressFlow({
    start: "/trial/egress",
    family: "trial",
    stepPath: EGRESS_STEP,
    portalTimeoutMs: TRIAL_PORTAL_TIMEOUT_MS,
    post: authedOnce,
    getPath: true,
    deadline,
    done: resultsOf
  });
  if (res == null) return false;
  if (res.ready !== true) throw kino.error("unavailable", "Oleada TV: trial answer not ready");
  const expiresAt = epochMs(res.expiresAt);
  setJson(TRIAL_KEY, { ...trialStamp(), expiresAt });
  log3("trial: ready" + (expiresAt ? ", " + Math.round((expiresAt - Date.now()) / 6e4) + " min left" : ""));
  return true;
}
async function trialForRetry(fam, deadline) {
  log3("backend 409 trial_needed on /" + fam + ": preparing the trial session");
  if (!inFlight(TRIAL_FLIGHT)) setJson(TRIAL_KEY, { ...trialStamp(), expiresAt: 0 });
  let ok = false;
  try {
    ok = await once(TRIAL_FLIGHT, () => trialFlow(deadline));
  } catch (e) {
    if (isRateLimited(e) || backendStatus(e) === 401 || backendStatus(e) === 451) throw e;
    log3("trial: failed (" + (e && (e.code || e.message) || e) + ")");
  }
  if (!ok) throw trialError(fam);
}
function trialError(fam) {
  const e = kino.error("unavailable", "Oleada TV: backend 409 trial_needed " + fam + " (trial not ready)", { userMessage: trialFailedText() });
  try {
    e.status = 409;
    e.detail = "trial_needed";
  } catch (_) {
  }
  return e;
}
var CONTRIB_TRIAL_START = "/trial/egress?contrib=1";
var CONTRIB_FAMILY = "contrib";
async function contribTrial(deadline) {
  if (!await storedBearer()) return { ok: false, status: "nobearer" };
  if (_noRoute[CONTRIB_FAMILY]) return { ok: false, status: "noroute" };
  try {
    const r = await egressFlow({
      start: CONTRIB_TRIAL_START,
      family: CONTRIB_FAMILY,
      stepPath: EGRESS_STEP,
      portalTimeoutMs: TRIAL_PORTAL_TIMEOUT_MS,
      backendTimeoutMs: BACKEND_HOP_TIMEOUT_MS,
      post: authedOnce,
      deadline,
      done: resultsOf
    });
    return { ok: true, contributed: r.contributed === true, reason: typeof r.reason === "string" ? r.reason : "" };
  } catch (e) {
    if (routeMissing(e)) {
      _noRoute[CONTRIB_FAMILY] = true;
      return { ok: false, status: "noroute" };
    }
    const st = backendStatus(e);
    if (st === 409 && detailOf(e) === "contrib_not_needed") return { ok: false, status: "blocked" };
    if (isRateLimited(e)) return { ok: false, status: 429 };
    return { ok: false, status: st || "error" };
  }
}

// src/refs.js
function itemRef(contentId, type) {
  return `v:${contentId}:${type == null ? "" : type}`;
}
function episodeRef(seriesContentId, episodeNumber, episodeContentId) {
  return `e:${seriesContentId}:${episodeNumber == null ? "" : episodeNumber}:${episodeContentId == null ? "" : episodeContentId}`;
}
function catRef(name) {
  return `cat:${name}`;
}
function shelfRef(columnId, name) {
  return `shelf:${columnId == null ? "" : columnId}:${name == null ? "" : name}`;
}
function liveRef(channelCode) {
  return `live:${channelCode}`;
}
var B64_ALPH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function b64ToStr(s) {
  const t5 = String(s).replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/]/g, "");
  let out = "", buf = 0, bits2 = 0;
  for (let k = 0; k < t5.length; k++) {
    buf = buf << 6 | B64_ALPH.indexOf(t5[k]);
    bits2 += 6;
    if (bits2 >= 8) {
      bits2 -= 8;
      out += String.fromCharCode(buf >> bits2 & 255);
    }
  }
  return out;
}
function unwrapPluginRef(ref) {
  const s = String(ref == null ? "" : ref);
  if (!s.startsWith("plg1:")) return s;
  const i2 = s.indexOf(":", s.indexOf(":") + 1);
  if (i2 < 0) return s;
  try {
    const obj = JSON.parse(b64ToStr(s.slice(i2 + 1)));
    if (obj && typeof obj.r === "string") return obj.r;
  } catch (_) {
  }
  return s;
}
function decodeRef(ref) {
  const s = unwrapPluginRef(ref);
  const i2 = s.indexOf(":");
  const kind = i2 < 0 ? s : s.slice(0, i2);
  const rest = i2 < 0 ? "" : s.slice(i2 + 1);
  if (kind === "v") {
    const j = rest.lastIndexOf(":");
    return { kind: "item", contentId: j < 0 ? rest : rest.slice(0, j), type: j < 0 ? "" : rest.slice(j + 1) };
  }
  if (kind === "e") {
    const [seriesContentId = "", episodeNumber = "", episodeContentId = ""] = rest.split(":");
    return { kind: "episode", seriesContentId, episodeNumber, episodeContentId };
  }
  if (kind === "shelf") {
    const j = rest.indexOf(":");
    return { kind: "shelf", columnId: j < 0 ? rest : rest.slice(0, j), name: j < 0 ? "" : rest.slice(j + 1) };
  }
  if (kind === "cat") return { kind: "category", name: rest };
  if (kind === "live") return { kind: "live", channelCode: rest };
  return { kind: "unknown", raw: s };
}

// src/titleClean.js
var B = "(?<![\\p{L}\\p{N}_])";
var E = "(?![\\p{L}\\p{N}_])";
var SEASON_SOURCE = `(?:${B}T\\s?([0-9]{1,2})${E}|${B}Temp\\.?\\s?([0-9]{1,2})${E}|${B}Temporada\\s?([0-9]{1,2})${E}|${B}S([0-9]{1,2})${E})`;
var LANGUAGE = new RegExp(
  `${B}(?:audio\\s+)?(?:espa[\xF1n]ol(?:\\s+latino)?|castellano|latino|latam|subtitulad[oa]|doblad[oa]|dual|sub(?:\\s+esp)?|hd|4k|\\d{3,4}p)${E}`,
  "giu"
);
var SEASON = new RegExp(SEASON_SOURCE, "giu");
var BRACKETS = /[([{][^)\]}]*[)\]}]/g;
function cleanSeriesTitle(title) {
  if (typeof title !== "string") return "";
  const t5 = title.replace(BRACKETS, " ").replace(SEASON, " ").replace(LANGUAGE, " ").replace(/[\s_.:;,|/\\-]+/g, " ").trim();
  return t5.length >= 2 ? t5 : "";
}
var ENDS_IN_DIGIT = /[0-9]\s*$/;
var tails = null;
function tailRegexes() {
  if (tails === null) {
    const tags = `(?:${B}audio\\s+(?:latino|espa[\xF1n]ol|castellano)|${B}espa[\xF1n]ol(?:\\s+latino)?|${B}castellano|${B}subtitulad[oa]|${B}doblad[oa]|${B}hd|${B}4k|${B}\\d{3,4}p)${E}`;
    tails = {
      tags: new RegExp(`(?:[\\s_.:;,|/\\\\-]*${tags})+[\\s_.:;,|/\\\\-]*$`, "iu"),
      season: new RegExp(`(?:[\\s_.:;,|/\\\\-]*)${SEASON_SOURCE}\\s*$`, "iu")
    };
  }
  return tails;
}
function displaySeriesTitle(title) {
  if (typeof title !== "string") return "";
  if (!ENDS_IN_DIGIT.test(title)) return title;
  const { tags, season } = tailRegexes();
  const m = season.exec(title);
  if (!m) return title;
  const rest = title.slice(0, m.index).replace(tags, "").replace(/[\s_.:;,|/\\-]+$/g, "").trim();
  return rest.length >= 2 ? rest : title;
}
function seasonFromName(name) {
  const m = new RegExp(SEASON_SOURCE, "iu").exec(typeof name === "string" ? name : "");
  if (!m) return 1;
  const digits = m.slice(1).find((g) => g !== void 0 && g.trim() !== "");
  return digits === void 0 ? 1 : Number(digits);
}
var seriesKey = (name) => String(name).toLowerCase().normalize("NFD").replace(/\p{Mn}+/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
var COLLAPSE_SEASON_LIMIT = 8;
function collapseSeasons(items, read) {
  const groups = /* @__PURE__ */ new Map();
  items.forEach((it, i2) => {
    const { title, series } = read(it);
    if (!series) return;
    const shown = displaySeriesTitle(title);
    if (shown === title) return;
    const key = seriesKey(shown);
    const season = seasonFromName(title);
    let g = groups.get(key);
    if (g === void 0) {
      g = { index: i2, season, seasons: /* @__PURE__ */ new Set() };
      groups.set(key, g);
    }
    g.seasons.add(season);
    if (season < g.season) {
      g.season = season;
      g.index = i2;
    }
  });
  if (groups.size === 0) return items;
  return items.filter((it, i2) => {
    const { title, series } = read(it);
    if (!series) return true;
    const shown = displaySeriesTitle(title);
    if (shown === title) return true;
    const g = groups.get(seriesKey(shown));
    if (g.seasons.size > COLLAPSE_SEASON_LIMIT) return true;
    return g.index === i2;
  });
}
function isGenericEpisodeName(name) {
  const t5 = String(name || "").trim();
  const cut2 = t5.lastIndexOf("_");
  if (cut2 < 0) return false;
  const rest = t5.slice(cut2 + 1).trim();
  return /^\d+$/.test(rest) || rest.replace(/[\s_-]*\d+$/, "").trim() === t5.slice(0, cut2).trim();
}

// src/seasonRuns.js
function parseSeasonCounts(body) {
  const o = typeof body === "string" ? safeParse(body) : body;
  if (o === null || typeof o !== "object" || Array.isArray(o)) return null;
  const seasons = Array.isArray(o.seasons) ? o.seasons : [];
  const out = [];
  for (const s of seasons) {
    if (s === null || typeof s !== "object") continue;
    const season = Number(s.season_number);
    const count3 = Number(s.episode_count);
    if (Number.isInteger(season) && season >= 1 && Number.isInteger(count3) && count3 > 0) out.push({ season, count: count3 });
  }
  out.sort((a, b) => a.season - b.season);
  return out;
}
function safeParse(text3) {
  try {
    return JSON.parse(text3);
  } catch (_) {
    return null;
  }
}
function pickSeasonRun(counts, total, portalSeason) {
  if (!Array.isArray(counts) || counts.length === 0 || !Number.isInteger(total) || total <= 0) return null;
  const runs = [];
  const starts = portalSeason === 1 ? [0] : counts.map((_, i2) => i2);
  for (const from of starts) {
    let sum = 0;
    for (let i2 = from; i2 < counts.length; i2++) {
      sum += counts[i2].count;
      if (sum === total) {
        runs.push(counts.slice(from, i2 + 1));
        break;
      }
      if (sum > total) break;
    }
  }
  return runs.length === 1 ? runs[0] : null;
}
function absoluteRange(portalSeasons, ownNumber, tmdbCounts) {
  if (!Array.isArray(portalSeasons) || portalSeasons.length < 2 || !Array.isArray(tmdbCounts) || tmdbCounts.length === 0) return null;
  const sorted = [...portalSeasons].sort((a, b) => a.number - b.number);
  if (!sorted.every((s, i2) => s.number === i2 + 1 && Number.isInteger(s.count) && s.count > 0)) return null;
  const own = sorted.find((s) => s.number === ownNumber);
  if (!own) return null;
  const portalTotal = sorted.reduce((n, s) => n + s.count, 0);
  const tmdbTotal = tmdbCounts.reduce((n, s) => n + s.count, 0);
  const offset = sorted.filter((s) => s.number < ownNumber).reduce((n, s) => n + s.count, 0);
  if (portalTotal > tmdbTotal + 1 || offset + own.count > tmdbTotal + 1) return null;
  const tmdbSeasons = [];
  let start = 0;
  for (const t5 of tmdbCounts) {
    if (start < offset + own.count && start + t5.count > offset) tmdbSeasons.push(t5.season);
    start += t5.count;
  }
  return tmdbSeasons.length ? { offset, tmdbSeasons } : null;
}

// src/episodeEnrich.js
var IMDB = /^tt\d{7,}$/;
var INT = /^[+-]?\d+$/;
var GENERIC_TITLE = /^(?:(?:capitulo|episodio|chapter|episode|cap|ep|e)\.?\s*#?\s*)?\d*$/;
var TRAILING_NUMBER = /[\s._-]*\d+$/;
var plainTitle = (s) => s.toLowerCase().normalize("NFD").replace(/\p{Mn}+/gu, "").replace(/\s+/g, " ").trim();
function isGenericTitle(s) {
  if (typeof s !== "string") return true;
  const t5 = plainTitle(s);
  if (GENERIC_TITLE.test(t5)) return true;
  const cut2 = t5.lastIndexOf("_");
  if (cut2 < 0) return false;
  const series = t5.slice(0, cut2).trim();
  const rest = t5.slice(cut2 + 1).trim();
  return GENERIC_TITLE.test(rest) || TRAILING_NUMBER.test(rest) && rest.replace(TRAILING_NUMBER, "").trim() === series;
}
var str = (v) => typeof v === "string" ? v : typeof v === "number" && Number.isFinite(v) ? String(v) : "";
function toIntOrNull(v) {
  const t5 = typeof v === "string" ? v : typeof v === "number" ? String(v) : null;
  if (t5 === null || !INT.test(t5.trim())) return null;
  const n = Number(t5.trim());
  return n >= -2147483648 && n <= 2147483647 ? n || 0 : null;
}
function parseSeasonList(list, ownId) {
  let own = null;
  const all = [];
  const entries = Array.isArray(list) ? list : [];
  for (const entry of entries) {
    if (!entry || typeof entry !== "object") continue;
    const id = typeof entry.contentId === "string" ? entry.contentId : typeof entry.contentId === "number" ? String(entry.contentId) : "";
    const number = toIntOrNull(entry.seasonNumber);
    if (id === ownId) own = number;
    if (id.trim() !== "" && number !== null) all.push({ id, number });
  }
  if (own === null && entries.length === 0) own = 1;
  all.sort((a, b) => a.number - b.number);
  return { own, all };
}
function rawDetail(detail, seriesId) {
  const d = detail && typeof detail === "object" ? detail : {};
  const programs = Array.isArray(d.simpleProgramList) ? d.simpleProgramList : Array.isArray(d.programList) ? d.programList : [];
  const items = programs.filter((x2) => x2 && typeof x2 === "object").map((it) => ({
    seriesNumber: typeof it.seriesNumber === "string" ? it.seriesNumber : typeof it.seriesNumber === "number" ? String(it.seriesNumber) : null,
    contentId: str(it.contentId || it.programContentId),
    name: str(it.name || it.title)
  }));
  const s = parseSeasonList(d.sameSeasonSeriesList, seriesId);
  const title = [d.name, d.viewPoint, d.alias].find((v) => typeof v === "string" && v.trim() !== "") ?? "";
  return { id: seriesId, items, imdb: str(d.keyWords), season: s.own, declared: toIntOrNull(d.volumnCount), seasons: s.all, title };
}
async function acrossTmdbSeasons(tmdb, tvId, portalSeason, expected, deadline) {
  if (typeof tmdb.seriesSeasons !== "function") return null;
  try {
    const all = await tmdb.seriesSeasons(tvId, deadline);
    const run = pickSeasonRun(all, expected, portalSeason);
    if (run === null) return null;
    const out = [];
    for (const s of run) {
      const eps = await tmdb.seasonEpisodes(tvId, s.season, void 0, deadline);
      if (!eps || eps.length !== s.count) return null;
      for (const e of eps) out.push({ ...e, episode: out.length + 1 });
    }
    return out.length === expected ? out : null;
  } catch (_) {
    return null;
  }
}
function portalCount(d) {
  const declared = toIntOrNull(d && d.volumnCount);
  if (declared !== null && declared > 0) return declared;
  const list = d && (Array.isArray(d.simpleProgramList) ? d.simpleProgramList : d.programList);
  return Array.isArray(list) ? list.length : 0;
}
async function absoluteTmdbEpisodes(tmdb, tvId, raw, detailOf2, deadline) {
  if (typeof tmdb.seriesSeasons !== "function" || typeof detailOf2 !== "function" || raw.seasons.length < 2) return null;
  try {
    const counts = await tmdb.seriesSeasons(tvId, deadline);
    if (!counts) return null;
    const ownCount = raw.declared !== null && raw.declared > 0 ? raw.declared : raw.items.length;
    const fetched = await Promise.all(raw.seasons.map(async (s) => ({ number: s.number, count: s.number === raw.season ? ownCount : portalCount(await detailOf2(s.id)) })));
    const range = absoluteRange(fetched, raw.season, counts);
    if (range === null) return null;
    let start = counts.filter((c) => c.season < range.tmdbSeasons[0]).reduce((n, c) => n + c.count, 0);
    const out = [];
    for (const season of range.tmdbSeasons) {
      const eps = await tmdb.seasonEpisodes(tvId, season, void 0, deadline);
      const count3 = counts.find((c) => c.season === season).count;
      if (!eps || eps.length !== count3) return null;
      eps.forEach((e, i2) => {
        const n = start + i2 + 1 - range.offset;
        if (n >= 1 && n <= ownCount) out.push({ ...e, episode: n });
      });
      start += count3;
    }
    return out.length ? out : null;
  } catch (_) {
    return null;
  }
}
async function enrich(raw, tmdb, deadline, detailOf2) {
  const none = { extra: /* @__PURE__ */ new Map(), series: null };
  if (!tmdb || !raw || raw.season === null || raw.season === void 0) return none;
  const viaImdb = IMDB.test(raw.imdb || "");
  let byTitle = null;
  if (!viaImdb && typeof tmdb.seriesByTitle === "function") {
    const clean2 = cleanSeriesTitle(raw.title);
    if (clean2 !== "") {
      try {
        byTitle = await tmdb.seriesByTitle(clean2, deadline);
      } catch (_) {
        byTitle = null;
      }
    }
  }
  if (!viaImdb && !byTitle) return none;
  try {
    const series = viaImdb ? await tmdb.seriesByImdb(raw.imdb, deadline) : byTitle;
    if (!series) return none;
    let fromTmdb = await tmdb.seasonEpisodes(series.tmdbId, raw.season, void 0, deadline);
    let acrossSeasons = false;
    const expected = raw.declared !== null && raw.declared > 0 ? raw.declared : raw.items.length;
    if (!fromTmdb || expected !== fromTmdb.length) {
      let merged = fromTmdb && fromTmdb.length < expected ? await acrossTmdbSeasons(tmdb, series.tmdbId, raw.season, expected, deadline) : null;
      if (merged === null) merged = await absoluteTmdbEpisodes(tmdb, series.tmdbId, raw, detailOf2, deadline);
      if (merged === null) return { extra: /* @__PURE__ */ new Map(), series };
      fromTmdb = merged;
      acrossSeasons = true;
    }
    const rows = /* @__PURE__ */ new Map();
    for (const c of fromTmdb) {
      const row2 = {
        still: c.still.trim() !== "" ? c.still : null,
        title: !isGenericTitle(c.name) ? c.name : null,
        overview: c.overview.trim() !== "" ? c.overview : null,
        airDate: c.airDate || null,
        runtimeMinutes: c.runtimeMinutes > 0 ? c.runtimeMinutes : null
      };
      if (Object.values(row2).some((v) => v !== null)) rows.set(c.episode, row2);
    }
    const missing = new Set([...rows].filter(([, r]) => r.overview === null).map(([n]) => n));
    if (missing.size === 0 || acrossSeasons) return { extra: rows, series };
    let inEnglish = [];
    try {
      inEnglish = await tmdb.seasonEpisodes(series.tmdbId, raw.season, "en-US", deadline) ?? [];
    } catch (_) {
      inEnglish = [];
    }
    for (const c of inEnglish) {
      if (missing.has(c.episode) && c.overview.trim() !== "") rows.set(c.episode, { ...rows.get(c.episode), overview: c.overview });
    }
    return { extra: rows, series };
  } catch (_) {
    return none;
  }
}

// src/tmdb.js
var TMDB_LANGUAGE = "es-MX";
var MIN_LEFT_MS2 = 500;
var IMG = "https://image.tmdb.org/t/p";
var IMDB_ID = /^tt\d{7,}$/;
var AIR_DATE = /^\d{4}-\d{2}-\d{2}$/;
var INT2 = /^[+-]?\d+$/;
var MIN_RUNTIME = 1;
var MAX_RUNTIME = 1e3;
var isObj2 = (o) => o !== null && typeof o === "object" && !Array.isArray(o);
var text = (v) => typeof v === "string" ? v : "";
var blank = (s) => s.trim() === "";
function optInt(v) {
  if (typeof v === "number" && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === "string" && INT2.test(v.trim())) return Number(v.trim());
  return 0;
}
var imageUrl = (path2, size) => typeof path2 !== "string" || blank(path2) || path2 === "null" ? "" : `${IMG}/${size}${path2}`;
var plainWords = (t5) => String(t5).toLowerCase().normalize("NFD").replace(/\p{Mn}+/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
function parseSeriesByImdb(body) {
  const o = isObj2(body) ? body : null;
  const tv2 = o && Array.isArray(o.tv_results) && isObj2(o.tv_results[0]) ? o.tv_results[0] : null;
  if (tv2 === null) return null;
  const tmdbId = optInt(tv2.id);
  if (tmdbId <= 0) return null;
  return { tmdbId, title: text(tv2.name), poster: imageUrl(tv2.poster_path, "w500"), backdrop: imageUrl(tv2.backdrop_path, "w1280") };
}
function pickRaw(body, title, nameKey, origKey, exactOnly = false) {
  const o = isObj2(body) ? body : null;
  const want = plainWords(title);
  if (!o || !Array.isArray(o.results) || want === "") return null;
  const hits = o.results.filter((r2) => isObj2(r2) && optInt(r2.id) > 0).slice(0, 10);
  const forms = (r2) => [plainWords(text(r2[nameKey])), plainWords(text(r2[origKey]))];
  const exact = hits.filter((r2) => forms(r2).includes(want));
  let r = null;
  if (exact.length === 1) r = exact[0];
  else if (exact.length === 0 && !exactOnly) {
    const words = want.split(" ");
    const holding = hits.filter((h) => forms(h).some((f) => {
      const fw = f.split(" ");
      return words.every((w) => fw.includes(w));
    }));
    if (holding.length === 1) r = holding[0];
    else if (holding.length > 1) {
      const ranked = holding.slice().sort((a, b) => (Number(b.popularity) || 0) - (Number(a.popularity) || 0));
      if ((Number(ranked[0].popularity) || 0) >= 2 * (Number(ranked[1].popularity) || 0) && (Number(ranked[0].popularity) || 0) > 0) r = ranked[0];
    }
  }
  return r;
}
var EN_WORDS = /\b(the|of|and|to|for|with|from|my|your|his|her|their|is|are|was|when|how|what|who|into|you|we|they|after|before|under|over)\b/i;
function esTitle(portal, tmdbEs) {
  const p = text(portal).trim(), t5 = text(tmdbEs).trim();
  if (!t5 || !/\p{Script=Latin}/u.test(t5) || plainWords(p) === plainWords(t5)) return p || t5;
  return !/\p{Script=Latin}/u.test(p) || EN_WORDS.test(p) ? t5 : p;
}
function pickSeriesByTitle(body, title) {
  const r = pickRaw(body, title, "name", "original_name");
  return r === null ? null : { tmdbId: optInt(r.id), title: text(r.name), poster: imageUrl(r.poster_path, "w500"), backdrop: imageUrl(r.backdrop_path, "w1280") };
}
var POSTER_SIZE = "w342";
var BACKDROP_SIZE = "w780";
var BACKDROP_LARGE = "w1280";
var artOf = (r) => ({ tmdbId: optInt(r.id), poster: imageUrl(r.poster_path, POSTER_SIZE), backdrop: imageUrl(r.backdrop_path, BACKDROP_SIZE), backdropLarge: imageUrl(r.backdrop_path, BACKDROP_LARGE) });
function parseSeasonEpisodes(body) {
  const o = isObj2(body) ? body : null;
  if (!o) return null;
  const list = Array.isArray(o.episodes) ? o.episodes : [];
  return list.filter(isObj2).map((e) => {
    const episode = optInt(e.episode_number);
    const name = text(e.name);
    const airDate = text(e.air_date).trim();
    const runtime = optInt(e.runtime);
    return {
      episode,
      name: blank(name) ? `Episodio ${episode}` : name,
      overview: text(e.overview),
      still: imageUrl(e.still_path, "w300"),
      airDate: AIR_DATE.test(airDate) ? airDate : "",
      runtimeMinutes: runtime >= MIN_RUNTIME && runtime <= MAX_RUNTIME ? runtime : 0
    };
  });
}
function makeTmdb({ now = () => Date.now() } = {}) {
  async function read(path2, params, deadline) {
    try {
      if (typeof deadline === "number" && deadline - now() < MIN_LEFT_MS2) return null;
      if (typeof kino.tmdb !== "function") return null;
      const body = await kino.tmdb(path2, { ...params });
      return isObj2(body) ? body : null;
    } catch (_) {
      return null;
    }
  }
  async function seriesByImdb(imdbId, deadline) {
    if (typeof imdbId !== "string" || !IMDB_ID.test(imdbId)) return null;
    const body = await read(`/find/${imdbId}`, { external_source: "imdb_id", language: TMDB_LANGUAGE }, deadline);
    return body === null ? null : parseSeriesByImdb(body);
  }
  async function seriesByTitle(title, deadline) {
    if (typeof title !== "string" || title.trim() === "") return null;
    const body = await read("/search/tv", { query: title.trim(), language: TMDB_LANGUAGE }, deadline);
    return body === null ? null : pickSeriesByTitle(body, title);
  }
  async function seriesSeasons(tvId, deadline) {
    if (!Number.isInteger(tvId) || tvId <= 0) return null;
    const body = await read(`/tv/${tvId}`, { language: TMDB_LANGUAGE }, deadline);
    return body === null ? null : parseSeasonCounts(body);
  }
  async function seasonEpisodes(tvId, season, language = TMDB_LANGUAGE, deadline) {
    if (!Number.isInteger(tvId) || tvId <= 0 || !Number.isInteger(season)) return null;
    const body = await read(`/tv/${tvId}/season/${season}`, { language }, deadline);
    return body === null ? null : parseSeasonEpisodes(body);
  }
  async function artRaw({ title, year, kind, imdb } = {}, deadline) {
    const tv2 = kind === "series";
    const pub = (r2) => {
      const a = artOf(r2);
      return a.poster || a.backdrop ? { tmdbId: a.tmdbId, poster: a.poster, backdrop: a.backdrop, backdropLarge: a.backdropLarge, title: text(tv2 ? r2.name : r2.title).trim() } : null;
    };
    if (typeof imdb === "string" && IMDB_ID.test(imdb)) {
      const body2 = await read(`/find/${imdb}`, { external_source: "imdb_id", language: TMDB_LANGUAGE }, deadline);
      if (body2 === null) return void 0;
      const list = tv2 ? body2.tv_results : body2.movie_results;
      const r2 = Array.isArray(list) ? list[0] : null;
      const a = isObj2(r2) && optInt(r2.id) > 0 ? pub(r2) : null;
      if (a) return a;
    }
    if (typeof title !== "string" || title.trim() === "") return null;
    const hasYear = /^\d{4}$/.test(String(year || ""));
    const y = hasYear ? { [tv2 ? "first_air_date_year" : "year"]: String(year) } : {};
    const body = await read(tv2 ? "/search/tv" : "/search/movie", { query: title.trim(), language: TMDB_LANGUAGE, ...y }, deadline);
    if (body === null) return void 0;
    const r = tv2 ? pickRaw(body, title, "name", "original_name", !hasYear) : pickRaw(body, title, "title", "original_title", !hasYear);
    return r === null ? null : pub(r);
  }
  async function logo({ tmdbId, kind } = {}, deadline) {
    if (!Number.isInteger(tmdbId) || tmdbId <= 0) return null;
    const body = await read(`/${kind === "series" ? "tv" : "movie"}/${tmdbId}/images`, { include_image_language: "es,en,null" }, deadline);
    if (body === null) return void 0;
    const list = (Array.isArray(body.logos) ? body.logos : []).filter((l) => isObj2(l) && typeof l.file_path === "string" && !blank(l.file_path));
    for (const lang2 of ["es", "en", null]) {
      const of = list.filter((l) => lang2 === null ? !l.iso_639_1 : l.iso_639_1 === lang2);
      const pick = of.find((l) => /\.png$/i.test(l.file_path)) || of[0];
      if (pick) return pick.file_path;
    }
    return null;
  }
  const art = async (q, deadline) => await artRaw(q, deadline) ?? null;
  return { art, artRaw, logo, seriesByImdb, seriesByTitle, seriesSeasons, seasonEpisodes };
}

// src/vod.js
var getSlbBean = () => ({
  hasPay: "0",
  userIdentity: "1",
  type: "merge",
  appVer: needConsts().apkVer,
  lang: "es",
  encMediaSupported: 1,
  appParams: "",
  pipFlag: "0",
  deviceTag: ""
});
function safeDecode(s) {
  try {
    return decodeURIComponent(String(s).replace(/\+/g, " "));
  } catch (_) {
    return String(s);
  }
}
function parseQuery(str4) {
  let s = String(str4 == null ? "" : str4);
  const q = s.indexOf("?");
  if (q >= 0) s = s.slice(q + 1);
  const out = {};
  for (const part of s.split("&")) {
    if (!part) continue;
    const i2 = part.indexOf("=");
    const k = i2 < 0 ? part : part.slice(0, i2);
    const v = i2 < 0 ? "" : part.slice(i2 + 1);
    out[safeDecode(k)] = safeDecode(v);
  }
  return out;
}
function urlencode(obj) {
  return Object.keys(obj).map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(String(obj[k])).replace(/%20/g, "+")).join("&");
}
var SUB_FORMATS = ["vtt", "srt", "ass", "ssa"];
function subtitlesOf(list) {
  const out = [];
  for (const s of Array.isArray(list) ? list : []) {
    const url = s && typeof s.url === "string" ? s.url.trim() : "";
    if (!url || out.length >= 30 || out.some((x2) => x2.url === url)) continue;
    const sub = { url };
    if (s.language) sub.lang = String(s.language).trim().slice(0, 20);
    const ft = String(s.fileType || "").trim().toLowerCase().replace(/^web/, "");
    const ext = (/\.([a-z0-9]{2,4})(?:[?#]|$)/i.exec(url) || [])[1];
    const format = SUB_FORMATS.includes(ft) ? ft : SUB_FORMATS.includes(String(ext).toLowerCase()) ? String(ext).toLowerCase() : "";
    if (format) sub.format = format;
    out.push(sub);
  }
  return out;
}
function parsePlaySources(data) {
  const d = data || {};
  const ep = Array.isArray(d.episodeList) && d.episodeList[0] || {};
  const variants = [];
  for (const q of ep.totalMovieList || []) {
    for (const m of q.movieList || []) {
      const license = m.licenseList && m.licenseList[0] && m.licenseList[0].license || "";
      variants.push({
        mediaCode: m.contentId,
        quality: m.quality || q.quality,
        encodeFormat: m.encodeFormat || "",
        videoFormat: m.videoFormat || "",
        license,
        token: parseQuery(license).token || "",
        // the file's audio tracks, in their order ("spa,eng", "por,spa,eng"): the portal's movieList[].audioInfo
        audio: String(m.audioInfo || "").toLowerCase().split(/[,;|\s]+/).filter((x2) => /^[a-z]{2,3}$/.test(x2))
      });
    }
  }
  const subtitles = subtitlesOf((ep.subtitleList || []).flatMap((sl) => (sl && Array.isArray(sl.file) ? sl.file : []).map((f) => ({ language: sl.language, url: f && f.url, fileType: f && f.fileType }))));
  return {
    name: d.name,
    vodFreeFlag: d.vodFreeFlag,
    seriesFlag: d.seriesFlag,
    variants,
    subtitles
  };
}
var bare = (addr) => String(addr || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
function vodCdns(slbData) {
  const d = slbData || {};
  const list = Array.isArray(d.cdn_list) ? d.cdn_list : [];
  const out = [];
  for (const cdn of list) {
    if (!cdn || cdn.tag !== "vod" || !Array.isArray(cdn.url_list)) continue;
    const entry = cdn.url_list.find((u) => u && u.tag === "free") || cdn.url_list[0];
    const auth = parseQuery(entry && entry.url);
    if (auth.sign_type === "cs" || !auth.token) continue;
    for (const h of [bare(auth.main_addr || cdn.main_addr), bare(auth.spared_addr || cdn.spared_addr)]) {
      if (h && !out.some((x2) => x2.host === h)) out.push({ host: h, auth, google: auth.sign_type === "goog" });
    }
  }
  return out.filter((x2) => x2.google).concat(out.filter((x2) => !x2.google));
}
function buildCdnUrl(mediaCode, auth, mainAddr, kind = "vod", ext = "ts") {
  const { apk: APK, apkVer: APK_VER } = needConsts();
  const a = auth || {};
  const qs = {
    dev_id: a.dev_id || "",
    user_id: a.user_id || "",
    trans_id: a.session_id || "",
    expired: a.expired || "",
    app_id: APK,
    app_ver: APK_VER,
    host: mainAddr,
    media_code: mediaCode,
    auth_id: a.auth_id || (a.user_id || "") + "_" + APK + "__0",
    client_ip: a.client_ip || "",
    token: a.token || ""
  };
  return "http://" + mainAddr + "/" + kind + "/" + mediaCode + "_media." + ext + "?" + urlencode(qs);
}
async function getSlbInfo(sess, { fetchImpl } = {}) {
  try {
    return await call(sess, "v15/getSlbInfo", getSlbBean(), { fetchImpl });
  } catch (e) {
    if (e instanceof PortalError && (String(e.returnCode) === "1" || String(e.message).includes("\u53C2\u6570"))) {
      return await call(
        sess,
        "v15/getSlbInfo",
        { ...getSlbBean(), mediaCodeList: [], liveCodeList: [] },
        { fetchImpl }
      );
    }
    throw e;
  }
}
var QUALITY = { "1080p": 0, "720p": 1, "480p": 2 };
var SPANISH = /* @__PURE__ */ new Set(["spa", "es", "esp", "lat", "cas"]);
var AUDIO_NAME = {
  spa: "Espa\xF1ol",
  es: "Espa\xF1ol",
  esp: "Espa\xF1ol",
  lat: "Latino",
  cas: "Castellano",
  eng: "Ingl\xE9s",
  en: "Ingl\xE9s",
  por: "Portugu\xE9s",
  pt: "Portugu\xE9s",
  jpn: "Japon\xE9s",
  ja: "Japon\xE9s",
  kor: "Coreano",
  ko: "Coreano",
  fre: "Franc\xE9s",
  fra: "Franc\xE9s",
  fr: "Franc\xE9s",
  ger: "Alem\xE1n",
  deu: "Alem\xE1n",
  de: "Alem\xE1n",
  ita: "Italiano",
  it: "Italiano"
};
var audioLabel = (v) => (v.audio || []).map((a) => AUDIO_NAME[a] || a.toUpperCase()).join(", ");
function spanishTier(v) {
  const a = v.audio || [];
  if (!a.length) return 0;
  const i2 = a.findIndex((x2) => SPANISH.has(x2));
  if (i2 < 0) return 2;
  return i2 === 0 || String(v.videoFormat || "mp4").toLowerCase() === "mp4" ? 0 : 1;
}
function rankVariants(variants) {
  const score = (v) => spanishTier(v) * 100 + (QUALITY[String(v.quality || "").toLowerCase()] ?? 3) * 10 + (String(v.encodeFormat).toLowerCase() === "h265" ? 2 : 0) + (v.videoFormat && String(v.videoFormat).toLowerCase() !== "mp4" ? 1 : 0);
  return variants.map((v, i2) => ({ v, i: i2, s: score(v) })).sort((a, b) => a.s - b.s || (b.v.audio || []).length - (a.v.audio || []).length || a.i - b.i).map((x2) => x2.v);
}
var MAX_ALTERNATIVES = 8;
var AUTH_MARGIN_S = 300;
async function resolve(ref, { fetchImpl } = {}) {
  if (inRelay()) return relayResolveRef(ref);
  const d = decodeRef(ref);
  return withAuth(
    async (sess) => {
      const bean = {
        authType: "",
        columnId: 0,
        contentId: d.kind === "episode" ? d.seriesContentId : d.contentId,
        seriesContentId: "",
        startTime: 0,
        type: "1"
      };
      if (d.kind === "episode") {
        bean.contentId = d.episodeContentId;
        bean.seriesContentId = d.seriesContentId;
        if (!d.episodeContentId) throw new Error("ref de episodio sin contentId; vuelve a abrir la serie");
      }
      const data = (await call(sess, "v10/startPlayVOD", bean, { fetchImpl })).data || {};
      const ps = parsePlaySources(data);
      const files = [];
      for (const v of rankVariants(ps.variants)) {
        if (v.mediaCode && !files.some((x2) => x2.quality === v.quality && v.audio.every((a) => x2.audio.includes(a)))) files.push(v);
      }
      if (files.length === 0) throw new Error("VOD sin fuentes (premium/no elegible)");
      const slb = (await getSlbInfo(sess, { fetchImpl })).data || {};
      const cdns = vodCdns(slb);
      if (cdns.length === 0) throw new Error("getSlbInfo sin CDN de VOD utilizable");
      const servers = [cdns[0], cdns.find((c) => c.google !== cdns[0].google) || cdns[1]].filter(Boolean);
      const mixed = new Set(files.map(audioLabel)).size > 1;
      const [first, ...rest] = files.flatMap((v) => servers.map((c, i2) => {
        const ext = String(v.videoFormat).toLowerCase() === "ts" ? "ts" : "mp4";
        return {
          url: buildCdnUrl(v.mediaCode, c.auth, c.host, "vod", ext),
          mime: ext === "ts" ? "video/mp2t" : "video/mp4",
          // Kino drops a label over 48 characters, or a missing one, and shows "Opción N".
          label: [v.quality, i2 && "Respaldo", mixed && audioLabel(v)].filter(Boolean).join(" \xB7 ").slice(0, 48)
        };
      }));
      const out = { ...first, subtitles: ps.subtitles };
      if (rest.length) out.alternatives = rest.slice(0, MAX_ALTERNATIVES);
      const exp = Number(cdns[0].auth.expired);
      if (Number.isFinite(exp) && exp > 0) {
        const left = Math.round(exp - Date.now() / 1e3) - AUTH_MARGIN_S;
        out.expiresInSeconds = Math.min(86400, Math.max(30, left));
      }
      return out;
    },
    { fetchImpl }
  );
}
function mapEpisodes(data, seriesId) {
  const d = data || {};
  const a = d.assetData || {};
  const arr2 = a.simpleProgramList || d.episodeList || d.seriesList || d.episodes || [];
  const sibs = (Array.isArray(a.sameSeasonSeriesList) ? a.sameSeasonSeriesList : []).map((s) => ({ id: String(s && s.contentId || ""), number: Number(s && s.seasonNumber) })).filter((s) => /^[A-Za-z0-9._~-]{1,128}$/.test(s.id) && Number.isInteger(s.number) && s.number >= 1).sort((x2, y) => x2.number - y.number);
  const own = sibs.find((s) => s.id === String(seriesId));
  const season = own ? own.number : 1;
  const episodes3 = [];
  (Array.isArray(arr2) ? arr2 : []).forEach((e, i2) => {
    if (!e || typeof e !== "object") return;
    const raw = e.seriesNumber ?? e.episodeNumber ?? e.episode ?? e.number ?? i2 + 1;
    const n = Number(raw) || i2 + 1;
    const name = String(e.name || e.title || "");
    const ep = {
      season,
      number: n,
      ref: episodeRef(seriesId, n, e.contentId),
      title: name && !isGenericEpisodeName(name) ? name : "Cap\xEDtulo " + n
    };
    const still = posterFrom(e.posterList);
    if (still) ep.still = still;
    if (e.description) ep.overview = String(e.description);
    episodes3.push(ep);
  });
  const out = { episodes: episodes3 };
  const { runtimeMinutes, ...series } = detailInfo(a);
  if (series.title) series.title = displaySeriesTitle(series.title);
  if (Object.keys(series).length) out.series = series;
  if (sibs.length) {
    out.seasons = sibs.map((s) => ({
      id: s.id,
      ref: itemRef(s.id, "0"),
      title: "Temporada " + s.number,
      number: s.number,
      current: s.id === String(seriesId)
    }));
  }
  return out;
}
var ENRICH_DEADLINE_MS = 15e3;
async function enrichEpisodes(answer, asset, seriesId, deadline, detailOf2) {
  try {
    const raw = rawDetail(asset, String(seriesId));
    const { extra, series } = await enrich(raw, makeTmdb(), deadline, detailOf2);
    for (const ep of answer.episodes) {
      const t5 = extra.get(ep.number);
      if (!t5) continue;
      if (t5.title && isGenericTitle(ep.title)) ep.title = t5.title;
      if (t5.still && !ep.still) ep.still = t5.still;
      if (t5.overview && !ep.overview) ep.overview = t5.overview;
      if (t5.airDate) ep.airDate = t5.airDate;
      if (t5.runtimeMinutes) ep.runtimeMinutes = t5.runtimeMinutes;
    }
    if (series && series.tmdbId > 0) {
      answer.series = answer.series || {};
      answer.series.ids = { ...answer.series.ids || {}, tmdb: series.tmdbId };
      if (series.poster) answer.series.poster = series.poster;
      if (series.backdrop) answer.series.backdrop = series.backdrop;
    }
    const art = backdropFrom(asset && asset.posterList);
    if (art) {
      for (const ep of answer.episodes) if (!ep.still) ep.still = art;
    }
  } catch (_) {
  }
}
async function episodes(ref, { fetchImpl } = {}) {
  if (inRelay()) return relayEpisodes(ref);
  const deadline = Date.now() + ENRICH_DEADLINE_MS;
  const d = decodeRef(ref);
  const seriesId = d.kind === "episode" ? d.seriesContentId : d.contentId;
  return withAuth(
    async (sess) => {
      const first = d.type === "0" ? "0" : "1";
      const second = first === "0" ? "1" : "0";
      for (const type of [first, second]) {
        const ans = await call(
          sess,
          "v4/getItemData",
          { contentId: seriesId, language: "en", sortType: "", type },
          { fetchImpl }
        );
        const out = mapEpisodes(ans.data, seriesId);
        if (out.episodes.length) {
          const detailOf2 = async (id) => {
            const r = await call(sess, "v4/getItemData", { contentId: id, language: "en", sortType: "", type }, { fetchImpl });
            return r.data && r.data.assetData;
          };
          await enrichEpisodes(out, ans.data && ans.data.assetData, seriesId, deadline, detailOf2);
          return out;
        }
      }
      return { episodes: [] };
    },
    { fetchImpl }
  );
}

// src/relay/catalog.js
var SECTION_NAME = {
  magispro_Recommend: "populares",
  magispro_moviestv: "pelicula",
  magispro_seriestv: "series",
  magispro_kids: "ninos",
  magispro_animetv: "anime"
};
var COLUMN_PAGE_SIZE = 30;
var RESOLVE_BUDGET_MS = 17e3;
var PREPARE_BUDGET_MS = 12e3;
var FRESH_AGAIN_MS = 5 * 6e4;
var FRESH_MEMORY_MAX = 64;
var _lastResolve = /* @__PURE__ */ new Map();
function freshAgain(key, now = Date.now()) {
  const last = _lastResolve.get(key);
  _lastResolve.delete(key);
  _lastResolve.set(key, now);
  if (_lastResolve.size > FRESH_MEMORY_MAX) _lastResolve.delete(_lastResolve.keys().next().value);
  return last !== void 0 && now - last >= 0 && now - last < FRESH_AGAIN_MS;
}
var tidy = (items) => collapseSeasons(items, (it) => ({ title: it.title, series: it.kind === "series" })).map((it) => it.kind === "series" ? { ...it, title: displaySeriesTitle(it.title) } : it);
var cards = (arr2) => (Array.isArray(arr2) ? arr2 : []).map(mapResource).filter((i2) => i2.id);
var SEARCH_CACHE_TTL_MS = 18e4;
var SEARCH_CACHE_MAX = 32;
var _searchCache = /* @__PURE__ */ new Map();
async function relaySearch(query) {
  if (!await currentBearer()) return [];
  const q = String(query == null ? "" : query).trim();
  if (!q) return [];
  const key = q.toLowerCase();
  const now = Date.now();
  const hit = _searchCache.get(key);
  if (hit && now - hit.at < SEARCH_CACHE_TTL_MS) return hit.items;
  let data;
  try {
    data = await egressSearch(q);
    if (data == null) data = await authed("GET", `/search?q=${encodeURIComponent(q)}`);
  } catch (e) {
    return isRateLimited(e) && hit ? hit.items : [];
  }
  const list = [];
  for (const k of ["resourceResult", "programResult", "seriesResult"]) {
    const b = data && data[k];
    const arr2 = b && (b.list || b.assetList || b.resourceList);
    if (Array.isArray(arr2)) list.push(...arr2);
  }
  const items = tidy(cards(list));
  _searchCache.delete(key);
  _searchCache.set(key, { at: now, items });
  while (_searchCache.size > SEARCH_CACHE_MAX) _searchCache.delete(_searchCache.keys().next().value);
  return items;
}
async function relayHome() {
  if (!await currentBearer()) return [];
  const secs = await Promise.all(VOD_SECTIONS.map(async (c) => {
    try {
      const d = await authed("GET", `/section/${encodeURIComponent(SECTION_NAME[c] || c)}?page=1&size=30`);
      const rows = d && d.rows ? d.rows : d;
      const l = rows && (rows.recommendList || rows.columnList);
      return Array.isArray(l) ? l : [];
    } catch (e) {
      if (e && (e.status === 401 || e.status === 451 || e.detail === "not_member" || e.updateKino)) throw e;
      return [];
    }
  }));
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const fila of secs.flat()) {
    const name = String(fila && fila.name || "").trim();
    const list = fila && (fila.assetList || fila.contentList || fila.list);
    if (!name || seen.has(name) || !Array.isArray(list)) continue;
    const items = cards(list).map((it) => it.kind === "series" ? { ...it, title: displaySeriesTitle(it.title) } : it).slice(0, 15);
    if (!items.length) continue;
    seen.add(name);
    const id = name.replace(/[^A-Za-z0-9._~-]/g, "_").slice(0, 128) || "row" + out.length;
    out.push({ id, title: name, titleEn: name, ref: shelfRef(fila.columnId, name), items });
    if (out.length >= 12) break;
  }
  return out;
}
async function relayBrowse(ref, cursor) {
  if (!await currentBearer()) return { items: [] };
  const d = decodeRef(ref);
  if (d.kind !== "shelf" || !d.columnId) return { items: [] };
  const page2 = Math.max(1, parseInt(cursor || "1", 10) || 1);
  let data = await egressColumn(d.columnId, page2, COLUMN_PAGE_SIZE);
  if (data == null) data = await authed("GET", `/column/${d.columnId}?page=${page2}&size=${COLUMN_PAGE_SIZE}`);
  const items = tidy(cards(data && (data.items || data.assetList) || []));
  const total = Number(data && data.total) || 0;
  return page2 * COLUMN_PAGE_SIZE < total ? { items, next: String(page2 + 1) } : { items };
}
async function itemData(id, type, deadline) {
  const d = await egressItem(id, type, deadline);
  return d != null ? d : authed("GET", `/item/${encodeURIComponent(id)}`);
}
async function relayDetails(ref) {
  try {
    const d = decodeRef(ref);
    if (d.kind !== "item" || d.type !== "1" || !d.contentId) return null;
    if (!await currentBearer()) return null;
    const info = detailInfo((await itemData(d.contentId, d.type)).detail);
    return Object.keys(info).length ? info : null;
  } catch (_) {
    return null;
  }
}
async function relayEpisodes(ref) {
  const d = decodeRef(ref);
  const seriesId = d.kind === "episode" ? d.seriesContentId : d.contentId;
  if (!seriesId) throw kino.error("not_found", "Oleada TV: no series behind this ref");
  if (!await currentBearer()) throw notActivated();
  const first = d.type === "0" ? "0" : "1";
  for (const type of [first, first === "0" ? "1" : "0"]) {
    const data = await itemData(seriesId, type);
    const detail = data && data.detail;
    const out = mapEpisodes({ assetData: detail }, seriesId);
    if (out.episodes.length) {
      await enrichEpisodes(out, detail, seriesId, Date.now() + 15e3, async (id) => {
        const r = await itemData(id, type);
        return r && r.detail;
      });
      return out;
    }
  }
  return { episodes: [] };
}
async function relayResolveRef(ref) {
  const d = decodeRef(ref);
  if (d.kind !== "item" && d.kind !== "episode") throw kino.error("not_found", "Oleada TV: ref not playable");
  const id = d.kind === "episode" ? d.episodeContentId : d.contentId;
  if (!id) throw kino.error("not_found", "Oleada TV: ref not playable");
  if (!await currentBearer()) throw notActivated();
  const series = d.kind === "episode" ? d.seriesContentId : "";
  const q = series ? `?series=${encodeURIComponent(series)}` : "";
  const stream = await relayResolve(encodeURIComponent(id) + q, callStartedAt() + RESOLVE_BUDGET_MS, freshAgain(id + "|" + series));
  const out = { url: stream.url, mime: "video/mp2t" };
  const e = Number(stream.expiresAt) || 0;
  const left = e - Math.floor(Date.now() / 1e3);
  if (e && left > 30) out.expiresInSeconds = Math.min(left, 86400);
  const subs = subtitlesOf(stream.subtitles);
  if (subs.length) out.subtitles = subs;
  return out;
}
async function relayPrepare(ref) {
  try {
    const r = decodeRef(ref);
    if (r.kind !== "item" && r.kind !== "episode") return "skip";
    if (!await currentBearer()) return "skip";
    const out = await prepareRelay(callStartedAt() + PREPARE_BUDGET_MS);
    return out == null ? "skip" : out.ready === true ? "ready" : "failed";
  } catch (_) {
    return "failed";
  }
}

// src/filters.js
var PAGE_SIZE = 48;
var SECTIONS = [[3723, "Pel\xEDculas"], [3724, "Series"], [3725, "Infantil"], [71841, "Anime"]];
var DEFAULT_SECTION = SECTIONS[0][0];
var strs = (a) => Array.isArray(a) ? a.map((x2) => String(x2 == null ? "" : x2).trim()).filter(Boolean) : [];
function parseSections(data) {
  const list = Array.isArray(data?.childColumnList) ? data.childColumnList : [];
  const have = new Set(list.map((c) => Number(c && (c.columnId ?? c.id))));
  return SECTIONS.filter(([id]) => have.has(id)).map(([id, name]) => ({ id, name }));
}
function parseFacets(data) {
  const d = data || {};
  const audios = (Array.isArray(d.audio) ? d.audio : []).filter((a) => a && a.key).map((a) => ({ key: String(a.key), value: String(a.value || a.key) }));
  return { genres: strs(d.tags), countries: strs(d.originalCountry), years: strs(d.year), audios };
}
function slimItems(list) {
  return mapResources(Array.isArray(list) ? list : []).filter((i2) => i2.id).map((i2) => ({ id: i2.id, ref: i2.ref, title: i2.title, kind: i2.kind, poster: i2.poster, year: i2.year }));
}
async function filterSections({ fetchImpl } = {}) {
  if (inRelay()) return SECTIONS.map(([id, name]) => ({ id, name }));
  const ans = await withAuth(
    (sess) => call(sess, "v3/getColumnContents", { columnId: 0, isAv1: "0", pageNum: 1, pageSize: 1e3, specialFlag: "0" }, { fetchImpl }),
    { fetchImpl }
  );
  return parseSections(ans?.data);
}
async function filterFacets({ language = "es", fetchImpl } = {}) {
  const ans = await withAuth((sess) => call(sess, "v3/filterGenre", { language }, { fetchImpl }), { fetchImpl });
  return parseFacets(ans?.data);
}
async function filterResults({ columnId = DEFAULT_SECTION, tags = "", year = "", audio = "", originalCountry = "", page: page2 = 1, language = "es" } = {}, { fetchImpl } = {}) {
  if (inRelay()) return { items: (await relayBrowse(shelfRef(columnId), String(page2))).items, total: 0 };
  const ans = await withAuth(
    (sess) => call(
      sess,
      "v3/filterByContent",
      { columnId, language, pageNum: page2, pageSize: PAGE_SIZE, tags, year, audio, originalCountry, score: "" },
      { fetchImpl }
    ),
    { fetchImpl }
  );
  const d = ans?.data || {};
  return { items: slimItems(d.assetList), total: Number(d.totalSize) || 0 };
}

// src/badges.js
var badges_default = { "1. fc union berlin": "https://r2.thesportsdb.com/images/media/team/badge/q0o5001599679795.png", "ac milan": "https://r2.thesportsdb.com/images/media/team/badge/wvspur1448806617.png", "afc bournemouth": "https://r2.thesportsdb.com/images/media/team/badge/gh5hc31761433174.png", "aj auxerre": "https://r2.thesportsdb.com/images/media/team/badge/lzdtbf1658753355.png", "as monaco": "https://r2.thesportsdb.com/images/media/team/badge/fl2ti01649168915.png", "as roma": "https://r2.thesportsdb.com/images/media/team/badge/jwro2s1760820674.png", "alajuelense": "https://r2.thesportsdb.com/images/media/team/badge/zi9ft21707630526.png", "alianza lima": "https://r2.thesportsdb.com/images/media/team/badge/y5wov41580040189.png", "angers": "https://r2.thesportsdb.com/images/media/team/badge/ix6q4w1678808069.png", "arsenal": "https://r2.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png", "fc cologne": "https://r2.thesportsdb.com/images/media/team/badge/2j1sc91566049407.png", "fc motagua": "https://r2.thesportsdb.com/images/media/team/badge/zi6mw31581857175.png", "fiorentina": "https://r2.thesportsdb.com/images/media/team/badge/hc8nhu1656098030.png", "france u17": "https://r2.thesportsdb.com/images/media/team/badge/fa4m5u1788198919.png", "frosinone": "https://r2.thesportsdb.com/images/media/team/badge/a7xa151603170120.png", "fulham": "https://r2.thesportsdb.com/images/media/team/badge/xwwvyt1448811086.png", "guadalajara": "https://r2.thesportsdb.com/images/media/team/badge/qt2hk81757606691.png", "hamburg sv": "https://r2.thesportsdb.com/images/media/team/badge/tvtppt1473453296.png", "independiente santa fe": "https://r2.thesportsdb.com/images/media/team/badge/16vs771629122765.png", "internazionale": "https://r2.thesportsdb.com/images/media/team/badge/ryhu6d1617113103.png", "palmeiras": "https://r2.thesportsdb.com/images/media/team/badge/vsqwqp1473538105.png", "paris fc": "https://r2.thesportsdb.com/images/media/team/badge/yuvtsy1447594254.png", "parma": "https://r2.thesportsdb.com/images/media/team/badge/6yiaxs1627406063.png", "rb leipzig": "https://r2.thesportsdb.com/images/media/team/badge/zjgapo1594244951.png", "real espa\xF1a": "https://r2.thesportsdb.com/images/media/team/badge/i28zh01589120247.png", "sc freiburg": "https://r2.thesportsdb.com/images/media/team/badge/urwtup1473453288.png", "saprissa": "https://r2.thesportsdb.com/images/media/team/badge/tvj33z1707630611.png", "sassuolo": "https://r2.thesportsdb.com/images/media/team/badge/xystvp1448806138.png", "schalke 04": "https://r2.thesportsdb.com/images/media/team/badge/hnci291621593978.png", "senegal u17": "https://r2.thesportsdb.com/images/media/team/badge/wg09dx1731000589.png", "aston villa": "https://r2.thesportsdb.com/images/media/team/badge/uwzw561787679026.png", "atl\xE9tico bucaramanga": "https://r2.thesportsdb.com/images/media/team/badge/rtjs411576157184.png", "bayer leverkusen": "https://r2.thesportsdb.com/images/media/team/badge/3x9k851726760113.png", "bayern munich": "https://r2.thesportsdb.com/images/media/team/badge/01ogkh1716960412.png", "bologna": "https://r2.thesportsdb.com/images/media/team/badge/2qi1u31655592366.png", "borussia dortmund": "https://r2.thesportsdb.com/images/media/team/badge/tqo8ge1716960353.png", "borussia m\xF6nchengladbach": "https://r2.thesportsdb.com/images/media/team/badge/sysurw1473453380.png", "brentford": "https://r2.thesportsdb.com/images/media/team/badge/grv1aw1546453779.png", "brest": "https://r2.thesportsdb.com/images/media/team/badge/z69be41598797026.png", "brighton & hove albion": "https://r2.thesportsdb.com/images/media/team/badge/zn0x7h1605371909.png", "como": "https://r2.thesportsdb.com/images/media/team/badge/02x81t1627405841.png", "coventry city": "https://r2.thesportsdb.com/images/media/team/badge/uxyqys1424033798.png", "cruz azul": "https://r2.thesportsdb.com/images/media/team/badge/wcd2yi1781543370.png", "crystal palace": "https://r2.thesportsdb.com/images/media/team/badge/ia6i3m1656014992.png", "eintracht frankfurt": "https://r2.thesportsdb.com/images/media/team/badge/rurwpy1473453269.png", "everton": "https://r2.thesportsdb.com/images/media/team/badge/eqayrf1523184794.png", "fc augsburg": "https://r2.thesportsdb.com/images/media/team/badge/xqyyvq1473453233.png", "ipswich town": "https://r2.thesportsdb.com/images/media/team/badge/mdj1ey1634670785.png", "italy u17": "https://r2.thesportsdb.com/images/media/team/badge/o7tny81731992143.png", "jamaica": "https://r2.thesportsdb.com/images/media/team/badge/v6mk4r1594321722.png", "lens": "https://r2.thesportsdb.com/images/media/team/badge/3pxoum1598797195.png", "lille": "https://r2.thesportsdb.com/images/media/team/badge/txcsg21741597962.png", "liverpool": "https://r2.thesportsdb.com/images/media/team/badge/kfaher1737969724.png", "lorient": "https://r2.thesportsdb.com/images/media/team/badge/sxsttw1473504748.png", "lyon": "https://r2.thesportsdb.com/images/media/team/badge/blk9771656932845.png", "mainz": "https://r2.thesportsdb.com/images/media/team/badge/fhm9v51552134916.png", "mamelodi sundowns": "https://r2.thesportsdb.com/images/media/team/badge/u3md311784744590.png", "manchester city": "https://r2.thesportsdb.com/images/media/team/badge/vwpvry1467462651.png", "manchester united": "https://r2.thesportsdb.com/images/media/team/badge/xzqdr11517660252.png", "marseille": "https://r2.thesportsdb.com/images/media/team/badge/c6bazh1779212287.png", "napoli": "https://r2.thesportsdb.com/images/media/team/badge/l8qyxv1742982541.png", "sporting san jos\xE9": "https://r2.thesportsdb.com/images/media/team/badge/7wzxlo1606770023.png", "stade rennais": "https://r2.thesportsdb.com/images/media/team/badge/ypturx1473504818.png", "strasbourg": "https://r2.thesportsdb.com/images/media/team/badge/b8k77w1766625501.png", "sunderland": "https://r2.thesportsdb.com/images/media/team/badge/tprtus1448813498.png", "tsg hoffenheim": "https://r2.thesportsdb.com/images/media/team/badge/9hwvb21621593919.png", "torino": "https://r2.thesportsdb.com/images/media/team/badge/xxprty1448806802.png", "toulouse": "https://r2.thesportsdb.com/images/media/team/badge/17eqox1688449282.png", "troyes": "https://r2.thesportsdb.com/images/media/team/badge/sl5kzg1766617559.png", "udinese": "https://r2.thesportsdb.com/images/media/team/badge/vwvstr1448806811.png", "united states": "https://r2.thesportsdb.com/images/media/team/badge/86mluc1731001482.png" };

// src/teamLogos.js
var KEY2 = "oltv:badges";
function store2() {
  const s = globalThis.kino && globalThis.kino.storage;
  return s && typeof s.get === "function" && typeof s.set === "function" ? s : null;
}
function loadCache() {
  try {
    const o = JSON.parse(store2()?.get(KEY2) || "{}");
    return o && typeof o === "object" ? o : {};
  } catch (_) {
    return {};
  }
}
function badgesFor(names) {
  const out = {};
  try {
    const cached = loadCache();
    for (const n of new Set((names || []).filter((x2) => typeof x2 === "string" && x2.trim()))) {
      const norm = n.trim().toLowerCase();
      out[n] = typeof badges_default[norm] === "string" && badges_default[norm] ? badges_default[norm] : typeof cached[norm] === "string" ? cached[norm] : "";
    }
  } catch (_) {
  }
  return out;
}

// src/live.js
var DEFAULT_COLUMN = 78830;
var ID_RE = /^[A-Za-z0-9._~-]{1,128}$/;
var EPG_NOW = { id: "epg-now", title: "\u26BD En vivo ahora", titleEn: "\u26BD Live now" };
async function liveCategories({ fetchImpl } = {}) {
  if (!hasSession()) return [];
  return withAuth(async (sess) => {
    const data = (await call(
      sess,
      "v3/getColumnContents",
      { columnId: 78e3, isAv1: "0", pageNum: 1, pageSize: 1e3, specialFlag: "0" },
      { fetchImpl }
    )).data || {};
    const cats = (data.childColumnList || []).filter((c) => c && String(c.restricted) !== "1").map((c) => ({ id: String(c && c.id != null ? c.id : ""), title: String(c && c.name || "") })).filter((c) => /^\d+$/.test(c.id) && c.title);
    const epg = await epgItems(sess, { fetchImpl }).catch(() => []);
    return [...epg.length ? [EPG_NOW] : [], ...cats];
  }, { fetchImpl });
}
var PAGE_SIZE2 = 50;
async function liveChannels({ categoryId, cursor } = {}, { fetchImpl } = {}) {
  if (!hasSession()) return { items: [] };
  if (categoryId === EPG_NOW.id) return epgNow({ fetchImpl });
  const columnId = Number(categoryId != null ? categoryId : DEFAULT_COLUMN);
  if (!Number.isSafeInteger(columnId) || columnId < 1) return { items: [] };
  const pageNum = Math.max(1, parseInt(cursor, 10) || 1);
  return withAuth(async (sess) => {
    let page2;
    try {
      page2 = await livePage(sess, columnId, pageNum, { fetchImpl });
    } catch (e) {
      if (e instanceof PortalError && String(e.returnCode) === "portal100023") return { items: [] };
      throw e;
    }
    const next = page2.full ? String(pageNum + 1) : void 0;
    return next ? { items: page2.items, next } : { items: page2.items };
  }, { fetchImpl });
}
async function livePage(sess, columnId, pageNum, { fetchImpl } = {}) {
  const data = (await call(sess, "v7/getLiveData", { columnId, pageNum, pageSize: PAGE_SIZE2 }, { fetchImpl })).data || {};
  const list = Array.isArray(data.channelList) ? data.channelList : [];
  const items = [];
  for (const ch of list) {
    const id = String(ch && ch.channelCode || "");
    const title = String(ch && ch.name || "");
    if (!ID_RE.test(id) || !title) continue;
    const item = { id, title, ref: liveRef(id) };
    const logo = posterFrom(ch && ch.posterList);
    if (logo) item.logo = logo;
    items.push(item);
  }
  return { items, full: list.length >= PAGE_SIZE2 };
}
var idx = null;
var INDEX_TTL = 36e5;
var MAX_PAGES = 60;
var PARALLEL = 3;
var START_MS = 1e4;
var END_MS = 13e3;
var MAX_HITS = 100;
var fold = (s) => String(s).normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
async function liveSearch({ query } = {}, { fetchImpl } = {}) {
  if (!hasSession()) return { items: [] };
  const q = fold(String(query || "").trim());
  if (q.length < 2) return { items: [] };
  const t0 = Date.now();
  const f = fetchImpl || globalThis.kino?.fetch;
  const timed = (url, o) => {
    const left = t0 + END_MS - Date.now();
    if (left <= 0) throw new Error("liveSearch: presupuesto de tiempo agotado");
    return f(url, { ...o, timeoutMs: Math.max(1e3, Math.min(4e3, left)) });
  };
  if (!idx || t0 - idx.at > INDEX_TTL) idx = { at: t0, cols: null, st: /* @__PURE__ */ new Map() };
  const ix = idx;
  return withAuth(async (sess) => {
    const opts = { fetchImpl: timed };
    if (!ix.cols) {
      const data = (await call(
        sess,
        "v3/getColumnContents",
        { columnId: 78e3, isAv1: "0", pageNum: 1, pageSize: 1e3, specialFlag: "0" },
        opts
      )).data || {};
      const list = data.childColumnList;
      if (!Array.isArray(list) || !list.length) throw new Error("liveSearch: sin lista de columnas, no se puede verificar +18");
      const ids = list.filter((c) => c && String(c.restricted) === "1").map((c) => String(c.id));
      if (!ids.every((id) => /^\d+$/.test(id))) throw new Error("liveSearch: columna +18 con id no v\xE1lido");
      ix.cols = ids.map(Number);
    }
    const cols = [...ix.cols, DEFAULT_COLUMN];
    const st = (c) => ix.st.get(c) || ix.st.set(c, { pages: /* @__PURE__ */ new Map(), last: MAX_PAGES }).get(c);
    const tried = /* @__PURE__ */ new Set();
    const missing = (c) => {
      const s = st(c), r = [];
      for (let n = 1; n <= s.last; n++) if (!s.pages.has(n)) r.push(n);
      return r;
    };
    const todo = () => cols.flatMap((c) => missing(c).filter((n) => !tried.has(c + ":" + n)).map((n) => [c, n]));
    let err2;
    for (let t5; (t5 = todo().slice(0, PARALLEL)).length && Date.now() - t0 < START_MS; ) {
      await Promise.all(t5.map(async ([c, n]) => {
        tried.add(c + ":" + n);
        const s = st(c);
        try {
          const p = await livePage(sess, c, n, opts);
          s.pages.set(n, p.items);
          if (!p.full) s.last = Math.min(s.last, n);
        } catch (e) {
          if (e instanceof PortalError && String(e.returnCode) === "portal100023") s.last = 0;
          else err2 = err2 || e;
        }
      }));
    }
    if (ix.cols.some((c) => missing(c).length)) throw err2 || new Error("liveSearch: no se pudieron verificar los canales +18");
    const main = st(DEFAULT_COLUMN);
    if (err2 && !main.pages.size) throw err2;
    const banned = new Set(ix.cols.flatMap((c) => [...st(c).pages.values()].flat().map((i2) => i2.id)));
    const rank = (title) => {
      const t5 = fold(title);
      return t5 === q ? 0 : t5.startsWith(q) ? 1 : t5.split(/[^\p{L}\p{N}]+/u).some((w) => w.startsWith(q)) ? 2 : t5.includes(q) ? 3 : -1;
    };
    const hits = [...main.pages.keys()].sort((a, b) => a - b).flatMap((n) => main.pages.get(n)).filter((i2) => !banned.has(i2.id)).map((i2) => [rank(i2.title), i2]).filter(([r]) => r >= 0);
    return { items: hits.sort((a, b) => a[0] - b[0]).slice(0, MAX_HITS).map(([, i2]) => i2) };
  }, { fetchImpl: timed });
}
async function resolve2(ref, { fetchImpl } = {}) {
  const { channelCode } = decodeRef(ref);
  if (!channelCode) throw new Error("ref de canal en vivo inv\xE1lida");
  return withAuth(async (sess) => {
    const play = (await call(
      sess,
      "v4/startPlayLive",
      { channelCode, columnId: 0, type: "1" },
      { fetchImpl }
    )).data || {};
    const addrs = Array.isArray(play.liveAddressList) ? play.liveAddressList : [];
    const src = addrs.find((e) => e && e.playCode && e.license);
    if (!src) throw new Error("startPlayLive sin se\xF1al (playCode + license)");
    const slb = (await call(
      sess,
      "v14/getSlbInfo",
      {
        hasPay: "0",
        userIdentity: "1",
        type: "merge",
        appVer: needConsts().apkVer,
        lang: "es",
        encMediaSupported: 1,
        liveCodeList: [channelCode],
        appParams: "",
        reserve1: "02:00:00:00:00:00",
        pipFlag: "0"
      },
      { fetchImpl }
    )).data || {};
    for (const cdn of Array.isArray(slb.cdn_list) ? slb.cdn_list : []) {
      if (!cdn || cdn.tag !== "live" || !Array.isArray(cdn.url_list)) continue;
      const host = String(cdn.main_addr || "").replace(/^https?:\/\//i, "").replace(/\/+$/, "").split("/")[0];
      if (!host) continue;
      for (const entry of cdn.url_list) {
        const authBase = entry && entry.url || "";
        const auth = parseQuery(authBase);
        if (!auth.token || auth.sign_type !== "cfl" && !(auth.link || "").includes("/cf")) continue;
        return {
          url: "http://" + host + "/live/" + src.playCode + ".m3u8",
          mime: "application/vnd.apple.mpegurl",
          signing: "request",
          signContext: JSON.stringify({ token: auth.token, authBase, o3: needConsts().o3 }),
          headers: {
            "Content-License": src.license,
            App: "com.android.msandroid",
            "App-Version": "49902",
            "User-Agent": "Ranger/4.9.4-17294ac0",
            "X-Buffer": "0"
          }
        };
      }
    }
    throw new Error("getSlbInfo sin CDN live firmable (cfl)");
  }, { fetchImpl });
}
function startOf(gameTime) {
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})(:\d{2})?$/.exec(String(gameTime || ""));
  const d = m && /* @__PURE__ */ new Date(`${m[1]}T${m[2]}${m[3] || ":00"}Z`);
  return d && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(`${m[1]}T${m[2]}`) ? d.toISOString() : void 0;
}
async function epgItems(sess, { fetchImpl } = {}) {
  const q = "epg/v4/getNearestMatch?appId=" + needConsts().apk + "&pageSize=30&appLanguage=en";
  const tc = Date.now();
  const list = (await callGet(sess, q, { fetchImpl })).data?.teamList;
  const tcEnd = Date.now();
  const games = Array.isArray(list) ? list : [];
  const live = games.filter((g) => g && g.gameState === "in");
  const seen = /* @__PURE__ */ new Set();
  const items = [];
  const shown = live.length ? live : games.filter((g) => g && g.gameState === "pre");
  const names = shown.flatMap((g) => [g.team_a?.teamName, g.team_b?.teamName]).filter(Boolean);
  let bg = {};
  const tb = Date.now();
  try {
    bg = badgesFor(names);
  } catch (_) {
  }
  const tbEnd = Date.now();
  for (const g of shown) {
    const ch = Array.isArray(g.channelInfoList) ? g.channelInfoList[0] : null;
    const code = String(ch && ch.channelCode || "");
    const title = String(g.gameName || ch && ch.channelName || "");
    if (!ID_RE.test(code) || !title || seen.has(code)) continue;
    seen.add(code);
    const nameA = String(g.team_a && g.team_a.teamName || ""), nameB = String(g.team_b && g.team_b.teamName || "");
    const crestA = https(bg[nameA] || g.team_a && g.team_a.teamLogo || "");
    const crestB = https(bg[nameB] || g.team_b && g.team_b.teamLogo || "");
    const img3 = crestB || crestA || https(g.matchLogo || "");
    const art = img3.startsWith("https://") ? { poster: img3, logo: img3 } : {};
    const teams = {};
    if (nameA) teams.teamA = nameA;
    if (nameB) teams.teamB = nameB;
    if (crestA) teams.crestA = crestA;
    if (crestB) teams.crestB = crestB;
    if (g.matchName) teams.league = String(g.matchName);
    const start = g.gameState === "in" ? void 0 : startOf(g.gameTime);
    if (start) teams.start = start;
    items.push({ id: code, title, ref: liveRef(code), ...art, ...teams });
  }
  const d = lastDecode;
  try {
    globalThis.kino.log(`epg: callGet ${tcEnd - tc} ms (fetch ${d.fetchMs} text ${d.textMs} descifrar[${d.path}] ${d.decMs} parse ${d.parseMs}; ${d.len}\u2192${d.textLen} chars)${nativeErr.last ? " nativo fall\xF3: " + nativeErr.last : ""}; escudos ${tbEnd - tb} ms; tarjetas ${Date.now() - tbEnd} ms`);
  } catch (_) {
  }
  return items;
}
async function epgNow({ fetchImpl } = {}) {
  return withAuth(async (sess) => ({ items: await epgItems(sess, { fetchImpl }) }), { fetchImpl });
}
function liveNow({ fetchImpl } = {}) {
  return withAuth((sess) => epgItems(sess, { fetchImpl }), { fetchImpl });
}

// src/artCache.js
var KEY3 = "oltv:art3";
var HIT_MS = 30 * 864e5;
var MISS_MS = 3 * 864e5;
var MAX = 300;
var IMG2 = "https://image.tmdb.org/t/p";
var mem = null;
var store3 = () => {
  const s = globalThis.kino && globalThis.kino.storage;
  return s && typeof s.get === "function" && typeof s.set === "function" ? s : null;
};
var load = () => {
  if (mem) return mem;
  mem = /* @__PURE__ */ new Map();
  try {
    const o = JSON.parse(store3()?.get(KEY3) || "{}");
    for (const [k, v] of Object.entries(o)) if (Array.isArray(v)) mem.set(k, v);
  } catch (_) {
  }
  return mem;
};
var path = (u) => {
  const m = typeof u === "string" && u.startsWith(IMG2 + "/") ? /^\/(?:w\d+|original)(\/[^/?#]+)$/.exec(u.slice(IMG2.length)) : null;
  return m ? m[1] : "";
};
function cachedArt(id, now = Date.now()) {
  const e = load().get(String(id));
  if (!e || !(now - e[0] < (e.length > 1 ? HIT_MS : MISS_MS))) return void 0;
  if (e.length < 2) return null;
  if (!e[1] && !e[2]) return void 0;
  return { title: e[3] || "", tmdbId: e[4] || 0, poster: e[1] ? `${IMG2}/w342${e[1]}` : "", backdrop: e[2] ? `${IMG2}/w780${e[2]}` : "", backdropLarge: e[2] ? `${IMG2}/w1280${e[2]}` : "" };
}
function rememberArt(id, a, now = Date.now()) {
  const m = load(), k = String(id);
  m.delete(k);
  m.set(k, a ? [now, path(a.poster), path(a.backdrop || a.backdropLarge), String(a.title || ""), Number(a.tmdbId) || 0] : [now]);
  while (m.size > MAX) m.delete(m.keys().next().value);
}
function saveArt() {
  try {
    store3()?.set(KEY3, JSON.stringify(Object.fromEntries(load())));
  } catch (_) {
  }
}
var LKEY = "oltv:logo1";
var LMAX = 300;
var logos = null;
var loadLogos = () => {
  if (logos) return logos;
  logos = /* @__PURE__ */ new Map();
  try {
    const o = JSON.parse(store3()?.get(LKEY) || "{}");
    for (const [k, v] of Object.entries(o)) if (typeof v === "string") logos.set(k, v);
  } catch (_) {
  }
  return logos;
};
function cachedLogo(id) {
  const v = loadLogos().get(String(id));
  return v === void 0 ? void 0 : v || null;
}
function rememberLogo(id, p) {
  const m = loadLogos(), k = String(id);
  m.delete(k);
  m.set(k, typeof p === "string" ? p : "");
  while (m.size > LMAX) m.delete(m.keys().next().value);
}
function saveLogos() {
  try {
    store3()?.set(LKEY, JSON.stringify(Object.fromEntries(loadLogos())));
  } catch (_) {
  }
}

// src/homeCache.js
var HOME_URL = "https://github.com/xuper-plugin/kino-plugin-telelatino/releases/download/home/home.json";
var HOME_RAW_URL = "https://raw.githubusercontent.com/xuper-plugin/kino-plugin-telelatino/data/home.json";
var RAW_TIMEOUT_MS = 4e3;
var MAX_AGE_MS = 12 * 3600 * 1e3;
var LIVE_KEY = "oltv:liveCache";
var LIVE_MAX_AGE_MS = 3 * 3600 * 1e3;
var okItem = (i2) => i2 && typeof i2.id === "string" && /^[0-9A-Fa-f]{32}$/.test(i2.id) && typeof i2.ref === "string" && i2.ref && typeof i2.title === "string" && i2.title;
async function fetchHomeCache({ fetchImpl } = {}) {
  const f = fetchImpl || globalThis.kino?.fetch;
  if (typeof f !== "function") return null;
  return await homeFrom(f, HOME_RAW_URL, { timeoutMs: RAW_TIMEOUT_MS }) || homeFrom(f, HOME_URL, {});
}
async function homeFrom(f, url, opts) {
  try {
    const res = await f(url, { method: "GET", cookies: false, ...opts });
    const st = Number(res?.status) || 0;
    if (st && (st < 200 || st >= 300)) return null;
    const j = JSON.parse(typeof res?.text === "function" ? await res.text() : String(res?.body || ""));
    const at = Date.parse(j?.generatedAt);
    if (j?.v !== 1 || !Array.isArray(j.rows) || !Number.isFinite(at) || Date.now() - at > MAX_AGE_MS) return null;
    const rows = j.rows.filter((r) => r && typeof r.id === "string" && r.id && typeof r.title === "string" && Array.isArray(r.items)).map((r) => ({ ...r, title: rowNameEs(r.title), titleEn: r.titleEn || r.title, items: r.items.filter(okItem) })).filter((r) => r.items.length);
    if (!rows.length) return null;
    return { featured: (Array.isArray(j.featured) ? j.featured : []).filter(okItem).slice(0, 5), rows };
  } catch (_) {
    return null;
  }
}
function liveRow(live) {
  const items = (Array.isArray(live) ? live : []).map((i2) => ({ ...i2, kind: "live" })).slice(0, 15);
  return items.length ? { id: "en-vivo-ahora", title: "\u26BD En vivo ahora", titleEn: "\u26BD Live now", items } : null;
}
function writeLiveCache(items) {
  try {
    globalThis.kino?.storage?.set?.(LIVE_KEY, JSON.stringify({ at: Date.now(), items }));
  } catch (_) {
  }
}
function readLiveCache(maxAge = LIVE_MAX_AGE_MS) {
  try {
    const c = JSON.parse(globalThis.kino.storage.get(LIVE_KEY));
    return Date.now() - c.at <= maxAge && Array.isArray(c.items) ? c.items : [];
  } catch (_) {
    return [];
  }
}

// src/adultGate.js
var kinoAdults = null;
function noteAdults(args) {
  if (args && typeof args.adultsUnlocked === "boolean") kinoAdults = args.adultsUnlocked;
}
var adultsSupported = () => kinoAdults !== null;
var adultsOpen = () => kinoAdults === true;

// src/relay/mint.js
var FAIL_KEY = "oltv:relay:mintFail";
var BACKOFF_MIN_MS = 3e4;
var BACKOFF_MAX_MS = 10 * 6e4;
var MIN_LEFT_MS3 = 4e3;
function blockOf(e) {
  if (isNotMember(e)) return "not_member";
  if (isUpdateKino(e)) return "update_kino";
  if (e && e.code === "not_available") return "not_available";
  return "unavailable";
}
async function mintOnOpen({ force = false, now = Date.now(), deadline } = {}) {
  if (mintInFlight()) await ensureBearer().catch(() => null);
  if (await currentBearer()) return { status: "ok" };
  const f = getJson(FAIL_KEY);
  if (!force && f && f.at > 0 && now - f.at >= 0 && now - f.at < Math.min(BACKOFF_MAX_MS, BACKOFF_MIN_MS * 2 ** Math.max(0, (f.n || 1) - 1))) {
    return { status: "skip", block: f.block };
  }
  if (deadline && deadline - Date.now() < MIN_LEFT_MS3) return { status: "skip", block: f && f.block || "unavailable" };
  const n = (f && f.n || 0) + 1;
  setJson(FAIL_KEY, { at: now, n, block: "unavailable" });
  try {
    await ensureBearer({ deadline });
    remove(FAIL_KEY);
    return { status: "ok" };
  } catch (e) {
    const block = blockOf(e);
    setJson(FAIL_KEY, { at: now, n, block });
    return { status: "failed", block };
  }
}

// src/logo.js
var LOGO = "data:image/png;base64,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";

// src/adult.js
var ADULT_COLUMN = 3730;
function parseAdultCategories(data) {
  const list = Array.isArray(data?.columnList) ? data.columnList : [];
  return list.filter((c) => c && c.id != null).map((c) => {
    const pl = Array.isArray(c.posterList) ? c.posterList.filter((p2) => p2 && p2.fileUrl) : [];
    const p = pl.find((x2) => x2.fileType === "icon") || pl.find((x2) => x2.fileType === "banner") || pl[0];
    return { id: String(c.id), name: String(c.name || ""), poster: p ? https(p.fileUrl) : "" };
  });
}
var slimAdultItems = slimItems;
async function adultCategories({ fetchImpl } = {}) {
  const ans = await withAuth(
    (sess) => call(sess, "getRecommendColumnContents", { columnId: ADULT_COLUMN, isAv1: "0", pageNum: 1, pageSize: 100 }, { fetchImpl }),
    { fetchImpl }
  );
  return parseAdultCategories(ans?.data);
}
function parseAdultSearch(data) {
  const groups = Array.isArray(data?.searchItemList) ? data.searchItemList : [];
  return slimAdultItems(groups.flatMap((g) => Array.isArray(g?.itemList) ? g.itemList : []));
}
async function adultSearch(value, { fetchImpl } = {}) {
  const ans = await withAuth(
    (sess) => call(sess, "blSearchByName", { value: String(value), type: "1", pageNum: 1, pageSize: 30 }, { fetchImpl }),
    { fetchImpl }
  );
  const items = parseAdultSearch(ans?.data);
  return { items, total: Number(ans?.data?.totalSize) || items.length };
}
async function adultTitles(columnId, { fetchImpl } = {}) {
  const ans = await withAuth(
    (sess) => call(sess, "v3/getShelveData", { columnId: Number(columnId), columnType: "2", encryptVersion: 0, pageNum: 1, pageSize: 30 }, { fetchImpl }),
    { fetchImpl }
  );
  const d = ans?.data || {};
  const items = slimAdultItems(d.assetList);
  return { items, total: Number(d.totalSize) || items.length };
}

// src/ui/paywallArt.js
var PHONE_SKY = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAEACAMAAAAa+/QWAAADAFBMVEX3pkv3pUz3pU32pE/2o1D2o1H2olL1oVP1oVX1oFb1n1f1n1j0nln0nVr0nFz0nF3zm17zml/zmmDzmWLymGPymGTyl2XylmbylmjxlWnxlGrxlGvxk2zwkm7wkm/wkXDwkHHwkHLvj3TvjnXvjnbvjXfujHjujHnui3vuinztiX3tiX7tiH/th4Hth4LshoPshYTshYXshIfrg4jrg4nrgorrgYvrgY3qgI7qf4/qf5DqfpHpfZLpfZTpfJXpe5bpe5foepjoeZrmeJrjd5rgdprddZrZdJvWc5vTcpvQcZvNcJvKb5vHbpvEbZzBbJy+a5y7apy3aZy0aJyxZ5yuZpyrZZ2oZJ2lY52iYp2fYZ2cYJ2YX52VXp2SXZ6PXJ6MW56JWp6GWZ6DWJ6AVp59VZ96VJ92U59zUp9wUZ9tUJ9qT59nTp9kTaBhTKBeS6BbSqBYSZ9XSZ1VSJtTR5pRRphPRZdNRZVLRJNJQ5JIQpBGQo9EQY1CQItAP4o+Pog8PoY6PYU4PIM3O4I1OoAzOn4xOX0vOHstN3orN3gpNnYnNXUmNHMkM3EiM3AgMm4eMW0cMGsaL2kYL2gWLmYVLWQTLGMRLGEPK2ANKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl4NKl6qEH63AAABAHRSTlP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////fvXoqAAAA6NJREFUeNrtwQMCAAgAA6Cdbdu2bdu2bdu2bdu2bdu2jYesSoBeAwC1MiBQKwMBtTIwUCuDALUyKFArgwG1MjhQK0MAtTIkUCtDAbUyNFArwwC1MixQK8MBtTI8UCsjALUyIlArIwG1MjJQK6MAtTIqUCujAbUyOlArYwC1MiZQK2MBtTI2UCvjALUyLlAr4wG1Mj5QKxMAtTIhUCsTAbUyMVArkwC1MilQK5MBtTI5UCtTALUyJVArUwG1MjVQK9MAtTItUCvTAbUyPVArMwC1MiNQKzMBtTIzUCuzALUyK1ArswG1MjtQK3MAtTInUCtzAbUyN1Ar8wC1Mi9QK/MBtTI/UCsLALWyIFArCwG1sjBQK4sAtbIoUCuLAbWyOFArSwC1siRQK0sBtbI0UCvLALWyLFArywG1sjxQKysAtbIiUCsrAbWyMlArqwC1sipQK6sBtbI6UCtrALWyJlArawG1sjZQK+sAtbIuUCvrAbWyPlArGwC1siFQKxsBtbIxUCubALWyKVArmwG1sjlQK1sAtbIlUCtbAbWyNVAr2wC1si1QK9sBtbI9UCs7ALWyI1ArOwG1sjNQK7sAtbIrUCu7AbWyO1ArewC1sidQK3sBtbI3UCv7ALWyL1Ar+wG1sj9QKwcAtXIgUCsHAbVyMFArhwC1cihQK4cBtXI4UCtHALVyJFArRwG1cjRQK8cAtXIsUCvHAbVyPFArJwC1ciJQKycBtXIyUCunALVyKlArpwG1cjpQK2cAtXImUCtnAbVyNlAr5wC1ci5QK+cBtXI+UCsXALVyIVArFwG1cjFQK5cAtXIpUCuXAbVyOVArVwC1ciVQK1cBtXI1UCvXALVyLVAr1wG1cj1QKzcAtXIjUCs3AbVyM1ArtwC1citQK7cBtXI7UCt3ALVyJ1ArdwG1cjdQK/cAtXIvUCv3AbVyP1ArDwC18iBQKw8BtfIwUCuPALXyKFArjwG18jhQK08AtfIkUCtPAbXyNFArzwC18ixQK88BtfI8UCsvALXyIlArLwG18jJQK68AtfIqUCuvAbXyOlArbwC18iZQK28BtfI2UCvvALXyLlAr7wG18j5QKx8AtfIhUCsfAbXyMVArnwC18ilQK58BtfI5UCtfALXyJVArXwG18jVQK98AtfItUCvfAbXyPVArPwC18iNQKz8BtfIzUCu/ALXyK1ArvwG18jtQK38AtfInUCt/AbXyN1Ar/wC18i9QK/8Btf4HW3Ed4/WI0HYAAAAASUVORK5CYII=";
var TV_SKY = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAEACAMAAAAa+/QWAAADAFBMVEX3pkv3pUz3pU32pE72pE/2o1D2o1D2olH2olL1oVP1oVT1oFX1oFb1n1f1n1j0nln0nlr0nVr0nVv0nFz0nF3zm17zm1/zmmDzmmHzmWLzmWPymGTyl2Xyl2XylmbylmfxlWjxlWnxlGrxlGvxk2zxk23wkm7wkm/wkW/wkXDwkHHwkHLvj3Pvj3TvjnXvjnbvjXfvjXjujHnujHnui3ruinvuinztiX3tiX7tiH/tiIDth4Hth4LshoPshoPshYTshYXshIbshIfrg4jrg4nrgorrgovrgYzrgY3qgI7qgI7qf4/qf5DqfpHqfpLpfZPpfJTpfJXpe5bpe5foepjoepjoeZnneZrleJrjd5rhd5rfdprddprbdZvZdJvXdJvWc5vUcpvScpvQcZvOcJvMcJvKb5vIbpvGbpvEbZzCbJzAbJy+a5y8apy6apy4aZy2aJy0aJyyZ5ywZpyuZpysZZ2qZJ2oZJ2mY52kYp2iYp2gYZ2eYJ2cYJ2aX52YXp2WXp2UXZ6SXJ6QXJ6OW56MW56KWp6IWZ6GWZ6EWJ6CV56AV55+Vp58VZ96VZ94VJ92U590U59yUp9wUZ9uUZ9sUJ9qT59oT59mTp9kTaBiTaBgTKBeS6BcS6BaSqBZSp9YSZ9YSZ5XSZ1WSJ1VSJxVSJtUR5tTR5pSR5lRRplRRphQRpdPRZdORZZNRZVNRJRMRJRLRJNKQ5JJQ5JJQ5FIQpBHQpBGQo9FQY5FQY5EQY1DQIxCQIxBQItBP4pAP4o/P4k+Pog9Pog9Poc8PYY7PYY6PYU5PIQ5PIM4PIM3PII2O4E2O4E1O4A0On8zOn8yOn4yOX0xOX0wOXwvOHsuOHsuOHotN3ksN3krN3gqNncqNncpNnYoNXUnNXQmNXQmNHMlNHIkNHIjM3EiM3AiM3AhMm8gMm4fMm4eMW0eMWwdMWwcMGsbMGobMGoaL2kZL2gYL2gXLmcXLmYWLmUVLWUULWQTLWMTLGMSLGIRLGEQK2EPK2APK18OKl8NKl4+uogeAAABAHRSTlP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////fvXoqAAAA6NJREFUeNrtwQMCAAgAA6Cdbdu2bdu2bdu2bdu2bdu2jYesSoBeAwC1MiBQKwMBtTIwUCuDALUyKFArgwG1MjhQK0MAtTIkUCtDAbUyNFArwwC1MixQK8MBtTI8UCsjALUyIlArIwG1MjJQK6MAtTIqUCujAbUyOlArYwC1MiZQK2MBtTI2UCvjALUyLlAr4wG1Mj5QKxMAtTIhUCsTAbUyMVArkwC1MilQK5MBtTI5UCtTALUyJVArUwG1MjVQK9MAtTItUCvTAbUyPVArMwC1MiNQKzMBtTIzUCuzALUyK1ArswG1MjtQK3MAtTInUCtzAbUyN1Ar8wC1Mi9QK/MBtTI/UCsLALWyIFArCwG1sjBQK4sAtbIoUCuLAbWyOFArSwC1siRQK0sBtbI0UCvLALWyLFArywG1sjxQKysAtbIiUCsrAbWyMlArqwC1sipQK6sBtbI6UCtrALWyJlArawG1sjZQK+sAtbIuUCvrAbWyPlArGwC1siFQKxsBtbIxUCubALWyKVArmwG1sjlQK1sAtbIlUCtbAbWyNVAr2wC1si1QK9sBtbI9UCs7ALWyI1ArOwG1sjNQK7sAtbIrUCu7AbWyO1ArewC1sidQK3sBtbI3UCv7ALWyL1Ar+wG1sj9QKwcAtXIgUCsHAbVyMFArhwC1cihQK4cBtXI4UCtHALVyJFArRwG1cjRQK8cAtXIsUCvHAbVyPFArJwC1ciJQKycBtXIyUCunALVyKlArpwG1cjpQK2cAtXImUCtnAbVyNlAr5wC1ci5QK+cBtXI+UCsXALVyIVArFwG1cjFQK5cAtXIpUCuXAbVyOVArVwC1ciVQK1cBtXI1UCvXALVyLVAr1wG1cj1QKzcAtXIjUCs3AbVyM1ArtwC1citQK7cBtXI7UCt3ALVyJ1ArdwG1cjdQK/cAtXIvUCv3AbVyP1ArDwC18iBQKw8BtfIwUCuPALXyKFArjwG18jhQK08AtfIkUCtPAbXyNFArzwC18ixQK88BtfI8UCsvALXyIlArLwG18jJQK68AtfIqUCuvAbXyOlArbwC18iZQK28BtfI2UCvvALXyLlAr7wG18j5QKx8AtfIhUCsfAbXyMVArnwC18ilQK58BtfI5UCtfALXyJVArXwG18jVQK98AtfItUCvfAbXyPVArPwC18iNQKz8BtfIzUCu/ALXyK1ArvwG18jtQK38AtfInUCt/AbXyN1Ar/wC18i9QK/8Btf4HW3Ed4/WI0HYAAAAASUVORK5CYII=";
var SUN = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAbMAAAGzCAMAAACSMwm1AAAAVFBMVEUAAAD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/0GD/2HT/3H//3oX/4IoPyDo1AAAAHHRSTlMABAgMEBQYHCAkKCwwNDg8QERITFBUWFyHr9f/YLrRlgAAGodJREFUeNrt3el228YSBGCKsmzLexw74vL+73nPTWQRmOmlehlgBkT/jUT5+EtVtyiZPBx6mIfoHLEJf53DPlGwo3d2tuXFjjmzqy0jdsyeXa0l2LHd7Gz5YsclZldLEzsuObtaWOy4xuxqfrHjerOrecSOa8+uZhM79jG7Gip27GnuXG08MAPb3Yode527VBsZDGa7N7Lg3+gjMs3V7kmsLVUi3r2oNRF7zJhdzUm2DlcAbvNouWKPrWZXQ8X68HK5bVYtTexxqUlTu3Oxx2XnntVSxB7XmRS1uxR7XHPuTy1O5vqLfsdNO7atoIXFkqTienejFhRrY+W2C6rtYilcVrjNq4XEFuSywYXUtky2PJcBbrNoAbEVvVC3Tao1E3u31DRT2xxZstfTdJLdtoXWRMyjJE0C24bUvGQxsCffxNi2gpYu1kjLIpeutgUyp9hT5rRQGwItV2wpLgguV23skNnFntpOrlrnUcsUWwvMyTZq1BLJgl7vpQm6bQrNQWYSC1J58LLUekXLEvOAvY9MHptdbRNkZrD3OWNm2wCamSxB7H32NFXrDa2d2GJemtvW1FLIDGLqX/wHabxsqNoQaFYyMGR2rw+2sbtFo9YNWgYZKJalBckF1HpHM5L5xfK5VLh8tS7Q4iGDxNpxKXBeNWPU+iWDQoaBfWgzGFuDqA1E5hJT/+Y/SuNw86n1iRYl08VMYB9tE2MD1HpEM5EBIdPFkrQQObsaHrX10IJkZrF0Lg0uQa0ztFwyTaydl+hmVOsczUJmD5kuphE8U+NwU9S8UVsDrWnINDCjlE1PY2satcXNULKYWBALoUtWM6CNSWYHe46OnW1EtDwyi1gDLgnOr9YjWuD6EEMmieFen7TB3XA1X9SWQ0sj84u5rBC7LLXO0BYgs4J98o+VbUg0P1mKWCIXD9dEbT20JmSomMHrMzUGN5dap2iwmUjGhgwGM0jhejAbFjUIrb1ZAzIuZDawz56xsdmj1gWalwzrRUwsh0uAM6vh/bgCWgpZSCyXi4XLU1sbbQ0yB9gXeWJsg6Glk5nEdK8vttHd3Gr9oLUjM4qFuSQ4t1o2Widkesh0MQvX19tY4ExqQNRWQ2tGRocMAlOcuAHcaDZv1FZCQ5dZhMwm5sCS6dxqKWgNVlp7MqoWObAoFwvHsckF2QptBTLu+kBDxohBXt+ogdxwNS1qwiWyAFqYDA+ZIqZ4fcNGcXOoWaPWHK0NGRUyQoyJmFNLklPDVqtRUesDrTGZFDIE7FtkEDZj1DLR2sYMIhN7ERQDvL5zA7hZ1QxLTUVLC5qH7BEmq0Mmisle39GR3SA1Imoa2uNiaA3IhJARYmTEvFqCnBI2Xk3uxyDaCsssTKaCfY+NytYOrdVKCy4zkcwnpoH9kAdnc6lF0TLacQ0yQUzy+mEZyQ1QWxKtYzI+ZJRYgIuDk9TYqPWHtgCZGjJCTPb6SxrZzaJWRq0XNMTMQvaBI1PFaDADlkQns2lq/CXiQ4uZ2WMGkn1UyCAxJxcNZ1KD+xFASw5ac7KiF8uQVWIkGG/y8zYIHMVWqJVRU/txcbRIMxrImJAJYhLYT20wNk1N60cRrV07Ji2zGFktxnr9tAzrxqqF0ZZYaTnNCJLJYnXEEK6/b4PA8WET1eJoSDs2ilkeWVGLMhgPRY/kxoVtXpALoPmC1paM7kU5ZISYTYuVE9TEqNH9uB5ayv2BkZEhY8RoMNrl121UuJpNVBOjBqGZV1rTmDnJyJCxYqzXL21YN01NiloULSVoGc3oIMPEaLBfllHYADUfWqAdRyLjxFSv37eB3Ri1AdCaNCNFRvWiKEYkjIWih3OrwiaoUf1Ioy3XjquQzUImi5Fevy1DuiFqfNTaowVj1oqMClkhRoGRLv/cRnMr2eZqfNSaopmCZowZssxmZJ8UMkSM9fpHHtYNV9OWmobGrLRQ0BKaMY2MFqPB/sFHZKPUGqGltWNeM6JkWshoMR8XCSeqyVHD0RLaMb0ZHWRQyBQx0uOlHtlNV1OiloDmD1o8ZkUz8ucHR0bUIgj2og/IxhakjEYeIu52BM3iMaOXmZNMEjNzcXCAmg/NuNK8QbPFzHd/VGSV2A9WjASrUU6n0/k2p9NJcSvYarUftBqH9jEHDTJLa8YQ2TRkmlhhdT5fLld6Lpfz+cS68Wpi1GxoTdoxK2YJZHXIRLD/a12RKeRqNjFqbdE8ZtnNaCQTQ1aJTb0wrinciWLj1KqomdHatWPWAWIlk0JGiwW8KDdBTYqaHS18hizTjF6yScg4MT9YxUaqVVFzoDVuR+cBgjSjk2wasmwwlo2Omh0NbUfbGdI0ZnUzamRSyEqxFLA/bIIaGTUVLbEd5aC1JvtUPseokPFip/M1d97CxqkhaI1WmmTmjJlrmfnI/ohdrvlzKdQy0dSV5g5au5hpZMUqk8XOLcRmFSmokTe/gNY4aLkx85FRIZvXYjOxqdqsIKmopaM5gxaMmdaMQbIFxAi1EBrQjtGgNYhZtcxAMkbs1FpsutdINRSNXWk5QYOrMaEZQ2SLiE3UstAS2pErR0vM3hliRi4zjozsxddavC43s4LkLhECTVppljMEDFqDmCnLrDjyZ2R1yK7LDh21Gu128qMrLTFosZiFmlEk++//+Mt16bmQUWPQIu3oD1qrmKWQna9rzDkbLTto+TEjm9FFdrmuMxc3mqkd3UFrGTPx/piRvV0fK24ybqtV5yODRq60/KA1ixnbjDjZ+brmnG1ovnZ0Bi0jZtZmhMgu13XnAqPZ2zEYNIOZNWYRstPaZH++wY6jhYOmmeXEjGrGeplV50cvvUj0I3mISCtNbsdQ0EJm5pjxy6xHMhZNWWmuoPnNoAvEGrNhyUJogaApV8ihbczqZgTILtd+5gKice3YImgH+wWCxUxoxoHIIDRXO5qCJpn5Y0bf+XwzjkKmomntWN/74aAdWsZMbkaS7NQb2ezmL9BC7egPmt+Mi5l2gEybcQQyDg1oR+YMAYKGmyHV6I0Z14x9FyNXj2I7eoOGluOhSczmB0jVjNQy65hsiiattFk7SmdIMGiSGXCBaDFjm5FcZr2SvaJJK009Q4SgIVcIZ7ZAzMRl1i8Zg1autIWCFjMzxUxbZudrz3NGVlpi0Hxm0gVCPAWCHCBEMw5CVqBp7cieIfKTIVg5HlpVo3aAlPdH72QTNKId+TOkQTkesqpRi5nSjKdr/3MytCMWtGyz/JgVzTjM/cHeIUQ7tgsaZZZwgeAxK5fZCGQFmtCOTNCyrhCTWZOYjbHM6JWWH7SQWagapZgNuszElSYGLb0cD80uEOrOZ5rxOs7I7Vjd+02ukEPzapRjNs4yK1YaFrQm5XhwV2NazM7Xkea8XtBKM281JsTsOtYkB81Rjoe0atSPxlvMRm1Gph2LoAmnY0o56mbxapzHrGjG03W0OZHtaAkaWo42s0g1Uk/o8zG7jjdQ0GZP7yeV49ysVTWqMTsPaHYOBC2jHL1mtmpkY3a6jjgnNGiucnSaOavRFrMRD5D6DDEELasczWaeatxYzEJB48vRaJZYjcKhv5WYKUEjz/3McjxELn2wGtmYna+jztkVNHs54mb2dYZU4+0pkNFjVgXtbzJoaDlaFxpq5qlG8gLZRMyYoElXSE45hs1s1bilmHmDBpYjYhZeZ2A1zi+QkWM2Cxp7hSSUI7XQDtFLX63G6gLZQsyooClXCFmOrmv/kLbOrDE7XceekydoKQvtkLHO8GqcXCCXwc0uwhUSLce2ZvVzjWA1jh6zMmhiOX5WytFuhp8g/nW2sQvEc4X4FhpxhBwcJ4h/nY39czPh52hJCw07Qg4t1hnwzdl5A2Zn7Fu09IV2yFxnd3SBeK6QrIWWZWasxtN1C3NKKEefWcoJQpm9PtdIXY3nTZidmcvx9TlHg5npCDl4TxDrOptfjZdNmF2wy9Gw0KAj5JB4gtxbNZrLMekIOSx7gmyqGulybH+EHNqcIMqlf9mI2UW/9hscIZKZ8wS5n2pEyzH1CPGYiSfIfVWjpRz9Rwhhdswyw9fZZTNml+wjBDn2D81OkNt3Z9U6u25nmIXGfIeWc4QcljlBNrrOkIWWf4Tkm93TOkMXWmdmjhPksiGzS+QIaW+WdoJcrxteaFlHiM8sdjbOTpDbz2E2ts7eFlr58xjtCIkc+y3N7mCdaQttLbPss/GezFIOx8rsmGx2XycIeoRkmh0Py5/61+v9HSGpx36qmX42vmzS7MV27K9tpnx7tvmzUTocW32Dlmamn/qbPEHYIwQ69lub7af+ssd+T2aXjZldOjLzf0v9fTdjv0HL+KZ6ebPr1mYks/3bsybfoPVm9rJRs5dtm502Z3Za2ux42Ge4WfQp4j1nGU8SZ5rJT11t9Ftq6YmQrCcc924cvxr3v4LdbJ/dbJ/dbDfbZzfbZzfbzfbZzfZxou3PN27v+cb9ZzH7z2L2ad+N+8+p7/vn1Pvvg6xstv/e1Xi/d7X/fmN3v9+4/x7xeL9HvP++/vi/r7//u5jx/l3M/u/PtG+pR/n3Z/u/8xzv33nu36Ct/++p99ctSD/181+3YH99kJZnY5vXB9lfh6fPU//d/npXK5yNa5jtryuXdoIs9rpy++s3pp0gq71+4/46qa4T5NsAr227vx7xGK9HvL/u96qv+72/vn6bdZb6+vr7+1g0X2fp72Oxv19M03W28PvF7O/LZK7G1d+XaX//s7xq7Of9z/b3Gez2fQb39/NEqnHF9/Pc3zc3VI3LvG/u/v7UC1Xj587eU3x/H/hh3gfesNC2V45n/dI3rrNMM+oIiZXjFp5zfEmoRscJQpn5jhCoHDcVtDN2NSLVaDpB/jXLW2j8U44bvEJOzNWoPtkYXGdhM3qh3cMVYr1A0tZZxMyz0DYUtJOxGoF1lmsWX2j1FXIZPmZoNQbWGWomHCHhctzMFXL2xAysRvkE+c8svNDActxQ0OqY2aoxsM5CZmA5slfIeRsxqy4QvBrbmuWU42aC5ouZvRpxM/tCQ8pxS0EjY5ZVjco6U81C5ahdIcMGrYgZfYE0qMapWejah8uxDtqo36OdXDFjqtF46TvMPOW4taCJMcusRotZpBzvIGiBmCVUo9vMVo500EY9Q/4cIMaYKdVoNksqx9kVAgVtxJ+jvaAx4y6QWDVyZui1j5YjH7TTsM3oiRlQjdqlj5jFylEP2mXgA4SPWcNqtJjB5agEbfB2rMmsMfNWY2nmXWhQOdZBG/cMoQ+QaczSqpFZZ6yZoxzdQbuM3YyhmDmq0WTWKmgvAzbjCjGrzezlqJz7YNDGuh2nNyMQsy/mmAHVyJvlleP0dGTa8TzQMmOaETgak6rRZiaUI3Huc0Gj2vEy1jKjm5GOGX3oB6pxYpZajpagDYM2I2sTM6QaBbP4FSIFbcSVxiwzNGZJF0jQzBo0oh0HWmnlMuOasU3MaDOhHOUrBAsa0Y6zlXYehWyyzMpmNMZMukD4apTMPFcIETS0HTtHO78YmlGLWagag2ZSOYpnSNmO3d8h1f0xbUb+AGlRjTMzpBwjQWPacQQ0koxtxoSYCdUomrUIWtmOszukW7R/yV4IMuUAaRIz2Ky6QsCgVWeIuNI6RbuRSctMP0DomCEXCG+WFzSgHcmVduoR7XJClhnXjOkxC5hZgzZrR3aldYhGk02XWd2Mnpjlm+FB084QdqX1WY91McrNSB0g1phZzLKDprdj92gKmdCMrWJmMFOC5mnHAdAAMlczBmKmmQWCprWjgNbPMyJnkAw/QDwxk83SgzY2WoCsXcxiZmjQ5u1Y3SHdojFk9P1BNaMvZlYz6ArxB41faTe0Xm7+yY3/RqYsM3/M8AvEZmYIWhxt9Utkcn2EyNJjpptFgla0o7LSSrRzL72okM2XGdKMtpjVZilB09uRWWki2pq/b3CykRXLDGxGZ8wOrYImt2ON9naI9NCPZS/W5wdBBjdjOGaVWWrQqHa0oJ276EWczNSMvpj936xB0BLRVojafyHLJMuOWbugkSvtdofoaOtstekmU8mo+wNtxkDMokGD2pG7Qwi0OmrnxWuxDBlBptwflma0x6xJ0OB2vKH9pNBeo7ZUQV7okL0djCyZoxlDMbMFzd6OCWjLqL2KpZElNCMXM68Zc4ZgK41F49TOrdUuZ0EMJmOXGXSABMwygiasNCvaEmqFWIwsrRn5agwHLQWNukTmUWun9kdsFjLq+sgnc8YsO2jcSiPRvs/RFLUme+3PHpPEJmTfITK5GeMxaxm0LLQ3tezL/1yIpZK1i5k7aDjaxAxCE9QyK/KtFFkxiIy7P5LJ5ma2oPHtCK00Eo2OGqN2SmG7vEWMEiNDppMJy0xpRmPM0oMmrzQMbRq1N7U0NgLsVUwIGUqGLrNQzICgZa40Fa2OWq0WYJuA0WKTkPnJgs2oxSwvaGa06uavolap3dgcblOvGxghNg1ZeeM7yPJj1qodYTQmapzahO3ldAbhLuep1wSMFWNCZiH70I7MaNYWrY7aHzWG7VWOo7sUWiTYq5gYsmZkPrP0dvShsVGj1Eq3f+1Op/NtTqdT/SGzR+DFpiGLkjWJGWLmQ3sW0eSozdVoNsJNmH8kMEKMCRlL9pxDBprltSN5h5jRRLWCDYIrP+U3IOYkM94f3phlBA1YaQoaEbVXNZ2NsyM/jgF7FSNCppBhyyw7ZhlBw9E+i2igGuOmzeTzdTGW7HMamT9m5qA575AZmhY1Rm3m9tvH9fv2YKQYFDKEzN6MBjN/OzZAY9QYNl2u+OgKjBRrRfYujaw287cjjfasoEFqE7bSrdIj//uvGgwQ48meMTJ/M0pmGe3oRaOiVqqRbLQbN78EsEKMCtkSZKaYQUFrgCZErVK7sc3cALn5h/9dgYlis5AtTSabBYLGrzQSTYgao1aHrXKr+cj/Pn2AEkwSE1ZZSQYvs3DMOkNj1QA3bigvVmwMsjbtCKCBagwbIld8PAGGiDnJ2jWjJ2hxNDJqvNqErXSr+egP+EmBMWJkyLLIUmIWCpoZTYxaqcawcXB/q1wUmCxWhMxD1iJmrdGQqJUFSakVboBc8fGzxyrFilpEQrYmGdSOrdC4qDFspVvNR3/AXzKYHLKWZEcnmT1oITRFrQ5bwcbB/US4bmBVxBSxBLLEmMXQnrLQCLUbW+UGyNWf8uMHH7GiFgNkT0uQQWZAO6poZT8CaiIbwcd/EAWmihW9aCSzNyNu1h5NiVqtRrNJcH8hXDRYKaaFrAeytJVWo2n9iKnN2Exw80/8bhJTe9FC9phN5giagqb2I6/GsBVuGl310d9lMFWM70UnWdRsCbQyapDanK12w+Y7AwaI6b24FtmiaHzUSLWCzQhXfvI3SUwPWU9khNkCaJLajK1y0+mIz/hGgglii5LZzbCgOdGcaiqbZRgwn1iYLCNmvnZMRbupsWxOuOIxKLCbWD7ZYzMyVztqaEQ/Smpk2Eo2i1z9qV/FiEliRC8mkvnMoitNQaujJqvN2Ag30Y7+8K9flYjVYmLIGLJ3y5GFV9oUTexHVG3OxriB85UBA8WUXrSRHfPIwKD50aSoTdV4Nhdc+RA02E1MDFkbMr9ZIzQwalzYajdYrv7E2eOSYGDIeiFLQNOWGq42ZyPceDzmY79wYLCYvsqWJ3OiOaOmqhVsnBsyX3gwRSwQsmXIKLNsNCpqU7U5W+n2Jco195qC3cQMIUsgi5qhQQuhGdUqNpCO+rTPbrEcsgYxa4lGR22iJrGRboSf9GGfITC6Fidi/ZGloJmixqlVbDLcFwvXHEwXA0K2Jhm80hxoVjWCzQxHPcQnt1g6WY5ZPppNrWAj3QA77tM+sWBGsZ7I1kFzsZkHAxuQLAktplayheGqx3vOE+uAzI+GRQ1Uq9mccMTjPJvF8JCtQ9YEjYvaXE1ns8jRny6AzcTYkHVJhpvJaFjUZDbGTdCTPuEZBgNDhpEtYdYGDVYr2UQ3eJ5FMFSsW7IIWo5axRaCqx/sYxOxVckWQSvUADYHHPUgMthMbCSyRLSAGsmG2bGf+TFLrD8yC5otaqJazca72eejBiaJ+UK2KFkmmkmNYEuAox70g1+sU7KWaHM1jM0NRz+YDFaKjUJGmsFoQTWGzUTHP8SHZDELWVszGu3BiaaoEWyCm6CnfdIHDUwTg8keViCzodmjBqjpbqYhv4Iilhuy5mTZaKoazfahnVcJpor1TxZGs6sxbCE47iHfJ4j1R2ZEA6IGqLFsdjnhkd7bxfCQrUoWRwPUbGwAnvrZABgi1ilZAppPDXDzDfWlfGLdklnRoKgRaiTb+wW8CLBazBKyDsg4tFjUKDWaLQmOeewnr5gxZAuTmdECahxbCI59zKd8sV7IctBQNZ7NLic91FNAbAAyOxoYNY5NdNPx1M9+QsGMIeuJLAnNoqazeecpKDYKWVM1lu1pMS8SbHQxD1qGWh6c9CUyxHokS0Oj1US2IJz80O9wseHIWDS7movNQac/oAXMIbY6mQvNpgawAXjog7zLEuuYLBWNU8PdQsN+9ceNkfFoLrXV2MxgLrFOyJxRc6g1cxO+okvs2L2YN2q8msSWDCd+pcdcsa7IvGhetRw47Us4xUYhE9DcaiqbXw545Md0se7I/GiSGsJmogMf79EtNhRZKzWUjRO0f/rj/YhF0GQ1j5tzlD/HcXNkElpU7XF9sIBYx2QxNZXtcUUvFWxYsSCartYCDvmixy2TiWiAGsSWBod9sWNIbACypdSicPBXuQcxBQ1Rw9nsdraHPgbFhiHLUDOyaXquRzvek1gKmpMta8A/44bIktSOfYNtTExDg9UWd8P/YA+bI0tUO3YItk0xFc2itoCb6U/zsFUyXc3GduzDSwMbWyxfLR/O/PU3Lwag2dWy4Dxf+OEeyFqpRejcX+9exCA1P5sBL/g1Hu5JDEKLqrWeh3sjw9QeRgbbnhiq9jAo2DbFYLWH8cC2K4arPQwFtm0xg9rDKGDbF7OoPQwAdh9iJrWHvsHuR8ymtrCb5Q92uLd5eOjOzfZHOtzjPFinG657FfOxNYBz/BkO9z0PrlmPaxfzq8XoAl9zBwuzmfDCX6eLv63/ASQYwi1nBzYcAAAAAElFTkSuQmCC";
var PHONE_WAVES = "data:image/png;base64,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";
var TV_WAVES = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABaAAAAIcCAMAAAA30fl6AAAASFBMVEUAAADq9v/q9v/q9v/q9v8rf8Qrf8Qrf8Qrf8SLu+JbndO62PAkbbQndrwcWqMgY6sWSIsZUZcSP34PNnIOMGgNK14KH0oLJVRhCIA4AAAAGHRSTlMAQIC//4C//0D////////////////////2UQFLAAAVlklEQVR42u3dbVfbWLKAUWFiXoKEIXGm//8/nZWQTpMEGyHrparO3h/7zppZ1z56KJUE3XUAhLTzEQAINAACDSDQAAg0gEADINAACDSAQAMg0AACDYBAAyDQAAINgEADCDQAAg0g0AAINAACDSDQAAg0gEADINAACDSAQAMg0AACDYBAAwg0AAINgEADCDQAAg0g0AAINAACDSDQAAg0gEADINAAAg2AQAMg0AACDYBAAwg0AAINgEADCDQAAg0g0AAINAACDSDQAAg0gEADINAAAg2AQAMg0AACDYBAAwg0AAINgEADCDQAAg0g0AAINIBAAyDQAAg0gEADINAAAg2AQAMQx9Xuh+tPf3r557srHxHA2kP7W1V+m04DrJXmsWX+s9M+O4ClXO12ny5yrdIACwzOn2ZybeMBMN/k/GlmJmmAGeJ8/WkRBmmAEHuNE4O0RgOEWGxoNECWOv9stI8bIGCdf+6jfegA71u7zj8bbdUBcH54vv60FWM0wJnhebs820YHtP/l5vbFf/9k7+OBNYfn3aft2XQEyfLtODff/7N3PjMou9uQ6CjuRof5rVD7/GCh3canQCR6kzTf3F7uRqahdJ4lev04z9FmlYYm8izReeOs0lA+zxKdOs6/iDSUzLNEL17n23WINKya5/sfPv92GX5++YcSrc4iDZvk+f7+/v2L8f7+/sGvrqjzX5H2tjSM9sH3nv+cmN/zebZKS3SBOms0LJTnhw+2+fUwbc8RK883txu7seyA91wvH+dfkX6Q6CD2tyFoNJwzdvl8cZx/rTvsOQzPGt3qXPDbX9s6/yz5RdubsN26df53kDZEG541uqkqXzoSNPk3E8ctn2eu8yxztCG6UJ5fGu2ZYb0btf1+gdPWTqrHjM8Pn5e6Ii9stCG6Up6911GtzDcr3HbV7vTVmKeCy37EFz0zvHYdlMrzS6N9R+nXGSs/36ja6etNVht/jdEPhmh5tuowNs/Q6Uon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";
var PANEL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAA1BMVEUHDSQrmLHDAAAAAXRSTlO4hVzj2AAAAAxJREFUeNpjYGBCgQAAgAAPRKCaagAAAABJRU5ErkJggg==";

// src/ui/momentosArt.js
var VEIL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAA1BMVEX///+nxBvIAAAAAXRSTlMkfOU8twAAAAxJREFUeNpjYGBCgQAAgAAPRKCaagAAAABJRU5ErkJggg==";
var CLEAR = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAA1BMVEUAAACnej3aAAAAAXRSTlMAQObYZgAAAAxJREFUeNpjYGBCgQAAgAAPRKCaagAAAABJRU5ErkJggg==";
var ART = {
  manana: { "bg": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAA1BMVEULIUhftw56AAAAAXRSTlP/beQ36wAAAAxJREFUeNpjYGBCgQAAgAAPRKCaagAAAABJRU5ErkJggg==", "sky": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAEACAMAAAAa+/QWAAADAFBMVEXwoDzvoD3tnz7snz7rnz/qnkDonkHnnkLmnUPlnUPjnUTinEXhnEbgm0fem0jdm0jcmknbmkrZmkvYmUzXmU3VmU3UmE7TmE/SmFDQl1HPl1LOl1LNllPLllTKllXJlVbIlVbGlFfFlFjElFnDk1rBk1vAk1u/kly+kl28kl67kV+6kWC4kWC3kGG2kGK1kGOzj2Syj2Wxj2WwjmaujmetjWisjWmrjWmpjGqojGunjGymi22ki26ji26iim+ginCfinGeiXKdiXObiXOaiHSZiHWYiHaWh3eVh3iUhniThnmRhnqQhXuPhXyOhX2MhH2LhH6KhH+Jg4CHg4GGg4GFgoKDgoOCgoSBgYWAgYZ+gYZ9gId8gIh7gIl5f4p4f4t3fot2fox0fo1zfY5yfY9xfZBvfJBufJFtfJJre5Nqe5Rpe5RoepVmepZlepdkeZhjeZlheZlgeJpfeJted5xcd51bd55adp5Zdp9XdqBWdaFVdaJUdaNSdKNRdKRQdKVOc6ZNc6dMc6hLcqhJcqlIcqpHcatGcaxEcKxDcK1CcK5Bb68/b7A/bq8+bq4+ba49bK09bKw8a6s8aqo7aqk7aag7aKc6aKY6Z6U5ZqQ5ZqQ4ZaM4ZKI3ZKE3Y6A3Yp82Yp42YZ01YJw1YJs0X5o0XpozXZkzXZgyXJcyW5YyW5UxWpQxWZMwWZIwWJEvV5EvV5AuVo8uVY4tVY0tVIwtU4ssU4osUokrUYgrUYcqUIcqT4YpT4UpToQoTYMoTYIoTIEnS4AnSn8mSn4mSX0lSH0lSHwkR3skRnojRnkjRXgjRHciRHYiQ3UhQnQhQnQgQXMgQHIfQHEfP3AePm8ePm4ePW0dPGwdPGscO2ocOmobOWkbOWgaOGcaN2YaN2UZNmQZNWMYNWIYNGEXM2AXM2AWMl8WMV4VMV0VMFwVL1sUL1oULlkTLVgTLVcSLFcSK1YRK1URKlQQKVMQKFIQKFEPJ1APJk8OJk4OJU0NJE0NJEwMI0sMIkoLIkkLIUh5WCRtAAABAHRSTlP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////fvXoqAAAA6NJREFUeNrtwQMCAAgAA6Cdbdu2bdu2bdu2bdu2bdu2jYesSoBeAwC1MiBQKwMBtTIwUCuDALUyKFArgwG1MjhQK0MAtTIkUCtDAbUyNFArwwC1MixQK8MBtTI8UCsjALUyIlArIwG1MjJQK6MAtTIqUCujAbUyOlArYwC1MiZQK2MBtTI2UCvjALUyLlAr4wG1Mj5QKxMAtTIhUCsTAbUyMVArkwC1MilQK5MBtTI5UCtTALUyJVArUwG1MjVQK9MAtTItUCvTAbUyPVArMwC1MiNQKzMBtTIzUCuzALUyK1ArswG1MjtQK3MAtTInUCtzAbUyN1Ar8wC1Mi9QK/MBtTI/UCsLALWyIFArCwG1sjBQK4sAtbIoUCuLAbWyOFArSwC1siRQK0sBtbI0UCvLALWyLFArywG1sjxQKysAtbIiUCsrAbWyMlArqwC1sipQK6sBtbI6UCtrALWyJlArawG1sjZQK+sAtbIuUCvrAbWyPlArGwC1siFQKxsBtbIxUCubALWyKVArmwG1sjlQK1sAtbIlUCtbAbWyNVAr2wC1si1QK9sBtbI9UCs7ALWyI1ArOwG1sjNQK7sAtbIrUCu7AbWyO1ArewC1sidQK3sBtbI3UCv7ALWyL1Ar+wG1sj9QKwcAtXIgUCsHAbVyMFArhwC1cihQK4cBtXI4UCtHALVyJFArRwG1cjRQK8cAtXIsUCvHAbVyPFArJwC1ciJQKycBtXIyUCunALVyKlArpwG1cjpQK2cAtXImUCtnAbVyNlAr5wC1ci5QK+cBtXI+UCsXALVyIVArFwG1cjFQK5cAtXIpUCuXAbVyOVArVwC1ciVQK1cBtXI1UCvXALVyLVAr1wG1cj1QKzcAtXIjUCs3AbVyM1ArtwC1citQK7cBtXI7UCt3ALVyJ1ArdwG1cjdQK/cAtXIvUCv3AbVyP1ArDwC18iBQKw8BtfIwUCuPALXyKFArjwG18jhQK08AtfIkUCtPAbXyNFArzwC18ixQK88BtfI8UCsvALXyIlArLwG18jJQK68AtfIqUCuvAbXyOlArbwC18iZQK28BtfI2UCvvALXyLlAr7wG18j5QKx8AtfIhUCsfAbXyMVArnwC18ilQK58BtfI5UCtfALXyJVArXwG18jVQK98AtfItUCvfAbXyPVArPwC18iNQKz8BtfIzUCu/ALXyK1ArvwG18jtQK38AtfInUCt/AbXyN1Ar/wC18i9QK/8Btf4HW3Ed4/WI0HYAAAAASUVORK5CYII=", "scrim": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAEACAMAAAAa+/QWAAAB9VBMVEULIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUgLIUiWtPIGAAAAp3RSTlMAAQMEBQcICgsNDhARExQWFxgaGx0eICEjJCYnKSorLS4wMTM0Njc5Ojs9PkBBQ0RGR0lKTE1OUFFTVFZXWVpcXV9gYWNkZmdpamxtb3Byc3R2d3l6fH1/gIKDhIaHiYqMjY+QkpOVlpeZmpydn6Cio6WmqKmqrK2vsLKztba4ubu8vb/AwsPFxsjJy8zNz9DS09XW2Nnb3N7f4OLj5ebo6evs7u/x8sMhDzsAAAM/SURBVHja7dTnGggEAIXhE5FRNKSkYaSkkJaQZFNWGrIpu02oJJF2SiKjpCHX6TZ6nvO+l/D9+BKg1gAJwAAAAwAMADAAwAAAAwAMADAAwAAAAwAMADAAwAAAAwAMADAAwAAAAwAMADAAwAAAAwAMADAAwAAAAwAMADAAwAAAAwAMADAAwAAAAwAMADAAMADAAAADAAwAMADAAAADAAwAMADAAAADAAwAMADAAAADAAwAMADAAAADAAwAMADAAAADAAwAMADAAAADAAwAMADAAAADAAwAMADAAAADAAwAMAAwAMAAAAMADAAwAMAAAAMADAAwAMAAAAMADAAwAMAAAAMA/qduAGplAFArA4FauRGolUFArQwGauUmoFaGALUyFKiVYUCtDAdq5WagVm4BamUEUCsjgVq5FaiV24BauR2olTuAWhkF1MqdQK2MBmrlLqBW7gZqZQxQK/cAtTIWqJV7gVq5D6iV+4FaeQColXFArYwHamUCUCsTgVp5EKiVSUCtPATUysNArUwGauURoFamALXyKFArjwG1MhWolWlArUwHauVxoFZmALXyBFArTwK18hRQK08DtfIMUCszgVp5FqiVWUCtzAZqZQ5QK88BtTIXqJXngVqZB9TKC0CtzAdqZQFQKwuBWlkE1MpioFaWALWyFKiVZUCtLAdq5UWgVl4CamUFUCsrgVpZBdTKaqBW1gC18jJQK2uBWnkFqJVXgVp5DaiV14FaWQfUyhtArawHamUDUCsbgVrZBNTKZqBWtgC1shWolW1ArWwHauVNoFbeAmplB1ArO4Fa2QXUym6gVvYAtbIXqJV9QK28DdTKO0CtvAvUyntArbwP1MoHQK18CNTKfqBWDgC18hFQKweBWjkE1MphoFY+BmrlE6BWPgVq5QhQK58BtXIUqJXPgVo5BtTKF0CtHAdq5QRQK18CtXISqJWvgFr5GqiVb4Ba+Raole+AWvkeqJUfgFr5EaiVU0Ct/ATUys9ArZwGauUXoFbOALXyK1ArZ4FaOQfUym9ArZwHauUCUCsXgVq5BNTK70Ct/AHUymWgVv4EauUKUCt/AbXyN1Ar/wC18i9QK1eBWvkPqJVrQK3rPxahW2BBT8oAAAAASUVORK5CYII=", "deco": "data:image/png;base64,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" },
  tarde: { "bg": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAA1BMVEUUGkB6pI09AAAAAXRSTlP/beQ36wAAAAxJREFUeNpjYGBCgQAAgAAPRKCaagAAAABJRU5ErkJggg==", "sky": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAEACAMAAAAa+/QWAAADAFBMVEXCUC/BUC/BUDDATzC/TzG+TzG+TzK9TzK8TzO8TjO7TjO6TjS6TjS5TjW4TTW3TTa3TTa2TTa1TTe1TTe0TDizTDizTDmyTDmxTDqwSzqwSzqvSzuuSzuuSzytSzysSj2rSj2rSj6qSj6pSj6pST+oST+nSUCnSUCmSUGlSUGkSEGkSEKjSEKiSEOiSEOhR0SgR0SgR0WfR0WeR0WdR0adRkacRkebRkebRkiaRkiZRUiZRUmYRUmXRUqWRUqWREuVREuUREyUREyTREySRE2RQ02RQ06QQ06PQ0+PQ0+OQlCNQlCNQlCMQlGLQlGKQlKKQVKJQVOIQVOIQVOHQVSGQFSGQFWFQFWEQFaDQFaDQFeCP1eBP1eBP1iAP1h/P1l+Pll+Plp9Plp8Plt8Plt7Plt6PVx6PVx5PV14PV13PV53PF52PF51PF91PF90PGBzPGBzO2FyO2FxO2JwO2JwO2JvOmNuOmNuOmRtOmRsOmVsOmVrOWVqOWZpOWZpOWdoOWdnOGhnOGhmOGllOGlkOGlkOGpjN2piN2tiN2thN2xgN2xgNm1fNm1eNm1dNm5dNm5cNm9bNW9bNXBaNXBZNXBZNG9YNG9XNG5XNG5WM21VM21VM2xUM2xTMmtTMmtSMmtRMmpRMWpQMWlPMWlPMWhOMGhOMGdNMGdMMGdML2ZLL2ZKL2VKL2VJLmRILmRILmNHLmNGLWNGLWJFLWJELWFELGFDLGBCLGBCLF9BK19AK15AK14/K14+Kl0+Kl09Klw9Klw8KVs7KVs7KVo6KVo5KFo5KFk4KFk3KFg3J1g2J1c1J1c1J1Y0JlYzJlYzJlUyJlUxJVQxJVQwJVMvJVMvJFIuJFItJFEtJFEsI1EsI1ArI1AqI08qIk8pIk4oIk4oIk0nIU0mIU0mIUwlIUwkIEskIEsjIEoiIEoiH0khH0kgH0kgH0gfHkgeHkceHkcdHkYcHUYcHUUbHUUbHUQaHEQZHEQZHEMYHEMXG0IXG0IWG0EVG0EVGkAUGkB2zgxWAAABAHRSTlP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////fvXoqAAAA6NJREFUeNrtwQMCAAgAA6Cdbdu2bdu2bdu2bdu2bdu2jYesSoBeAwC1MiBQKwMBtTIwUCuDALUyKFArgwG1MjhQK0MAtTIkUCtDAbUyNFArwwC1MixQK8MBtTI8UCsjALUyIlArIwG1MjJQK6MAtTIqUCujAbUyOlArYwC1MiZQK2MBtTI2UCvjALUyLlAr4wG1Mj5QKxMAtTIhUCsTAbUyMVArkwC1MilQK5MBtTI5UCtTALUyJVArUwG1MjVQK9MAtTItUCvTAbUyPVArMwC1MiNQKzMBtTIzUCuzALUyK1ArswG1MjtQK3MAtTInUCtzAbUyN1Ar8wC1Mi9QK/MBtTI/UCsLALWyIFArCwG1sjBQK4sAtbIoUCuLAbWyOFArSwC1siRQK0sBtbI0UCvLALWyLFArywG1sjxQKysAtbIiUCsrAbWyMlArqwC1sipQK6sBtbI6UCtrALWyJlArawG1sjZQK+sAtbIuUCvrAbWyPlArGwC1siFQKxsBtbIxUCubALWyKVArmwG1sjlQK1sAtbIlUCtbAbWyNVAr2wC1si1QK9sBtbI9UCs7ALWyI1ArOwG1sjNQK7sAtbIrUCu7AbWyO1ArewC1sidQK3sBtbI3UCv7ALWyL1Ar+wG1sj9QKwcAtXIgUCsHAbVyMFArhwC1cihQK4cBtXI4UCtHALVyJFArRwG1cjRQK8cAtXIsUCvHAbVyPFArJwC1ciJQKycBtXIyUCunALVyKlArpwG1cjpQK2cAtXImUCtnAbVyNlAr5wC1ci5QK+cBtXI+UCsXALVyIVArFwG1cjFQK5cAtXIpUCuXAbVyOVArVwC1ciVQK1cBtXI1UCvXALVyLVAr1wG1cj1QKzcAtXIjUCs3AbVyM1ArtwC1citQK7cBtXI7UCt3ALVyJ1ArdwG1cjdQK/cAtXIvUCv3AbVyP1ArDwC18iBQKw8BtfIwUCuPALXyKFArjwG18jhQK08AtfIkUCtPAbXyNFArzwC18ixQK88BtfI8UCsvALXyIlArLwG18jJQK68AtfIqUCuvAbXyOlArbwC18iZQK28BtfI2UCvvALXyLlAr7wG18j5QKx8AtfIhUCsfAbXyMVArnwC18ilQK58BtfI5UCtfALXyJVArXwG18jVQK98AtfItUCvfAbXyPVArPwC18iNQKz8BtfIzUCu/ALXyK1ArvwG18jtQK38AtfInUCt/AbXyN1Ar/wC18i9QK/8Btf4HW3Ed4/WI0HYAAAAASUVORK5CYII=", "scrim": "data:image/png;base64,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", "deco": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAbgAAAFoCAMAAAASKh6uAAAARVBMVEUAAAD/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/ejz/g0T/hkf/iUn/ikoPig0cAAAAF3RSTlMABAgMEBQYHCAkKCwwNDg8QERIdqPR/69D32cAABD7SURBVHja7d3pctvIDgVgW963G8ci9f6PemsmE1tkY280SXQDvyVKla/OadCxpZubnJBzyn+ChMtJuJwcr7kVTf47BQNLwPBkyRfbLPUim6VeaLTEi6yWdmHREi+yWtrFVUu7uGppF5gt6aKqpV1gtqSLqpZ2gdmSLixb0oVlS7qoamnXjO0kmKQ7kNvJMCm3L9upapJuD7aT0yTdhmwn50m6DdhOjSbpGrqdGk/KtWA7bTJJ58t22nCSzsvttPmkXEi2pKt3O+04KReSLemsbqdDTMqFZEs6pZvtn/iOnYZ06WZgu1NOE7pka0lm5hubzpftzmF86cZ12xRNjTeonBvbXYNJutZud80m5Wxu+6rJ7QaTc2C722Qc6DJum6sJ7YYJXSg2F7oh3PzU7tnxsxtArs7NSczgN7pcY7Z78zSmG9mtHZoUr0JuWLfmaEI8q1zHbva03TuPPXWdwrWI232j8Q7diG7bq3F2BrlO3dqwPTCzJd1obja1B9XY7JRy6cawPRhHT6eT69BNzeaOxuI50A3kpmN7cBonuk7g/NzaqlF2lXKjuCnYHhqMA10HcF5uW6nhdhVy47oZ1B6ZMdiZ5UZwc2B7VEw7utBwjdx8zCR6TnJDuonZHqumho6V6wbOne3RZZrRpVtDNcKuWm40NwkbbvBEjs6OpyPlxnYTqz0pRmxXJdfHYtKU7ckwTen6gXNyc0Ij8BzlhnXj2Z4cRksnlxvGTcn25Da1dIhcugFsKMIzOVI7F7nwcAY3ms1CxvMp6GRyQ7iRcWPZng2jpaNDFxjOz03H9lwxFXQCubHd2qlJ7KrkQsN5uonUXsgR2XnJdRc4yk3MpiWj+Ux0nFznbrK4MWwv6pHTyUPXD1yVGxq3ajQETxY6udwwbrK4ealBdvrQUXJdFaXUTcQGUrwSw9uJ6IRyPQWu0o1WexUObecnN7SblO1VOXo6vdxwbixbJRqCp6KTyPUKp3JD2V6rRkKnlYsCt4UbxgZZvBHD2oF0VrmQcFY3Jm6k2ptwSDt56Fi50d1EbG/KUdKZ5PooSnwxkbr5qXF2BjloQek8cJAbHTcHNBBPGDqJ3OHhNnNTsL2jY6GrkOsBrtINZlOQkXw0nV1uWLcybgTbu2okdGXolHK9wWndoLjVoMF4otBp5I4MVxs4wI2oSYStAPlAh7YjQlfWJSi3ilwwOB+3oiZhNikZzkfT4XUpkIseuBq3Mm4Y24dqWDq+Lnm5Tg84jRsYN7NaYScKnV6u+8DJ3URq/0NHZGeRCwXX3K2oSYhNaobpUXTrutTKdbSZWNyouGnRIDxF6JRyoeHc3Eo2IxqAx4fOJDdW4Dg3nu0XOgo6Rq57uEq3oiZLNqEZoofTrevSIJdueNyUaACeOHR6ue7grG5rNqMaaoeFTi13YDjfwKncSra1yScyuN2KTiWHR64POKvbG+yGsH2yQ9MhdWmTG6UoSTckbjo0CE8WOlCOK8teA2d3A9g+lYPT1cgtIxcEzhq4ZVFSbijbp2kYOkqOL8tjwlUEzuIGxo1g+40MTweGzizXQeCkRcm7reMmNEP14NCJ5ciyjBk4XVEuDjjIDY6bVg2yo0IHyYHHHBi5ngMHFSXrBrL9Vg1BJ5TDyvIqch3B1bkt40aofYFD2EGhq5a7C9+UwqJcHHAaN94M1tPLEcccUJbdBw444FC3gg1CO5+naZ7ny38zz/M0nc8QHkLHyNHH3FHhHAJHbJRKt1LtPH2DrWeezqVdhRy3WY4ROOCAw9yAuLFoBR4aOkzulZPrAc7q9oK40XH7q3YRztqOCF0p9yKX67UpmaLk3BZscrWF3ZpOLtcHXAu3N9htHbc/bPNFPfOCDq9LzTG3kusajj7gULfruFnYfujg0MFy6DEXAE67mlQV5dVeArrVsBV0gNwHLCeNXJeBc3CrZVvTOch1CMcHjjrgFm5XcZsu1TOVoVvLIcccG7mhA0e51cbtKnRiOU3keg+cxc0pbkXoDHJ45ALDaQOncPOJWxE6oZwocgeHUzWlOXBrt+niOhMoVxO5Y8E5NSW9mezgZpWjI9dRU0oCJ3GbL+4zi+XEkYvflOwPTcDAwW5fbdz+yH3hcnzkivWk69VEtJks3c5N3K5XFFFZYpHrEU4aONztdzu3P3K/aTlN5GLBKVcTPHDbu3Fy6shFPeLqAwcdcA3drjaU9TFnilxnTVkRuNZuhVxd5HpvSvRWYHs3XA6/JegfjmxKbDNZuk2X5jOVcuh+wnRlX0cc1ZRcUW7g9q+coCwlXRkcDmzKZ7QpiaI8XzaZM1OW/HpyMDj3pnzBmhIpynkbuJkoS249WXRlTDhpUwoD97VRUV4fc6rIAV05QFNKAne+bDZnXeSwruwDjm/KxWpSBm7eDm7GI8etJ9ddGQeOP+JUTbn9Rolvlpau7O+IA5sSCdz2RVmUJRs5pCtDw+FHHNSUSOC2LUq4LJHIIV15cLj6I45dTfYJHBA5fj0pDrnujjhtU24fuFXkjF0ZEY4/4lRNuXngviNX05WR4ZgjDtgpjxE4LnLEXnk0uLrdhD3iiqbcOXBE5NCuXB9y/ewmzBGHribzHnAzv54wh1yXcC8E3LopdwncMnJEV+KHXL+7CXIzsG7KaR+4iepK9oYgNtyDFA7eKf9bTS47zXo9ofbKTuGoH1QetSl1XQn9uLIzONERd4CmlHQlfch1C8cdcTs3Jd6VwkOum9s42xF33g/uXHfIdXs3IDvipv3gJtshFwyu5m4Abcq97r6Je/AR4FQ/8DreESc45Mgfeo26VO5+xOGHnGytHHupnPaEm6rWyv7hqN1k3hNurtpOxoO73k0ul30PuYrtZGC4nY841SFXwp1ucnKiJW7aN3FTJi5nrMTN+yZuzsQNOAmXE68qL5cj3MhlVWZV5iRcTsLlJFzC5SRcTt7H5Y+8crIqc7Iq8//jsipzQiYuf+ckJxOXv56Xv56XvxAbGi5/BT0UXP7RRxC4/DOrMHD5h40R4PJPifOP9/OP93tYK/PjMsKtlfkBNYeCy4+ECgSXH8LW6/1AfuxhqPuB/KDReHD50b6RbuQe88O0e9pO8uPr420n+YURR4PLr2jJL0XKL0XadTvJryELBpdf/NfTIZdftRn/kMsvtz06XH6ddA+HXH6B+3HhDF3JRG6rsvxblNLAYU15GLiWXclHbruyLItSEDigKaPDcV2JrSeA3LTPRrkMHLWaxIGr60p0PcHKctrugIOKUria9AYnXE+osmx/zAEH3LIoxatJLLjKrmTLsrUc5rYqSlFTHgfO55Aj1xN0P9lGbuWGbSb0ahIDzqMr5ZH7Z7VsKDf/XShdAhcLzjdy28rRburA3fcDp4ocesy1kvvH7Yt2UwXuQHDKQw7rSj5yYFl+y7U55/453+ADDixKNnBHh7N3ZRG5VyZy323ZQu57L4Hd4FsBIHA/TRkYTrKeEJEj5KZm992sGxa4oimPBGftSlXk9pCzudGBOzpc7Xoi208KOc8V5WctWbjJNhM0cJHhmPVEE7lCzi9005fWjQ9cL3DSyInl/EJ3FTeLGx64Q8E1iVy5nwjlPEJ3FTeBG7OZdAhnjhwgd1WXtaH7N27LmizcrIGLBydZTzzkqumu2TzcjgznFrlHDA4+5mC5KroFG+SGHHAAHOjWNxwaOUbuOnQmuj9s67iRbsrABYBrIvcOy4Gh+zor15RpwbaKW+FmKsqjwTWNnEpuSaew+0+tYFO49QpXGblSDq7Lb7pvO7Yz57XaD1tZk4CbInAR4GyRkx1zgFwZur90JN432hUbFbeFG1uUh4drFTmb3BXdt93X+TxN8/wNOM/zNJ2/0a7Uirhp3LjAhYBTRk56zAFyJd213Q8eMr9BtSUb50YX5XHh/COHH3MyuQUdqrd60KfeDSpKPHB3HcFVyi3rckG3tmPmE2Bb1GS9WxA4siulZSmVg+k+TWorNqkbX5R3x4PzjBxxzC3llnWJ0H1q1dZsi5oE3YQbZRw47SlHlSUltw5dYYfrFQ/8uQYUN4EbGbgDwukjVycH1iVFJ5qCDaxJu1sUOJ+yJOVwul92NZiNdBMVZSdwROQMchDdL5Pamq3KbRm4I8L5RA4uS0QOCd3S7pcO7dfPVWA20o0oyp7gzHJc6FZ0hN76cQUbEjej2yHh2pSlTA6gK+z4+R/KpnNDi7JDOLNcQWe1A9QKNrvboeG2lUNDt6CT4S2e8PHBxc3uFhquVk4QupUdpbd64MeHOG4Wt4PCtYocKyegEw3FxrkNAOcnB9Bd230Y0b7VALY6t1BwTORMckTolnQyvOUz3t/5uBndjgrXXk4UurUdpbd+5Pu7Im5qt+hwfFkq5K7oKDvJgGo/bBq3YHB+kePloNAt6N7NatdsZdwq3I4LZ9pPlHJ06BZ0Urzlc95EcbO4RYNzkiNCt6Bb2ZF8xUPfaLYybhq3001ncvekHFGXGF1pJ5o3jg2vSdhtCXfqDk4tB4VubfdWg/Z2fd0XviYlbseGayxHhq6gk+IVTwPZiJoUunUBVyuH0JV2JB/06FearcLt0HDbyWno5MOx1bhFhGPLkpOjQ7eks+KtLvIii5vILQCcQ+TEctd0tXa4Gh03xA0K3MHhNpCT0cnxiidybDa3mHBmOSZ0C7rSjuGDHv8Cs3Fx492ODreJHEoH2snnhWczu3ULp5PD6V581BA2tVscOH85nm5t91KJdq0mYBO5HR+uqZyYTo5XPpNnM7jFhWsgt6AD7Bg+8AnPGFulWwA4ReTEcjI62E4xz3o2qVsEOCc5NHQU3bOXGsqGx410iwxXJ4eGrrB7rkZ7Xr2AKG60Wwi4GjlZXXJ0GrzyuTibvCbXbjHgNGVJysnpADuWD3zKk4mNdYsN5ypX0MF2qnmi2KrcgsA1k1vS+drRais2rVsUOEc5JZ0ND7iMnE3iFgauTo4MHU+n0oOfT7LRcQPd4sNZ5Bg6xI7lQ5/2qGATut3epBxEh9up55Fhs7kFgquV09I9tlBTs2FukeCc5QR0dXjA5Rg2hVsfcF5yoN2jE9oj8HJ2t1Bwysj50enw4Cu4sUWE85eD6BA73g9/3gPPpnQLBucgJ6Ij7PTzYGOj3aLBtZCD6R4aqhVserd+4BrQ1eJhV3VgiwfnIyens+Lh15Ow8W7x4FrJUXY6Peo6wMva3ALCGeQ86CR83PPr2BZuEeG85CA61s4+90I2mVtIODc5kO5+KzWYTegWE84ip6G730BNybZ2CwrnKIfQ3bdVQ9jkblHhTHJKuno89MJattItLBwlp6fD7e7d0TA1FVtgOGc5gk6tR17qzsctMJxRDqej7SR+7AXuDGywW2Q4Uq4RXdU4ssWGM8sRdHfbq1FsqFtsOLscReePR77YyeQWHI6WuzXLedoxL2RjCw9XIcfa3TVHo9NGuoWHq5Jj6Wrw+GufKtziwzFy9XQGPdFFq9g6cKuVk9EJ/eTXOqUbK8fSKex85lTJ1okbL3csumq2btw8QreVneCNDMTmEroN7E4ObJ25CeREdKd91Xi27tzc5NrYCV96RDdPOl888YsOyiaSk9P54Cle7nZcN5Gchq4OT/VCt0O7taCz8KlfYHg2oZyeTuhnu+5tuonljHQt5jbdItIlm15ufzvp+7wZZyLQJVuN3F528vd3M9ocmS7ZfOS2tdO8r5sx5/Z4drfJ5k93eyi1kdnUcg3x1G/kZvS5vd0dz/AWbnJMdH54phdPsxq6aj3rq6aXA51Rr+Ll0spNTgFY/yop1YCu/aRSRLv0CUmXNiHp0iUkXZpEtEuNkHTW9/9/UCPT6shgJ9sAAAAASUVORK5CYII=" },
  noche: { "bg": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAA1BMVEUHDSQrmLHDAAAAAXRSTlP/beQ36wAAAAxJREFUeNpjYGBCgQAAgAAPRKCaagAAAABJRU5ErkJggg==", "sky": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAEACAMAAAAa+/QWAAADAFBMVEUbP4YbP4YbP4UbPoUbPoQbPoQbPoQaPoMaPYMaPYMaPYIaPYIaPYEaPIEaPIEaPIAaPIAaPH8aO38aO38ZO34ZO34ZO34ZOn0ZOn0ZOnwZOnwZOnwZOnsZOXsZOXoZOXoYOXoYOXkYOHkYOHkYOHgYOHgYOHcYN3cYN3cYN3YYN3YYN3UYNnUXNnUXNnQXNnQXNnQXNXMXNXMXNXIXNXIXNXIXNHEXNHEXNHAXNHAWNHAWM28WM28WM28WM24WM24WMm0WMm0WMm0WMmwWMmwWMWsWMWsVMWsVMWoVMWoVMGoVMGkVMGkVMGgVMGgVMGgVL2cVL2cVL2YUL2YUL2YULmUULmUULmUULmQULmQULWMULWMULWMULWIULWIULGETLGETLGETLGATLGATK2ATK18TK18TK14TK14TKl4TKl0TKl0TKlwSKlwSKVwSKVsSKVsSKVsSKVoSKFoSKFkSKFkSKFkSKFgSJ1gSJ1cRJ1cRJ1cRJ1YRJlYRJlYRJlURJlURJlQRJlQRJVQRJVMRJVMQJVMQJVIQJFIQJFEQJFEQJFEQJFAQI1AQI08QI08QI08QI04QIk4PIk4PIk0PIk0PIkwPIUwPIUwPIUsPIUsPIUoPIEoPIEoPIEkPIEkOIEkOH0gOH0gOH0cOH0cOH0cOHkYOHkYOHkUOHkUOHkUOHUQOHUQNHUQNHUMNHUMNHEINHEINHEINHEENHEENHEANG0ANG0ANGz8MGz8MGz8MGj4MGj4MGj0MGj0MGj0MGTwMGTwMGTsMGTsMGTsMGDoLGDoLGDoLGDkLGDkLFzgLFzgLFzgLFzcLFzcLFjYLFjYLFjYLFjUKFjUKFTUKFTQKFTQKFTMKFTMKFDMKFDIKFDIKFDEKFDEKEzEKEzAJEzAJEzAJEy8JEi8JEi4JEi4JEi4JEi0JEi0JESwJESwJESwIESsIESsIECsIECoIECoIECkIECkIDykIDygIDygIDycIDycIDicHDiYHDiYHDiYHDiUHDSUHDSQHDSSfj7gLAAABAHRSTlP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////fvXoqAAAA6NJREFUeNrtwQMCAAgAA6Cdbdu2bdu2bdu2bdu2bdu2jYesSoBeAwC1MiBQKwMBtTIwUCuDALUyKFArgwG1MjhQK0MAtTIkUCtDAbUyNFArwwC1MixQK8MBtTI8UCsjALUyIlArIwG1MjJQK6MAtTIqUCujAbUyOlArYwC1MiZQK2MBtTI2UCvjALUyLlAr4wG1Mj5QKxMAtTIhUCsTAbUyMVArkwC1MilQK5MBtTI5UCtTALUyJVArUwG1MjVQK9MAtTItUCvTAbUyPVArMwC1MiNQKzMBtTIzUCuzALUyK1ArswG1MjtQK3MAtTInUCtzAbUyN1Ar8wC1Mi9QK/MBtTI/UCsLALWyIFArCwG1sjBQK4sAtbIoUCuLAbWyOFArSwC1siRQK0sBtbI0UCvLALWyLFArywG1sjxQKysAtbIiUCsrAbWyMlArqwC1sipQK6sBtbI6UCtrALWyJlArawG1sjZQK+sAtbIuUCvrAbWyPlArGwC1siFQKxsBtbIxUCubALWyKVArmwG1sjlQK1sAtbIlUCtbAbWyNVAr2wC1si1QK9sBtbI9UCs7ALWyI1ArOwG1sjNQK7sAtbIrUCu7AbWyO1ArewC1sidQK3sBtbI3UCv7ALWyL1Ar+wG1sj9QKwcAtXIgUCsHAbVyMFArhwC1cihQK4cBtXI4UCtHALVyJFArRwG1cjRQK8cAtXIsUCvHAbVyPFArJwC1ciJQKycBtXIyUCunALVyKlArpwG1cjpQK2cAtXImUCtnAbVyNlAr5wC1ci5QK+cBtXI+UCsXALVyIVArFwG1cjFQK5cAtXIpUCuXAbVyOVArVwC1ciVQK1cBtXI1UCvXALVyLVAr1wG1cj1QKzcAtXIjUCs3AbVyM1ArtwC1citQK7cBtXI7UCt3ALVyJ1ArdwG1cjdQK/cAtXIvUCv3AbVyP1ArDwC18iBQKw8BtfIwUCuPALXyKFArjwG18jhQK08AtfIkUCtPAbXyNFArzwC18ixQK88BtfI8UCsvALXyIlArLwG18jJQK68AtfIqUCuvAbXyOlArbwC18iZQK28BtfI2UCvvALXyLlAr7wG18j5QKx8AtfIhUCsfAbXyMVArnwC18ilQK58BtfI5UCtfALXyJVArXwG18jVQK98AtfItUCvfAbXyPVArPwC18iNQKz8BtfIzUCu/ALXyK1ArvwG18jtQK38AtfInUCt/AbXyN1Ar/wC18i9QK/8Btf4HW3Ed4/WI0HYAAAAASUVORK5CYII=", "scrim": "data:image/png;base64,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", "deco": "data:image/png;base64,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" },
  trasnocho: { "bg": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAA1BMVEUFBA27bEaIAAAAAXRSTlP/beQ36wAAAAxJREFUeNpjYGBCgQAAgAAPRKCaagAAAABJRU5ErkJggg==", "sky": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAEACAMAAAAa+/QWAAADAFBMVEUqFFAqFFAqFE8qFE8pFE8pFE8pFE4pFE4pE04pE04pE00oE00oE00oE00oE0woE0woE0woE0wnE0snE0snE0snE0onE0onE0onEkomEkkmEkkmEkkmEkkmEkgmEkgmEkglEkglEkclEkclEkclEkclEkYkEkYkEkYkEUUkEUUkEUUkEUUkEUQjEUQjEUQjEUQjEUMjEUMjEUMjEUMiEUIiEUIiEUIiEUIiEEEiEEEiEEEhEEAhEEAhEEAhEEAhED8hED8hED8gED8gED4gED4gED4gED4gED0gDz0fDz0fDz0fDzwfDzwfDzwfDzwfDzseDzseDzseDzoeDzoeDzoeDzoeDzkdDzkdDjkdDjkdDjgdDjgdDjgdDjgcDjccDjccDjccDjccDjYcDjYbDjYbDjUbDjUbDjUbDTUbDTQbDTQaDTQaDTQaDTMaDTMaDTMaDTMaDTIZDTIZDTIZDTIZDTEZDTEZDTEZDDAYDDAYDDAYDDAYDC8YDC8YDC8YDC8XDC4XDC4XDC4XDC4XDC0XDC0XDC0WDC0WCywWCywWCywWCysWCysWCysVCysVCyoVCyoVCyoVCyoVCykVCykUCykUCykUCygUCigUCigUCigUCicTCicTCicTCiYTCiYTCiYTCiYSCiUSCiUSCiUSCiUSCiQSCiQSCSQRCSQRCSMRCSMRCSMRCSMRCSIRCSIQCSIQCSEQCSEQCSEQCSEQCSAQCSAPCSAPCCAPCB8PCB8PCB8PCB8PCB4OCB4OCB4OCB4OCB0OCB0OCB0OCB0NCBwNCBwNCBwNBxsNBxsNBxsNBxsMBxoMBxoMBxoMBxoMBxkMBxkMBxkLBxkLBxgLBxgLBxgLBxgLBhcLBhcKBhcKBhYKBhYKBhYKBhYKBhUJBhUJBhUJBhUJBhQJBhQJBhQJBhQIBhMIBRMIBRMIBRMIBRIIBRIIBRIHBREHBREHBREHBREHBRAHBRAHBRAGBRAGBQ8GBQ8GBA8GBA8GBA4GBA4FBA4FBA4FBA0FBA1qeySOAAABAHRSTlP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////fvXoqAAAA6NJREFUeNrtwQMCAAgAA6Cdbdu2bdu2bdu2bdu2bdu2jYesSoBeAwC1MiBQKwMBtTIwUCuDALUyKFArgwG1MjhQK0MAtTIkUCtDAbUyNFArwwC1MixQK8MBtTI8UCsjALUyIlArIwG1MjJQK6MAtTIqUCujAbUyOlArYwC1MiZQK2MBtTI2UCvjALUyLlAr4wG1Mj5QKxMAtTIhUCsTAbUyMVArkwC1MilQK5MBtTI5UCtTALUyJVArUwG1MjVQK9MAtTItUCvTAbUyPVArMwC1MiNQKzMBtTIzUCuzALUyK1ArswG1MjtQK3MAtTInUCtzAbUyN1Ar8wC1Mi9QK/MBtTI/UCsLALWyIFArCwG1sjBQK4sAtbIoUCuLAbWyOFArSwC1siRQK0sBtbI0UCvLALWyLFArywG1sjxQKysAtbIiUCsrAbWyMlArqwC1sipQK6sBtbI6UCtrALWyJlArawG1sjZQK+sAtbIuUCvrAbWyPlArGwC1siFQKxsBtbIxUCubALWyKVArmwG1sjlQK1sAtbIlUCtbAbWyNVAr2wC1si1QK9sBtbI9UCs7ALWyI1ArOwG1sjNQK7sAtbIrUCu7AbWyO1ArewC1sidQK3sBtbI3UCv7ALWyL1Ar+wG1sj9QKwcAtXIgUCsHAbVyMFArhwC1cihQK4cBtXI4UCtHALVyJFArRwG1cjRQK8cAtXIsUCvHAbVyPFArJwC1ciJQKycBtXIyUCunALVyKlArpwG1cjpQK2cAtXImUCtnAbVyNlAr5wC1ci5QK+cBtXI+UCsXALVyIVArFwG1cjFQK5cAtXIpUCuXAbVyOVArVwC1ciVQK1cBtXI1UCvXALVyLVAr1wG1cj1QKzcAtXIjUCs3AbVyM1ArtwC1citQK7cBtXI7UCt3ALVyJ1ArdwG1cjdQK/cAtXIvUCv3AbVyP1ArDwC18iBQKw8BtfIwUCuPALXyKFArjwG18jhQK08AtfIkUCtPAbXyNFArzwC18ixQK88BtfI8UCsvALXyIlArLwG18jJQK68AtfIqUCuvAbXyOlArbwC18iZQK28BtfI2UCvvALXyLlAr7wG18j5QKx8AtfIhUCsfAbXyMVArnwC18ilQK58BtfI5UCtfALXyJVArXwG18jVQK98AtfItUCvfAbXyPVArPwC18iNQKz8BtfIzUCu/ALXyK1ArvwG18jtQK38AtfInUCt/AbXyN1Ar/wC18i9QK/8Btf4HW3Ed4/WI0HYAAAAASUVORK5CYII=", "scrim": "data:image/png;base64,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", "deco": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAbgAAAFoBAMAAADX2vOvAAAAMFBMVEUAAAD////////////////////////f5v/f5v/f5v/f5v////////////////////9fv5WUAAAAEHRSTlMATZlz5oD/QIC//0BZs2bMYrBGZwAAA2lJREFUeNrt3DFSU1EUBmDUcULQcRx3YFZg4Q7MAmxiY21qOiAVHUMqOuBVdCS3srF3A+7AzLgDd2CcAEIIgRkHSHg/39kA83H/c859LzNvZSW4nsLBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBPbh60nqdi3vTepuLa7Vaek4sDRSl5+Dg4ODg4ODg4OAedD1rv8vFvW9/yMW12209J5YGirLE4eDgHmU9737MxX3qfsnFdbtdPSeWBoo9BwcHBwcHBwcHBwcHBwcHBwenbleNjVzabllPtW1WZZBq2y2lbIfa+qXEHtzEVvYybVsTW+g4WT2xZaayUZXcVJ40XGgqT0MZmsqzgztKtDVPbZkbvDrDBXdcZsuddVw5Dj64yC3XK8Hz5N84SVzh56kcJqdykJzK4+BUJl6+1krwJugn485tgWvuouUC11wzGddLxl3Mk8CnuSoY1yjBuNVkXDMZt5aMm9oEd7QK/OC/8DWXt8Sn1lzexXkat6fnavk0F/iaYRp3nIwbJOOGybi4RXcJl7bopvdcDd/t3fxB5are4/LmT2FX9R6XN3+hvX+p6cJwvXpPlJtjeRl3lDVQ1krwHaVZgtf46mVc1q9YjZKcyyo5l/3kXPaSczkzLrOeDGbGZdjRzeCyRsrMRMl6TbRWgrtutumyuq5KPrreLG64HpzLqGBeyWXZD85lUttdzeU96150vi5vj09q5x7/3rfO5+UeXTm4v5nZ6XSWOlImG2EnA9csc2t4sLE++aDBdp1jOb/r5qy9O5oECx0o13Td1cm54H/5Ao5usKxmubNqVNfZpm+aNcVdH8zt5U2Cu6ut+bb9JU6C+267mAeEfkl++Nm9cgVLeuOwWS3m/rWkjbC7kJvz0nibh1Upw8Od2K9I3aZ8jg4ODg4ODg4ODg4ODg4ODg4ODg4ODg4ODg4ODg4ODg4ODg4ODg4ODi6vXo6+5+J+jH7m4kajkZ4TSwPFnoODg4ODg4ODg4ODg4ODg4ODUzP1avwrF/d7/CcXNx6P9ZxYGiiPqixxODg4ODg4ODg4ODg4ODg4ODg4ODg4ODj1MMrv7HWt//udXc+JpYFiz8HBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwdWw/gJAcUmE9pa5bQAAAABJRU5ErkJggg==" }
};
var TV_ORB = {
  manana: "data:image/png;base64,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",
  tarde: "data:image/png;base64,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",
  noche: "data:image/png;base64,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",
  trasnocho: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAXoAAAF6BAMAAADljo6jAAAAD1BMVEUAAADf5v/f5v/f5v/f5v9q3EhAAAAABXRSTlMAQIC///YVGPYAAAOYSURBVHja7d3dceJAEEZR9BMABgUAZQWAzQRgo84/pi28uzaSGAH7snOpqwhONf11z4iiWK3IT61evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV69evXr16tWrV49+KrB9c1xz7Sk+salJEUEt/TYiqKWv+jM+dkx8+sKfuC0fEQck/rc9BjIemdk/PQ/N7DeemNn+L56Y2e03Hrhn6x/8idw38UHuG17jVBf4gdw3vFV1EVngqkqXehq+ucSf0KX/IJce1/aj0tOm/bj0tGnfj/SwaT+a9bjTcRfg0FZjfJAzSwvtOLOw0E4yC9u0k8zCQpsm+jW5cVgjpw3yyJk2DupwP11VrIHZBHlg9lM96ow2xaPG/WxeosZ9i9bP2h61rKbTHrWsZtMepZ9Ne9Sq7dD6eWhJB4Ug6yu0vkHr55uWdMTs0fqE1gdZX6H1NVrfoPUtWt8FeVv1aH0qVv/8vx64UnrO7aR6Pj3mVl4/nx7zNqq5qi/iTeDTT8zrtd+h9ZRvH9qr+g+0/hOtP6H1A1ofbP0ard+h9ZCReX1bUUZmRj+g9cHWM2JbZ/QHtJ4R2yrIsc3pIds20LFNQd62OT3jiN8HeV916MZvgzzxc0cFxsTPLVvGxM+uK8bMzOoRMzOhWyc78BGn5BbdOtmRiVhY+aGDWFh5/YCOLSG3XZBzuxBbQG4XYkvIbVrgr8mxBRS/DXLx60AXP9DFX2r88md+s1j80md+tagv/rSTFvlv5JlZfO/Uy/oTunVK750uyL1zo3VK31n9Df1QNL+5Vfyik1sFmt/d5q/BuS279/s7+DtubsteW+kefrHNf1fxI97X4OKf/S/g4p/j+75/OX8E1cvm9UArfpk3r/of9AUN0f5hfEnnh+phfVEDaPsgvrDt1WP75vHgFnfu2XL75rHeKfK+knB7ajQ27+OXelepmYl9hF/w+6k6ce+It3t/KPzroKqHvhu5ubbeVoAn0/wD5ce3m7l/2K84z+Y4sh9J9q/4bl6P549gOL7vuf8r+R9yp169evXq1atXr169evXq1atXr169evXq1atXr169evXq1atXr169evXq1atXr169evXq1atXr169evXq1atXr169evXq1atXr76g5xfa3bTvwSg99QAAAABJRU5ErkJggg=="
};
var TV_MORNING = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAEACAMAAAAa+/QWAAADAFBMVEX3pkv3pUz3pU32pE72pE/2o1D2o1D2olH2olL1oVP1oVT1oFX1oFb1n1f1n1j0nln0nlr0nVr0nVv0nFz0nF3zm17zm1/zmmDzmmHzmWLzmWPymGTyl2Xyl2XylmbylmfxlWjxlWnxlGrxlGvxk2zxk23wkm7wkm/wkW/wkXDwkHHwkHLvj3Pvj3TvjnXvjnbvjXfvjXjujHnujHnui3ruinvuinztiX3tiX7tiH/tiIDth4Hth4LshoPshoPshYTshYXshIbshIfrg4jrg4nrgorrgovrgYzrgY3qgI7qgI7qf4/qf5DqfpHqfpLpfZPpfJTpfJXpe5bpe5foepjoepjoeZnneZrleJrjd5nhd5nfdpncdZnadZnYdJjWc5jUc5jRcpjPcZfNcZfLcJfJb5fGb5bEbpbCbZbAbZa+bJa8a5W5a5W3apW1aZWzaZSxaJSuZ5SsZ5SqZpOoZZOmZZOjZJOhY5OfY5KdYpKbYZKYYZKWYJGUX5GSX5GQXpGNXZCLXZCJXJCHW5CFW5CDWo+AWY9+WY98WI96V454V451Vo5zVY5xVY1vVI1tU41qU41oUo1mUYxkUYxiUIxfT4xdT4tbTotZTYtXTYtVTIpSS4pQS4pOSopMSYpKSYlHSIlFR4lDR4lBRog/RYg8RYg6RIg4Q4c2Q4c0QocxQYcvQYctQIYrP4YqP4UpPoQpPoMpPYIoPYEoPIAnPH8nO34nOn0mOnwmOXsmOXolOHklOHgkN3ckN3YkNnUjNnQjNXMjNXIiNHEiNHAhM28hM24hMm0gMmwgMWsgMGofMGkfL2geL2ceLmYeLmUdLWQdLWMcLGIcLGEcK2AbK18bKl4bKl0aKVwaKVsZKFoZJ1kZJ1gYJlcYJlYYJVUXJVQXJFMWJFIWI1AWI08VIk4VIk0UIUwUIUsUIEoTIEkTH0gTH0cSHkYSHUURHUQRHEMRHEIQG0EQG0AQGj8PGj4PGT0OGTwOGDsOGDoNFzkNFzgNFjcMFjYMFTULFTQLFDMXS6OpAAABAHRSTlP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////fvXoqAAAA6NJREFUeNrtwQMCAAgAA6Cdbdu2bdu2bdu2bdu2bdu2jYesSoBeAwC1MiBQKwMBtTIwUCuDALUyKFArgwG1MjhQK0MAtTIkUCtDAbUyNFArwwC1MixQK8MBtTI8UCsjALUyIlArIwG1MjJQK6MAtTIqUCujAbUyOlArYwC1MiZQK2MBtTI2UCvjALUyLlAr4wG1Mj5QKxMAtTIhUCsTAbUyMVArkwC1MilQK5MBtTI5UCtTALUyJVArUwG1MjVQK9MAtTItUCvTAbUyPVArMwC1MiNQKzMBtTIzUCuzALUyK1ArswG1MjtQK3MAtTInUCtzAbUyN1Ar8wC1Mi9QK/MBtTI/UCsLALWyIFArCwG1sjBQK4sAtbIoUCuLAbWyOFArSwC1siRQK0sBtbI0UCvLALWyLFArywG1sjxQKysAtbIiUCsrAbWyMlArqwC1sipQK6sBtbI6UCtrALWyJlArawG1sjZQK+sAtbIuUCvrAbWyPlArGwC1siFQKxsBtbIxUCubALWyKVArmwG1sjlQK1sAtbIlUCtbAbWyNVAr2wC1si1QK9sBtbI9UCs7ALWyI1ArOwG1sjNQK7sAtbIrUCu7AbWyO1ArewC1sidQK3sBtbI3UCv7ALWyL1Ar+wG1sj9QKwcAtXIgUCsHAbVyMFArhwC1cihQK4cBtXI4UCtHALVyJFArRwG1cjRQK8cAtXIsUCvHAbVyPFArJwC1ciJQKycBtXIyUCunALVyKlArpwG1cjpQK2cAtXImUCtnAbVyNlAr5wC1ci5QK+cBtXI+UCsXALVyIVArFwG1cjFQK5cAtXIpUCuXAbVyOVArVwC1ciVQK1cBtXI1UCvXALVyLVAr1wG1cj1QKzcAtXIjUCs3AbVyM1ArtwC1citQK7cBtXI7UCt3ALVyJ1ArdwG1cjdQK/cAtXIvUCv3AbVyP1ArDwC18iBQKw8BtfIwUCuPALXyKFArjwG18jhQK08AtfIkUCtPAbXyNFArzwC18ixQK88BtfI8UCsvALXyIlArLwG18jJQK68AtfIqUCuvAbXyOlArbwC18iZQK28BtfI2UCvvALXyLlAr7wG18j5QKx8AtfIhUCsfAbXyMVArnwC18ilQK58BtfI5UCtfALXyJVArXwG18jVQK98AtfItUCvfAbXyPVArPwC18iNQKz8BtfIzUCu/ALXyK1ArvwG18jtQK38AtfInUCt/AbXyN1Ar/wC18i9QK/8Btf4HW3Ed4/WI0HYAAAAASUVORK5CYII=";
var TV_STARS = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABaAAAAF3BAMAAACh+vF/AAAAFVBMVEX///////////////////////////9nSIHRAAAAB3RSTlMAYCBAgJ+/S3excwAABQhJREFUeNrt3c1S20gYBVAkGdYxYNYYM7PGYGfNj2AdAp11ZpLo/R9hXsA1U1PpxNbVOS9A1a1L+5PUah2dHkGQKxEAHKZWBAD/ai4CgjTDByMHgJEDghk5gN+tu5EBQTZPMjByAEYOwMgB1HMnApJm0mIoNXIARg4AIwcoNAoNCg0KDQoNcJC232VAkC+DHQoEGfZ3vgfU9zJcCoEcncOegcloz11kEaTpH4VAjlnvfA+SLrKs0ERZuQ0GTMb2VQYEKY5DIKvQNhsQZFFcZVFbu7+ffZsN+AWtupcBEPlzLQIUGhQa9mQpApJciADADA0KDQoNsHMVtGeWJJ09s2CGBoVGoQEqsnmGKAsRAGZoFBoY5yTrARhJyicZYIUGcFEICg3VzHx6nCQngwywQgPgohCFBmCXjeMQSNL7lghWaHBRCAoNCg0KDQqNQgOTXyPuZECQ6+JlW4Jsiye6ZmjgMDX9pRCAqVjalEXSmD942ZakmXRwHAJBuuGHEAjy8iYDABif9lYGBLnu3dclyMZxCGSt0LY3EqR7sHmG2CtEEaDQoNCg0KDQwKGZefxFks7NVTBDiwCFBoUGKvpLBCQ5FQFghgaFBoWGehqbDUhiswGAGRpgnCusQZYky598oGvkADBywO/4hxABMB53IiBIV6a1Q8HIARg5ACMH8Gs1PuhBkgvHIRg5ACMHYOQAKnLnnySdT49j5AAjB8A4R4+1SZakS7O588AJ0ig0WSu0J7okuRIBAIzQ9YMMCPI8kuMQPPoGpmfx7hRFgnS3MgAms+J9uRcCOY6Hb0Igx8ngfA+CzIa/hUCQtdtgwH/wpBCFBoUGhYb9/n+4dCeq0N5MBDBDg0Kj0ADstBIBSTYiADM0Cg0KDVBxQbLXgCTNVxmAGRoUGhjlJPsqA4IcFxlghQZwUYhCA/Wsb2RAEB9qxgoN4KIQFBqAnTyaJYrNM1ihwUUhKDRATS/3MiDI4DgErNAA07G0yZAgbfG8gCBN8USXIJ1CE2XxJgNgMq5EQNJV1tx9MIIsHYdAVqGt0ATpzi6FAEzFyk84Qdpnmw1ImknLuxA46DVXBEzY+aMMAIwcoNAoNCg0KDTA/+ZxLlFORQBmaFBoUGignsaLXET9jCk0YIYGhQaFhoqeRECSWxEAmKFRaFBoUGhQaFBoFBogR+d0e5Jsx/hdWyMHYOQAjBzAwboSAUm/hnNvjxs5ACMHYOQA6nHnnyij3GyAkQOMHAAcLR3sRZLz3hNdgvS9UZYgGys0SVpniQLACHXlgxDIcVzsUCCq0K9CIEdTPguBIGu3dYHJWJ3JgKSfcMchkGSu0GSt0DIgSGuBBqaz4vU2GxBkZrNB0OokAsjSlEchUNtqf3/6zm0DqluLAMBFIQoNCg3AzqXX41ySNJ9kgBkaFBoUGqAe37UlylIEYIYGhQaFBoVGoUGhQaFBoSFI9yQDgsx6GWCFBnBRCAoN9Sy8Pk6S4vVxrNAAuCgEhQbYpTuTAUEaH2rGCg0woYt76yRJ/hzuhUCOi+GrEMjxcbDlhiCzHzdCAKZi5YP2BGl7L9sSpOsdh0DUCv0gBIJsTmUATOY33GYDkvxRvGxLkIXjEEiyVWiSNMVmAwAYodbmGZLM3dclaYGeOw6BqEJboUmyvpUBtZ14nEuSxq0GOKhZXAQoNCg0MHZurhLFzVXADA0KjUIDFR3bbEASmw0AMzQoNCg0VPQPD35GGh7ka+YAAAAASUVORK5CYII=";
var TV_SHADE = "data:image/png;base64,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";

// src/paywall.js
var KOFI = "https://ko-fi.com/xuperplugins";
var CAFECITO = "https://cafecito.app/xuperpluginx";
var isWelcomed = () => {
  try {
    return !!kino.storage.get("welcomed");
  } catch {
    return false;
  }
};
var markWelcomed = () => {
  try {
    kino.storage.set("welcomed", JSON.stringify({ at: Date.now() }));
  } catch {
  }
};
var T = {
  es: {
    title: "Entre todos hacemos la ola",
    body: "Si Oleada te acompa\xF1a en la ma\xF1ana, en la tarde o en el trasnocho, ay\xFAdanos a mantenerla viva. Es voluntario, desde 1 d\xF3lar.",
    kofi: "\u2615 Ko-fi",
    cafecito: "\u2615 Cafecito",
    scan: "Para apoyar, escanea con tu celular:",
    enter: "Ingresar ahora",
    busy: "Cargando\u2026",
    enterHint: "Puedes entrar ahora, apoyes o no."
  },
  en: {
    title: "Together we make the wave",
    body: "If Oleada keeps you company in the morning, the afternoon or late at night, help us keep it alive. It is voluntary, from 1 dollar.",
    kofi: "\u2615 Ko-fi",
    cafecito: "\u2615 Cafecito",
    scan: "To support, scan with your phone:",
    enter: "Enter now",
    busy: "Loading\u2026",
    enterHint: "You can come in now, whether you support or not."
  }
};
var FILL = { top: 0, left: 0, right: 0, bottom: 0 };
var PHONE = { alignSelf: "center", maxWidth: { medium: 480, expanded: 480 } };
var SPACING = [0, 4, 8, 12, 16, 24, 32, 48];
var sp = (n) => SPACING.find((v) => v >= n) || 48;
var pct = (v, of) => `${Math.round(v / of * 1e6) / 1e4}%`;
var img = (key, url, aspect, extra) => ({ type: "Image", key, url, fit: "cover", aspect, alt: "", altEn: "", ...extra });
var text2 = (key, id, style, extra) => ({ type: "Text", key, style, ...extra, text: T.es[id], textEn: T.en[id] });
var enterButton = (busy, extra) => ({
  type: "Row",
  key: "pwEnter",
  background: "primary",
  radius: "full",
  justify: "center",
  crossAxisAlignment: "center",
  onTap: "pwEnter",
  ...extra,
  children: [text2("pwEnterT", busy ? "busy" : "enter", "h4", { bold: true, maxLines: 1 })]
});
var coffee = (key, id) => ({ type: "Stack", key, weight: 1, radius: "full", onTap: key, children: [
  // sin `aspect` (con él, el velo sale como un cuadro en el centro) y con `fill`, o el nombre se pega a la izquierda
  { type: "Image", key: key + "Veil", url: VEIL, fit: "cover", h: 48, alt: "", altEn: "", positioned: FILL },
  { type: "Row", key: key + "Row", fill: true, justify: "center", padding: { y: 16 }, children: [text2(key + "T", id, "p", { bold: true, maxLines: 1 })] }
] });
function phone(ctx) {
  const insets = ctx.insets || {};
  const low = !!ctx.size && ctx.size.heightClass === "compact";
  const column = (key, top, bottom, children) => ({
    type: "Column",
    key,
    gap: 8,
    fill: true,
    ...PHONE,
    crossAxisAlignment: "stretch",
    padding: { start: 24, end: 24, top, bottom },
    children
  });
  const name = { type: "Text", key: "pwName", style: "h3", bold: true, textAlign: "center", text: "Oleada TV", textEn: "Oleada TV" };
  return [
    img("pwSky", PHONE_SKY, "404:886", { positioned: FILL }),
    ...low ? [] : [
      img("pwSun", SUN, "1:1", { fit: "contain", positioned: { left: pct(57, 404), width: pct(290, 404), top: pct(75, 886), height: pct(290, 886) } }),
      img("pwWaves", PHONE_WAVES, "404:670", { positioned: { left: 0, right: 0, top: pct(210, 886), bottom: 0 } })
    ],
    { type: "Column", key: "pwPage", positioned: FILL, crossAxisAlignment: "stretch", children: [
      { type: "SingleChildScrollView", key: "paywall", flex: 1, gap: 0, children: [{ type: "Column", key: "pwCol", fill: true, crossAxisAlignment: "center", children: [
        // fill: sin él no centra nada
        // el alto del dibujo hasta las palabras, proporcional al ancho como el paisaje
        low ? { type: "Spacer", key: "pwTop", h: sp((insets.top || 0) + 16) } : { type: "Stack", key: "pwScene", fill: true, ...PHONE, children: [
          img("pwSceneBox", CLEAR, "404:470"),
          { type: "Column", key: "pwNameBox", fill: true, crossAxisAlignment: "stretch", positioned: { left: 0, right: 0, top: pct(78, 470) }, children: [name] }
        ] },
        column("pwWords", 0, 16, [
          text2("pwTitle", "title", "h3", { bold: true, textAlign: "center" }),
          text2("pwBody", "body", "p", { textAlign: "center" })
        ])
      ] }] },
      column("pwButtons", 8, sp(16 + (insets.bottom || 0)), [
        { type: "Row", key: "pwCoffee", gap: 12, children: [coffee("pwKofi", "kofi"), coffee("pwCafecito", "cafecito")] },
        enterButton(ctx.busy, { padding: { x: 16, y: 16 } }),
        text2("pwEnterHint", "enterHint", "caption", { color: "muted", textAlign: "center" })
      ])
    ] }
  ];
}
var qr = (key, value, name, x2) => [
  { type: "QrImage", key, value, labelText: name, positioned: { left: pct(x2, 960), top: pct(317, 540), width: 184, height: 184 } },
  {
    type: "Column",
    key: key + "Name",
    crossAxisAlignment: "center",
    positioned: { left: pct(x2, 960), top: pct(505, 540), width: 184 },
    children: [{ type: "Text", key: key + "T", style: "label", bold: true, text: name, textEn: name }]
  }
];
function tv(ctx) {
  const at = (x2, y, w, h) => ({ left: pct(x2, 960), top: pct(y, 540), width: pct(w, 960), height: pct(h, 540) });
  const column = (key, positioned, children, extra) => ({ type: "Column", key, positioned, crossAxisAlignment: "stretch", ...extra, children });
  const right = (y) => ({ left: pct(500, 960), width: pct(412, 960), top: pct(y, 540) });
  const title = text2("pwTitle", "title", "h2", { bold: true });
  return [
    img("pwSky", TV_SKY, "16:9", { positioned: FILL }),
    { type: "SingleChildScrollView", key: "paywall", gap: 0, positioned: FILL, children: [{ type: "Stack", key: "pwTv", children: [
      img("pwTvBox", CLEAR, "960:540"),
      img("pwSun", SUN, "1:1", { positioned: at(77, 1, 352, 352) }),
      img("pwWaves", TV_WAVES, "960:360", { positioned: at(0, 180, 960, 360) }),
      img("pwPanel", PANEL, "460:512", { radius: "large", positioned: at(470, 14, 460, 512) }),
      // anclada por el pie: con más líneas crece hacia arriba, nunca sobre el botón. El salto es el del dibujo.
      column("pwWords", { left: pct(500, 960), width: pct(412, 960), bottom: pct(540 - 188, 540) }, [
        { ...title, text: title.text.replace("todos ", "todos\n"), textEn: title.textEn.replace("make ", "make\n") },
        text2("pwBody", "body", "p")
      ], { gap: 4 }),
      enterButton(ctx.busy, { autofocus: true, positioned: at(500, 196, 412, 58) }),
      column("pwHint", right(262), [text2("pwEnterHint", "enterHint", "caption", { color: "muted", textAlign: "center" })]),
      column("pwScanBox", right(290), [text2("pwScan", "scan", "label", { bold: true })]),
      ...qr("pwQr", KOFI, "Ko-fi", 500),
      ...qr("pwQr2", CAFECITO, "Cafecito", 714)
    ] }] }
  ];
}
function paywallView(ctx) {
  const onTv = !!ctx && ctx.device === "tv";
  const immersive = !!(ctx && Array.isArray(ctx.caps) && ctx.caps.includes("immersive"));
  const bar3 = !onTv && !immersive;
  return {
    type: "Scaffold",
    ...immersive ? { immersive: true } : {},
    // TV: no app bar of the plugin's (Kino's own bar, with its close, is shown instead). Kino < 1.1.2 drops the D-pad focus
    // when the enter button turns busy and it lands on the screen's first stop: with the plugin's X there a second OK closed it.
    ...bar3 ? { appBar: {
      type: "AppBar",
      title: "Oleada TV",
      titleEn: "Oleada TV",
      mergeWithKinoBar: true,
      dense: true,
      leading: { type: "IconButton", icon: "close", labelText: "Cerrar", labelTextEn: "Close", onPressed: { close: true } }
    } } : {},
    body: { type: "Stack", key: "pwRoot", ...bar3 ? { flex: 1 } : {}, children: onTv ? tv(ctx) : phone(ctx || {}) }
  };
}

// src/tv/art.js
var SCRIM_DOWN = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAABACAMAAACz1PXOAAAAilBMVEUHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSSLiGveAAAALnRSTlMABgwRFx0jKC40OkBFS1FXXWJobnR5f4WLkZacoqits7m/xcrQ1tzi5+3z+f7/wVStEAAAAN5JREFUeNrt1As2QgEABcDbo4SE/EL+Esr+t9c2nHNnFjEJ0GsE1MoA1MoBUCuHQK2MgVqZALVyBNTKFKiVY6BWToBaOQVqZQbUyhlQK3OgVs6BWrkAauUSqJUFUCtXQK1cA7VyA9TKLVArd0CtLIFauQdq5QGolUegVlZArTwBtfIM1MoLUCuvQK28AbXyDtTKB1Arn0CtrIFa+QJqZQPUyjdQKz9ArfwCtbIFamUH1MofUGsIUEsAIABAAIAAAAEAAgAEAAgAEAAgAEAAgAAAAQACAAQACAAQAPCP7AGUwi0VwR7qHwAAAABJRU5ErkJggg==";
var SCRIM_TOP = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAABACAMAAACz1PXOAAAAwFBMVEUHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSR0plPEAAAAQHRSTlMABQsQFhsgJisxNjtBRkxRVlxhZ2xxd3yCh4ySl5qcnqGjpaepq62vsbO1t7m7vb/BxMbIyszO0NLU1tja3N7g3FmP2QAAAOpJREFUeNrtwYNhAAAAA7DOtm3b3v7/aoc0Sf6AWvkFauUHqJVvoFa+gFr5BGrlA6iVd6BW3oBaeQVq5QWolWegVp6AWnkEauUBqJV7oFbugFq5BWrlBqiVa6BWroBauQRq5QKolXOgVs6AWjkFauUEqJVjoFaOgFo5BGrlAKiVfaBW9oBa2QVqZQeolW2gVraAWtkEamUDqJV1oFbWgFpZBWplBaiVZaBWloBaWQRqZQGolXmgVuaAWpkFamUGqJVpoFamgFqZBGplAqiVcaBWxoBaGQVqZQSolWGgVoaAWhkEamUAqBWg1z/c3oHSGYPitgAAAABJRU5ErkJggg==";
var SCRIM_RIGHT = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAEACAMAAAA0mIA0AAAAilBMVEUHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSQHDSSLiGveAAAALnRSTlMAAQwXISw3QkxXYm13go2Yoq24w83Y2tzd3+Hi5OXn6ers7e/x8vT19/n6/P3/IHZCjAAAAIZJREFUeNrtzFkCgVAAAMCnSLZQ2Sn77v7XcwCfPps5wITP+/V83G/Xy/l0POzrarfdrFfLxXxWFvl0Ms5Gw0G/l3aTTjuOWuFXFP4kEAgEAoFAIBAIBAKBQCAQCAQCgUAgEAgEAoFAIBAIBAKBQCAQCAQCgUAgEAgEAoFAIBAIBAKBoOnBF57SBgp9IujEAAAAAElFTkSuQmCC";
var NUMBERS = [
  ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHoAAADGBAMAAADvf4nZAAAAG1BMVEUAAAA+f6M+f6M+f6M+f6MwY4MjRmQVKkQHDSR4VxilAAAACXRSTlMAQIC///////8trPVxAAACc0lEQVR42u3aa1LCMBAH8D48AIM9AKMcwAcHEFnAA1ThADh6AHwcQCXHdpoWaNMm2X+q44yz+cxvNs1uOg3ZKOozkug3x3BCNLsaBNl4THrMRiG6wkQ06oNpBk8+odq4RfWkUPP7xzxk7qeFeVBKqdccDh4XeKX0+MrR4BkRLVQ1vohoii7Z+16rDRGB2VoesA4+gkLPj6F18CmUrXUNq09g1dMidB2rHf/B4yL0c0OrnGgQkK1qbLnLpgvFCK0+iC5CsnVYtpuAQjlmfMoNvVKBup0tRLcKBdGnHdli685ssXVmCc3S3dni6s5C4erWtoa0JVs8bSkUnu7a1nxtzRZHWwuFpe3ZYmh7oXB097Zm6sSRLb8e2wvFrxNXtrw6c2XLqyee0E4d+0I7depecI/OXGXm1WPfxJ3aWaQ+HXsf26MX4TrxLppLp0R3AbrfyeIv9Y+sWpfe9cr3CqpU8wtrydcTc5fs8iW0x9bGhyWgT4wH3xGiE2OLbiAdtQ8SiB43Pjk2oE7rv38hUOtPltVx3qDODme/V8J1XB5aH6pDK6j1kx8PzKhuHNaHsC7nXv7PkMC6/idFgK79QRKkHS+b//VGFi1atGjRokWLFi1atGjRokWLFi1atGjRokX/J20b7QvST+C+pH0Zz+1A06N1vbrldr9F5VVds41ggzQstq5Xid31V16vLo1rohmQSmPZtlCPaWw0y+TIoukHXzTyRUhrbtoInkOPXU79cLe7JaRWqqnvub7ZxXqKdXfU/Empt0cCG2uj5v0oHLrqCtuPS3zz92iF3jc0axzUQz4sL3evQt8xw/Prs8GvvL56vhW/AZveFvYaNvu/AAAAAElFTkSuQmCC", "122:198"],
  ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHoAAADGBAMAAADvf4nZAAAAG1BMVEUAAAA+f6M+f6M+f6M+f6MwY4MjRmQVKkQHDSR4VxilAAAACXRSTlMAQIC///////8trPVxAAAEc0lEQVR42u1aa3LiMAwmYQ+QQg6QbnMASnOALjHQA4S2B0gLB6AdDkAex97Jw8QPyZFDO9PZjf4m31j6JEuWrcnkGnEn3yPO7wfGGIuXt541dlZDW1na4Z2QyWKDn0VMlfiWCr5jkNzTwJ3Wu91ul9jB+crP+7KW4vONDm/Bz6eykyIlwuf1b+t9KctnY0DQE3r1T5tTqUpRw2Oz42pXbUpAGvjKBPZRMDf+vkdvBMxX94x6r0tUcqPu0+rrAUeXmYF3p1r6pTRJii8+NxktmB6gS5/M6Fr3GPPWtuyTSvcFQvipF53Dlk9JSzeLB9CuXp8I6GrxP1CYvZQlcXGIsxMJnQO8RTSrK0k03qY9Mar63NM4I4LLQlOdMfZKRZdHRXWXzBnnzZMZ35R0UVSPbBRXVXesFG9Yl/y1tgDXrAeiv7Y26CpaH0WzD1boTDC8MtsKXPksFsyGy8f7ju32mM+4x38x9gQt0FQ+cNenncdD0Ns5r/prgJNzlyIiyNt5d+YAVu9oc0Bvp8KRZQN63EBa1pyU2lPbAUoRHk5awk9ZM3jxlEebD5CWdQcFF1z8yEkPgY9ivQLrW8ZjNdQpl5N2yMA/VtxhgF5C9nCBvFXwWAXQiVwvQkB17jIdnSu1asrABTwYfVbzPcB6iqKlzd+q/qRTE8CcJ2qRBcLx3Dpc83ehVUlX3wocrcVarh8PdI/zcJmqOfGs13c9HvP2J02tVC/Q+l7gaLUWFMBpVN+HhRCqT7JFMXAmwtC+rHoKH2u2CFreBdC5pPplg6Ar1bvMl0CHcMeA9oX9n0LnMQBdilm1bWWa9iGwQjf9CHt+f8NaFxAdC3WwE88S3TQVhobR0Su8GBXzC3iFdEuYvyX4Emt4jOimZceadD3Oc9Wxzo1naBJfe9Dmjv4wHB2huYVyB6LnNQu0IacSxMfzOc3sV6z8UxTXSnBiasVVf6E1tP8WzVS/KZzhZ4degTrUjBpqYK92pgYL2KulxGBxwV6N6jCwvy2oDgO7eirlcH97JlIO97dHGmkwZ/q5yIIzMmnwTUhGIw25E0hpkYbcCTCS2QhnOc1s5B7lSDMbuT1KSN5GOMsZaYsgnKWkrIRwVjBSkCOcZSR/OThnq6s4W4yc/T+ceSNn/x5nm5/F2fnHcxaNnI2cjZyNnOmcwW9KI2cjZyNnBs4AUQeMDJyBckvljPUOGBk4wyQgcYZJ3MvZOyw7WXeX2T1/y0M2vu07cA1fmDnreQCP7WcduHxcaA/tRgYuiz8OGRmQLy5cy5EB+dJkOkDx7p7Kh9/OCYMDC+QhlyDtpWY0xOzL3X1kO3AgvVlYzll8Dbp9qxnmsAZ97YzotZpfw9pAj7X+DodFS3v97g/ZoPUWfWwer7bDdkkAv20Tk4s3YKBIeSyOhqh+eSz2iVNzcGF37fN5Xdi9blrQLr18CC+fU2R4B5VPsQY377h7qu3Fm/zoOmf2EigDtVay0oZ5LUQe73WvAU8mro3yK/3wObt7oMny5ovm46/LqX8B2uy51b0NBmsAAAAASUVORK5CYII=", "122:198"],
  ["data:image/png;base64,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", "122:198"],
  ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHoAAADGBAMAAADvf4nZAAAAG1BMVEUAAAA+f6M+f6M+f6M+f6MwY4MjRmQVKkQHDSR4VxilAAAACXRSTlMAQIC///////8trPVxAAAD50lEQVR42u2aW1bbQAyGkzgLSNssIBQvgIsXQIgCLMBcFhAoCzA0CyjOLLvHNo4vkUa/xvSlJ/PUh35n5h/9UoRHo9GQNRn98zU+TYhWJ4HnS6hc17MBMNHKjo/3MNG1mZ5Ta51Zz11S64fnNOTscQH9cs65t+JfS5vqAnl1rsZXZtWP7nNlVuUJ0U0Nu11qu/ZJc+56cwM9JVo3sNsR0cJ047ct2m2IrnC6e3DnPizCC9lt2OWWmE3bN14uy7XFRE9dekM0Mxht26Uz/NKjbryM9LwXL+fcH9yryYFsA83INtCMbAPNyDbQSc+mJvrApib60KYWOia6C6eJkQ3TEyZeOD3nZMM0Y1Oc5myK0xErG6U5m+I0LxukBdkgHbHxQmnWpjDN2hSl2eyE6akgG6Ml2RgtyYZoPjtRWrApSAs2xWjJphgdibIRWpaN0LJsgPbIBmgpOzFatClEizZFaDE7IXrqka3TsRwvnR77ZKu0x6YA7bEpQCc+2Rrts6lO+2VrtF+2Rie+eGm016Yq7bWpSvuyU6fJL9tPa7L9tCbbT3uzU6MVmyq0YlOFVmyq0Ikm20frsn20LttH67J9tJKdfpq16StKszaFaS47c5jmsjNDabbF26A09wfYjlCas+kHSrM2zVCatWmK0pxNd4TSvGyQZmVvUJpt8VKUZm1KKE385xGMZrNzg9JsdhJKS7Ixms1OlJ7wNgVpwaYgLdgUo4XsBGkhOymBaEn2HKIF2St274tvWHbyuvuPNpFkU4HuPnyINpXoDi5lp0y3vsGL2emhm2/RaovXC+VzZ3O1xeuv99bmY9Jbht56azYHeh32VmZor+O4eJ6BLR6/+RJs8Zj18flwMgmQXWXgrIr2rZ0ujr6oLu0pgM6q96Y4RHYpfFldeQBcxGxZJtg6hN5VbgukXRUyW4J16aHv30NPPuTWAiPW0NvweMfmylKXx6vK53dhWXKmfMnzrLTKsUlQdcjrh9GgypTVRTUOOHpRWq7qimy+9bf9z0FRFtdb89ar1tu+6ezFC/6+ASlHGm62Nrh5TC5nGuj+hVu9G8lfXu7L/33eHWoQlvD73X5D/2GmOw/Rp0b6vFthTk30wZjN90uYvgDf7qdKpzmsph7pI32kj/SR/j9o9bfkKXgSi6ENU2BFO3UXPL9WdDS3Bw0mTI/7rf/ONLDY72Fz07Bk/6NCZpoS7f9ln5rGPKPu0XMyXFrVyT124mUaUI3bm+fW4dio1QGX/enCZPVinvihgjf2meJyoPjmt3PvKZm37gwzB4wzR216YU7yuIHPA2pEPATeN9CBA+ij8c/Ly5PZV9e9YTX1L3BFm7pGbht/AAAAAElFTkSuQmCC", "122:198"],
  ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHoAAADGBAMAAADvf4nZAAAAG1BMVEUAAAA+f6M+f6M+f6M+f6MwY4MjRmQVKkQHDSR4VxilAAAACXRSTlMAQIC///////8trPVxAAAFHElEQVR42uVa7XniMAwmpQPAlQEozQBcywCFCNoB0pYBAscAlGaAkmTsezBfiSTbkuHufpz/wvtIcmzp1Su3Wpesm/8UjVfUdS8n9gE8K7m3hzEC/5p0LJYlYIAJj5aBAcYcuAfS1Wf8Nj+8Ld0rtfhuTP+qfOuTNW5Mr6pKBCfG2wDwUUlWBgD4q8UAUxG4KgBgSB2fy9A748j1GwAQgo3xJvoW4EWKrlK867HcceP6EJ/SXIze4tMq3vFD4BO05TM5ugRI0JbLN62qLkOnzU/WBnj9a+jsyrbn4ejbv4lGX0yHxmdNh8bnvCfLaYe1BngOR+P7rUIXOC2q0Guc12JFcigBha1CZ8CktVz+uXBClqM3QItBTLL5F7s2C0M/aOFnorOt4SXoScuLTu20qUPRUymagpliYEM/MoSLRQ/oumfJGodOxPSUokGOZsqYCH0Nhs3anoSjSwWallAZ+t/3JdTzwkLDLejXcHQ7EH2NuKntLc7ZbvQ8HH0biL5G3KztYTj6W4GmBViGvkbcrO1+OHoN0O8OHp4sOdhTgNe1AvB0fwna3rHL0AD3KnQmFQxY6kDLd2L9Bmzxf1t+VdXXZvFmL7029KLWx5cLN5yim9tQpG61w9cJLhxwQR9ZGPjPQPQB3g9E79WOSSh6Dx9KyreVHSfB6DLlNk7cfZud64SizdUbewuwq6vAxhW9O2NcgTYb1wlFm7ZkGIze0d9J4J4fjHfC1Ra4SOlZ4+OqUpkKfFFjbQONm/dXletYMFEEXiLXI1C5niHXRyqVaosOzE7IzVWud5CkOVPteh+r3yrl4RkLwbPgwI1xLPeUm10ZtQROVOgpk7+nv6R6bEPELo8E4F0QuNn2+lc7s4cPQeDmm8+abh/WnLtniUO9L+qUZcqmCJTW787w4jCY6Q5GvO8ZLcbmn+/5kaiYihXFwJ3iNa2mbVYYibnIv5nOI+ZUlYiLfMv0a7VJUY1e9Zg7UHA04jSlqjPDiLn9Jass7DcJsdIe4zr9ZGZ1B0+DLh1o5PSkd4S9w4jueiZvPXo08LW85WIytqJhi+gkR9Pm0kKnQdNCp5EWemTTNejbS2UNKgZpJBVOSrruDPqPiGAC8e/Hk7Xf9aKPeYVtOH3oc1LiWj6Gizbijp0Dbo/4d+dSuDkhqkRZdze/frP47pbQesd6sy8jY9UtiWqz70+u6aI3tHa/G+PrjNf27dmhMb4uCfu3ZKYhO75ek8alTQ/LOSuilFkS15mMfEbjHzOGjs1pPu+fflzhxsVXibJTdPhH7DpXBU9jyYj8iFwHVwWmV2DbYP93zurPXoHzefMwD2YInNUOu431DK3DUMPXHs8Xn2NcffsoNfOwvTN14NBypsmOcessd+V6N8CPzqUMu802Yyd2/+Fm9zeWhkbWWUTWLtTV1XRq51jeCJLGItbN7U3Y4/oNnKnQjYaqrXhYQx/XaB71MP1UrHskkjWZns71y5SDb8zs44uUJo3oQd9SKZ9SJbTEzuR7NmbawJX0Y3OyptB4ytGiWGh8y7IiqeKS8uNlmfFPy4tDkXFOjXVUHCbRTmz835ehCqvpvfGZb8v40cHR+ItHEkxcPZtr3z9tY4c6R8+1U4eG79PcDnZ37IamT1e6aQtuET74JzXeHurQnrw3vd+kIvAhdIDpMhdPuBpd2YlvLPOq/NosFyAHW98VJ0KBhH1ZLAW3Wi36JPpR0/P+GHmf47jxD6Ng7ElxGnS7Qdg//0rkN3gCwtjrUSyOAAAAAElFTkSuQmCC", "122:198"],
  ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHoAAADGBAMAAADvf4nZAAAAG1BMVEUAAAA+f6M+f6M+f6M+f6MwY4MjRmQVKkQHDSR4VxilAAAACXRSTlMAQIC///////8trPVxAAAFf0lEQVR42sVabXLaQAyNbQ5AEh+AEB+Agg8QyEJ6ALfJAWjJAUzDAWLjY3fWGLCtp13JmU71L5m8WNJq9fG0NzdfkfDmH0kwXRhjFtPxEOyjOcs3PTg1V1kpPx+ajjyPvwDWwS9q//j946y8HJ3UgJ8flZU/Wf3TUgq+r/98V53lV/3zRGH0+r26yh+F6bXebXBVlWLdQwquqr39peTj1t+vVV+2Mr9H1mgCro4yx6VAbyuF5OPW6k2FJBNYnjCfPn3c4/bAGPNSYdka8+xGx8aYA4O2H5/5fLapOMk8fgtZq63kHr/F8KzbZ+5S3RjzxqOt31ZuxQ8OdOlUPXb5zIpT9dSteO231VDF3aqPfIrXqk/4GH/zoHNjnvgYP3jQBWt45AyVS8A8s+f14kPbWB94Xk24jYeaXbttwpi9qQajRWZXn0ysJhKzWTQ0eydEh+i0S/IPGbsjZPaW/I5Bx8DsklrDnHcK8mFOMxUTa8YYWHw2kjhHTqtrfld15o4hp+U1+q33qyV22nekeE/1DB93Qp1mk/99V/WCyWsg0grroW5NZcpBAJy2tTZ26jlXRUNwPTMbVjZLrw+t3mUsc7n926aP2dTwY8a1LiBOm6ON6s7x98eHo98ELj+n7nabz6TjlLp823wo9LbpyOUXD91f0ROu/m34vH/vBiOXF62IvkudLfaIRnm33t1Op7eupuGNcZqsoX+nkSadg+iBHb1tZfuGrWlekQ5RAT2wQj5DhQbl7ZkQHdEDU7h8RA9M4fKYHpjhOgzJcWsOjB53qRhbU1KFChvlwd3jYv4wIFg+jZkvmnu5eBgrgyXvjf4PqmDZ9qmDb5pgyfpoM1cEi6GyEqOPJ+Jhd6iOF96CY11oqJU2/1+Jg1+ufJyQYCl+9nTZ8nCQWeDsj21PQcND5KT9TBJqSPZY90DUWjfw5VD0CT7xB6pjhF4NRtfdw8wb5o5xrO+4kWgouB77cjC6JG1T7OIakOOWg9GkZ0skUxzLuujQfdZFdEnYPlmJ7rEusivGURdadIe6EF+xtt+ehqPzVoGVX7G26pPBaKv6cji6pbriegOvD0C3hrpIcb3pQDkagL72oS70cXdgY/2CZpLD3qbQ9Y4xfOxOLU3dBXR4nR1nTvS1dXmFtMuTC120mo53nmfDienY7ns2PM+G0XXD9jy/e0wNpGjPboPo8tIp1Hub9aFi+neIblXLIEEfP49rCUqKWavawWXAeW5BKbXs5E1EyZ9jFaG7aTNAqjdOR+hetYkxK8Gg+7QKIpgbsiul6fyz354AAqxBY6Zl5uORGpoOoMkwFsHpAaOPZBgL4OQyk86/1G0s+pM2lHTeK06hyirlphZYNGA9aepspkURmpYMFg04U4o+nlwrQtNSeUFv/Ow+KLSnSyZCgwbDor+696d26zT/itdodtCcGEVrooXmc02kJtzlE90SWkM1NxRN3/LsgCd/aWaSUFR8VowgIynNyKBXVFQDzMRKKxHqkeVVEDHQ8gqMtjTy6g83ROLOA26nxF2PDZeXwR0X3HaIuz3odHGnCVcO4i4XsufiDhvy/uLunt/hSiYLxm3CqYZbw8omKvEKmFsPxtoRvLMejJSqd589BEanet5l1xOd6lm3XOhUL3sEoU71vL8WUKme9Z9raFQHD00UqoNHLvKAQW+D3G+RXIXG/w7K+yYqFn4cb5JDI2LKuE1yInJ7zrxDi2DW97Kx7Y/7+Kot+wQuNF7HFY6VbGw8p4YY8O7T0Fcl+951nEP3vefNYuKC732PNcPe21LBxqPvOGw7u22hb2pfFZueju4nuGLLhODyDRf3jlm2XXM9g/Zv9gg8AeC5fD58NPKNJpC7VLxNhXI7FW5yWftlW+T/9O7+L6eywbZXYxkFAAAAAElFTkSuQmCC", "122:198"],
  ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHoAAADGBAMAAADvf4nZAAAAG1BMVEUAAAA+f6M+f6M+f6M+f6MwY4MjRmQVKkQHDSR4VxilAAAACXRSTlMAQIC///////8trPVxAAACLElEQVR42u2aXVLCMBRGg7AAZFgAYBeAyAKEfhUXwCgLQGEBjHYBYLNsJ00rqfQn93bUB+/33DNJTm6SPlyl2uTqn9JOrn1Twg7m8E04/sZ2AlAyK9I0GLh14SGomTriQU+/OO/o1TMva/P5ojD0s/ZOsnUHD2iw1np7HrwD4IEE62QNhJbuAtjTaH0CMMonThxaa73Op84YWusjsMyMR2RYJwCyZdMnnk59ZKt0w6APtloDzrJT6/dKqTkQM+gPK30OMGCjbZluWPT7tLa1ytuwMx39Cd3eGnPHsv3m19qidZ33gBWD3tozxjvf5oT2s0txz1Ee5vfaiqM8vZnMwuln9JTfildglPrh6yE0b8mGpzx7DrBjKVe2WIGn3XtNqpTng9fmoUq514/Hqkp5+ow2/TBtKpX74PtK5Ra/qaXjauUZP5hU5PIYucqbfmUblNen26C8PsMm5bUJGpXXZe6hvDIdUS7KRbkoF+WiXJSLclEuykW5KBflolyUi3JRLspFuSgX5aJclItyUS7KRbkoP6fXSvmwlfIS2l+52e6YrbyEJigvoQnKS2iC8hJrBOUlR4yg3FTLI1v5ZaVSlF+26RwJytMWwPibtKk/HRS1JSAoT6VHxVrxl2bbdPYlTY3+F1tUaKicUuih0zBqVg0K7Darmk5Q2sSzPpunWCdv62IHrf/gXyEOXWwQDvtU2u0RGpFhp8lnrBjJmnzCkeLlenI3G6sfTrvu9U+nZ59JxlcgsQAAAABJRU5ErkJggg==", "122:198"],
  ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHoAAADGBAMAAADvf4nZAAAAG1BMVEUAAAA+f6M+f6M+f6M+f6MwY4MjRmQVKkQHDSR4VxilAAAACXRSTlMAQIC///////8trPVxAAAFSUlEQVR42uVa63niOhDlVQCwFACJCyCBAi5Yhi3ASSgACAVwEwoAW2Xfzw/A9pyRRmizf65+hhzmKc2ZYVotn9P5n6LNZzAYPIp8mqnszJ76ztj2XN3PqyN+qGonnLgIDlTzvD6m9fUs+67gt/1+/3aDy9Cl2u8nXZzvXfGHFzk4Ouj7+Yql8F+FYF07aSF+bM3c/N8+dfP8mwfO5rncYx9aY/jCDO5yYK23dt0z0SsI1mlsC1vmsuikGbhFeJ4nB82di1n4SCm11vzJTJ+yojPVTgZ0kkXN5HCT6EL4mHd4dDKiEz7mWZpttLYK73M+iyzgXPiUU3xtQ2fCl5ziByv6wqgeCBQvEu4fHOyNHZ2pHuJgnwToBKo+Yi9X48TI63OZ4lofQcK0hYrnqocgXpEInHu9T81ey9CZ16c02hshGhguNjtPt/BRs5HhPbnZecTHTadtxOhj020BvF9fcb0a3g1fNDPthIsP+NakeceR0y5l2T8At4WNPF0h5+SHfqKUagRsjfWGwuN6yLpK/UaiwxkUvq2HDAQsKYpWXtpO5pCBgB3LjEKv/Ln+tgX0++NrUAOqelIP+FwpNpm7NJoEHdFgL9nrl9bThX79+f719Opb0ZWg9Gg468lGHVNJiC5NpRoaJGolGTvoUxs6rHwaUc1MaV7zC4/+Ax2VRTbNpe1fk23xGvS5Hzo0fBpb4h3LswXnuTRTAbry+Izc71jlhs7Js9VA03y484u29XWg6OySTYbPs9fJyPoygVdxW+lg1+YyOKIv8rmCPphf5B59s9M7OLIUcBDSiuroo379mqwQIS3OSZvSHD4+Wu/2nyedfu0+QAUOm4RLTFua4WaYh4GpLgSshznnZnswAuVfTlS7Um4PiEdxFRzMVrQ1kBp+oS1ZIDf8SHsqB8Nj2ge7dRakIiip4RfUiQZShr5FrWRPqHoK2/+OUPUL10mK0VPkNXEfukQtsNjnRPVAnC0pnXtIe/cyU8PHevfrHRs3r5jT/V48Euw78X8k0XC6BS5taJ7qi0cuGLpmHSfFmz10z03xxvMSuPTP5GlzNLtuuKvZ9bet55JoxPDApYgRw3Ed2b1/ZvcGlv+K4biG5e13VMz9N5pv/xFpqVIm6NOb2xBhqpE9NBO/0SbQKVYIE0ObjlenA6LYEA0sv7EPQFIzq8P28HmmZk+TAbL8RlUBQb7U7v8vkMnXiQ1ievWJbRtMea8hAwFLG9UGTZjLkIGAJXSYg6YafRywIxhibXDIADcndA7MLM/F/4BwkzrXhU0TRqekUIGLdCnShSZLQkeelEOz6AvlNZRDJze0beqIuslSQTgXGFNq8VuO7kunA3NzZ29Bq59Hs7MF21zAhPadt/hq7uO1uSfaL1t8MtXvlnjfUI/Xwe9l8nsV/V5kv2rgV4n8qqBfBfar/izzqAabZx4c61lWli941sMyrpf7tgrPuHi2F04GT3ML2/NjmgaWy3G96kXCDHtrYKnV1gKz+/T6+9i7md1znUVB0T8tnQXb1aTf+2/7xMaro/Ls5vw6Sb8u1q+D9uze/SYHflMLv4mJ57TGb1LkN6XynJD5Tec8J4MdmfD8xenjjbuNKFMWzCZVJHE4XmiSCD+yy1QdJdrEYnapcuErq8teTBtoH+Z7zW+g5TE3wPP3fWrZ0DyYwEvbwiHjucS+Lhmw8ESyqhkwm5Y70ZZpuZy6qotPYuGKaqesuxXx5YaofcmzAldv5a9r1+3YULRbO1TwhGNZf9fx2epttVrPBOyykNwUv3Rdph7ObtjZ5JH+dpD/itxv/dTx67//A4PQhxCh1koOAAAAAElFTkSuQmCC", "122:198"],
  ["data:image/png;base64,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", "122:198"],
  ["data:image/png;base64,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", "240:198"]
];

// src/tv/shell.js
var PILL_TOP = 8;
var TV_RIGHT = 96;
var SIZES = [16, 24, 32, 40, 48, 64, 80, 96, 120, 160, 200, 240, 320, 400, 480, 560, 640];
var SPACES = [0, 4, 8, 12, 16, 24, 32, 48];
var snap = (n) => SIZES.find((x2) => x2 >= n) || SIZES[SIZES.length - 1];
var sp2 = (n) => {
  const v = SPACES.find((x2) => x2 >= n);
  return v === void 0 ? SPACES[SPACES.length - 1] : v;
};
var dp = (v) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 400) : 0;
};
function capsOf(ctx) {
  const c = ctx && typeof ctx === "object" ? ctx : {};
  const list = Array.isArray(c.caps) ? c.caps : [];
  const i2 = c.insets && typeof c.insets === "object" ? c.insets : {};
  return {
    immersive: list.includes("immersive"),
    focusDetails: list.includes("focusDetails"),
    searchHere: list.includes("searchHere"),
    focusLogo: list.includes("focusLogo"),
    insets: { top: dp(i2.top), bottom: dp(i2.bottom), left: dp(i2.left), right: dp(i2.right) }
  };
}
var SECTIONS2 = [
  { id: "home", label: "Inicio", labelEn: "Home" },
  { id: "movies", label: "Pel\xEDculas", labelEn: "Movies", columnId: 3723 },
  { id: "series", label: "Series", labelEn: "Series", columnId: 3724 },
  { id: "anime", label: "Anime", labelEn: "Anime", columnId: 71841 },
  { id: "kids", label: "Kids", labelEn: "Kids", columnId: 3725 },
  { id: "live", label: "En vivo", labelEn: "Live" },
  { id: "explore", label: "Explorar", labelEn: "Explore" }
];
var NAV_RE = /^nav\.(home|movies|series|anime|kids|live|explore|menu)$/;
var navSection = (name) => {
  const m = typeof name === "string" ? NAV_RE.exec(name) : null;
  return m ? m[1] : null;
};
var twin = (es, en, k = "labelText") => ({ [k]: es, [k + "En"]: en });
function tvNav(section3, c) {
  const search3 = c.searchHere ? { go: { search: { q: "" } } } : { go: { searchScreen: true } };
  const tabs = [...SECTIONS2, { id: "menu", label: "M\xE1s", labelEn: "More" }].map((s) => ({ value: s.id, label: s.label, labelEn: s.labelEn }));
  return { type: "Row", key: "tvNav", gap: 8, crossAxisAlignment: "center", children: [
    { type: "Image", key: "tvWordmark", url: LOGO, aspect: "1:1", fit: "contain", h: 32, alt: "Oleada TV", altEn: "Oleada TV" },
    { type: "tabs", key: "tvTabs", flex: 1, divider: false, onChange: "nav", tabs, ...tabs.some((t5) => t5.value === section3) ? { value: section3 } : {} },
    { type: "IconButton", key: "nav-search", icon: "search", ...twin("Buscar", "Search"), ...twin("Buscar", "Search", "tooltip"), onPressed: search3 }
  ] };
}
function rowWrap(n) {
  if (!n || typeof n !== "object" || Array.isArray(n)) return n;
  let out = Array.isArray(n.children) ? { ...n, children: n.children.map(rowWrap) } : n;
  if (out.type === "SingleChildScrollView" && out.direction === "horizontal" && out.children.length > 1) {
    const { gap, children, ...rest } = out;
    out = { ...rest, children: [{ type: "Row", key: out.key + "-in", ...gap != null ? { gap } : {}, children }] };
  }
  return out;
}
function tvShell(ctx, { section: section3 = "home", body, root = {}, inset = true, back = [] } = {}) {
  const c = capsOf(ctx);
  const nodes = (Array.isArray(body) ? body : [body]).map(rowWrap);
  const { insets } = c;
  if (c.immersive || !inset) {
    const content = inset ? [{ type: "Column", key: "cineBody", positioned: { top: 0, left: 0, right: 0, bottom: 0 }, children: [
      { type: "Spacer", key: "cineTop", h: snap(PILL_TOP + 56) },
      { type: "Column", key: "cineContent", flex: 1, padding: { start: sp2(insets.left), end: sp2(insets.right), bottom: sp2(insets.bottom) }, children: nodes }
    ] }] : nodes;
    const nav = { ...tvNav(section3, c), positioned: { top: PILL_TOP + insets.top, left: 48 + insets.left, right: TV_RIGHT + insets.right } };
    const topScrim = { type: "Image", key: "tvScrimTop", url: SCRIM_TOP, fit: "cover", alt: "", altEn: "", h: snap(140 + insets.top), positioned: { top: 0, left: 0, right: 0, height: snap(140 + insets.top) } };
    return { type: "Scaffold", ...c.immersive ? { immersive: true } : {}, ...root, body: { type: "Stack", key: "cine", children: [...back, topScrim, ...content, nav] } };
  }
  return { type: "Scaffold", ...root, body: { type: "Column", key: "cine", children: [tvNav(section3, c), { type: "Column", key: "cineContent", flex: 1, children: nodes }] } };
}

// src/momentos.js
var MOMENTS_URL = "https://github.com/xuper-plugin/kino-plugin-oleadatv/releases/download/home/momentos.json";
var MOMENTS_RAW_URL = "https://raw.githubusercontent.com/xuper-plugin/kino-plugin-oleadatv/data/momentos.json";
var MOMENTS = ["manana", "tarde", "noche", "trasnocho"];
var KEY4 = "oltv:moments";
var TTL_MS = 2 * 3600 * 1e3;
var MAX_AGE_MS2 = 12 * 3600 * 1e3;
var TIMEOUT_MS = 4e3;
var MAX_STORED = 80 * 1024;
var momentAt = (h) => h >= 5 && h < 12 ? "manana" : h >= 12 && h < 18 ? "tarde" : h >= 18 && h < 23 ? "noche" : "trasnocho";
var okItem2 = (i2) => !!(i2 && /^[0-9A-Fa-f]{32}$/.test(i2.id) && typeof i2.ref === "string" && i2.ref && typeof i2.title === "string" && i2.title && typeof i2.poster === "string" && i2.poster.startsWith("https://"));
var pair = (p) => p && typeof p.es === "string" && p.es ? { es: p.es, en: typeof p.en === "string" && p.en ? p.en : p.es } : void 0;
function parseMoment(m) {
  if (!m || !Array.isArray(m.hero) || !Array.isArray(m.rows)) return null;
  const seen = /* @__PURE__ */ new Set();
  const take = (i2, extra) => {
    if (!okItem2(i2)) return null;
    const keys = [i2.id, ...i2.ids?.tmdb ? [`${i2.kind}:${i2.ids.tmdb}`] : []];
    if (keys.some((k) => seen.has(k))) return null;
    keys.forEach((k) => seen.add(k));
    return packItem({ id: i2.id, ref: i2.ref, title: i2.title, kind: i2.kind, poster: i2.poster, ...i2.year ? { year: i2.year } : {}, ...extra });
  };
  const hero2 = m.hero.map((i2) => take(i2, { ...i2?.backdrop ? { backdrop: i2.backdrop } : {}, ...pair(i2?.tag) ? { tag: pair(i2.tag) } : {}, ...pair(i2?.genre) ? { genre: pair(i2.genre) } : {} })).filter(Boolean).slice(0, 4);
  const rows = m.rows.filter((r) => r && typeof r.id === "string" && r.id && typeof r.title === "string" && r.title && Array.isArray(r.items)).slice(0, 5).map((r) => ({
    id: r.id,
    title: r.title,
    titleEn: r.titleEn || r.title,
    ...r.wide ? { wide: true } : {},
    items: r.items.map((i2) => take(i2, r.wide && i2?.backdrop ? { backdrop: i2.backdrop } : {})).filter(Boolean).slice(0, 15)
  })).filter((r) => r.items.length);
  return hero2.length && rows.length ? { hero: hero2, rows } : null;
}
function parseMoments(j, now = Date.now()) {
  const at = Date.parse(j?.generatedAt);
  if (j?.v !== 1 || !Number.isFinite(at) || now - at > MAX_AGE_MS2) return null;
  const moments = {};
  for (const k of MOMENTS) if (!(moments[k] = parseMoment(j.moments?.[k]))) return null;
  return moments;
}
var mem2 = null;
var storedRaw = () => {
  try {
    return globalThis.kino.storage.get(KEY4) || null;
  } catch (_) {
    return null;
  }
};
function stored() {
  const raw = storedRaw();
  if (!raw) return mem2 && mem2.raw === null ? mem2.value : null;
  if (mem2 && mem2.raw === raw) return mem2.value;
  try {
    const s = JSON.parse(raw);
    if (!MOMENTS.every((k) => s.moments[k].hero.length && s.moments[k].rows.length)) return null;
    mem2 = { raw, value: { at: s.at, moments: s.moments } };
    return mem2.value;
  } catch (_) {
    return null;
  }
}
function readMoment(key) {
  const m = stored()?.moments[key];
  return m ? { hero: m.hero.map(unpackItem), rows: m.rows.map((r) => ({ ...r, items: r.items.map(unpackItem) })) } : null;
}
var momentsStale = (now = Date.now()) => {
  const s = stored();
  return !s || !(now - s.at < TTL_MS);
};
async function fetchFrom(url) {
  try {
    const res = await globalThis.kino.fetch(url, { method: "GET", cookies: false, timeoutMs: TIMEOUT_MS });
    const st = Number(res?.status) || 0;
    if (st && (st < 200 || st >= 300)) return null;
    return parseMoments(JSON.parse(typeof res?.text === "function" ? await res.text() : String(res?.body || "")));
  } catch (_) {
    return null;
  }
}
async function refreshMoments() {
  if (!momentsStale()) return false;
  const moments = await fetchFrom(MOMENTS_RAW_URL) || await fetchFrom(MOMENTS_URL);
  if (!moments) return false;
  const at = Date.now();
  let raw = JSON.stringify({ at, moments });
  try {
    if (raw.length > MAX_STORED) throw new Error("big");
    globalThis.kino.storage.set(KEY4, raw);
  } catch (_) {
    raw = null;
  }
  mem2 = { raw, value: { at, moments } };
  return true;
}

// src/ui/momentos.js
var t2 = (text3, textEn, extra) => ({ type: "Text", text: text3, textEn, ...extra });
var picture = (url, extra) => ({ type: "Image", url, fit: "cover", alt: "", altEn: "", ...extra });
var FILL2 = { top: 0, left: 0, right: 0, bottom: 0 };
var PAD = { start: 16, end: 16 };
var pct2 = (v) => `${Math.min(100, Math.round(v * 1e6) / 1e4)}%`;
var place = (x2, y, w, h, W, H) => ({ left: pct2(x2 / W), top: pct2(y / H), width: pct2(w / W), height: pct2(h / H) });
var PHONE2 = { alignSelf: "center", maxWidth: { medium: 480, expanded: 480 } };
var PILLS = { manana: ["Ma\xF1ana", "Morning"], tarde: ["Tarde", "Afternoon"], noche: ["Noche", "Night"], trasnocho: ["Trasnocho", "Late night"] };
var NOW = { manana: ["Buenos d\xEDas", "Good morning"], tarde: ["Buenas tardes", "Good afternoon"], noche: ["Buenas noches", "Good evening"], trasnocho: ["Buenas noches", "Good evening"] };
var LATER = { manana: ["Para la ma\xF1ana", "For the morning"], tarde: ["Para la tarde", "For the afternoon"], noche: ["Para la noche", "For the evening"], trasnocho: ["Para el trasnocho", "For late night"] };
var PHRASE = {
  manana: ["con los ni\xF1os en la casa", "with the kids at home"],
  tarde: ["anime y acci\xF3n", "anime and action"],
  noche: ["para quedarse despierto", "a night to stay up"],
  trasnocho: ["con la luz apagada", "with the lights off"]
};
var DAYS = [["Domingo", "Sunday"], ["Lunes", "Monday"], ["Martes", "Tuesday"], ["Mi\xE9rcoles", "Wednesday"], ["Jueves", "Thursday"], ["Viernes", "Friday"], ["S\xE1bado", "Saturday"]];
function kickoff(start, now = /* @__PURE__ */ new Date()) {
  const d = new Date(start || NaN);
  if (!(d.getTime() > now.getTime())) return null;
  const midnight = (x2) => new Date(x2.getFullYear(), x2.getMonth(), x2.getDate()).getTime();
  const days = Math.round((midnight(d) - midnight(now)) / 864e5), pm = d.getHours() >= 12;
  const [es, en] = days === 0 ? ["Hoy", "Today"] : days === 1 ? ["Ma\xF1ana", "Tomorrow"] : DAYS[d.getDay()];
  const hm = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
  return [`${es} ${hm} ${pm ? "p. m." : "a. m."}`, `${en} ${hm} ${pm ? "PM" : "AM"}`];
}
var liveTitle = (items) => items.length && items.every((m) => kickoff(m.start)) ? ["Pr\xF3ximos partidos", "Upcoming matches"] : ["En vivo ahora", "Live now"];
var WEEKEND_TITLE = "Marat\xF3n de fin de semana";
var brand = (key) => ({ type: "Row", key: "brand", gap: 4, crossAxisAlignment: "center", children: [
  t2("Oleada", "Oleada", { style: "h3", bold: true }),
  t2("TV", "TV", { style: "h3", bold: true, ...key === "noche" || key === "trasnocho" ? { color: "primary" } : {} })
] });
var menuButton = { type: "IconButton", key: "momentMenuBtn", icon: "more_vert", labelText: "Men\xFA", labelTextEn: "Menu", onPressed: { ui: [{ open: "momentMenu" }] } };
function menu(hasLive, adults) {
  const item = (label, labelEn, onTap) => ({ label, labelEn, onTap });
  const world = (label, labelEn, id) => item(label, labelEn, { event: "openWorld", arg: id });
  return { type: "PopupMenuButton", key: "momentMenu", anchor: "momentMenuBtn", items: [
    world("Pel\xEDculas", "Movies", "3723"),
    world("Series", "Series", "3724"),
    world("Kids", "Kids", "3725"),
    world("Anime", "Anime", "71841"),
    ...hasLive ? [world("En vivo", "Live", "live")] : [],
    item("Filtrar", "Filter", { event: "toFilter" }),
    ...adults ? [item("+18", "+18", { event: "toAdult" })] : [],
    item("Ajustes", "Settings", { event: "toSettings" })
  ] };
}
var pill = (k, selected) => ({
  type: "Stack",
  key: "moment-" + k,
  radius: "full",
  ...selected ? { background: "primary" } : {},
  onTap: { event: "moment", arg: k },
  children: [
    ...selected ? [] : [picture(VEIL, { h: 48, positioned: FILL2 })],
    t2(...PILLS[k], { style: "p", bold: true, maxLines: 1, padding: { top: 8, bottom: 8, ...PAD } })
  ]
});
var HERO = 380;
var SPOTS = [[0, 0, 219, 380], [229, 0, 151, 185], [229, 195, 151, 185]];
function heroCard(i2, n, scrim, goTitle2) {
  const [x2, y, w, h] = SPOTS[n], big = n === 0, aspect = `${w}:${h}`;
  return { type: "Stack", key: "hero-" + i2.id, radius: "large", onTap: goTitle2(i2), positioned: place(x2, y, w, h, HERO, HERO), children: [
    picture(i2.poster, { aspect, alt: i2.title, altEn: i2.title }),
    picture(scrim, { aspect, positioned: FILL2 }),
    { type: "Column", key: "hero-t-" + i2.id, gap: 4, positioned: { left: 13, right: 10, bottom: 11 }, children: [
      ...big && i2.tag ? [{ type: "Row", key: "hero-tag", alignSelf: "start", background: "primary", radius: "full", padding: { x: 8, y: 4 }, children: [
        t2(i2.tag.es, i2.tag.en, { style: "caption", bold: true, maxLines: 1 })
      ] }] : [],
      t2(i2.title, i2.title, { style: big ? "h2" : "h4", bold: true, maxLines: 2 }),
      ...i2.genre ? [t2(i2.genre.es, i2.genre.en, { style: "caption", maxLines: 1, opacity: 0.8 })] : []
    ] }
  ] };
}
function hero(items, art, goTitle2) {
  return { type: "Stack", key: "hero", fill: true, ...PHONE2, margin: PAD, children: [
    picture(CLEAR, { key: "hero-size", aspect: "1:1" }),
    ...items.slice(0, 3).map((i2, n) => heroCard(i2, n, art.scrim, goTitle2))
  ] };
}
var rowTitle = (r, date) => r.title === WEEKEND_TITLE && date.getDay() >= 1 && date.getDay() <= 4 ? ["Para seguir entre semana", "Keep watching this week"] : [r.title, r.titleEn];
function row(r, goTitle2, date) {
  const [es, en] = rowTitle(r, date);
  const card2 = (c) => ({ type: "Column", key: `m-${r.id}-${c.id}`, w: r.wide ? 240 : 120, padding: { end: r.wide ? 4 : 12 }, radius: r.wide ? "large" : "medium", onTap: goTitle2(c), children: [
    picture(r.wide && c.backdrop || c.poster, { aspect: r.wide ? "236:134" : "2:3", radius: r.wide ? "large" : "medium", alt: c.title, altEn: c.title })
  ] });
  return [
    t2(es, en, { key: "mhead-" + r.id, style: "h3", bold: true, maxLines: 1, padding: { top: 24, bottom: 8, ...PAD } }),
    { type: "SingleChildScrollView", key: "mrow-" + r.id, direction: "horizontal", gap: r.wide ? 8 : 0, padding: { start: 16, end: 4 }, children: r.items.map(card2) }
  ];
}
var pinRow = (logo) => ({
  type: "Row",
  key: "home-pin",
  background: "surface",
  radius: "large",
  margin: { top: 16, start: 16, end: 16 },
  padding: { top: 8, bottom: 8, start: 12, end: 4 },
  gap: 8,
  crossAxisAlignment: "center",
  children: [
    { type: "Image", key: "home-pin-av", url: logo, aspect: "1:1", fit: "contain", w: 32, h: 32, radius: "medium", alt: "", altEn: "" },
    t2("Ponla en tu pantalla de inicio", "Put it on your home screen", { key: "home-pin-h", style: "p", bold: true, flex: 1, maxLines: 2 }),
    { type: "TextButton", key: "home-pin-yes", labelText: "Agregar", labelTextEn: "Add", onPressed: { event: "pinYes" } },
    { type: "IconButton", key: "home-pin-no", icon: "close", labelText: "Ahora no", labelTextEn: "Not now", onPressed: { event: "pinNo" } }
  ]
});
function momentPage({ chosen, current, data, date, header, top, bottom, middle, hasLive, adults, goTitle: goTitle2, budget }) {
  const art = ART[chosen], day = date.getDay();
  const [es, en] = chosen === current ? NOW[chosen] : LATER[chosen];
  const head = [
    ...header,
    { type: "Column", key: "greeting", gap: 4, padding: { bottom: 16, ...PAD }, children: [
      t2(es, en, { style: "h1", bold: true, maxLines: 2 }),
      t2(`${DAYS[day][0]}, ${PHRASE[chosen][0]}`, `${DAYS[day][1]}, ${PHRASE[chosen][1]}`, { style: "label" })
    ] },
    {
      type: "SingleChildScrollView",
      key: "moments",
      direction: "horizontal",
      gap: 8,
      padding: { bottom: 16, ...PAD },
      children: MOMENTS.map((k) => pill(k, k === chosen))
    },
    hero(data.hero, art, goTitle2),
    ...middle,
    menu(hasLive, adults)
  ];
  const rows = data.rows.map((r) => row(r, goTitle2, date));
  const room = budget(head);
  let used = rows.reduce((n, r) => n + room.count(r), 0);
  while (used > room.max && rows.length) used -= room.count(rows.pop());
  const lead = header.length + 3;
  return { type: "Stack", key: "momentStack", flex: 1, children: [
    // el color de la página: el tema de Kino es uno solo, así que se cubre con una imagen fija detrás
    picture(art.bg, { key: "bg", aspect: "9:20", positioned: FILL2 }),
    { type: "ListView", key: "momentScroll", gap: 0, positioned: FILL2, items: [
      { type: "Stack", key: "momentTop", fill: true, children: [
        picture(art.sky, { key: "sky", aspect: `412:${340 + top}`, positioned: { top: 0, left: 0, right: 0 } }),
        picture(art.deco, { aspect: "220:180", positioned: { top, right: 0, width: 220, height: 180 } }),
        { type: "Column", key: "momentPage", fill: true, children: head.slice(0, lead) }
      ] },
      ...head.slice(lead),
      ...rows.flat(),
      { type: "Spacer", key: "momentEnd", h: bottom }
    ] }
  ] };
}

// src/tv/view.js
var ART2 = "https://raw.githubusercontent.com/xuper-plugin/kino-plugin-oleadatv/main/assets/";
var MORE_POSTER = ART2 + "more-poster.png";
var MORE_BACKDROP = ART2 + "more-backdrop.png";
var INFO_H = 240;
var NAV_CLEAR = 64;
var POSTER_H = 160;
var TOP_N = 10;
var NODE_BUDGET = 560;
var FILL3 = { top: 0, left: 0, right: 0, bottom: 0 };
var KIND = { movie: ["Pel\xEDcula", "Movie"], series: ["Serie", "Series"] };
var twin2 = (es, en, k = "text") => ({ [k]: es, [k + "En"]: en });
var slug = (id) => String(id).replace(/[^A-Za-z0-9_-]/g, "_");
var heading = (key, es, en) => ({ type: "Text", key, style: "h5", bold: true, ...twin2(es, en) });
var count = (n) => Array.isArray(n) ? n.reduce((a, x2) => a + count(x2), 0) : n && typeof n === "object" ? (n.type ? 1 : 0) + Object.values(n).reduce((a, x2) => a + count(x2), 0) : 0;
var isLive = (r) => r && Array.isArray(r.items) && r.items.length > 0 && r.items[0].kind === "live";
var titleGo = (c) => ({ ref: c.ref, kind: c.kind, id: c.id, title: c.title });
var cardItem = (c) => {
  const bd = c.backdrop || (typeof c.bd === "string" && c.bd ? c.bd.startsWith("/") ? "https://image.tmdb.org/t/p/w780" + c.bd : c.bd : "");
  return { id: c.id, ref: c.ref, kind: c.kind, title: c.title, poster: c.poster || bd, ...bd ? { backdrop: bd } : {}, ...c.year ? { year: c.year } : {} };
};
var lineOf = (c) => {
  const [es, en] = KIND[c.kind] || KIND.movie;
  return [[es, c.year, c.genre].filter(Boolean).join(" \xB7 "), [en, c.year, c.genre].filter(Boolean).join(" \xB7 ")];
};
var moreCard = (key, onTap, size = "medium") => ({
  type: "titleCard",
  key: key + "-more",
  size,
  onTap,
  item: { id: key + "-more", ref: key + "-more", title: "Ver todo", kind: "movie", poster: MORE_POSTER, backdrop: MORE_BACKDROP }
});
function railNode(row2, items, focus) {
  const key = "rail-" + slug(row2.id);
  const titleEn = row2.titleEn || row2.title;
  const cards2 = items.map(cardItem);
  if (!focus) return { type: "titleRail", key, title: row2.title, titleEn, ...row2.ref ? { ref: row2.ref } : {}, items: cards2 };
  return { type: "Column", key, gap: 8, children: [
    { type: "Text", key: key + "-title", style: "h5", bold: true, ...twin2(row2.title, titleEn) },
    { type: "SingleChildScrollView", key: key + "-row", direction: "horizontal", gap: 12, children: [
      ...cards2.map((it, i2) => ({
        type: "titleCard",
        key: `${key}-${it.id}`,
        item: it,
        size: "medium",
        focusData: focus(items[i2])
      })),
      ...row2.ref ? [moreCard(key, { event: "openGenre", arg: row2.id })] : []
    ] }
  ] };
}
function top10Node(items, focus) {
  const h = POSTER_H;
  const numH = snap(h * 0.75);
  const posterW = Math.round(h * 2 / 3);
  const cell = (c, i2) => {
    const [url, aspect] = NUMBERS[i2];
    const [aw, ah] = aspect.split(":").map(Number);
    const numW = Math.round(numH * aw / ah);
    const lap = Math.round(numW * 0.45);
    return { type: "Stack", key: "top-" + c.id, w: snap(numW - lap + posterW), h, onTap: { go: { title: titleGo(c) } }, ...focus ? { focusData: focus(c) } : {}, children: [
      { type: "Image", key: "topPoster-" + c.id, url: c.poster || c.backdrop, aspect: "2:3", fit: "cover", h, w: snap(posterW), radius: "medium", alt: c.title, altEn: c.title, positioned: { left: numW - lap, top: 0 } },
      { type: "Image", key: "topN-" + c.id, url, aspect, fit: "contain", h: numH, w: snap(numW), alt: String(i2 + 1), altEn: String(i2 + 1), positioned: { left: 0, bottom: 0 } }
    ] };
  };
  return { type: "Column", key: "top10", gap: 8, children: [
    heading("top10Title", "Top 10 de la semana", "This week's Top 10"),
    { type: "SingleChildScrollView", key: "top10Row", direction: "horizontal", gap: 16, children: items.map(cell) }
  ] };
}
var ROLES = ["primaryContainer", "surfaceVariant"];
function moodsNode(rows) {
  const tile = (r, i2) => ({
    type: "Column",
    key: "mood-" + slug(r.id),
    w: 160,
    h: 80,
    radius: "medium",
    background: ROLES[i2 % ROLES.length],
    align: "center",
    justify: "center",
    onTap: { event: "openGenre", arg: r.id },
    children: [{ type: "Text", key: "moodLabel-" + slug(r.id), style: "label", bold: true, textAlign: "center", maxLines: 2, ...twin2(r.title, r.titleEn || r.title) }]
  });
  return { type: "Column", key: "moods", gap: 8, children: [
    heading("moodsTitle", "\xBFQu\xE9 te provoca?", "What are you in the mood for?"),
    { type: "SingleChildScrollView", key: "moodsRow", direction: "horizontal", gap: 8, children: rows.map(tile) }
  ] };
}
function liveNode(row2, liveCard2) {
  return { type: "Column", key: "tvLive", gap: 8, children: [
    { type: "Row", key: "tvLive-head", gap: 8, crossAxisAlignment: "center", children: [
      { type: "Text", key: "tvLive-title", style: "h5", bold: true, flex: 1, ...twin2(...liveTitle(row2.items)) },
      { type: "TextButton", key: "tvLive-more", ...twin2("Ver canales", "See channels", "labelText"), onPressed: "nav.live" }
    ] },
    { type: "SingleChildScrollView", key: "tvLive-row", direction: "horizontal", gap: 12, children: row2.items.slice(0, 8).map((m) => {
      const { margin, ...card2 } = liveCard2(m);
      return { ...card2, w: 320 };
    }) }
  ] };
}
function homeView(ctx, state, deps) {
  const c = capsOf(ctx);
  const fd2 = c.focusDetails;
  const side2 = sp2(48 + c.insets.left);
  const rows = state.home;
  const featured2 = Array.isArray(state.featured) ? state.featured : [];
  const backdropOf = new Map(featured2.filter((f) => f.backdrop).map((f) => [f.id, f.backdrop]));
  const fl2 = fd2 && c.focusLogo;
  const logoOf = (card2) => fl2 && card2 && typeof card2.lg === "string" && card2.lg.startsWith("/") ? "https://image.tmdb.org/t/p/w500" + card2.lg : "";
  const focus = fd2 ? (card2) => {
    const [es, en] = lineOf(card2);
    const bd = card2.backdrop || (card2.bd ? card2.bd.startsWith("/") ? "https://image.tmdb.org/t/p/w780" + card2.bd : card2.bd : "") || backdropOf.get(card2.id);
    return { ...bd ? { backdrop: bd } : {}, title: card2.title, titleEn: card2.title, subtitle: es, subtitleEn: en, ref: card2.ref, kind: card2.kind, id: card2.id, ...logoOf(card2) ? { logo: logoOf(card2) } : {} };
  } : null;
  const live = rows.find(isLive);
  const vod = rows.filter((r) => !isLive(r) && r.items.some((i2) => i2.poster || i2.backdrop));
  const topItems = [], topSeen = /* @__PURE__ */ new Set();
  for (let k = 0; topItems.length < TOP_N && vod.some((r) => k < r.items.length); k++) {
    for (const r of vod) {
      const i2 = r.items[k];
      if (i2 && (i2.poster || i2.backdrop) && !topSeen.has(i2.id)) {
        topSeen.add(i2.id);
        topItems.push(i2);
        if (topItems.length >= TOP_N) break;
      }
    }
  }
  const restRows = vod;
  const lead = featured2[0] || vod[0] && vod[0].items[0] || null;
  const firstBackdrop = lead && lead.backdrop || (featured2.find((f) => f.backdrop) || {}).backdrop || "";
  const slot = (name) => fd2 ? { focusSlot: name } : {};
  const back = [
    ...lead && firstBackdrop ? [{ type: "Image", key: "tvBackdrop", url: firstBackdrop, fit: "cover", alt: lead.title, altEn: lead.title, positioned: FILL3, ...slot("backdrop") }] : [],
    { type: "Image", key: "tvScrimRight", url: SCRIM_RIGHT, fit: "cover", alt: "", altEn: "", positioned: FILL3 },
    { type: "Image", key: "tvScrimDown", url: SCRIM_DOWN, fit: "cover", h: 320, alt: "", altEn: "", positioned: { left: 0, right: 0, bottom: 0, height: 320 } }
  ];
  const leadLogo = logoOf(lead) || (fl2 ? [...topItems, ...restRows.flatMap((r) => r.items)].map(logoOf).find(Boolean) || "" : "");
  const [subEs, subEn] = lead ? lineOf(lead) : ["", ""];
  const info = { type: "Column", key: "tvHead", padding: { top: 0, bottom: 0, start: side2, end: 0 }, positioned: { top: 0, left: 0, right: 0, height: INFO_H }, children: [
    { type: "Spacer", key: "tvHeadTop", h: NAV_CLEAR },
    ...lead ? [{ type: "Column", key: "tvHeadText", w: 560, gap: 8, children: [
      ...leadLogo ? [{ type: "Image", key: "tvLogoSlot", url: leadLogo, fit: "contain", w: 320, h: 120, alignSelf: "start", alt: lead.title, altEn: lead.title, focusSlot: "logo" }] : [],
      { type: "Text", key: "tvTitle", style: "h1", bold: true, maxLines: 1, text: lead.title, textEn: lead.title, ...slot("title") },
      { type: "Text", key: "tvSub", style: "caption", color: "muted", maxLines: 2, text: subEs, textEn: subEn, ...slot("subtitle") }
    ] }] : []
  ] };
  const build = (n2) => {
    const list = {
      type: "SingleChildScrollView",
      key: "tvRows",
      gap: 24,
      padding: { top: 0, bottom: 24, start: side2, end: sp2(16 + c.insets.right) },
      positioned: { top: INFO_H, left: 0, right: 0, bottom: 0 },
      children: [
        ...live ? [liveNode(live, deps.liveCard)] : [],
        ...topItems.length ? [top10Node(topItems, focus)] : [],
        ...vod.length ? [moodsNode(vod)] : [],
        ...restRows.slice(0, n2).map((r) => railNode(r, r.items.filter((i2) => i2.poster || i2.backdrop), focus))
      ]
    };
    return tvShell(ctx, { section: "home", body: [info, list], back, inset: false });
  };
  let n = restRows.length, tree = build(n);
  while (n > 0 && count(tree) > NODE_BUDGET) tree = build(--n);
  return tree;
}
var gridHead = (es, en) => ({ type: "Text", key: "tvSectionTitle", style: "h3", bold: true, padding: { x: 16, y: 8 }, ...twin2(es, en) });
var scroll = (children, side2) => ({ type: "SingleChildScrollView", key: "tvSection", flex: 1, gap: 16, padding: { top: 0, bottom: 24, start: side2, end: side2 }, children });
var gridCol = (children, side2) => ({ type: "Column", key: "tvSection", flex: 1, gap: 16, padding: { top: 0, bottom: 0, start: side2, end: side2 }, children });
function menuBody(c, moments) {
  const side2 = sp2(8 + c.insets.left);
  const tile = (key, icon, es, en, onTap) => ({ type: "ListTile", key, leading: { type: "Icon", key: key + "-icon", name: icon }, ...twin2(es, en, "title"), onTap });
  return { type: "SingleChildScrollView", key: "menu", flex: 1, padding: { top: 0, bottom: 0, start: side2, end: sp2(8 + c.insets.right) }, children: [
    { type: "Text", key: "menuTitle", style: "h4", bold: true, padding: { x: 16, y: 8 }, ...twin2("M\xE1s", "More") },
    // la barra del Inicio "según la hora" no lleva Kids ni Explorar: quedan aquí
    ...moments ? [tile("menu-kids", "movie", "Kids", "Kids", "nav.kids"), tile("menu-explore", "search", "Explorar", "Explore", "nav.explore")] : [],
    tile("menu-settings", "settings", "Ajustes", "Settings", "toSettings"),
    ...adultsSupported() ? [tile("menu-adult", "lock", "+18", "+18", "toAdult")] : []
    // +18: solo si Kino informa su bloqueo
  ] };
}
function tvView(ctx, deps) {
  const state = ctx && ctx.state || {};
  const section3 = SECTIONS2.some((s) => s.id === state.section) || state.section === "menu" ? state.section : "home";
  const c = capsOf(ctx);
  const root = section3 === "home" ? {} : { onBack: "nav.home" };
  const side2 = sp2(48 + c.insets.left);
  const sec = SECTIONS2.find((s) => s.id === section3);
  const frame = (body2, extra = {}) => ({ ...tvShell(ctx, { section: section3, body: body2, root }), ...extra });
  if (section3 === "home" && deps.momentsTv) return deps.momentsTv();
  if (section3 === "home") return Array.isArray(state.home) && state.home.some((r) => r.items && r.items.length) ? homeView(ctx, state, deps) : deps.homeFallback();
  if (section3 === "menu") return frame(menuBody(c, !!deps.momentsTv));
  if (section3 === "explore") {
    const tree2 = frame(scroll([gridHead("Explorar", "Explore"), ...deps.filterBody(state, 6)], side2));
    if (state.filterEnrichPending && Array.isArray(state.filterResults) && state.filterResults.length) tree2.every = { ms: 1200, event: "filterEnrich" };
    return tree2;
  }
  if (section3 === "live") {
    const row2 = (state.home || []).find(isLive);
    const items = state.catId === "en-vivo-ahora" && Array.isArray(state.catItems) ? state.catItems : row2 ? row2.items : null;
    return frame(scroll([gridHead("En vivo", "Live"), !items ? { type: "Skeleton", key: "tvLoad", lines: 4 } : items.length ? { type: "titleGrid", key: "tv-live", items, columns: 6 } : { type: "Text", key: "tvEmpty", color: "muted", ...twin2("Sin canales ahora", "No channels now") }], side2));
  }
  const res = state.filter && Number(state.filter.columnId) === sec.columnId ? state.filterResults : null;
  const body = [gridHead(sec.label, sec.labelEn)];
  if (state.filterError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar", titleEn: "Could not load", text: state.filterError });
  if (!res) body.push({ type: "Skeleton", key: "tvLoad", lines: 4 });
  else if (!res.length) body.push({ type: "Text", key: "tvEmpty", color: "muted", ...twin2("Sin t\xEDtulos", "No titles") });
  else body.push({ type: "titleGrid", key: "tv-" + section3, items: res, columns: 6, flex: 1, onEndReached: { event: "secMore" }, loadingMore: !!state.secLoading, done: !!state.secDone });
  if (res && res.length && !state.secDone) body.push({ type: "Text", key: "secMoreHint", text: "Cargando m\xE1s contenido\u2026", textEn: "Loading more\u2026", style: "caption", color: "muted", textAlign: "center" });
  const tree = frame((res && res.length ? gridCol : scroll)(body, side2));
  if (state.filterEnrichPending && Array.isArray(res) && res.length) tree.every = { ms: 1200, event: "filterEnrich" };
  return tree;
}

// src/fitState.js
var STATE_BUDGET = 6e4;
var gridItem = (i2) => i2.kind === "live" ? i2 : { id: i2.id, ref: i2.ref, title: i2.title, kind: i2.kind, poster: i2.poster || i2.backdrop, ...i2.year ? { year: i2.year } : {} };
function fitList(state, key, items, row2 = 6) {
  let list = items.map(gridItem);
  while (list.length > row2 && utf8Encode(JSON.stringify({ ...state, [key]: list })).length > STATE_BUDGET) list = list.slice(row2);
  return list;
}

// src/ui/momentosTv.js
var SIDE = 48;
var TOP_H = 448;
var BIG = [402, 226];
var SMALL = [142, 226];
var WIDE = [214, 120];
var POSTER_H2 = 160;
var NODE_BUDGET2 = 560;
var LIVE_MAX = 8;
var FILL4 = { top: 0, left: 0, right: 0, bottom: 0 };
var HELLO = { manana: ["Buenos d\xEDas", "Good morning"], tarde: ["Buenas tardes", "Good afternoon"], noche: ["Buenas noches", "Good evening"], trasnocho: ["Para el trasnocho", "For late night"] };
var KIND2 = { movie: ["Pel\xEDcula", "Movie"], series: ["Serie", "Series"] };
var NIGHT = (k) => k === "noche" || k === "trasnocho";
var t3 = (key, es, en, extra) => ({ type: "Text", key, ...extra, text: es, textEn: en });
var img2 = (key, url, aspect, alt = "", extra) => ({ type: "Image", key, url, fit: "cover", aspect, alt, altEn: alt, ...extra });
var slug2 = (id) => String(id).replace(/[^A-Za-z0-9_-]/g, "_");
var cut = (s) => s.length > 80 ? s.slice(0, 79) + "\u2026" : s;
var count2 = (n) => Array.isArray(n) ? n.reduce((a, x2) => a + count2(x2), 0) : n && typeof n === "object" ? (n.type ? 1 : 0) + Object.values(n).reduce((a, x2) => a + count2(x2), 0) : 0;
var press = (key, action) => ({ ...action, ui: [{ focus: key }] });
var titleGo2 = (c) => ({ go: { title: { ref: c.ref, kind: c.kind, id: c.id, title: c.title } } });
var lineOf2 = (c) => c.genre ? [c.genre.es, c.genre.en] : KIND2[c.kind] || KIND2.movie;
var focusData = (c) => {
  const [es, en] = lineOf2(c);
  return { ...c.backdrop ? { backdrop: c.backdrop } : {}, title: c.title, titleEn: c.title, subtitle: es, subtitleEn: en };
};
var strip = (key, cells) => ({ type: "SingleChildScrollView", key: key + "-row", direction: "horizontal", children: [
  { type: "Row", key: key + "-strip", gap: 12, padding: { start: SIDE, end: SIDE }, children: cells }
] });
var heading2 = (key, es, en) => t3(key, es, en, { style: "h4", bold: true, maxLines: 1, padding: { top: 8, bottom: 8, start: SIDE, end: SIDE } });
function card(rowKey, c, wide) {
  const key = `${rowKey}-${c.id}`, radius = wide ? "large" : "medium";
  const [es, en] = KIND2[c.kind] || KIND2.movie;
  const hint = (kind) => cut([c.title, kind, c.year].filter(Boolean).join(" \xB7 "));
  return { type: "Stack", key, radius, onTap: press(key, titleGo2(c)), focusData: focusData(c), ...wide ? {} : { tooltip: hint(es), tooltipEn: hint(en) }, children: [
    img2(key + "-i", wide && c.backdrop || c.poster, wide ? `${WIDE[0]}:${WIDE[1]}` : "2:3", c.title, { radius, h: wide ? WIDE[1] : POSTER_H2 }),
    ...wide ? [
      img2(key + "-s", TV_SHADE, `${WIDE[0]}:${WIDE[1]}`, "", { radius, positioned: FILL4 }),
      t3(key + "-t", c.title, c.title, { style: "caption", bold: true, maxLines: 1, positioned: { left: 13, right: 13, bottom: 9 } })
    ] : []
  ] };
}
function cover(c, i2, autofocus) {
  const big = i2 === 0, [w, h] = big ? BIG : SMALL, key = "mtv-hero-" + c.id;
  const [es, en] = lineOf2(c);
  return { type: "Stack", key, weight: big ? 11 : 4, radius: "large", onTap: press(key, titleGo2(c)), focusData: focusData(c), ...autofocus ? { autofocus: true } : {}, children: [
    img2(key + "-i", big && c.backdrop && c.backdrop.replace("/w1280/", "/w780/") || c.poster, `${w}:${h}`, c.title, { radius: "large" }),
    img2(key + "-s", TV_SHADE, `${w}:${h}`, "", { radius: "large", positioned: FILL4 }),
    { type: "Column", key: key + "-c", positioned: { left: 13, right: 10, bottom: 9 }, children: [
      t3(key + "-t", c.title, c.title, { style: big ? "h3" : "p", bold: true, maxLines: 2 }),
      t3(key + "-l", es, en, { style: "caption", maxLines: 1, opacity: 0.85 })
    ] }
  ] };
}
function bar(searchHere) {
  const items = [
    ["search", "Buscar", "Search", { go: searchHere ? { search: { q: "" } } : { searchScreen: true } }],
    ["home", "Inicio", "Home", { event: "nav.home" }],
    ["live", "En vivo", "Live", { event: "nav.live" }],
    ["movies", "Pel\xEDculas", "Movies", { event: "nav.movies" }],
    ["series", "Series", "Series", { event: "nav.series" }],
    ["anime", "Anime", "Anime", { event: "nav.anime" }],
    ["menu", "Men\xFA", "Menu", { event: "nav.menu" }]
  ];
  return { type: "Row", key: "tvNav", gap: 4, positioned: { top: 18, right: SIDE - 8 }, children: items.map(([id, es, en, action]) => ({
    type: "Stack",
    key: "tvNav-" + id,
    radius: "medium",
    onTap: press("tvNav-" + id, action),
    children: [
      { type: "Row", key: `tvNav-${id}-b`, padding: { x: 8, y: 8 }, children: [t3(`tvNav-${id}-t`, es, en, { style: "caption", bold: true, maxLines: 1, ...id === "home" ? {} : { opacity: 0.7 } })] },
      ...id === "home" ? [{ type: "Row", key: "tvNavLine", background: "primary", positioned: { left: 8, right: 8, bottom: 2, height: 3 } }] : []
    ]
  })) };
}
var pill2 = (k, selected, autofocus) => ({
  type: "Stack",
  key: "moment-" + k,
  radius: "full",
  ...autofocus ? { autofocus: true } : {},
  onTap: press("moment-" + k, { event: "moment", arg: k }),
  children: [
    // sin `aspect`: con él, el velo sale como un cuadro en el centro
    { type: "Image", key: "moment-" + k + "-v", url: VEIL, fit: "cover", h: 32, alt: "", altEn: "", positioned: FILL4 },
    { type: "Row", key: "moment-" + k + "-b", radius: "full", ...selected ? { background: "primary" } : {}, children: [
      t3("moment-" + k + "-t", ...PILLS[k], { style: "caption", bold: true, maxLines: 1, padding: { top: 8, bottom: 8, start: 16, end: 16 } })
    ] }
  ]
});
function match(m) {
  const key = "mtv-" + slug2(m.key), go = m.onTap;
  return {
    type: "Stack",
    key,
    w: 320,
    radius: "large",
    background: "surface",
    padding: 12,
    onTap: press(key, go),
    focusData: { title: go.go.play.title, titleEn: go.go.play.title, subtitle: "En vivo", subtitleEn: "Live" },
    children: m.children
  };
}
function four(data) {
  const hero2 = data.hero.slice(0, 4), [first, ...rest] = data.rows;
  const take = first ? first.items.slice(0, 4 - hero2.length) : [];
  const left = first ? { ...first, items: first.items.slice(take.length) } : null;
  return { hero: [...hero2, ...take], rows: [...left && left.items.length ? [left] : [], ...rest] };
}
function momentTvView(ctx, { chosen, data, date, live, liveTitle: liveTitle2 }) {
  const caps = Array.isArray(ctx.caps) ? ctx.caps : [];
  const onPill = MOMENTS.includes(ctx.moment) ? ctx.moment : null;
  const { hero: hero2, rows } = four(data);
  const day = date.getDay(), [dayEs, dayEn] = DAYS[day];
  const top = { type: "Stack", key: "mtvTop", fill: true, children: [
    img2("mtvBox", CLEAR, `960:${TOP_H}`),
    { type: "Row", key: "tvMark", gap: 4, positioned: { top: 22, left: SIDE }, children: [
      t3("tvMarkA", "Oleada", "Oleada", { style: "h4", bold: true }),
      t3("tvMarkB", "TV", "TV", { style: "h4", bold: true, ...NIGHT(chosen) ? { color: "primary" } : {} })
    ] },
    bar(caps.includes("searchHere")),
    t3("mtvHello", ...HELLO[chosen], { style: "h1", bold: true, maxLines: 1, positioned: { top: 70, left: SIDE } }),
    t3("mtvDay", `${dayEs}, ${PHRASE[chosen][0]}`, `${dayEn}, ${PHRASE[chosen][1]}`, { style: "label", maxLines: 1, positioned: { top: 130, left: SIDE } }),
    { type: "Row", key: "moments", gap: 16, positioned: { top: 166, left: SIDE }, children: MOMENTS.map((k) => pill2(k, k === chosen, k === onPill)) },
    { type: "Row", key: "mtvHero", gap: 12, positioned: { top: 214, left: SIDE, right: SIDE }, children: hero2.map((c, i2) => cover(c, i2, i2 === 0 && !onPill)) }
  ] };
  const matches = (live || []).slice(0, LIVE_MAX).map(match);
  const fixed = [top, ...matches.length ? [heading2("mtvLiveT", ...liveTitle2 || ["En vivo ahora", "Live now"]), strip("mtvLive", matches)] : []];
  const lists = rows.map((r) => [heading2("mtvT-" + r.id, ...rowTitle(r, date)), strip("mtv-" + slug2(r.id), r.items.map((c) => card("mtv-" + slug2(r.id), c, r.wide)))]);
  const room = NODE_BUDGET2 - count2(fixed) - 12;
  let used = count2(lists);
  while (used > room && lists.length) used -= count2(lists.pop());
  const art = ART[chosen];
  return { type: "Scaffold", ...caps.includes("immersive") ? { immersive: true } : {}, body: { type: "Stack", key: "cine", children: [
    img2("mtvBg", art.bg, "16:9", "", { positioned: FILL4 }),
    // el cielo del dibujo: de noche se apaga al 62 % de la pantalla
    img2("mtvSky", chosen === "manana" ? TV_MORNING : art.sky, NIGHT(chosen) ? "960:335" : "16:9", "", { positioned: { top: 0, left: 0, width: "100%", height: NIGHT(chosen) ? "62%" : "100%" } }),
    ...NIGHT(chosen) ? [img2("mtvStars", TV_STARS, "960:250", "", { positioned: { top: 0, left: 0, right: 0 } })] : [],
    // 104 dp de sol o luna a 92 de la derecha y 74 de arriba, dentro de su halo de 252
    img2("mtvOrb", TV_ORB[chosen], "1:1", "", { positioned: { top: 0, right: "1.875%", width: "26.25%", height: "46.6667%" } }),
    { type: "SingleChildScrollView", key: "tvHome", gap: 0, positioned: FILL4, children: [...fixed, ...lists.flat(), { type: "Spacer", key: "mtvEnd", h: 24 }] }
  ] } };
}

// src/screen.js
var t4 = (text3, textEn, extra) => ({ type: "Text", text: text3, textEn, ...extra });
function bar2(title, titleEn, leading) {
  return { type: "AppBar", mergeWithKinoBar: true, dense: true, title, titleEn, leading };
}
var closeBtn = { type: "IconButton", icon: "close", labelText: "Cerrar", labelTextEn: "Close", onPressed: { close: true } };
var backBtn = { type: "IconButton", icon: "arrow_back", labelText: "Atr\xE1s", labelTextEn: "Back", onPressed: "back" };
function page(appBar, children) {
  return {
    type: "Scaffold",
    appBar,
    body: { type: "SingleChildScrollView", children: [{ type: "Column", padding: { compact: 16, expanded: 32 }, gap: 16, children }] }
  };
}
function gridPage(appBar, kids) {
  return { type: "Scaffold", appBar, body: { type: "Column", key: "gridPage", flex: 1, padding: { compact: 16, expanded: 32 }, gap: 16, children: kids } };
}
function fmtPortalDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ""));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}
var goTitle = (c) => ({ go: { title: { ref: c.ref, kind: c.kind, id: c.id, title: c.title } } });
var sectionHead = (r) => ({ type: "Row", key: "head-" + r.id, crossAxisAlignment: "center", padding: { start: 16, end: 8 }, children: [
  t4(r.title, r.titleEn || r.title, { style: "h3", bold: true, flex: 1, maxLines: 1 }),
  ...r.ref ? [{ type: "TextButton", labelText: "Ver m\xE1s", labelTextEn: "See more", onPressed: { event: "openGenre", arg: r.id } }] : []
] });
function posterRow(r) {
  const rowId = r.id;
  const items = r.items.filter((c) => c.poster);
  if (!items.length) return [];
  const card2 = (c) => ({ type: "Card", key: `poster-${rowId}-${c.id}`, flush: true, radius: "medium", background: SURFACE, w: 120, onTap: goTitle(c), children: [
    { type: "Image", url: c.poster, aspect: "2:3", fit: "cover", alt: c.title, altEn: c.title }
  ] });
  return [sectionHead(r), { type: "SingleChildScrollView", key: "row-" + r.id, direction: "horizontal", gap: 12, padding: { start: 16, end: 16 }, children: items.slice(0, 10).map(card2) }];
}
var section = (key, kids) => kids.length ? [{ type: "Column", key: "sec-" + key, gap: 12, children: kids }] : [];
var heading3 = (es, en) => t4(es, en, { style: "h3", bold: true, padding: { start: 16, end: 16 } });
var SURFACE = "surface";
var SPACING2 = [0, 4, 8, 12, 16, 24, 32, 48];
var pill3 = (key, label, labelEn, onTap, background = SURFACE, variant) => ({
  type: "Card",
  key,
  radius: "full",
  background,
  ...variant ? { variant } : {},
  onTap,
  padding: { top: 8, bottom: 8, start: 16, end: 16 },
  children: [t4(label, labelEn, { style: "label", maxLines: 1 })]
});
var WORLDS = [["3723", "Pel\xEDculas", "Movies"], ["3724", "Series", "Series"], ["3725", "Kids", "Kids"], ["71841", "Anime", "Anime"]];
function worldChips(hasLive) {
  const chips = [
    ...hasLive ? [pill3("world-live", "En vivo", "Live", { event: "openWorld", arg: "live" }, "primary")] : [],
    ...WORLDS.map(([id, es, en]) => pill3("world-" + id, es, en, { event: "openWorld", arg: id }))
  ];
  return { type: "SingleChildScrollView", key: "worlds", direction: "horizontal", gap: 8, padding: { start: 16, end: 16 }, children: chips };
}
var genreBtn = (key, label, labelEn, onPressed) => ({ type: "Button", variant: "secondary", key, labelText: label, labelTextEn: labelEn, onPressed });
function genreChips(rows) {
  const chips = [
    ...rows.filter((r) => !isLiveRow(r)).map((r) => genreBtn("genre-" + r.id, r.title, r.titleEn || r.title, { event: "openGenre", arg: r.id })),
    ...adultsSupported() ? [genreBtn("genre-adult", "+18", "+18", "toAdult")] : [],
    genreBtn("genre-filter", "Filtrar\u2026", "Filter\u2026", "toFilter")
  ];
  return [
    heading3("Explorar por g\xE9nero", "Browse by genre"),
    { type: "Row", key: "genres", wrap: true, gap: 8, padding: { start: 16, end: 16 }, children: chips }
  ];
}
var isLiveRow = (r) => r && Array.isArray(r.items) && r.items.length > 0 && r.items[0].kind === "live";
function liveCard(m) {
  const ballBox = t4("\u26BD", "\u26BD", { style: "h3", textAlign: "center" });
  const logo = (u, alt) => ({ type: "Image", ...String(u).startsWith("https://") ? { url: u } : {}, aspect: "1:1", fit: "contain", h: 48, w: 48, alt, altEn: alt, fallback: ballBox });
  const soon = kickoff(m.start);
  const teamCol = (crest, name, at) => ({ type: "Column", justify: "center", crossAxisAlignment: "center", gap: 8, positioned: { ...at, top: 28, bottom: 0, width: "40%" }, children: [
    logo(crest, name),
    t4(name || "", name || "", { bold: true, maxLines: 2, textAlign: "center", style: "label" })
  ] });
  return {
    type: "Card",
    key: "live-" + m.id,
    radius: "large",
    background: SURFACE,
    padding: 12,
    margin: { end: 4 },
    onTap: { go: { play: { ref: m.ref, kind: "live", id: m.id, title: m.title } } },
    children: [{ type: "Stack", h: 120, children: [
      t4(m.league || "", m.league || "", { style: "caption", color: "muted", maxLines: 1, positioned: { left: 0, top: 0, right: soon ? 140 : 80 } }),
      { type: "Badge", text: soon ? soon[0] : "EN VIVO", textEn: soon ? soon[1] : "LIVE", color: soon ? "muted" : "primary", positioned: { right: 0, top: 0 } },
      teamCol(m.crestA, m.teamA, { left: 0 }),
      { type: "Column", justify: "center", crossAxisAlignment: "center", positioned: { left: "40%", right: "40%", top: 28, bottom: 0 }, children: [t4("vs", "vs", { style: "caption", color: "muted" })] },
      teamCol(m.crestB, m.teamB, { right: 0 })
    ] }]
  };
}
function liveNow2(row2) {
  return [
    { type: "Row", key: "live-head", crossAxisAlignment: "center", padding: { start: 16, end: 8 }, children: [
      t4(...liveTitle(row2.items), { style: "h3", bold: true, flex: 1 }),
      { type: "TextButton", labelText: "Ver canales", labelTextEn: "See channels", onPressed: { event: "openWorld", arg: "live" } }
    ] },
    { type: "PageView", key: "live-grid", viewportFraction: 0.82, padEnds: false, padding: { start: 16 }, h: 160, children: row2.items.slice(0, 8).map(liveCard) }
  ];
}
function featuredSection(featured2) {
  if (!featured2.length) return [];
  const strip2 = { left: 0, right: 0, bottom: 0, height: 64 };
  const slides = featured2.map((f) => {
    const play = { go: { play: { ref: f.ref, kind: f.kind, id: f.id, title: f.title } } };
    const meta = [f.year, f.genre].filter(Boolean).join(" \xB7 ") + (Number(f.score) > 0 ? ` \xB7 \u2605 ${Number(f.score).toFixed(1)}` : "");
    return { type: "Card", key: "hero-" + f.id, flush: true, radius: "large", background: SURFACE, h: 200, margin: { end: 4 }, onTap: play, children: [{ type: "Stack", h: 200, children: [
      ...f.backdrop || f.poster ? [{ type: "Image", url: f.backdrop || f.poster, fit: "cover", h: 200, alt: f.title, altEn: f.title, positioned: { left: 0, top: 0, right: 0, bottom: 0 } }] : [],
      { type: "Column", background: SURFACE, opacity: 0.75, children: [], positioned: strip2 },
      { type: "Column", justify: "center", gap: 4, positioned: { left: 16, right: 104, bottom: 0, height: 64 }, children: [t4(f.title, f.title, { style: "h4", bold: true, maxLines: 1 }), t4(meta, meta, { style: "caption", color: "muted", maxLines: 1 })] },
      { type: "ElevatedButton", labelText: "Ver", labelTextEn: "Watch", onPressed: play, positioned: { right: 12, bottom: 12 } }
    ] }] };
  });
  return [
    heading3("Destacados", "Featured"),
    { type: "PageView", key: "featured", autoPlayMs: 8e3, viewportFraction: 0.82, padEnds: false, padding: { start: 16 }, h: 200, children: slides }
  ];
}
function wideRow(r) {
  const items = r.items.filter((c) => c.backdrop || c.poster);
  if (!items.length) return [];
  const card2 = (c) => ({ type: "Column", key: `wide-${r.id}-${c.id}`, w: 240, gap: 8, children: [
    { type: "Card", flush: true, radius: "medium", background: SURFACE, onTap: goTitle(c), children: [
      { type: "Image", url: c.backdrop || c.poster, aspect: "16:9", fit: "cover", alt: c.title, altEn: c.title }
    ] },
    t4(c.title, c.title, { bold: true, maxLines: 1 }),
    ...c.year ? [t4(String(c.year), String(c.year), { style: "caption", color: "muted", maxLines: 1 })] : []
  ] });
  return [sectionHead(r), { type: "SingleChildScrollView", key: "wide-" + r.id, direction: "horizontal", gap: 12, padding: { start: 16, end: 16 }, children: items.slice(0, 10).map(card2) }];
}
var NODE_BUDGET3 = 560;
var countNodes = (n) => Array.isArray(n) ? n.reduce((a, x2) => a + countNodes(x2), 0) : n && typeof n === "object" ? (n.type ? 1 : 0) + Object.values(n).reduce((a, x2) => a + countNodes(x2), 0) : 0;
var PIN_KEY = "pin1";
var askPin = (device) => device !== "tv" && (() => {
  try {
    return !globalThis.kino.storage.get(PIN_KEY);
  } catch (_) {
    return false;
  }
})();
var homeBusy = (s) => !!(s && (s.livePending || s.homeRefreshPending || s.enrichPending || s.momentsPending || s.bgLoad));
var pinInvite = () => ({ type: "Column", key: "home-pin", background: "surfaceVariant", radius: "large", padding: 16, gap: 12, children: [
  { type: "Row", key: "home-pin-r", crossAxisAlignment: "center", gap: 12, children: [
    { type: "CircleAvatar", key: "home-pin-av", image: LOGO, radius: 20, labelText: "Oleada TV" },
    t4("Agrega Oleada TV a tu pantalla de inicio", "Add Oleada TV to your home screen", { key: "home-pin-h", style: "p", bold: true, flex: 1 })
  ] },
  t4("\xC1brelo de un toque, sin buscarlo en Kino.", "Open it with one tap, without looking for it in Kino.", { key: "home-pin-s", style: "caption", color: "muted" }),
  { type: "Row", key: "home-pin-b", fill: true, justify: "end", gap: 8, children: [
    { type: "TextButton", key: "home-pin-no", labelText: "Ahora no", labelTextEn: "Not now", onPressed: { event: "pinNo" } },
    { type: "Button", variant: "primary", key: "home-pin-yes", icon: "add", labelText: "Agregar", labelTextEn: "Add", onPressed: { event: "pinYes" } }
  ] }
] });
function homePage(state, caps = [], insets = {}, device) {
  const rows = Array.isArray(state.home) ? state.home : null;
  const featured2 = Array.isArray(state.featured) ? state.featured : [];
  const search3 = {
    type: "IconButton",
    icon: "search",
    labelText: "Buscar",
    labelTextEn: "Search",
    onPressed: { go: caps.includes("searchHere") ? { search: { q: "" } } : { searchScreen: true } }
  };
  const immersive = caps.includes("immersive");
  const logo = { type: "Image", key: "brandLogo", url: LOGO, aspect: "1:1", fit: "contain", h: immersive ? 40 : 32, alt: "", altEn: "" };
  const brand2 = { type: "Row", key: "brand", gap: 8, crossAxisAlignment: "center", children: [logo, t4("Oleada TV", "Oleada TV", { style: "h4", bold: true })] };
  const round = (b) => ({ type: "Card", key: "round-" + b.icon, flush: true, radius: "full", background: SURFACE, w: 48, h: 48, children: [b] });
  const when = device !== "tv" ? momentWhen(state) : null;
  if (when) return momentsHome(state, when, { immersive, insets, device, search: search3 });
  const children = askPin(device) && !homeBusy(state) ? [pinInvite()] : [];
  if (state.homeError) {
    children.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar el cat\xE1logo", titleEn: "Could not load the catalog", text: state.homeError });
    children.push({ type: "ElevatedButton", key: "retry", icon: "refresh", labelText: "Reintentar", labelTextEn: "Retry", onPressed: "retry" });
  } else if (!rows) {
    for (let i2 = 0; i2 < 3; i2++) children.push({ type: "Skeleton", key: "sk" + i2, shape: "card" });
  } else if (!rows.length) {
    children.push(t4("No hay t\xEDtulos por ahora", "No titles for now", { color: "muted" }));
  } else {
    const live = rows.find(isLiveRow);
    const vod = rows.filter((r) => !isLiveRow(r));
    children.push(worldChips(!!live));
    if (live) children.push(...section("live", liveNow2(live)));
    children.push(...section("featured", featuredSection(featured2)));
    const wideIdx = vod.findIndex((r) => r.items.some((i2) => i2.kind === "series") && r.items.some((i2) => i2.backdrop || i2.poster));
    const rowSecs = vod.map((r, i2) => section("r-" + r.id, i2 === wideIdx ? wideRow({ ...r, items: r.items.filter((c) => c.kind === "series") }) : posterRow(r)));
    const tail = section("genres", genreChips(rows));
    let used = countNodes([...children, ...tail]) + 8;
    for (const rs of rowSecs) {
      used += countNodes(rs);
    }
    while (used > NODE_BUDGET3 && rowSecs.length) used -= countNodes(rowSecs.pop());
    rowSecs.forEach((rs) => children.push(...rs));
    children.push(...tail);
  }
  const body = { type: "SingleChildScrollView", gap: 24, padding: { bottom: 24 }, children };
  if (immersive) {
    body.padding = { bottom: SPACING2.find((v) => v >= (insets.bottom || 0) + 24) || 48 };
    const top = SPACING2.find((v) => v >= (insets.top || 0) + 8) || 48;
    children.unshift({ type: "Row", key: "header", crossAxisAlignment: "center", gap: 8, padding: { top, start: 16, end: 48 }, children: [
      { ...brand2, flex: 1 },
      round(search3),
      { type: "Column", w: 16, children: [] }
    ] });
    return { type: "Scaffold", immersive: true, body };
  }
  return { type: "Scaffold", appBar: { type: "AppBar", mergeWithKinoBar: true, dense: true, divider: false, title: brand2, leading: closeBtn, actions: [search3] }, body };
}
function momentWhen(state) {
  if (state.homeError || !Array.isArray(state.home) || !state.home.length) return null;
  const date = /* @__PURE__ */ new Date(), current = momentAt(date.getHours());
  const chosen = MOMENTS.includes(state.moment) ? state.moment : current;
  const data = readMoment(chosen);
  return data ? { chosen, current, data, date } : null;
}
function momentsHome(state, when, { immersive, insets, device, search: search3 }) {
  const live = state.home.find(isLiveRow);
  const top = immersive ? insets.top || 0 : 0;
  const header = immersive ? [{
    type: "Row",
    key: "header",
    crossAxisAlignment: "center",
    padding: { top: SPACING2.find((v) => v >= top + 8) || 48, bottom: 12, start: 16, end: 48 },
    // end: el Close flotante de Kino
    children: [{ ...brand(when.chosen), flex: 1 }, search3, menuButton]
  }] : [];
  const [liveHead, liveList] = live ? liveNow2(live) : [];
  const middle = [
    ...askPin(device) && !homeBusy(state) ? [pinRow(LOGO)] : [],
    ...live ? [{ ...liveHead, margin: { top: 16 } }, liveList] : []
  ];
  const body = momentPage({
    ...when,
    header,
    top,
    middle,
    goTitle,
    hasLive: !!live,
    adults: adultsSupported(),
    bottom: immersive ? SPACING2.find((v) => v >= (insets.bottom || 0) + 24) || 48 : 24,
    budget: (fixed) => ({ count: countNodes, max: NODE_BUDGET3 - countNodes(fixed) - 10 })
  });
  if (immersive) return { type: "Scaffold", immersive: true, body };
  return { type: "Scaffold", appBar: { type: "AppBar", mergeWithKinoBar: true, dense: true, divider: false, title: brand(when.chosen), leading: closeBtn, actions: [search3, menuButton] }, body };
}
var TMDB_BD = "https://image.tmdb.org/t/p/w780";
var bdOf = (u) => typeof u !== "string" ? void 0 : u.startsWith(TMDB_BD + "/") ? u.slice(TMDB_BD.length) : u.length <= 120 ? u : void 0;
var lgOf = (i2) => {
  const p = i2.lg || cachedLogo(i2.id);
  return i2.kind !== "live" && typeof p === "string" && p ? { lg: p } : {};
};
var TMDB_PS = "https://image.tmdb.org/t/p/w342";
var vRef = (i2) => `v:${i2.id}:${i2.kind === "series" ? 0 : 1}`;
var crestOf = (i2) => i2.crestB || i2.crestA || "";
function packItem(i2) {
  const { ref, poster, ...o } = i2;
  if (ref !== void 0 && (i2.kind === "live" || ref !== vRef(i2))) o.ref = ref;
  if (poster !== void 0 && !(i2.kind === "live" && poster === crestOf(i2) && poster.startsWith("https://")))
    o.poster = typeof poster === "string" && poster.startsWith(TMDB_PS + "/") ? poster.slice(TMDB_PS.length) : poster;
  return o;
}
function unpackItem(i2) {
  const o = { ...i2 };
  if (o.ref === void 0 && i2.kind !== "live") o.ref = vRef(i2);
  if (typeof o.poster === "string" && o.poster.startsWith("/")) o.poster = TMDB_PS + o.poster;
  if (o.poster === void 0 && i2.kind === "live" && crestOf(i2).startsWith("https://")) o.poster = crestOf(i2);
  return o;
}
var mapItems = (rows, f) => Array.isArray(rows) ? rows.map((r) => r && Array.isArray(r.items) ? { ...r, items: r.items.map(f) } : r) : rows;
var mapList = (l, f) => Array.isArray(l) ? l.map(f) : l;
var slimFeat = (f) => packItem({
  id: f.id,
  ref: f.ref,
  title: f.title,
  kind: f.kind,
  year: f.year,
  ...f.score ? { score: f.score } : {},
  genre: f.genre,
  backdrop: f.backdrop,
  ...f.backdrop ? {} : { poster: f.poster },
  ...f.ids ? { ids: f.ids } : {},
  ...f.lg ? { lg: f.lg } : {}
});
function slimHome(rows) {
  const pick = (r, key) => r.items.find((i2) => i2[key]);
  const anyBackdrop = rows.some((r) => pick(r, "backdrop"));
  const featured2 = [];
  for (const r of rows) {
    const key = anyBackdrop ? "backdrop" : "poster";
    const i2 = r.items.find((x2) => x2[key] && !featured2.some((f) => f.id === x2.id));
    if (i2 && featured2.length < 5) {
      featured2.push({
        id: i2.id,
        ref: i2.ref,
        title: i2.title,
        kind: i2.kind,
        year: i2.year,
        ...i2.score ? { score: i2.score } : {},
        backdrop: anyBackdrop ? i2.backdropLarge || i2.backdrop : i2.poster,
        genre: r.title,
        ...lgOf(i2)
      });
    }
  }
  return {
    featured: featured2.map(packItem),
    home: rows.map((r) => ({
      id: r.id,
      title: r.title,
      titleEn: r.titleEn || r.title,
      ref: r.ref,
      img: (pick(r, "backdrop") || pick(r, "poster") || {})[pick(r, "backdrop") ? "backdrop" : "poster"] || "",
      items: r.items.slice(0, 15).map((i2) => ({
        id: i2.id,
        ref: i2.ref,
        title: i2.title,
        kind: i2.kind,
        poster: i2.poster,
        year: i2.year,
        ...i2.kind === "series" && i2.backdrop ? { backdrop: i2.backdrop } : {},
        ...lgOf(i2),
        .../^tt\d{5,10}$/.test(i2.ids?.imdb) ? { ids: { imdb: i2.ids.imdb } } : {},
        // para trailer(): IMDb sin red
        ...bdOf(i2.backdrop) ? { bd: bdOf(i2.backdrop) } : {},
        // el fondo de la cabecera de TV al enfocar; las tarjetas no lo usan
        ...i2.kind === "live" ? { teamA: i2.teamA, teamB: i2.teamB, crestA: i2.crestA, crestB: i2.crestB, league: i2.league, start: i2.start } : {}
      })).map(packItem)
    }))
  };
}
var MAX_ART = 40;
var BATCH = 6;
var paint = (i2, a, hero2) => {
  if (a.title) i2.title = esTitle(i2.title, a.title);
  if (a.poster) i2.poster = a.poster;
  if (a.backdrop) i2.backdrop = hero2 ? a.backdropLarge : a.backdrop;
  if (a.backdropLarge) i2.backdropLarge = a.backdropLarge;
};
async function enrichArt(rows, feat, tmdb = makeTmdb(), deadline = Date.now() + 9e3, maxFresh = MAX_ART) {
  const seen = /* @__PURE__ */ new Set(), todo = [];
  const add = (i2, hero2) => {
    if (i2 && i2.id && i2.kind !== "live" && !seen.has(i2.id)) {
      seen.add(i2.id);
      todo.push({ i: i2, hero: hero2 });
    }
  };
  feat.forEach((i2) => add(i2, true));
  rows.forEach((r) => add(r.items.find((i2) => i2.backdrop) || r.items.find((i2) => i2.poster), false));
  rows.forEach((r) => r.items.forEach((i2) => add(i2, false)));
  const fresh = [];
  for (const e of todo) {
    const c = cachedArt(e.i.id);
    if (c === void 0) fresh.push(e);
    else if (c) paint(e.i, c, e.hero);
  }
  let dirty = false, answered = 0;
  const cap = fresh.slice(0, maxFresh);
  for (let n = 0; n < cap.length && deadline - Date.now() > 2e3; n += BATCH) {
    await Promise.all(cap.slice(n, n + BATCH).map(async ({ i: i2, hero: hero2 }) => {
      const a = await (tmdb.artRaw || tmdb.art).call(tmdb, { title: i2.title, year: i2.year, kind: i2.kind, imdb: i2.ids && i2.ids.imdb }, deadline).catch(() => void 0);
      if (a === void 0) return;
      answered++;
      rememberArt(i2.id, a);
      dirty = true;
      if (a) paint(i2, a, hero2);
    }));
  }
  if (dirty) saveArt();
  return fresh.length - answered;
}
var TMDB_PER_ROUND = 8;
var TMDB_WINDOW_MS = 1e4;
var ENRICH_ROUNDS = 6;
async function enrichRound(state, key, p) {
  const list = state[key];
  if (!Array.isArray(list) || !list.length) return { state: { [p + "Pending"]: false } };
  if (state[p + "At"] && Date.now() - state[p + "At"] < TMDB_WINDOW_MS) return null;
  const items = list.map((i2) => ({ ...i2 }));
  const left = await enrichArt([{ items }], [], void 0, Date.now() + 9e3, TMDB_PER_ROUND).catch(() => 0);
  const round = (state[p + "Round"] || 0) + 1, more = left > 0 && round < ENRICH_ROUNDS;
  return { state: { [key]: fitList(state, key, items), [p + "Pending"]: more, [p + "Round"]: more ? round : 0, [p + "At"]: more ? Date.now() : 0 } };
}
async function logoRound(state, tmdb = makeTmdb()) {
  const p = "logoEnrich", home3 = state.home;
  if (!Array.isArray(home3) || !home3.length) return { state: { [p + "Pending"]: false } };
  if (state[p + "At"] && Date.now() - state[p + "At"] < TMDB_WINDOW_MS) return null;
  const seen = /* @__PURE__ */ new Set(), todo = [];
  const add = (i2) => {
    if (i2 && i2.id && i2.kind !== "live" && !seen.has(i2.id)) {
      seen.add(i2.id);
      if (cachedLogo(i2.id) === void 0) todo.push(i2);
    }
  };
  (Array.isArray(state.featured) ? state.featured : []).forEach(add);
  home3.forEach((r) => add(r.items && r.items[0]));
  home3.forEach((r) => (r.items || []).forEach(add));
  const deadline = Date.now() + 9e3, cap = todo.slice(0, TMDB_PER_ROUND);
  let answered = 0;
  await Promise.all(cap.map(async (i2) => {
    try {
      let id = (cachedArt(i2.id) || {}).tmdbId;
      if (!id) {
        const a = await tmdb.artRaw({ title: i2.title, year: i2.year, kind: i2.kind, imdb: i2.ids && i2.ids.imdb }, deadline);
        if (a === void 0) return;
        rememberArt(i2.id, a);
        id = a && a.tmdbId;
      }
      const l = id ? await tmdb.logo({ tmdbId: id, kind: i2.kind }, deadline) : null;
      if (l === void 0) return;
      answered++;
      rememberLogo(i2.id, l);
    } catch (_) {
    }
  }));
  if (answered) {
    saveLogos();
    saveArt();
  }
  const paint2 = (i2) => ({ ...i2, ...lgOf(i2) });
  const round = (state[p + "Round"] || 0) + 1, left = cap.length - answered + (todo.length - cap.length), more = left > 0 && round < ENRICH_ROUNDS;
  return { state: {
    home: home3.map((r) => ({ ...r, items: (r.items || []).map(paint2) })),
    ...Array.isArray(state.featured) ? { featured: state.featured.map(paint2) } : {},
    [p + "Pending"]: more,
    [p + "Round"]: more ? round : 0,
    [p + "At"]: more ? Date.now() : 0
  } };
}
var ENRICH_RESET = (p) => ({ [p + "Round"]: 0, [p + "At"]: 0 });
var rng = Math.random;
function orderRows(rows, prev) {
  const before = new Map((Array.isArray(prev) ? prev : []).map((r) => [r.id, new Map(r.items.map((i2, n) => [i2.id, n]))]));
  return rows.map((r) => {
    if (isLiveRow(r)) return r;
    const items = r.items.slice(), pos = before.get(r.id);
    if (pos) items.sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 1e9) - (pos.has(b.id) ? pos.get(b.id) : 1e9));
    else for (let n = items.length - 1; n > 0; n--) {
      const k = Math.floor(rng() * (n + 1));
      [items[n], items[k]] = [items[k], items[n]];
    }
    return { ...r, items };
  });
}
async function loadHome(deadline = Date.now() + 15e3, enrich2 = true, prev = null, hc = null) {
  try {
    if (hc) {
      const rows2 = orderRows(hc.rows.map((r) => ({ ...r, items: r.items.map((i2) => ({ ...i2 })) })), prev);
      const s2 = slimHome(rows2);
      return { ...s2, ...hc.featured.length ? { featured: hc.featured.map((f) => slimFeat({ ...f, ...lgOf(f) })) } : {}, homeError: null, fromCache: true };
    }
    const [rows0, feat0] = await Promise.all([home(), featured().catch(() => [])]);
    const rows = orderRows(rows0.map((r) => ({ ...r, items: r.items.map((i2) => ({ ...i2 })) })), prev);
    const feat = feat0.map((i2) => ({ ...i2 }));
    const scores = new Map(rows.flatMap((r) => r.items).filter((i2) => i2.score).map((i2) => [i2.id, i2.score]));
    for (const f of feat) if (!f.score && scores.has(f.id)) f.score = scores.get(f.id);
    if (enrich2) await enrichArt(rows, feat, void 0, deadline).catch(() => {
    });
    const s = slimHome(rows);
    feat.forEach((f) => Object.assign(f, lgOf(f)));
    return { ...s, ...feat.length ? { featured: feat.map(slimFeat) } : {}, homeError: null, fromCache: false };
  } catch (e) {
    return { home: null, featured: null, fromCache: false, homeError: errorText(e), homeErrStatus: Number(e && e.status) || 0 };
  }
}
function settingsPage(a) {
  if (a.relay) {
    return page(bar2("Configuraci\xF3n", "Settings", backBtn), [
      {
        type: "MaterialBanner",
        role: "info",
        title: "Modo alterno activo",
        titleEn: "Alternate mode active",
        text: "Oleada TV est\xE1 usando el servidor alterno. Volver\xE1 al modo normal autom\xE1ticamente.",
        textEn: "Oleada TV is using the alternate server. It will return to normal mode automatically."
      },
      t4("Oleada TV \xB7 plugin de Kino", "Oleada TV \xB7 Kino plugin", { style: "caption", color: "muted", textAlign: "center" })
    ]);
  }
  const until = fmtPortalDay(a.memberUntil);
  const days = a.remainingDays;
  const membershipCard = days != null && days > 0 ? { type: "Card", key: "membership", radius: "large", background: "surface", children: [
    { type: "Column", padding: 16, gap: 12, children: [
      { type: "Row", mainAxisAlignment: "spaceBetween", children: [
        t4("Prueba gratis", "Free trial", { style: "caption", color: "muted" }),
        ...until ? [t4("hasta el " + until, "until " + until, { style: "caption", color: "muted" })] : []
      ] },
      { type: "Row", crossAxisAlignment: "end", gap: 8, children: [
        t4(String(days), String(days), { style: "hero", bold: true }),
        t4("d\xEDas restantes", "days left", { color: "muted" })
      ] },
      { type: "LinearProgressIndicator", key: "trialbar", value: Math.max(0, Math.min(1, days / 3)) }
    ] }
  ] } : {
    type: "MaterialBanner",
    role: "warning",
    title: "Prueba vencida",
    titleEn: "Trial expired",
    text: "Se acabaron los 3 d\xEDas de esta sesi\xF3n.",
    textEn: "This session's 3 days are over."
  };
  const children = [
    { type: "Card", key: "account", radius: "large", background: "surface", children: [
      { type: "Row", padding: 16, gap: 12, crossAxisAlignment: "center", children: [
        { type: "Image", key: "avatar", url: LOGO, aspect: "1:1", w: 48, h: 48, radius: "full", fit: "cover", alt: "", altEn: "" },
        { type: "Column", gap: 4, flex: 1, children: [
          t4("Sesi\xF3n an\xF3nima", "Anonymous session", { bold: true }),
          t4("Oleada TV", "Oleada TV", { style: "caption", color: "muted" })
        ] }
      ] }
    ] },
    membershipCard
  ];
  children.push(t4("Oleada TV \xB7 plugin de Kino", "Oleada TV \xB7 Kino plugin", { style: "caption", color: "muted", textAlign: "center" }));
  return page(bar2("Configuraci\xF3n", "Settings", backBtn), children);
}
var FACETS = [
  { id: "tags", es: "G\xE9nero", en: "Genre", list: (f) => f.genres },
  { id: "originalCountry", es: "Pa\xEDs", en: "Country", list: (f) => f.countries },
  { id: "year", es: "A\xF1o", en: "Year", list: (f) => f.years },
  { id: "audio", es: "Audio", en: "Audio", list: (f) => f.audios.map((a) => a.key) }
];
var NO_FILTER = { tags: "", year: "", audio: "", originalCountry: "" };
var facetLabel = (f, facets, v) => !v ? "Todos" : f.id === "audio" ? (facets.audios.find((a) => a.key === v) || { value: v }).value : v;
function filterBody(state, columns = 3) {
  const filter = { columnId: DEFAULT_SECTION, ...NO_FILTER, ...state.filter || {} };
  const facets = state.filterFacets;
  const sections = state.filterSections || [];
  const body = [];
  if (state.filterError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo filtrar", titleEn: "Could not filter", text: state.filterError });
  body.push({ type: "SingleChildScrollView", key: "fsections", direction: "horizontal", gap: 8, children: sections.map((s) => ({
    type: s.id === filter.columnId ? "ElevatedButton" : "TextButton",
    key: "sec-" + s.id,
    labelText: s.name,
    labelTextEn: s.name,
    onPressed: { event: "setSection", arg: String(s.id) }
  })) });
  if (facets && !(state.account && state.account.relay)) {
    body.push({ type: "GridView", key: "ffacets", columns: 2, gap: 8, children: FACETS.map((f) => ({
      type: "Card",
      key: "facet-" + f.id,
      radius: "large",
      background: "surfaceVariant",
      onTap: { event: "pickFacet", arg: f.id },
      children: [{ type: "Column", padding: 12, gap: 2, children: [
        t4(f.es, f.en, { style: "caption", color: "muted" }),
        t4(facetLabel(f, facets, filter[f.id]), facetLabel(f, facets, filter[f.id]), { bold: true, maxLines: 1 })
      ] }]
    })) });
    if (FACETS.some((f) => filter[f.id])) body.push({ type: "TextButton", key: "fclear", icon: "close", labelText: "Limpiar filtros", labelTextEn: "Clear filters", onPressed: "clearFilter" });
  }
  const res = state.filterResults;
  if (!res) body.push({ type: "Skeleton", key: "fload", lines: 4 });
  else if (!res.length) body.push(t4("Sin resultados con estos filtros", "No results for these filters", { color: "muted" }));
  else {
    const n = `${state.filterTotal || res.length} t\xEDtulos`;
    body.push(t4(n, n.replace("t\xEDtulos", "titles"), { style: "caption", color: "muted" }));
    body.push({ type: "titleGrid", key: "fres", items: res, columns });
  }
  return body;
}
function filterPage(state) {
  const res = state.filterResults;
  const body = filterBody(state);
  const fTree = page(bar2("Filtrar", "Filter", backBtn), body);
  if (state.filterEnrichPending && Array.isArray(res) && res.length) fTree.every = { ms: 1200, event: "filterEnrich" };
  return fTree;
}
function filterPickPage(state, facetId) {
  const f = FACETS.find((x2) => x2.id === facetId);
  const facets = state.filterFacets;
  if (!f || !facets) return null;
  const cur = (state.filter || {})[f.id] || "";
  const opt = (v) => {
    const label = facetLabel(f, facets, v);
    return {
      type: "Card",
      key: "opt-" + (v || "all"),
      radius: "large",
      background: v === cur ? "primary" : "surfaceVariant",
      onTap: { event: "setFilter", arg: v },
      children: [{ type: "Column", padding: 12, children: [t4(label, label, { bold: v === cur, maxLines: 1 })] }]
    };
  };
  return page(bar2(f.es, f.en, backBtn), [{ type: "GridView", key: "fopts", columns: 2, gap: 8, children: ["", ...f.list(facets)].map(opt) }]);
}
async function runFilter(filter) {
  try {
    const r = await filterResults({ ...filter, language: "es" });
    const items = r.items.map((i2) => ({ ...i2 }));
    await enrichArt([{ items }], [], { artRaw: async () => void 0 }).catch(() => {
    });
    return { filter, filterResults: items, filterTotal: r.total, filterError: null, filterEnrichPending: items.length > 0, ...ENRICH_RESET("filterEnrich") };
  } catch (e) {
    return { filter, filterResults: [], filterTotal: 0, filterError: errorText(e) };
  }
}
function adultPage(state) {
  if (!adultsOpen()) return adultLockedPage();
  const cats = state.adultCats;
  const body = [];
  if (state.adultError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar", titleEn: "Could not load", text: state.adultError });
  body.push({ type: "textInput", key: "adultq", label: "Buscar en +18", hint: "Buscar en +18", onSubmit: "adultSearch" });
  const found = state.adultSearchItems;
  if (Array.isArray(found)) {
    body.push({ type: "TextButton", key: "aclear", icon: "close", labelText: "Limpiar b\xFAsqueda", labelTextEn: "Clear search", onPressed: "adultClear" });
    body.push(found.length ? { type: "titleGrid", key: "asearch", items: found, columns: 3 } : t4("Sin resultados", "No results", { color: "muted" }));
  } else if (!cats) body.push({ type: "Skeleton", key: "aload", lines: 4 });
  else body.push({ type: "GridView", key: "acats", columns: 2, gap: 8, children: cats.map((c) => {
    const label = t4(c.name, c.name, { style: "h4", bold: true, maxLines: 2, positioned: { left: 12, right: 12, bottom: 10 } });
    const kids = c.poster ? [
      { type: "Image", url: c.poster, fit: "cover", alt: c.name, altEn: c.name, positioned: { left: 0, top: 0, right: 0, bottom: 0 } },
      { type: "Column", background: "surface", opacity: 0.6, children: [], positioned: { left: 0, top: 0, right: 0, bottom: 0 } },
      label
    ] : [label];
    return {
      type: "Card",
      key: "acat-" + c.id,
      flush: true,
      radius: "large",
      background: "surfaceVariant",
      onTap: { event: "openAdultCat", arg: c.id },
      children: [{ type: "Stack", h: 96, children: kids }]
    };
  }) });
  const out = page(bar2("Adulto +18", "Adult +18", backBtn), body);
  if (!cats && !Array.isArray(found)) out.every = { ms: 1e3, event: "adultLoad" };
  return out;
}
function adultCatPage(state, id, device) {
  if (!adultsOpen()) return adultLockedPage();
  const cat = (state.adultCats || []).find((c) => c.id === id) || { name: "Adulto +18" };
  const items = state.adultItems;
  const body = [];
  if (state.adultError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar", titleEn: "Could not load", text: state.adultError });
  if (!items) body.push({ type: "Skeleton", key: "aiload", lines: 4 });
  else if (!items.length) body.push(t4("Sin t\xEDtulos", "No titles", { color: "muted" }));
  else body.push({ type: "titleGrid", key: "adult-" + id, items, columns: device === "tv" ? 6 : 3, flex: 1 });
  return (items && items.length ? gridPage : page)(bar2(cat.name, cat.name, backBtn), body);
}
var OLD_ADULT_FLAG = "oltv:adultOk";
var forgetOldUnlock = () => {
  try {
    globalThis.kino?.storage?.remove?.(OLD_ADULT_FLAG);
  } catch (_) {
  }
};
var UNLOCK = { go: { adultUnlock: true } };
function adultLockedPage() {
  return page(bar2("Adulto +18", "Adult +18", backBtn), [
    {
      type: "MaterialBanner",
      key: "adultLocked",
      role: "info",
      title: "Contenido +18 bloqueado",
      titleEn: "18+ content locked",
      text: "Desbloqu\xE9alo con el c\xF3digo +18 de Kino para entrar.",
      textEn: "Unlock it with Kino's 18+ code to enter."
    },
    { type: "ElevatedButton", key: "adultUnlockBtn", icon: "lock", labelText: "Desbloquear", labelTextEn: "Unlock", onPressed: UNLOCK }
  ]);
}
async function screen(args) {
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
    const row2 = state.home.find((r) => r.id === id);
    const head = row2 ? [row2.title, row2.titleEn || row2.title] : ["", ""];
    if (state.catId === id) {
      const body = [];
      if (state.catError) body.push({ type: "MaterialBanner", role: "error", title: "No se pudo cargar", titleEn: "Could not load", text: state.catError });
      if (state.catItems == null) body.push({ type: "Skeleton", key: "catload", lines: 4 });
      else if (!state.catItems.length) body.push(t4("Sin t\xEDtulos", "No titles", { color: "muted" }));
      else body.push({ type: "titleGrid", key: "cat-" + id, items: state.catItems, columns: device === "tv" ? 6 : 3, flex: 1, onEndReached: { event: "catMore" }, loadingMore: !!state.catLoading, done: !state.catNext });
      if (state.catNext && state.catItems && state.catItems.length) body.push({ type: "Text", key: "catMoreHint", text: "Cargando m\xE1s contenido\u2026", textEn: "Loading more\u2026", style: "caption", color: "muted", textAlign: "center" });
      const catTree = (Array.isArray(state.catItems) && state.catItems.length ? gridPage : page)(bar2(head[0], head[1], backBtn), body);
      if (state.catEnrichPending && Array.isArray(state.catItems) && state.catItems.length) catTree.every = { ms: 1200, event: "catEnrich" };
      return catTree;
    }
    if (row2) return page(
      bar2(head[0], head[1], backBtn),
      // fallback: sin ref (fila en vivo) o datos viejos
      [{ type: "titleGrid", key: "cat-" + row2.id, items: row2.items, columns: 3 }]
    );
  }
  if (state.welcomed === false && (!route || route.name === "main")) return paywallView({ device, caps, insets, size, busy: !state.ready || !!state.bgLoad });
  if (!state.ready && state.welcomed === void 0 && !isWelcomed() && (!route || route.name === "main")) return paywallView({ device, caps, insets, size, busy: true });
  if (state.constsError) return constsPage(state.constsError);
  if (!state.ready) return page(bar2("Oleada TV", "Oleada TV", closeBtn), [{ type: "Skeleton", key: "loading", lines: 4 }]);
  if (state.loadError) {
    return page(bar2("Oleada TV", "Oleada TV", closeBtn), [
      { type: "MaterialBanner", role: "error", title: "Sin conexi\xF3n con Oleada TV", titleEn: "Cannot reach Oleada TV", text: state.loadError },
      { type: "ElevatedButton", key: "retry", icon: "refresh", labelText: "Reintentar", labelTextEn: "Retry", onPressed: "retry" }
    ]);
  }
  if (!state.account) return page(bar2("Oleada TV", "Oleada TV", closeBtn), [{ type: "Skeleton", key: "loading", lines: 4 }]);
  const capList = Array.isArray(caps) ? caps : [];
  const phone2 = () => homePage(state, capList, insets || {}, device);
  const tvWhen = device === "tv" ? momentWhen(state) : null;
  const momentsTv = tvWhen && (() => {
    const live = state.home.find(isLiveRow);
    return momentTvView({ caps: capList, moment: state.moment }, { ...tvWhen, live: live && live.items.map(liveCard), liveTitle: live && liveTitle(live.items) });
  });
  const tree = device === "tv" ? tvView({ device, caps: capList, insets, state }, { liveCard, filterBody, homeFallback: phone2, momentsTv }) : phone2();
  if (tree.every) {
  } else if (state.livePending) tree.every = { ms: 1500, event: "liveLoad" };
  else if (state.homeRefreshPending && state.ready && Array.isArray(state.home)) tree.every = { ms: 1500, event: "homeRefresh" };
  else if (state.enrichPending) tree.every = { ms: 1500, event: "enrich" };
  else if (state.momentsPending && Array.isArray(state.home)) tree.every = { ms: 1500, event: "momentsLoad" };
  else if (device === "tv" && !momentsTv && capList.includes("focusLogo") && capList.includes("focusDetails") && state.logoEnrichPending !== false && (!state.section || state.section === "home") && Array.isArray(state.home) && state.home.length) tree.every = { ms: 1200, event: "logoEnrich" };
  return tree;
}
var CONSTS_MSG = {
  not_member: ["Oleada TV solo funciona para miembros del grupo de Kino en Telegram.", "Oleada TV only works for members of Kino's Telegram group."],
  not_available: ["Valida tu Telegram en Kino para activar Oleada TV.", "Validate your Telegram in Kino to activate Oleada TV."],
  region: ["Oleada TV no est\xE1 disponible en tu regi\xF3n.", "Oleada TV is not available in your region."],
  update_kino: ["Actualiza Kino para seguir usando Oleada TV.", "Update Kino to keep using Oleada TV."],
  session_expired: ["La sesi\xF3n venci\xF3. Pulsa Reintentar para reconectarte.", "The session expired. Tap Retry to reconnect."]
};
function constsPage(code) {
  const m = CONSTS_MSG[code] || ["No se pudo activar Oleada TV. Reintenta.", "Could not activate Oleada TV. Retry."];
  return page(bar2("Oleada TV", "Oleada TV", closeBtn), [
    { type: "MaterialBanner", role: "warning", title: "Oleada TV no est\xE1 activo", titleEn: "Oleada TV is not active", text: m[0], textEn: m[1] },
    { type: "ElevatedButton", key: "retry", icon: "refresh", labelText: "Reintentar", labelTextEn: "Retry", onPressed: "retry" }
  ]);
}
function errorText(e) {
  if (e && e.relayOnly) return lang() === "en" ? "This section isn't available in alternate mode." : "Esta secci\xF3n no est\xE1 disponible en el modo alterno.";
  if (e && typeof e.userMessage === "string" && e.userMessage) return e.userMessage;
  if (e instanceof PortalError) return "El portal respondi\xF3: " + String(e.message || "error");
  return "No se pudo conectar con Oleada TV. Revisa tu internet e int\xE9ntalo otra vez.";
}
async function relayBlock(hint, homeStatus = 0) {
  if (notMemberActive()) return "not_member";
  if (kinoTooOld()) return "update_kino";
  if (homeStatus === 451) return "region";
  if (homeStatus === 401) return "session_expired";
  if (!await currentBearer()) {
    const b = hint || "unavailable";
    if (b === "unavailable") clearRelayMode();
    return b;
  }
  return "";
}
var HOME_SNAP_KEY = "homeSnap";
var HOME_SNAP_TTL_MS = 2 * 3600 * 1e3;
var HOME_SNAP_MAX = 80 * 1024;
function readHomeSnap() {
  try {
    const raw = globalThis.kino.storage.get(HOME_SNAP_KEY);
    const s = typeof raw === "string" ? JSON.parse(raw) : raw;
    return (s.v === 1 || s.v === 2) && Number.isFinite(s.at) && Array.isArray(s.home) && s.home.length && Array.isArray(s.featured) ? { ...s, home: mapItems(s.home, packItem), featured: s.featured.map(slimFeat) } : null;
  } catch (_) {
    return null;
  }
}
function snapImdb(contentId) {
  const sn = readHomeSnap();
  if (!sn) return null;
  const all = [...sn.featured, ...sn.home.flatMap((r) => r.items || [])];
  const f = all.find((i2) => i2 && i2.id === contentId && /^tt\d{5,10}$/.test(i2.ids?.imdb));
  return f ? f.ids.imdb : null;
}
function writeHomeSnap(h) {
  try {
    if (!Array.isArray(h.home) || !h.home.length) return;
    const txt = JSON.stringify({ v: 2, at: Date.now(), home: h.home, featured: h.featured || [] });
    if (txt.length <= HOME_SNAP_MAX) globalThis.kino.storage.set(HOME_SNAP_KEY, txt);
  } catch (_) {
  }
}
async function prefetchHomeSnap() {
  try {
    const sn = readHomeSnap();
    if (sn && Date.now() - sn.at < HOME_SNAP_TTL_MS) return false;
    const [hc] = await Promise.all([fetchHomeCache(), refreshMoments()]);
    if (!hc) return false;
    const h = await loadHome(Date.now() + 8e3, false, null, hc);
    if (h.homeError || !Array.isArray(h.home) || !h.home.length) return false;
    writeHomeSnap(h);
    return true;
  } catch (_) {
    return false;
  }
}
async function load2(hint, { snap: snap2 = false, direct = false } = {}) {
  const deadline = Date.now() + 15e3;
  try {
    const sn = snap2 ? readHomeSnap() : null;
    const [c, hc] = await Promise.all([connect({ direct }), sn ? null : fetchHomeCache()]);
    const stale2 = !!sn && !(Date.now() - sn.at < HOME_SNAP_TTL_MS), pend = { homeRefreshPending: stale2 };
    const loadH = async () => sn ? { home: sn.home, featured: sn.featured, homeError: null, fromCache: true } : loadHome(deadline, false, null, hc);
    const momentsPending = momentsStale();
    if (c.relay) {
      const h = await (typeof hint === "function" ? hint() : hint);
      const pre = await relayBlock(h);
      if (pre) return { state: { ready: true, account: null, constsError: pre } };
      const home4 = await loadH();
      const post = await relayBlock(h, home4.homeErrStatus);
      if (post) return { state: { ready: true, account: null, constsError: post } };
      if (!sn) writeHomeSnap(home4);
      return { state: { ready: true, account: { relay: true }, ...home4, ...pend, momentsPending, enrichPending: !home4.fromCache && Array.isArray(home4.home) && home4.home.length > 0, livePending: !!home4.fromCache && Array.isArray(home4.home) && home4.home.length > 0 } };
    }
    const sess = c.sess;
    const home3 = await loadH();
    const ok = Array.isArray(home3.home) && home3.home.length > 0;
    if (ok && !sn) writeHomeSnap(home3);
    return { state: { ready: true, account: sess.meta, ...home3, ...pend, momentsPending, enrichPending: ok && !home3.fromCache, livePending: ok && !!home3.fromCache } };
  } catch (e) {
    return { state: { ready: true, account: null, loadError: errorText(e) } };
  }
}
async function enrichTick(state = {}) {
  const r = await loadHome(Date.now() + 15e3, true, state.home);
  if (r.homeError || !Array.isArray(r.home) || !r.home.length) return { state: { enrichPending: false } };
  writeHomeSnap(r);
  return { state: { ...r, enrichPending: false } };
}
async function liveTick(state = {}) {
  const done = { livePending: false };
  try {
    const t0 = Date.now();
    await getSession().catch(() => null);
    const t1 = Date.now();
    const live = (await liveNow()).map((i2) => ({ ...i2, kind: "live" })).slice(0, 15);
    try {
      kino.log(`info: live: sesion ${t1 - t0} ms, programacion ${Date.now() - t1} ms, ${live.length} partidos`);
    } catch (_) {
    }
    writeLiveCache(live);
    const row2 = liveRow(live);
    if (!row2 || !Array.isArray(state.home)) return { state: done };
    return { state: { ...done, home: [slimHome([row2]).home[0], ...state.home.filter((r) => r.id !== row2.id)] } };
  } catch (_) {
    return { state: done };
  }
}
var LIVE_SHOW_MS = 15 * 60 * 1e3;
function withCachedLive(st) {
  if (!st || !st.livePending || !Array.isArray(st.home) || st.home.some((r) => r.id === "en-vivo-ahora")) return st;
  const row2 = liveRow(readLiveCache(LIVE_SHOW_MS));
  return row2 ? { ...st, home: [slimHome([row2]).home[0], ...st.home] } : st;
}
async function homeRefreshTick(state = {}) {
  const off = { homeRefreshPending: false };
  try {
    const r = await loadHome(Date.now() + 15e3, false, state.home, await fetchHomeCache());
    if (r.homeError || !Array.isArray(r.home) || !r.home.length) return { state: off };
    writeHomeSnap(r);
    const live = (Array.isArray(state.home) ? state.home : []).find(isLiveRow);
    return { state: { ...off, home: live ? [live, ...r.home.filter((x2) => x2.id !== live.id)] : r.home, featured: r.featured, fromCache: r.fromCache, enrichPending: !r.fromCache } };
  } catch (_) {
    return { state: off };
  }
}
async function openFilter(state, columnId) {
  const filter = { ...NO_FILTER, columnId };
  const [secs, facets, res] = await Promise.all([
    state.filterSections ? state.filterSections : filterSections().catch(() => []),
    state.filterFacets ? state.filterFacets : filterFacets().catch(() => null),
    runFilter(filter)
  ]);
  return { route: { push: "filtrar" }, state: { ...res, filterSections: secs, filterFacets: facets || { genres: [], countries: [], years: [], audios: [] } } };
}
var WORLD_COLUMN = Object.fromEntries(SECTIONS2.filter((s) => s.columnId).map((s) => [s.id, s.columnId]));
async function navEvent(id, state) {
  const section3 = (st) => ({ state: { ...st, section: id } });
  if (WORLD_COLUMN[id]) {
    const { route, ...r } = await openFilter(state, WORLD_COLUMN[id]);
    const n = (r.state.filterResults || []).length;
    return section3({ ...r.state, secPage: 1, secDone: n < PAGE_SIZE || n >= (r.state.filterTotal || 0) });
  }
  if (id === "explore") {
    const { route, ...r } = await openFilter(state, DEFAULT_SECTION);
    return section3(r.state);
  }
  if (id === "live") {
    const r = await screenEvent({ name: "openGenre", arg: "en-vivo-ahora", state });
    return section3(r && r.state);
  }
  return section3({});
}
var OPEN_MINT_MS = 17e3;
var RELOAD_LATE_MS = 8e3;
var utf8Len = (s) => {
  let n = 0;
  for (let k = 0; k < s.length; k++) {
    const c = s.charCodeAt(k);
    n += c < 128 ? 1 : c < 2048 || c >= 55296 && c <= 57343 ? 2 : 3;
  }
  return n;
};
function fitHome(prev, out) {
  const st = out && out.state;
  if (!st || !Array.isArray(st.home)) return out;
  const len = (o) => utf8Len(JSON.stringify(o));
  const before = len({ ...prev, ...st });
  if (before <= STATE_BUDGET) return out;
  const home3 = st.home.slice();
  let size = before, n = 0;
  for (let k = home3.length - 1; k >= 0 && size > STATE_BUDGET; k--) if (!isLiveRow(home3[k])) {
    size -= len(home3[k]) + 1;
    home3.splice(k, 1);
    n++;
  }
  try {
    globalThis.kino.log(`info: tope del estado: ${n} filas quitadas del final (${before} -> ${size} B)`);
  } catch (_) {
  }
  return { ...out, state: { ...st, home: home3 } };
}
async function screenEvent(args) {
  noteAdults(args);
  return fitHome(args.state || {}, await onEvent(args));
}
async function onEvent({ name, value, arg, state = {}, route }) {
  if (name === "nav" && typeof value === "string") return screenEvent({ name: "nav." + value, arg, state, route });
  const nav = navSection(name);
  if (nav) return navEvent(nav, state);
  switch (name) {
    case "open":
    case "retry": {
      const welcomed = isWelcomed(), retry = name === "retry", t0 = Date.now();
      const rawBlob = () => {
        try {
          return JSON.stringify(globalThis.kino.storage.get("oltv:consts"));
        } catch (_) {
          return null;
        }
      };
      const done = (out2) => {
        const w = isWelcomed();
        return { ...out2, state: { ...withCachedLive(out2.state), welcomed: w, constsError: out2.state.constsError || null, bgLoad: false, moment: null }, ...w ? {} : { focus: "pwEnter" } };
      };
      const failed = (o) => !!(o.state.loadError || o.state.homeError || o.state.constsError);
      let lazy = null;
      const mint = () => lazy || (lazy = mintOnOpen({ force: retry, deadline: t0 + OPEN_MINT_MS }).then((m) => m.block));
      const wantMint = () => {
        try {
          return !!relayMode() || globalThis.kino.config.get("contributeSeeds") !== false;
        } catch (_) {
          return true;
        }
      };
      const minting = wantMint() ? mint() : null, hint = minting || mint;
      if (hasConsts()) {
        const before = rawBlob();
        const skipVault = !retry && constsFresh();
        const [, out2] = await Promise.all([skipVault ? null : refreshConsts(), load2(hint, { snap: !retry, direct: retry }), minting]);
        if (failed(out2) && skipVault && Date.now() - t0 <= RELOAD_LATE_MS) await refreshConsts();
        if (failed(out2) && rawBlob() !== before && Date.now() - t0 <= RELOAD_LATE_MS) {
          resetSession();
          return done(await load2(hint, { snap: !retry, direct: true }));
        }
        return done(out2);
      }
      const r = await refreshConsts();
      if (!r.ok) {
        await minting;
        return { state: { ready: true, welcomed, account: null, constsError: r.code || "unavailable", bgLoad: false }, ...welcomed ? {} : { focus: "pwEnter" } };
      }
      const [out] = await Promise.all([load2(hint, { snap: !retry, direct: retry }), minting]);
      return done(out);
    }
    case "bgLoad": {
      if (!state.bgLoad) return null;
      const out = await load2(state.mintBlock, { snap: true });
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
    case "momentsLoad":
      await refreshMoments();
      return { state: { momentsPending: false } };
    case "moment": {
      const moment = String(arg ?? value ?? "");
      return MOMENTS.includes(moment) ? { state: { moment } } : null;
    }
    case "catEnrich":
      return enrichRound(state, "catItems", "catEnrich");
    case "filterEnrich":
      return enrichRound(state, "filterResults", "filterEnrich");
    case "secMore": {
      if (state.secDone || !Array.isArray(state.filterResults) || !state.filter) return null;
      const page2 = (state.secPage || 1) + 1;
      try {
        const r = await filterResults({ ...state.filter, language: "es", page: page2 });
        const seen = new Set(state.filterResults.map((i2) => i2.id));
        const fresh = r.items.filter((i2) => !seen.has(i2.id));
        const all = [...state.filterResults, ...fresh];
        return { state: { filterResults: fitList(state, "filterResults", all), secPage: page2, secDone: !fresh.length || r.items.length < PAGE_SIZE || all.length >= (r.total || 0), filterEnrichPending: true, ...ENRICH_RESET("filterEnrich") } };
      } catch (_) {
        return { state: { secDone: true } };
      }
    }
    case "pwKofi":
      return { go: { url: { href: KOFI, title: "Oleada TV" } } };
    case "pwCafecito":
      return { go: { url: { href: CAFECITO, title: "Oleada TV" } } };
    case "back":
      return { route: { pop: true } };
    case "openGenre": {
      const id = arg ?? value;
      const route2 = { push: "category", params: { id } };
      const row2 = (Array.isArray(state.home) ? state.home : []).find((r) => r.id === id);
      if (!row2 || !row2.ref) return { route: route2 };
      try {
        const { items, next } = await browse(row2.ref);
        return { route: route2, state: { catId: id, catItems: items, catNext: next || null, catError: null, catEnrichPending: Array.isArray(items) && items.length > 0, ...ENRICH_RESET("catEnrich") } };
      } catch (e) {
        return { route: route2, state: { catId: id, catItems: null, catNext: null, catError: errorText(e) } };
      }
    }
    case "catMore": {
      const id = state.catId, row2 = (Array.isArray(state.home) ? state.home : []).find((r) => r.id === id);
      if (!row2 || !row2.ref || !state.catNext) return null;
      try {
        const { items, next } = await browse(row2.ref, state.catNext);
        const seen = new Set((state.catItems || []).map((i2) => i2.id));
        const fresh = items.filter((i2) => !seen.has(i2.id));
        return { state: { catItems: fitList(state, "catItems", [...state.catItems || [], ...fresh]), catNext: next || null, catEnrichPending: true, ...ENRICH_RESET("catEnrich") } };
      } catch (_) {
        return { state: { catNext: null } };
      }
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
      const facet = route && route.params && route.params.facet;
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
      forgetOldUnlock();
      if (!adultsSupported()) return null;
      if (!adultsOpen()) return { dialog: {
        title: "Contenido para adultos",
        titleEn: "Adult content",
        body: "Est\xE1 bloqueado. Desbloqu\xE9alo con el c\xF3digo +18 de Kino para entrar.",
        bodyEn: "It's locked. Unlock it with Kino's 18+ code to enter.",
        buttons: [
          { label: "Desbloquear", labelEn: "Unlock", event: "adultGate", variant: "primary" },
          { label: "Cancelar", labelEn: "Cancel", variant: "text" }
        ]
      } };
      if (state.adultCats) return { route: { push: "adultos" } };
      try {
        return { route: { push: "adultos" }, state: { adultCats: await adultCategories(), adultError: null } };
      } catch (e) {
        return { route: { push: "adultos" }, state: { adultCats: [], adultError: errorText(e) } };
      }
    }
    case "adultGate":
      return adultsOpen() ? { route: { push: "adultos" } } : { route: { push: "adultos" }, ...UNLOCK };
    case "adultLoad": {
      if (!adultsOpen() || state.adultCats) return null;
      try {
        return { state: { adultCats: await adultCategories(), adultError: null } };
      } catch (e) {
        return { state: { adultCats: [], adultError: errorText(e) } };
      }
    }
    case "adultSearch": {
      if (!adultsOpen()) return null;
      const q = String((typeof value === "string" ? value : arg) ?? (state.inputs || {}).adultq ?? "").trim();
      if (!q) return null;
      try {
        return { state: { adultSearchItems: (await adultSearch(q)).items, adultError: null } };
      } catch (e) {
        return { state: { adultSearchItems: [], adultError: errorText(e) } };
      }
    }
    case "adultClear":
      return { state: { adultSearchItems: null, adultError: null } };
    case "openAdultCat": {
      const id = String(arg ?? value ?? "");
      if (!id || !adultsOpen()) return null;
      const route2 = { push: "adultos-cat", params: { id } };
      try {
        return { route: route2, state: { adultItems: (await adultTitles(id)).items, adultError: null } };
      } catch (e) {
        return { route: route2, state: { adultItems: [], adultError: errorText(e) } };
      }
    }
    case "pinYes":
    case "pinNo": {
      try {
        globalThis.kino.storage.set(PIN_KEY, "1");
      } catch (_) {
      }
      return name === "pinYes" ? { state: { pinDone: 1 }, go: { addShortcut: true } } : { state: { pinDone: 1 } };
    }
    case "toSettings":
      return { route: { push: "settings" } };
    default:
      return null;
  }
}

// src/catalog.js
function withCachedArt(items) {
  for (const i2 of items) {
    const a = i2 && i2.kind !== "live" && i2.id ? cachedArt(i2.id) : null;
    if (!a) continue;
    if (a.title) i2.title = esTitle(i2.title, a.title);
    if (a.poster) i2.poster = a.poster;
    if (a.backdrop) i2.backdrop = a.backdrop;
  }
  return items;
}
var PAGE_SIZE3 = 25;
var CAIDOS = /* @__PURE__ */ new Set([315826121, 1821372371, 2485234057, 2874977306, 3025703902]);
var vivo = "";
var huella = (s) => {
  let h = 2166136261;
  for (let i2 = 0; i2 < s.length; i2++) h = Math.imul(h ^ s.charCodeAt(i2), 16777619);
  return h >>> 0;
};
var https = (u) => {
  const s = typeof u === "string" && u.startsWith("http://") ? "https://" + u.slice(7) : u || "";
  const m = typeof s === "string" && /^https:\/\/([^/]+)(\/public\/images\/.+)$/.exec(s);
  if (!m) return s;
  if (!CAIDOS.has(huella(m[1]))) {
    vivo = m[1];
    return s;
  }
  return vivo ? "https://" + vivo + m[2] : s;
};
var mapResources = (list) => {
  for (const x2 of list) for (const p of x2?.posterList || []) https(p?.fileUrl);
  return list.map(mapResource);
};
var byType = (list, t5) => Array.isArray(list) && list.find((p) => p && p.fileType === t5 && p.fileUrl);
function posterFrom(list) {
  if (!Array.isArray(list)) return "";
  return https((byType(list, "icon") || byType(list, "banner") || list.find((p) => p && p.fileUrl) || {}).fileUrl);
}
function backdropFrom(list) {
  const p = byType(list, "poster") || byType(list, "stage");
  return p ? https(p.fileUrl) : "";
}
var IMDB_ID2 = /^tt\d{5,10}$/;
function detailInfo(a) {
  const x2 = a || {};
  const out = {};
  if (x2.name) out.title = String(x2.name);
  const poster = posterFrom(x2.posterList);
  if (poster) out.poster = poster;
  const backdrop = backdropFrom(x2.posterList);
  if (backdrop) out.backdrop = backdrop;
  if (x2.description) out.overview = String(x2.description);
  const year = String(x2.releaseTime || "").slice(0, 4);
  if (/^\d{4}$/.test(year)) out.year = year;
  const rating = Number(x2.score);
  if (Number.isFinite(rating) && rating > 0 && rating <= 10) out.rating = rating;
  const genres = String(x2.tags || "").split(",").map((g) => g.trim()).filter((g) => g && g.length <= 30).slice(0, 5);
  if (genres.length) out.genres = genres;
  const hms = /^(\d+):(\d{2}):(\d{2})$/.exec(String(x2.duration || ""));
  const minutes = hms ? Number(hms[1]) * 60 + Number(hms[2]) : 0;
  if (minutes >= 1 && minutes <= 1e3) out.runtimeMinutes = minutes;
  const imdb = String(x2.keyWords || "").trim();
  if (IMDB_ID2.test(imdb)) out.ids = { imdb };
  return out;
}
async function itemInfo(contentId, type) {
  if (inRelay()) return detailInfo((await itemData(contentId, type)).detail);
  const ans = await withAuth((sess) => call(sess, "v4/getItemData", { contentId, language: "en", sortType: "", type }), {});
  return detailInfo(ans?.data?.assetData);
}
async function withTmdbArt(info) {
  if (info && info.ids && info.ids.imdb) {
    const a = await makeTmdb().art({ imdb: info.ids.imdb, kind: "movie" }, Date.now() + 5e3).catch(() => null);
    if (a) {
      if (a.title) info.title = esTitle(info.title, a.title);
      if (a.poster) info.poster = a.poster;
      if (a.backdropLarge) info.backdrop = a.backdropLarge;
    }
  }
  return info;
}
async function details(ref, { fetchImpl } = {}) {
  if (inRelay()) return withTmdbArt(await relayDetails(ref));
  try {
    const d = decodeRef(ref);
    if (d.kind !== "item" || d.type !== "1" || !d.contentId) return null;
    const ans = await withAuth(
      (sess) => call(sess, "v4/getItemData", { contentId: d.contentId, language: "en", sortType: "", type: "1" }, { fetchImpl }),
      { fetchImpl }
    );
    const info = await withTmdbArt(detailInfo(ans?.data?.assetData));
    return Object.keys(info).length ? info : null;
  } catch (_) {
    return null;
  }
}
function mapResource(r) {
  const x2 = r || {};
  const id = x2.contentId || x2.id;
  const sf = x2.seriesFlag;
  const isSeries = sf !== void 0 && sf !== null && sf !== 0 && sf !== "0" && sf !== false && sf !== "false" && sf !== "" || String(x2.type) === "0" || x2.programType === "series";
  const kind = isSeries ? "series" : "movie";
  const score = Number(x2.score);
  return {
    id: id == null ? id : String(id),
    ref: itemRef(id, kind === "series" ? "0" : "1"),
    title: x2.name || x2.title || "",
    kind,
    poster: https(x2.imgUrl || x2.posterUrl || x2.cover || x2.verticalImg || posterFrom(x2.posterList)),
    year: x2.year || x2.releaseYear || String(x2.releaseTime || "").slice(0, 4),
    overview: x2.description || x2.intro || "",
    backdrop: backdropFrom(x2.posterList),
    ...IMDB_ID2.test(String(x2.keyWords || "").trim()) ? { ids: { imdb: String(x2.keyWords).trim() } } : {},
    ...Number.isFinite(score) && score > 0 && score <= 10 ? { score } : {}
  };
}
function bucketList(b) {
  const list = b?.list || b?.assetList || b?.resourceList;
  return Array.isArray(list) ? list : [];
}
function rawList(ans) {
  return bucketList(ans?.data?.resourceResult);
}
function searchList(ans) {
  const d = ans?.data || {};
  const seen = /* @__PURE__ */ new Set();
  return ["resourceResult", "programResult", "seriesResult"].flatMap((k) => bucketList(d[k])).filter((x2) => {
    const id = x2 && (x2.contentId ?? x2.id);
    if (id == null || seen.has(String(id))) return id == null;
    seen.add(String(id));
    return true;
  });
}
function extractList(list) {
  const items = mapResources(list).filter((i2) => i2.id);
  return withCachedArt(collapseSeasons(items, (it) => ({ title: it.title, series: it.kind === "series" })).map(
    (it) => it.kind === "series" ? { ...it, title: displaySeriesTitle(it.title) } : it
  ));
}
async function searchPage(value, page2, fetchImpl) {
  const ans = await withAuth(
    (sess) => call(
      sess,
      "searchResourceOrPerson",
      { value, type: "4", pageNum: page2, pageSize: PAGE_SIZE3 },
      { fetchImpl }
    ),
    { fetchImpl }
  );
  const list = rawList(ans);
  return { items: extractList(page2 === 1 ? searchList(ans) : list), full: list.length === PAGE_SIZE3 };
}
async function search(query, { fetchImpl } = {}) {
  if (inRelay()) return withCachedArt(await relaySearch(query));
  if (!hasSession()) return [];
  return (await searchPage(query, 1, fetchImpl)).items;
}
async function categories({ fetchImpl } = {}) {
  if (!hasSession()) return [];
  const ans = await withAuth(
    (sess) => call(sess, "v3/filterGenre", { language: "en" }, { fetchImpl }),
    { fetchImpl }
  );
  const tags = ans?.data?.tags;
  return Array.isArray(tags) ? tags.map((t5) => ({ id: t5, title: t5 })) : [];
}
async function shelveData(columnId, page2, fetchImpl) {
  const ans = await withAuth(
    (sess) => call(sess, "v3/getShelveData", { columnId: Number(columnId), columnType: "2", encryptVersion: 0, pageNum: page2, pageSize: PAGE_SIZE3 }, { fetchImpl }),
    { fetchImpl }
  );
  const d = ans?.data || {};
  const list = Array.isArray(d.assetList) ? d.assetList : [];
  const items = withCachedArt(mapResources(list).filter((i2) => i2.id).map((it) => it.kind === "series" ? { ...it, title: displaySeriesTitle(it.title) } : it));
  return { items, full: list.length === PAGE_SIZE3 };
}
async function browse(ref, cursor, { fetchImpl } = {}) {
  if (inRelay()) {
    const r = await relayBrowse(typeof ref === "string" && ref.startsWith("filter:") ? shelfRef(ref.split(":")[1]) : ref, cursor);
    withCachedArt(r && r.items || []);
    return r;
  }
  if (!hasSession()) return { items: [] };
  const page2 = Math.max(1, parseInt(cursor || "1", 10) || 1);
  if (typeof ref === "string" && ref.startsWith("filter:")) {
    const [, cid, year = "", tags = ""] = ref.split(":");
    const { items: items2, total } = await filterResults({ columnId: Number(cid), year, tags, page: page2 }, { fetchImpl });
    return items2.length && page2 * PAGE_SIZE < total ? { items: items2, next: String(page2 + 1) } : { items: items2 };
  }
  const d = decodeRef(ref);
  if (d.kind === "shelf" && d.columnId) {
    const { items: items2, full: full2 } = await shelveData(d.columnId, page2, fetchImpl);
    return full2 ? { items: items2, next: String(page2 + 1) } : { items: items2 };
  }
  const genre = d.kind === "category" ? d.name : typeof ref === "string" ? ref : ref?.id || ref?.genre;
  const { items, full } = await searchPage(genre, page2, fetchImpl);
  return full ? { items, next: String(page2 + 1) } : { items };
}
var GENRE_ES = {
  Action: "Acci\xF3n",
  Drama: "Drama",
  Adventure: "Aventura",
  Crime: "Crimen",
  "Sci-Fi": "Ciencia ficci\xF3n",
  Cartoon: "Animados",
  Comedy: "Comedia",
  Horror: "Terror",
  Romance: "Romance",
  Thriller: "Suspenso",
  Documentary: "Documental",
  Animation: "Animaci\xF3n",
  Family: "Familia",
  Fantasy: "Fantas\xEDa",
  War: "Guerra",
  Western: "Western",
  Mystery: "Misterio",
  Music: "M\xFAsica",
  History: "Historia",
  Biography: "Biograf\xEDa",
  Sport: "Deporte",
  Musical: "Musical",
  News: "Noticias",
  Reality: "Reality",
  Kids: "Infantil"
};
var genreEs = (en) => GENRE_ES[en] || en;
var ROW_ES = { all: "Todo", todos: "Todo", "body horror": "Terror corporal", "deep sea survival": "Supervivencia en el mar", "trailer highlight": "Tr\xE1iler destacado", "turkey series": "Series turcas", "classic animation": "Animaci\xF3n cl\xE1sica", "animation film": "Pel\xEDcula de animaci\xF3n", "animation series": "Serie de animaci\xF3n" };
var rowNameEs = (n) => ROW_ES[String(n).trim().toLowerCase()] || GENRE_ES[String(n).trim()] || n;
async function homeByGenres({ fetchImpl } = {}) {
  const cats = (await categories({ fetchImpl })).slice(0, 6);
  const rows = await Promise.all(cats.map(async (cat, i2) => {
    try {
      const ref = catRef(cat.id);
      const { items } = await browse(ref, null, { fetchImpl });
      const id = String(cat.id).replace(/[^A-Za-z0-9._~-]/g, "_").slice(0, 128) || "row" + i2;
      return items.length ? { id, title: genreEs(cat.title), titleEn: cat.title, ref, items: items.slice(0, 20) } : null;
    } catch (_) {
      return null;
    }
  }));
  return rows.filter(Boolean);
}
async function section2(columnCode, { fetchImpl } = {}) {
  const ans = await withAuth(
    (sess) => call(sess, "getNextColumns", { columnCode, pageNum: 1, pageSize: 10, version: "" }, { fetchImpl }),
    { fetchImpl }
  );
  const l = ans?.data?.recommendList;
  return Array.isArray(l) ? l : [];
}
async function home({ fetchImpl, enrich: enrich2 = false } = {}) {
  if (inRelay() || hasSession()) {
    const cached = await fetchHomeCache({ fetchImpl });
    if (cached) {
      const lr2 = liveRow(readLiveCache());
      return lr2 ? [lr2, ...cached.rows] : cached.rows;
    }
  }
  const deadline = Date.now() + 17e3;
  if (inRelay()) {
    const rows2 = await relayHome();
    rows2.forEach((r) => withCachedArt(r.items || []));
    if (enrich2) await enrichArt(rows2, [], void 0, deadline, 8).catch(() => {
    });
    return rows2;
  }
  if (!hasSession()) return [];
  const [secs, live] = await Promise.all([
    Promise.all(VOD_SECTIONS.map((c) => section2(c, { fetchImpl }).catch(() => []))),
    liveNow({ fetchImpl }).catch(() => [])
  ]);
  const seen = /* @__PURE__ */ new Set();
  const rows = [];
  for (const fila of secs.flat()) {
    const name = String(fila?.name || "").trim();
    if (!name || seen.has(name) || !Array.isArray(fila.assetList)) continue;
    const items = mapResources(fila.assetList).filter((i2) => i2.id).map((it) => it.kind === "series" ? { ...it, title: displaySeriesTitle(it.title) } : it).slice(0, 15);
    withCachedArt(items);
    if (!items.length) continue;
    seen.add(name);
    const id = name.replace(/[^A-Za-z0-9._~-]/g, "_").slice(0, 128) || "row" + rows.length;
    rows.push({ id, title: rowNameEs(name), titleEn: name, ref: shelfRef(fila.columnId, name), items });
    if (rows.length >= 12) break;
  }
  const vodRows = rows.length ? rows : await homeByGenres({ fetchImpl });
  if (enrich2) await enrichArt(vodRows, [], void 0, deadline, 8).catch(() => {
  });
  const lr = liveRow(live);
  return lr ? [lr, ...vodRows] : vodRows;
}
async function featured({ fetchImpl } = {}) {
  if (!hasSession()) return [];
  try {
    const ans = await withAuth(
      (sess) => call(sess, "v3/getRecommends", { recommendCodeArr: FEATURED_CODES }, { fetchImpl }),
      { fetchImpl }
    );
    const l = ans?.data?.recommendList;
    return (Array.isArray(l) ? l : []).flatMap((r) => r?.contentList || []).filter(Boolean).map((x2) => {
      const it = mapResource(x2);
      const genre = genreEs(String(x2.tags || "").split(",")[0].trim());
      withCachedArt([it]);
      return { ...it, backdrop: it.backdrop || it.poster, ...genre ? { genre } : {} };
    }).filter((i2) => i2.id).slice(0, 5);
  } catch (_) {
    return [];
  }
}
async function related(contentId, type, { fetchImpl } = {}) {
  if (!hasSession()) return [];
  try {
    const ans = await withAuth(
      (sess) => call(sess, "v3/searchByContent", { contentId, type: type || "0", start: 0, rows: 10, end: 50 }, { fetchImpl }),
      { fetchImpl }
    );
    const l = ans?.data?.assetList;
    const items = mapResources(Array.isArray(l) ? l : []).filter((i2) => i2.id).map((it) => it.kind === "series" ? { ...it, title: displaySeriesTitle(it.title) } : it).slice(0, 12);
    await enrichArt([{ items }], [], void 0, Date.now() + 5e3, 8).catch(() => {
    });
    return items;
  } catch (_) {
    return [];
  }
}

// src/relay/contrib.js
var CONTRIB_INTERVAL_MS = 3 * 36e5;
var TOTAL_MS = 25e3;
var HOME_CONTRIB_END_MS = 15e3;
var CONTRIB_WINDOW_MS = 8e3;
var CONTRIBUTE_SETTING = "contributeSeeds";
var str2 = (v) => typeof v === "string" ? v : v === null || v === void 0 ? "" : String(v);
var WORD = /^[A-Za-z0-9_-]{1,24}$/;
function trace(event, fields) {
  const parts = ["seed_contrib", event];
  for (const [k, v] of Object.entries(fields || {})) {
    if (v === void 0 || v === null) continue;
    const s = typeof v === "boolean" ? v ? "1" : "0" : str2(v);
    parts.push(k + "=" + (WORD.test(s) ? s : "?"));
  }
  try {
    kino.log(parts.join(" "));
  } catch (_) {
  }
}
var enabled = () => {
  try {
    return kino.config.get(CONTRIBUTE_SETTING) !== false;
  } catch (_) {
    return true;
  }
};
var running = false;
var TRIAL_AT_KEY = "oltv:relay:contribTrialAt";
var TRIAL_OFF_KEY = "oltv:relay:contribTrialOff";
var TRIAL_BLOCKED_MS = 7 * 24 * 36e5;
var TRIAL_MIN_WINDOW_MS = 6e3;
var readStamp = (key) => {
  const v = Number(getText(key));
  return Number.isFinite(v) && v > 0 ? v : null;
};
var trialDue = (now) => {
  const last = readStamp(TRIAL_AT_KEY);
  if (last !== null && now - last >= 0 && now - last < CONTRIB_INTERVAL_MS) return false;
  const off = readStamp(TRIAL_OFF_KEY);
  return !(off !== null && now < off && off - now <= TRIAL_BLOCKED_MS);
};
async function maybeContributeTrial({ deadline = Infinity } = {}) {
  if (running) return false;
  running = true;
  try {
    if (!enabled()) {
      trace("trial_skip", { why: "off" });
      return false;
    }
    const now = Date.now();
    if (!trialDue(now)) {
      trace("trial_skip", { why: "rate" });
      return false;
    }
    const end = Math.min(now + TOTAL_MS, Number.isFinite(deadline) ? deadline : Infinity);
    if (end - now < TRIAL_MIN_WINDOW_MS) {
      trace("trial_skip", { why: "time" });
      return false;
    }
    setText(TRIAL_AT_KEY, String(now));
    const r = await contribTrial(end);
    if (!r.ok) {
      if (r.status === "blocked") setText(TRIAL_OFF_KEY, String(now + TRIAL_BLOCKED_MS));
      trace("trial_send", { ok: false, code: r.status });
      return false;
    }
    trace("trial_done", { ok: r.contributed ? 1 : 0, why: r.reason || void 0 });
    return r.contributed;
  } catch (_) {
    return false;
  } finally {
    running = false;
  }
}
async function afterHome(homeStartedAt) {
  const deadline = Math.min(Date.now() + CONTRIB_WINDOW_MS, homeStartedAt + HOME_CONTRIB_END_MS);
  return await maybeContributeTrial({ deadline }) || null;
}

// src/trailer.js
var asNum = (v) => Number.isFinite(Number(v)) ? Number(v) : void 0;
async function lookup(ref) {
  const d = decodeRef(ref);
  if (d.kind !== "item" || !d.contentId || d.type !== "0" && d.type !== "1") return null;
  const kind = d.type === "0" ? "series" : "movie";
  let id = snapImdb(d.contentId), name = "";
  const tmdb = asNum(cachedArt(d.contentId)?.tmdbId);
  if (!id && tmdb > 0) id = (await kino.plugins.call("imdb", "fromTmdb", { tmdb, kind }))?.id || null;
  if (!id) {
    const info = await itemInfo(d.contentId, d.type);
    id = info.ids?.imdb || null;
    name = info.title || "";
  }
  if (!id) return null;
  const a = await kino.plugins.call("imdb", "trailer", { id });
  if (!a) return null;
  const sources = Array.isArray(a.sources) && a.sources.length ? a.sources : a.url ? [{ url: a.url, ...a.mime ? { mime: a.mime } : {} }] : [];
  if (!sources.length) return null;
  return {
    sources,
    ...asNum(a.expiresInSeconds) > 0 ? { expiresInSeconds: Number(a.expiresInSeconds) } : {},
    ...a.thumbnail ? { thumbnail: a.thumbnail } : {},
    ...a.name || name ? { title: a.name || name } : {}
  };
}
async function trailer(ref) {
  try {
    return await lookup(ref);
  } catch (_) {
    return null;
  }
}

// src/sign-o3.js
var S = [
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21
];
var hexBytes = (h) => Uint8Array.from(h.match(/../g), (x2) => parseInt(x2, 16));
function sign_o3(token, ms, o3) {
  const K2 = o3.k, SALT = hexBytes(o3.salt);
  const G = [];
  for (let i2 = 0; i2 < 64; i2++) {
    G.push(i2 < 16 ? o3.round1[i2] : i2 < 32 ? (5 * i2 + 1) % 16 : i2 < 48 ? (3 * i2 + 5) % 16 : 7 * i2 % 16);
  }
  const str4 = "token=" + token + "&sign2_method=sign_o3&instance=0&start_moment=" + ms;
  const length = str4.length + SALT.length;
  const padded = new Uint8Array(Math.ceil((length + 9) / 64) * 64);
  for (let i2 = 0; i2 < str4.length; i2++) padded[i2] = str4.charCodeAt(i2) & 255;
  padded.set(SALT, str4.length);
  padded[length] = 128;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, length * 8 >>> 0, true);
  dv.setUint32(padded.length - 4, Math.floor(length / 536870912), true);
  const st = new Uint32Array([1732584193, 4023233417, 2562383102, 271733878]);
  for (let off = 0; off < padded.length; off += 64) {
    let a = st[0], b = st[1], c = st[2], d = st[3];
    for (let i2 = 0; i2 < 64; i2++) {
      let f;
      if (i2 < 16) f = b & c | ~b & d;
      else if (i2 < 32) f = d & b | ~d & c;
      else if (i2 < 48) f = b ^ c ^ d;
      else f = c ^ (b | ~d);
      const w = dv.getUint32(off + 4 * G[i2], true);
      const sum = f + a + K2[i2] + w >>> 0;
      const sh = S[i2];
      const r = sum << sh | sum >>> 32 - sh;
      a = d;
      d = c;
      c = b;
      b = b + r >>> 0;
    }
    st[0] += a;
    st[1] += b;
    st[2] += c;
    st[3] += d;
  }
  const out = new DataView(new ArrayBuffer(16));
  for (let i2 = 0; i2 < 4; i2++) out.setUint32(4 * i2, st[i2], true);
  const u = new Uint8Array(out.buffer);
  let hex = "";
  for (let i2 = 0; i2 < 16; i2++) hex += u[i2].toString(16).padStart(2, "0");
  return hex;
}
function sign({ context }) {
  const { token, authBase, o3 } = JSON.parse(context);
  if (!o3) throw new Error("sign_o3: faltan las tablas (o3) en el contexto");
  const ms = Date.now();
  return {
    headers: {
      "Content-Auth": authBase + "&sign2_method=sign_o3&instance=0&start_moment=" + ms + "&sign2=" + sign_o3(token, ms, o3)
    }
  };
}

// src/football.js
var arr = (x2) => Array.isArray(x2) ? x2 : [];
var str3 = (x2) => x2 == null ? "" : String(x2);
var team = (t5) => ({ name: str3(t5 && t5.teamName), alias: str3(t5 && t5.teamAlias), logo: https(str3(t5 && t5.teamLogo)) });
var get = (sess, path2, fetchImpl) => callGet(sess, path2, { fetchImpl }).then((r) => r && r.data || {});
function parseMatch(list, channelCode) {
  const g = arr(list).find((x2) => x2 && arr(x2.channelInfoList).some((c) => c && c.channelCode === channelCode));
  if (!g) return null;
  return {
    gameId: str3(g.gameId),
    teamA: team(g.team_a),
    teamB: team(g.team_b),
    league: str3(g.matchName),
    score: str3(g.score),
    state: str3(g.gameState),
    logo: https(str3(g.matchLogo))
  };
}
function matchByChannelCode(channelCode, { fetchImpl } = {}) {
  return withAuth(async (sess) => {
    const d = await get(sess, "epg/v4/getNearestMatch?appId=" + needConsts().apk + "&pageSize=30&appLanguage=en", fetchImpl);
    return parseMatch(d.teamList, channelCode);
  }, { fetchImpl });
}
var KINDS = { 1: "goal", 2: "yellow", 3: "red", 4: "sub" };
var minOf = (t5) => {
  const m = /(\d+)(?:\s*\+\s*(\d+))?/.exec(str3(t5));
  return m ? Number(m[1]) + (m[2] ? Number(m[2]) / 100 : 0) : 0;
};
function parseTimeline(data) {
  const out = [];
  for (const side2 of ["a", "b"]) {
    for (const e of arr(data && data["team_" + side2] && data["team_" + side2].teamEvent)) {
      const name = str3(e && e.eventName).trim();
      if (!name) continue;
      const n = name.toLowerCase();
      const kind = KINDS[str3(e.eventType)] || (/yellow/.test(n) ? "yellow" : /red card/.test(n) ? "red" : /substitution/.test(n) ? "sub" : /goal/.test(n) ? "goal" : "other");
      const text3 = name.replace(/\s+(Goal|Yellow Card|Red Card|Substitution)$/i, "");
      out.push({ min: minOf(e.eventTime), time: str3(e.eventTime), team: side2, kind, text: text3 });
    }
  }
  return out.sort((x2, y) => x2.min - y.min);
}
var player = (p) => ({ name: str3(p && p.name), number: str3(p && p.number) });
var side = (t5) => ({
  squad: str3(t5 && t5.squad),
  goalkeeper: t5 && t5.goalkeeper && t5.goalkeeper.name ? player(t5.goalkeeper) : null,
  players: arr(t5 && t5.playerList).flatMap((row2) => arr(row2)).filter((p) => p && p.name).map(player)
});
var parseLineUps = (data) => ({ a: side(data && data.team_a), b: side(data && data.team_b) });
var timeline = (gameId, { fetchImpl } = {}) => withAuth(async (sess) => parseTimeline(await get(sess, "epg/v2/getTeamEvent?gameId=" + encodeURIComponent(gameId), fetchImpl)), { fetchImpl });
var lineUps = (gameId, { fetchImpl } = {}) => withAuth(async (sess) => parseLineUps(await get(sess, "epg/v2/getLineUps?gameId=" + encodeURIComponent(gameId), fetchImpl)), { fetchImpl });

// src/panel.js
var keyOf = (i2) => `t-${i2.id}-${i2.kind === "series" ? 0 : 1}`;
var KEY_RE = /^t-([A-Za-z0-9._~]+)-([01])$/;
async function panel(context = {}) {
  const d = decodeRef(context.ref);
  const title = context.title || "Oleada TV";
  if (context.kind === "live") return livePanel(d.channelCode, title, context.tab, context.features);
  if (d.kind === "episode" && d.seriesContentId) {
    return { title, titleEn: title, elements: [{ type: "episodes", ref: itemRef(d.seriesContentId, "0") }] };
  }
  if (d.kind === "item" && d.contentId && (d.type === "1" || context.kind === "movie")) {
    const items = (await related(d.contentId, "1")).filter((i2) => KEY_RE.test(keyOf(i2)));
    const head = { type: "section", title: "Tambi\xE9n te puede gustar", titleEn: "You might also like" };
    if (!items.length) {
      return { title, titleEn: title, elements: [head, { type: "status", text: "No hay relacionados", textEn: "Nothing related" }] };
    }
    const cards2 = items.map((i2) => ({
      type: "card",
      children: [
        ...String(i2.poster).startsWith("https://") ? [{ type: "image", url: i2.poster, aspect: "2:3", alt: i2.title }] : [],
        { type: "button", key: keyOf(i2), label: String(i2.title).slice(0, 60) }
      ]
    }));
    return { title, titleEn: title, elements: [head, ...cards2] };
  }
  return { title, titleEn: title, elements: [] };
}
async function panelAction(event) {
  const m = KEY_RE.exec(String(event && event.key || ""));
  if (!m) return null;
  const [, contentId, type] = m;
  try {
    const info = await itemInfo(contentId, type);
    if (info.ids?.imdb) {
      return { go: { titleByIds: { kind: type === "0" ? "series" : "movie", imdb: info.ids.imdb, ...info.title ? { title: info.title } : {} } } };
    }
  } catch (_) {
  }
  return { message: "No se pudo abrir este t\xEDtulo" };
}
var TABS = [
  { id: "crono", label: "Cronolog\xEDa", labelEn: "Timeline" },
  { id: "form", label: "Alineaciones", labelEn: "Line-ups" }
];
var ICON = { goal: "\u26BD", yellow: "\u{1F7E8}", red: "\u{1F7E5}", sub: "\u{1F501}", other: "\u2022" };
var STATE = { in: ["EN VIVO", "LIVE", "error"], pre: ["POR COMENZAR", "UPCOMING", "muted"], post: ["FINALIZADO", "FULL TIME", "muted"] };
var tname = (t5) => t5.name || t5.alias || "?";
var T2 = (text3, textEn, extra) => ({ type: "Text", text: text3, ...textEn != null ? { textEn } : {}, ...extra });
var logoNode = (u, alt) => String(u).startsWith("https://") ? { type: "Image", url: u, aspect: "1:1", fit: "contain", h: 48, alt, altEn: alt } : { type: "Column", w: 48, h: 48, children: [] };
function headerNode(m, bg = {}) {
  const [es, en, col] = STATE[m.state] || ["", "", "muted"];
  const score = (m.score || "vs").replace(/\s*-\s*/, "  -  ");
  const teamCol = (team2) => ({ type: "Column", weight: 5, align: "center", gap: 6, children: [
    logoNode(bg[team2.name] || team2.logo, team2.name),
    T2(tname(team2), null, { bold: true, maxLines: 2, textAlign: "center" })
  ] });
  return { type: "Column", background: "surfaceVariant", radius: "large", padding: 16, gap: 12, children: [
    { type: "Row", justify: "spaceBetween", align: "center", gap: 8, children: [
      T2(m.league || "F\xFAtbol", m.league || "Football", { style: "h4", bold: true, maxLines: 1, weight: 1 }),
      ...es ? [{ type: "Badge", text: es, textEn: en, color: col }] : []
    ] },
    { type: "Row", align: "center", children: [
      teamCol(m.teamA),
      { type: "Column", weight: 4, align: "center", children: [T2(score, null, { style: "h4", bold: true, color: "primary" })] },
      teamCol(m.teamB)
    ] }
  ] };
}
function timelineNodes(m, tl) {
  const sideName = (e) => e.team === "a" ? m.teamA.alias || m.teamA.name : m.teamB.alias || m.teamB.name;
  return tl.map((e) => ({ type: "Row", gap: 8, align: "center", children: [
    T2(ICON[e.kind] || "\u2022", null, {}),
    T2(e.time, null, { bold: true, color: "muted", width: 48 }),
    T2(e.text, null, { weight: 1, maxLines: 2 }),
    T2(sideName(e), null, { color: "muted", maxLines: 1 })
  ] }));
}
function lineupNodes(m, lu) {
  const teamCol = (k) => {
    const team2 = lu[k], info = k === "a" ? m.teamA : m.teamB;
    const list = [...team2.goalkeeper ? [team2.goalkeeper] : [], ...team2.players.filter((p) => !(team2.goalkeeper && p.name === team2.goalkeeper.name))];
    if (!list.length) return null;
    return { type: "Column", weight: 1, gap: 6, align: "start", children: [
      T2(tname(info) + (team2.squad ? "  " + team2.squad : ""), null, { style: "h4", bold: true, maxLines: 1 }),
      ...list.map((p) => ({ type: "Row", gap: 8, children: [
        T2((p.number || "").padStart(2), null, { color: "primary", bold: true, width: 32 }),
        T2(p.name, null, { weight: 1, maxLines: 1 })
      ] }))
    ] };
  };
  const cols = ["a", "b"].map(teamCol).filter(Boolean);
  return cols.length ? [{ type: "Row", gap: 16, align: "start", children: cols }] : [];
}
async function livePanel(channelCode, title, tabWanted, features) {
  const base = { title, titleEn: title };
  let m = null;
  try {
    m = channelCode ? await matchByChannelCode(channelCode) : null;
  } catch (_) {
  }
  if (!m) return { ...base, elements: [] };
  if (!(features || []).includes("screen")) {
    return { ...base, elements: [{ type: "status", text: `${tname(m.teamA)}  ${m.score || "vs"}  ${tname(m.teamB)}` }] };
  }
  let bg = {};
  try {
    bg = badgesFor([m.teamA.name, m.teamB.name]);
  } catch (_) {
  }
  const tab = TABS.some((t5) => t5.id === tabWanted) ? tabWanted : "crono";
  let body = [];
  try {
    if (tab === "form") body = lineupNodes(m, await lineUps(m.gameId));
    else body = timelineNodes(m, await timeline(m.gameId));
  } catch (_) {
  }
  if (!body.length) body = [T2("Sin datos por ahora", "No data yet", { color: "muted" })];
  return {
    ...base,
    format: "screen",
    accent: "#38BDF8",
    tabs: TABS,
    tab,
    ...m.state === "in" ? { refreshMs: 15e3 } : {},
    root: { type: "Column", gap: 16, align: "stretch", children: [headerNode(m, bg), ...body] }
  };
}

// src/plugin.js
var KINO_CODES = /* @__PURE__ */ new Set(["auth_required", "not_found", "geo_blocked", "rate_limited", "unavailable"]);
function toKinoError(e) {
  const k = globalThis.kino;
  const mk = k && typeof k.error === "function" ? k.error : (c, d) => new Error(c + ": " + d);
  if (e && typeof e.code === "string" && KINO_CODES.has(e.code)) return e;
  if (e instanceof PortalError) {
    const code = String(e.returnCode || "");
    if (code.startsWith("aaa") || String(e.message || "").includes("\u767B\u5F55")) {
      return mk("auth_required", "sesi\xF3n Oleada TV");
    }
    return mk("unavailable", "portal " + code);
  }
  return mk("unavailable", String(e && e.message || e));
}
async function guard(fn) {
  try {
    return await fn();
  } catch (e) {
    throw toKinoError(e);
  }
}
async function home2() {
  beginCall();
  await prefetchHomeSnap();
  const startedAt2 = Date.now();
  const rows = await guard(() => home({ enrich: true }));
  try {
    Promise.resolve(afterHome(startedAt2)).catch(() => {
    });
  } catch (_) {
  }
  return rows;
}
async function withTmdb(items, deadline) {
  if (Array.isArray(items) && items.length) await enrichArt([{ items }], [], void 0, deadline, 8).catch(() => {
  });
}
async function search2(query) {
  beginCall();
  const deadline = Date.now() + 13e3;
  const items = await guard(() => search(query && typeof query === "object" && query.q != null ? query.q : query));
  await withTmdb(items, deadline);
  return items;
}
async function browse2(ref, cursor) {
  beginCall();
  const deadline = Date.now() + 18e3;
  const page2 = await guard(() => browse(ref, cursor));
  await withTmdb(page2 && page2.items, deadline);
  return page2;
}
async function details2(ref) {
  beginCall();
  return details(ref);
}
async function episodes2(ref) {
  beginCall();
  return guard(() => episodes(ref));
}
async function resolve3(ref) {
  beginCall();
  return guard(() => decodeRef(ref).kind === "live" ? resolve2(ref) : resolve(ref));
}
async function liveCategories2() {
  beginCall();
  return guard(() => liveCategories());
}
async function liveChannels2(query) {
  beginCall();
  return guard(() => liveChannels(query || {}));
}
async function liveSearch2(query) {
  beginCall();
  return guard(() => liveSearch(query || {}));
}
async function prepare(ref) {
  beginCall();
  return inRelay() ? relayPrepare(ref) : null;
}
async function trailer2(ref) {
  beginCall();
  return trailer(ref);
}
async function screen2(arg) {
  beginCall();
  return screen(arg);
}
async function screenEvent2(ev) {
  beginCall();
  return screenEvent(ev);
}
async function panel2(ctx) {
  beginCall();
  return panel(ctx);
}
async function panelAction2(ev) {
  beginCall();
  return panelAction(ev);
}
export {
  browse2 as browse,
  details2 as details,
  episodes2 as episodes,
  home2 as home,
  liveCategories2 as liveCategories,
  liveChannels2 as liveChannels,
  liveSearch2 as liveSearch,
  panel2 as panel,
  panelAction2 as panelAction,
  prepare,
  resolve3 as resolve,
  screen2 as screen,
  screenEvent2 as screenEvent,
  search2 as search,
  sign,
  trailer2 as trailer
};
/*! Bundled license information:

@noble/curves/utils.js:
@noble/curves/abstract/modular.js:
@noble/curves/abstract/curve.js:
@noble/curves/abstract/edwards.js:
@noble/curves/abstract/montgomery.js:
@noble/curves/ed25519.js:
  (*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@noble/ciphers/utils.js:
  (*! noble-ciphers - MIT License (c) 2023 Paul Miller (paulmillr.com) *)
*/
