<script setup>
// components/themes/PageGiftCard.vue
// KARTU GIFT (rekening bank / e-wallet) — tampilan. Susunan: bank (atas) · chip + logo · nomor · atas nama.
// Tiap bagian = elemen sendiri: punya data-gc (logo | chip | bank | number | holder), bisa digeser & DIPUTAR sendiri-sendiri (el.parts[bagian] = { dx, dy, rot })
// dan bergaya sendiri (…Font · …Size · …Color, logoShape · logoSize, chipSize). Saat `parts` = true (editor gift) tiap bagian diberi data-eid
// "<idKartu>:<bagian>" supaya ElementHandles bisa memilih & menggesernya. Ketukan dibaca PageStage (onGiftTap) lewat data-gc.
// `editing` = id bagian teks yang sedang diketik langsung di halaman (lihat GiftPartText).
// Penanda "bisa diedit" (garis putus-putus biru yang berkedip 5 detik + biru saat disentuh) SAMA dengan elemen lain di PageStage.
import { computed, ref, onBeforeUnmount } from "vue";
import { safeUrl } from "~/utils/page-defaults";
import { ensureFontValue } from "~/utils/page-fonts";
import GiftChip from "~/components/themes/GiftChip.vue";
import GiftPartText from "~/components/themes/GiftPartText.vue";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false },
  parts: { type: Boolean, default: false }, // true = bagian bisa dipilih & digeser (editor gift)
  editing: { type: String, default: "" }, // id bagian teks yang sedang diketik ("<idKartu>:bank" …), kosong = tidak ada
});

const BASE = { bank: 13, number: 17, holder: 14 };
const MAX = { bank: 40, number: 40, holder: 60 };
const PH = { bank: "Nama bank", number: "Nomor rekening", holder: "Atas nama" };
const logo = computed(() => safeUrl(props.el.logo));
const style = computed(() =>
  ["silver", "gold", "dark", "rose"].includes(props.el.style)
    ? props.el.style
    : "silver",
);
const showCopy = computed(
  () =>
    !props.editable &&
    props.el.showCopy !== false &&
    String(props.el.number || "").trim() !== "",
);

const pid = (k) => (props.parts ? `${props.el.id}:${k}` : undefined);
const isEditing = (k) => props.parts && props.editing === `${props.el.id}:${k}`;
// posisi geser (translate) + putaran (rotate): dua properti terpisah, tidak bentrok dengan animasi masuk
const pos = (k) => {
  const p = props.el.parts?.[k];
  const dx = Number(p?.dx) || 0,
    dy = Number(p?.dy) || 0,
    rot = Number(p?.rot) || 0;
  return {
    ...(dx || dy ? { translate: `${dx}px ${dy}px` } : {}),
    ...(rot ? { rotate: `${rot}deg` } : {}),
  };
};
function tstyle(f) {
  const font = props.el[f + "Font"];
  if (font) ensureFontValue(font, false);
  const size = Number(props.el[f + "Size"]) || BASE[f];
  const color = props.el[f + "Color"];
  return {
    ...(font ? { fontFamily: font } : {}),
    fontSize: `${size}px`,
    ...(color ? { color } : {}),
    ...pos(f),
  };
}

// ── logo bank: bentuk sama seperti foto di halaman lain (lingkaran · lengkung · kotak) ──
const shape = computed(() =>
  ["rounded", "rect", "circle", "arch"].includes(props.el.logoShape)
    ? props.el.logoShape
    : "rounded",
);
const circle = computed(() => shape.value === "circle");
const logoH = computed(() =>
  Math.round(46 * ((Number(props.el.logoSize) || 100) / 100)),
);
const logoRadius = computed(
  () =>
    ({ circle: "50%", arch: "999px 999px 0 0", rect: "2px", rounded: "8px" })[
      shape.value
    ],
);
const logoStyle = computed(() => ({
  height: `${logoH.value}px`,
  ...(circle.value ? { width: `${logoH.value}px` } : {}),
  borderRadius: logoRadius.value,
  ...pos("logo"),
}));
// logo kosong (khusus editor): kotak "No image" seukuran logo (rasio 1,85 sama dengan crop logo)
const emptyStyle = computed(() => ({
  height: `${logoH.value}px`,
  width: `${circle.value ? logoH.value : Math.round(logoH.value * 1.85)}px`,
  borderRadius: logoRadius.value,
  ...pos("logo"),
}));
const chipW = computed(() =>
  Math.min(110, Math.max(30, Number(props.el.chipSize) || 66)),
);

const copied = ref(false);
let t = 0;
function onCopy(e) {
  e.stopPropagation();
  try {
    navigator.clipboard?.writeText(
      String(props.el.number || "").replace(/\s+/g, ""),
    );
  } catch {
    /* abaikan */
  }
  copied.value = true;
  clearTimeout(t);
  t = setTimeout(() => {
    copied.value = false;
  }, 1600);
}
onBeforeUnmount(() => clearTimeout(t));
</script>

<template>
  <div class="gc" :class="`s-${style}`">
    <GiftPartText
      class="gc-bank gc-p"
      field="bank"
      :el="el"
      :placeholder="PH.bank"
      :editable="editable"
      :editing="isEditing('bank')"
      :eid="pid('bank')"
      :max="MAX.bank"
      :style="tstyle('bank')"
    />

    <div class="gc-row">
      <div
        class="gc-chipw"
        :class="{ ed: editable }"
        data-gc="chip"
        :data-eid="pid('chip')"
        data-etype="giftpart"
        :style="pos('chip')"
      >
        <GiftChip :width="chipW" />
      </div>
      <div
        v-if="logo"
        class="gc-logo gc-p"
        :class="{ ed: editable }"
        data-gc="logo"
        :data-eid="pid('logo')"
        data-etype="giftpart"
        :style="logoStyle"
      >
        <img
          :src="logo"
          alt=""
          draggable="false"
          :style="{ objectFit: circle ? 'cover' : 'contain' }"
        />
      </div>
      <div
        v-else-if="editable"
        class="gc-logo empty gc-p ed"
        :class="{ round: circle }"
        data-gc="logo"
        :data-eid="pid('logo')"
        data-etype="giftpart"
        :style="emptyStyle"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
        </svg>
        <span v-if="!circle">No image</span>
      </div>
    </div>

    <div class="gc-bot">
      <GiftPartText
        class="gc-num gc-p"
        field="number"
        :el="el"
        :placeholder="PH.number"
        :editable="editable"
        :editing="isEditing('number')"
        :eid="pid('number')"
        :max="MAX.number"
        :style="tstyle('number')"
      />
      <GiftPartText
        class="gc-holder gc-p"
        field="holder"
        :el="el"
        :placeholder="PH.holder"
        :editable="editable"
        :editing="isEditing('holder')"
        :eid="pid('holder')"
        :max="MAX.holder"
        :style="tstyle('holder')"
      />
      <button v-if="showCopy" type="button" class="gc-copy" @click="onCopy">
        {{ copied ? "Tersalin ✓" : "Salin" }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.gc {
  box-sizing: border-box;
  width: 100%;
  min-height: 190px;
  padding: 16px 18px;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  box-shadow:
    0 8px 22px rgba(15, 23, 42, 0.22),
    inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}
.gc.s-silver {
  background: linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 55%, #e5eaf0 100%);
  color: #1f2937;
}
.gc.s-gold {
  background: linear-gradient(135deg, #f6e7b4 0%, #c9a24d 55%, #ecd793 100%);
  color: #3d2b0f;
}
.gc.s-dark {
  background: linear-gradient(135deg, #3b4350 0%, #111827 100%);
  color: #f3f4f6;
}
.gc.s-rose {
  background: linear-gradient(135deg, #fbe3e8 0%, #e8a0b0 55%, #f6cdd6 100%);
  color: #5b2333;
}
.gc-p {
  box-sizing: border-box;
}
.gc-bank {
  min-width: 0;
  font-weight: 500;
  letter-spacing: 0.04em;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.gc-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.gc-chipw {
  display: flex;
  flex: none;
}
.gc-logo {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.gc-logo img {
  height: 100%;
  width: auto;
  max-width: 100%;
  display: block;
}
/* logo kosong = "No image" (abu-abu polos, seperti kotak foto kosong) */
.gc-logo.empty {
  flex-direction: column;
  gap: 2px;
  background: rgba(0, 0, 0, 0.08);
  color: rgba(0, 0, 0, 0.45);
  font: 600 9px/1 sans-serif;
  letter-spacing: 0.02em;
}
.gc.s-dark .gc-logo.empty {
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.55);
}
.gc-bot {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.gc-num {
  min-width: 0;
  font-weight: 800;
  letter-spacing: 0.03em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.gc-holder {
  min-width: 0;
  font-weight: 400;
  overflow-wrap: anywhere;
}
.gc-copy {
  align-self: flex-end;
  margin-top: 6px;
  min-height: 30px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid currentColor;
  background: rgba(255, 255, 255, 0.25);
  color: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
/* penanda "bisa diedit" — SAMA dengan elemen lain di PageStage: garis putus-putus transparan, biru saat disentuh, dan biru berkedip 5 detik pertama (.ps-stage.hint) */
.ed {
  cursor: pointer;
  border-radius: 4px;
  outline: 1px dashed transparent;
  outline-offset: 2px;
  transition: outline-color 0.15s;
}
.ed:hover {
  outline-color: rgba(47, 198, 218, 0.9);
}
:global(.ps-stage.hint .gc .ed) {
  outline-color: rgba(47, 198, 218, 0.9);
}
/* sedang diketik langsung di halaman */
.ed.typing {
  cursor: text;
  outline-style: solid;
  outline-color: rgba(47, 198, 218, 0.9);
  outline-offset: 3px;
  min-width: 1em;
  caret-color: currentColor;
  -webkit-user-select: text;
  user-select: text;
  white-space: pre-wrap;
}
.ed.typing:empty::before {
  content: attr(data-placeholder);
  opacity: 0.45;
  pointer-events: none;
}
</style>
