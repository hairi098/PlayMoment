<script setup>
// components/editor/ColorField.vue
// Pengganti <input type="color">: lingkaran warna kecil; diketuk → modal "Pilih Warna" (dengan opacity).
import { ref } from "vue";
import ColorPickModal from "~/components/editor/ColorPickModal.vue";

const model = defineModel({ type: String, default: "" });
const props = defineProps({
  defaultValue: { type: String, default: "#000000" },
  title: { type: String, default: "Pilih Warna" },
  alpha: { type: Boolean, default: true },
});
const open = ref(false);
</script>

<template>
  <span class="cf">
    <button
      type="button"
      class="cf-btn"
      :aria-label="title"
      @click.prevent="open = true"
    >
      <i :style="{ background: model || defaultValue }" />
    </button>
    <ColorPickModal
      v-model:open="open"
      :model-value="model || defaultValue"
      :default-value="defaultValue"
      :title="title"
      :alpha="alpha"
      @update:model-value="model = $event"
    />
  </span>
</template>

<style scoped>
.cf {
  display: inline-flex;
  vertical-align: middle;
}
.cf-btn {
  position: relative;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  overflow: hidden;
  cursor: pointer;
  background: repeating-conic-gradient(#d1d5db 0 25%, #fff 0 50%) 0 0 / 8px 8px;
}
.cf-btn i {
  position: absolute;
  inset: 0;
}
.cf-btn:hover {
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.35);
}
</style>
