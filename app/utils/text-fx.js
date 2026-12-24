// utils/text-fx.js
// Efek teks ala Canva (Lepas, Bersinar, Echo, Kerangka, Latar belakang, Splice, Berongga, Neon, Glitch) + bentuk lengkung.
// Semua murni CSS (text-shadow / text-stroke / background) supaya ringan & tampil sama di editor, preview, dan undangan tamu.
// Properti yang disimpan di elemen (semua opsional): fx, fxI, fxOff, fxDir, fxBlur, fxTh, fxR, fxSp, fxCol, curve.

export const FX_KEYS = [
  "fx",
  "fxI",
  "fxOff",
  "fxDir",
  "fxBlur",
  "fxTh",
  "fxR",
  "fxSp",
  "fxCol",
  "curve",
];

export const FX_PARAMS = {
  i: { f: "fxI", label: "Intensitas", min: 0, max: 100, def: 50 },
  off: { f: "fxOff", label: "Jarak", min: 0, max: 100, def: 50 },
  dir: { f: "fxDir", label: "Arah", min: -180, max: 180, def: 45, unit: "°" },
  blur: { f: "fxBlur", label: "Blur", min: 0, max: 100, def: 50 },
  th: { f: "fxTh", label: "Ketebalan", min: 0, max: 100, def: 50 },
  r: { f: "fxR", label: "Kebulatan", min: 0, max: 100, def: 50 },
  sp: { f: "fxSp", label: "Sebaran", min: 0, max: 100, def: 50 },
};

// col: warna bawaan efek (null = tidak ada pilihan warna; "text" = ikut warna teks)
export const FX_LIST = [
  { key: "lift", label: "Lepas", params: ["i"], col: null },
  {
    key: "shadow",
    label: "Bersinar",
    params: ["off", "dir", "blur"],
    col: "#00000080",
    def: { fxOff: 40, fxDir: 60, fxBlur: 45 },
  },
  {
    key: "echo",
    label: "Echo",
    params: ["off", "dir"],
    col: "text",
    def: { fxOff: 45, fxDir: 45 },
  },
  {
    key: "outline",
    label: "Kerangka",
    params: ["th"],
    col: "#000000",
    def: { fxTh: 35 },
  },
  {
    key: "bg",
    label: "Latar belakang",
    params: ["sp", "r"],
    col: "#ffffff",
    def: { fxSp: 45, fxR: 40 },
  },
  {
    key: "splice",
    label: "Splice",
    params: ["th", "off", "dir"],
    col: "#c4b5fd",
    def: { fxTh: 30, fxOff: 50, fxDir: 45 },
  },
  {
    key: "hollow",
    label: "Berongga",
    params: ["th"],
    col: null,
    def: { fxTh: 30 },
  },
  {
    key: "neon",
    label: "Neon",
    params: ["i"],
    col: "#ff3dac",
    def: { fxI: 60 },
  },
  {
    key: "glitch",
    label: "Glitch",
    params: ["off", "dir"],
    col: null,
    def: { fxOff: 35, fxDir: 0 },
  },
];
export const fxMeta = (key) => FX_LIST.find((f) => f.key === key) || null;
export const fxLabel = (el) => fxMeta(el?.fx)?.label || "Tidak ada";

/** Nilai awal parameter saat sebuah efek dipilih. */
export function fxDefaults(key) {
  const m = fxMeta(key);
  const out = {};
  Object.values(FX_PARAMS).forEach((p) => {
    out[p.f] = p.def;
  });
  Object.assign(out, m?.def || {});
  out.fxCol = m && m.col && m.col !== "text" ? m.col : "";
  return out;
}

const val = (el, k) => {
  const p = FX_PARAMS[k];
  const v = el?.[p.f];
  const m = fxMeta(el?.fx);
  return Number.isFinite(Number(v)) && v !== "" && v != null
    ? Number(v)
    : (m?.def?.[p.f] ?? p.def);
};

// ── warna ──
function parse(hex) {
  let t = String(hex || "")
    .trim()
    .replace(/^#/, "");
  if (/^[0-9a-f]{3,4}$/i.test(t))
    t = t
      .split("")
      .map((c) => c + c)
      .join("");
  if (!/^([0-9a-f]{6}|[0-9a-f]{8})$/i.test(t))
    return { r: 0, g: 0, b: 0, a: 1 };
  return {
    r: parseInt(t.slice(0, 2), 16),
    g: parseInt(t.slice(2, 4), 16),
    b: parseInt(t.slice(4, 6), 16),
    a: t.length === 8 ? parseInt(t.slice(6, 8), 16) / 255 : 1,
  };
}
export function rgba(hex, mul = 1) {
  const c = parse(hex);
  return `rgba(${c.r},${c.g},${c.b},${+(c.a * mul).toFixed(3)})`;
}
const fxColor = (el) => {
  const m = fxMeta(el.fx);
  if (el.fxCol) return el.fxCol;
  if (m?.col === "text") return el.color || "#000000";
  return m?.col || "#000000";
};

const em = (n) => `${+n.toFixed(3)}em`;
const rad = (d) => (d * Math.PI) / 180;
const vec = (el, maxEm) => {
  // arah + jarak → [dx, dy] dalam em (0° = kanan, 90° = bawah)
  const d = rad(val(el, "dir")),
    o = (val(el, "off") / 100) * maxEm;
  return [Math.cos(d) * o, Math.sin(d) * o];
};

/** Gaya CSS efek untuk elemen teks biasa (HTML). Gabungkan ke style elemen: { ...fxStyle(el) }. */
export function fxStyle(el) {
  const k = el?.fx;
  if (!k || !fxMeta(k)) return {};
  const base = el.color || "#000000";
  const col = fxColor(el);
  switch (k) {
    case "lift": {
      const i = val(el, "i") / 100;
      return {
        textShadow: `0 ${em(0.02 + i * 0.1)} ${em(0.06 + i * 0.22)} rgba(0,0,0,${+(0.12 + i * 0.4).toFixed(3)})`,
      };
    }
    case "shadow": {
      const [dx, dy] = vec(el, 0.22);
      return {
        textShadow: `${em(dx)} ${em(dy)} ${em((val(el, "blur") / 100) * 0.3)} ${rgba(col)}`,
      };
    }
    case "echo": {
      const [dx, dy] = vec(el, 0.18);
      return {
        textShadow: `${em(dx)} ${em(dy)} 0 ${rgba(col, 0.5)}, ${em(dx * 2)} ${em(dy * 2)} 0 ${rgba(col, 0.25)}`,
      };
    }
    case "outline": {
      const r = 0.01 + (val(el, "th") / 100) * 0.07;
      const pts = [];
      for (let a = 0; a < 360; a += 22.5)
        pts.push(
          `${em(Math.cos(rad(a)) * r)} ${em(Math.sin(rad(a)) * r)} 0 ${rgba(col)}`,
        );
      return { textShadow: pts.join(", ") };
    }
    case "hollow":
      return {
        color: "transparent",
        WebkitTextStrokeWidth: `max(1px, ${em(0.012 + (val(el, "th") / 100) * 0.05)})`,
        WebkitTextStrokeColor: base,
      };
    case "splice": {
      const [dx, dy] = vec(el, 0.14);
      return {
        color: "transparent",
        WebkitTextStrokeWidth: `max(1px, ${em(0.012 + (val(el, "th") / 100) * 0.04)})`,
        WebkitTextStrokeColor: base,
        textShadow: `${em(dx)} ${em(dy)} 0 ${rgba(col)}`,
      };
    }
    case "bg": {
      const sp = val(el, "sp") / 100,
        r = val(el, "r");
      const al =
        el.align === "right"
          ? { marginLeft: "auto" }
          : el.align === "left"
            ? {}
            : { marginLeft: "auto", marginRight: "auto" };
      return {
        background: rgba(col),
        padding: `${em(0.1 + sp * 0.3)} ${em(0.3 + sp * 0.5)}`,
        borderRadius: r >= 100 ? "999px" : em((r / 100) * 0.7),
        width: "fit-content",
        maxWidth: "100%",
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
        ...al,
      };
    }
    case "neon": {
      const i = val(el, "i") / 100,
        g = 0.12 + i * 0.5;
      return {
        color: `color-mix(in srgb, ${base} 22%, #ffffff)`,
        textShadow: [
          `0 0 ${em(g * 0.08)} #fff`,
          `0 0 ${em(g * 0.2)} ${rgba(col)}`,
          `0 0 ${em(g * 0.45)} ${rgba(col)}`,
          `0 0 ${em(g * 0.9)} ${rgba(col)}`,
          `0 0 ${em(g * 1.6)} ${rgba(col, 0.8)}`,
        ].join(", "),
      };
    }
    case "glitch": {
      const [dx, dy] = vec(el, 0.1);
      return {
        textShadow: `${em(-dx)} ${em(-dy)} 0 #00f0ff, ${em(dx)} ${em(dy)} 0 #ff0080`,
      };
    }
  }
  return {};
}

/** Padanan untuk teks SVG (dipakai CurvedText): { fill, stroke, strokeWidth, paintOrder, filter } */
export function fxSvg(el) {
  const k = el?.fx;
  const base = el?.color || "#000000";
  const out = { fill: base };
  if (!k || !fxMeta(k)) return out;
  const col = fxColor(el);
  const ds = (dx, dy, b, c) => `drop-shadow(${em(dx)} ${em(dy)} ${em(b)} ${c})`;
  switch (k) {
    case "lift": {
      const i = val(el, "i") / 100;
      out.filter = ds(
        0,
        0.02 + i * 0.1,
        0.03 + i * 0.11,
        `rgba(0,0,0,${+(0.15 + i * 0.4).toFixed(3)})`,
      );
      break;
    }
    case "shadow": {
      const [dx, dy] = vec(el, 0.22);
      out.filter = ds(dx, dy, (val(el, "blur") / 100) * 0.15, rgba(col));
      break;
    }
    case "echo": {
      const [dx, dy] = vec(el, 0.18);
      out.filter = `${ds(dx, dy, 0, rgba(col, 0.5))} ${ds(dx, dy, 0, rgba(col, 0.3))}`;
      break;
    }
    case "outline":
      Object.assign(out, {
        stroke: col,
        strokeWidth: em((0.01 + (val(el, "th") / 100) * 0.07) * 2),
        paintOrder: "stroke",
        strokeLinejoin: "round",
      });
      break;
    case "hollow":
      Object.assign(out, {
        fill: "none",
        stroke: base,
        strokeWidth: `max(1px, ${em(0.012 + (val(el, "th") / 100) * 0.05)})`,
      });
      break;
    case "splice": {
      const [dx, dy] = vec(el, 0.14);
      Object.assign(out, {
        fill: "none",
        stroke: base,
        strokeWidth: `max(1px, ${em(0.012 + (val(el, "th") / 100) * 0.04)})`,
        filter: ds(dx, dy, 0, rgba(col)),
      });
      break;
    }
    case "neon": {
      const g = 0.12 + (val(el, "i") / 100) * 0.5;
      out.fill = `color-mix(in srgb, ${base} 22%, #ffffff)`;
      out.filter = `${ds(0, 0, g * 0.2, rgba(col))} ${ds(0, 0, g * 0.5, rgba(col))} ${ds(0, 0, g, rgba(col))}`;
      break;
    }
    case "glitch": {
      const [dx, dy] = vec(el, 0.1);
      out.filter = `${ds(-dx, -dy, 0, "#00f0ff")} ${ds(dx, dy, 0, "#ff0080")}`;
      break;
    }
  }
  return out;
}

export const isCurved = (el) => Math.abs(Number(el?.curve) || 0) >= 2;

/**
 * Ubah warna CSS apa pun (rgb, hsl, oklch, color-mix, color(srgb …)) jadi #rrggbb / #rrggbbaa.
 * getComputedStyle() di browser modern sering mengembalikan oklch()/color(), bukan rgb(). Urutan: parse langsung →
 * probe elemen dengan color-mix(in srgb) (hasilnya selalu color(srgb …)) → canvas (cadangan terakhir).
 */
const h2 = (n) =>
  Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, "0");
function parseRgbLike(str) {
  let m = str.match(
    /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i,
  );
  let r,
    g,
    b,
    al = 1;
  if (m) {
    [r, g, b] = [m[1], m[2], m[3]].map(Number);
    if (m[4] !== undefined)
      al = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  } else {
    m = str.match(
      /^color\(\s*(?:srgb|display-p3)\s+([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+%?)(?:\s*\/\s*([\d.]+%?))?\s*\)$/i,
    );
    if (!m) return null;
    const ch = (v) =>
      (v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v)) * 255;
    [r, g, b] = [ch(m[1]), ch(m[2]), ch(m[3])];
    if (m[4] !== undefined)
      al = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  }
  if (![r, g, b, al].every(Number.isFinite)) return null;
  return { r, g, b, a: al };
}
let _cv = null,
  _probe = null;
export function cssColorToHex(c, fallback = "#000000") {
  if (typeof document === "undefined") return fallback;
  const str = String(c || "").trim();
  if (!str) return fallback;
  if (/^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(str)) return str.toLowerCase();
  const done = (v) =>
    v.a <= 0.004
      ? fallback
      : `#${h2(v.r)}${h2(v.g)}${h2(v.b)}${v.a < 0.995 ? h2(v.a * 255) : ""}`;
  let v = parseRgbLike(str);
  if (v) return done(v);
  try {
    // probe: biarkan browser menormalkan ke sRGB
    if (!_probe) {
      _probe = document.createElement("span");
      _probe.style.cssText =
        "position:fixed;left:-9999px;top:-9999px;visibility:hidden;pointer-events:none";
      document.body.appendChild(_probe);
    }
    _probe.style.color = "";
    _probe.style.color = `color-mix(in srgb, ${str} 100%, transparent 0%)`;
    if (_probe.style.color) {
      v = parseRgbLike(getComputedStyle(_probe).color);
      if (v) return done(v);
    }
  } catch {
    /* lanjut ke canvas */
  }
  try {
    if (!_cv) {
      _cv = document.createElement("canvas");
      _cv.width = _cv.height = 1;
    }
    const ctx = _cv.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#010203";
    ctx.fillStyle = str;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return done({ r, g, b, a: a / 255 });
  } catch {
    return fallback;
  }
}

/** Warna teks yang BENAR-BENAR terlihat di elemen: ambil dari node teks pertama (bisa di dalam <span>), hormati -webkit-text-fill-color. */
export function textColorOf(dom, fallback = "#000000") {
  if (typeof document === "undefined" || !dom) return fallback;
  let target = dom;
  try {
    const w = document.createTreeWalker(dom, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.nodeValue && n.nodeValue.trim()
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT,
    });
    const t = w.nextNode();
    if (t?.parentElement) target = t.parentElement;
  } catch {
    /* pakai dom */
  }
  const cs = getComputedStyle(target);
  const fill = cssColorToHex(cs.webkitTextFillColor, "");
  return fill || cssColorToHex(cs.color, fallback);
}

/** fxStyle(el) dalam bentuk { "text-shadow": "…", "-webkit-text-stroke-width": "…" } — siap untuk el.style.setProperty. */
export function fxCssProps(el) {
  const out = {};
  Object.entries(fxStyle(el)).forEach(([k, v]) => {
    out[k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())] = String(v);
  });
  return out;
}
