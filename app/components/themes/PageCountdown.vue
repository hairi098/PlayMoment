<script setup>
// components/themes/PageCountdown.vue
// Countdown untuk tema tipe "page": kotak Hari / Jam / Menit / Detik yang menghitung mundur ke el.target.
// Di editor (editable) klik countdown diteruskan ke pembungkus → langsung buka pengaturan (tanpa tombol terpisah).
import { computed } from "vue";
import { usePageTicker } from "~/composables/usePageTicker";
import { countdownTargetMs } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false },
});

const now = usePageTicker();

const parts = computed(() => {
  const t = countdownTargetMs(props.el);
  const diff = Number.isFinite(t) && now.value ? Math.max(0, t - now.value) : 0;
  const s = Math.floor(diff / 1000);
  return [
    { k: "Hari", v: Math.floor(s / 86400) },
    { k: "Jam", v: Math.floor((s % 86400) / 3600) },
    { k: "Menit", v: Math.floor((s % 3600) / 60) },
    { k: "Detik", v: s % 60 },
  ];
});
const pad = (v) => String(v).padStart(2, "0");

const rootStyle = computed(() => ({
  fontFamily: props.el.font,
  color: props.el.color || "#fff",
}));
const boxStyle = computed(() => ({ background: props.el.bg || "#b76b78" }));
// tinggi kotak (el.bh) diatur dari titik/garis tepi di editor; kosong = otomatis
const gridStyle = computed(() =>
  Number(props.el.bh) > 0 ? { height: `${Number(props.el.bh)}px` } : {},
);
const numStyle = computed(() => ({
  fontSize: `${Number(props.el.size) || 20}px`,
}));
</script>

<template>
  <div
    class="pc-root"
    :class="{ editable }"
    :style="rootStyle"
    role="timer"
    aria-label="Hitung mundur menuju acara"
  >
    <div class="pc-grid" :style="gridStyle">
      <div v-for="p in parts" :key="p.k" class="pc-box" :style="boxStyle">
        <span class="pc-num" :style="numStyle">{{ pad(p.v) }}</span>
        <span class="pc-lbl">{{ p.k }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pc-root {
  width: 100%;
}
.pc-root.editable {
  pointer-events: none;
}
.pc-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.pc-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 9px 2px 7px;
  border-radius: 9px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}
.pc-num {
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.pc-lbl {
  font-size: 12px;
  line-height: 1.2;
  opacity: 0.95;
}
</style>
