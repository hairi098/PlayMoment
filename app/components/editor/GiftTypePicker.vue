<script setup>
// components/editor/GiftTypePicker.vue
// Modal "Pilih Tipe Gift" (dialog di tengah, sama seperti "Pilih Layout Halaman"): tiap tipe tampil sebagai thumbnail visual ELEMENNYA SAJA (bukan halaman penuh), DIAM (render asli, tanpa animasi).
// Kelompok: Kartu (rekening bank · e-wallet · QRIS) dan Tanpa kartu (Kotak / polos / tombol dulu — template yang sama dengan Tambah Halaman).
// Emit "select" membawa jenis: "bank" | "ewallet" | "qris" | "blk:<nilai>" — induk yang membuat elemennya (addGiftCard).
import { ref, reactive, computed } from "vue";
import { useElementSize } from "@vueuse/core";
import {
  GIFT_KINDS,
  giftKindElements,
  PAGE_STAGE,
} from "~/utils/page-defaults";
import {
  GIFT_BLOCKS,
  giftBlockElements,
  giftPreviewPage,
  NO_IMAGE,
} from "~/utils/page-layouts";
import PageStage from "~/components/themes/PageStage.vue";

const open = defineModel("open", { type: Boolean, default: false });
defineProps({ data: { type: Object, default: () => ({}) } });
const emit = defineEmits(["select"]);

const GAP = 14;
const gridEl = ref(null);
const { width: gridW } = useElementSize(gridEl);
const thumbW = computed(() =>
  Math.min(280, Math.max(110, Math.floor(((gridW.value || 320) - GAP) / 2))),
);
const scale = computed(() => thumbW.value / PAGE_STAGE.width);
// tinggi thumbnail = tinggi isi elemen (diukur PageStage), bukan tinggi halaman penuh
const mh = reactive({});
const thumbH = (it) =>
  Math.max(60, Math.ceil((mh[it.key] || 150) * scale.value));

const ITEMS = [
  ...GIFT_KINDS.map((k) => ({
    key: k.value,
    kind: k.value,
    group: "Kartu",
    label: k.label,
    desc: k.desc,
    els: () => giftKindElements(k.value),
  })),
  ...GIFT_BLOCKS.map((b) => ({
    key: `blk:${b.value}`,
    kind: `blk:${b.value}`,
    group: "Tanpa kartu",
    label: b.label,
    desc: b.desc,
    els: () => giftBlockElements(b.value),
  })),
];
const GROUPS = ["Kartu", "Tanpa kartu"];
const group = ref("");
const list = computed(() =>
  ITEMS.filter((i) => !group.value || i.group === group.value),
);

// thumbnail diam: animasi dimatikan hanya di thumbnail; foto kosong diganti placeholder
const cache = new Map();
function previewOf(it) {
  if (!cache.has(it.key)) {
    const pg = giftPreviewPage(it.els());
    pg.elements.forEach((e) => {
      e.anim = "";
      e.delay = 0;
      e.dur = 0;
      if ("loop" in e) e.loop = false;
      if (e.type === "image") {
        delete e.bind;
        if (!e.src) e.src = NO_IMAGE;
      }
    });
    cache.set(it.key, pg);
  }
  return cache.get(it.key);
}
function choose(it) {
  emit("select", it.kind);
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
  <UModal v-model:open="open" title="Pilih Tipe Gift" :ui="modalUi">
    <template #body>
      <div class="gt-body">
        <div class="gt-bar">
          <div class="gt-cats" role="tablist" aria-label="Kelompok tipe gift">
            <button
              type="button"
              class="gt-cat"
              :class="{ on: !group }"
              @click="group = ''"
            >
              Semua
            </button>
            <button
              v-for="g in GROUPS"
              :key="g"
              type="button"
              class="gt-cat"
              :class="{ on: group === g }"
              @click="group = g"
            >
              {{ g }}
            </button>
          </div>
        </div>
        <div class="gt-main">
          <div
            ref="gridEl"
            class="gt-grid"
            :style="{ gridTemplateColumns: `repeat(2, ${thumbW}px)` }"
          >
            <button
              v-for="it in list"
              :key="it.key"
              type="button"
              class="gt-card"
              @click="choose(it)"
            >
              <span
                class="gt-thumb"
                :style="{ width: thumbW + 'px', height: thumbH(it) + 'px' }"
              >
                <span
                  class="gt-stage"
                  :style="{ width: thumbW + 'px', height: thumbH(it) + 'px' }"
                >
                  <PageStage
                    :page="previewOf(it)"
                    :scale="scale"
                    :height="10"
                    :data="data"
                    editable
                    thumb
                    @measure="mh[it.key] = $event"
                  />
                </span>
              </span>
              <span class="gt-name">{{ it.label }}</span>
              <span class="gt-tag">{{ it.desc }}</span>
            </button>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.gt-body {
  display: flex;
  flex-direction: column;
  color: #004835;
}
.gt-bar {
  position: sticky;
  top: 0;
  z-index: 5;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  padding: 10px 16px;
}
.gt-cats {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
}
.gt-cats::-webkit-scrollbar {
  display: none;
}
.gt-cat {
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
}
.gt-cat:hover {
  background: #f1f5f9;
}
.gt-cat.on {
  background: #004835;
  border-color: #004835;
  color: #fff;
}
.gt-main {
  padding: 16px 14px 24px;
  background: #f8fafc;
}
.gt-grid {
  display: grid;
  gap: 20px 14px;
  justify-content: center;
  align-items: start;
  margin: 0 auto;
}
.gt-card {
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
.gt-thumb {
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
.gt-card:hover .gt-thumb,
.gt-card:focus-visible .gt-thumb {
  border-color: #a8dccb;
  box-shadow:
    0 0 0 2px rgba(168, 220, 203, 0.3),
    0 6px 18px rgba(15, 23, 42, 0.16);
  transform: translateY(-2px);
}
.gt-stage {
  display: block;
  position: relative;
  overflow: hidden;
  pointer-events: none;
}
.gt-stage :deep(*) {
  animation: none !important;
  transition: none !important;
}
.gt-stage :deep([class*="animate__"]) {
  opacity: 1 !important;
  visibility: visible !important;
}
.gt-name {
  font-size: 13px;
  font-weight: 600;
  color: #004835;
  line-height: 1.25;
}
.gt-tag {
  font-size: 11px;
  color: #64748b;
  margin-top: -3px;
}
@media (min-width: 640px) {
  .gt-bar {
    padding: 12px 20px;
  }
  .gt-main {
    padding: 20px;
  }
}
</style>
