<script setup>
// components/editor/TextEffectField.vue
// Tombol "Efek & Bentuk" untuk modal edit teks → membuka modal Efek. `el` = draft modal edit.
import { ref } from "vue";
import TextEffectModal from "~/components/editor/TextEffectModal.vue";
import { fxLabel, isCurved } from "~/utils/text-fx";

defineProps({ el: { type: Object, required: true } });
const open = ref(false);
</script>

<template>
  <div class="tef">
    <button type="button" class="tef-btn" @click.prevent="open = true">
      <UIcon name="i-lucide-sparkles" />
      <span class="tef-t">Gaya Teks</span>
      <span class="tef-v"
        >{{ fxLabel(el) }}{{ isCurved(el) ? " · Lengkung" : "" }}</span
      >
      <UIcon name="i-lucide-chevron-right" class="tef-c" />
    </button>
    <TextEffectModal v-model:open="open" :el="el" />
  </div>
</template>

<style scoped>
.tef {
  width: 100%;
}
.tef-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 40px;
  padding: 0 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
  color: #004835;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}
.tef-btn:hover {
  border-color: #94a3b8;
}
.tef-t {
  flex: 1;
}
.tef-v {
  font-size: 12px;
  font-weight: 600;
  color: #00664b;
}
.tef-c {
  color: #64748b;
}
</style>
