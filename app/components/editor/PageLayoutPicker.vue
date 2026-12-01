<script setup>
// components/editor/PageLayoutPicker.vue
// Modal "Pilih Layout Halaman": daftar layout per kategori dengan preview asli (PageStage versi kecil).
// Emit "select" membawa halaman BARU yang sudah jadi; induk yang menyisipkannya ke daftar halaman.
import { ref, computed } from "vue";
import { LAYOUTS, LAYOUT_CATEGORIES, BLANK_LAYOUT } from "~/utils/page-layouts";
import { PAGE_STAGE } from "~/utils/page-defaults";
import PageStage from "~/components/themes/PageStage.vue";

const open = defineModel("open", { type: Boolean, default: false });
defineProps({ data: { type: Object, default: () => ({}) } }); // data undangan → foto terikat tampil di preview
const emit = defineEmits(["select"]);

const THUMB_W = 150;
const scale = THUMB_W / PAGE_STAGE.width;
const thumbH = Math.round(PAGE_STAGE.height * scale);

const category = ref("");
const categories = computed(() => LAYOUT_CATEGORIES.filter((c) => LAYOUTS.some((l) => l.category === c)));
// Preview dibangun sekali per layout (bukan tiap render) supaya thumbnail tidak berkedip.
const previews = LAYOUTS.map((l) => ({ ...l, page: l.build() }));
const blankPreview = { ...BLANK_LAYOUT, page: BLANK_LAYOUT.build() };
const shown = computed(() => (category.value ? previews.filter((l) => l.category === category.value) : previews));

function choose(layout) {
  emit("select", layout.build()); // halaman baru dengan id unik
  open.value = false;
}

const modalUi = {
  content: "w-[calc(100vw-32px)] max-w-[520px] mx-auto my-auto max-h-[88vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]"
};
</script>

<template>
  <UModal v-model:open="open" title="Pilih Layout Halaman" :ui="modalUi">
    <template #body>
      <div class="lp-body">
        <div class="lp-cats" role="tablist" aria-label="Kategori layout">
          <button type="button" class="lp-cat" :class="{ on: !category }" @click="category = ''">Semua</button>
          <button v-for="c in categories" :key="c" type="button" class="lp-cat" :class="{ on: category === c }" @click="category = c">{{ c }}</button>
        </div>

        <div class="lp-grid">
          <button v-if="!category" type="button" class="lp-card" @click="choose(blankPreview)">
            <span class="lp-thumb lp-blank" :style="{ width: THUMB_W + 'px', height: thumbH + 'px' }">
              <UIcon name="i-lucide-plus" class="lp-plus" />
            </span>
            <span class="lp-name">{{ blankPreview.label }}</span>
          </button>

          <button v-for="l in shown" :key="l.key" type="button" class="lp-card" @click="choose(l)">
            <span class="lp-thumb" :style="{ width: THUMB_W + 'px', height: thumbH + 'px' }">
              <span class="lp-stage" :style="{ width: PAGE_STAGE.width * scale + 'px', height: thumbH + 'px' }">
                <PageStage :page="l.page" :scale="scale" :height="PAGE_STAGE.height" :data="data" :active="false" />
              </span>
            </span>
            <span class="lp-name">{{ l.label }}</span>
            <span class="lp-tag">{{ l.category }}</span>
          </button>
        </div>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.lp-body { display: flex; flex-direction: column; gap: 14px; color: #1a2e45; }
.lp-cats { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: thin; }
.lp-cat { flex-shrink: 0; height: 32px; padding: 0 14px; border-radius: 999px; border: 1px solid #cbd5e1; background: #fff; color: #1a2e45; font-size: 13px; font-weight: 600; white-space: nowrap; }
.lp-cat.on { background: #1a2e45; border-color: #1a2e45; color: #fff; }
.lp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px 12px; justify-items: center; }
.lp-card { display: flex; flex-direction: column; align-items: center; gap: 6px; background: none; border: none; padding: 0; cursor: pointer; }
.lp-thumb { position: relative; display: block; overflow: hidden; border-radius: 10px; border: 1px solid #cbd5e1; background: #fff; transition: box-shadow 0.15s, border-color 0.15s; }
.lp-card:hover .lp-thumb, .lp-card:focus-visible .lp-thumb { border-color: #0d9488; box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.25); }
.lp-stage { display: block; position: relative; overflow: hidden; pointer-events: none; }
.lp-blank { display: flex; align-items: center; justify-content: center; border-style: dashed; border-color: #94a3b8; background: #f8fafc; }
.lp-plus { width: 32px; height: 32px; color: #94a3b8; }
.lp-name { font-size: 13px; font-weight: 600; color: #1a2e45; }
.lp-tag { font-size: 11px; color: #64748b; margin-top: -4px; }
</style>
