// utils/page-source.js
// Editor HTML admin: ubah halaman (elemen + latar + panel) jadi HTML yang bisa diedit, dan sebaliknya.
// Hasil edit TIDAK disimpan sebagai HTML mentah. Setiap tag dipetakan balik ke elemen aslinya (lewat data-id),
// jadi halaman tetap normal: elemen tetap bisa diklik/diedit di editor, tampil sama di preview & tamu,
// dan tersimpan lewat jalur yang sama dengan edit biasa (store.sectionContents.pages → autosave Supabase).
// Semua nilai divalidasi (warna, font, ukuran, URL) sebelum masuk ke data → aman, tidak ada HTML mentah yang dirender.
import {
  PAGE_FONTS, IMAGE_SHAPES, GALLERY_FRAMES, BTN_ACTIONS, ANIM_NAME, CUSTOM_LOOPS, safeUrl,
  newTextElement, newImageElement, newButtonElement, newLayerElement
} from "~/utils/page-defaults";

const EDITABLE = new Set(["text", "image", "button", "layer"]);
const SHAPES = IMAGE_SHAPES.map((s) => s.value);
const ACTIONS = BTN_ACTIONS.map((a) => a.value);
const ALIGNS = ["left", "center", "right", "justify"];
const numOrEmpty = (v) => (v === undefined || v === null ? "" : num(v));

const escText = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const px = (v) => (/^-?\d*\.?\d+(px)?$/i.test(String(v ?? "").trim()) ? parseFloat(v) : NaN);

function parseStyle(s) {
  const m = {};
  String(s || "").split(";").forEach((d) => {
    const i = d.indexOf(":");
    if (i < 1) return;
    const k = d.slice(0, i).trim().toLowerCase();
    if (k) m[k] = d.slice(i + 1).trim();
  });
  return m;
}

function toHex(v) {
  const s = String(v ?? "").trim();
  let m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) return "#" + [...m[1]].map((c) => c + c).join("").toLowerCase();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
  m = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(s);
  if (m) return "#" + [1, 2, 3].map((i) => Math.min(255, +m[i]).toString(16).padStart(2, "0")).join("");
  return null;
}

const famName = (v) => String(v ?? "").split(",")[0].replace(/["']/g, "").trim().toLowerCase();
const fontFrom = (v) => PAGE_FONTS.find((f) => famName(f.value) === famName(v))?.value || null;

// teks elemen: <br> jadi baris baru; satu baris kosong di awal/akhir (akibat indentasi saat mengedit) dibuang
function textOf(el) {
  let t = "";
  const walk = (n) => n.childNodes.forEach((c) => {
    if (c.nodeType === 3) t += c.nodeValue;
    else if (c.nodeName === "BR") t += "\n";
    else walk(c);
  });
  walk(el);
  return t.replace(/^[ \t]*\n/, "").replace(/\n[ \t]*$/, "");
}

// ───────────────────────── elemen → HTML ─────────────────────────
export function pageToHtml(page) {
  const bg = page?.bg || {};
  const panel = page?.panel || {};
  const name = String(page?.name || "").replace(/-{2,}/g, "-").replace(/[<>]/g, "");
  const L = [];
  L.push(`<!-- Halaman "${name}". Ubah lalu klik Simpan.`);
  L.push(`     Jangan ubah/hapus data-id. Tambah elemen baru dengan <p> (teks), <img> (foto), <img data-type="layer"> (dekorasi), atau <button> (tombol).`);
  L.push(`     Ganti foto/dekorasi lewat atribut src (link https://... atau /path). Foto dengan data-bind terisi mengambil gambar dari data undangan:`);
  L.push(`     kosongkan data-bind kalau mau memakai src. Form RSVP diatur dari editor biasa. -->`);
  L.push(`<section`);
  L.push(`  data-bg-color="${escAttr(bg.color || "")}"`);
  L.push(`  data-bg-image="${escAttr(bg.image || "")}"`);
  L.push(`  data-panel="${panel.shape === "arch" ? "arch" : "none"}"`);
  L.push(`  data-panel-form="${["capsule", "gate", "rounded", "square", "angled"].includes(panel.form) ? panel.form : panel.square ? "rounded" : "capsule"}"`);
  L.push(`  data-panel-color="${escAttr(panel.color || "#ffffff")}"`);
  L.push(`  data-panel-alpha="${num(panel.alpha ?? 1, 1)}"`);
  L.push(`  data-panel-border="${escAttr(panel.border || "")}"`);
  L.push(`  data-panel-border-w="${num(panel.borderW ?? 2, 2)}">`);

  let prevType = "";
  (page?.elements || []).forEach((el) => {
    const id = escAttr(el.id);
    const common = `data-anim="${escAttr(el.anim || "")}" data-delay="${num(el.delay)}" data-dur="${numOrEmpty(el.dur)}"`;
    L.push("");
    if (el.type === "layer" && prevType !== "layer") L.push(`  <!-- Dekorasi (paling belakang): ganti gambar lewat src; posisi dalam % dari halaman -->`);
    prevType = el.type;
    if (el.type === "layer") {
      L.push(`  <img data-id="${id}" data-type="layer" data-h="${escAttr(el.h || "left")}" data-v="${escAttr(el.v || "top")}"`);
      L.push(`     data-x="${num(el.x)}" data-y="${num(el.y)}" data-w="${num(el.w, 50)}" data-rot="${num(el.rot)}" data-flip="${el.flip ? "true" : "false"}"`);
      L.push(`     ${common} data-loop="${escAttr(el.loop || "")}" data-loop-dur="${numOrEmpty(el.loopDur)}"`);
      L.push(`     src="${escAttr(el.src || "")}">`);
    } else if (el.type === "text") {
      const st = [
        `margin-top:${num(el.mt)}px`, `font-family:${el.font || PAGE_FONTS[3].value}`, `font-size:${num(el.size, 16)}px`,
        `color:${el.color || "#000000"}`, `font-weight:${el.bold ? 700 : 400}`, `font-style:${el.italic ? "italic" : "normal"}`,
        `text-align:${el.align || "center"}`
      ].join("; ");
      L.push(`  <p data-id="${id}" ${common}`);
      L.push(`     style="${escAttr(st)}">${escText(el.text)}</p>`);
    } else if (el.type === "image") {
      const st = `margin-top:${num(el.mt)}px; width:${num(el.w, 190)}px; height:${num(el.h, 250)}px`;
      L.push(`  <img data-id="${id}" ${common}`);
      L.push(`     data-shape="${escAttr(el.shape || "oval")}" data-frame="${escAttr(el.frame || "none")}" data-frame-url="${escAttr(el.frameUrl || "")}" data-look="${escAttr(el.look || "")}"`);
      L.push(`     data-bind="${escAttr(el.bind || "")}" src="${escAttr(el.src || "")}"`);
      L.push(`     style="${escAttr(st)}">`);
    } else if (el.type === "button") {
      const st = [
        `margin-top:${num(el.mt)}px`, `font-family:${el.font || PAGE_FONTS[3].value}`, `font-size:${num(el.size, 14)}px`,
        `color:${el.color || "#ffffff"}`, `background:${el.bg || "#96483e"}`
      ].join("; ");
      L.push(`  <button data-id="${id}" ${common}`);
      L.push(`     data-action="${escAttr(el.action || "next")}" data-url="${escAttr(el.url || "")}" data-bind-url="${escAttr(el.bindUrl || "")}"`);
      L.push(`     style="${escAttr(st)}">${escText(el.label)}</button>`);
    } else {
      const label = el.type === "rsvp" ? "Form RSVP (atur dari editor biasa, jangan dihapus)" : `Elemen ${escText(el.type)} (jangan dihapus)`;
      L.push(`  <div data-id="${id}" data-type="${escAttr(el.type)}">${label}</div>`);
    }
  });
  L.push(`</section>`);
  return L.join("\n");
}

// ───────────────────────── HTML → elemen ─────────────────────────
// Mengembalikan { patch: { elements, bg, panel }, warnings: [] } atau { error } kalau HTML tidak bisa dipakai.
export function htmlToPage(code, page) {
  if (typeof DOMParser === "undefined") return { error: "Fitur ini hanya jalan di browser." };
  if (!String(code ?? "").trim()) return { error: "HTML kosong. Muat ulang untuk mengembalikan isi halaman." };

  const warnings = [];
  const warn = (m) => { if (!warnings.includes(m)) warnings.push(m); };
  const doc = new DOMParser().parseFromString(`<body>${code}</body>`, "text/html");
  const sec = doc.body.querySelector("section");
  const root = sec || doc.body;

  // kumpulkan tag elemen (satu tag = satu elemen halaman)
  const items = [];
  const collect = (node) => {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) { if (c.nodeValue.trim() && node === root) warn("Teks di luar tag <p> diabaikan."); return; }
      if (c.nodeType !== 1) return;
      const tag = c.tagName.toLowerCase();
      if (tag === "br") return;
      const leaf = c.hasAttribute("data-id") || ["img", "button", "p", "blockquote"].includes(tag) || /^h[1-6]$/.test(tag);
      if (leaf) items.push(c);
      else if (c.children.length) collect(c);
      else if (c.textContent.trim()) items.push(c);
    });
  };
  collect(root);

  const orig = page?.elements || [];
  const byId = new Map(orig.map((e) => [e.id, e]));
  const used = new Set();
  const out = [];
  let added = 0;

  items.forEach((el) => {
    const tag = el.tagName.toLowerCase();
    const id = el.getAttribute("data-id") || "";
    const dup = id && used.has(id);
    if (dup) warn(`data-id "${id}" muncul dua kali → yang kedua dibuat sebagai elemen baru.`);
    const base = id && !dup ? byId.get(id) : null;

    // elemen yang tidak bisa diedit lewat HTML (RSVP, dll) dipertahankan apa adanya (hanya urutannya yang bisa pindah)
    if (base && !EDITABLE.has(base.type)) { used.add(id); out.push(base); return; }
    const dtype = el.getAttribute("data-type");
    if (!base && dtype && !EDITABLE.has(dtype)) { warn(`Elemen "${dtype}" baru tidak bisa dibuat lewat HTML (diabaikan).`); return; }

    const type = base ? base.type : dtype === "layer" ? "layer" : tag === "img" ? "image" : tag === "button" ? "button" : "text";
    const next = base ? { ...base } : type === "layer" ? newLayerElement() : type === "image" ? newImageElement() : type === "button" ? newButtonElement() : newTextElement();
    if (base) used.add(id); else added += 1;
    const st = parseStyle(el.getAttribute("style"));

    // umum: jarak atas + animasi masuk
    if (st["margin-top"] !== undefined) { const v = px(st["margin-top"]); if (Number.isFinite(v)) next.mt = clamp(v, -200, 600); else warn("margin-top tidak valid (diabaikan)."); }
    if (el.hasAttribute("data-anim")) {
      const v = el.getAttribute("data-anim").trim();
      if (v === "" || ANIM_NAME.test(v)) next.anim = v; else warn(`data-anim "${v}" tidak valid (diabaikan).`);
    }
    if (el.hasAttribute("data-delay")) { const v = Number(el.getAttribute("data-delay")); if (Number.isFinite(v)) next.delay = clamp(v, 0, 30); else warn("data-delay harus angka (diabaikan)."); }

    if (el.hasAttribute("data-dur")) {
      const raw = el.getAttribute("data-dur").trim();
      if (raw !== "") { const v = Number(raw); if (Number.isFinite(v)) next.dur = clamp(v, 0, 30); else warn("data-dur harus angka (diabaikan)."); }
    }

    const setFont = () => {
      if (st["font-family"] === undefined) return;
      const f = fontFrom(st["font-family"]);
      if (f) next.font = f; else warn(`Font "${famName(st["font-family"])}" tidak tersedia. Pakai: ${PAGE_FONTS.map((x) => x.label).join(", ")}.`);
    };
    const setSize = () => {
      if (st["font-size"] === undefined) return;
      const v = px(st["font-size"]);
      if (Number.isFinite(v)) next.size = clamp(v, 8, 120); else warn("font-size tidak valid (diabaikan).");
    };
    const setColor = (key, prop, label) => {
      if (st[prop] === undefined) return;
      const c = toHex(st[prop]);
      if (c) next[key] = c; else warn(`Warna ${label} "${st[prop]}" tidak valid. Pakai format #rrggbb.`);
    };

    if (type === "text") {
      next.text = textOf(el).slice(0, 2000);
      setFont(); setSize(); setColor("color", "color", "teks");
      if (st["font-weight"] !== undefined) next.bold = /^(bold|bolder|[6-9]00)$/i.test(st["font-weight"]);
      if (st["font-style"] !== undefined) next.italic = /^(italic|oblique)$/i.test(st["font-style"]);
      if (st["text-align"] !== undefined) { const a = st["text-align"].toLowerCase(); if (ALIGNS.includes(a)) next.align = a; else warn("text-align harus left/center/right/justify."); }
    } else if (type === "layer") {
      const pick = (attr, list, key) => {
        if (!el.hasAttribute(attr)) return;
        const v = el.getAttribute(attr).trim();
        if (list.includes(v)) next[key] = v; else warn(`${attr} harus salah satu dari: ${list.join(", ")}.`);
      };
      pick("data-h", ["left", "center", "right"], "h");
      pick("data-v", ["top", "bottom"], "v");
      const numAttr = (attr, key, lo, hi) => {
        if (!el.hasAttribute(attr)) return;
        const raw = el.getAttribute(attr).trim();
        if (raw === "") return;
        const v = Number(raw);
        if (Number.isFinite(v)) next[key] = clamp(v, lo, hi); else warn(`${attr} harus angka (diabaikan).`);
      };
      numAttr("data-x", "x", -300, 300); numAttr("data-y", "y", -300, 300); numAttr("data-w", "w", 1, 300);
      numAttr("data-rot", "rot", -360, 360); numAttr("data-loop-dur", "loopDur", 0.1, 60);
      if (el.hasAttribute("data-flip")) next.flip = el.getAttribute("data-flip").trim() === "true";
      if (el.hasAttribute("data-loop")) {
        const v = el.getAttribute("data-loop").trim();
        if (v === "" || CUSTOM_LOOPS.includes(v) || ANIM_NAME.test(v)) next.loop = v; else warn(`data-loop "${v}" tidak valid (diabaikan).`);
      }
      if (el.hasAttribute("src")) { const v = el.getAttribute("src").trim(); if (!v) next.src = ""; else if (safeUrl(v)) next.src = safeUrl(v); else warn("src dekorasi harus http(s) atau path /... (diabaikan)."); }
    } else if (type === "image") {
      if (el.hasAttribute("data-shape")) { const s = el.getAttribute("data-shape").trim(); if (SHAPES.includes(s)) next.shape = s; else warn(`data-shape harus salah satu dari: ${SHAPES.join(", ")}.`); }
      if (st.width !== undefined) { const v = px(st.width); if (Number.isFinite(v)) next.w = clamp(v, 40, 360); else warn("width tidak valid (diabaikan)."); }
      if (st.height !== undefined) { const v = px(st.height); if (Number.isFinite(v)) next.h = clamp(v, 40, 800); else warn("height tidak valid (diabaikan)."); }
      if (el.hasAttribute("data-bind")) { const v = el.getAttribute("data-bind").trim(); if (/^\w{0,40}$/.test(v)) next.bind = v; else warn("data-bind hanya boleh huruf/angka/_ (diabaikan)."); }
      if (el.hasAttribute("data-frame")) { const v = el.getAttribute("data-frame").trim(); if (v === "ornate" || v === "none") next.frame = v; else warn('data-frame harus "ornate" atau "none".'); }
      if (el.hasAttribute("data-look")) { const v = el.getAttribute("data-look").trim(); if (v === "" || GALLERY_FRAMES.some((f) => f.value === v)) next.look = v; else warn(`data-look harus kosong atau salah satu dari: ${GALLERY_FRAMES.map((f) => f.value).join(", ")}.`); }
      if (el.hasAttribute("data-frame-url")) { const v = el.getAttribute("data-frame-url").trim(); if (!v) next.frameUrl = ""; else if (safeUrl(v)) next.frameUrl = safeUrl(v); else warn("data-frame-url harus http(s) atau path /... (diabaikan)."); }
      if (el.hasAttribute("src")) { const v = el.getAttribute("src").trim(); if (!v) next.src = ""; else if (safeUrl(v)) next.src = safeUrl(v); else warn("src foto harus http(s) atau path /... (diabaikan)."); }
      if (next.bind && next.src !== (base?.src || "")) warn(`Foto ini terikat ke data undangan (data-bind="${next.bind}"), jadi src belum dipakai. Kosongkan data-bind untuk memakai src.`);
    } else if (type === "button") {
      next.label = textOf(el).trim().slice(0, 80);
      setFont(); setSize(); setColor("color", "color", "teks tombol");
      const bgProp = st.background !== undefined ? "background" : "background-color";
      setColor("bg", bgProp, "latar tombol");
      if (el.hasAttribute("data-action")) { const v = el.getAttribute("data-action").trim(); if (ACTIONS.includes(v)) next.action = v; else warn(`data-action harus salah satu dari: ${ACTIONS.join(", ")}.`); }
      if (el.hasAttribute("data-url")) next.url = el.getAttribute("data-url").trim().slice(0, 500);
      if (el.hasAttribute("data-bind-url")) { const v = el.getAttribute("data-bind-url").trim(); if (/^\w{0,40}$/.test(v)) next.bindUrl = v; else warn("data-bind-url hanya boleh huruf/angka/_ (diabaikan)."); }
    }
    out.push(next);
  });

  // elemen terkunci yang terhapus dari HTML dikembalikan (RSVP tidak boleh hilang tanpa sengaja)
  orig.filter((e) => !EDITABLE.has(e.type) && !used.has(e.id)).forEach((e) => {
    warn(`Elemen ${e.type} tidak boleh dihapus lewat HTML (dikembalikan di akhir).`);
    out.push(e);
  });
  const removed = orig.filter((e) => EDITABLE.has(e.type) && !used.has(e.id)).length;
  if (removed) warn(`${removed} elemen dihapus.`);
  if (added) warn(`${added} elemen baru ditambahkan.`);

  if (!out.some((e) => e.type !== "layer")) return { error: "Tidak ada elemen di HTML. Tambahkan minimal satu <p>, <img>, atau <button>." };

  // latar & panel (atribut data-* pada <section>)
  const bg = {};
  const panel = {};
  if (sec) {
    const a = (k) => (sec.hasAttribute(k) ? sec.getAttribute(k).trim() : null);
    const bc = a("data-bg-color");
    if (bc !== null) { const c = toHex(bc); if (c) bg.color = c; else warn("data-bg-color tidak valid (diabaikan)."); }
    const bi = a("data-bg-image");
    if (bi !== null) { if (!bi) bg.image = ""; else if (safeUrl(bi)) bg.image = safeUrl(bi); else warn("data-bg-image harus http(s) atau path /... (diabaikan)."); }
    const ps = a("data-panel");
    if (ps !== null) { if (ps === "arch" || ps === "none") panel.shape = ps; else warn('data-panel harus "arch" atau "none".'); }
    const pf = a("data-panel-form");
    if (pf !== null) { if (["capsule", "gate", "rounded", "square", "angled"].includes(pf)) { panel.form = pf; panel.square = false; } else warn('data-panel-form harus "capsule", "gate", "rounded", "square" atau "angled" (diabaikan).'); }
    const pc = a("data-panel-color");
    if (pc !== null) { const c = toHex(pc); if (c) panel.color = c; else warn("data-panel-color tidak valid (diabaikan)."); }
    const pa = a("data-panel-alpha");
    if (pa !== null) { const v = Number(pa); if (Number.isFinite(v)) panel.alpha = clamp(v, 0, 1); else warn("data-panel-alpha harus angka 0–1 (diabaikan)."); }
    const pb = a("data-panel-border");
    if (pb !== null) { if (!pb) panel.border = ""; else { const c = toHex(pb); if (c) panel.border = c; else warn("data-panel-border tidak valid (diabaikan)."); } }
    const pw = a("data-panel-border-w");
    if (pw !== null) { const v = Number(pw); if (Number.isFinite(v)) panel.borderW = clamp(v, 0, 20); else warn("data-panel-border-w harus angka (diabaikan)."); }
  }

  return { patch: { elements: out, bg, panel }, warnings };
}
