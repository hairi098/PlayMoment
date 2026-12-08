<script setup>
// components/editor/PageBgModal.vue
// Modal "Background RSVP": Bg Utama (bawaan halaman) + Bg Custom (upload/pilih dari Media). Tiap halaman bisa beda.
import { safeUrl } from "~/utils/page-defaults";

const open = defineModel("open", { type: Boolean, default: false });
const props = defineProps({ page: { type: Object, default: null } });
const emit = defineEmits(["pick-custom", "use-main", "use-custom", "remove-custom"]);

const bg = computed(() => props.page?.bg || {});
const mainUrl = computed(() => safeUrl(bg.value.main !== undefined ? bg.value.main : bg.value.image));
const customUrl = computed(() => safeUrl(bg.value.custom));
const activeCustom = computed(() => !!customUrl.value && bg.value.image === bg.value.custom);
const activeMain = computed(() => !activeCustom.value);
const title = computed(() => `Background ${props.page?.name || ""}`.trim());

const modalUi = {
  content: "w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[85vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#231f3a] dark:!text-[#231f3a]"
};
</script>

<template>
  <UModal v-model:open="open" :title="title" :ui="modalUi">
    <template #body>
      <div class="bgm-body">
        <p class="bgm-info">Atur latar tiap halaman sendiri-sendiri. Halaman yang tidak diatur akan memakai latar utama.</p>
        <div class="bgm-cols">
          <!-- BG UTAMA -->
          <div class="bgm-col">
            <button type="button" class="bgm-card" :class="{ on: activeMain }" aria-label="Pakai Bg Utama" @click="emit('use-main')">
              <img v-if="mainUrl" :src="mainUrl" alt="" class="bgm-img" />
              <span v-else class="bgm-empty" :style="{ background: bg.color || '#fffaf7' }">Polos</span>
              <span v-if="activeMain" class="bgm-check"><UIcon name="i-lucide-check" /></span>
            </button>
            <span class="bgm-lbl">Bg Utama</span>
          </div>

          <!-- BG CUSTOM -->
          <div class="bgm-col">
            <div v-if="customUrl" class="bgm-wrap">
              <button type="button" class="bgm-card" :class="{ on: activeCustom }" aria-label="Pakai Bg Custom" @click="emit('use-custom')">
                <img :src="customUrl" alt="" class="bgm-img" />
                <span v-if="activeCustom" class="bgm-check"><UIcon name="i-lucide-check" /></span>
              </button>
              <button type="button" class="bgm-x" title="Hapus Bg Custom" aria-label="Hapus Bg Custom" @click="emit('remove-custom')"><UIcon name="i-lucide-x" /></button>
              <button type="button" class="bgm-swap" title="Ganti Bg Custom" aria-label="Ganti Bg Custom" @click="emit('pick-custom')"><UIcon name="i-lucide-image-up" /></button>
            </div>
            <button v-else type="button" class="bgm-card bgm-up" @click="emit('pick-custom')">
              <UIcon name="i-lucide-cloud-upload" class="bgm-up-ico" />
              <span>Upload Background</span>
            </button>
            <span class="bgm-lbl">Bg Custom</span>
          </div>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="bgm-foot"><button type="button" class="bgm-close" @click="open = false">Close</button></div>
    </template>
  </UModal>
</template>

<style scoped>
.bgm-body { display: flex; flex-direction: column; gap: 12px; color: #231f3a; }
.bgm-info { margin: 0; padding: 12px 14px; border-radius: 7px; background: #dedcef; color: #3b3a63; font-size: 13px; line-height: 1.45; }
.bgm-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.bgm-col { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.bgm-wrap { position: relative; }
.bgm-card { position: relative; display: block; width: 100%; aspect-ratio: 9 / 16; border-radius: 16px; overflow: hidden; border: 2px solid transparent; background: #f1f1f1; padding: 0; }
.bgm-card.on { border-color: #5b4bc4; }
.bgm-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.bgm-empty { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; color: #a39fb8; font-size: 12px; }
.bgm-up { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; border: 1.5px dashed #c4c4c4; color: #9a9a9a; font-size: 12px; font-weight: 600; }
.bgm-up-ico { font-size: 26px; }
.bgm-check { position: absolute; top: 6px; left: 6px; width: 22px; height: 22px; border-radius: 999px; background: #5b4bc4; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; }
.bgm-x, .bgm-swap { position: absolute; top: 6px; width: 26px; height: 26px; border-radius: 999px; background: rgba(255, 255, 255, .92); color: #231f3a; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; box-shadow: 0 1px 4px rgba(0, 0, 0, .25); }
.bgm-x { right: 6px; }
.bgm-swap { right: 38px; }
.bgm-lbl { font-size: 12px; color: #4d4968; }
.bgm-foot { display: flex; justify-content: flex-end; width: 100%; }
.bgm-close { height: 40px; padding: 0 20px; border-radius: 7px; background: #5b4bc4; color: #fff; font-weight: 700; font-size: 14px; }
</style>
