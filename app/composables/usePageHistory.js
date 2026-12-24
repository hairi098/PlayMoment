// composables/usePageHistory.js
// Riwayat desain (Urungkan / Ulangi) untuk editor halaman.
// Yang direkam: store.sectionContents.pages (semua halaman + elemen). Perubahan beruntun (geser, ketik,
// slider) digabung jadi SATU langkah lewat debounce, jadi satu ketukan Urungkan = satu aksi utuh.
// State-nya satu untuk seluruh editor (modul-level) → bar di topbar & di semua layar edit memakai riwayat yang sama.
import { ref, computed, watch, nextTick, effectScope } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";

const MAX_STEPS = 60;
const DEBOUNCE_MS = 400;

const undoStack = ref([]); // snapshot (string JSON) SEBELUM tiap langkah
const redoStack = ref([]);
const dirty = ref(false); // ada perubahan yang belum dicatat (masih dalam jeda debounce)

let current = ""; // snapshot terakhir yang sudah dicatat
let burstBase = ""; // snapshot sebelum rentetan perubahan dimulai
let timer = null;
let scope = null;
let storeRef = null;

const snap = () => JSON.stringify(storeRef?.sectionContents?.pages ?? null);

// Samakan `t` (objek reaktif di store) dengan `s` (data hasil parse) TANPA mengganti objek yang masih ada:
// elemen dicocokkan lewat `id`, sehingga layar edit yang sedang memegang elemen itu tidak kehilangan referensi.
function sync(t, s) {
  if (Array.isArray(s)) {
    if (!Array.isArray(t)) return s;
    const pool = new Map();
    t.forEach((x) => { if (x && typeof x === "object" && x.id != null) pool.set(x.id, x); });
    const out = s.map((sv, i) => {
      if (sv && typeof sv === "object") {
        const tv = sv.id != null ? pool.get(sv.id) : t[i];
        if (tv && typeof tv === "object") return sync(tv, sv);
      }
      return sv;
    });
    const same = out.length === t.length && out.every((x, i) => x === t[i]);
    if (!same) t.splice(0, t.length, ...out);
    return t;
  }
  if (s && typeof s === "object") {
    if (!t || typeof t !== "object" || Array.isArray(t)) return s;
    for (const k of Object.keys(t)) if (!(k in s)) delete t[k];
    for (const k of Object.keys(s)) {
      const v = sync(t[k], s[k]);
      if (t[k] !== v) t[k] = v;
    }
    return t;
  }
  return s;
}

function apply(str) {
  const data = JSON.parse(str);
  const cur = storeRef.sectionContents.pages;
  const next = sync(cur, data);
  if (next !== cur) storeRef.sectionContents.pages = next;
  current = snap(); // pakai hasil serialisasi ulang supaya urutan key tidak memicu langkah palsu
}

function commit() {
  timer = null;
  dirty.value = false;
  const s = snap();
  if (!current) { current = s; return; }
  if (s === current) return;
  undoStack.value = [...undoStack.value.slice(-(MAX_STEPS - 1)), burstBase || current];
  redoStack.value = [];
  current = s;
}

function flush() {
  if (timer) { clearTimeout(timer); commit(); return; }
  // perubahan yang baru terjadi & watcher belum sempat jalan → catat sekarang
  if (snap() !== current) { burstBase = current; commit(); }
}

function onPagesChange() {
  if (!timer) burstBase = current;
  clearTimeout(timer);
  timer = setTimeout(commit, DEBOUNCE_MS);
  if (snap() !== current) dirty.value = true;
}

function resetHistory() {
  clearTimeout(timer);
  timer = null;
  dirty.value = false;
  undoStack.value = [];
  redoStack.value = [];
  current = snap();
  burstBase = current;
}

function ensureWatcher() {
  if (scope) return;
  storeRef = useUndanganStore();
  scope = effectScope(true); // terpisah dari komponen pemanggil → tidak ikut mati saat layar edit ditutup
  scope.run(() => {
    resetHistory();
    watch(() => storeRef.sectionContents.pages, onPagesChange, { deep: true });
    watch(() => storeRef.editorId, resetHistory); // ganti undangan → riwayat mulai bersih
  });
}

function undo() {
  flush();
  if (!undoStack.value.length) return false;
  const prev = undoStack.value[undoStack.value.length - 1];
  undoStack.value = undoStack.value.slice(0, -1);
  redoStack.value = [...redoStack.value, current];
  apply(prev);
  return true;
}

function redo() {
  flush();
  if (!redoStack.value.length) return false;
  const next = redoStack.value[redoStack.value.length - 1];
  redoStack.value = redoStack.value.slice(0, -1);
  undoStack.value = [...undoStack.value, current];
  apply(next);
  return true;
}

export function usePageHistory() {
  ensureWatcher();
  return {
    canUndo: computed(() => undoStack.value.length > 0 || dirty.value),
    canRedo: computed(() => redoStack.value.length > 0),
    undo,
    redo,
    resetHistory
  };
}
