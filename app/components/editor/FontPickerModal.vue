<script setup>
// components/editor/FontPickerModal.vue
// Modal "Pilih Font": cari + kategori (Script, Serif, Sans, Display, Tulisan tangan, Mono), setiap baris langsung memperlihatkan
// TEKS YANG SEDANG DIEDIT dengan font tersebut, dan ada preview besar di atas yang berubah seketika saat font diketuk.
// Font dimuat malas (hanya yang terlihat di layar). Kalau runtimeConfig.public.googleFontsKey diisi → tombol "Semua Google Fonts" (API resmi).
import { ref, reactive, computed, watch, nextTick, onBeforeUnmount } from "vue";
import { PAGE_FONTS } from "~/utils/page-defaults";
import { GOOGLE_FONTS, FONT_CATS, fontNameOf, sameFont, loadFont, fontReady, ensureFontValue, fetchGoogleFontList } from "~/utils/page-fonts";

const open = defineModel("open", { type: Boolean, default: false });
const model = defineModel({ type: String, default: "" });
const props = defineProps({
  previewText: { type: String, default: "" },
  size: { type: Number, default: 24 },
  color: { type: String, default: "#000000" },
  bold: { type: Boolean, default: false },
  italic: { type: Boolean, default: false }
});

const apiKey = import.meta.client ? useRuntimeConfig().public?.googleFontsKey || "" : "";
const SKIP = PAGE_FONTS.map((f) => f.value);

const pending = ref(model.value);

// ── status muat font: tanpa ini semua baris tampak sama (font cadangan) selagi file font masih diunduh ──
const ready = reactive({}); // nama(lowercase) → false = sedang dimuat, true/undefined = siap
function track(name, bold = false) {
  const k = String(name || "").toLowerCase();
  if (!k || ready[k] !== undefined) return;
  ready[k] = false;
  fontReady(name, bold).then(() => { ready[k] = true; });
}
const isReady = (name) => ready[String(name || "").toLowerCase()] !== false;
const q = ref("");
const tab = ref("all");
const limit = ref(60);
const useApi = ref(false);
const apiList = ref([]);
const apiState = ref(""); // "" | "loading" | "error"

const bawaan = computed(() => PAGE_FONTS.map((f) => ({ name: f.label, value: f.value, cat: "bawaan", bold: true, preloaded: true })));
const curatedNames = new Set(GOOGLE_FONTS.map((f) => f.name.toLowerCase()));
const googleAll = computed(() => (useApi.value ? [...GOOGLE_FONTS, ...apiList.value.filter((f) => !curatedNames.has(f.name.toLowerCase()))] : GOOGLE_FONTS));
const all = computed(() => [...bawaan.value, ...googleAll.value]);
const list = computed(() => {
  const s = q.value.trim().toLowerCase();
  return all.value.filter((f) => (tab.value === "all" || f.cat === tab.value) && (!s || f.name.toLowerCase().includes(s)));
});
const shown = computed(() => list.value.slice(0, limit.value));
watch([q, tab, useApi], () => { limit.value = 60; });

const sample = computed(() => (props.previewText || "").split("\n").find((l) => l.trim())?.trim().slice(0, 48) || "Pernikahan Kami");
const lum = computed(() => {
  const t = String(props.color || "").replace("#", "");
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(t)) return 0;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(t.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
});
const stageBg = computed(() => (lum.value > 0.78 ? "#334155" : "#f8fafc"));
const pvStyle = computed(() => ({
  fontFamily: pending.value || undefined, fontSize: Math.min(Math.max(props.size, 14), 40) + "px", color: props.color || "#000",
  fontWeight: props.bold ? 700 : 400, fontStyle: props.italic ? "italic" : "normal"
}));
const pendingName = computed(() => fontNameOf(pending.value) || "Font bawaan");
const pendingReady = computed(() => isReady(fontNameOf(pending.value)));
const rowStyle = (f) => ({ fontFamily: f.value, fontWeight: props.bold && f.bold ? 700 : 400, fontStyle: props.italic ? "italic" : "normal" });

// ── muat font hanya saat barisnya terlihat ──
let io = null;
function observe(el, f) {
  if (!el) return;
  if (f.preloaded || typeof IntersectionObserver === "undefined") { if (!f.preloaded) track(f.name, false); return; }
  if (!io) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        track(e.target.dataset.fname, false);
        io.unobserve(e.target);
      });
    }, { rootMargin: "160px" });
  }
  el.dataset.fname = f.name;
  io.observe(el);
}
onBeforeUnmount(() => io?.disconnect());

watch(open, (v) => {
  if (!v) return;
  pending.value = model.value;
  q.value = ""; tab.value = "all"; limit.value = 60;
  ensureFontValue(pending.value, props.bold, SKIP);
  if (!SKIP.some((x) => sameFont(x, pending.value))) track(fontNameOf(pending.value), false);
  nextTick(() => document.querySelector(".fp-row.on")?.scrollIntoView({ block: "center" }));
});

function pick(f) {
  pending.value = f.value;
  if (!f.preloaded) { loadFont(f.name, props.bold && f.bold); track(f.name, false); }
}
function save() {
  model.value = pending.value;
  const f = all.value.find((x) => sameFont(x.value, pending.value));
  if (f && !f.preloaded) loadFont(f.name, props.bold && f.bold);
  open.value = false;
}
async function toggleApi() {
  if (useApi.value) { useApi.value = false; return; }
  if (apiList.value.length) { useApi.value = true; return; }
  apiState.value = "loading";
  try { apiList.value = await fetchGoogleFontList(apiKey); useApi.value = true; apiState.value = ""; } catch { apiState.value = "error"; }
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Pilih Font"
    :ui="{
      overlay: '!z-[100030]',
      content: '!z-[100031] w-[calc(100vw-32px)] max-w-[460px] mx-auto my-auto max-h-[94dvh] overflow-y-auto rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
      title: '!text-[#1a2e45] dark:!text-[#1a2e45]'
    }"
  >
    <template #body>
      <div class="fp">
        <div class="fp-stage" :style="{ background: stageBg }">
          <div class="fp-pv" :class="{ ld: !pendingReady }" :style="pvStyle">{{ sample }}</div>
          <small class="fp-pvname" :style="{ color: lum > 0.78 ? '#cbd5e1' : '#64748b' }">{{ pendingReady ? pendingName : "Memuat font…" }}</small>
        </div>

        <div class="fp-search">
          <UIcon name="i-lucide-search" />
          <input v-model="q" type="search" placeholder="Cari font…" spellcheck="false" autocomplete="off" />
        </div>

        <div class="fp-tabs">
          <button type="button" class="fp-tab" :class="{ on: tab === 'all' }" @click="tab = 'all'">Semua</button>
          <button v-for="c in FONT_CATS" :key="c.key" type="button" class="fp-tab" :class="{ on: tab === c.key }" @click="tab = c.key">{{ c.label }}</button>
        </div>

        <div v-if="apiKey" class="fp-api">
          <button type="button" class="fp-apibtn" :class="{ on: useApi }" :disabled="apiState === 'loading'" @click="toggleApi">
            <UIcon :name="apiState === 'loading' ? 'i-lucide-loader-circle' : 'i-lucide-globe'" :class="{ 'fp-spin': apiState === 'loading' }" />
            {{ useApi ? "Semua Google Fonts aktif" : "Tampilkan semua Google Fonts" }}
          </button>
          <small v-if="apiState === 'error'" class="fp-err">Gagal memuat daftar dari Google Fonts. Coba lagi.</small>
        </div>

        <div class="fp-list">
          <button
            v-for="f in shown"
            :key="f.cat + f.name"
            :ref="(el) => observe(el, f)"
            type="button"
            class="fp-row"
            :class="{ on: sameFont(pending, f.value) }"
            @click="pick(f)"
          >
            <span class="fp-name">{{ f.name }}</span>
            <span class="fp-sample" :class="{ ld: !isReady(f.name) }" :style="rowStyle(f)">{{ sample }}</span>
            <UIcon v-if="sameFont(pending, f.value)" name="i-lucide-check" class="fp-check" />
          </button>
          <p v-if="!shown.length" class="fp-empty">Font tidak ditemukan.</p>
          <button v-if="list.length > limit" type="button" class="fp-more" @click="limit += 60">Tampilkan lebih banyak ({{ list.length - limit }})</button>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="fp-foot">
        <button type="button" class="fp-cancel" @click="open = false">Batal</button>
        <button type="button" class="fp-save" @click="save">Pakai Font</button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.fp { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.fp-stage { border-radius: 12px; border: 1px solid #e2e8f0; padding: 14px 12px 8px; text-align: center; overflow: hidden; }
.fp-pv { line-height: 1.25; word-break: break-word; min-height: 1.3em; }
.fp-pv.ld { opacity: .35; }
.fp-sample.ld { width: 62%; color: transparent !important; border-radius: 8px; background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%) 0 0 / 200% 100%; animation: fp-shim 1.1s linear infinite; user-select: none; }
@keyframes fp-shim { to { background-position: -200% 0; } }
.fp-pvname { display: block; margin-top: 6px; font-size: 11px; font-weight: 600; }
.fp-search { display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 10px; color: #64748b; background: #fff; }
.fp-search:focus-within { border-color: #14b8a6; box-shadow: 0 0 0 3px rgba(20, 184, 166, .2); }
.fp-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14px; color: #1a2e45; }
@media (max-width: 640px) { .fp-search input { font-size: 16px; } }
.fp-tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
.fp-tabs::-webkit-scrollbar { display: none; }
.fp-tab { flex-shrink: 0; height: 30px; padding: 0 12px; border-radius: 999px; border: 1px solid #cbd5e1; background: #fff; color: #475569; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.fp-tab.on { background: #0d9488; border-color: #0d9488; color: #fff; }
.fp-api { display: flex; flex-direction: column; gap: 4px; }
.fp-apibtn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; border-radius: 10px; border: 1.5px dashed #7ecec4; background: #e6f4f1; color: #0f766e; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.fp-apibtn.on { border-style: solid; background: #ccfbf1; }
.fp-err { color: #b91c1c; font-size: 12px; }
.fp-spin { animation: fp-rot 1s linear infinite; }
@keyframes fp-rot { to { transform: rotate(360deg); } }
.fp-list { display: flex; flex-direction: column; gap: 6px; max-height: min(40dvh, 360px); overflow-y: auto; padding-right: 2px; overscroll-behavior: contain; }
.fp-row { flex-shrink: 0; position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; width: 100%; padding: 8px 34px 8px 12px; border: 1.5px solid #e2e8f0; border-radius: 12px; background: #fff; text-align: left; cursor: pointer; }
.fp-row:hover { border-color: #94a3b8; }
.fp-row.on { border-color: #0d9488; background: #f0fdfa; }
.fp-name { font-size: 11px; font-weight: 600; color: #64748b; font-family: system-ui, sans-serif; }
.fp-sample { max-width: 100%; font-size: clamp(18px, 5.2vw, 22px); line-height: 1.6; padding: 2px 0; color: #1a2e45; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fp-check { position: absolute; right: 12px; top: 50%; margin-top: -8px; color: #0d9488; }
.fp-empty { padding: 18px 0; text-align: center; font-size: 13px; color: #64748b; }
.fp-more { flex-shrink: 0; min-height: 40px; margin-top: 2px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; color: #1a2e45; font-size: 13px; font-weight: 600; cursor: pointer; }
.fp-foot { display: flex; justify-content: flex-end; gap: 8px; width: 100%; }
.fp-cancel { border: 0; background: #d1d5db; color: #1f2937; border-radius: 8px; padding: 10px 14px; font-size: 13px; font-weight: 600; cursor: pointer; }
.fp-save { border: 0; background: #0d9488; color: #fff; border-radius: 8px; padding: 10px 18px; font-size: 13px; font-weight: 700; cursor: pointer; }
.fp-save:hover { background: #0f766e; }
</style>
