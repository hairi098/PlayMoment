// utils/page-html.js
// HTML kustom per halaman (fitur admin, "Section Body").
// Disimpan di page.html. Saat ditampilkan (editor, preview, tamu) SELALU disaring dulu:
//  - tanpa <script>, <style>, <iframe>, <form>, dll.  - tanpa atribut on*  - tanpa javascript:
//  - hanya style inline yang aman  - nilai token {{...}} di-escape (nama tamu tidak bisa menyisipkan HTML)
// Penyaringan memakai DOMParser → hanya jalan di browser. Di server hasilnya "" (diisi setelah mount).
import { safeUrl, PAGE_FONTS } from "~/utils/page-defaults";

export const PAGE_HTML_MAX = 60000; // batas karakter per halaman

const TOKEN_RE = /\{\{\s*(\w+)\s*(?:\|([^}]*))?\}\}/g;

export function escapeHtml(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

// {{field}} / {{field|cadangan}} → nilai data (sudah di-escape). {{nama_tamu}} kosong → "Nama Tamu".
export function applyTokensHtml(html, vars = {}) {
  return String(html ?? "").replace(TOKEN_RE, (m, key, fallback) => {
    const v = vars?.[key];
    if (v !== undefined && v !== null && String(v).trim() !== "")
      return escapeHtml(v);
    if (fallback !== undefined) return escapeHtml(fallback);
    return key === "nama_tamu" ? "Nama Tamu" : "";
  });
}

const ALLOWED_TAGS = new Set([
  "div",
  "span",
  "p",
  "br",
  "hr",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "small",
  "sub",
  "sup",
  "blockquote",
  "pre",
  "code",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "button",
  "section",
  "article",
  "header",
  "footer",
  "figure",
  "figcaption",
  "table",
  "thead",
  "tbody",
  "tr",
  "td",
  "th",
  "mark",
]);
// dibuang BESERTA isinya
const DROP_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "frame",
  "frameset",
  "object",
  "embed",
  "applet",
  "link",
  "meta",
  "base",
  "form",
  "input",
  "textarea",
  "select",
  "option",
  "noscript",
  "template",
  "svg",
  "math",
  "title",
  "head",
  "audio",
  "video",
  "source",
  "canvas",
]);
const ALLOWED_ATTRS = new Set([
  "class",
  "style",
  "href",
  "src",
  "alt",
  "title",
  "width",
  "height",
  "target",
  "rel",
  "role",
  "loading",
  "data-action",
  "data-href",
  "colspan",
  "rowspan",
]);
const ACTIONS = new Set(["next", "link", "wa"]);

const isSafeHref = (v) =>
  /^(https?:\/\/|mailto:|tel:)/i.test(v) || /^\/(?!\/)[\w\-./%]*$/.test(v);
const isSafeSrc = (v) =>
  !!safeUrl(v) ||
  /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(v);

function cleanStyle(css) {
  return String(css || "")
    .split(";")
    .map((d) => d.trim())
    .filter((d) => {
      if (!d) return false;
      const low = d
        .toLowerCase()
        .replace(/\\[0-9a-f]{1,6}\s?/g, "")
        .replace(/\s+/g, "");
      if (
        /expression\(|javascript:|vbscript:|behavior:|-moz-binding|@import/.test(
          low,
        )
      )
        return false;
      const urls = d.match(/url\(([^)]*)\)/gi) || [];
      return urls.every((u) => {
        const inner = u
          .replace(/^url\(\s*/i, "")
          .replace(/\s*\)$/, "")
          .replace(/^["']|["']$/g, "");
        return isSafeSrc(inner);
      });
    })
    .join("; ");
}

function walk(node) {
  [...node.children].forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if (DROP_TAGS.has(tag)) return el.remove();
    walk(el); // bersihkan anak dulu
    if (!ALLOWED_TAGS.has(tag)) {
      // tag tak dikenal → buang pembungkusnya saja, isinya dipertahankan
      el.replaceWith(...el.childNodes);
      return;
    }
    [...el.attributes].forEach((a) => {
      const name = a.name.toLowerCase();
      const val = a.value;
      if (!ALLOWED_ATTRS.has(name) && !name.startsWith("aria-"))
        return el.removeAttribute(a.name);
      if (name === "style") {
        const s = cleanStyle(val);
        return s ? el.setAttribute("style", s) : el.removeAttribute("style");
      }
      if (name === "href" && !isSafeHref(val.trim()))
        return el.removeAttribute(a.name);
      if (name === "src" && !isSafeSrc(val.trim()))
        return el.removeAttribute(a.name);
      if (name === "data-action" && !ACTIONS.has(val))
        return el.removeAttribute(a.name);
      if (name === "target") return el.setAttribute("target", "_blank");
    });
    if (tag === "a") {
      if (el.getAttribute("href")) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer nofollow");
      }
    }
    if (tag === "button") el.setAttribute("type", "button");
    if (tag === "img") {
      el.setAttribute("draggable", "false");
      if (!el.hasAttribute("loading")) el.setAttribute("loading", "lazy");
    }
  });
}

// Saring HTML → string HTML aman. Di server (tanpa DOMParser) mengembalikan "".
export function sanitizePageHtml(html, vars = {}) {
  const src = String(html ?? "").slice(0, PAGE_HTML_MAX);
  if (!src.trim() || typeof DOMParser === "undefined") return "";
  const doc = new DOMParser().parseFromString(
    `<body>${applyTokensHtml(src, vars)}</body>`,
    "text/html",
  );
  walk(doc.body);
  return doc.body.innerHTML;
}

// ── Titik awal untuk admin: ubah elemen halaman (teks/foto/tombol) jadi HTML yang bisa diedit ──
const fontOf = (v) =>
  (PAGE_FONTS.find((f) => f.value === v)?.value || v || "inherit").replace(
    /"/g,
    "'",
  );

export function elementsToHtml(page) {
  const out = [];
  (page?.elements || []).forEach((el) => {
    const mt = Number(el.mt) || 0;
    if (el.type === "text") {
      const st =
        `margin:${mt}px 0 0;font-family:${fontOf(el.font)};font-size:${el.size || 16}px;color:${el.color || "#000"};` +
        `font-weight:${el.bold ? 700 : 400};font-style:${el.italic ? "italic" : "normal"};text-align:${el.align || "center"};line-height:1.5;white-space:pre-wrap`;
      out.push(`<p style="${escapeHtml(st)}">${escapeHtml(el.text)}</p>`);
    } else if (el.type === "image") {
      const w = Number(el.w) || 190;
      const h = el.shape === "circle" ? w : Number(el.h) || 250;
      const radius =
        el.shape === "arch"
          ? `${w / 2}px ${w / 2}px 0 0`
          : el.shape === "rect"
            ? "10px"
            : el.shape === "square"
              ? "0"
              : "50%";
      const src = el.bind ? `{{${el.bind}}}` : el.src || "";
      out.push(
        `<div style="margin:${mt}px auto 0;width:${w}px;height:${h}px;border-radius:${radius};overflow:hidden">` +
          `<img src="${escapeHtml(src)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">` +
          `</div>`,
      );
    } else if (el.type === "button") {
      const st =
        `margin:${mt}px auto 0;display:block;font-family:${fontOf(el.font)};font-size:${el.size || 14}px;color:${el.color || "#fff"};` +
        `background:${el.bg || "#96483e"};padding:10px 26px;border-radius:999px;font-weight:600;border:none;cursor:pointer`;
      const href = el.bindUrl ? `{{${el.bindUrl}}}` : el.url || "";
      const extra =
        el.action === "next"
          ? ` data-action="next"`
          : ` data-action="${el.action}" data-href="${escapeHtml(href)}"`;
      out.push(
        `<button type="button"${extra} style="${escapeHtml(st)}">${escapeHtml(el.label)}</button>`,
      );
    } else if (el.type === "rsvp") {
      out.push(
        `<!-- Form RSVP tidak bisa dibuat lewat HTML. Kosongkan HTML halaman ini untuk memakai tampilan bawaan. -->`,
      );
    }
  });
  return out.join("\n\n");
}
