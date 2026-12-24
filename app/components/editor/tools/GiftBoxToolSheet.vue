<script setup>
// components/editor/tools/GiftBoxToolSheet.vue
// Bar alat bawah GIFT bentuk kotak (rekening + alamat): Rekening · Alamat · Tampilan · Font · Ukuran · Warna · Animasi.
import { computed } from "vue";
import {
  safeUrl,
  newGiftBoxAccount,
  GIFTBOX_MAX_ACCOUNTS,
} from "~/utils/page-defaults";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import FontField from "~/components/editor/FontField.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";
import AnimPanel from "~/components/editor/tools/AnimPanel.vue";

const props = defineProps({
  el: { type: Object, required: true }, // elemen giftbox (objek reaktif di store)
  designer: { type: Boolean, default: false },
});
const emit = defineEmits(["pick"]); // pick: nomor rekening → buka Media untuk logo bank
const tool = defineModel("tool", { type: String, default: "" });

const SWATCHES = [
  "#c9a24d",
  "#d4af37",
  "#b76b78",
  "#96483e",
  "#2f6f5e",
  "#1e3a5f",
  "#f5e6d3",
  "#ffffff",
  "#000000",
];
const tools = [
  { k: "rekening", label: "Rekening", icon: "i-lucide-landmark" },
  { k: "alamat", label: "Alamat", icon: "i-lucide-map-pin-house" },
  { k: "tampilan", label: "Tampilan", icon: "i-lucide-layout-panel-top" },
  { k: "font", label: "Font", icon: "i-lucide-case-sensitive" },
  { k: "ukuran", label: "Ukuran", icon: "i-lucide-ruler" },
  { k: "warna", label: "Warna", icon: "i-lucide-palette" },
  { k: "anim", label: "Animasi", icon: "i-lucide-Play" },
];

const accounts = computed(() => {
  if (!Array.isArray(props.el.accounts)) props.el.accounts = [];
  return props.el.accounts;
});
const canAdd = computed(() => accounts.value.length < GIFTBOX_MAX_ACCOUNTS);
function addAcc() {
  if (canAdd.value)
    accounts.value.push(
      newGiftBoxAccount({ bank: "", number: "", holder: "" }),
    );
}
function delAcc(i) {
  if (accounts.value.length > 1) accounts.value.splice(i, 1);
}

const display = computed({
  get: () => ((props.el.display || props.el.disPlay) === "button" ? "button" : "open"),
  set: (v) => {
    props.el.display = v;
  },
});
const addrOn = computed({
  get: () => props.el.addrOn !== false,
  set: (v) => {
    props.el.addrOn = !!v;
  },
});
const shade = computed({
  get: () => props.el.shade !== false,
  set: (v) => {
    props.el.shade = !!v;
  },
});
const showCopy = computed({
  get: () => props.el.showCopy !== false,
  set: (v) => {
    props.el.showCopy = !!v;
  },
});
const clamp = (v, a, b, d) =>
  Math.min(b, Math.max(a, Math.round(Number(v) || d)));
const size = computed({
  get: () => Number(props.el.size) || 14,
  set: (v) => {
    props.el.size = clamp(v, 10, 28, 14);
  },
});
const SIZES = [11, 12, 14, 16, 18, 22];
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- REKENING -->
      <template v-if="tool === 'rekening'">
        <div v-for="(a, i) in accounts" :key="i" class="gbs-acc">
          <div class="gbs-head">
            <b>Rekening {{ i + 1 }}</b>
            <button
              v-if="accounts.length > 1"
              type="button"
              class="gbs-del"
              :aria-label="`Hapus rekening ${i + 1}`"
              @click="delAcc(i)"
            >
              <UIcon name="i-lucide-trash-2" />
            </button>
          </div>
          <div class="ts-two">
            <input
              v-model="a.bank"
              type="text"
              class="ts-input"
              placeholder="Bank / e-wallet"
              maxlength="30"
              :aria-label="`Nama bank ${i + 1}`"
            />
            <input
              v-model="a.number"
              type="text"
              inputmode="numeric"
              class="ts-input"
              placeholder="Nomor rekening"
              maxlength="40"
              :aria-label="`Nomor rekening ${i + 1}`"
            />
          </div>
          <input
            v-model="a.holder"
            type="text"
            class="ts-input"
            placeholder="Atas nama"
            maxlength="60"
            :aria-label="`Atas nama ${i + 1}`"
          />
          <div class="gbs-logo">
            <span class="gbs-th" :class="{ empty: !safeUrl(a.logo) }"
              ><img
                v-if="safeUrl(a.logo)"
                :src="safeUrl(a.logo)"
                alt="" /><UIcon v-else name="i-lucide-image"
            /></span>
            <button type="button" class="ts-main" @click="emit('pick', i)">
              <UIcon name="i-lucide-images" />
              {{ safeUrl(a.logo) ? "Ganti logo" : "Logo bank (Media)" }}
            </button>
            <button
              v-if="safeUrl(a.logo)"
              type="button"
              class="ts-ghost"
              aria-label="Hapus logo"
              @click="a.logo = ''"
            >
              <UIcon name="i-lucide-x" />
            </button>
          </div>
        </div>
        <button
          v-if="canAdd"
          type="button"
          class="ts-main gbs-add"
          @click="addAcc"
        >
          <UIcon name="i-lucide-plus" /> Tambah rekening
        </button>
        <p v-else class="ts-hint">
          Maksimal {{ GIFTBOX_MAX_ACCOUNTS }} rekening.
        </p>
      </template>

      <!-- ALAMAT -->
      <template v-else-if="tool === 'alamat'">
        <div class="ts-row">
          <span class="ts-rowtxt"
            ><b>Alamat kirim kado</b
            ><small>Kotak terpisah di bawah rekening</small></span
          >
          <span class="ts-gap" />
          <button
            type="button"
            class="ts-switch"
            :class="{ on: addrOn }"
            role="switch"
            :aria-checked="addrOn"
            aria-label="Tampilkan alamat kirim kado"
            @click="addrOn = !addrOn"
          >
            <i />
          </button>
        </div>
        <template v-if="addrOn">
          <label class="ts-field">
            <span class="ts-lbl">Judul</span>
            <input
              v-model="el.addrTitle"
              type="text"
              class="ts-input"
              placeholder="Kirim Kado"
              maxlength="40"
              aria-label="Judul alamat"
            />
          </label>
          <label class="ts-field">
            <span class="ts-lbl">Alamat</span>
            <textarea
              v-model="el.addrText"
              class="ts-input gbs-ta"
              rows="3"
              maxlength="300"
              placeholder="Jl. Contoh No. 1, Kota"
              aria-label="Alamat kirim kado"
            />
          </label>
        </template>
      </template>

      <!-- TAMPILAN -->
      <template v-else-if="tool === 'tampilan'">
        <div class="ts-opts" role="radiogroup" aria-label="Tampilan gift">
          <button
            type="button"
            role="radio"
            class="ts-opt"
            :class="{ on: display === 'open' }"
            :aria-checked="display === 'open'"
            @click="display = 'open'"
          >
            <b>Langsung tampil</b
            ><small>Rekening & alamat terlihat di halaman</small>
          </button>
          <button
            type="button"
            role="radio"
            class="ts-opt"
            :class="{ on: display === 'button' }"
            :aria-checked="display === 'button'"
            @click="display = 'button'"
          >
            <b>Tombol dulu</b
            ><small>Rekening muncul setelah tombol diketuk</small>
          </button>
        </div>
        <label v-if="display === 'button'" class="ts-field">
          <span class="ts-lbl">Teks tombol</span>
          <input
            v-model="el.openLabel"
            type="text"
            class="ts-input"
            placeholder="Kirim Hadiah"
            maxlength="40"
            aria-label="Teks tombol"
          />
        </label>
        <div class="ts-row">
          <span class="ts-rowtxt"
            ><b>Latar gelap transparan</b
            ><small>Supaya teks terbaca di atas foto</small></span
          >
          <span class="ts-gap" />
          <button
            type="button"
            class="ts-switch"
            :class="{ on: shade }"
            role="switch"
            :aria-checked="shade"
            aria-label="Latar gelap transparan"
            @click="shade = !shade"
          >
            <i />
          </button>
        </div>
        <div class="ts-row">
          <span class="ts-rowtxt"
            ><b>Tombol salin</b
            ><small>Tamu bisa menyalin nomor rekening & alamat</small></span
          >
          <span class="ts-gap" />
          <button
            type="button"
            class="ts-switch"
            :class="{ on: showCopy }"
            role="switch"
            :aria-checked="showCopy"
            aria-label="Tombol salin"
            @click="showCopy = !showCopy"
          >
            <i />
          </button>
        </div>
      </template>

      <!-- FONT -->
      <FontField
        v-else-if="tool === 'font'"
        v-model="el.font"
        preview-text="1234 5678 90"
        :size="size"
        :color="el.color || '#ffffff'"
      />

      <!-- UKURAN -->
      <template v-else-if="tool === 'ukuran'">
        <div class="ts-size">
          <button
            type="button"
            class="ts-step"
            aria-label="Perkecil"
            @click="size = size - 1"
          >
            −
          </button>
          <input
            v-model.number="size"
            type="range"
            min="10"
            max="28"
            step="1"
            class="ts-range"
            aria-label="Ukuran teks"
          />
          <button
            type="button"
            class="ts-step"
            aria-label="Perbesar"
            @click="size = size + 1"
          >
            +
          </button>
          <span class="ts-val"
            ><input
              v-model.number="size"
              type="number"
              min="10"
              max="28"
              class="ts-num"
            />
            px</span
          >
        </div>
        <div class="ts-chips">
          <button
            v-for="s in SIZES"
            :key="s"
            type="button"
            class="ts-chip"
            :class="{ on: size === s }"
            @click="size = s"
          >
            {{ s }}
          </button>
        </div>
      </template>

      <!-- WARNA -->
      <template v-else-if="tool === 'warna'">
        <ColorSwatches
          v-model="el.accent"
          label="Garis, judul & tombol salin"
          title="Pilih Warna Aksen"
          default-value="#c9a24d"
          :swatches="SWATCHES"
        />
        <ColorSwatches
          v-model="el.color"
          label="Warna teks"
          title="Pilih Warna Teks"
          default-value="#ffffff"
        />
        <template v-if="display === 'button'">
          <ColorSwatches
            v-model="el.btnBg"
            label="Warna tombol"
            title="Pilih Warna Tombol"
            default-value="#c9a24d"
            :swatches="SWATCHES"
          />
          <ColorSwatches
            v-model="el.btnColor"
            label="Warna teks tombol"
            title="Pilih Warna Teks Tombol"
            default-value="#ffffff"
          />
        </template>
      </template>

      <AnimPanel v-else-if="tool === 'anim'" :el="el" />
    </div>

    <EditToolBar
      v-model="tool"
      toggle
      :tools="tools"
      label="Alat edit rekening dan alamat"
    />
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
<style scoped>
.gbs-acc {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}
.gbs-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #004835;
  font-size: 13px;
}
.gbs-del {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 0;
  background: transparent;
  color: #dc2626;
  font-size: 17px;
}
.gbs-del:active {
  background: #fee2e2;
}
.gbs-logo {
  display: flex;
  align-items: center;
  gap: 8px;
}
.gbs-th {
  flex: none;
  width: 64px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #e2e8f0;
  color: #94a3b8;
  font-size: 18px;
}
.gbs-th img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  display: block;
}
.gbs-logo .ts-main {
  min-height: 40px;
}
.gbs-logo .ts-ghost {
  min-height: 40px;
  padding: 0 12px;
}
.gbs-add {
  flex: none;
  width: 100%;
}
.gbs-ta {
  min-height: 78px;
  height: auto;
  padding-top: 10px;
  resize: none;
  line-height: 1.4;
}
</style>
