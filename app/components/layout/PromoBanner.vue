<script setup>
// components/layout/PromoBanner.vue
// Iklan kode promo di bawah topbar halaman publik (Beranda, Fitur, Tema, Paket, Tentang).
// Sumber: promo aktif yang di admin diberi "Tampilkan sebagai iklan" dan belum lewat masa berlakunya.
// `preview` (objek promo) = tampil statis untuk pratinjau di form admin (tanpa store, tanpa tombol tutup).
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import { formatRupiahNumber } from "~/config/paket";
import { isPromoExpired, formatPromoDate } from "~/utils/promo";

const props = defineProps({ preview: { type: Object, default: null } });
const store = useAccountStore();
const route = useRoute();

const SHOW_ON = ["/", "/fitur", "/tema", "/paket", "/tentang"];
const onPage = computed(() =>
  SHOW_ON.includes(route.path.replace(/\/+$/, "") || "/"),
);

const dismissed = ref([]);
const key = (c) => `pm-promo-x:${c}`;
onMounted(() => {
  try {
    dismissed.value = store.promos
      .map((p) => p.code)
      .filter((c) => sessionStorage.getItem(key(c)));
  } catch {}
});

const list = computed(() => {
  if (props.preview) return [props.preview];
  return store.promos.filter(
    (p) =>
      p.active &&
      p.showAd &&
      !isPromoExpired(p) &&
      !dismissed.value.includes(p.code),
  );
});

// beberapa iklan → bergantian tiap 6 detik
const idx = ref(0);
let timer = null;
onMounted(() => {
  if (props.preview) return;
  timer = setInterval(() => {
    if (list.value.length > 1) idx.value = (idx.value + 1) % list.value.length;
  }, 6000);
});
onBeforeUnmount(() => clearInterval(timer));
const cur = computed(
  () => list.value[idx.value % Math.max(list.value.length, 1)] || null,
);

const rp = (n) => formatRupiahNumber(Number(n) || 0);
const diskon = computed(() => {
  const p = cur.value;
  if (!p) return "";
  return p.type === "percent" ? `${p.value}%` : `Rp ${rp(p.value)}`;
});
const until = computed(() => formatPromoDate(cur.value?.validUntil));

const copied = ref(false);
async function copy() {
  try {
    await navigator.clipboard.writeText(cur.value.code);
  } catch {
    return;
  }
  copied.value = true;
  setTimeout(() => {
    copied.value = false;
  }, 1600);
}
function close() {
  const c = cur.value?.code;
  if (!c) return;
  try {
    sessionStorage.setItem(key(c), "1");
  } catch {}
  dismissed.value = [...dismissed.value, c];
}
const visible = computed(() => !!cur.value && (props.preview || onPage.value));
</script>

<template>
  <div
    v-if="visible"
    class="pb"
    :class="{ 'pb-static': preview }"
    role="region"
    aria-label="Promo"
  >
    <Transition name="pb-fade" mode="out-in">
      <p :key="cur.code" class="pb-txt">
        <span class="pb-tag">Promo Terbatas</span>
        <span class="pb-part"
          >Diskon <b>{{ diskon }}</b></span
        >
        <span class="pb-part">
          Kode Promo:
          <button
            type="button"
            class="pb-code"
            :title="copied ? 'Tersalin' : 'Ketuk untuk menyalin'"
            @click="copy"
          >
            {{ copied ? "Tersalin ✓" : cur.code }}
          </button>
        </span>
        <span v-if="until" class="pb-part pb-until"
          >Berlaku hingga {{ until }}</span
        >
      </p>
    </Transition>
    <button
      v-if="!preview"
      type="button"
      class="pb-x"
      aria-label="Tutup promo"
      @click="close"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.pb {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1a2e45;
  color: #e8eef5;
  padding: 9px 44px 9px 16px;
  font-size: 13px;
  line-height: 1.5;
  text-align: center;
}
.pb-static {
  border-radius: 10px;
  padding: 9px 14px;
}
.pb-txt {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 2px 8px;
}
.pb-tag {
  color: #f6c453;
  font-weight: 700;
}
.pb-part b {
  color: #fff;
}
.pb-code {
  font: inherit;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
  border: 1px dashed rgba(255, 255, 255, 0.45);
  border-radius: 6px;
  padding: 1px 8px;
  cursor: pointer;
  transition: background 0.15s;
}
.pb-code:hover {
  background: rgba(255, 255, 255, 0.22);
}
.pb-until {
  color: #b8c4d2;
}
.pb-x {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #b8c4d2;
  cursor: pointer;
}
.pb-x:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}
.pb-fade-enter-active,
.pb-fade-leave-active {
  transition: opacity 0.25s;
}
.pb-fade-enter-from,
.pb-fade-leave-to {
  opacity: 0;
}
@media (max-width: 600px) {
  .pb {
    font-size: 12px;
    padding: 8px 36px 8px 12px;
  }
  .pb-txt {
    gap: 2px 6px;
  }
}
</style>
