<script setup>
// components/themes/GiftChip.vue
// Chip emas ala kartu ATM. Ukuran dasar 70×50, diskalakan lewat prop `width` (tinggi mengikuti rasio 7:5).
defineProps({ width: { type: Number, default: 70 } });
</script>

<template>
  <div class="chip" :style="{ width: width + 'px', height: (width * 5) / 7 + 'px' }" aria-hidden="true">
    <i class="h" style="top: 25%" />
    <i class="h" style="bottom: 25%" />
    <i class="h" style="bottom: 50%; left: 70%; right: 0" />
    <i class="h" style="bottom: 50%; left: 0; right: 70%" />
    <i class="v" style="left: 30%" />
    <i class="v" style="right: 30%" />
  </div>
</template>

<style scoped>
.chip { position: relative; flex: none; border-radius: .5rem; overflow: hidden; background: linear-gradient(113deg, rgba(213, 172, 63, 1) 0%, rgba(255, 224, 136, 1) 50%, rgba(193, 140, 1, 1) 100%); }
.chip i { position: absolute; background: #a17712; border-radius: .5rem; }
.chip .h { height: 1px; left: 0; right: 0; }
.chip .v { width: 1px; top: 0; bottom: 0; }
</style>
