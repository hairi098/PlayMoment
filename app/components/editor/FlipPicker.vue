<script setup>
// components/editor/FlipPicker.vue — pilih arah balik foto. h/v = sedang dibalik atau tidak.
defineProps({ h: Boolean, v: Boolean });
const emit = defineEmits(["toggle"]);
</script>

<template>
  <div class="fl">
    <button type="button" :class="{ on: h }" :aria-pressed="h" @click="emit('toggle', 'h')"><UIcon name="i-lucide-flip-horizontal" /> Horizontal</button>
    <button type="button" :class="{ on: v }" :aria-pressed="v" @click="emit('toggle', 'v')"><UIcon name="i-lucide-flip-vertical" /> Vertikal</button>
  </div>
</template>

<style scoped>
.fl { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.fl button { min-height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border: 1px solid #dfe5ec; border-radius: 12px; background: #fff; color: #334155; font-size: 12.5px; font-weight: 700; cursor: pointer; }
.fl button :deep(svg), .fl button > span { width: 22px; height: 22px; }
.fl button.on { border-color: #00664b; background: #eef8f4; color: #004835; }
</style>
