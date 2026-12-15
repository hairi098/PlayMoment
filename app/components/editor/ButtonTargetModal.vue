<script setup>
// components/editor/ButtonTargetModal.vue
// Modal pengisian TUJUAN tombol (Lanjut / Maps / Instagram / WhatsApp / Simpan Tanggal / Link) — dipakai dari bar alat "Tujuan" (tools/ButtonToolSheet).
// Teks tombol TIDAK diedit di sini: diketik langsung di halaman seperti elemen teks.
// Isian ditampung di salinan (draft); baru ditulis ke tombol saat "Simpan" ditekan. "Batal" / klik luar = tidak ada yang berubah.
import { reactive, watch } from "vue";
import ButtonTargetField from "~/components/editor/ButtonTargetField.vue";
import { buttonTargetProxy, igUser } from "~/utils/page-defaults";

const open = defineModel("open", { type: Boolean, default: false });
const props = defineProps({
  el: { type: Object, required: true }, // elemen tombol (objek reaktif di store)
  data: { type: Object, default: () => ({}) } // store.undangan → tujuan terikat tema menulis ke sini
});

const FIELDS = ["action", "url", "sdTitle", "sdStart", "sdEnd", "sdPlace", "sdNote", "toggleN"];
const draft = reactive({ action: "next", url: "", sdTitle: "", sdStart: "", sdEnd: "", sdPlace: "", sdNote: "", toggleN: 1 });
watch(open, (v) => {
  if (!v) return;
  const t = buttonTargetProxy(props.el, props.data);
  for (const k of FIELDS) draft[k] = t[k];
});

function apply() {
  const t = buttonTargetProxy(props.el, props.data);
  t.action = draft.action; // urutan: jenis dulu, baru isiannya
  t.url = draft.action === "ig" ? igUser(draft.url) : String(draft.url ?? "").trim();
  for (const k of ["sdTitle", "sdStart", "sdEnd", "sdPlace", "sdNote"]) t[k] = draft[k];
  if (draft.action === "toggle") t.toggleN = draft.toggleN;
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
  <UModal v-model:open="open" title="Tujuan Tombol" :ui="modalUi">
    <template #body>
      <ButtonTargetField :draft="draft" :locked="!!el.bindUrl" />
    </template>
    <template #footer>
      <div class="btm-foot">
        <button type="button" class="btm-cancel" @click="open = false">Batal</button>
        <button type="button" class="btm-ok" @click="apply">Simpan</button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.btm-foot { display: flex; justify-content: flex-end; gap: 10px; width: 100%; }
.btm-cancel { height: 44px; padding: 0 18px; border-radius: 12px; background: #e2e8f0; color: #1a2e45; font-weight: 600; font-size: 14px; }
.btm-ok { height: 44px; padding: 0 20px; border-radius: 12px; background: #0f766e; color: #fff; font-weight: 700; font-size: 14px; }
.btm-ok:active { background: #115e59; }
.btm-cancel:active { background: #cbd5e1; }
@media (max-width: 480px) { .btm-foot button { flex: 1; } }
</style>
