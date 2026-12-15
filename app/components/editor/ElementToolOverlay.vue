<script setup>
// components/editor/ElementToolOverlay.vue
// PENGARAH edit elemen: tiap jenis elemen punya editor SENDIRI (alat, aturan, & modal sesuai jenisnya) di components/editor/tools/:
//   foto      → PhotoEditOverlay      (Ganti · Bentuk · Ukuran · Bingkai · Animasi)
//   tombol    → ButtonEditOverlay     (Teks · Tujuan · Font · Ukuran · Warna · Animasi)
//   countdown → CountdownEditOverlay  (Waktu · Font · Ukuran · Warna · Animasi)
//   peta      → MapEditOverlay        (Lokasi · Bentuk · Ukuran · Animasi)
//   RSVP      → RsvpEditOverlay       (Teks [isian di modal RsvpTextModal] · Tampilan · Opsi · Warna · Animasi)
//   kartu gift→ GiftEditOverlay       (Logo · Gaya · Animasi; teks per bagian)
//   kotak     → BoxEditOverlay        (Isi · Garis · Latar · Bentuk)
// Teks → InlineTextOverlay, galeri → GalleryToolOverlay (sudah terpisah). Kerangka bersama (halaman + bingkai + tombol Selesai) = tools/ElementEditShell.
// Semua props & event (close / edit / delete / duplicate) diteruskan apa adanya ke editor jenisnya, jadi pemanggil (PageEditor) tidak berubah.
import { computed } from "vue";
import PhotoEditOverlay from "~/components/editor/tools/PhotoEditOverlay.vue";
import ButtonEditOverlay from "~/components/editor/tools/ButtonEditOverlay.vue";
import CountdownEditOverlay from "~/components/editor/tools/CountdownEditOverlay.vue";
import MapEditOverlay from "~/components/editor/tools/MapEditOverlay.vue";
import RsvpEditOverlay from "~/components/editor/tools/RsvpEditOverlay.vue";
import GiftEditOverlay from "~/components/editor/tools/GiftEditOverlay.vue";
import BoxEditOverlay from "~/components/editor/tools/BoxEditOverlay.vue";

const props = defineProps({
  el: { type: Object, required: true } // elemen yang sedang diedit (objek reaktif di store); props & event lain jatuh langsung ke editor jenisnya
});
const EDITORS = { image: PhotoEditOverlay, button: ButtonEditOverlay, countdown: CountdownEditOverlay, map: MapEditOverlay, rsvp: RsvpEditOverlay, giftcard: GiftEditOverlay, box: BoxEditOverlay };
const editor = computed(() => EDITORS[props.el.type] || ButtonEditOverlay);
</script>

<template>
  <component :is="editor" :el="el" />
</template>
