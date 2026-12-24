// utils/page-defaults.js
import { SOFT_ROMANCE_URLS } from "~/config/soft-romance-assets";
// Model tema tipe "page": tiap halaman punya daftar elemen teks yang diklik lalu diedit lewat modal.
// Token {{nama_tamu}} diganti saat ditampilkan ke tamu.

// Naikkan angka ini kalau tampilan default tema berubah → editor membangun ulang halaman default SEKALI
// untuk data lama yang belum bernomor versi (perubahan manual di data lama akan hilang). Set ke 0 untuk mematikan.
export const PAGES_VERSION = 11;

export const PAGE_STAGE = { width: 360, height: 640 };

export const PAGE_FONTS = [
  { label: "Great Vibes", value: "'Great Vibes', cursive" },
  { label: "Cormorant Garamond", value: "'Cormorant Garamond', serif" },
  { label: "Playfair Display", value: "'Playfair Display', serif" },
  { label: "Lato", value: "'Lato', sans-serif" },
  { label: "Nunito", value: "'Nunito', sans-serif" },
  { label: "Poppins", value: "'Poppins', sans-serif" },
  { label: "Marcellus", value: "'Marcellus', serif" },
  { label: "Work Sans", value: "'Work Sans', sans-serif" },
];

export const IMAGE_SHAPES = [
  { label: "Oval", value: "oval" },
  { label: "Lengkung (arch)", value: "arch" },
  { label: "Lingkaran", value: "circle" },
  { label: "Kotak", value: "rect" },
  { label: "Persegi (tanpa lengkung)", value: "square" },
];

// Bentuk bingkai peta (elemen peta)
export const MAP_SHAPES = [
  { label: "Kotak", value: "rect" },
  { label: "Membulat", value: "rounded" },
  { label: "Lengkung (arch)", value: "arch" },
  { label: "Oval", value: "oval" },
  { label: "Lingkaran", value: "circle" },
];

// Sumber gambar yang diizinkan: http(s) atau path situs sendiri (mis. /themes/soft-romance/x.png).
// Selain itu (javascript:, data:, //host) ditolak.
export function safeUrl(u) {
  const v = String(u ?? "").trim();
  const ok = /^https?:\/\//i.test(v) || /^\/(?!\/)[\w\-./%]+$/.test(v);
  if (!ok) return "";
  return v.replace(/["'()\\\s]/g, (c) => encodeURIComponent(c));
}

// ── Animasi memakai animate.css (https://animate.style) ──
// `value` = nama animasi animate.css TANPA awalan "animate__" (mis. "fadeInUp" → class animate__fadeInUp).
// Mau tambah animasi? Cukup tambahkan satu baris di ENTRANCES / LOOPS dengan nama dari animate.style — tidak perlu CSS lagi.
// Cara pasang: link CDN di bawah dimuat otomatis lewat useHead (TemaPage & PageEditor). Kalau mau lewat npm:
//   npm i animate.css  →  nuxt.config: css: ["animate.css/animate.min.css"]  lalu kosongkan ANIMATE_CSS_URL.
export const ANIMATE_CSS_URL = ""; // kosong = animate.css dimuat lewat nuxt.config (css: ["animate.css/animate.min.css"], paket npm animate.css). Kalau mau pakai CDN lagi, isi: https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css
export const ANIM_NAME = /^[A-Za-z]{2,32}$/; // hanya huruf → aman dipasang sebagai nama class

export const ENTRANCES = [
  { label: "Tanpa", value: "" },
  { label: "Fade in", value: "fadeIn" },
  { label: "Naik (fade up)", value: "fadeInUp" },
  { label: "Turun (fade down)", value: "fadeInDown" },
  { label: "Dari kiri", value: "fadeInLeft" },
  { label: "Dari kanan", value: "fadeInRight" },
  { label: "Dari sudut kiri atas", value: "fadeInTopLeft" },
  { label: "Dari sudut kanan atas", value: "fadeInTopRight" },
  { label: "Zoom in", value: "zoomIn" },
  { label: "Zoom dari bawah", value: "zoomInUp" },
  { label: "Geser naik", value: "slideInUp" },
  { label: "Geser dari kiri", value: "slideInLeft" },
  { label: "Geser dari kanan", value: "slideInRight" },
  { label: "Memantul masuk", value: "bounceIn" },
  { label: "Memantul dari bawah", value: "bounceInUp" },
  { label: "Balik horizontal", value: "flipInX" },
  { label: "Balik vertikal", value: "flipInY" },
  { label: "Berputar masuk", value: "rotateIn" },
  { label: "Back in (naik)", value: "backInUp" },
  { label: "Light speed", value: "lightSpeedInRight" },
  { label: "Jack in the box", value: "jackInTheBox" },
  { label: "Roll in", value: "rollIn" },
];
// Default "Mulai setelah" & "Lama" per animasi — dipasang OTOMATIS saat user memilih animasi, jadi user tidak perlu mengatur lagi.
// Prinsip: fade lembut (1 dtk), zoom/slide lebih sigap (0,8–0,9 dtk), bounce/flip/rotate sedikit lebih lama supaya geraknya terbaca.
export const ANIM_START_DEFAULT = 0.3; // jeda awal agar halaman sempat tampil dulu, baru elemen masuk
const ANIM_DUR_RULES = [
  [/^fadeIn/, 1],
  [/^zoomIn/, 0.9],
  [/^slideIn/, 0.8],
  [/^bounceIn/, 1.2],
  [/^flipIn/, 1.1],
  [/^rotateIn/, 1],
  [/^backIn/, 1],
  [/^lightSpeedIn/, 0.9],
  [/^jackInTheBox/, 1.2],
  [/^rollIn/, 1.1],
];
export const ANIM_DUR_FALLBACK = 1;
export function animDurDefault(name) {
  const hit = ANIM_DUR_RULES.find(([re]) => re.test(String(name || "")));
  return hit ? hit[1] : ANIM_DUR_FALLBACK;
}

// Gerak berulang. Empat pertama gerakan khusus tema (CSS sendiri), sisanya animate.css (infinite).
export const CUSTOM_LOOPS = ["wave-left", "wave-right", "float", "fly"];
export const LOOPS = [
  { label: "Diam", value: "" },
  { label: "Goyang kiri", value: "wave-left" },
  { label: "Goyang kanan", value: "wave-right" },
  { label: "Melayang", value: "float" },
  { label: "Terbang melintas", value: "fly" },
  { label: "Berdenyut (pulse)", value: "pulse" },
  { label: "Berayun (swing)", value: "swing" },
  { label: "Detak jantung", value: "heartBeat" },
  { label: "Memantul (bounce)", value: "bounce" },
  { label: "Tada", value: "tada" },
  { label: "Wobble", value: "wobble" },
];
export const BTN_ACTIONS = [
  { label: "Buka halaman berikutnya", value: "next" },
  { label: "Buka link (Maps, dll)", value: "link" },
  { label: "Chat WhatsApp", value: "wa" },
  { label: "Google Maps", value: "maps" },
  { label: "Simpan tanggal (kalender)", value: "savedate" },
];
// Pilihan "Tujuan tombol" di editor (chip). "ig" disimpan sebagai action "link" + penanda ig (supaya tombol lama tetap jalan).
export const BTN_TARGETS = [
  { value: "next", label: "Lanjut", icon: "i-lucide-arrow-right" },
  { value: "maps", label: "Maps", icon: "i-lucide-map-pin" },
  { value: "ig", label: "Instagram", icon: "i-lucide-instagram" },
  { value: "wa", label: "WhatsApp", icon: "i-lucide-message-circle" },
  {
    value: "savedate",
    label: "Simpan Tanggal",
    icon: "i-lucide-calendar-plus",
  },
  { value: "link", label: "Link", icon: "i-lucide-link" },
  { value: "toggle", label: "Tampil / Sembunyi", icon: "i-lucide-eye" },
];

export const TOGGLE_MAX = 12;
const clampToggle = (v) =>
  Math.min(TOGGLE_MAX, Math.max(1, Math.round(Number(v) || 1)));
export const toggleCount = (el) => clampToggle(el?.toggleN);

// Pembaca/penulis "tujuan tombol" untuk satu elemen tombol: Instagram = action link + penanda ig; tujuan terikat tema (bindUrl) menulis ke data undangan.
export function buttonTargetProxy(el, data = {}) {
  const bindUrl = () => el.bindUrl || "";
  const t = {
    get action() {
      return el.ig ? "ig" : el.action || "next";
    },
    set action(k) {
      if (bindUrl()) return; // tujuan terikat tema → jenis tidak diubah
      if (k === "ig") {
        el.action = "link";
        el.ig = true;
      } else {
        el.action = k;
        el.ig = false;
      }
    },
    get url() {
      return bindUrl() ? String(data[bindUrl()] ?? "") : String(el.url ?? "");
    },
    set url(v) {
      if (bindUrl()) data[bindUrl()] = v;
      else el.url = v;
    },
  };
  for (const k of ["sdTitle", "sdStart", "sdEnd", "sdPlace", "sdNote"]) {
    Object.defineProperty(t, k, {
      get: () => el[k] || "",
      set: (v) => {
        el[k] = v;
      },
      enumerable: true,
    });
  }
  // aksi "toggle": berapa blok di bawah tombol yang ditampilkan / disembunyikan (Kotak dihitung 1 blok)
  Object.defineProperty(t, "toggleN", {
    get: () => toggleCount(el),
    set: (v) => {
      el.toggleN = clampToggle(v);
    },
    enumerable: true,
  });
  return t;
}

// Simpan tanggal → tautan "tambah acara" Google Kalender (jam lokal HP tamu). Mulai wajib; selesai kosong = mulai + 2 jam.
const calPad = (n) => String(n).padStart(2, "0");
function calParts(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(String(v ?? ""));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
}
const calStamp = (d) =>
  `${d.getFullYear()}${calPad(d.getMonth() + 1)}${calPad(d.getDate())}T${calPad(d.getHours())}${calPad(d.getMinutes())}00`;
export function calUrl(el) {
  const a = calParts(el?.sdStart);
  if (!a) return "";
  let b = calParts(el?.sdEnd);
  if (!b || b <= a) b = new Date(a.getTime() + 2 * 3600 * 1000);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: String(el?.sdTitle || el?.label || "Acara").slice(0, 120),
    dates: `${calStamp(a)}/${calStamp(b)}`,
    details: String(el?.sdNote || "").slice(0, 500),
    location: String(el?.sdPlace || "").slice(0, 200),
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

// "#rrggbb" + alpha(0..1) -> rgba()
export function hexA(hex, a = 1) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return hex || "transparent";
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.min(1, Math.max(0, a))})`;
}

// Tujuan tombol: hanya http(s) atau nomor WhatsApp (angka). url bisa terikat ke data undangan (bindUrl).
// Instagram: terima "@nama", "nama", atau link lengkap → selalu jadi username / link yang aman.
export function igUser(v) {
  return String(v ?? "")
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#\s]/)[0]
    .replace(/[^A-Za-z0-9._]/g, "");
}
export const igUrl = (v) =>
  igUser(v) ? `https://instagram.com/${igUser(v)}` : "";

export function buttonHref(el, data = {}) {
  const raw = el?.bindUrl ? data?.[el.bindUrl] : el?.url;
  if (el?.ig) return igUrl(raw); // tombol Instagram: tujuan selalu link profil IG
  if (el?.action === "link") return safeUrl(raw);
  if (el?.action === "maps") {
    // link Google Maps, atau nama tempat / alamat → pencarian di Maps
    const v = String(raw ?? "").trim();
    if (!v) return "";
    return /^https?:\/\//i.test(v)
      ? safeUrl(v)
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.slice(0, 200))}`;
  }
  if (el?.action === "savedate") return calUrl(el);
  if (el?.action === "wa") {
    const num = String(raw ?? "")
      .replace(/\D/g, "")
      .replace(/^0/, "62");
    return num ? `https://wa.me/${num}` : "";
  }
  return "";
}

export const PAGE_FONT_URL =
  "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:wght@400;600;700&family=Playfair+Display:wght@400;600;700&family=Lato:wght@300;400;700&family=Nunito:wght@400;600;700&family=Poppins:wght@300;400;600&family=Marcellus&family=Work+Sans:wght@400;500;600&display=swap";

let _n = 0;
function uid(prefix) {
  _n += 1;
  const rand =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${_n}_${rand}`;
}
export const newPageId = () => uid("pg");
export const newElId = () => uid("el");

// Animasi masuk BAWAAN: setiap elemen sudah beranimasi, jadi pengguna tidak perlu mengatur satu per satu.
// Dibuat bervariasi sesuai peran supaya terasa profesional (bukan satu animasi untuk semua):
//   judul/nama besar → fadeInDown · tulisan "&" / skrip → zoomIn · baris pendek → bergantian dari kiri & kanan · paragraf panjang → fadeIn (lembut)
//   foto → zoomIn (kalau ada 2+ foto di satu halaman: bergantian dari kiri & kanan)
//   tombol & countdown → zoomIn · peta → fadeIn · galeri → zoomIn per foto (bergantian) · RSVP & kartu gift → fadeInUp
// Elemen satu halaman muncul bergantian (jeda 0,4 dtk, maks 2,4 dtk). Animasi yang sudah diatur manual
// (delay > 0 atau bukan bawaan jenisnya) tidak diubah; pilih "Tanpa" di editor untuk mematikannya.
// Teks mempelai (nama, nama lengkap, orang tua): PRIA masuk dari KIRI, WANITA dari KANAN.
const brideGroomSide = (text) => {
  const t = String(text || "");
  if (
    [
      DEFAULT_TEXT.nama2,
      DEFAULT_TEXT.groomFull,
      DEFAULT_TEXT.groomOrangTua,
    ].includes(t)
  )
    return "fadeInLeft";
  if (
    [
      DEFAULT_TEXT.nama1,
      DEFAULT_TEXT.brideFull,
      DEFAULT_TEXT.brideOrangTua,
    ].includes(t)
  )
    return "fadeInRight";
  return "";
};
const TYPE_DEFAULT_ANIM = {
  text: "fadeIn",
  image: "zoomIn",
  button: "zoomIn",
  rsvp: "fadeInUp",
  countdown: "zoomIn",
  giftcard: "fadeInUp",
  gallery: "zoomIn",
  map: "fadeIn",
};
export function staggerAnim(elements = []) {
  const imgCount = elements.filter((e) => e?.type === "image").length;
  let i = 0;
  let img = 0;
  let side = 0;
  elements.forEach((el) => {
    if (!el || el.type === "layer") return;
    const untouched =
      el.anim && !Number(el.delay) && el.anim === TYPE_DEFAULT_ANIM[el.type];
    if (untouched) {
      if (el.type === "text") {
        const bgSide = brideGroomSide(el.text);
        if (bgSide)
          el.anim = bgSide; // mempelai pria masuk dari kiri, mempelai wanita dari kanan
        else if (el.font === PAGE_FONTS[0].value) el.anim = "zoomIn";
        else if ((Number(el.size) || 16) >= 26) el.anim = "fadeInDown";
        else if (String(el.text || "").length <= 45) {
          el.anim = side % 2 === 0 ? "fadeInLeft" : "fadeInRight";
          side += 1;
        } // baris pendek: bergantian kiri/kanan
        // paragraf panjang tetap fadeIn (lembut, mudah dibaca)
      } else if (el.type === "image") {
        if (el.bind === "fotoGroom") el.anim = "fadeInLeft";
        else if (el.bind === "fotoBride") el.anim = "fadeInRight";
        else if (imgCount >= 2)
          el.anim = img % 2 === 0 ? "fadeInLeft" : "fadeInRight";
        img += 1;
      }
      el.delay = Math.round(Math.min(i * 0.4, 2.4) * 100) / 100;
    }
    i += 1;
  });
  return elements;
}

export function newTextElement(patch = {}) {
  return {
    id: uid("el"),
    type: "text",
    text: "Ketik teks di sini",
    font: PAGE_FONTS[3].value,
    size: 16,
    color: "#3d2b1f",
    bold: false,
    italic: false,
    align: "center",
    mt: 0,
    anim: "fadeIn",
    delay: 0,
    ...patch,
  };
}

export function newImageElement(patch = {}) {
  return {
    id: uid("el"),
    type: "image",
    src: "",
    bind: "", // nama field data undangan (mis. fotoCouple) → foto diambil dari data itu
    shape: "oval",
    w: 190,
    h: 250,
    frame: "ornate", // "ornate" (bingkai emas CSS) | "none"
    frameUrl: "", // opsional: PNG bingkai ornamen (dipilih dari Media)
    look: "", // gaya frame modern (nilai GALLERY_FRAMES: polaroid, hati, dll). Kosong = pakai shape + frame bawaan
    mt: 0,
    anim: "zoomIn",
    delay: 0,
    ...patch,
  };
}

export function newButtonElement(patch = {}) {
  return {
    id: uid("el"),
    type: "button",
    label: "Open Invitation",
    action: "next", // next | link | wa
    url: "",
    bindUrl: "", // nama field data (mis. mapsAkad) → tujuan link diambil dari data itu
    font: PAGE_FONTS[3].value,
    size: 14,
    color: "#ffffff",
    bg: "#96483e",
    mt: 16,
    anim: "zoomIn",
    delay: 0,
    ...patch,
  };
}

// Tombol Instagram: tombol "link" bergaya IG (ikon + warna). bindUrl boleh diikat ke instagramBride / instagramGroom.
export function newInstagramElement(patch = {}) {
  return newButtonElement({
    label: "Instagram",
    action: "link",
    ig: true,
    bg: "#c13584",
    color: "#ffffff",
    size: 13,
    mt: 12,
    ...patch,
  });
}

// Form RSVP (kolom, label, opsi kehadiran diambil dari store.rsvpFields; data tersimpan ke daftar tamu undangan).
export function newRsvpElement(patch = {}) {
  return {
    id: uid("el"),
    type: "rsvp",
    label: "Kirim RSVP",
    doneText: "Terima kasih! Konfirmasi Anda sudah kami terima.",
    showWishes: true, // tampilkan daftar ucapan tamu di bawah form
    display: "form", // "form" = form langsung tampil | "button" = tombol dulu, form muncul setelah diklik
    openLabel: "Konfirmasi Kehadiran", // teks tombol pembuka (hanya untuk display "button")
    font: PAGE_FONTS[7].value,
    color: "#4a3a3a",
    bg: "#b76b78",
    mt: 14,
    anim: "fadeInUp",
    delay: 0,
    ...patch,
  };
}

// ── Countdown: kotak Hari/Jam/Menit/Detik yang menghitung mundur beneran ke waktu acara ──
// target = "YYYY-MM-DDTHH:mm" (waktu setempat di zona `tz`), jadi hasilnya sama di semua perangkat tamu.
export const COUNTDOWN_ZONES = [
  { label: "WIB (UTC+7)", value: "WIB", offset: 7 },
  { label: "WITA (UTC+8)", value: "WITA", offset: 8 },
  { label: "WIT (UTC+9)", value: "WIT", offset: 9 },
];
const pad2 = (n) => String(n).padStart(2, "0");
// Tanggal bawaan: `days` hari dari sekarang, jam 08.00 (pemilik undangan tinggal menggantinya dengan mengetuk countdown).
export function defaultCountdownTarget(days = 120) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T08:00`;
}
// Waktu target dalam milidetik (UTC). NaN kalau target kosong/rusak.
export function countdownTargetMs(el) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(
    String(el?.target ?? "").trim(),
  );
  if (!m) return NaN;
  const off = COUNTDOWN_ZONES.find((z) => z.value === el?.tz)?.offset ?? 7;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0) - off, +(m[5] || 0));
}
export function newCountdownElement(patch = {}) {
  return {
    id: uid("el"),
    type: "countdown",
    target: defaultCountdownTarget(),
    tz: "WIB",
    font: PAGE_FONTS[7].value,
    size: 20, // ukuran angka
    color: "#ffffff", // warna teks
    bg: "#b76b78", // warna kotak
    mt: 16,
    anim: "zoomIn",
    delay: 0,
    ...patch,
  };
}

// ── Kartu gift (rekening bank / e-wallet) bergaya kartu premium: chip, logo, nomor, atas nama ──
export const GIFT_STYLES = [
  { label: "Perak (silver)", value: "silver" },
  { label: "Emas", value: "gold" },
  { label: "Hitam", value: "dark" },
  { label: "Rose", value: "rose" },
];
export function newGiftCardElement(patch = {}) {
  return {
    id: uid("el"),
    type: "giftcard",
    bank: "BANK BCA",
    number: "1234567890",
    holder: "Atas Nama Rekening",
    logo: "", // logo bank (pilih dari Media). Kosong = nama bank ditulis di kotak logo
    style: "silver",
    showCopy: true, // tombol "Salin" nomor rekening untuk tamu
    mt: 14,
    anim: "fadeInUp",
    delay: 0,
    ...patch,
  };
}

// Tipe gift yang bisa dipilih saat menambah elemen Gift (menu Tambah → Gift → pilih tipe).
export const GIFT_KINDS = [
  {
    value: "bank",
    label: "Rekening Bank",
    desc: "Kartu premium: bank, nomor, atas nama",
    icon: "i-lucide-credit-card",
  },
  {
    value: "ewallet",
    label: "E-Wallet",
    desc: "Kartu DANA / OVO / GoPay",
    icon: "i-lucide-wallet",
  },
  {
    value: "qris",
    label: "QRIS",
    desc: "Foto kode QR + keterangan",
    icon: "i-lucide-qr-code",
  },
];
// Elemen yang dibuat untuk tiap tipe gift (elemen pertama = yang langsung dibuka editornya).
export function giftKindElements(kind = "bank") {
  if (kind === "ewallet")
    return [
      newGiftCardElement({
        style: "rose",
        bank: "DANA / OVO / GoPay",
        number: "081200000000",
        holder: "a.n. Nama Penerima",
      }),
    ];
  if (kind === "qris")
    return [
      newImageElement({
        w: 170,
        h: 170,
        shape: "square",
        frame: "none",
        mt: 14,
        anim: "zoomIn",
      }),
      newTextElement({
        text: "Scan kode QR untuk mengirim tanda kasih.",
        size: 13.5,
        mt: 10,
      }),
    ];
  return [newGiftCardElement()];
}

// ── Kotak: bingkai garis yang MEMBUNGKUS `span` elemen tepat di bawahnya (teks, foto, tombol, dll.) ──
// Kotak hanya bingkai: isinya tetap elemen biasa yang berdiri sendiri & diedit sendiri-sendiri (mis. logo bank + nomor rekening + nama pemilik).
export const BOX_MAX_SPAN = 8;
export function newBoxElement(patch = {}) {
  return {
    id: uid("el"),
    type: "box",
    span: 2, // jumlah elemen di bawahnya yang dibungkus
    color: "#b76b78", // warna garis (bawaan = warna aksen tema)
    bw: 0, // lebar kotak (px); 0 = selebar area isi
    border: 1.5, // tebal garis (px); 0 = tanpa garis
    radius: 18, // lengkung sudut (px)
    pad: 16, // jarak isi ke garis (px)
    fill: "#000000", // warna latar kotak
    fillA: 0, // kepekatan latar 0..1 (0 = bening)
    mt: 14,
    ...patch,
  };
}
export const boxSpan = (el) =>
  Math.min(BOX_MAX_SPAN, Math.max(0, Math.round(Number(el?.span) || 0)));

// Susun daftar elemen halaman menjadi BLOK berurutan: elemen biasa = 1 blok, Kotak + elemen yang dibungkusnya = 1 blok.
// Tombol beraksi "toggle" menyembunyikan `toggleN` blok di bawahnya sampai diketuk (hanya di tampilan tamu; di editor semua tampil).
// Mengembalikan [{ box: elemenKotak | null, els: [...], hideBy: idTombol | "" }]
// Foto "di samping teks": di dalam Kotak, foto ber-`side: n` ditaruh di KIRI dan n elemen di bawahnya ditumpuk di KANAN (mis. logo bank di kiri, nomor & nama di kanan).
export const SIDE_MAX = 3;
export const sideCount = (el) =>
  el?.type === "image"
    ? Math.min(SIDE_MAX, Math.max(0, Math.round(Number(el.side) || 0)))
    : 0;
export function groupFlow(elements) {
  const list = Array.isArray(elements) ? elements : [];
  const blocks = [];
  for (let i = 0; i < list.length; i += 1) {
    const el = list[i];
    if (el.type === "box") {
      const els = [];
      const want = boxSpan(el);
      while (
        els.length < want &&
        i + 1 < list.length &&
        list[i + 1].type !== "box"
      ) {
        els.push(list[i + 1]);
        i += 1;
      }
      blocks.push({ box: el, els, hideBy: "", cells: {}, grid: false });
    } else
      blocks.push({ box: null, els: [el], hideBy: "", cells: {}, grid: false });
  }
  // baris "foto di samping teks" (hanya di dalam Kotak): cells[idElemen] = { lead: n } untuk foto, { side: true } untuk teks di kanannya
  blocks.forEach((b) => {
    if (!b.box) return;
    for (let i = 0; i < b.els.length; i += 1) {
      const n = sideCount(b.els[i]);
      if (!n || i + 1 >= b.els.length) continue;
      const take = Math.min(n, b.els.length - i - 1);
      b.cells[b.els[i].id] = { lead: take };
      for (let k = 1; k <= take; k += 1)
        b.cells[b.els[i + k].id] = { side: true };
      b.grid = true;
      i += take;
    }
  });
  blocks.forEach((b, bi) => {
    const t =
      !b.box && b.els[0]?.type === "button" && b.els[0].action === "toggle"
        ? b.els[0]
        : null;
    if (!t) return;
    for (let k = 1; k <= toggleCount(t) && bi + k < blocks.length; k += 1) {
      if (!blocks[bi + k].hideBy) blocks[bi + k].hideBy = t.id;
    }
  });
  return blocks;
}

// Undangan lama: elemen gabungan "Rekening & Alamat" (giftbox) → dipecah jadi elemen biasa:
//   [tombol "tampil/sembunyi" bila dulu tombol-dulu] + satu Kotak per rekening (logo/nama bank · nomor · atas nama) + satu Kotak alamat (judul · alamat).
// Tampilan kira-kira sama; tombol "Salin" lama tidak ikut (nomor & alamat kini teks biasa).
const isLegacyGiftBox = (e) => e && e.type === "giftbox";
export function splitLegacyGiftBoxes(elements) {
  const list = Array.isArray(elements) ? elements : [];
  if (!list.some(isLegacyGiftBox)) return list;
  const out = [];
  list.forEach((g) => {
    if (!isLegacyGiftBox(g)) {
      out.push(g);
      return;
    }
    const color = g.color || "#ffffff";
    const accent = g.accent || "#c9a24d";
    const font = g.font || PAGE_FONTS[3].value;
    const size = Number(g.size) || 14;
    const anim = {
      anim: g.anim || "fadeInUp",
      delay: g.delay || 0,
      ...(g.dur ? { dur: g.dur } : {}),
    };
    const frame = (span, first) =>
      newBoxElement({
        span,
        color: accent,
        fill: "#000000",
        fillA: g.shade === false ? 0 : 0.38,
        mt: first ? Number(g.mt) || 16 : 14,
      });
    const blocks = [];
    (Array.isArray(g.accounts) ? g.accounts : []).forEach((a) => {
      if (
        !a ||
        !(
          String(a.number || "").trim() ||
          String(a.bank || "").trim() ||
          String(a.holder || "").trim() ||
          a.logo
        )
      )
        return;
      const kids = [];
      if (a.logo)
        kids.push(
          newImageElement({
            src: a.logo,
            shape: "rect",
            frame: "none",
            w: 120,
            h: 60,
            mt: 0,
            ...anim,
          }),
        );
      else
        kids.push(
          newTextElement({
            text: String(a.bank || "Bank"),
            font,
            size: size + 2,
            color,
            bold: true,
            mt: 0,
            ...anim,
          }),
        );
      kids.push(
        newTextElement({
          text: String(a.number || "Nomor rekening"),
          font,
          size: size + 4,
          color,
          bold: true,
          mt: 8,
          ...anim,
        }),
      );
      kids.push(
        newTextElement({
          text:
            [a.bank, a.holder]
              .map((v) => String(v ?? "").trim())
              .filter(Boolean)
              .join(" : ") || "Atas nama",
          font,
          size,
          color,
          mt: 4,
          ...anim,
        }),
      );
      blocks.push([frame(kids.length, blocks.length === 0), ...kids]);
    });
    if (g.addrOn !== false && String(g.addrText || "").trim()) {
      blocks.push([
        frame(2, blocks.length === 0),
        newTextElement({
          text: String(g.addrTitle || "Kirim Kado"),
          font,
          size: size + 2,
          color: accent,
          bold: true,
          mt: 0,
          ...anim,
        }),
        newTextElement({
          text: String(g.addrText),
          font,
          size,
          color,
          mt: 6,
          ...anim,
        }),
      ]);
    }
    if ((g.display || g.disPlay) === "button") {
      out.push(
        newButtonElement({
          label: g.openLabel || "Kirim Hadiah",
          action: "toggle",
          toggleN: Math.max(1, blocks.length),
          bg: g.btnBg || accent,
          color: g.btnColor || "#ffffff",
          font,
          size: size + 1,
          mt: Number(g.mt) || 16,
          ...anim,
        }),
      );
    }
    blocks.forEach((b) => out.push(...b));
  });
  return out;
}
// Versi yang mengubah data tersimpan (dipakai sekali saat naik versi halaman).
export function migrateGiftBoxes(pages) {
  (pages || []).forEach((pg) => {
    if (Array.isArray(pg?.elements)) {
      const next = splitLegacyGiftBoxes(pg.elements);
      if (next !== pg.elements) pg.elements = next;
    }
  });
  return pages;
}

// ── Galeri: beberapa foto tersusun dalam grid (kolom) siap pakai. Susunan = preset, bentuk foto = frame.
// cells: [kolomMulai, lebarKolom, barisMulai, tinggiBaris] ; u = tinggi 1 baris (px, lebar halaman 300px).
// Layout berbasis baris (6 kolom): tiap baris = daftar lebar foto, mis. [3, 3] = dua foto, [2, 2, 2] = tiga foto.
const rowPreset = (value, label, u, rows) => ({
  value,
  label,
  cols: 6,
  u,
  cells: rows.flatMap((row, r) => {
    let c = 1;
    return row.map((w) => {
      const cell = [c, w, r + 1, 1];
      c += w;
      return cell;
    });
  }),
});
const R1 = [6], R2 = [3, 3], R3 = [2, 2, 2], RL = [4, 2], RR = [2, 4];
const EXTRA_PRESETS = [
  rowPreset("duo", "2 foto sejajar", 190, [R2]),
  rowPreset("top1two", "1 lebar + 2", 140, [R1, R2]),
  rowPreset("top1three", "1 lebar + 3", 130, [R1, R3]),
  rowPreset("two3", "2 di atas + 3", 125, [R2, R3]),
  rowPreset("seven", "1 lebar + 6", 100, [R1, R3, R3]),
  rowPreset("eight", "2 kolom (8 foto)", 95, [R2, R2, R2, R2]),
  rowPreset("zigzag8", "Zigzag 8 foto", 95, [RL, RR, RL, RR]),
  rowPreset("ten", "Mosaik 10 foto", 100, [R2, R3, R3, R2]),
  rowPreset("eleven", "Mosaik 11 foto", 90, [R1, R2, R3, R3, R2]),
  rowPreset("grid12", "Grid 3×4 (12 foto)", 100, [R3, R3, R3, R3]),
  rowPreset("col12", "2 kolom (12 foto)", 85, [R2, R2, R2, R2, R2, R2]),
  rowPreset("thirteen", "1 lebar + 12", 90, [R1, R3, R3, R3, R3]),
  rowPreset("fourteen", "Mosaik 14 foto", 85, [R1, R2, R3, R3, R3, R2]),
  rowPreset("col14", "2 kolom (14 foto)", 80, [R2, R2, R2, R2, R2, R2, R2]),
];
export const GALLERY_PRESETS = [
  {
    value: "grid9",
    label: "Grid 3×3 (9 foto)",
    cols: 3,
    u: 92,
    cells: [
      [1, 1, 1, 1],
      [2, 1, 1, 1],
      [3, 1, 1, 1],
      [1, 1, 2, 1],
      [2, 1, 2, 1],
      [3, 1, 2, 1],
      [1, 1, 3, 1],
      [2, 1, 3, 1],
      [3, 1, 3, 1],
    ],
  },
  {
    value: "mosaic6",
    label: "Mosaik 6 foto",
    cols: 3,
    u: 88,
    cells: [
      [1, 1, 1, 1],
      [2, 2, 1, 1],
      [1, 2, 2, 1],
      [3, 1, 2, 1],
      [1, 1, 3, 1],
      [2, 2, 3, 1],
    ],
  },
  {
    value: "col2x3",
    label: "2 kolom (6 foto)",
    cols: 2,
    u: 112,
    cells: [
      [1, 1, 1, 1],
      [2, 1, 1, 1],
      [1, 1, 2, 1],
      [2, 1, 2, 1],
      [1, 1, 3, 1],
      [2, 1, 3, 1],
    ],
  },
  {
    value: "col2x2",
    label: "2 kolom (4 foto)",
    cols: 2,
    u: 150,
    cells: [
      [1, 1, 1, 1],
      [2, 1, 1, 1],
      [1, 1, 2, 1],
      [2, 1, 2, 1],
    ],
  },
  {
    value: "masonry",
    label: "Masonry (6 foto)",
    cols: 2,
    u: 52,
    cells: [
      [1, 1, 1, 3],
      [2, 1, 1, 2],
      [2, 1, 3, 3],
      [1, 1, 4, 2],
      [1, 1, 6, 2],
      [2, 1, 6, 2],
    ],
  },
  {
    value: "hero4",
    label: "1 besar + 3 kecil",
    cols: 3,
    u: 96,
    cells: [
      [1, 3, 1, 2],
      [1, 1, 3, 1],
      [2, 1, 3, 1],
      [3, 1, 3, 1],
    ],
  },
  {
    value: "hero5",
    label: "1 besar + 4 kecil",
    cols: 2,
    u: 72,
    cells: [
      [1, 2, 1, 2],
      [1, 1, 3, 1],
      [2, 1, 3, 1],
      [1, 1, 4, 1],
      [2, 1, 4, 1],
    ],
  },
  {
    value: "wide3",
    label: "Lebar + 3 foto",
    cols: 2,
    u: 62,
    cells: [
      [1, 2, 1, 2],
      [1, 1, 3, 2],
      [2, 1, 3, 1],
      [2, 1, 4, 1],
    ],
  },
  {
    value: "tallleft",
    label: "Tinggi kiri + 2",
    cols: 2,
    u: 62,
    cells: [
      [1, 1, 1, 4],
      [2, 1, 1, 2],
      [2, 1, 3, 2],
    ],
  },
  {
    value: "triptych",
    label: "3 kolom tinggi",
    cols: 3,
    u: 220,
    cells: [
      [1, 1, 1, 1],
      [2, 1, 1, 1],
      [3, 1, 1, 1],
    ],
  },
  {
    value: "stack2",
    label: "2 foto lebar",
    cols: 1,
    u: 120,
    cells: [
      [1, 1, 1, 1],
      [1, 1, 2, 1],
    ],
  },
  {
    value: "stack3",
    label: "3 foto lebar",
    cols: 1,
    u: 100,
    cells: [
      [1, 1, 1, 1],
      [1, 1, 2, 1],
      [1, 1, 3, 1],
    ],
  },
  {
    value: "single",
    label: "1 foto",
    hidden: true,
    cols: 1,
    u: 64,
    cells: [[1, 1, 1, 1]],
  }, // dipakai untuk contoh bentuk di pemilih frame
  ...EXTRA_PRESETS,
];
export const GALLERY_FRAMES = [
  // Frame berukuran tetap (potret/lanskap/dll): foto dipotong sesuai rasio & diletakkan di dalam kotak layout (posisi bisa diatur: el.align)
  { label: "Potret 3:4", value: "portrait", ratio: [3, 4] },
  { label: "Lanskap 4:3", value: "landscape", ratio: [4, 3] },
  { label: "Persegi 1:1", value: "square", ratio: [1, 1] },
  { label: "Lebar 16:9", value: "wide", ratio: [16, 9] },
  { label: "Tinggi 9:16", value: "tall", ratio: [9, 16] },
  { label: "Kotak", value: "rect" },
  { label: "Sudut bulat", value: "round" },
  { label: "Kotak lembut", value: "squircle" },
  { label: "Lengkung atas", value: "arch" },
  { label: "Oval / bulat", value: "oval" },
  { label: "Kapsul", value: "pill" },
  { label: "Polaroid", value: "polaroid" },
  { label: "Polaroid + selotip", value: "tape" },
  { label: "Bingkai emas", value: "gold" },
  { label: "Garis ganda", value: "double" },
  { label: "Putih + bayangan", value: "shadow" },
  { label: "Daun", value: "leaf" },
  { label: "Organik", value: "blob" },
  { label: "Hati", value: "heart" },
  { label: "Segi enam", value: "hex" },
  { label: "Lengkung bawah", value: "archdown" },
  { label: "Belah ketupat", value: "diamond" },
  { label: "Segi delapan", value: "octagon" },
  { label: "Segi lima", value: "pentagon" },
  { label: "Bintang", value: "star" },
  { label: "Bunga", value: "flower" },
  { label: "Tetesan", value: "drop" },
  { label: "Daun miring", value: "leaf2" },
  { label: "Sudut potong", value: "cut" },
  { label: "Emas oval", value: "goldoval" },
  { label: "Garis ganda bulat", value: "doubleround" },
  { label: "Bulat + bayangan", value: "shadowround" },
  { label: "Bingkai putih tebal", value: "whiteb" },
];
export const galleryRatio = (frame) =>
  (GALLERY_FRAMES.find((f) => f.value === frame) || {}).ratio || null;
// Posisi frame di dalam kotak layout (baris: t/c/b, kolom: l/c/r) → [align-items, justify-content]
export const GALLERY_ALIGNS = ["tl", "t", "tr", "l", "c", "r", "bl", "b", "br"];
export const GALLERY_ALIGN_CSS = {
  tl: ["flex-start", "flex-start"],
  t: ["flex-start", "center"],
  tr: ["flex-start", "flex-end"],
  l: ["center", "flex-start"],
  c: ["center", "center"],
  r: ["center", "flex-end"],
  bl: ["flex-end", "flex-start"],
  b: ["flex-end", "center"],
  br: ["flex-end", "flex-end"],
};
export const galleryCount = (preset) =>
  (GALLERY_PRESETS.find((p) => p.value === preset) || GALLERY_PRESETS[0]).cells
    .length;
// ── Galeri "Bebas" (preset "free"): jumlah frame 1–14, tiap frame punya letak sendiri (el.pos[i] = {x, y, w, h}).
// Satuan = 1% lebar kotak galeri (x, y, w, h). Frame berukuran tetap (Potret/Lanskap/dll) memakai rasionya sendiri untuk tinggi.
export const GALLERY_MAX = 14;
export const galleryN = (el) =>
  el && el.preset === "free"
    ? Math.max(1, Math.min(GALLERY_MAX, (el.photos || []).length))
    : galleryCount(el && el.preset);
const _cl = (v, a, b, d) =>
  Math.min(b, Math.max(a, Number.isFinite(Number(v)) ? Number(v) : d));
const freeDefaultRect = (i) => ({
  x: (i % 2) * 52 + 2,
  y: Math.floor(i / 2) * 48 + 2,
  w: 44,
  h: 44,
});
export function galleryFreeRects(el) {
  const n = Math.max(1, Math.min(GALLERY_MAX, (el.photos || []).length));
  return Array.from({ length: n }, (_, i) => {
    const raw = (el.pos || [])[i] || freeDefaultRect(i);
    const r = galleryRatio((el.frames || [])[i] || el.frame || "round");
    const w = _cl(raw.w, 14, 100, 44);
    const h = r ? (w * r[1]) / r[0] : _cl(raw.h, 8, 200, w);
    // rot = putaran frame dalam derajat (-180..180); hanya ada kalau pernah diputar
    const rot =
      typeof raw.rot === "number" && Number.isFinite(raw.rot)
        ? _cl(raw.rot, -180, 180, 0)
        : null;
    return {
      x: _cl(raw.x, 0, 100 - w, 0),
      y: _cl(raw.y, 0, 300, 0),
      w,
      h,
      ...(rot === null ? {} : { rot }),
    };
  });
}
// tinggi kanvas = tepi bawah terjauh; frame yang diputar dihitung dari kotak pembatasnya
export const galleryFreeHeight = (rects) =>
  Math.max(
    36,
    ...rects.map((r) => {
      const t = ((Number(r.rot) || 0) * Math.PI) / 180;
      return (
        r.y +
        r.h / 2 +
        (r.w * Math.abs(Math.sin(t)) + r.h * Math.abs(Math.cos(t))) / 2
      );
    }),
  ) + 2;
// letak untuk frame baru: di DEKAT frame acuan (anchor; bawaan = frame terakhir), dicoba kanan → bawah → kiri → atas,
// ukurannya mengikuti frame acuan. Kalau tidak muat, dicari kotak kosong pertama (urutan grid 2 kolom).
export function freeNextRect(rects, anchor) {
  const rr = (v) => Math.round(v * 10) / 10;
  const hit = (c) =>
    rects.some(
      (r) =>
        c.x < r.x + r.w - 0.5 &&
        c.x + c.w > r.x + 0.5 &&
        c.y < r.y + r.h - 0.5 &&
        c.y + c.h > r.y + 0.5,
    );
  const fits = (c) =>
    c.x >= 0 && c.x + c.w <= 100 && c.y >= 0 && c.y <= 300 && !hit(c);
  const a =
    rects[
      Number.isInteger(anchor) && anchor >= 0 && anchor < rects.length
        ? anchor
        : rects.length - 1
    ];
  if (a) {
    const gap = 2,
      s = Math.round(Math.max(20, Math.min(44, a.w, a.h)));
    const near = [
      { x: a.x + a.w + gap, y: a.y }, // kanan
      { x: Math.min(a.x, 100 - s), y: a.y + a.h + gap }, // bawah
      { x: a.x - s - gap, y: a.y }, // kiri
      { x: Math.min(a.x, 100 - s), y: a.y - s - gap }, // atas
    ].map((q) => ({ x: rr(q.x), y: rr(q.y), w: s, h: s }));
    const found = near.find(fits);
    if (found) return found;
  }
  for (let k = 0; k < 18; k++) {
    const c = freeDefaultRect(k);
    if (!hit(c)) return c;
  }
  return {
    x: 2,
    y: Math.max(0, ...rects.map((r) => r.y + r.h)) + 2,
    w: 44,
    h: 44,
  };
}
// ubah susunan grid (preset) jadi letak bebas yang tampilannya sama
export function gridToFree(value) {
  const p =
    GALLERY_PRESETS.find((g) => g.value === value) || GALLERY_PRESETS[0];
  const gap = 2,
    colW = (100 - gap * (p.cols - 1)) / p.cols,
    row = p.u / 3;
  const r1 = (v) => Math.round(v * 10) / 10;
  return p.cells.map(([c, cs, r, rs]) => ({
    x: r1((c - 1) * (colW + gap)),
    y: r1((r - 1) * (row + gap)),
    w: r1(cs * colW + (cs - 1) * gap),
    h: r1(rs * row + (rs - 1) * gap),
  }));
}
// Isi slot galeri dari banyak foto sekaligus: foto pertama mengganti slot yang diklik, sisanya mengisi slot kosong dari kiri.
export function fillGallerySlots(photos, start, urls, count) {
  const a = Array.from({ length: count }, (_, i) => (photos || [])[i] || "");
  const list = (urls || []).filter(Boolean);
  if (!list.length) return a;
  const at =
    Number.isInteger(start) && start >= 0 && start < count ? start : -1;
  let rest = list;
  if (at >= 0) {
    a[at] = list[0];
    rest = list.slice(1);
  }
  let si = 0;
  for (const u of rest) {
    while (si < count && (a[si] || si === at)) si++;
    if (si >= count) break;
    a[si] = u;
  }
  return a;
}
// Berapa foto maksimal yang bisa dimasukkan sekaligus saat klik slot `start` (slot itu sendiri + semua slot kosong lain)
export function gallerySlotRoom(photos, start, count) {
  let n = 1;
  for (let i = 0; i < count; i++) if (i !== start && !(photos || [])[i]) n++;
  return n;
}
export function newGalleryElement(patch = {}) {
  const preset = patch.preset || "mosaic6";
  return {
    id: uid("el"),
    type: "gallery",
    preset,
    frame: "round", // bentuk semua foto
    frames: [], // (opsional) bentuk khusus per foto: frames[i] menimpa `frame`
    photos: Array(galleryCount(preset)).fill(""), // urutan sesuai slot; kosong = placeholder
    mt: 14,
    anim: "zoomIn",
    delay: 0,
    ...patch,
  };
}

// ── Peta lokasi: peta Google langsung tampil di halaman (tanpa API key, memakai embed biasa) ──
// Pin mengikuti titik koordinat (lat/lng) kalau diisi; kalau kosong, peta mencari dari alamat.
export function parseLatLng(input) {
  const s = String(input ?? "").trim();
  if (!s) return null;
  const ok = (a, b) =>
    Math.abs(a) <= 90 && Math.abs(b) <= 180 ? { lat: a, lng: b } : null;
  const num = "(-?\\d{1,3}(?:\\.\\d+)?)";
  // "−3.4412, 114.8302" (tempel langsung dari Google Maps)
  let m = new RegExp(`^${num}\\s*[,;\\s]\\s*${num}$`).exec(s);
  // link Google Maps panjang: .../@-3.44,114.83,17z  |  !3d-3.44!4d114.83  |  ?q=-3.44,114.83  |  ?ll=-3.44,114.83
  if (!m) m = new RegExp(`@${num},${num}`).exec(s);
  if (!m) m = new RegExp(`!3d${num}!4d${num}`).exec(s);
  if (!m)
    m = new RegExp(`[?&](?:q|ll|query)=${num}(?:,|%2C)${num}`, "i").exec(s);
  return m ? ok(Number(m[1]), Number(m[2])) : null;
}
const hasPoint = (el) =>
  Number.isFinite(Number(el?.lat)) &&
  Number.isFinite(Number(el?.lng)) &&
  el?.lat !== "" &&
  el?.lng !== "" &&
  el?.lat != null &&
  el?.lng != null;
export function mapQuery(el) {
  if (hasPoint(el)) return `${Number(el.lat)},${Number(el.lng)}`;
  return String(el?.address || el?.name || "").trim();
}
// URL embed (host dikunci ke Google Maps; hanya teks pencarian yang berasal dari user dan sudah di-encode)
export function mapEmbedUrl(el) {
  const q = mapQuery(el);
  if (!q) return "";
  const z = Math.min(19, Math.max(5, Math.round(Number(el?.zoom) || 16)));
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${z}&hl=id&output=embed`;
}
export function mapOpenUrl(el) {
  const q = mapQuery(el);
  return q
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
    : "";
}
// Peta = elemen sendiri (hanya petanya). Nama tempat & alamat = elemen Teks, tombol arah = elemen Tombol (aksi "maps"),
// semuanya diedit dengan editor yang sama seperti elemen lain.
export function newMapElement(patch = {}) {
  return {
    id: uid("el"),
    type: "map",
    address: "Tugu Monas, Jakarta", // dipakai mencari lokasi di peta kalau titik koordinat kosong
    lat: "", // titik lokasi (opsional): kalau diisi, pin peta mengikuti koordinat ini
    lng: "",
    zoom: 16,
    h: 230, // tinggi peta (px)
    shape: "rect", // bentuk bingkai peta: MAP_SHAPES
    mt: 14,
    anim: "fadeIn",
    delay: 0,
    ...patch,
  };
}

// Tombol "Petunjuk Arah": tombol biasa dengan aksi Google Maps (tujuan = alamat / nama tempat / link Maps).
export function newMapButtonElement(patch = {}) {
  return newButtonElement({
    label: "Petunjuk Arah",
    action: "maps",
    url: "Tugu Monas, Jakarta",
    size: 13.5,
    bg: "#b76b78",
    mt: 12,
    anim: "fadeIn",
    ...patch,
  });
}

// Undangan lama: satu elemen peta berisi peta + teks nama/alamat + tombol arah (caption/link/linkLabel).
// Dipecah jadi 3 elemen terpisah (peta, teks, tombol) — tampilan tetap sama. Mengembalikan array yang sama kalau tidak ada yang perlu dipecah.
const isLegacyMap = (e) =>
  e && e.type === "map" && ("linkLabel" in e || "caption" in e || "link" in e);
export function splitLegacyMaps(elements) {
  const list = Array.isArray(elements) ? elements : [];
  if (!list.some(isLegacyMap)) return list;
  const out = [];
  list.forEach((el) => {
    if (!isLegacyMap(el)) {
      out.push(el);
      return;
    }
    const {
      caption,
      link,
      linkLabel,
      name,
      capFont,
      capSize,
      capColor,
      capBold,
      capItalic,
      capAlign,
      linkFont,
      linkSize,
      linkColor,
      linkBold,
      linkItalic,
      font,
      color,
      bg,
      ...mapEl
    } = el; // eslint-disable-line no-unused-vars
    const where = hasPoint(el)
      ? `${Number(el.lat)},${Number(el.lng)}`
      : String(el.address || name || "").trim();
    const anim = {
      anim: el.anim || "fadeIn",
      delay: el.delay || 0,
      ...(el.dur ? { dur: el.dur } : {}),
    };
    out.push({ ...mapEl, address: String(el.address || name || "").trim() });
    const text = [name, el.address]
      .map((v) => String(v ?? "").trim())
      .filter(Boolean)
      .join("\n");
    if (caption !== false && text) {
      out.push(
        newTextElement({
          text,
          font: capFont || font || PAGE_FONTS[7].value,
          size: Number(capSize) || 15,
          color: capColor || color || "#4a3a3a",
          bold: !!capBold,
          italic: !!capItalic,
          align: capAlign || "center",
          mt: 10,
          ...anim,
        }),
      );
    }
    if (link !== false && where) {
      out.push(
        newMapButtonElement({
          label: linkLabel || "Petunjuk Arah",
          url: where,
          font: linkFont || font || PAGE_FONTS[7].value,
          size: Number(linkSize) || 13.5,
          color: linkColor || "#ffffff",
          bg: bg || "#b76b78",
          ...anim,
        }),
      );
    }
  });
  return out;
}
// Versi yang mengubah data tersimpan (dipakai sekali saat naik versi halaman).
export function migrateMapParts(pages) {
  (pages || []).forEach((pg) => {
    if (Array.isArray(pg?.elements)) {
      const next = splitLegacyMaps(pg.elements);
      if (next !== pg.elements) pg.elements = next;
    }
  });
  return pages;
}

// Dekorasi: gambar bebas (bunga, ornamen) diposisikan dengan persen dari halaman.
// h: left|center|right, v: top|bottom → x/y = jarak dari sisi itu (boleh negatif).
export function newLayerElement(patch = {}) {
  return {
    id: uid("el"),
    type: "layer",
    src: "",
    h: "left",
    v: "top",
    x: 0,
    y: 0,
    w: 50,
    rot: 0,
    flip: false,
    front: true,
    anim: "",
    loop: "",
    delay: 0,
    ...patch,
  };
}

// ── Ikon halaman: dipakai sebagai tombol navigasi bawah pada undangan tipe SWIPE ──
// Nama ikon = lucide (tanpa awalan "i-lucide-"). Tambah ikon baru cukup dengan menambah satu baris di sini.
export const PAGE_ICONS = [
  { value: "mail", label: "Surat" },
  { value: "mail-open", label: "Surat terbuka" },
  { value: "mail-check", label: "RSVP" },
  { value: "heart", label: "Hati" },
  { value: "hand-heart", label: "Hati tangan" },
  { value: "users", label: "Mempelai" },
  { value: "calendar-days", label: "Tanggal" },
  { value: "calendar-heart", label: "Acara" },
  { value: "clock", label: "Waktu" },
  { value: "map-pin", label: "Lokasi" },
  { value: "church", label: "Ibadah" },
  { value: "image", label: "Foto" },
  { value: "images", label: "Galeri" },
  { value: "camera", label: "Kamera" },
  { value: "video", label: "Video" },
  { value: "music", label: "Musik" },
  { value: "gift", label: "Hadiah" },
  { value: "wallet", label: "Amplop digital" },
  { value: "message-circle-heart", label: "Ucapan" },
  { value: "quote", label: "Kutipan" },
  { value: "book-open", label: "Kisah" },
  { value: "sparkles", label: "Penutup" },
  { value: "flower-2", label: "Bunga" },
  { value: "gem", label: "Cincin" },
  { value: "cake", label: "Pesta" },
  { value: "party-popper", label: "Perayaan" },
  { value: "home", label: "Beranda" },
  { value: "info", label: "Info" },
];
const DEFAULT_ICON_BY_NAME = {
  opening: "mail-open",
  quotes: "quote",
  mempelai: "users",
  acara: "calendar-heart",
  rsvp: "mail-check",
  penutup: "sparkles",
  lokasi: "map-pin",
  galeri: "images",
};
// Ikon halaman: pilihan user, kalau belum ada → tebakan dari nama halaman bawaan, kalau tidak cocok → "mail".
export function pageIconName(p) {
  const picked = String(p?.icon || "").replace(/^i-lucide-/, "");
  if (/^[a-z0-9-]{2,40}$/.test(picked)) return picked;
  return (
    DEFAULT_ICON_BY_NAME[
      String(p?.name || "")
        .trim()
        .toLowerCase()
    ] || "mail"
  );
}

// panel = kartu di belakang konten (mis. lengkung/arch seperti Satu Momen)
export function blankPage(name = "Halaman Baru") {
  return {
    id: newPageId(),
    name,
    visible: true,
    bg: { color: "#fffaf7", image: "" },
    panel: {
      shape: "none",
      color: "#ffffff",
      alpha: 1,
      border: "",
      borderW: 2,
    },
    elements: [newTextElement({ size: 18 })],
  };
}

// Halaman benar-benar kosong (tanpa elemen, tanpa panel lengkung): user menambah sendiri teks, foto, peta, countdown, dst.
export function emptyPage(name = "Halaman Kosong") {
  return {
    id: newPageId(),
    name,
    visible: true,
    bg: { color: "#fffaf7", image: "" },
    panel: {
      shape: "none",
      color: "#ffffff",
      alpha: 1,
      border: "",
      borderW: 2,
    },
    elements: [],
  };
}

// ── Aset desain tema (bunga, ornamen): taruh file di  public/themes/soft-romance/
// Daftar nama file ada di public/themes/soft-romance/_DAFTAR-FILE.txt. Belum diupload = otomatis tidak tampil.
export const THEME_DIR = "/themes/soft-romance";
// Link (config/soft-romance-assets.js) kalau ada, kalau kosong → file lokal di public/themes/soft-romance/
export const themeAsset = (file) =>
  SOFT_ROMANCE_URLS[file] || `${THEME_DIR}/${file}`;
export const THEME_FILES = {
  bgCover: "bg-cover.png",
  bgPage: "bg-page.png",
};
// h/v = sisi acuan, x/y = jarak (% halaman), w = lebar (% halaman)
// Disamakan dengan desain referensi: animasi masuk 3 dtk (animate__slower), delay bertingkat, bunga bawah miring 5°,
// goyangan tiap bunga beda durasi (loopDur). dur = durasi animasi masuk (detik), loopDur = durasi satu goyangan.
export const SOFT_DECOR = [
  {
    file: "corner-tl-big.png",
    h: "left",
    v: "top",
    x: -5,
    y: -10,
    w: 55,
    loop: "wave-right",
    anim: "fadeInTopLeft",
    delay: 4,
    dur: 3,
  },
  {
    file: "corner-tl-small.png",
    h: "left",
    v: "top",
    x: -2,
    y: 13,
    w: 35,
    loop: "wave-right",
    anim: "fadeInTopLeft",
    delay: 5,
    dur: 3,
  },
  {
    file: "corner-tr-big.png",
    h: "right",
    v: "top",
    x: -5,
    y: -10,
    w: 55,
    loop: "wave-left",
    anim: "fadeInTopRight",
    delay: 4,
    dur: 3,
  },
  {
    file: "corner-tr-small.png",
    h: "right",
    v: "top",
    x: -2,
    y: 13,
    w: 35,
    loop: "wave-left",
    anim: "fadeInTopRight",
    delay: 5,
    dur: 3,
  },
  { file: "center-flower.png", h: "center", v: "bottom", x: 0, y: 25, w: 30 }, // referensi: tanpa animasi masuk
  {
    file: "side-l-mid.png",
    h: "left",
    v: "bottom",
    x: -5,
    y: 30,
    w: 50,
    rot: 5,
    loop: "wave-left",
    loopDur: 2.5,
    anim: "fadeInLeft",
    delay: 4,
    dur: 3,
  },
  {
    file: "side-r-mid.png",
    h: "right",
    v: "bottom",
    x: -5,
    y: 30,
    w: 50,
    rot: 5,
    loop: "wave-right",
    loopDur: 2.5,
    anim: "fadeInRight",
    delay: 4,
    dur: 3,
  },
  { file: "flyer.png", h: "left", v: "top", x: 0, y: 70, w: 30, loop: "fly" },
  {
    file: "bottom-l-2.png",
    h: "left",
    v: "bottom",
    x: -5,
    y: 9,
    w: 50,
    rot: 5,
    loop: "wave-left",
    loopDur: 2.1,
    anim: "fadeInUp",
    delay: 3,
    dur: 3,
  },
  {
    file: "bottom-r-2.png",
    h: "right",
    v: "bottom",
    x: -5,
    y: 9,
    w: 50,
    rot: 5,
    loop: "wave-right",
    loopDur: 2.1,
    anim: "fadeInUp",
    delay: 3,
    dur: 3,
  },
  {
    file: "bottom-l-1.png",
    h: "left",
    v: "bottom",
    x: -10,
    y: -1.5,
    w: 50,
    rot: 5,
    loop: "wave-left",
    loopDur: 1.8,
    anim: "fadeInUp",
    delay: 2,
    dur: 3,
  },
  {
    file: "bottom-r-1.png",
    h: "right",
    v: "bottom",
    x: -10,
    y: -1.5,
    w: 50,
    rot: 5,
    loop: "wave-right",
    loopDur: 1.8,
    anim: "fadeInUp",
    delay: 2,
    dur: 3,
  },
  {
    file: "bottom-l-3.png",
    h: "left",
    v: "bottom",
    x: 12,
    y: -1.5,
    w: 35,
    rot: 5,
    loop: "wave-left",
    loopDur: 2.5,
    anim: "fadeInUp",
    delay: 1,
    dur: 3,
  },
  {
    file: "bottom-r-3.png",
    h: "right",
    v: "bottom",
    x: 12,
    y: -1.5,
    w: 35,
    rot: 5,
    loop: "wave-right",
    loopDur: 2.5,
    anim: "fadeInUp",
    delay: 1,
    dur: 3,
  },
  {
    file: "bottom-center.png",
    h: "center",
    v: "bottom",
    x: 0,
    y: -1,
    w: 35,
    anim: "fadeInUp",
    delay: 5,
    dur: 3,
  },
];
// `only` (opsional) = daftar nama file dekorasi yang dipakai halaman itu; kosong = semua dekorasi tema.
// Tiap halaman memanggil sendiri → tiap halaman punya salinan dekorasi sendiri (bisa beda dari halaman lain).
// `entrance` = true → dekorasi memakai animasi masuk + delay bertingkat (hanya halaman Salam); false → langsung tampil (goyangan loop tetap).
export const softDecorLayers = (only = null, entrance = false) =>
  SOFT_DECOR.filter((d) => !only || only.includes(d.file)).map(
    ({ file, ...o }) => {
      if (!entrance) {
        delete o.anim;
        delete o.delay;
        delete o.dur;
      }
      return newLayerElement({ src: themeAsset(file), front: true, ...o });
    },
  );

// ── Teks default tema: SETIAP teks berdiri sendiri (tidak terhubung ke data undangan / teks lain).
// Langsung terisi contoh yang rapi, tinggal diklik lalu diganti. Hanya {{nama_tamu}} yang tetap token,
// karena itu nama tamu dari link (?to=Nama) — bukan teks yang diketik pemilik undangan.
export const DEFAULT_TEXT = {
  weddingSub: "The Wedding Of",
  openingDate: "19 . 12 . 26",
  saveTheDateUrl:
    "https://calendar.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+Anindya+%26+Raka&dates=20261219/20261220",
  nama1: "Anindya",
  nama2: "Raka",
  weddingAmpersand: "&",
  kepadaYth: "Kepada Yth;\nBapak/Ibu/Saudara/i",
  openingBtnText: "Open Invitation",
  quotesText:
    "Dan kini, dua hati yang berbeda memilih untuk berjalan bersama dalam satu tujuan, saling menggenggam di setiap suka dan duka.",
  quotesSource: "Kisah Kami",
  brideFull: "Anindya Putri Maharani",
  brideOrangTua: "Putri dari Bapak Hendra Wijaya\n& Ibu Sri Lestari",
  groomFull: "Raka Aditya Pratama",
  groomOrangTua: "Putra dari Bapak Bambang Santoso\n& Ibu Dewi Anggraini",
  tanggalAkad: "Sabtu, 19 Desember 2026",
  waktuAkad: "08.00 WIB - Selesai",
  lokasiAkad: "Gedung Serbaguna Mawar",
  alamatAkad: "Jl. Melati No. 12, Kelurahan Mawar, Kota Contoh",
  tanggalResepsi: "Sabtu, 19 Desember 2026",
  waktuResepsi: "11.00 WIB - 14.00 WIB",
  lokasiResepsi: "Gedung Serbaguna Mawar",
  alamatResepsi: "Jl. Melati No. 12, Kelurahan Mawar, Kota Contoh",
  giftDesc:
    "Doa restu Anda adalah hadiah terindah bagi kami. Jika berkenan memberi tanda kasih, dapat melalui:",
  penutupDesc:
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.",
  penutupHormat: "Hormat kami,",
  penutupAmpersand: "&",
};

// Lepas semua token {{field}} (kecuali {{nama_tamu}}) dari halaman yang sudah ada menjadi teks biasa.
// Isinya diambil dari data undangan kalau sudah pernah diisi, kalau kosong pakai teks default.
// Tata letak & dekorasi tidak disentuh. Aman dipanggil berulang (tidak ada token → tidak berubah).
export function unlinkTokens(pages, data = {}) {
  const re = /\{\{\s*(\w+)\s*(?:\|([^}]*))?\}\}/g;
  const swap = (txt) =>
    String(txt ?? "").replace(re, (m, key, fallback) => {
      if (key === "nama_tamu") return m;
      const v = data?.[key];
      if (v !== undefined && v !== null && String(v).trim() !== "")
        return String(v);
      if (DEFAULT_TEXT[key] !== undefined) return DEFAULT_TEXT[key];
      return fallback !== undefined ? fallback : "";
    });
  (pages || []).forEach((pg) =>
    (pg.elements || []).forEach((el) => {
      if (el.type === "text") el.text = swap(el.text);
      else if (el.type === "button") el.label = swap(el.label);
    }),
  );
  return pages;
}

// Halaman bawaan tema: setiap teks berdiri sendiri dan langsung terisi contoh (lihat DEFAULT_TEXT) —
// tidak ada teks yang terhubung ke teks lain. Hanya slot foto yang terikat ke field data (bind) dan
// {{nama_tamu}} (nama tamu dari link).
// ── Panel bawaan tema: satu-satunya sumber. Halaman bawaan DAN semua template "Tambah Halaman" mengikuti ini.
// Tema dengan panel lengkung (Soft Romance) → shape "arch". Tema tanpa panel → ganti shape jadi "none"
// (halaman bawaan & semua template otomatis tanpa panel).
export const THEME_PANEL = {
  shape: "arch",
  color: "#fff1db",
  alpha: 0.3,
  border: "#b76b78",
  borderW: 1.5,
};

export function buildDefaultPages() {
  const dark = "#4a3a3a";
  const accent = "#b76b78";
  const script = PAGE_FONTS[0].value; // Great Vibes (untuk "&")
  const display = PAGE_FONTS[1].value; // Cormorant Garamond (nama mempelai)
  const sans = PAGE_FONTS[7].value; // Work Sans (teks umum)
  const T = (text, o = {}) =>
    newTextElement({ text, font: sans, color: dark, ...o });
  const N = (text, o = {}) =>
    T(text, { font: display, size: 40, color: accent, ...o });
  // DESAIN TIAP HALAMAN berdiri sendiri: latar (warna/foto), panel, dan dekorasi ditentukan per halaman.
  // Tidak ada desain yang dipaksakan ke seluruh halaman — halaman baru bisa memakai latar/panel/dekorasi berbeda
  // dengan mengisi `design` di pemanggilan page(...) (mis. { bgColor, bgImage, panel: { shape: "none" }, decor: ["flyer.png"] }).
  // decor: null = semua dekorasi tema, [] = tanpa dekorasi, ["file.png", ...] = hanya yang dipilih.
  // decorAnim: true = dekorasi muncul dengan animasi masuk + delay (default: langsung tampil).
  const BASE_DESIGN = {
    bgColor: "#efe6d8",
    bgImage: themeAsset(THEME_FILES.bgPage),
    panel: { ...THEME_PANEL },
    decor: null,
  };
  const page = (name, elements, design = {}) => {
    const d = { ...BASE_DESIGN, ...design };
    return {
      id: newPageId(),
      name,
      visible: true,
      bg: { color: d.bgColor, image: d.bgImage },
      panel: { ...d.panel },
      elements: [
        ...staggerAnim(elements),
        ...softDecorLayers(d.decor, !!d.decorAnim),
      ],
    };
  };
  const PHOTO = (bind, o = {}) =>
    newImageElement({
      bind,
      shape: "oval",
      w: 170,
      h: 220,
      frame: "none",
      ...o,
    });
  const BTN = (label, bindUrl, o = {}) =>
    newButtonElement({
      label,
      action: "link",
      bindUrl,
      bg: accent,
      mt: 14,
      ...o,
    });

  const D = DEFAULT_TEXT;
  return [
    // OPENING (cover): desain asli (flamingo + teratai), TANPA animasi masuk.
    page(
      "Opening",
      [
        T(D.weddingSub, { size: 14.4 }),
        N(D.nama1, { size: 60, mt: 14 }),
        T(D.weddingAmpersand, { font: script, size: 24, color: accent }),
        N(D.nama2, { size: 60 }),
        T(D.kepadaYth, { size: 14, mt: 28 }),
        T("{{nama_tamu}}", { size: 16, bold: true, color: accent, mt: 4 }),
        newButtonElement({
          label: D.openingBtnText,
          action: "next",
          bg: accent,
          mt: 18,
        }),
      ],
      { bgImage: themeAsset(THEME_FILES.bgCover) },
    ), // desain cover sendiri

    // SALAM (halaman ke-2): foto lengkung + nama + tanggal + Save the Date. SATU-SATUNYA halaman dengan animasi masuk:
    // dekorasi muncul bertingkat (sakura, flamingo, teratai — delay 1-5 dtk) dan isi muncul zoom-in setelah delay 3 dtk,
    // mengikuti desain referensi.
    page(
      "Salam",
      [
        PHOTO("fotoCouple", {
          shape: "arch",
          w: 272,
          h: 310,
          anim: "zoomIn",
          delay: 3,
          dur: 3,
        }),
        T(D.weddingSub.toUpperCase(), {
          size: 14.4,
          mt: 14,
          anim: "zoomIn",
          delay: 3,
          dur: 3,
        }),
        N(`${D.nama1} ${D.weddingAmpersand} ${D.nama2}`, {
          size: 34,
          mt: 4,
          anim: "zoomIn",
          delay: 3,
          dur: 3,
        }),
        T(D.openingDate, {
          font: display,
          size: 14.4,
          anim: "zoomIn",
          delay: 3,
          dur: 3,
        }),
        newButtonElement({
          label: "Save the Date",
          action: "link",
          url: D.saveTheDateUrl,
          bg: accent,
          mt: 8,
          anim: "zoomIn",
          delay: 3,
          dur: 2,
        }),
      ],
      {
        panel: {
          ...BASE_DESIGN.panel,
          alpha: 0.35,
          borderW: 2,
          lock: true,
          anim: "zoomIn",
          delay: 3,
          dur: 3,
        },
        decorAnim: true,
      },
    ), // panel lengkung ikut muncul zoom-in (anim/delay/dur di panel)

    page("Quotes", [
      PHOTO("fotoCouple", { w: 190, h: 250 }), // polos, tanpa bingkai emas
      T(D.quotesText, { size: 13.5, mt: 18 }),
      T(D.quotesSource, { size: 17, mt: 14 }),
    ]),

    page("Mempelai", [
      PHOTO("fotoBride"),
      N(D.brideFull, { size: 30, mt: 12 }),
      T(D.brideOrangTua, { size: 13, mt: 4 }),
      newInstagramElement({ bindUrl: "instagramBride", bg: accent, mt: 8 }),
      T(D.weddingAmpersand, { font: script, size: 26, color: accent, mt: 10 }),
      PHOTO("fotoGroom", { mt: 8 }),
      N(D.groomFull, { size: 30, mt: 12 }),
      T(D.groomOrangTua, { size: 13, mt: 4 }),
      newInstagramElement({ bindUrl: "instagramGroom", bg: accent, mt: 8 }),
    ]),

    page("Acara", [
      N("Akad Nikah", { size: 30 }),
      T(D.tanggalAkad, { size: 14, mt: 6 }),
      T(D.waktuAkad, { size: 14 }),
      T(D.lokasiAkad, { size: 14, bold: true, mt: 4 }),
      T(D.alamatAkad, { size: 13 }),
      BTN("Lihat Lokasi", "mapsAkad"),
      N("Resepsi", { size: 30, mt: 28 }),
      T(D.tanggalResepsi, { size: 14, mt: 6 }),
      T(D.waktuResepsi, { size: 14 }),
      T(D.lokasiResepsi, { size: 14, bold: true, mt: 4 }),
      T(D.alamatResepsi, { size: 13 }),
      BTN("Lihat Lokasi", "mapsResepsi"),
    ]),

    {
      ...page("Lokasi", [
        N("Lokasi Acara", { size: 32 }),
        newMapElement({ address: "Tugu Monas, Jakarta", mt: 16 }),
        T(D.lokasiResepsi, { size: 15, bold: true, mt: 10 }),
        T(D.alamatResepsi, { size: 13, mt: 4 }),
        newMapButtonElement({ bg: accent }),
      ]),
      icon: "map-pin",
    },

    {
      ...page("Galeri", [
        N("Galeri Foto", { size: 32 }),
        newGalleryElement({ preset: "mosaic6", frame: "round", mt: 16 }),
      ]),
      icon: "images",
    },

    page("RSVP", [
      N("Konfirmasi Kehadiran", { size: 32 }),
      T("Mohon konfirmasi kehadiran Anda untuk membantu persiapan kami.", {
        size: 13.5,
        mt: 8,
      }),
      newRsvpElement({ bg: accent, color: dark, mt: 14 }),
    ]),

    {
      ...page(
        "Gift",
        [
          N("Wedding Gift", { size: 30 }),
          T(D.giftDesc, { size: 13, mt: 8 }),
          newGiftCardElement({
            style: "rose",
            bank: "BANK BCA",
            number: "1234567890",
            holder: "a.n. Anindya Putri",
            w: 84,
            mt: 18,
          }),
          newGiftCardElement({
            style: "gold",
            bank: "BANK MANDIRI",
            number: "0987654321",
            holder: "a.n. Raka Aditya",
            w: 84,
            mt: 12,
          }),
        ],
        { panel: { ...BASE_DESIGN.panel, square: true } },
      ),
      icon: "gift",
    }, // panel persegi (tidak melengkung)

    page("Penutup", [
      T(D.penutupDesc, { size: 14 }),
      T(D.penutupHormat, { size: 13, mt: 24 }),
      N(`${D.nama1} ${D.penutupAmpersand} ${D.nama2}`, { size: 36, mt: 6 }),
    ]),
  ];
}

// Samakan animasi undangan lama dengan SOFT_DECOR & halaman Opening bawaan (posisi/teks/foto yang sudah diedit tidak diubah).
export function refreshAnimations(pages) {
  const fresh = buildDefaultPages();
  const pick = (el, src) => ({
    anim: src.anim || "",
    delay: src.delay || 0,
    dur: src.dur || 1,
  });
  (pages || []).forEach((pg) =>
    (pg.elements || []).forEach((el) => {
      if (el.type !== "layer") return;
      const d = SOFT_DECOR.find((x) => themeAsset(x.file) === el.src);
      if (d)
        Object.assign(el, {
          ...pick(el, d),
          loop: d.loop || "",
          loopDur: d.loopDur || 0,
          rot: d.rot || 0,
        });
    }),
  );
  const cur = pages?.[0];
  if (cur?.name === "Opening") {
    const a = cur.elements.filter((e) => e.type !== "layer");
    const b = fresh[0].elements.filter((e) => e.type !== "layer");
    if (a.length === b.length)
      a.forEach((el, i) => {
        if (el.type === b[i].type) Object.assign(el, pick(el, b[i]));
      });
  }
  return pages;
}

// Undangan lama: foto di halaman Quotes yang masih memakai bingkai emas ("ornate") dibuat polos (SEKALI, saat naik ke versi 7).
export function plainQuoteFrames(pages) {
  (pages || []).forEach((pg) => {
    if (
      String(pg?.name || "")
        .trim()
        .toLowerCase() !== "quotes"
    )
      return;
    (pg.elements || []).forEach((el) => {
      if (el.type === "image" && el.frame === "ornate" && !el.frameUrl)
        el.frame = "none";
    });
  });
  return pages;
}

// Halaman RSVP saja (dipakai untuk menambahkan RSVP ke undangan lama yang belum punya).
export const buildRsvpPage = () =>
  buildDefaultPages().find((p) => p.name === "RSVP");
// Halaman Gift saja (ditambahkan ke undangan lama yang belum punya kartu gift).
export const buildGiftPage = () =>
  buildDefaultPages().find((p) => p.name === "Gift");

// Ganti token {{field}} / {{field|teks cadangan}} dengan data undangan (teks biasa, tidak pernah jadi HTML).
// Contoh: {{nama1}}, {{weddingSub|The Wedding Of}}, {{nama_tamu}}
export function applyTokens(text, vars = {}) {
  return String(text ?? "").replace(
    /\{\{\s*(\w+)\s*(?:\|([^}]*))?\}\}/g,
    (m, key, fallback) => {
      const v = vars[key];
      if (v !== undefined && v !== null && String(v).trim() !== "")
        return String(v);
      if (fallback !== undefined) return fallback;
      return key === "nama_tamu" ? "Nama Tamu" : "";
    },
  );
}
// Kalau teks HANYA satu token ({{nama1}}), kembalikan nama field-nya → bisa diedit langsung ke data undangan.
export function tokenKey(text) {
  const m = /^\s*\{\{\s*(\w+)\s*(?:\|[^}]*)?\}\}\s*$/.exec(String(text ?? ""));
  return m ? m[1] : "";
}
// ── Nama tamu: {{nama_tamu}} atau {{nama_tamu|teks contoh}} ──
// Teks "contoh" (setelah tanda |) bisa diedit seperti teks biasa. Variabelnya tetap ada di belakang layar:
// tamu yang membuka link / nama tamu yang diisi di data undangan akan menggantikannya otomatis.
const GUEST_RE = /^\s*\{\{\s*nama_tamu\s*(?:\|([^}]*))?\}\}\s*$/;
export const isGuestText = (text) => GUEST_RE.test(String(text ?? ""));
export function guestSample(text) {
  const m = GUEST_RE.exec(String(text ?? ""));
  return m && m[1] !== undefined ? m[1] : "Nama Tamu";
}
export function guestText(sample) {
  const t = String(sample ?? "").replace(/[{}]/g, "");
  return t.trim() ? `{{nama_tamu|${t}}}` : "{{nama_tamu}}"; // dikosongkan → kembali ke contoh bawaan
}
export const hasToken = (text) => /\{\{\s*\w+/.test(String(text ?? ""));

// Undangan yang SUDAH tersimpan (tanpa animasi / masih animasi bawaan lama fadeInUp) → diberi animasi bawaan baru, SEKALI.
// Animasi yang diatur sendiri oleh pengguna (selain fadeInUp bawaan lama) tidak diubah. Halaman Gift → panel persegi.
export function upgradeDefaultAnimations(pages) {
  (pages || []).forEach((pg) => {
    const els = (pg.elements || []).filter((e) => e && e.type !== "layer");
    els.forEach((e) => {
      const old =
        !e.anim ||
        (e.type === "gallery" && e.anim === "fadeIn") ||
        (e.anim === "fadeInUp" &&
          !Number(e.delay) &&
          ["text", "image", "button"].includes(e.type));
      if (old && TYPE_DEFAULT_ANIM[e.type]) {
        e.anim = TYPE_DEFAULT_ANIM[e.type];
        e.delay = 0;
      }
    });
    staggerAnim(els);
    if (pg.panel?.shape === "arch" && els.some((e) => e.type === "giftcard"))
      pg.panel.square = true;
  });
  return pages;
}
