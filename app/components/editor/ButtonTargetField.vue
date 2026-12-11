<script setup>
// components/editor/ButtonTargetField.vue
// "Tujuan tombol": pilih Lanjut / Maps / Instagram / WhatsApp / Simpan Tanggal / Link — kolom isiannya menyesuaikan.
// Mengubah langsung objek `draft` milik modal edit (action, url, sdTitle, sdStart, sdEnd, sdPlace, sdNote).
import { BTN_TARGETS } from "~/utils/page-defaults";

const props = defineProps({
  draft: { type: Object, required: true },
  locked: { type: Boolean, default: false } // tujuan dikunci tema (terikat data undangan): hanya isiannya yang bisa diubah
});
function setKind(k) {
  if (props.locked || props.draft.action === k) return;
  props.draft.action = k;
  props.draft.url = ""; // isian tujuan lama tidak cocok untuk jenis baru
}
</script>

<template>
  <div class="bt">
    <div v-if="!locked" class="bt-chips" role="radiogroup" aria-label="Tujuan tombol">
      <button v-for="t in BTN_TARGETS" :key="t.value" type="button" role="radio" class="bt-chip" :class="{ on: draft.action === t.value }" :aria-checked="draft.action === t.value" @click="setKind(t.value)">
        <UIcon :name="t.icon" /><span>{{ t.label }}</span>
      </button>
    </div>

    <template v-if="draft.action === 'maps'">
      <input v-model="draft.url" type="text" class="bt-input" placeholder="Link Google Maps, atau nama tempat / alamat" maxlength="300" />
      <p class="bt-hint">Tamu langsung dibawa ke Google Maps. Boleh tempel link (maps.app.goo.gl/…) atau cukup ketik nama tempat.</p>
    </template>
    <template v-else-if="draft.action === 'ig'">
      <input v-model="draft.url" type="text" class="bt-input" placeholder="Username Instagram, mis. @namakamu" maxlength="60" />
    </template>
    <template v-else-if="draft.action === 'wa'">
      <input v-model="draft.url" type="tel" class="bt-input" placeholder="Nomor WhatsApp, mis. 0812xxxx" />
    </template>
    <template v-else-if="draft.action === 'link'">
      <input v-model="draft.url" type="url" class="bt-input" placeholder="https://…" />
    </template>
    <template v-else-if="draft.action === 'savedate'">
      <input v-model="draft.sdTitle" type="text" class="bt-input" placeholder="Judul acara (kosong = teks tombol)" maxlength="120" />
      <label class="bt-lbl">Mulai</label>
      <input v-model="draft.sdStart" type="datetime-local" class="bt-input" />
      <label class="bt-lbl">Selesai <span>(opsional, default 2 jam)</span></label>
      <input v-model="draft.sdEnd" type="datetime-local" class="bt-input" />
      <input v-model="draft.sdPlace" type="text" class="bt-input" placeholder="Lokasi acara" maxlength="200" />
      <input v-model="draft.sdNote" type="text" class="bt-input" placeholder="Catatan (opsional)" maxlength="300" />
      <p class="bt-hint">Tamu menekan tombol → acara ini otomatis siap disimpan ke Google Kalender mereka. Tombol baru tampil di undangan bila tanggal mulai sudah diisi.</p>
    </template>
    <p v-else class="bt-hint">Tombol membawa tamu ke halaman berikutnya.</p>
  </div>
</template>

<style scoped>
.bt { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.bt-chips { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
.bt-chips::-webkit-scrollbar { display: none; }
.bt-chip { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 12px; border-radius: 999px; border: 1px solid #cbd5e1; background: #fff; color: #475569; font-size: 13px; font-weight: 600; -webkit-tap-highlight-color: transparent; }
.bt-chip.on { background: #ccfbf1; border-color: #0f766e; color: #0f766e; }
.bt-input { width: 100%; height: 38px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 12px; font-size: 14px; background: #fff; color: #1a2e45; box-sizing: border-box; }
@media (max-width: 640px) { .bt-input { font-size: 16px; } }
.bt-lbl { font-size: 12px; font-weight: 700; color: #1a2e45; margin-bottom: -4px; }
.bt-lbl span { font-weight: 400; color: #64748b; }
.bt-hint { margin: 0; font-size: 12px; line-height: 1.4; color: #64748b; }
</style>
