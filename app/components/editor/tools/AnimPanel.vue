<script setup>
// components/editor/tools/AnimPanel.vue
// Panel ANIMASI masuk (animate.css) — dipakai bersama oleh semua bar alat elemen (foto, tombol, countdown, peta, RSVP).
import AnimPicker from "~/components/editor/AnimPicker.vue";
defineProps({ el: { type: Object, required: true } });
</script>

<template>
  <div class="ts-anim">
    <AnimPicker
      v-model="el.anim"
      v-model:delay="el.delay"
      v-model:dur="el.dur"
    />
    <div class="ts-two">
      <label class="ts-field">
        <span class="ts-lbl">Mulai setelah (detik)</span>
        <input
          v-model.number="el.delay"
          type="number"
          min="0"
          max="10"
          step="0.1"
          class="ts-num wide"
        />
      </label>
      <label class="ts-field">
        <span class="ts-lbl">Lama (detik)</span>
        <input
          v-model.number="el.dur"
          type="number"
          min="0.2"
          max="5"
          step="0.1"
          class="ts-num wide"
        />
      </label>
    </div>
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
<style scoped>
.ts-anim {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
