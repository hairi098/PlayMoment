<script setup>
// components/editor/ColorSwatches.vue
// Pilih warna yang mudah dipahami: contoh warna sekarang + nama/hex, tombol "Warna lain" (pemilih lengkap),
// dan swatch cepat dengan tanda centang. Dipakai di teks, tombol, dll.
import { computed, ref } from "vue";
import ColorPickModal from "~/components/editor/ColorPickModal.vue";

const model = defineModel({ type: String, default: "" });
const props = defineProps({
  label: { type: String, default: "Warna" },
  defaultValue: { type: String, default: "#000000" },
  title: { type: String, default: "Pilih Warna" },
  swatches: {
    type: Array,
    default: () => [
      "#000000",
      "#ffffff",
      "#3d2b1f",
      "#b76b78",
      "#d4a373",
      "#c9a24d",
      "#2f6f5e",
      "#1e3a5f",
      "#6b4e9b",
      "#e63946",
    ],
  },
});
const NAMES = {
  "#000000": "Hitam",
  "#ffffff": "Putih",
  "#3d2b1f": "Cokelat tua",
  "#b76b78": "Mauve",
  "#d4a373": "Karamel",
  "#c9a24d": "Emas",
  "#2f6f5e": "Hijau",
  "#1e3a5f": "Navy",
  "#6b4e9b": "Ungu",
  "#e63946": "Merah",
  "#96483e": "Bata",
  "#f5e6d3": "Krem",
};
const open = ref(false);
const cur = computed(() => model.value || props.defaultValue);
const low = computed(() => String(cur.value).toLowerCase());
const isCustom = computed(() => !props.swatches.includes(low.value));
const curName = computed(
  () =>
    (!isCustom.value && NAMES[low.value]) || String(cur.value).toUpperCase(),
);
const isLight = (hex) => {
  const h = String(hex).replace("#", "");
  if (h.length < 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
};
</script>

<template>
  <div class="cs">
    <div class="cs-head">
      <span class="cs-cur" :style="{ background: cur }" />
      <span class="cs-txt"
        ><small>{{ label }}</small
        ><b>{{ curName }}</b></span
      >
      <button
        type="button"
        class="cs-more"
        :class="{ on: isCustom }"
        @click="open = true"
      >
        <span class="cs-rainbow" aria-hidden="true"
          ><UIcon name="i-lucide-plus"
        /></span>
        Warna lain
      </button>
    </div>
    <div
      class="cs-sw"
      role="radiogroup"
      :aria-label="`${label}: pilihan cepat`"
    >
      <button
        v-for="c in swatches"
        :key="c"
        type="button"
        role="radio"
        class="cs-b"
        :class="{ on: low === c, light: isLight(c) }"
        :style="{ background: c }"
        :aria-checked="low === c"
        :aria-label="NAMES[c] || c"
        :title="NAMES[c] || c"
        @click="model = c"
      >
        <UIcon v-if="low === c" name="i-lucide-check" class="cs-ck" />
      </button>
    </div>
    <ColorPickModal
      v-model:open="open"
      :model-value="cur"
      :default-value="defaultValue"
      :title="title"
      @update:model-value="model = $event"
    />
  </div>
</template>

<style scoped>
.cs {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.cs-head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.cs-cur {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  box-shadow: inset 0 0 0 2px #fff;
}
.cs-txt {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.2;
}
.cs-txt small {
  font-size: 11px;
  color: #64748b;
}
.cs-txt b {
  font-size: 13px;
  color: #004835;
  font-weight: 700;
}
.cs-more {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 12px 0 6px;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #fff;
  color: #004835;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.cs-more.on {
  border-color: #00664b;
  background: #f0fdfa;
}
.cs-rainbow {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: conic-gradient(
    #ef4444,
    #f59e0b,
    #eab308,
    #22c55e,
    #06b6d4,
    #3b82f6,
    #8b5cf6,
    #ec4899,
    #ef4444
  );
}
.cs-rainbow > * {
  width: 16px;
  height: 16px;
  filter: drop-shadow(0 0 1px rgba(0, 0, 0, 0.5));
}
.cs-sw {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.cs-b {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(15, 23, 42, 0.15);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  transition: transform 0.15s;
}
.cs-b:active {
  transform: scale(0.9);
}
.cs-b.light {
  color: #004835;
}
.cs-b.on {
  box-shadow:
    0 0 0 2px #fff,
    0 0 0 4px #00664b;
}
.cs-ck {
  width: 18px;
  height: 18px;
}
</style>
