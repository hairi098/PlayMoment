<template>
  <nav class="bottom-nav" aria-label="Menu editor">
    <!-- Khusus desktop: tombol Tambah paling atas (hanya tambah halaman / layout) -->
    <button
      v-if="desktopTop"
      type="button"
      class="nav-item nav-center nav-d"
      :aria-label="desktopTop.label"
      @click="$emit('navigate', desktopTop.key)"
    >
      <span class="nav-center-circle"><UIcon :name="desktopTop.icon" class="nav-ic" /></span>
      <span class="nav-label">{{ desktopTop.label }}</span>
    </button>

    <!-- Khusus desktop: elemen yang bisa ditambah -->
    <div v-if="elements.length" class="nav-d nav-scroll">
      <span class="nav-d nav-dhead">Elemen</span>
      <button
        v-for="el in elements"
        :key="el.k"
        type="button"
        class="nav-item nav-d nav-el"
        :aria-label="`Tambah ${el.label}`"
        @click="$emit('add', el.k)"
      >
        <span class="nav-icon"><UIcon :name="el.icon" class="nav-ic" /></span>
        <span class="nav-label">{{ el.label }}</span>
      </button>
    </div>

    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      class="nav-item"
      :class="{ active: activeNav === item.key, 'nav-center': item.center, 'nav-m': item.center || utility.length }"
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

    <!-- Desktop: menu proyek (ikon + label), selalu menempel di bawah -->
    <div v-if="utility.length" class="nav-d nav-util">
      <span class="nav-d nav-dhead nav-dhead-u">Menu</span>
      <button
        v-for="u in utility"
        :key="u.key"
        type="button"
        class="nav-ubtn"
        :class="{ active: activeNav === u.key, 'is-cta': u.cta }"
        :title="u.label"
        :aria-label="u.label"
        :data-tour="`sc-${u.key}`"
        @click="$emit('navigate', u.key)"
      >
        <span class="nav-uicon">
          <UIcon :name="u.icon" class="nav-uic" />
          <i v-if="u.dot" class="nav-dot nav-dot-u" />
        </span>
        <span class="nav-ulabel">{{ u.label }}</span>
      </button>
    </div>
  </nav>
</template>

<script setup>
// Bottom nav editor (khusus mobile). Item dikirim dari halaman editor:
// [{ key, label, icon: "i-lucide-…", center?: true, dot?: true }]
// Desktop: `desktopTop` = tombol Tambah di paling atas ({ key, label, icon }), `elements` = [{ k, label, icon }] elemen yang bisa ditambah.
defineProps({
  items: { type: Array, default: () => [] },
  activeNav: { type: String, default: "" },
  desktopTop: { type: Object, default: null },
  elements: { type: Array, default: () => [] },
  utility: { type: Array, default: () => [] },
});
defineEmits(["navigate", "add"]);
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
.nav-item:active { color: #004835; }
.nav-item.active { color: #1f7a61; }

.nav-icon { position: relative; display: flex; }
.nav-ic { width: 22px; height: 22px; }
.nav-dot {
  position: absolute; top: -1px; right: -3px;
  width: 8px; height: 8px; border-radius: 50%;
  background: #a8dccb; border: 2px solid #fff;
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
.nav-item.nav-center { color: #004835; }
.nav-center-circle {
  width: 52px;
  height: 52px;
  margin-top: -30px;
  border-radius: 50%;
  background: #a8dccb;
  color: #004835;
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

.nav-d { display: none; }

/* Desktop/tablet (gaya Canva): rail menu menempel penuh di kiri layar */
@media (min-width: 768px) {
  .bottom-nav {
    top: 0;
    bottom: 0;
    left: 0;
    transform: none;
    width: 88px;
    max-width: none;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: 8px;
    padding: 18px 8px 24px;
    background: #fff;
    border: 0;
    border-right: 1px solid #e6e9ee;
    border-radius: 0;
    box-shadow: none;
    overflow: hidden; /* "+" di atas dan pintasan di bawah diam; hanya elemen yang digulir */
  }
  .nav-scroll { flex: 1; min-height: 0; flex-direction: column; gap: 4px; overflow-y: auto; scrollbar-width: none; -ms-overflow-style: none; }
  .nav-scroll::-webkit-scrollbar { display: none; }
  /* Menu proyek: kelompok sendiri di bawah, ikon + label supaya jelas fungsinya */
  .nav-util.nav-d { flex: none; margin-top: auto; flex-direction: column; gap: 2px; padding-top: 6px; border-top: 1px solid #e6e9ee; }
  .nav-dhead-u { padding-top: 4px; }
  .nav-ubtn { position: relative; width: 100%; min-height: clamp(40px, 5vh, 46px); border: 0; border-radius: 10px; background: transparent; color: #475569; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; cursor: pointer; font-family: inherit; transition: background-color .15s, color .15s; }
  .nav-ubtn:hover { background: #f1f5f9; color: #004835; }
  .nav-ubtn.active { background: #eef8f4; color: #004835; }
  .nav-ubtn.is-cta { margin-top: 4px; background: #a8dccb; color: #004835; }
  .nav-ubtn.is-cta:hover { background: #bfe7da; color: #004835; }
  .nav-uicon { position: relative; display: flex; }
  .nav-uic { width: 19px; height: 19px; }
  .nav-ulabel { font-size: 10px; font-weight: 600; line-height: 1.1; white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  .nav-dot-u { border-color: #fff; }
  .nav-ubtn:focus-visible, .nav-item:focus-visible { outline: 2px solid #00664b; outline-offset: 1px; }
  .nav-item { flex: none; min-height: clamp(48px, 6vh, 60px); justify-content: center; gap: 7px; border-radius: 14px; transition: color 0.2s, background-color 0.2s; }
  .nav-item { color: #475569; }
  .nav-item:hover { background: #f1f5f9; color: #004835; }
  .nav-item:active { color: #004835; }
  .nav-item.active { background: #eef8f4; color: #004835; }
  .nav-ic { width: 22px; height: 22px; }
  .nav-label { font-size: 11px; font-weight: 600; }
  .nav-center-circle { width: 36px; height: 36px; margin-top: 0; border-width: 0; box-shadow: none; background: #004835; color: #fff; }
  .nav-center-circle .nav-ic { width: 20px; height: 20px; }
  .nav-item.nav-center { margin: 6px 0; padding: 0; color: #004835; }
  .nav-item.nav-center .nav-label { margin-top: 2px; }
    .nav-d { display: flex; }
  .nav-m { display: none; } /* "Tambah" versi HP (menu) tidak dipakai di desktop */
  .nav-item.nav-d.nav-center { margin: 0 0 6px; min-height: clamp(64px, 8vh, 76px); gap: 6px; background: #fff; border: 1px solid #e6e9ee; }
  .nav-item.nav-d.nav-center:hover { background: #eef8f4; border-color: #a8dccb; }
  .nav-dhead { display: block; padding: 8px 4px 4px; font-size: 10px; font-weight: 700; color: #94a3b8; text-align: center; line-height: 1.2; }
  .nav-el { min-height: clamp(58px, 6.8vh, 68px); }
  .nav-dsep { display: block; height: 1px; margin: 12px 8px; background: #e6e9ee; flex: none; }
}
/* Desktop lebar: navbar penuh di atas (52px), rail menempel di bawahnya */
@media (min-width: 1024px) {
  .bottom-nav { top: 52px; }
  .nav-util.nav-d { display: none; } /* menu proyek pindah ke topbar */
}

/* ── Desktop: rail melayang, sudut membulat ── */
@media (min-width: 768px) {
  .bottom-nav { top: 8px; bottom: 8px; left: 8px; width: 72px; gap: 4px; padding: 8px 6px; border: 1px solid #e6e9ee; border-radius: 18px; box-shadow: 0 8px 24px rgba(15, 23, 42, .08), 0 1px 2px rgba(15, 23, 42, .05); }
  .nav-item { min-height: 52px; gap: 5px; border-radius: 12px; }
  .nav-ic { width: 20px; height: 20px; }
  .nav-label { font-size: 10.5px; }
  .nav-item.nav-d.nav-center { flex: none; margin: 0; min-height: 60px; gap: 5px; border: 0; background: #eef8f4; color: #004835; }
  .nav-item.nav-d.nav-center:hover { background: #e0f2ec; }
  .nav-center-circle { width: 30px; height: 30px; border-radius: 10px; }
  .nav-center-circle .nav-ic { width: 18px; height: 18px; }
  .nav-scroll { gap: 2px; border-radius: 12px; }
  .nav-dhead { flex: none; margin-top: 4px; padding: 8px 0 4px; border-top: 1px solid #e6e9ee; font-weight: 600; }
  .nav-el { min-height: 52px; }
}
@media (min-width: 1024px) {
  .bottom-nav { top: 60px; }
}
</style>
