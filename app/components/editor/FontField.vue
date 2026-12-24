<script setup>
// components/editor/FontField.vue
// Pengganti <select> font: tombol yang menampilkan nama font (ditulis dengan font itu sendiri); diketuk → modal "Pilih Font".
import { ref, watch, computed } from "vue";
import FontPickerModal from "~/components/editor/FontPickerModal.vue";
import { PAGE_FONTS } from "~/utils/page-defaults";
import { fontNameOf, ensureFontValue } from "~/utils/page-fonts";

const model = defineModel({ type: String, default: "" });
const props = defineProps({
  previewText: { type: String, default: "" },
  size: { type: Number, default: 24 },
  color: { type: String, default: "#000000" },
  bold: { type: Boolean, default: false },
  italic: { type: Boolean, default: false },
});
const open = ref(false);
const SKIP = PAGE_FONTS.map((f) => f.value);
const label = computed(() => {
  const hit = PAGE_FONTS.find((f) => f.value === model.value);
  return hit?.label || fontNameOf(model.value) || "Pilih font";
});
watch(
  [model, () => props.bold],
  () => ensureFontValue(model.value, props.bold, SKIP),
  { immediate: true },
);
</script>

<template>
  <span class="ff">
    <button
      type="button"
      class="ff-btn"
      :style="{ fontFamily: model || undefined }"
      @click.prevent="open = true"
    >
      <span class="ff-t">{{ label }}</span>
      <UIcon name="i-lucide-chevron-down" class="ff-i" />
    </button>
    <FontPickerModal
      v-model:open="open"
      v-model="model"
      :preview-text="previewText"
      :size="size"
      :color="color"
      :bold="bold"
      :italic="italic"
    />
  </span>
</template>

<style scoped>
.ff {
  display: flex;
  flex: 1;
  min-width: 0;
}
.ff-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  height: 36px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 0 10px;
  font-size: 15px;
  background: #fff;
  color: #004835;
  cursor: pointer;
  text-align: left;
}
.ff-btn:hover {
  border-color: #94a3b8;
}
.ff-t {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ff-i {
  flex-shrink: 0;
  color: #64748b;
}
</style>
