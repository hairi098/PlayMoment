<script setup>
// components/editor/PageLayoutPicker.vue
// Modal "Pilih Layout Halaman" (dialog di tengah, bukan full layar). Thumbnail merender desain layout apa adanya (latar, panel, dekorasi, bayangan),
// tetapi DIAM: semua animasi dimatikan hanya di thumbnail. Semua perangkat (HP & desktop) = 2 kolom supaya desain terlihat jelas.
// Filter kategori: chip di atas + dropdown "Kategori" di bawah modal (keduanya sinkron).
// Emit "select" membawa halaman BARU yang sudah jadi; induk yang menyisipkannya ke daftar halaman.
import { ref, computed, watch, nextTick } from "vue";
import { useElementSize, useIntersectionObserver } from "@vueuse/core";
import {
  LAYOUTS,
  LAYOUT_CATEGORIES,
  GIFT_TYPES,
  NO_IMAGE,
} from "~/utils/page-layouts";
import { PAGE_STAGE, emptyPage } from "~/utils/page-defaults";
import PageStage from "~/components/themes/PageStage.vue";

const open = defineModel("open", { type: Boolean, default: false });
defineProps({ data: { type: Object, default: () => ({}) } });
const emit = defineEmits(["select"]);

// Selalu 2 kolom di semua perangkat. Lebar thumbnail mengikuti lebar area grid; tinggi mengikuti rasio halaman.
const GAP = 14;
const COLS = 2;
const gridEl = ref(null);
const { width: gridW } = useElementSize(gridEl);
const cols = computed(() => COLS);
const thumbW = computed(() => {
  const w = gridW.value || 320;
  return Math.min(
    280,
    Math.max(110, Math.floor((w - GAP * (COLS - 1)) / COLS)),
  );
});
const scale = computed(() => thumbW.value / PAGE_STAGE.width);
const thumbH = computed(() => Math.round(PAGE_STAGE.height * scale.value));

const category = ref("");
const giftType = ref(""); // khusus kategori Gift: "" (semua) | "Kartu Gift" | "Tanpa Kartu"
const categories = computed(() =>
  LAYOUT_CATEGORIES.filter((c) => LAYOUTS.some((l) => l.category === c)),
);

// Thumbnail statis: animasi & loop dimatikan HANYA di thumbnail; halaman yang dipilih tetap utuh.
function still(p) {
  const c = JSON.parse(JSON.stringify(p));
  c.elements.forEach((e) => {
    e.anim = "";
    e.delay = 0;
    e.dur = 0;
    if ("loop" in e) e.loop = false;
    if (typeof e.text === "string")
      e.text = e.text.replace(/\{\{nama_tamu\}\}/g, "Tamu Undangan");
    if (e.type === "image") {
      delete e.bind;
      if (!e.src) e.src = NO_IMAGE;
    } // foto tidak pernah kosong
  });
  return c;
}

// Ringan: halaman preview dibuat saat dibutuhkan (bukan semua sekaligus saat load) lalu di-cache.
const cache = new Map();
const previewOf = (l) => {
  if (!cache.has(l.key)) cache.set(l.key, still(l.build()));
  return cache.get(l.key);
};
// Render bertahap: awal 8 kartu saja, sisanya ditambah otomatis saat di-scroll mendekati bawah.
const STEP = 8;
const limit = ref(STEP);
const filtered = computed(() => {
  const list = category.value
    ? LAYOUTS.filter((l) => l.category === category.value)
    : LAYOUTS;
  return category.value === "Gift" && giftType.value
    ? list.filter((l) => l.sub === giftType.value)
    : list;
});
const shown = computed(() =>
  filtered.value.slice(0, limit.value).map((l) => ({
    key: l.key,
    label: l.label,
    category: l.category,
    build: l.build,
    page: previewOf(l),
  })),
);
const hasMore = computed(() => limit.value < filtered.value.length);

const sentinel = ref(null);
const sentinelVisible = ref(false);
useIntersectionObserver(
  sentinel,
  ([e]) => {
    sentinelVisible.value = !!e?.isIntersecting;
  },
  { rootMargin: "300px" },
);
watch(category, (c) => {
  limit.value = STEP;
  if (c !== "Gift") giftType.value = "";
});
watch(giftType, () => {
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

function choose(layout) {
  emit("select", layout.build());
  open.value = false;
}
// Halaman Kosong: tanpa elemen & tanpa panel lengkung; isinya ditambah sendiri lewat tombol Tambah (teks, foto, peta, countdown, dst.)
function chooseBlank() {
  emit("select", emptyPage("Halaman Kosong"));
  open.value = false;
}

const modalUi = {
  content:
    "w-[calc(100vw-24px)] max-w-[440px] mx-auto my-auto max-h-[90vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200 shadow-2xl overflow-hidden",
  header: "!bg-white border-b border-slate-200 px-4 sm:px-6",
  body: "!p-0 !bg-white",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45] font-semibold",
};
</script>

<template>
  <UModal v-model:open="open" title="Pilih Layout Halaman" :ui="modalUi">
    <template #body>
      <div class="lp-body">
        <div class="lp-cats-bar">
          <div class="lp-cats" role="tablist" aria-label="Kategori layout">
            <button
              type="button"
              class="lp-cat"
              :class="{ on: !category }"
              @click="category = ''"
            >
              Semua
            </button>
            <button
              v-for="c in categories"
              :key="c"
              type="button"
              class="lp-cat"
              :class="{ on: category === c }"
              @click="category = c"
            >
              {{ c }}
            </button>
          </div>
          <div
            v-if="category === 'Gift'"
            class="lp-cats lp-subs"
            role="tablist"
            aria-label="Tipe gift"
          >
            <button
              type="button"
              class="lp-cat sub"
              :class="{ on: !giftType }"
              @click="giftType = ''"
            >
              Semua tipe
            </button>
            <button
              v-for="t in GIFT_TYPES"
              :key="t"
              type="button"
              class="lp-cat sub"
              :class="{ on: giftType === t }"
              @click="giftType = t"
            >
              {{ t }}
            </button>
          </div>
        </div>

        <div class="lp-main">
          <div
            ref="gridEl"
            class="lp-grid"
            :style="{ gridTemplateColumns: `repeat(${cols}, ${thumbW}px)` }"
          >
            <button type="button" class="lp-card lp-blank" @click="chooseBlank">
              <span
                class="lp-thumb lp-blank-thumb"
                :style="{ width: thumbW + 'px', height: thumbH + 'px' }"
              >
                <UIcon name="i-lucide-plus" class="lp-blank-ico" />
                <span class="lp-blank-txt">Mulai dari kosong</span>
              </span>
              <span class="lp-name">Halaman Kosong</span>
              <span class="lp-tag">Tambah elemen sendiri</span>
            </button>
            <button
              v-for="l in shown"
              :key="l.key"
              type="button"
              class="lp-card"
              @click="choose(l)"
            >
              <span
                class="lp-thumb"
                :style="{ width: thumbW + 'px', height: thumbH + 'px' }"
              >
                <span
                  class="lp-stage"
                  :style="{ width: thumbW + 'px', height: thumbH + 'px' }"
                >
                  <PageStage
                    :page="l.page"
                    :scale="scale"
                    :height="PAGE_STAGE.height"
                    :data="data"
                    editable
                    thumb
                  />
                </span>
              </span>
              <span class="lp-name">{{ l.label }}</span>
              <span class="lp-tag">{{ l.sub || l.category }}</span>
            </button>
          </div>
          <div v-if="hasMore" ref="sentinel" class="lp-more">
            Memuat layout…
          </div>
        </div>

        <div class="lp-filter">
          <label for="lp-cat" class="lp-filter-lbl">Kategori</label>
          <select id="lp-cat" v-model="category" class="lp-select">
            <option value="">Semua</option>
            <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
          </select>
        </div>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.lp-body {
  display: flex;
  flex-direction: column;
  color: #004835;
}
.lp-cats-bar {
  position: sticky;
  top: 0;
  z-index: 5;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  padding: 10px 16px;
}
.lp-cats {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
}
.lp-cats::-webkit-scrollbar {
  display: none;
}
.lp-cat {
  flex-shrink: 0;
  height: 34px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #004835;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    background 0.15s,
    color 0.15s;
}
.lp-cat:hover {
  background: #f1f5f9;
}
.lp-subs {
  margin-top: 8px;
}
.lp-cat.sub {
  height: 30px;
  font-size: 12px;
  padding: 0 12px;
}
.lp-cat.on {
  background: #004835;
  border-color: #004835;
  color: #fff;
}
.lp-main {
  flex: 1;
  padding: 16px 14px 24px;
  background: #f8fafc;
}
/* kolom & lebar thumbnail dihitung di script: HP selalu 2 kolom */
.lp-grid {
  display: grid;
  gap: 20px 14px;
  justify-content: center;
  margin: 0 auto;
}
.lp-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  text-align: center;
}
.lp-thumb {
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
.lp-card:hover .lp-thumb,
.lp-card:focus-visible .lp-thumb {
  border-color: #a8dccb;
  box-shadow:
    0 0 0 2px rgba(168, 220, 203, 0.3),
    0 6px 18px rgba(15, 23, 42, 0.16);
  transform: translateY(-2px);
}
/* desain diam: tidak bisa diklik & tanpa animasi apa pun di dalam thumbnail */
.lp-stage {
  display: block;
  position: relative;
  overflow: hidden;
  pointer-events: none;
}
.lp-stage :deep(*) {
  animation: none !important;
  transition: none !important;
}
.lp-stage :deep([class*="animate__"]) {
  opacity: 1 !important;
  visibility: visible !important;
}
.lp-filter {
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
.lp-filter-lbl {
  font-size: 13px;
  font-weight: 600;
  color: #004835;
  flex-shrink: 0;
}
.lp-select {
  flex: 1;
  min-width: 0;
  height: 42px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 0 12px;
  font-size: 14px;
  color: #004835;
  background: #fff;
  cursor: pointer;
}
.lp-select:focus {
  outline: none;
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.2);
}
.lp-blank-thumb {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 2px dashed #94a3b8;
  background: #fff;
  color: #64748b;
}
.lp-blank:hover .lp-blank-thumb,
.lp-blank:focus-visible .lp-blank-thumb {
  border-color: #a8dccb;
  color: #00664b;
}
.lp-blank-ico {
  width: 34px;
  height: 34px;
}
.lp-blank-txt {
  font-size: 12px;
  font-weight: 600;
  padding: 0 10px;
}
.lp-more {
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
  padding: 18px 0 4px;
}
.lp-name {
  font-size: 13px;
  font-weight: 600;
  color: #004835;
  line-height: 1.25;
}
.lp-tag {
  font-size: 11px;
  color: #64748b;
  margin-top: -3px;
}
@media (min-width: 640px) {
  .lp-cats-bar {
    padding: 12px 20px;
  }
  .lp-main {
    padding: 20px;
  }
  .lp-filter {
    padding: 12px 20px;
  }
}
</style>
