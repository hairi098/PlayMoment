<template>
  <nav class="bottom-nav" aria-label="Menu editor">
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      class="nav-item"
      :class="{ active: activeNav === item.key, 'nav-center': item.center }"
      :aria-label="item.label"
      @click="$emit('navigate', item.key)"
    >
      <span v-if="item.center" class="nav-center-circle">
        <UIcon :name="item.icon" class="nav-ic" />
      </span>
      <span v-else class="nav-icon">
        <UIcon :name="item.icon" class="nav-ic" />
        <i v-if="item.dot" class="nav-dot" />
      </span>
      <span class="nav-label">{{ item.label }}</span>
    </button>
  </nav>
</template>

<script setup>
// Bottom nav editor (khusus mobile). Item dikirim dari halaman editor:
// [{ key, label, icon: "i-lucide-…", center?: true, dot?: true }]
defineProps({
  items: { type: Array, default: () => [] },
  activeNav: { type: String, default: "" },
});
defineEmits(["navigate"]);
</script>

<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px; /* sama dengan lebar .ep-root */
  background: #fff;
  border-top: 1px solid #edf2f7;
  display: flex;
  align-items: flex-end;
  padding: 6px 4px calc(10px + env(safe-area-inset-bottom, 0px));
  z-index: 40; /* di bawah modal, bar "atur posisi" & snackbar editor */
  box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.07);
}
@media (min-width: 768px) {
  .bottom-nav { display: none; }
}

.nav-item {
  flex: 1;
  min-width: 0;
  min-height: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  background: none;
  border: none;
  cursor: pointer;
  color: #8a94a6;
  padding: 4px 0;
  font-family: inherit;
  transition: color 0.2s;
  -webkit-tap-highlight-color: transparent;
}
.nav-item:active { color: #1a2e45; }
.nav-item.active { color: #3fa89b; }

.nav-icon { position: relative; display: flex; }
.nav-ic { width: 22px; height: 22px; }
.nav-dot {
  position: absolute; top: -1px; right: -3px;
  width: 8px; height: 8px; border-radius: 50%;
  background: #7ecec4; border: 2px solid #fff;
}
.nav-label {
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* Tombol tengah (Tambah Halaman) */
.nav-item.nav-center { color: #1a2e45; }
.nav-center-circle {
  width: 52px;
  height: 52px;
  margin-top: -30px;
  border-radius: 50%;
  background: #7ecec4;
  color: #1a2e45;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid #fff;
  box-shadow: 0 4px 14px rgba(63, 168, 155, 0.4);
  transition: transform 0.15s;
}
.nav-center-circle .nav-ic { width: 26px; height: 26px; }
.nav-item.nav-center:active .nav-center-circle { transform: scale(0.94); }
.nav-item.nav-center .nav-label { font-weight: 700; }
</style>
