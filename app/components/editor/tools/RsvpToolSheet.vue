<script setup>
// components/editor/tools/RsvpToolSheet.vue
// Bar alat bawah khusus RSVP: Teks · Tampilan · Opsi · (desainer: Warna) · Animasi.
// Isian TEKS (memunculkan keyboard) TIDAK diisi di bar ini — diisi lewat modal (RsvpTextModal) supaya keyboard tidak menutup halaman yang sedang diedit.
import { computed } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";
import EditToolBar from "~/components/editor/EditToolBar.vue";
import ColorSwatches from "~/components/editor/ColorSwatches.vue";
import AnimPanel from "~/components/editor/tools/AnimPanel.vue";

const emit = defineEmits(["text"]); // buka modal isian teks
const props = defineProps({
  el: { type: Object, required: true }, // elemen RSVP (objek reaktif di store)
  designer: { type: Boolean, default: false },
});
const store = useUndanganStore();
const tool = defineModel("tool", { type: String, default: "" });

const BTN_SWATCHES = [
  "#96483e",
  "#b76b78",
  "#c9a24d",
  "#d4a373",
  "#2f6f5e",
  "#1e3a5f",
  "#3d2b1f",
  "#000000",
  "#ffffff",
  "#f5e6d3",
];
const tools = computed(() => [
  { k: "teks", label: "Teks", icon: "i-lucide-type" },
  { k: "tampilan", label: "Tampilan", icon: "i-lucide-layout-panel-top" },
  { k: "opsi", label: "Opsi", icon: "i-lucide-sliders-horizontal" },
  ...(props.designer
    ? [{ k: "warna", label: "Warna", icon: "i-lucide-palette" }]
    : []),
  { k: "anim", label: "Animasi", icon: "i-lucide-Play" },
]);

const rsvpDisplay = computed({
  get: () => ((props.el.display || props.el.disPlay) === "button" ? "button" : "form"),
  set: (v) => {
    props.el.display = v;
  },
});
const showWishes = computed({
  get: () => props.el.showWishes !== false,
  set: (v) => {
    props.el.showWishes = !!v;
  },
});
const rsvpAktif = computed({
  get: () => store.rsvpAktif !== false,
  set: (v) => store.setRsvpAktif(!!v),
});
</script>

<template>
  <div class="ts">
    <div v-if="tool" class="ts-panel">
      <!-- TEKS: ringkasan + tombol buka modal -->
      <template v-if="tool === 'teks'">
        <div class="ts-sum">
          <b>Teks tombol kirim</b><small>{{ el.label || "Kirim RSVP" }}</small>
        </div>
        <div class="ts-sum">
          <b>Pesan setelah terkirim</b
          ><small>{{ el.doneText || "Pesan bawaan" }}</small>
        </div>
        <button type="button" class="ts-main" @click="emit('text')">
          <UIcon name="i-lucide-pencil" /> Ubah teks
        </button>
      </template>

      <!-- TAMPILAN -->
      <template v-else-if="tool === 'tampilan'">
        <div class="ts-opts" role="radiogroup" aria-label="Tampilan RSVP">
          <button
            type="button"
            role="radio"
            class="ts-opt"
            :class="{ on: rsvpDisplay === 'form' }"
            :aria-checked="rsvpDisplay === 'form'"
            @click="rsvpDisplay = 'form'"
          >
            <b>Form langsung tampil</b
            ><small>Tamu langsung mengisi di halaman</small>
          </button>
          <button
            type="button"
            role="radio"
            class="ts-opt"
            :class="{ on: rsvpDisplay === 'button' }"
            :aria-checked="rsvpDisplay === 'button'"
            @click="rsvpDisplay = 'button'"
          >
            <b>Tombol dulu</b><small>Form muncul setelah tombol diketuk</small>
          </button>
        </div>
        <template v-if="rsvpDisplay === 'button'">
          <div class="ts-sum">
            <b>Teks tombol pembuka</b
            ><small>{{ el.openLabel || "Konfirmasi Kehadiran" }}</small>
          </div>
          <button type="button" class="ts-main" @click="emit('text')">
            <UIcon name="i-lucide-pencil" /> Ubah teks
          </button>
        </template>
      </template>

      <!-- OPSI -->
      <template v-else-if="tool === 'opsi'">
        <div class="ts-row">
          <span class="ts-rowtxt"
            ><b>Daftar ucapan tamu</b
            ><small>Tampilkan ucapan yang sudah masuk</small></span
          >
          <span class="ts-gap" />
          <button
            type="button"
            class="ts-switch"
            :class="{ on: showWishes }"
            role="switch"
            :aria-checked="showWishes"
            aria-label="Tampilkan daftar ucapan tamu"
            @click="showWishes = !showWishes"
          >
            <i />
          </button>
        </div>
        <div class="ts-row">
          <span class="ts-rowtxt"
            ><b>RSVP aktif</b
            ><small
              >Nonaktif = halaman RSVP disembunyikan dari tamu</small
            ></span
          >
          <span class="ts-gap" />
          <button
            type="button"
            class="ts-switch"
            :class="{ on: rsvpAktif }"
            role="switch"
            :aria-checked="rsvpAktif"
            aria-label="RSVP aktif"
            @click="rsvpAktif = !rsvpAktif"
          >
            <i />
          </button>
        </div>
        <p class="ts-hint">
          Kolom isian (nama, kehadiran, jumlah, ucapan) mengikuti pengaturan
          RSVP undangan. Jawaban tamu masuk ke daftar tamu.
        </p>
      </template>

      <!-- WARNA (desainer) -->
      <template v-else-if="tool === 'warna'">
        <ColorSwatches
          v-model="el.bg"
          label="Warna tombol"
          title="Pilih Warna Tombol"
          default-value="#b76b78"
          :swatches="BTN_SWATCHES"
        />
        <ColorSwatches
          v-model="el.color"
          label="Warna teks tombol"
          title="Pilih Warna Teks Tombol"
          default-value="#000000"
        />
      </template>

      <AnimPanel v-else-if="tool === 'anim'" :el="el" />
    </div>

    <EditToolBar v-model="tool" toggle :tools="tools" label="Alat edit RSVP" />
  </div>
</template>

<style scoped src="./tool-sheet.css"></style>
