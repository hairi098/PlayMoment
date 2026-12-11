// composables/useSaveStatus.js
// Status simpan otomatis editor (dipakai untuk label "Menyimpan… / Tersimpan" di mode ketik teks).
// idle → pending (ada perubahan, menunggu jeda) → saving → saved | error (otomatis dicoba lagi)
import { ref } from "vue";

export const saveStatus = ref("idle");
