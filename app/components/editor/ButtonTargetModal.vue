<script setup>
// components/editor/ButtonTargetModal.vue
// Jendela kecil (bukan modal penuh) untuk TUJUAN tombol (Lanjut / Maps / Instagram / WhatsApp / Simpan Tanggal / Link) — dipakai dari bar alat "Tujuan" (tools/ButtonToolSheet).
// Teks tombol TIDAK diedit di sini: diketik langsung di halaman seperti elemen teks.
// Isian ditampung di salinan (draft); baru ditulis ke tombol saat "Simpan" ditekan. "Batal" / klik luar = tidak ada yang berubah.
import { reactive, watch } from "vue";
import ButtonTargetField from "~/components/editor/ButtonTargetField.vue";
import { buttonTargetProxy, igUser } from "~/utils/page-defaults";

const open = defineModel("open", { type: Boolean, default: false });
const props = defineProps({
  el: { type: Object, required: true }, // elemen tombol (objek reaktif di store)
  data: { type: Object, default: () => ({}) }, // store.undangan → tujuan terikat tema menulis ke sini
});

const FIELDS = [
  "action",
  "url",
  "sdTitle",
  "sdStart",
  "sdEnd",
  "sdPlace",
  "sdNote",
  "toggleN",
];
const draft = reactive({
  action: "next",
  url: "",
  sdTitle: "",
  sdStart: "",
  sdEnd: "",
  sdPlace: "",
  sdNote: "",
  toggleN: 1,
});
watch(open, (v) => {
  if (!v) return;
  const t = buttonTargetProxy(props.el, props.data);
  for (const k of FIELDS) draft[k] = t[k];
});

function apply() {
  const t = buttonTargetProxy(props.el, props.data);
  t.action = draft.action; // urutan: jenis dulu, baru isiannya
  t.url =
    draft.action === "ig" ? igUser(draft.url) : String(draft.url ?? "").trim();
  for (const k of ["sdTitle", "sdStart", "sdEnd", "sdPlace", "sdNote"])
    t[k] = draft[k];
  if (draft.action === "toggle") t.toggleN = draft.toggleN;
  open.value = false;
}

</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="btw-ov" @click.self.stop="open = false">
      <div class="btw" role="dialog" aria-label="Tujuan tombol" @keydown.esc="open = false">
        <div class="btw-head">
          <strong>Tujuan tombol</strong>
          <button type="button" aria-label="Tutup" @click="open = false"><UIcon name="i-lucide-x" /></button>
        </div>
        <div class="btw-body">
          <ButtonTargetField :draft="draft" :locked="!!el.bindUrl" />
        </div>
        <div class="btm-foot">
          <button type="button" class="btm-cancel" @click="open = false">Batal</button>
          <button type="button" class="btm-ok" @click="apply">Simpan</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.btw-ov { position: fixed; inset: 0; z-index: 100012; display: flex; align-items: flex-end; justify-content: center; padding: 0 12px calc(92px + env(safe-area-inset-bottom, 0px)); pointer-events: auto; }
.btw { width: 100%; max-width: 340px; max-height: 60dvh; display: flex; flex-direction: column; border-radius: 16px; background: #fff; color: #1f2937; border: 1px solid #dfe5ec; box-shadow: 0 10px 32px rgba(15, 23, 42, .2); }
.btw-head { display: flex; align-items: center; justify-content: space-between; padding: 8px 8px 8px 14px; font-size: 14px; color: #004835; border-bottom: 1px solid #e6edf3; }
.btw-head button { width: 32px; height: 32px; border: 0; border-radius: 8px; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.btw-body { overflow-y: auto; overscroll-behavior: contain; padding: 12px 14px; }
.btw .btm-foot { padding: 10px 14px 12px; border-top: 1px solid #e6edf3; }
@media (min-width: 1024px) { .btw-ov { align-items: flex-start; padding-top: 118px; } }
.btm-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}
.btm-cancel {
  height: 36px;
  padding: 0 16px;
  border-radius: 12px;
  background: #e2e8f0;
  color: #004835;
  font-weight: 600;
  font-size: 14px;
}
.btm-ok {
  height: 36px;
  padding: 0 18px;
  border-radius: 12px;
  background: #00664b;
  color: #fff;
  font-weight: 700;
  font-size: 14px;
}
.btm-ok:active {
  background: #004835;
}
.btm-cancel:active {
  background: #cbd5e1;
}
@media (max-width: 480px) {
  .btm-foot button {
    flex: 1;
  }
}
</style>
