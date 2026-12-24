<script setup>
// components/editor/EditToolBar.vue
// Deretan alat di bawah panel edit (HP/tablet), dipakai SEMUA jenis elemen: teks, foto, tombol, RSVP, peta, dll.
// Rata kiri; saat alat diklik bar bergeser secukupnya supaya tombol di sebelahnya ikut kelihatan.
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from "vue";

const props = defineProps({
  tools: { type: Array, default: () => [] }, // [{ k, label, icon }]
  label: { type: String, default: "Alat edit" },
  toggle: { type: Boolean, default: false }, // true = ketuk alat yang sedang aktif lagi → tidak ada alat aktif (panel menutup)
});
const tool = defineModel({ type: String, default: "" });

const barEl = ref(null);
// keyboard HP muncul → deretan alat disembunyikan dulu (muncul lagi saat keyboard ditutup)
const kbOpen = ref(false);
const syncKb = () => {
  const v = window.visualViewport;
  kbOpen.value = !!v && window.innerHeight - v.height > 140;
};
onMounted(() => {
  syncKb();
  window.visualViewport?.addEventListener("resize", syncKb);
});
onBeforeUnmount(() =>
  window.visualViewport?.removeEventListener("resize", syncKb),
);
function revealNeighbors(smooth = true) {
  const bar = barEl.value;
  const btn = bar?.querySelector(".etb-tool.on");
  if (!bar || !btn) return;
  const prev = btn.previousElementSibling || btn;
  const next = btn.nextElementSibling || btn;
  const pad = 8;
  const from = prev.offsetLeft - pad;
  const to = next.offsetLeft + next.offsetWidth + pad;
  let left = null;
  if (from < bar.scrollLeft) left = from;
  else if (to > bar.scrollLeft + bar.clientWidth) left = to - bar.clientWidth;
  if (left !== null)
    bar.scrollTo({
      left: Math.max(0, left),
      behavior: smooth ? "smooth" : "auto",
    });
}
function pick(k) {
  tool.value = props.toggle && tool.value === k && k !== "edit" ? "" : k;
  if (navigator.vibrate) navigator.vibrate(8);
}
watch(tool, () => nextTick(() => revealNeighbors(true)));
watch(
  () => props.tools.map((t) => t.k).join(),
  () => nextTick(() => revealNeighbors(false)),
);
onMounted(() => nextTick(() => revealNeighbors(false)));
</script>

<template>
  <div
    v-show="!kbOpen"
    ref="barEl"
    class="etb"
    role="tablist"
    :aria-label="label"
  >
    <button
      v-for="t in tools"
      :key="t.k"
      type="button"
      role="tab"
      class="etb-tool"
      :data-tool="t.k"
      :class="{ on: tool === t.k }"
      :aria-selected="tool === t.k"
      @click="pick(t.k)"
    >
      <UIcon :name="t.icon" class="etb-ic" />
      <span>{{ t.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.etb {
  position: relative;
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  width: 100%;
  padding: 8px 4px 4px;
  box-sizing: border-box;
  -webkit-mask-image: linear-gradient(
    90deg,
    #000 calc(100% - 24px),
    transparent 100%
  );
  mask-image: linear-gradient(90deg, #000 calc(100% - 24px), transparent 100%);
}
.etb::-webkit-scrollbar {
  display: none;
}
.etb-tool {
  flex: 1 0 auto;
  min-width: 66px;
  min-height: 44px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 4px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    color 0.2s,
    background-color 0.2s,
    transform 0.2s;
}
.etb-tool:active {
  transform: scale(0.94);
}
.etb-ic {
  width: 22px;
  height: 22px;
  transition: transform 0.2s;
}
.etb-tool.on {
  background: #ccfbf1;
  color: #00664b;
}
.etb-tool.on .etb-ic {
  transform: translateY(-1px) scale(1.1);
}
@media (prefers-reduced-motion: reduce) {
  .etb-tool,
  .etb-ic {
    transition: none;
  }
}
</style>
