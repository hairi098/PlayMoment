<template>
  <!-- Preview tema: undangan dirender langsung layar penuh (tanpa bingkai HP / top bar / bar harga).
       Hanya ada dua kontrol kecil melayang: kembali & "Gunakan Tema Ini". -->
  <div class="pt-page">
    <component
      :is="currentThemeComponent"
      v-if="currentThemeComponent && ready"
      :preview-mode="true"
    />

    <div v-else-if="!currentThemeComponent" class="pt-not-found">
      <p>Tema tidak ditemukan</p>
      <button type="button" @click="$router.push('/tema')">
        Kembali ke pilih tema
      </button>
    </div>

    <template v-if="currentThemeComponent">
      <button
        type="button"
        class="pt-back"
        aria-label="Kembali"
        @click="goBack"
      >
        <svg
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2.4"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="m15 19-7-7 7-7"
          />
        </svg>
      </button>
      <button type="button" class="pt-use" @click="handleGunakan">
        <svg
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2.6"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        Gunakan Tema Ini
      </button>
    </template>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  defineAsyncComponent,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import { getAllThemes, resolveThemeKey } from "~/config/themes";
import { useAuth } from "~/composables/useAuth";
import { useUndanganStore } from "~/stores/useUndanganStore";

const route = useRoute();
const router = useRouter();
const store = useUndanganStore();
const { requireCustomerForSelect } = useAuth();

// URL boleh memakai slug publik ("soft-romance") atau kunci lama ("tema-2" / "tema2") → semuanya jadi kunci "tema-2".
const temaSlug = computed(() =>
  resolveThemeKey(route.params.slug ?? route.params.tema),
);
const allThemes = getAllThemes();
const temaInfo = computed(
  () => allThemes.find((t) => t.slug === temaSlug.value) || null,
);

const THEME_MAP = {
  "tema-1": defineAsyncComponent(() => import("@/components/themes/Tema1.vue")),
  "tema-2": defineAsyncComponent(
    () => import("@/components/themes/TemaPage.vue"),
  ),
};
const currentThemeComponent = computed(() => THEME_MAP[temaSlug.value] || null);

// Preview selalu memakai isi contoh bawaan tema, bukan sisa data undangan yang terakhir dibuka/diedit di sesi ini.
// Data store yang sedang aktif disimpan dulu, preview jalan di store kosong, lalu data semula dikembalikan saat ditutup.
const ready = ref(false);
let saved = null;
onMounted(() => {
  saved = store.$snapshot();
  store.$reset();
  if (temaInfo.value) {
    store.setTema(temaSlug.value);
    store.applyTemaColors(temaSlug.value);
  }
  ready.value = true;
});
onBeforeUnmount(() => {
  store.$reset();
  store.$restore(saved);
});

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push("/tema");
}

// ── Gunakan tema → wajib login customer dulu ──
function handleGunakan() {
  const target = {
    path: "/atur-undangan",
    query: { tema: temaInfo.value?.urlSlug || temaSlug.value },
  };
  if (!requireCustomerForSelect(target)) return;
  router.push(target);
}
</script>

<style scoped>
.pt-page {
  position: fixed;
  inset: 0;
  background: #e9e6e1;
  overflow: hidden;
}

.pt-back {
  position: fixed;
  top: 14px;
  left: 14px;
  z-index: 50;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #4a3a3a;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(4px);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  transition: transform 0.15s;
}
.pt-back:active {
  transform: scale(0.92);
}

.pt-use {
  position: fixed;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  z-index: 50;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 22px;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  font:
    700 14px/1 "Work Sans",
    system-ui,
    sans-serif;
  color: #fff;
  background: #b76b78;
  white-space: nowrap;
  box-shadow: 0 6px 20px rgba(183, 107, 120, 0.45);
  transition:
    transform 0.15s,
    box-shadow 0.15s;
}
.pt-use:hover {
  box-shadow: 0 8px 24px rgba(183, 107, 120, 0.55);
}
.pt-use:active {
  transform: translateX(-50%) scale(0.96);
}

.pt-not-found {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: #6b7280;
  font-family: system-ui, sans-serif;
}
.pt-not-found button {
  padding: 10px 18px;
  border: 0;
  border-radius: 999px;
  background: #b76b78;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
</style>
