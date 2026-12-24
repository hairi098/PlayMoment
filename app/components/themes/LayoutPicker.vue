<script setup lang="ts">
import { ref, reactive, computed, nextTick, watch } from "vue";
import { useElementSize, useIntersectionObserver } from "@vueuse/core";
import { PAGE_STAGE } from "~/utils/page-defaults";
import { plainPage } from "~/utils/section-templates";
import PageStage from "~/components/themes/PageStage.vue";
import SectionGallery from "~/components/themes/SectionGallery.vue";
import { useUndanganStore } from "@/stores/useUndanganStore";
// Pemilih layout (kartu + mini preview) — dipakai di semua modal section Tema 1 (mode editor)
const props = defineProps<{
  options: {
    key: string;
    label: string;
    kind?: string;
    icon?: string;
    category?: string;
  }[];
  modelValue: string;
  title?: string;
  // Mode template (sama seperti "Tambah Halaman"): daftar template dari katalog, thumbnail = halaman polos (PageStage)
  templates?: {
    key: string;
    label: string;
    category?: string;
    build: () => any;
  }[];
  section?: string;
  // Mode galeri (tampilan daftar): thumbnail = tampilan galeri asli dengan foto undangan, bukan ikon kotak
  galleryUrls?: string[];
}>();
const emit = defineEmits<{ (e: "update:modelValue", v: string): void }>();
const store = useUndanganStore();
const tplMode = computed(() => !!props.templates?.length);
const open = ref(false);
const loading = ref(false);
const root = ref<HTMLElement | null>(null);
const gridEl = ref<HTMLElement | null>(null);
const { width: gridW } = useElementSize(gridEl);

// Snapshot HTML asli modal untuk tiap layout (dirender apa adanya, bukan mockup)
const shots = reactive<Record<string, string>>({});
const boxW = ref(400);
const cssVars = reactive<Record<string, string>>({});

const GAP = 14; // sama dengan PageLayoutPicker (Tambah Halaman): selalu 2 kolom
const thumbW = computed(() => {
  const w = gridW.value || 360;
  return Math.min(280, Math.max(110, Math.floor((w - GAP) / 2)));
});
const scale = computed(() => thumbW.value / boxW.value);
const thumbH = computed(() => Math.round(thumbW.value * (640 / 360))); // rasio halaman sama seperti Tambah Halaman (PAGE_STAGE 360x640)

// Filter kategori (opsional): hanya muncul bila opsi punya field `category`, seperti di Tambah Halaman
const category = ref("");
const list = computed<any[]>(() =>
  tplMode.value ? (props.templates as any[]) : props.options,
);
const categories = computed(() => {
  const out: string[] = [];
  list.value.forEach((o) => {
    if (o.category && !out.includes(o.category)) out.push(o.category);
  });
  return out;
});
const filtered = computed(() =>
  category.value
    ? list.value.filter((o) => o.category === category.value)
    : list.value,
);
// Mode template: render bertahap (8 kartu dulu, sisanya saat di-scroll) supaya ringan
const STEP = 8;
const limit = ref(STEP);
const shownOptions = computed(() =>
  tplMode.value ? filtered.value.slice(0, limit.value) : filtered.value,
);
const hasMore = computed(
  () => tplMode.value && limit.value < filtered.value.length,
);
const sentinel = ref<HTMLElement | null>(null);
const sentinelVisible = ref(false);
useIntersectionObserver(
  sentinel,
  ([e]) => {
    sentinelVisible.value = !!e?.isIntersecting;
  },
  { rootMargin: "300px" },
);
watch(category, () => {
  limit.value = STEP;
});
watch(
  [sentinelVisible, limit, category],
  async () => {
    if (!sentinelVisible.value || !hasMore.value) return;
    await nextTick();
    setTimeout(() => {
      if (sentinelVisible.value && hasMore.value) limit.value += STEP;
    }, 40);
  },
  { flush: "post" },
);
const tplCache = new Map<string, any>();
const tplPage = (o: any) => {
  if (!tplCache.has(o.key)) {
    const pg = plainPage(o, props.section || "", store.undangan);
    pg.elements.forEach((e: any) => {
      if (e.type === "text" && typeof e.text === "string")
        e.text = e.text.replace(/\{\{nama_tamu\}\}/g, "Tamu Undangan");
    });
    tplCache.set(o.key, pg);
  }
  return tplCache.get(o.key);
};
const tplScale = computed(() => thumbW.value / PAGE_STAGE.width);
const GAL_W = 300; // lebar logis tampilan galeri sebelum diskalakan
const galScale = computed(() => thumbW.value / GAL_W);

const current = computed<any>(() =>
  tplMode.value
    ? (props.templates as any[]).find((o) => o.key === props.modelValue) || {
        key: "default",
        label: "Bawaan Tema 1",
      }
    : props.options.find((o) => o.key === props.modelValue) || props.options[0],
);

// Bersihkan HTML hasil salinan: buang elemen interaktif/editor, ganti iframe dengan blok kosong
function clean(html: string): string {
  const doc = new DOMParser().parseFromString(
    `<div id="r">${html}</div>`,
    "text/html",
  );
  const r = doc.getElementById("r") as HTMLElement;
  r.querySelectorAll("iframe").forEach((f) => {
    const ph = doc.createElement("div");
    ph.setAttribute(
      "style",
      "width:100%;height:100%;min-height:120px;background:linear-gradient(135deg,#dcfce7,#bbf7d0)",
    );
    f.replaceWith(ph);
  });
  r.querySelectorAll(
    "script,audio,video,.te-del,.te-add,.te-edit-footer,.tl-picker,.te-hint,.te-pill",
  ).forEach((n) => n.remove());
  r.querySelectorAll(".te-edit,.te-edit-img").forEach((n) =>
    n.classList.remove("te-edit", "te-edit-img"),
  );
  r.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  return r.innerHTML;
}

const wait = () => nextTick().then(() => nextTick());

// Render ulang modal induk dengan tiap layout (hanya microtask, tidak ada repaint),
// salin HTML-nya, lalu kembalikan ke layout semula.
async function capture() {
  const box = root.value?.closest(".cmodal-box") as HTMLElement | null;
  if (!box) return;
  boxW.value = box.offsetWidth || 400;
  const cs = getComputedStyle(box);
  ["--c-tombol", "--c-popup", "--c-efek", "--c-text", "--c-border"].forEach(
    (v) => {
      const val = cs.getPropertyValue(v).trim();
      if (val) cssVars[v] = val;
    },
  );
  const orig = props.modelValue;
  try {
    for (const o of props.options) {
      emit("update:modelValue", o.key);
      await wait();
      shots[o.key] = clean(box.outerHTML);
    }
  } finally {
    emit("update:modelValue", orig);
    await wait();
  }
}

async function openPicker() {
  if (loading.value) return;
  if (tplMode.value) {
    open.value = true;
    return;
  }
  loading.value = true;
  try {
    await capture();
  } catch (e) {
    console.warn("[LayoutPicker] gagal membuat preview", e);
  }
  loading.value = false;
  open.value = true;
}
function pick(k: string) {
  emit("update:modelValue", k);
  open.value = false;
}
// dipakai induk (editor 1): tombol "Layout" langsung membuka modal pilihan ini tanpa lewat tombol "Ganti ›"
defineExpose({ openPicker });

// ── Mini-mockup halaman (viewBox 60x80): menampilkan susunan isi modal tiap layout
const A = "#7ecec4";
const P = "#dbe4ee"; // placeholder foto
const M = "#a5b4c8"; // gunung/ikon foto
const L = "#cbd5e1"; // garis teks
const L2 = "#e2e8f0";
const DK = "#334155";
const wrap = (inner: string) =>
  `<svg viewBox="0 0 60 80" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const line = (x: number, y: number, w: number, c = L, h = 2.4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${c}"/>`;
const head = () => line(20, 5, 20, L, 2.2) + line(14, 9.5, 32, L2, 2);
const photo = (x: number, y: number, w: number, h: number, r = 2) => {
  const px = (f: number) => (x + w * f).toFixed(1);
  const py = (f: number) => (y + h * f).toFixed(1);
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${P}"/>` +
    `<path d="M${px(0.18)} ${py(0.78)} L${px(0.4)} ${py(0.45)} L${px(0.55)} ${py(0.64)} L${px(0.7)} ${py(0.36)} L${px(0.86)} ${py(0.78)}Z" fill="${M}"/>` +
    `<circle cx="${px(0.3)}" cy="${py(0.28)}" r="${Math.max(1, Math.min(w, h) * 0.07).toFixed(1)}" fill="${M}"/>`
  );
};
const avatar = (cx: number, cy: number, r: number) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${P}"/><circle cx="${cx}" cy="${cy - r * 0.2}" r="${(r * 0.32).toFixed(1)}" fill="${M}"/><path d="M${cx - r * 0.6} ${cy + r * 0.8} Q${cx} ${cy + r * 0.1} ${cx + r * 0.6} ${cy + r * 0.8}Z" fill="${M}"/>`;
const card = (x: number, y: number, w: number, h: number, stroke = A) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff" stroke="${stroke}" stroke-width="1.2"/>`;
const btn = (x: number, y: number, w: number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="5" rx="2.5" fill="${A}"/>`;
const KINDS: Record<string, string> = {
  // Mempelai
  "mempelai-default": wrap(
    head() +
      card(5, 14, 50, 30) +
      photo(8, 17, 44, 14) +
      line(18, 34, 24, L, 2.4) +
      line(14, 38.5, 32, L2, 2) +
      card(5, 47, 50, 30) +
      photo(8, 50, 44, 14) +
      line(18, 67, 24, L, 2.4) +
      line(14, 71.5, 32, L2, 2),
  ),
  "mempelai-side": wrap(
    head() +
      line(8, 15, 44, L2, 2) +
      card(4, 21, 24, 52) +
      photo(6, 23, 20, 26) +
      line(8, 53, 16, L, 2.2) +
      line(8, 58, 12, L2, 2) +
      card(32, 21, 24, 52) +
      photo(34, 23, 20, 26) +
      line(36, 53, 16, L, 2.2) +
      line(36, 58, 12, L2, 2),
  ),
  "mempelai-round": wrap(
    head() +
      card(5, 15, 50, 30) +
      avatar(30, 28, 9) +
      line(18, 40, 24, L, 2.4) +
      card(5, 48, 50, 30) +
      avatar(30, 61, 9) +
      line(18, 73, 24, L, 2.4),
  ),
  "mempelai-text": wrap(
    head() +
      card(5, 15, 50, 28) +
      line(16, 22, 28, L, 3) +
      line(12, 29, 36, L2, 2.2) +
      line(14, 34, 32, L2, 2.2) +
      card(5, 47, 50, 28) +
      line(16, 54, 28, L, 3) +
      line(12, 61, 36, L2, 2.2) +
      line(14, 66, 32, L2, 2.2),
  ),
  // Acara
  "acara-default": wrap(
    head() +
      [6, 18, 30, 42]
        .map(
          (x) =>
            `<rect x="${x + 0}" y="14" width="10" height="8" rx="2" fill="${A}"/>`,
        )
        .join("") +
      card(5, 26, 50, 30, L2) +
      line(17, 31, 26, L, 2.6) +
      line(20, 36, 20, A, 1.2) +
      line(12, 41, 36, L2, 2.2) +
      line(12, 46, 30, L2, 2.2) +
      btn(15, 62, 30),
  ),
  "acara-minimal": wrap(
    head() +
      [6, 18, 30, 42]
        .map(
          (x) =>
            `<rect x="${x}" y="14" width="10" height="8" rx="2" fill="${A}"/>`,
        )
        .join("") +
      `<rect x="8" y="28" width="2.5" height="28" rx="1.2" fill="${A}"/>` +
      line(14, 30, 28, L, 2.6) +
      line(14, 36, 36, L2, 2.2) +
      line(14, 42, 30, L2, 2.2) +
      line(14, 48, 34, L2, 2.2) +
      btn(15, 62, 30),
  ),
  "acara-elegan": wrap(
    head() +
      [6, 18, 30, 42]
        .map(
          (x) =>
            `<rect x="${x}" y="14" width="10" height="8" rx="2" fill="${A}"/>`,
        )
        .join("") +
      `<rect x="5" y="26" width="50" height="32" rx="1.5" fill="#fff" stroke="${DK}" stroke-width="1.6"/><rect x="7.5" y="28.5" width="45" height="27" rx="1" fill="none" stroke="${DK}" stroke-width=".8"/>` +
      line(18, 33, 24, L, 2.6) +
      line(22, 38, 16, A, 1.2) +
      line(14, 43, 32, L2, 2.2) +
      line(17, 48, 26, L2, 2.2) +
      btn(15, 64, 30),
  ),
  // Love story
  "lovestory-foto-atas": wrap(
    head() +
      photo(6, 14, 48, 24) +
      line(14, 42, 32, L, 2.6) +
      line(8, 48, 44, L2, 2.2) +
      line(8, 53, 38, L2, 2.2) +
      photo(6, 60, 48, 14),
  ),
  "lovestory-foto-kanan": wrap(
    head() +
      line(6, 18, 26, L, 2.6) +
      line(6, 24, 22, L2, 2.2) +
      line(6, 29, 24, L2, 2.2) +
      photo(36, 14, 18, 22) +
      line(6, 46, 26, L, 2.6) +
      line(6, 52, 22, L2, 2.2) +
      photo(36, 42, 18, 22),
  ),
  "lovestory-foto-kiri": wrap(
    head() +
      photo(6, 14, 18, 22) +
      line(28, 18, 26, L, 2.6) +
      line(28, 24, 22, L2, 2.2) +
      line(28, 29, 24, L2, 2.2) +
      photo(6, 42, 18, 22) +
      line(28, 46, 26, L, 2.6) +
      line(28, 52, 22, L2, 2.2),
  ),
  "lovestory-teks-klasik": wrap(
    head() +
      line(16, 18, 28, A, 1.6) +
      line(12, 24, 36, L, 2.6) +
      line(8, 30, 44, L2, 2.2) +
      line(8, 35, 40, L2, 2.2) +
      line(16, 46, 28, A, 1.6) +
      line(12, 52, 36, L, 2.6) +
      line(8, 58, 44, L2, 2.2) +
      line(8, 63, 38, L2, 2.2),
  ),
  "lovestory-teks-quote": wrap(
    head() +
      `<text x="6" y="34" font-size="22" fill="${A}" font-family="serif">“</text>` +
      line(18, 22, 34, L, 2.6) +
      line(14, 28, 38, L2, 2.2) +
      line(14, 33, 30, L2, 2.2) +
      `<text x="6" y="62" font-size="22" fill="${A}" font-family="serif">“</text>` +
      line(18, 50, 34, L, 2.6) +
      line(14, 56, 38, L2, 2.2) +
      line(14, 61, 30, L2, 2.2),
  ),
  "lovestory-teks-timeline": wrap(
    head() +
      `<line x1="12" y1="19" x2="12" y2="63" stroke="${A}" stroke-width="1.4"/>` +
      `<circle cx="12" cy="19" r="3" fill="${A}"/><circle cx="12" cy="41" r="3" fill="${A}"/><circle cx="12" cy="63" r="3" fill="${A}"/>` +
      line(20, 17, 28, L, 2.6) +
      line(20, 22, 32, L2, 2.2) +
      line(20, 39, 28, L, 2.6) +
      line(20, 44, 32, L2, 2.2) +
      line(20, 61, 28, L, 2.6) +
      line(20, 66, 32, L2, 2.2),
  ),
  // RSVP
  "rsvp-default": wrap(
    head() +
      `<rect x="6" y="14" width="48" height="6" rx="2" fill="#fff" stroke="${L}"/>` +
      btn(6, 23, 48) +
      card(5, 33, 50, 12, L2) +
      avatar(12, 39, 3.5) +
      line(19, 36, 20, L, 2.4) +
      `<rect x="42" y="36.5" width="10" height="4" rx="2" fill="#bbf7d0"/>` +
      card(5, 48, 50, 12, L2) +
      avatar(12, 54, 3.5) +
      line(19, 51, 20, L, 2.4) +
      `<rect x="42" y="51.5" width="10" height="4" rx="2" fill="#fef08a"/>` +
      card(5, 63, 50, 12, L2) +
      avatar(12, 69, 3.5) +
      line(19, 66, 20, L, 2.4) +
      `<rect x="42" y="66.5" width="10" height="4" rx="2" fill="#fecaca"/>`,
  ),
  "rsvp-compact": wrap(
    head() +
      `<rect x="6" y="14" width="48" height="6" rx="2" fill="#fff" stroke="${L}"/>` +
      btn(6, 23, 48) +
      [33, 41, 49, 57, 65]
        .map(
          (y) =>
            `<rect x="5" y="${y}" width="50" height="6.5" rx="1.5" fill="#fff" stroke="${L2}"/>` +
            line(8, y + 2, 20, L, 2.2) +
            `<rect x="42" y="${y + 1.8}" width="10" height="3" rx="1.5" fill="#bbf7d0"/>`,
        )
        .join(""),
  ),
  "rsvp-plain": wrap(
    head() +
      `<rect x="6" y="14" width="48" height="6" rx="2" fill="#fff" stroke="${L}"/>` +
      btn(6, 23, 48) +
      [34, 46, 58, 70]
        .map(
          (y) =>
            line(6, y, 24, L, 2.4) +
            line(6, y + 4.5, 16, L2, 2) +
            `<line x1="6" y1="${y + 9}" x2="54" y2="${y + 9}" stroke="${L2}" stroke-width=".8"/>`,
        )
        .join(""),
  ),
  // Gift
  "gift-default": wrap(
    head() +
      `<rect x="5" y="15" width="50" height="30" rx="4" fill="${DK}"/><rect x="9" y="19" width="10" height="7" rx="1.5" fill="#fbbf24"/>` +
      line(10, 32, 36, "#94a3b8", 2.6) +
      line(10, 38, 20, "#64748b", 2.2) +
      btn(15, 50, 30) +
      `<rect x="5" y="58" width="50" height="18" rx="4" fill="${DK}"/>` +
      line(10, 66, 30, "#94a3b8", 2.4),
  ),
  "gift-flat": wrap(
    head() +
      `<rect x="5" y="15" width="50" height="24" rx="4" fill="#fff" stroke="${A}" stroke-width="1.4"/>` +
      line(10, 21, 20, L, 2.6) +
      line(10, 28, 36, L2, 2.4) +
      line(10, 33, 22, L2, 2.2) +
      `<rect x="5" y="44" width="50" height="24" rx="4" fill="#fff" stroke="${A}" stroke-width="1.4"/>` +
      line(10, 50, 20, L, 2.6) +
      line(10, 57, 36, L2, 2.4) +
      line(10, 62, 22, L2, 2.2) +
      btn(15, 72, 30),
  ),
  "gift-compact": wrap(
    head() +
      [15, 29, 43, 57]
        .map(
          (y) =>
            `<rect x="5" y="${y}" width="50" height="11" rx="3" fill="${DK}"/>` +
            line(9, y + 3, 22, "#94a3b8", 2.2) +
            line(9, y + 7, 30, "#64748b", 2),
        )
        .join(""),
  ),
  // Dresscode
  "dresscode-default": wrap(
    head() +
      card(5, 14, 50, 62, L2) +
      photo(8, 17, 44, 18) +
      line(8, 40, 26, L, 2.8) +
      line(8, 46, 44, L2, 2.2) +
      `<rect x="8" y="53" width="12" height="5" rx="2.5" fill="${L2}"/><rect x="23" y="53" width="12" height="5" rx="2.5" fill="${L2}"/><rect x="38" y="53" width="12" height="5" rx="2.5" fill="${L2}"/>` +
      line(8, 63, 40, L2, 2.2),
  ),
  "dresscode-center": wrap(
    head() +
      card(5, 14, 50, 62, L2) +
      photo(8, 17, 44, 18) +
      line(17, 40, 26, L, 2.8) +
      line(10, 46, 40, L2, 2.2) +
      `<rect x="11" y="53" width="12" height="5" rx="2.5" fill="${L2}"/><rect x="26" y="53" width="12" height="5" rx="2.5" fill="${L2}"/><rect x="41" y="53" width="9" height="5" rx="2.5" fill="${L2}"/>` +
      line(12, 63, 36, L2, 2.2),
  ),
  "dresscode-big": wrap(
    head() +
      card(5, 14, 50, 62, L2) +
      photo(8, 17, 44, 32) +
      line(8, 53, 26, L, 2.8) +
      line(8, 59, 44, L2, 2.2) +
      `<rect x="8" y="65" width="12" height="5" rx="2.5" fill="${L2}"/><rect x="23" y="65" width="12" height="5" rx="2.5" fill="${L2}"/>`,
  ),
  "dresscode-text": wrap(
    head() +
      card(5, 14, 50, 50, L2) +
      line(14, 22, 32, L, 3) +
      line(8, 32, 44, L2, 2.2) +
      `<rect x="8" y="39" width="12" height="5" rx="2.5" fill="${L2}"/><rect x="23" y="39" width="12" height="5" rx="2.5" fill="${L2}"/><rect x="38" y="39" width="12" height="5" rx="2.5" fill="${L2}"/>` +
      line(8, 50, 44, L2, 2.2) +
      line(8, 55, 34, L2, 2.2),
  ),
  // Maps
  "maps-default": wrap(
    head() +
      `<rect x="5" y="15" width="50" height="32" rx="3" fill="#dcfce7"/><path d="M5 35 L25 25 L40 38 L55 28 L55 44 Q55 47 52 47 L8 47 Q5 47 5 44Z" fill="#bbf7d0"/><path d="M30 20 a5 5 0 1 1 0.01 0 L30 33Z" fill="#ef4444"/><circle cx="30" cy="24" r="1.8" fill="#fff"/>` +
      line(14, 53, 32, L, 2.8) +
      line(10, 59, 40, L2, 2.2) +
      btn(15, 68, 30),
  ),
  "maps-tall": wrap(
    head() +
      `<rect x="5" y="15" width="50" height="46" rx="3" fill="#dcfce7"/><path d="M5 45 L25 33 L40 48 L55 36 L55 58 Q55 61 52 61 L8 61 Q5 61 5 58Z" fill="#bbf7d0"/><path d="M30 26 a5 5 0 1 1 0.01 0 L30 39Z" fill="#ef4444"/><circle cx="30" cy="30" r="1.8" fill="#fff"/>` +
      line(14, 66, 32, L, 2.8) +
      btn(15, 72, 30),
  ),
  "maps-compact": wrap(
    head() +
      `<rect x="5" y="15" width="50" height="20" rx="3" fill="#dcfce7"/><path d="M30 18 a4 4 0 1 1 0.01 0 L30 27Z" fill="#ef4444"/>` +
      line(14, 41, 32, L, 2.8) +
      line(10, 47, 40, L2, 2.2) +
      line(10, 52, 34, L2, 2.2) +
      btn(15, 60, 30),
  ),
  // Rundown
  "rundown-default": wrap(
    head() +
      line(12, 14, 36, L2, 2) +
      `<line x1="20" y1="22" x2="20" y2="68" stroke="${A}" stroke-width="1.2"/>` +
      [24, 40, 56]
        .map(
          (y) =>
            line(5, y - 1, 10, L, 2.4) +
            `<circle cx="20" cy="${y}" r="2.6" fill="${A}"/>` +
            line(26, y - 2, 26, L, 2.6) +
            line(26, y + 3, 20, L2, 2),
        )
        .join(""),
  ),
  "rundown-cards": wrap(
    head() +
      line(12, 14, 36, L2, 2) +
      [22, 38, 54]
        .map(
          (y) =>
            card(5, y, 50, 13, A) +
            line(9, y + 3, 10, A, 2.4) +
            line(23, y + 3, 26, L, 2.6) +
            line(23, y + 8, 18, L2, 2),
        )
        .join(""),
  ),
  "rundown-compact": wrap(
    head() +
      line(12, 14, 36, L2, 2) +
      [23, 33, 43, 53, 63]
        .map(
          (y) =>
            line(5, y, 9, L, 2.2) +
            line(19, y, 30, L2, 2.2) +
            `<line x1="5" y1="${y + 6}" x2="55" y2="${y + 6}" stroke="${L2}" stroke-width=".7"/>`,
        )
        .join(""),
  ),
  // Contact
  "contact-default": wrap(
    head() +
      avatar(30, 28, 11) +
      line(19, 44, 22, L, 3) +
      line(22, 50, 16, L2, 2.2) +
      btn(12, 58, 36) +
      btn(12, 66, 36),
  ),
  "contact-side": wrap(
    head() +
      avatar(14, 28, 8) +
      line(26, 24, 26, L, 3) +
      line(26, 30, 18, L2, 2.2) +
      btn(8, 44, 44) +
      btn(8, 52, 44),
  ),
  "contact-text": wrap(
    head() +
      line(17, 24, 26, L, 3.2) +
      line(20, 31, 20, L2, 2.2) +
      btn(12, 42, 36) +
      btn(12, 50, 36),
  ),
  "contact-card": wrap(
    head() +
      card(5, 14, 50, 58) +
      avatar(30, 30, 9) +
      line(19, 44, 22, L, 3) +
      line(22, 50, 16, L2, 2.2) +
      btn(12, 57, 36) +
      btn(12, 64, 36),
  ),
  // Galeri
  g1col: wrap(
    head() + photo(6, 14, 48, 16) + photo(6, 33, 48, 16) + photo(6, 52, 48, 16),
  ),
  g2col: wrap(
    head() +
      photo(6, 14, 23, 28) +
      photo(31, 14, 23, 28) +
      photo(6, 45, 23, 28) +
      photo(31, 45, 23, 28),
  ),
  gmasonry: wrap(
    head() +
      photo(6, 14, 23, 34) +
      photo(31, 14, 23, 16) +
      photo(31, 33, 23, 24) +
      photo(6, 51, 23, 20) +
      photo(31, 60, 23, 11),
  ),
  g3col: wrap(
    head() +
      [6, 22, 38]
        .map((x) => photo(x, 14, 15, 26) + photo(x, 43, 15, 26))
        .join(""),
  ),
  ghero: wrap(
    head() +
      photo(6, 14, 48, 30) +
      photo(6, 47, 15, 22) +
      photo(22.5, 47, 15, 22) +
      photo(39, 47, 15, 22),
  ),
  gmosaic: wrap(
    head() +
      photo(6, 14, 31, 31) +
      photo(39, 14, 15, 15) +
      photo(39, 30, 15, 15) +
      photo(6, 48, 15, 24) +
      photo(23, 48, 31, 11) +
      photo(23, 61, 15, 11) +
      photo(39, 61, 15, 11),
  ),
  gbento: wrap(
    head() +
      photo(6, 14, 23, 23) +
      photo(31, 14, 23, 11) +
      photo(31, 27, 11, 10) +
      photo(43, 27, 11, 10) +
      photo(6, 40, 23, 12) +
      photo(31, 40, 23, 12),
  ),
  gpolaroid: wrap(
    head() +
      `<rect x="6" y="15" width="22" height="26" rx="1" fill="#fff" stroke="${L}" transform="rotate(-4 17 28)"/>` +
      photo(8.5, 17.5, 17, 17) +
      `<rect x="32" y="17" width="22" height="26" rx="1" fill="#fff" stroke="${L}" transform="rotate(3 43 30)"/>` +
      photo(34.5, 19.5, 17, 17) +
      `<rect x="8" y="46" width="22" height="26" rx="1" fill="#fff" stroke="${L}" transform="rotate(2 19 59)"/>` +
      photo(10.5, 48.5, 17, 17),
  ),
  gfilm: wrap(
    `<rect x="2" y="12" width="56" height="56" rx="3" fill="#16181d"/>` +
      photo(7, 22, 20, 36, 1) +
      photo(30, 22, 20, 36, 1) +
      photo(53, 22, 5, 36, 1),
  ),
  gslider: wrap(
    head() +
      photo(10, 14, 40, 46, 5) +
      `<circle cx="24" cy="68" r="1.8" fill="${A}"/><circle cx="30" cy="68" r="1.8" fill="${L}"/><circle cx="36" cy="68" r="1.8" fill="${L}"/>`,
  ),
  gstagger: wrap(
    head() +
      photo(6, 14, 23, 30) +
      photo(31, 24, 23, 30) +
      photo(6, 47, 23, 28),
  ),
  garch: wrap(
    head() +
      `<path d="M6 44 V32 a11.5 11.5 0 0 1 23 0 V44Z" fill="${P}"/><path d="M31 44 V32 a11.5 11.5 0 0 1 23 0 V44Z" fill="${P}"/><path d="M6 72 V60 a11.5 11.5 0 0 1 23 0 V72Z" fill="${P}"/><path d="M31 72 V60 a11.5 11.5 0 0 1 23 0 V72Z" fill="${P}"/>`,
  ),
  gcircle: wrap(
    head() +
      [
        [14, 24],
        [30, 24],
        [46, 24],
        [14, 42],
        [30, 42],
        [46, 42],
      ]
        .map(
          ([cx, cy]) =>
            `<circle cx="${cx}" cy="${cy}" r="7" fill="${P}"/><circle cx="${cx}" cy="${cy}" r="2.4" fill="${M}"/>`,
        )
        .join(""),
  ),
  g5foto: wrap(
    head() +
      photo(6, 14, 23, 24) +
      photo(31, 14, 23, 24) +
      photo(6, 41, 23, 24) +
      photo(31, 41, 23, 24) +
      photo(6, 68, 48, 8),
  ),
};
const GENERIC = wrap(
  head() +
    line(8, 16, 44, L, 2.6) +
    line(8, 22, 38, L2, 2.2) +
    photo(8, 30, 44, 22) +
    line(14, 58, 32, L, 2.6) +
    line(10, 64, 40, L2, 2.2),
);
const iconOf = (o: { kind?: string; icon?: string }) =>
  o.icon || KINDS[o.kind || "stack"] || (tplMode.value ? GENERIC : KINDS.stack);
</script>

<template>
  <div ref="root" class="tl-picker">
    <button
      type="button"
      class="tl-trigger"
      :disabled="loading"
      @click.stop="openPicker"
    >
      <span
        v-if="galleryUrls?.length && !tplMode"
        class="tl-trigger-prev tl-trigger-gal"
        inert
      >
        <span
          class="tl-snap"
          :style="{ width: GAL_W + 'px', transform: `scale(${34 / GAL_W})` }"
          ><SectionGallery :slots="galleryUrls" :layout="current?.key" preview
        /></span>
      </span>
      <span v-else class="tl-trigger-prev" v-html="iconOf(current)"></span>
      <span class="tl-trigger-txt">
        <span class="tl-trigger-cap">{{ props.title || "Layout" }}</span>
        <span class="tl-trigger-name">{{ current?.label }}</span>
      </span>
      <span class="tl-trigger-go">{{ loading ? "Memuat…" : "Ganti ›" }}</span>
    </button>

    <Teleport to="body">
      <Transition name="tl-fade">
        <div v-if="open" class="tl-backdrop" @click.self="open = false">
          <div class="tl-box" role="dialog" aria-modal="true">
            <div class="tl-head">
              <span class="tl-head-title">Pilih Layout Halaman</span>
              <button
                type="button"
                class="tl-head-close"
                aria-label="Tutup"
                @click="open = false"
              >
                ✕
              </button>
            </div>
            <div class="tl-scroll">
              <div v-if="categories.length" class="tl-cats-bar">
                <div
                  class="tl-cats"
                  role="tablist"
                  aria-label="Kategori layout"
                >
                  <button
                    type="button"
                    class="tl-cat"
                    :class="{ on: !category }"
                    @click="category = ''"
                  >
                    Semua
                  </button>
                  <button
                    v-for="c in categories"
                    :key="c"
                    type="button"
                    class="tl-cat"
                    :class="{ on: category === c }"
                    @click="category = c"
                  >
                    {{ c }}
                  </button>
                </div>
              </div>

              <div class="tl-main">
                <div
                  ref="gridEl"
                  class="tl-grid"
                  :style="{ gridTemplateColumns: `repeat(2, ${thumbW}px)` }"
                >
                  <button
                    v-for="o in shownOptions"
                    :key="o.key"
                    type="button"
                    class="tl-card"
                    :class="{ 'tl-card-on': props.modelValue === o.key }"
                    @click.stop="pick(o.key)"
                  >
                    <span
                      class="tl-thumb"
                      :style="{ width: thumbW + 'px', height: thumbH + 'px' }"
                    >
                      <span
                        v-if="tplMode"
                        class="tl-stage"
                        :style="{ width: thumbW + 'px', height: thumbH + 'px' }"
                      >
                        <PageStage
                          :page="tplPage(o)"
                          :scale="tplScale"
                          :height="PAGE_STAGE.height"
                          :data="store.undangan"
                          editable
                          thumb
                        />
                      </span>
                      <span
                        v-else-if="shots[o.key]"
                        class="tl-snap"
                        :style="{
                          ...cssVars,
                          width: boxW + 'px',
                          transform: `scale(${scale})`,
                        }"
                        inert
                        v-html="shots[o.key]"
                      ></span>
                      <span
                        v-else-if="galleryUrls?.length"
                        class="tl-snap tl-gal"
                        :style="{
                          width: GAL_W + 'px',
                          transform: `scale(${galScale})`,
                        }"
                        inert
                        ><SectionGallery
                          :slots="galleryUrls"
                          :layout="o.key"
                          preview
                      /></span>
                      <span
                        v-else
                        class="tl-fallback"
                        v-html="iconOf(o)"
                      ></span>
                    </span>
                    <span class="tl-label">{{ o.label }}</span>
                    <span v-if="o.category" class="tl-tag">{{
                      o.category
                    }}</span>
                    <span v-if="props.modelValue === o.key" class="tl-check"
                      >✓</span
                    >
                  </button>
                </div>
                <div v-if="hasMore" ref="sentinel" class="tl-more">
                  Memuat layout…
                </div>
                <button
                  v-if="tplMode && props.modelValue !== 'default'"
                  type="button"
                  class="tl-reset"
                  @click.stop="pick('default')"
                >
                  Pakai tampilan bawaan Tema 1
                </button>
              </div>

              <div v-if="categories.length" class="tl-filter">
                <label for="tl-cat" class="tl-filter-lbl">Kategori</label>
                <select id="tl-cat" v-model="category" class="tl-select">
                  <option value="">Semua</option>
                  <option v-for="c in categories" :key="c" :value="c">
                    {{ c }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.tl-picker {
  margin-bottom: 14px;
}
.tl-trigger {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: #f8fafc;
  border: 1.5px dashed #cbd5e1;
  border-radius: 14px;
  cursor: pointer;
  text-align: left;
}
.tl-trigger:hover {
  border-color: var(--c-tombol, #7ecec4);
}
.tl-trigger:disabled {
  opacity: 0.7;
  cursor: progress;
}
.tl-trigger-prev {
  width: 38px;
  height: 50px;
  flex-shrink: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 3px;
  display: block;
}
.tl-trigger-txt {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.tl-trigger-cap {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.tl-trigger-name {
  font-size: 14px;
  font-weight: 800;
  color: #1f2937;
}
.tl-trigger-go {
  font-size: 12px;
  font-weight: 800;
  color: var(--c-tombol, #7c3aed);
  flex-shrink: 0;
}

.tl-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100001;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
}
/* kotak dialog = sama dengan modal "Pilih Layout Halaman" di Tambah Halaman */
.tl-box {
  width: calc(100vw - 24px);
  max-width: 440px;
  max-height: 90vh;
  background: #fff;
  color: #1a2e45;
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
  outline: 1px solid #e2e8f0;
  outline-offset: -1px;
}
.tl-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}
.tl-head-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a2e45;
}
.tl-head-close {
  margin-left: auto;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #475569;
  font-size: 16px;
  cursor: pointer;
}
.tl-head-close:hover {
  background: #f1f5f9;
}
.tl-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}
.tl-cats-bar {
  position: sticky;
  top: 0;
  z-index: 5;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  padding: 10px 16px;
}
.tl-cats {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
}
.tl-cats::-webkit-scrollbar {
  display: none;
}
.tl-cat {
  flex-shrink: 0;
  height: 34px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #1a2e45;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}
.tl-cat:hover {
  background: #f1f5f9;
}
.tl-cat.on {
  background: #1a2e45;
  border-color: #1a2e45;
  color: #fff;
}
.tl-main {
  flex: 1;
  padding: 16px 14px 24px;
  background: #f8fafc;
}
.tl-grid {
  display: grid;
  gap: 20px 14px;
  justify-content: center;
  margin: 0 auto;
}
.tl-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  text-align: center;
}
.tl-thumb {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #fff;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.1);
  transition:
    box-shadow 0.15s,
    border-color 0.15s,
    transform 0.15s;
}
.tl-card:hover .tl-thumb,
.tl-card:focus-visible .tl-thumb {
  border-color: #7ecec4;
  box-shadow:
    0 0 0 2px rgba(126, 206, 196, 0.3),
    0 6px 18px rgba(15, 23, 42, 0.16);
  transform: translateY(-2px);
}
.tl-card-on .tl-thumb {
  border-color: #7ecec4;
  box-shadow:
    0 0 0 2px rgba(126, 206, 196, 0.45),
    0 6px 18px rgba(15, 23, 42, 0.16);
}
.tl-snap {
  position: absolute;
  top: 0;
  left: 0;
  display: block;
  transform-origin: top left;
  pointer-events: none;
  user-select: none;
}
.tl-snap :deep(.cmodal-box) {
  max-height: none !important;
  width: 100% !important;
  max-width: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
}
.tl-snap :deep(*) {
  animation: none !important;
  transition: none !important;
}
.tl-stage {
  display: block;
  position: relative;
  overflow: hidden;
  pointer-events: none;
}
.tl-stage :deep(*) {
  animation: none !important;
  transition: none !important;
}
.tl-stage :deep([class*="animate__"]) {
  opacity: 1 !important;
  visibility: visible !important;
}
.tl-more {
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
  padding: 18px 0 4px;
}
.tl-reset {
  display: block;
  margin: 18px auto 0;
  background: none;
  border: none;
  color: #1a2e45;
  font-size: 13px;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
}
.tl-trigger-gal {
  position: relative;
  overflow: hidden;
}
.tl-gal {
  padding: 10px;
  box-sizing: border-box;
  background: #fff;
}
.tl-fallback {
  position: absolute;
  inset: 0;
  display: block;
  padding: 4px;
  background: #f8fafc;
}
.tl-label {
  font-size: 13px;
  font-weight: 600;
  color: #1a2e45;
  line-height: 1.25;
}
.tl-tag {
  font-size: 11px;
  color: #64748b;
  margin-top: -3px;
}
.tl-check {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #7ecec4;
  color: #1a2e45;
  font-size: 12px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
}
.tl-filter {
  position: sticky;
  bottom: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-top: 1px solid #e2e8f0;
  padding: 12px 16px;
  box-shadow: 0 -4px 12px rgba(15, 23, 42, 0.06);
}
.tl-filter-lbl {
  font-size: 13px;
  font-weight: 600;
  color: #1a2e45;
  flex-shrink: 0;
}
.tl-select {
  flex: 1;
  min-width: 0;
  height: 42px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 0 12px;
  font-size: 14px;
  color: #1a2e45;
  background: #fff;
  cursor: pointer;
}
.tl-select:focus {
  outline: none;
  border-color: #7ecec4;
  box-shadow: 0 0 0 3px rgba(126, 206, 196, 0.2);
}
@media (min-width: 640px) {
  .tl-cats-bar {
    padding: 12px 20px;
  }
  .tl-main {
    padding: 20px;
  }
  .tl-filter {
    padding: 12px 20px;
  }
}
.tl-fade-enter-active,
.tl-fade-leave-active {
  transition: opacity 0.18s;
}
.tl-fade-enter-from,
.tl-fade-leave-to {
  opacity: 0;
}
</style>
