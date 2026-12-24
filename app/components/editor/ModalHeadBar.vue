<script setup>
// components/editor/ModalHeadBar.vue
// Header modal Tema 1 (mis. "Acara") di atas halaman pada layar edit teks / foto / tombol / galeri.
// Ketuk header → layar edit header (ModalHeadOverlay): ketik judul langsung + alat teks, dan pengaturan warna header (bar alat di bawah).
// Data dari SectionTemplate lewat provide("pageModalHead") = { section, titleKey, def, title, bg, color, body, page, stageH, data }.
import { ref, computed } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";
import ModalHeadOverlay from "~/components/editor/ModalHeadOverlay.vue";

const props = defineProps({
  head: { type: Object, required: true },
  bleed: { type: Boolean, default: false },
}); // bleed = tembus padding kartu (14px) → kiri-kanan menempel ke dinding kartu, radius atas tetap
const store = useUndanganStore();
const open = ref(false);
// gaya judul tersimpan (font, warna, tebal, miring) ikut terlihat di sini
const st = computed(
  () =>
    (store.sectionContents?.elStyles || {})[
      `sec.${props.head.section}.${props.head.titleKey}`
    ] || {},
);
const titleStyle = computed(() => ({
  ...(st.value.font ? { fontFamily: st.value.font } : {}),
  ...(st.value.color ? { color: st.value.color } : {}),
  ...(st.value.bold !== undefined
    ? { fontWeight: st.value.bold ? 800 : 400 }
    : {}),
  ...(st.value.italic ? { fontStyle: "italic" } : {}),
}));
</script>

<template>
  <button
    type="button"
    class="mhb"
    :class="{ bleed }"
    :style="{ background: head.bg, color: head.color }"
    aria-label="Edit judul & warna header"
    @click.stop="open = true"
  >
    <span class="mhb-t" :style="titleStyle">{{ head.title }}</span>
    <span class="mhb-ed" aria-hidden="true">✎</span>
  </button>
  <ModalHeadOverlay v-if="open" :head="head" @close="open = false" />
</template>

<style scoped>
.mhb {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: 16px 16px 0 0;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.mhb.bleed {
  width: calc(100% + 28px);
  max-width: none;
  margin: 0 -14px;
}
.mhb-t {
  min-width: 0;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.3px;
  color: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mhb-ed {
  flex: 0 0 auto;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 900;
  color: #fff;
  background: rgba(0, 0, 0, 0.25);
  border: 1.5px solid rgba(255, 255, 255, 0.5);
}
</style>
