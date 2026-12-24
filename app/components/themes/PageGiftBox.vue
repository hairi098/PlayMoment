<script setup>
// components/themes/PageGiftBox.vue
// GIFT bentuk KOTAK (bukan kartu): gabungan beberapa rekening (logo + nomor + atas nama) dan alamat kirim kado.
// Dua tampilan: "open" = kotak langsung tampil · "button" = tombol dulu, kotak (rekening + alamat) muncul setelah tombol diketuk.
// Di editor (editable) isi selalu terbuka supaya bisa dilihat & diedit; tombol salin disembunyikan. Semua teks dirender sebagai teks biasa (aman).
import { computed, ref, onBeforeUnmount } from "vue";
import { safeUrl } from "~/utils/page-defaults";
import { ensureFontValue } from "~/utils/page-fonts";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false },
});

const accts = computed(() =>
  (Array.isArray(props.el.accounts) ? props.el.accounts : []).filter(
    (a) =>
      a &&
      (String(a.number || "").trim() ||
        String(a.bank || "").trim() ||
        String(a.holder || "").trim() ||
        safeUrl(a.logo)),
  ),
);
const addrText = computed(() => String(props.el.addrText || "").trim());
const addr = computed(
  () => props.el.addrOn !== false && (addrText.value || props.editable),
);
const isBtn = computed(() => (props.el.display || props.el.disPlay) === "button");
const opened = ref(false);
const show = computed(() => !isBtn.value || props.editable || opened.value);
const copyOn = computed(() => !props.editable && props.el.showCopy !== false);
const shade = computed(() => props.el.shade !== false);

const size = computed(() =>
  Math.min(28, Math.max(10, Number(props.el.size) || 14)),
);
const vars = computed(() => {
  if (props.el.font) ensureFontValue(props.el.font, false);
  return {
    "--gb-c": props.el.color || "#ffffff",
    "--gb-a": props.el.accent || "#c9a24d",
    "--gb-bb": props.el.btnBg || props.el.accent || "#c9a24d",
    "--gb-bc": props.el.btnColor || "#ffffff",
    fontSize: `${size.value}px`,
    ...(props.el.font ? { fontFamily: props.el.font } : {}),
  };
});

const holderLine = (a) =>
  [String(a.bank || "").trim(), String(a.holder || "").trim()]
    .filter(Boolean)
    .join(" : ");

// ── salin ke papan klip (nomor tanpa spasi; alamat apa adanya) ──
const copied = ref("");
let t = 0;
function copy(key, text) {
  try {
    navigator.clipboard?.writeText(String(text || ""));
  } catch {
    /* abaikan */
  }
  copied.value = key;
  clearTimeout(t);
  t = setTimeout(() => {
    copied.value = "";
  }, 1600);
}
onBeforeUnmount(() => clearTimeout(t));
function toggle(e) {
  if (props.editable) return; // di editor ketukan = buka editor (ditangani PageStage)
  e.stopPropagation();
  opened.value = !opened.value;
}
</script>

<template>
  <div class="gb" :style="vars">
    <button
      v-if="isBtn"
      type="button"
      class="gb-open"
      :aria-expanded="show"
      @click="toggle"
    >
      <UIcon name="i-lucide-gift" class="gb-ico" />
      <span>{{ el.openLabel || "Kirim Hadiah" }}</span>
      <UIcon
        name="i-lucide-chevron-down"
        class="gb-chev"
        :class="{ up: show }"
      />
    </button>

    <div class="gb-wrap" :class="{ open: show, btn: isBtn }">
      <div class="gb-in">
        <div v-if="accts.length" class="gb-box" :class="{ shade }">
          <div v-for="(a, i) in accts" :key="i" class="gb-row">
            <div class="gb-logo">
              <img
                v-if="safeUrl(a.logo)"
                :src="safeUrl(a.logo)"
                alt=""
                draggable="false"
              />
              <span v-else>{{ a.bank || "Bank" }}</span>
            </div>
            <div class="gb-info">
              <b class="gb-num">{{ a.number || "Nomor rekening" }}</b>
              <span class="gb-hold">{{ holderLine(a) }}</span>
            </div>
            <button
              v-if="copyOn && String(a.number || '').trim()"
              type="button"
              class="gb-copy"
              @click.stop="copy('a' + i, String(a.number).replace(/\s+/g, ''))"
            >
              {{ copied === "a" + i ? "✓" : "Salin" }}
            </button>
          </div>
        </div>

        <div v-if="addr" class="gb-box gb-addr" :class="{ shade }">
          <b class="gb-atitle">{{ el.addrTitle || "Kirim Kado" }}</b>
          <p class="gb-atext">{{ addrText || "Alamat pengiriman kado" }}</p>
          <button
            v-if="copyOn && addrText"
            type="button"
            class="gb-copy gb-copy-a"
            @click.stop="copy('addr', addrText)"
          >
            {{ copied === "addr" ? "Tersalin ✓" : "Salin alamat" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gb {
  box-sizing: border-box;
  width: 100%;
  color: var(--gb-c);
  text-align: left;
  line-height: 1.4;
}
.gb-open {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0 auto;
  min-height: 44px;
  padding: 0 22px;
  border: 0;
  border-radius: 999px;
  background: var(--gb-bb);
  color: var(--gb-bc);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
  -webkit-tap-highlight-color: transparent;
}
.gb-open:active {
  transform: scale(0.97);
}
.gb-ico {
  font-size: 1.2em;
}
.gb-chev {
  font-size: 1.1em;
  transition: transform 0.25s;
}
.gb-chev.up {
  transform: rotate(180deg);
}
/* buka-tutup halus (tinggi mengikuti isi) */
.gb-wrap {
  display: grid;
  grid-template-rows: 1fr;
}
.gb-wrap.btn {
  grid-template-rows: 0fr;
  transition:
    grid-template-rows 0.32s ease,
    margin-top 0.32s ease;
  margin-top: 0;
}
.gb-wrap.btn.open {
  grid-template-rows: 1fr;
  margin-top: 14px;
}
.gb-in {
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.gb-wrap:not(.btn) .gb-in {
  overflow: visible;
}
.gb-box {
  box-sizing: border-box;
  border: 1px solid var(--gb-a);
  border-radius: 18px;
  padding: 16px 14px;
}
.gb-box.shade {
  background: rgba(0, 0, 0, 0.38);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
}
.gb-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.gb-row + .gb-row {
  margin-top: 12px;
}
.gb-logo {
  flex: none;
  box-sizing: border-box;
  width: 76px;
  height: 56px;
  padding: 6px;
  border-radius: 14px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.gb-logo img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
}
.gb-logo span {
  color: #1f2937;
  font-weight: 800;
  font-size: 0.8em;
  text-align: center;
  line-height: 1.15;
  overflow-wrap: anywhere;
}
.gb-info {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.gb-num {
  font-size: 1.22em;
  font-weight: 800;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.gb-hold {
  font-size: 0.92em;
  opacity: 0.92;
  overflow-wrap: anywhere;
}
.gb-copy {
  flex: none;
  min-height: 30px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid var(--gb-a);
  background: transparent;
  color: var(--gb-a);
  font: inherit;
  font-size: 0.82em;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.gb-copy:active {
  background: var(--gb-a);
  color: #fff;
}
.gb-addr {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 18px 16px;
}
.gb-atitle {
  color: var(--gb-a);
  font-size: 1.15em;
  font-weight: 800;
}
.gb-atext {
  margin: 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.gb-copy-a {
  margin-top: 4px;
}
@media (prefers-reduced-motion: reduce) {
  .gb-wrap.btn,
  .gb-chev {
    transition: none;
  }
}
</style>
