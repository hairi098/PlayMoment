<script setup>
// components/editor/MediaPicker.vue
// Semua foto di editor halaman WAJIB lewat Media: upload dulu ke Media (Gallery), lalu pilih. Tidak ada tempel-URL.
// Memakai mediaGallery & asset admin yang sama dengan editor lain.
import { ref, computed, watch } from "vue";
import { supabase } from "~/lib/supabase";
import { useUndanganStore } from "~/stores/useUndanganStore";
import { useAssetStore } from "@/stores/useAssetStore";
import PhotoCropModal from "~/components/editor/PhotoCropModal.vue";

const open = defineModel("open", { type: Boolean, default: false });
const emit = defineEmits(["select", "select-many"]);
const props = defineProps({
  multiple: { type: Boolean, default: false }, // pilih banyak foto sekaligus → emit "select-many" (array url)
  max: { type: Number, default: 0 }, // batas jumlah foto yang boleh dipilih (0 = tanpa batas), hanya untuk multiple
  deletable: { type: Boolean, default: false }, // tampilkan tombol hapus foto dari Media
});

const store = useUndanganStore();
const assetStore = useAssetStore();

const tab = ref("gallery");
const selected = ref("");
const selectedMany = ref([]);
const search = ref("");
const uploading = ref(false);
const err = ref("");

const gallery = computed(() => store.undangan.mediaGallery || []);
const assets = computed(() =>
  (assetStore.fotoAsset || []).map((f) => ({
    url: f.url,
    name: f.nama,
    kategori: f.kategori,
  })),
);
const filteredAssets = computed(() => {
  const q = search.value.toLowerCase().trim();
  return q
    ? assets.value.filter(
        (f) =>
          (f.name || "").toLowerCase().includes(q) ||
          (f.kategori || "").toLowerCase().includes(q),
      )
    : assets.value;
});

watch(open, async (v) => {
  if (!v) return;
  tab.value = "gallery";
  selected.value = "";
  selectedMany.value = [];
  err.value = "";
  if (!assets.value.length) {
    try {
      await assetStore.loadAssets();
    } catch {
      /* abaikan */
    }
  }
});

const ALLOWED = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const MAX_MB = 5;
// Upload → masuk Media (mediaGallery) dulu → langsung terpilih
async function onUpload(e) {
  err.value = "";
  const files = Array.from(e.target.files || []);
  e.target.value = "";
  for (const f of files) {
    if (!ALLOWED[f.type]) {
      err.value = "Format tidak didukung — hanya PNG, JPG, WEBP.";
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      err.value = `File terlalu besar — maks ${MAX_MB} MB.`;
      return;
    }
  }
  uploading.value = true;
  try {
    for (const f of files) {
      const path = `undangan/${Date.now()}_${Math.random().toString(36).slice(2)}.${ALLOWED[f.type]}`;
      const { error } = await supabase.storage
        .from("foto-assets")
        .upload(path, f, { upsert: false });
      if (error) {
        err.value = "Upload gagal, coba lagi.";
        continue;
      }
      const url = supabase.storage.from("foto-assets").getPublicUrl(path)
        .data.publicUrl;
      store.undangan.mediaGallery = [
        { url, name: f.name },
        ...(store.undangan.mediaGallery || []),
      ];
      selected.value = url;
      if (
        props.multiple &&
        !selectedMany.value.includes(url) &&
        !(props.max && selectedMany.value.length >= props.max)
      )
        selectedMany.value = [...selectedMany.value, url];
    }
  } catch {
    err.value = "Terjadi kesalahan saat upload.";
  } finally {
    uploading.value = false;
  }
}
const isSel = (url) =>
  props.multiple ? selectedMany.value.includes(url) : selected.value === url;
const selCount = computed(() =>
  props.multiple ? selectedMany.value.length : selected.value ? 1 : 0,
);
function pick(url) {
  if (!props.multiple) {
    selected.value = selected.value === url ? "" : url;
    return;
  } // satu foto: ketuk = pilih saja; baru dipakai setelah menekan "Pilih"
  err.value = "";
  if (selectedMany.value.includes(url)) {
    selectedMany.value = selectedMany.value.filter((u) => u !== url);
    return;
  }
  if (props.max && selectedMany.value.length >= props.max) {
    err.value = `Maksimal ${props.max} foto.`;
    return;
  }
  selectedMany.value = [...selectedMany.value, url];
}
function removeFromMedia(url) {
  store.undangan.mediaGallery = (store.undangan.mediaGallery || []).filter(
    (m) => m.url !== url,
  );
  if (selected.value === url) selected.value = "";
  selectedMany.value = selectedMany.value.filter((u) => u !== url);
}
function confirm() {
  if (!selCount.value) return;
  if (props.multiple) emit("select-many", [...selectedMany.value]);
  else emit("select", selected.value);
  open.value = false;
}
// ── Crop: foto terpilih bisa di-crop dulu (modal Crop Foto) sebelum dipakai ──
const cropOpen = ref(false);
const cropSrc = ref("");
function startCrop(url) {
  if (!url) return;
  cropSrc.value = url;
  cropOpen.value = true;
}
function onCropped(url) {
  const old = cropSrc.value;
  if (props.multiple) {
    // banyak foto: ganti foto lama di daftar pilihan dengan hasil crop, picker tetap terbuka
    selectedMany.value = selectedMany.value.map((u) => (u === old ? url : u));
    return;
  }
  selected.value = url; // satu foto: hasil crop langsung dipakai
  emit("select", url);
  open.value = false;
}
const modalUi = {
  overlay: "z-[100012]", // di atas modal Tema 1 & modal edit elemen
  content:
    "z-[100013] w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[94dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]",
};
</script>

<template>
  <UModal v-model:open="open" title="Pilih Media" :ui="modalUi">
    <template #body>
      <div class="mp-body">
        <div class="mp-tabs">
          <button
            type="button"
            :class="{ on: tab === 'gallery' }"
            @click="tab = 'gallery'"
          >
            Gallery
          </button>
          <button
            type="button"
            :class="{ on: tab === 'assets' }"
            @click="tab = 'assets'"
          >
            Assets
          </button>
        </div>

        <div v-if="tab === 'gallery'" class="mp-grid">
          <label class="mp-up">
            <UIcon
              :name="uploading ? 'i-lucide-loader' : 'i-lucide-plus-circle'"
            />
            <span>{{ uploading ? "Mengunggah…" : "Upload ke Media" }}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              hidden
              @change="onUpload"
            />
          </label>
          <div v-for="(m, i) in gallery" :key="m.url + i" class="mp-cell">
            <button
              type="button"
              class="mp-item"
              :class="{ sel: isSel(m.url) }"
              @click="pick(m.url)"
            >
              <img :src="m.url" :alt="m.name" loading="lazy" />
              <span v-if="isSel(m.url)" class="mp-check">
                <template v-if="multiple">{{
                  selectedMany.indexOf(m.url) + 1
                }}</template>
                <UIcon v-else name="i-lucide-check" />
              </span>
            </button>
            <button
              v-if="deletable"
              type="button"
              class="mp-del"
              title="Hapus dari Media"
              @click.stop="removeFromMedia(m.url)"
            >
              <UIcon name="i-lucide-trash-2" />
            </button>
            <button
              v-if="isSel(m.url)"
              type="button"
              class="mp-crop"
              title="Crop foto"
              aria-label="Crop foto"
              @click.stop="startCrop(m.url)"
            >
              <UIcon name="i-lucide-crop" />
            </button>
          </div>
          <p v-if="!gallery.length && !uploading" class="mp-empty">
            Belum ada foto di Media. Upload dulu.
          </p>
        </div>

        <div v-else>
          <input v-model="search" class="mp-search" placeholder="Cari asset…" />
          <div class="mp-grid">
            <div
              v-for="(m, i) in filteredAssets"
              :key="m.url + i"
              class="mp-cell"
            >
              <button
                type="button"
                class="mp-item"
                :class="{ sel: isSel(m.url) }"
                @click="pick(m.url)"
              >
                <img :src="m.url" :alt="m.name" loading="lazy" />
                <span v-if="isSel(m.url)" class="mp-check">
                  <template v-if="multiple">{{
                    selectedMany.indexOf(m.url) + 1
                  }}</template>
                  <UIcon v-else name="i-lucide-check" />
                </span>
              </button>
              <button
                v-if="isSel(m.url)"
                type="button"
                class="mp-crop"
                title="Crop foto"
                aria-label="Crop foto"
                @click.stop="startCrop(m.url)"
              >
                <UIcon name="i-lucide-crop" />
              </button>
            </div>
            <p v-if="!filteredAssets.length" class="mp-empty">
              Belum ada asset.
            </p>
          </div>
        </div>
        <p v-if="!multiple" class="mp-hint">
          {{
            selected
              ? "Foto dipilih — tekan Pilih Foto untuk memakainya, atau Crop dulu"
              : "Ketuk foto, lalu tekan Pilih Foto (atau Crop)"
          }}
        </p>
        <p v-if="multiple" class="mp-hint">
          {{
            selectedMany.length
              ? `${selectedMany.length} foto dipilih${max ? ` (maks. ${max})` : ""}`
              : `Pilih satu atau lebih foto${max ? ` (maks. ${max})` : ""} — ketuk ikon crop di foto terpilih untuk memotongnya`
          }}
        </p>
        <p v-if="err" class="mp-err">{{ err }}</p>
      </div>
    </template>
    <template #footer>
      <div class="mp-foot">
        <button
          v-if="!multiple"
          type="button"
          class="mp-cropbtn"
          :disabled="!selected"
          @click="startCrop(selected)"
        >
          <UIcon name="i-lucide-crop" /> Crop
        </button>
        <span class="mp-sp" />
        <button type="button" class="mp-cancel" @click="open = false">
          Batal
        </button>
        <button
          type="button"
          class="mp-ok"
          :disabled="!selCount"
          @click="confirm"
        >
          {{
            multiple && selCount > 1 ? `Pilih ${selCount} Foto` : "Pilih Foto"
          }}
        </button>
      </div>
    </template>
  </UModal>
  <PhotoCropModal v-model:open="cropOpen" :src="cropSrc" @done="onCropped" />
</template>

<style scoped>
.mp-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #004835;
}
.mp-tabs {
  display: flex;
  gap: 8px;
}
.mp-tabs button {
  flex: 1;
  height: 36px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #fff;
  font-size: 14px;
  color: #004835;
}
.mp-tabs button.on {
  background: #a8dccb;
  border-color: #a8dccb;
  color: #004835;
  font-weight: 600;
}
.mp-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  max-height: 46vh;
  overflow-y: auto;
}
.mp-up {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 1.5px dashed #94a3b8;
  border-radius: 10px;
  color: #64748b;
  font-size: 11px;
  cursor: pointer;
  text-align: center;
}
.mp-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid transparent;
  background: repeating-conic-gradient(#eef0f3 0% 25%, #fff 0% 50%) 50% / 14px
    14px;
}
.mp-item img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.mp-item.sel {
  border-color: #a8dccb;
}
.mp-check {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: #a8dccb;
  color: #004835;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}
.mp-cell {
  position: relative;
}
.mp-cell .mp-item {
  width: 100%;
}
.mp-del {
  position: absolute;
  left: 4px;
  top: 4px;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}
.mp-del:hover {
  background: #dc2626;
}
.mp-crop {
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.8);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  z-index: 2;
}
.mp-crop:hover {
  background: #00664b;
}
.mp-sp {
  flex: 1;
}
.mp-cropbtn {
  height: 40px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #004835;
  font-weight: 600;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.mp-cropbtn:disabled {
  opacity: 0.4;
}
.mp-hint {
  text-align: center;
  font-size: 12px;
  color: #64748b;
  margin: 0;
}
.mp-check {
  font-weight: 700;
}
.mp-empty {
  grid-column: 1 / -1;
  text-align: center;
  color: #64748b;
  font-size: 13px;
  padding: 12px 0;
}
.mp-search {
  width: 100%;
  height: 36px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 0 12px;
  font-size: 14px;
  margin-bottom: 8px;
  background: #fff;
  color: #004835;
}
.mp-err {
  color: #dc2626;
  font-size: 12px;
}
.mp-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}
.mp-cancel {
  height: 40px;
  padding: 0 16px;
  border-radius: 10px;
  background: #cbd5e1;
  color: #004835;
  font-weight: 600;
  font-size: 14px;
}
.mp-ok {
  height: 40px;
  padding: 0 20px;
  border-radius: 10px;
  background: #a8dccb;
  color: #004835;
  font-weight: 700;
  font-size: 14px;
}
.mp-ok:disabled {
  opacity: 0.4;
}
</style>
