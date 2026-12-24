<script setup>
import { useSideWindow } from "~/utils/side-window";
// components/editor/FontPickerModal.vue
// Jendela "Font" ala Canva: cari + kategori, tiap nama font ditulis dengan fontnya sendiri, diketuk → langsung diterapkan.
// Font dimuat malas (hanya yang terlihat di layar). Kalau runtimeConfig.public.googleFontsKey diisi, semua Google Fonts otomatis ikut tampil.
import { ref, reactive, computed, watch, nextTick, onBeforeUnmount } from "vue";
import { PAGE_FONTS } from "~/utils/page-defaults";
import {
  GOOGLE_FONTS,
  FONT_CATS,
  fontNameOf,
  sameFont,
  loadFont,
  fontReady,
  ensureFontValue,
  fetchGoogleFontList,
} from "~/utils/page-fonts";

const open = defineModel("open", { type: Boolean, default: false });
const windowEvents = useSideWindow(open);
const model = defineModel({ type: String, default: "" });
const props = defineProps({
  previewText: { type: String, default: "" },
  size: { type: Number, default: 24 },
  color: { type: String, default: "#000000" },
  bold: { type: Boolean, default: false },
  italic: { type: Boolean, default: false },
});

const apiKey = import.meta.client
  ? useRuntimeConfig().public?.googleFontsKey || ""
  : "";
const SKIP = PAGE_FONTS.map((f) => f.value);

// ── status muat font: tanpa ini semua baris tampak sama (font cadangan) selagi file font masih diunduh ──
const ready = reactive({}); // nama(lowercase) → false = sedang dimuat, true/undefined = siap
function track(name, bold = false) {
  const k = String(name || "").toLowerCase();
  if (!k || ready[k] !== undefined) return;
  ready[k] = false;
  fontReady(name, bold).then(() => {
    ready[k] = true;
  });
}
const isReady = (name) => ready[String(name || "").toLowerCase()] !== false;
const q = ref("");
const tab = ref("all");
const limit = ref(60);
const apiList = ref([]);
const apiState = ref(""); // "" | "loading" | "error"

const bawaan = computed(() =>
  PAGE_FONTS.map((f) => ({
    name: f.label,
    value: f.value,
    cat: "bawaan",
    bold: true,
    preloaded: true,
  })),
);
const curatedNames = new Set(GOOGLE_FONTS.map((f) => f.name.toLowerCase()));
const googleAll = computed(() => [
  ...GOOGLE_FONTS,
  ...apiList.value.filter((f) => !curatedNames.has(f.name.toLowerCase())),
]);
const all = computed(() => [...bawaan.value, ...googleAll.value]);
const list = computed(() => {
  const s = q.value.trim().toLowerCase();
  return all.value.filter(
    (f) =>
      (tab.value === "all" || f.cat === tab.value) &&
      (!s || f.name.toLowerCase().includes(s)),
  );
});
const shown = computed(() => list.value.slice(0, limit.value));
watch([q, tab], () => {
  limit.value = 60;
});
// gulir mendekati bawah → baris berikutnya muncul sendiri
function onScroll(e) {
  const el = e.target;
  if (el.scrollTop + el.clientHeight > el.scrollHeight - 300 && limit.value < list.value.length)
    limit.value += 60;
}

const rowStyle = (f) => ({
  fontFamily: f.value,
  fontWeight: props.bold && f.bold ? 700 : 400,
  fontStyle: props.italic ? "italic" : "normal",
});

// ── muat font hanya saat barisnya terlihat ──
let io = null;
function observe(el, f) {
  if (!el) return;
  if (f.preloaded || typeof IntersectionObserver === "undefined") {
    if (!f.preloaded) track(f.name, false);
    return;
  }
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          track(e.target.dataset.fname, false);
          io.unobserve(e.target);
        });
      },
      { rootMargin: "160px" },
    );
  }
  el.dataset.fname = f.name;
  io.observe(el);
}
onBeforeUnmount(() => io?.disconnect());

watch(
  open,
  (v) => {
    if (!v) return;
    q.value = "";
    tab.value = "all";
    limit.value = 60;
    loadAll();
    ["Dancing Script", "Bungee", "Caveat"].forEach((n) => loadFont(n));
    nextTick(() =>
      document.querySelector(".fp-row.on")?.scrollIntoView({ block: "center" }),
    );
  },
  { immediate: true },
);

function pick(f) {
  if (!f.preloaded) loadFont(f.name, props.bold && f.bold);
  model.value = f.value; // langsung diterapkan, jendela tetap terbuka
}
async function loadAll() {
  if (!apiKey || apiList.value.length || apiState.value === "loading") return;
  apiState.value = "loading";
  try {
    apiList.value = await fetchGoogleFontList(apiKey);
    apiState.value = "";
  } catch {
    apiState.value = "error";
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :modal="false"
    :content="windowEvents"
    title="Font"
    :ui="{
      overlay: '!z-[100030] efb-side-ov',
      content:
        'efb-side-modal efb-fontwin !z-[100031] w-[calc(100vw-32px)] max-w-[460px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
      body: '!flex !flex-col !flex-1 !min-h-0 !overflow-hidden !p-3',
      title: '!text-sm !leading-8 !font-bold !text-[#004835] dark:!text-[#004835]',
      header: '!min-h-0 !py-3 !px-4',
      close: '!top-3 !end-2.5',
    }"
  >
    <template #body>
      <div class="fp">
        <div class="fp-search">
          <UIcon name="i-lucide-search" />
          <input
            v-model="q"
            type="search"
            placeholder="Cari font…"
            spellcheck="false"
            autocomplete="off"
          />
        </div>

        <div class="fp-tabs">
          <button
            type="button"
            class="fp-tab"
            :class="{ on: tab === 'all' }"
            @click="tab = 'all'"
          >
            Semua
          </button>
          <button
            v-for="c in FONT_CATS"
            :key="c.key"
            type="button"
            class="fp-tab"
            :class="['c-' + c.key, { on: tab === c.key }]"
            @click="tab = c.key"
          >
            {{ c.label }}
          </button>
        </div>

        <small v-if="apiState === 'loading'" class="fp-info">Memuat semua Google Fonts…</small>
        <small v-else-if="apiState === 'error'" class="fp-err">Gagal memuat daftar lengkap Google Fonts.</small>

        <div class="fp-list" @scroll.passive="onScroll">
          <button
            v-for="f in shown"
            :key="f.cat + f.name"
            :ref="(el) => observe(el, f)"
            type="button"
            class="fp-row"
            :class="{ on: sameFont(model, f.value) }"
            @click="pick(f)"
          >
            <span
              class="fp-sample"
              :class="{ ld: !isReady(f.name) }"
              :style="rowStyle(f)"
              >{{ f.name }} <span class="fp-abc">AaBbCc</span></span
            >
            <UIcon
              v-if="sameFont(model, f.value)"
              name="i-lucide-check"
              class="fp-check"
            />
          </button>
          <p v-if="!shown.length" class="fp-empty">Font tidak ditemukan.</p>
        </div>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.fp {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  flex: 1;
  min-height: 0;
}
.fp-sample.ld {
  width: 62%;
  color: transparent !important;
  border-radius: 8px;
  background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%) 0
    0 / 200% 100%;
  animation: fp-shim 1.1s linear infinite;
  user-select: none;
}
@keyframes fp-shim {
  to {
    background-position: -200% 0;
  }
}
.fp-search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  color: #64748b;
  background: #fff;
}
.fp-search:focus-within {
  border-color: #1f8a6c;
  box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.2);
}
.fp-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 14px;
  color: #004835;
}
@media (max-width: 640px) {
  .fp-search input {
    font-size: 16px;
  }
}
.fp-tabs {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}
.fp-tabs::-webkit-scrollbar {
  display: none;
}
.fp-tab {
  flex-shrink: 0;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #475569;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.fp-tab.on {
  background: #007a5a;
  border-color: #007a5a;
  color: #fff;
}
.fp-info {
  color: #64748b;
  font-size: 12px;
}
.fp-err {
  color: #b91c1c;
  font-size: 12px;
}
.fp-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 2px;
  overscroll-behavior: contain;
}
.fp-row {
  flex-shrink: 0;
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  padding: 6px 34px 6px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.fp-row:hover {
  background: #f1f5f9;
}
.fp-row.on {
  background: #e6f4f1;
}
.fp-sample {
  max-width: 100%;
  font-size: 19px;
  line-height: 1.6;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fp-abc {
  margin-left: 8px;
  color: #94a3b8;
}
.fp-check {
  position: absolute;
  right: 12px;
  top: 50%;
  margin-top: -8px;
  color: #007a5a;
}
.fp-empty {
  padding: 18px 0;
  text-align: center;
  font-size: 13px;
  color: #64748b;
}
.fp-tab.c-script { font-family: "Dancing Script", cursive; }
.fp-tab.c-serif { font-family: Georgia, serif; }
.fp-tab.c-display { font-family: "Bungee", sans-serif; }
.fp-tab.c-hand { font-family: "Caveat", cursive; }
.fp-tab.c-mono { font-family: monospace; }
</style>

<style src="./side-window.css"></style>
