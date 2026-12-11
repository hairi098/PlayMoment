<script setup>
// components/editor/GalleryLayoutCards.vue
// Pilih susunan galeri secara VISUAL: tombol menampilkan susunan yang dipakai (denah mini), diketuk → modal berisi
// semua susunan sebagai gambar. Tidak ada dropdown teks. modelValue kosong = mode "Bebas" (atur letak sendiri).
import { computed, ref } from "vue";
import { GALLERY_PRESETS } from "~/utils/page-defaults";

const props = defineProps({ modelValue: { type: String, default: "" }, inline: { type: Boolean, default: false } }); // inline = deretan layout langsung tampil (tanpa modal)
const emit = defineEmits(["update:modelValue"]);
const open = ref(false);
// Modal ini dibuka dari DALAM modal edit elemen (z-[100011]) → harus lebih tinggi supaya tidak tertimpa
const modalUi = {
  overlay: "z-[100020]",
  content: "z-[100021] w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]",
  description: "!text-slate-500 dark:!text-slate-500"
};

const items = computed(() =>
  GALLERY_PRESETS.filter((p) => !p.hidden).map((p) => {
    const rows = Math.max(...p.cells.map((c) => c[2] + c[3] - 1));
    const ratio = 300 / (rows * p.u); // lebar halaman 300px : tinggi susunan
    return {
      value: p.value,
      label: p.label,
      count: p.cells.length,
      cells: p.cells.map(([c, cs, r, rs]) => ({ gridColumn: `${c} / span ${cs}`, gridRow: `${r} / span ${rs}` })),
      style: { gridTemplateColumns: `repeat(${p.cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)`, aspectRatio: ratio.toFixed(3), ...(ratio >= 1 ? { width: "100%" } : { height: "100%" }) }
    };
  })
);
const current = computed(() => items.value.find((p) => p.value === props.modelValue) || null);
function choose(v) {
  emit("update:modelValue", v);
  open.value = false;
}
</script>

<template>
  <div v-if="inline" class="lc-row" role="radiogroup" aria-label="Layout galeri">
    <button v-for="p in items" :key="p.value" type="button" class="lc-card lc-mini-card" :class="{ on: modelValue === p.value }" role="radio" :aria-checked="modelValue === p.value" @click="emit('update:modelValue', p.value)">
      <span class="lc-stage xs"><span class="lc-mini" :style="p.style"><i v-for="(s, k) in p.cells" :key="k" :style="s" /></span></span>
      <span class="lc-lbl">{{ p.label }}</span>
    </button>
  </div>
  <div v-else>
    <button type="button" class="lc-current" aria-haspopup="dialog" @click="open = true">
      <span class="lc-stage sm">
        <span v-if="current" class="lc-mini" :style="current.style"><i v-for="(s, k) in current.cells" :key="k" :style="s" /></span>
        <UIcon v-else name="i-lucide-move" class="lc-free-ic" />
      </span>
      <span class="lc-info">
        <b>{{ current ? current.label : "Susunan bebas" }}</b>
        <small>{{ current ? `${current.count} foto · ketuk untuk mengganti susunan` : "Letak tiap frame diatur sendiri · ketuk untuk memilih susunan siap pakai" }}</small>
      </span>
      <UIcon name="i-lucide-chevron-right" />
    </button>

    <UModal v-model:open="open" title="Pilih susunan foto" description="Ketuk salah satu susunan di bawah ini." :ui="modalUi">
      <template #body>
        <div class="lc-grid" role="radiogroup" aria-label="Susunan foto">
          <button v-for="p in items" :key="p.value" type="button" class="lc-card" :class="{ on: modelValue === p.value }" role="radio" :aria-checked="modelValue === p.value" @click="choose(p.value)">
            <span class="lc-stage"><span class="lc-mini" :style="p.style"><i v-for="(s, k) in p.cells" :key="k" :style="s" /></span></span>
            <span class="lc-lbl">{{ p.label }}</span>
            <span v-if="modelValue === p.value" class="lc-tick" aria-hidden="true"><UIcon name="i-lucide-check" /></span>
          </button>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.lc-current { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 72px; padding: 10px 12px; border: 1.5px solid #7ecec4; border-radius: 14px; background: #e6f4f1; color: #0f766e; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.lc-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.lc-info b { font-size: 14px; color: #1a2e45; }
.lc-info small { font-size: 12px; color: #475569; line-height: 1.3; }
.lc-stage { width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; }
.lc-stage.sm { width: 52px; height: 52px; flex-shrink: 0; }
.lc-free-ic { width: 26px; height: 26px; }
.lc-mini { display: grid; gap: 2px; }
.lc-mini i { display: block; background: #94a3b8; border-radius: 2px; min-width: 0; min-height: 0; }
.lc-current .lc-mini i, .lc-card.on .lc-mini i { background: #0f766e; }
.lc-row { display: flex; gap: 8px; overflow-x: auto; padding: 2px 2px 6px; scroll-snap-type: x proximity; }
.lc-mini-card { flex: 0 0 74px; scroll-snap-align: start; padding: 6px 4px 5px; gap: 4px; }
.lc-stage.xs { width: 52px; height: 52px; }
.lc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.lc-card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; min-height: 44px; padding: 10px 6px 8px; border: 1.5px solid #e2e8f0; border-radius: 12px; background: #fff; color: #1a2e45; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: border-color .15s, background .15s; }
.lc-card.on { border-color: #7ecec4; background: #e6f4f1; box-shadow: 0 0 0 2px rgba(126, 206, 196, .35); }
.lc-lbl { font-size: 12px; line-height: 1.25; text-align: center; font-weight: 600; }
.lc-tick { position: absolute; top: 5px; right: 5px; width: 20px; height: 20px; border-radius: 999px; background: #7ecec4; color: #1a2e45; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; }
@media (max-width: 340px) { .lc-grid { grid-template-columns: repeat(2, 1fr); } }
</style>
