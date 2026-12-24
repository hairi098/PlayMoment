// composables/useAdminSettings.js
// Satu sumber data untuk pengaturan admin. Dipakai halaman /admin/pengaturan
// DAN layout admin, jadi perubahan di sini langsung berlaku di seluruh panel
// (notifikasi, interval cek pesanan, auto-logout, tampilan ringkas, warna avatar).
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useNotify } from "~/composables/useNotify";

const KEY = "admin-settings";
const LOG_KEY = "admin-activity-log";
const MAX_LOG = 40;

export const AVATAR_COLORS = [
  "#7ecec4",
  "#f6ad55",
  "#b794f4",
  "#68d391",
  "#fc8181",
  "#4299e1",
];
export const POLL_OPTIONS = [
  { v: 30, l: "30 detik" },
  { v: 60, l: "1 menit" },
  { v: 120, l: "2 menit" },
  { v: 300, l: "5 menit" },
];
export const IDLE_OPTIONS = [
  { v: 0, l: "Tidak pernah" },
  { v: 15, l: "15 menit" },
  { v: 30, l: "30 menit" },
  { v: 60, l: "1 jam" },
  { v: 120, l: "2 jam" },
];

export const defaultSettings = () => ({
  v: 2,
  updatedAt: "",
  profil: { hp: "", avatar: AVATAR_COLORS[0] },
  bisnis: {
    nama: "NamaBrand",
    tagline: "Undangan Digital Terbaik",
    email: "info@brand.com",
    wa: "6281200000001",
    alamat: "Jl. Contoh No. 1",
    website: "",
    instagram: "",
    jam: "",
  },
  notif: {
    pesananBaru: true,
    pesananSelesai: true,
    akunBaru: false,
    pesananBatal: true,
    emailSummary: false,
    suara: false,
    desktop: false,
  },
  sistem: { pollDetik: 60, idleMenit: 0, ringkas: false, hemat: false },
});

const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);

// Salin hanya key yang dikenal & bertipe sama → aman untuk data lama / hasil impor
function mergeKnown(base, src) {
  if (!isObj(src)) return base;
  for (const k of Object.keys(base)) {
    if (!(k in src)) continue;
    if (isObj(base[k])) mergeKnown(base[k], src[k]);
    else if (typeof src[k] === typeof base[k]) base[k] = src[k];
  }
  return base;
}

// ── state bersama (satu instance untuk seluruh aplikasi) ──
const settings = ref(defaultSettings());
const log = ref([]);
let loaded = false;
let listening = false;

const readJson = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const readLog = () => {
  const l = readJson(LOG_KEY);
  return Array.isArray(l) ? l.filter(isObj).slice(0, MAX_LOG) : [];
};

function ensureLoaded() {
  if (!import.meta.client || loaded) return;
  loaded = true;
  // Format lama ({profil:{nama,email,hp}, bisnis, notif}) ikut termigrasi: key yang tidak dikenal diabaikan
  settings.value = mergeKnown(defaultSettings(), readJson(KEY));
  log.value = readLog();
  if (!listening) {
    listening = true;
    // Sinkron antar tab: ubah di satu tab, tab admin lain ikut berubah
    window.addEventListener("storage", (e) => {
      if (e.key === KEY)
        settings.value = mergeKnown(defaultSettings(), readJson(KEY));
      else if (e.key === LOG_KEY) log.value = readLog();
    });
  }
}

function persist() {
  settings.value.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(KEY, JSON.stringify(settings.value));
    return true;
  } catch {
    return false;
  }
}

/** Ubah satu bagian pengaturan lalu simpan. Mengembalikan false bila browser menolak menyimpan. */
function update(section, patch) {
  if (!isObj(settings.value[section])) return false;
  Object.assign(settings.value[section], patch);
  return persist();
}

function resetAll() {
  settings.value = defaultSettings();
  return persist();
}

function exportJson() {
  return JSON.stringify(
    {
      app: "Playmoment-admin",
      v: 2,
      exportedAt: new Date().toISOString(),
      settings: settings.value,
    },
    null,
    2,
  );
}

function importJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, message: "File bukan JSON yang valid." };
  }
  const src = data?.app === "Playmoment-admin" ? data.settings : null;
  if (!isObj(src))
    return { ok: false, message: "File ini bukan cadangan pengaturan admin." };
  settings.value = mergeKnown(defaultSettings(), src);
  return persist()
    ? { ok: true }
    : { ok: false, message: "Browser menolak menyimpan data." };
}

function addLog(area, msg) {
  log.value = [
    { t: new Date().toISOString(), a: area, m: msg },
    ...log.value,
  ].slice(0, MAX_LOG);
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(log.value));
  } catch {
    /* abaikan */
  }
}
function clearLog() {
  log.value = [];
  try {
    localStorage.removeItem(LOG_KEY);
  } catch {
    /* abaikan */
  }
}

function storageBytes() {
  try {
    return (
      (localStorage.getItem(KEY) || "").length +
      (localStorage.getItem(LOG_KEY) || "").length
    );
  } catch {
    return 0;
  }
}

// ── Notifikasi admin ──
export function adminBeep() {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ctx = new C();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.36);
    o.onended = () => ctx.close();
  } catch {
    /* abaikan */
  }
}

const desktopSupported = () => import.meta.client && "Notification" in window;

async function requestDesktop() {
  if (!desktopSupported()) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  try {
    return (await Notification.requestPermission()) === "granted";
  } catch {
    return false;
  }
}

/** Toast di dalam aplikasi + suara + notifikasi browser — sesuai pilihan di Pengaturan → Notifikasi. */
function adminNotify(title, desc) {
  useNotify().info(title, { description: desc });
  const n = settings.value.notif;
  if (n.suara) adminBeep();
  if (
    n.desktop &&
    desktopSupported() &&
    Notification.permission === "granted" &&
    document.hidden
  ) {
    try {
      new Notification(title, {
        body: desc || "PlayMoment Admin",
        icon: "/Playmoment/logo-white.png",
      });
    } catch {
      /* abaikan */
    }
  }
}

export function useAdminSettings() {
  return {
    settings,
    log,
    ensureLoaded,
    update,
    resetAll,
    exportJson,
    importJson,
    addLog,
    clearLog,
    storageBytes,
    requestDesktop,
    desktopSupported,
    adminNotify,
    AVATAR_COLORS,
    POLL_OPTIONS,
    IDLE_OPTIONS,
  };
}

/** Logout otomatis bila admin tidak aktif (menit diatur di Pengaturan → Keamanan). Peringatan 1 menit sebelumnya. */
export function useAdminIdle(onTimeout) {
  let last = Date.now();
  let warned = false;
  let timer = null;
  const events = [
    "pointerdown",
    "pointermove",
    "keydown",
    "scroll",
    "touchstart",
  ];
  const bump = () => {
    last = Date.now();
    warned = false;
  };
  const tick = () => {
    const m = settings.value.sistem.idleMenit;
    if (!m) return;
    const idle = Date.now() - last;
    const limit = m * 60000;
    if (idle >= limit) {
      clearInterval(timer);
      useNotify().info("Logout otomatis karena tidak ada aktivitas");
      onTimeout();
    } else if (!warned && limit - idle <= 60000) {
      warned = true;
      useNotify().warning("Logout otomatis dalam 1 menit", {
        description: "Gerakkan mouse atau ketuk layar untuk tetap masuk.",
      });
    }
  };
  onMounted(() => {
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    timer = setInterval(tick, 15000);
  });
  onBeforeUnmount(() => {
    events.forEach((e) => window.removeEventListener(e, bump));
    clearInterval(timer);
  });
}
