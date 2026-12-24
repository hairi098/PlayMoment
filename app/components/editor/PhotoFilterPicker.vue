<script setup>
// components/editor/PhotoFilterPicker.vue
// Pilihan filter foto bergambar (Foto & Galeri): tiap kartu memakai foto asli yang dipilih, plus pengatur intensitas.
import { computed } from "vue";
import { PHOTO_FILTERS, filterFx, filterCss } from "~/utils/photo-filters";

const props = defineProps({
  fx: { type: Object, default: undefined }, // el.fx
  photo: { type: String, default: "" },
  row: { type: Boolean, default: false }, // HP: satu baris yang digeser ke samping
});
const emit = defineEmits(["update:fx"]);

// "asli" bila tanpa efek; "" bila efek lama (dari slider) yang tidak cocok dengan filter mana pun
const active = computed(() => props.fx?.f || (props.fx && Object.keys(props.fx).length ? "" : "asli"));
const amount = computed(() => props.fx?.fi ?? 100);
const current = computed(() => PHOTO_FILTERS.find((f) => f.k === active.value));
const thumbs = PHOTO_FILTERS.map((f) => ({ ...f, css: filterCss(filterFx(f.k)) }));
const bg = computed(() => (props.photo ? { backgroundImage: `url("${props.photo.replace(/"/g, "%22")}")` } : {}));
const pick = (k) => emit("update:fx", filterFx(k));
const setAmount = (v) => emit("update:fx", filterFx(active.value, Number(v)));
</script>

<template>
  <div class="pf">
    <div class="pf-grid" :class="{ row }" role="radiogroup" aria-label="Filter foto">
      <button v-for="f in thumbs" :key="f.k" type="button" role="radio" class="pf-item" :class="{ on: active === f.k }" :aria-checked="active === f.k" @click="pick(f.k)">
        <span class="pf-frame">
          <span class="pf-img" :style="[bg, { filter: f.css }]" />
          <span v-if="active === f.k" class="pf-check"><UIcon name="i-lucide-check" /></span>
        </span>
        <span class="pf-name">{{ f.l }}</span>
      </button>
    </div>

    <div v-if="current && current.k !== 'asli'" class="pf-amount">
      <label for="pf-int">Intensitas {{ current.l }}</label>
      <b>{{ amount }}%</b>
      <input id="pf-int" type="range" min="10" max="100" step="5" :value="amount" @input="setAmount($event.target.value)" />
    </div>
  </div>
</template>

<style scoped>
.pf { display: flex; flex-direction: column; gap: 14px; }
.pf-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 10px; }
.pf-grid.row { display: flex; overflow-x: auto; scrollbar-width: none; }
.pf-grid.row .pf-item { flex: 0 0 68px; }
.pf-item { display: flex; flex-direction: column; gap: 6px; padding: 0; border: 0; background: transparent; cursor: pointer; }
.pf-frame { position: relative; display: block; aspect-ratio: 4 / 5; border-radius: 10px; padding: 2px; border: 2px solid transparent; transition: border-color .15s; }
.pf-item:hover .pf-frame { border-color: #cbd5e1; }
.pf-item.on .pf-frame { border-color: #00664b; }
.pf-item:focus-visible { outline: none; }
.pf-item:focus-visible .pf-frame { box-shadow: 0 0 0 3px rgba(0, 102, 75, .3); }
.pf-img { display: block; width: 100%; height: 100%; border-radius: 6px; background: linear-gradient(160deg, #9cc3df 0%, #e8c9a8 50%, #6f8f5f 100%) center / cover no-repeat; }
.pf-check { position: absolute; right: 6px; bottom: 6px; width: 20px; height: 20px; border-radius: 50%; background: #00664b; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; box-shadow: 0 0 0 2px #fff; }
.pf-name { font-size: 12px; font-weight: 600; color: #475569; text-align: center; }
.pf-item.on .pf-name { color: #004835; font-weight: 800; }
.pf-amount { display: grid; grid-template-columns: 1fr auto; gap: 6px 8px; padding-top: 12px; border-top: 1px solid #e6edf3; font-size: 12.5px; color: #334155; }
.pf-amount b { color: #004835; font-size: 12px; }
.pf-amount input { grid-column: 1 / -1; width: 100%; accent-color: #00664b; }
</style>
