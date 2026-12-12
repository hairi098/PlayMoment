<script setup>
// components/editor/MapPickModal.vue
// Modal pengaturan LOKASI peta (Leaflet): cari tempat, ketuk peta / geser pin, isi alamat, atau isi koordinat manual.
// Bentuk, ukuran (zoom & tinggi), dan animasi peta ada di bar alat bawah (ElementToolSheet).
// Perubahan baru ditulis ke elemen peta saat "Pakai lokasi ini" ditekan; "Batal" / klik luar = tidak ada yang berubah.
import { ref, watch } from "vue";
import MapPicker from "~/components/editor/MapPicker.vue";
import { parseLatLng } from "~/utils/page-defaults";

const open = defineModel("open", { type: Boolean, default: false });
const props = defineProps({
  el: { type: Object, required: true } // elemen peta (objek reaktif di store)
});

const coords = ref("");
const address = ref("");
const found = ref(null); // hasil pencarian terakhir { name, address }

const hasPoint = (e) => {
  const { lat, lng } = e;
  return lat !== "" && lng !== "" && lat != null && lng != null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));
};
watch(open, (v) => {
  if (!v) return;
  coords.value = hasPoint(props.el) ? `${props.el.lat}, ${props.el.lng}` : "";
  address.value = String(props.el.address || "");
  found.value = null;
});

const state = () => {
  const raw = coords.value.trim();
  if (!raw) return "empty";
  return parseLatLng(raw) ? "ok" : "bad";
};

function onFound(p) {
  found.value = p || null;
  if (p?.address) address.value = String(p.address).slice(0, 200); // hasil cari mengisi alamat (masih bisa diubah sebelum disimpan)
}

function apply() {
  const raw = coords.value.trim();
  const pt = raw ? parseLatLng(raw) : null;
  if (pt) { props.el.lat = pt.lat; props.el.lng = pt.lng; }
  else if (!raw) { props.el.lat = ""; props.el.lng = ""; }
  // alamat dipakai peta mencari lokasi kalau titik kosong (teks nama/alamat di halaman = elemen Teks sendiri, tidak diubah)
  props.el.address = address.value.trim().slice(0, 200);
  open.value = false;
}

const modalUi = {
  overlay: "z-[100012]", // di atas overlay edit elemen
  content: "z-[100013] w-[calc(100vw-24px)] max-w-[520px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  body: "overflow-y-auto overscroll-contain",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]"
};
</script>

<template>
  <UModal v-model:open="open" title="Pilih Lokasi di Peta" :ui="modalUi">
    <template #body>
      <div class="mpm-body">
        <MapPicker v-model:coords="coords" @found="onFound" />
        <label class="mpm-field">
          <span class="mpm-lbl">Alamat (untuk mencari lokasi)</span>
          <input v-model="address" type="text" class="mpm-input" placeholder="Nama gedung / alamat lengkap" maxlength="200" />
        </label>
        <label class="mpm-field">
          <span class="mpm-lbl">Koordinat (boleh diisi manual)</span>
          <input v-model="coords" type="text" class="mpm-input" placeholder="-3.4412, 114.8302" maxlength="300" inputmode="text" />
        </label>
        <p v-if="state() === 'ok'" class="mpm-hint">Titik dikenali. Pin peta akan tepat di titik ini.</p>
        <p v-else-if="state() === 'bad'" class="mpm-hint bad">Format titik belum dikenali, titik lama dipertahankan.</p>
        <p v-else class="mpm-hint">Cari nama tempat, ketuk peta, atau geser pin untuk menentukan titik.</p>
      </div>
    </template>
    <template #footer>
      <div class="mpm-foot">
        <button type="button" class="mpm-cancel" @click="open = false">Batal</button>
        <button type="button" class="mpm-ok" @click="apply">Pakai lokasi ini</button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.mpm-body { display: flex; flex-direction: column; gap: 10px; }
.mpm-field { display: flex; flex-direction: column; gap: 4px; }
.mpm-lbl { font-size: 12px; font-weight: 600; color: #475569; }
.mpm-input { height: 42px; padding: 0 12px; border-radius: 10px; border: 1px solid #cbd5e1; background: #fff; color: #1a2e45; font-size: 14px; }
.mpm-input:focus { outline: 2px solid #0f766e; outline-offset: 0; border-color: transparent; }
.mpm-hint { margin: 0; font-size: 12px; line-height: 1.45; color: #64748b; }
.mpm-hint.bad { color: #b42318; }
.mpm-foot { display: flex; justify-content: flex-end; gap: 10px; width: 100%; }
.mpm-cancel { height: 44px; padding: 0 18px; border-radius: 12px; background: #e2e8f0; color: #1a2e45; font-weight: 600; font-size: 14px; }
.mpm-ok { height: 44px; padding: 0 20px; border-radius: 12px; background: #0f766e; color: #fff; font-weight: 700; font-size: 14px; }
.mpm-ok:active { background: #115e59; }
</style>
