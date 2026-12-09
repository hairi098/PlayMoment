<script setup>
// components/editor/ColorCustomModal.vue
// Modal "Custom Colors" Editor 1 (Tema 1): 4 warna utama + PREVIEW LANGSUNG di bagian atas modal.
// Warna langsung ditulis ke store.customColors (jadi preview di modal & tampilan visual di belakangnya ikut berubah),
// tombol "Batal" mengembalikan warna seperti saat modal dibuka, "Reset" memakai warna bawaan tema.
import { computed, ref, watch } from "vue";
import { useElementSize } from "@vueuse/core";
import Tema1 from "~/components/themes/Tema1.vue";
import { useUndanganStore, TEMA_DEFAULT_COLORS } from "~/stores/useUndanganStore";

const open = defineModel("open", { type: Boolean, default: false });
const emit = defineEmits(["save"]);
const store = useUndanganStore();

const FIELDS = [
  { key: "tombol", label: "Warna Tombol", hint: "Tombol “Buka Undangan”, “Lihat Lokasi”, “Kirim RSVP”" },
  { key: "popup", label: "Custom Heading Modal", hint: "Judul pada jendela pop-up (acara, kado, ucapan)" },
  { key: "efek", label: "Warna Efek", hint: "Hiasan, ikon, dan efek yang menyala di undangan" },
  { key: "border", label: "Custom Border", hint: "Garis tepi kartu, kotak, dan tombol" }
];
const KEYS = FIELDS.map((f) => f.key);

const c = computed(() => store.customColors);
const val = (k) => c.value[k] || "";
const isOn = (k) => !!c.value[k];
const defaultOf = (k) => TEMA_DEFAULT_COLORS[store.temaSlug]?.[k] || TEMA_DEFAULT_COLORS["tema-1"][k];

// ── Snapshot saat modal dibuka → dipakai "Batal" ──
let snap = null;
let committed = false;
watch(open, (v) => {
  if (v) {
    snap = { vals: Object.fromEntries(KEYS.map((k) => [k, c.value[k]])), saved: c.value._saved ? { ...c.value._saved } : null };
    committed = false;
  } else if (snap && !committed) {
    restore();
  }
}, { immediate: true });

function restore() {
  if (!snap) return;
  KEYS.forEach((k) => { c.value[k] = snap.vals[k]; });
  if (snap.saved) c.value._saved = { ...snap.saved };
  else delete c.value._saved;
}

function setColor(k, v) {
  c.value[k] = v;
}
function toggle(k) {
  if (isOn(k)) {
    c.value._saved = { ...(c.value._saved || {}), [k]: c.value[k] };
    c.value[k] = "";
  } else {
    c.value[k] = c.value._saved?.[k] || defaultOf(k);
  }
}
const sameAsDefault = computed(() => KEYS.every((k) => (c.value[k] || "").toLowerCase() === defaultOf(k).toLowerCase()));
function resetAll() {
  KEYS.forEach((k) => { c.value[k] = defaultOf(k); });
}
function save() {
  committed = true;
  emit("save");
  open.value = false;
}
function cancel() {
  open.value = false; // watcher mengembalikan warna
}

// ── Preview: Tema1 asli digambar pada kanvas 360×640 lalu diskalakan memenuhi kotak preview ──
const PAGES = [{ key: "cover", label: "Cover" }, { key: "isi", label: "Isi Undangan" }];
const STAGE_W = 360;
const boxEl = ref(null);
const { width: boxW } = useElementSize(boxEl);
const sc = computed(() => ((boxW.value || 150) / STAGE_W).toFixed(4));
</script>

<template>
  <UModal
    v-model:open="open"
    title="Custom Colors Undangan"
    description="Ubah warna, hasilnya langsung terlihat di preview."
    :ui="{
      overlay: '!z-[100000]',
      content: '!z-[100001] w-[calc(100vw-24px)] max-w-[480px] mx-auto my-auto max-h-[92vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
      title: '!text-[#1a2e45] dark:!text-[#1a2e45]',
      description: '!text-slate-500 dark:!text-slate-500'
    }"
  >
    <template #body>
      <!-- PREVIEW LANGSUNG: render asli halaman Cover & Isi Undangan (Tema 1), ikut berubah saat warna diganti -->
      <div class="cm-pv" aria-label="Preview warna undangan">
        <div class="cm-pv-lbl">Preview langsung</div>
        <div class="cm-pv-row">
          <figure v-for="(pg, i) in PAGES" :key="pg.key" class="cm-fig">
            <div :ref="(el) => { if (i === 0) boxEl = el; }" class="cm-ph">
              <div class="cm-ph-in" :style="{ transform: `scale(${sc})` }">
                <ClientOnly>
                  <Tema1 edit-mode :edit-page="pg.key" />
                </ClientOnly>
              </div>
            </div>
            <figcaption>{{ pg.label }}</figcaption>
          </figure>
        </div>
      </div>

      <!-- PILIHAN WARNA -->
      <div class="cm-list">
        <div v-for="f in FIELDS" :key="f.key" class="cm-item" :class="{ off: !isOn(f.key) }">
          <label class="cm-pick" :aria-label="`Pilih ${f.label}`">
            <input type="color" class="cm-input" :disabled="!isOn(f.key)" :value="val(f.key) || '#000000'" @input="setColor(f.key, $event.target.value)" />
            <span class="cm-dot" :style="isOn(f.key) ? { background: val(f.key) } : null" />
          </label>
          <span class="cm-txt">
            <b>{{ f.label }}</b>
            <small v-if="isOn(f.key)">{{ val(f.key).toUpperCase() }} · {{ f.hint }}</small>
            <small v-else>Nonaktif · tampil tanpa warna</small>
          </span>
          <button type="button" class="cm-sw" :class="{ on: isOn(f.key) }" :title="isOn(f.key) ? 'Nonaktifkan warna ini' : 'Aktifkan warna ini'" :aria-pressed="isOn(f.key)" @click="toggle(f.key)">
            <span class="cm-knob" />
          </button>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="cm-foot">
        <button type="button" class="cm-btn-ghost" :disabled="sameAsDefault" @click="resetAll">Reset warna</button>
        <span class="cm-grow" />
        <button type="button" class="cm-btn-ghost" @click="cancel">Batal</button>
        <button type="button" class="cm-btn-main" @click="save">Simpan Warna</button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
/* ── preview ── */
.cm-pv { margin: -4px -4px 12px; padding: 8px 8px 8px; background: #f1f5f9; border-radius: 14px; border: 1px solid #e2e8f0; }
.cm-pv-lbl { font-size: 11px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: #64748b; margin: 0 2px 6px; }
.cm-pv-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.cm-fig { margin: 0; min-width: 0; }
.cm-fig figcaption { text-align: center; font-size: 11px; font-weight: 700; color: #475569; margin-top: 4px; }
.cm-ph { position: relative; width: 100%; max-width: 190px; margin: 0 auto; aspect-ratio: 9 / 16; border-radius: 12px; overflow: hidden; background: #1a1a2e; box-shadow: 0 2px 8px rgba(15, 23, 42, .2); isolation: isolate; }
.cm-ph-in { position: absolute; left: 0; top: 0; width: 360px; height: 640px; transform-origin: 0 0; pointer-events: none; user-select: none; }
/* ── daftar warna ── */
.cm-list { display: grid; gap: 8px; }
.cm-item { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #fff; }
.cm-item:focus-within { border-color: #7ecec4; box-shadow: 0 0 0 3px rgba(126, 206, 196, .3); }
.cm-pick { position: relative; flex-shrink: 0; width: 40px; height: 40px; cursor: pointer; }
.cm-item.off .cm-pick { cursor: default; }
.cm-input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.cm-input:disabled { cursor: default; }
.cm-dot { display: block; width: 40px; height: 40px; border-radius: 10px; border: 1px solid rgba(15, 23, 42, .12); box-shadow: inset 0 0 0 3px #fff; pointer-events: none; }
.cm-item.off .cm-dot { background: repeating-linear-gradient(45deg, #e2e8f0 0 4px, #f8fafc 4px 8px); }
.cm-txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.cm-txt b { font-size: 13px; color: #1a2e45; }
.cm-txt small { font-size: 11px; color: #64748b; line-height: 1.3; }
.cm-item.off .cm-txt b { color: #94a3b8; }
.cm-sw { position: relative; flex-shrink: 0; width: 38px; height: 22px; border: 0; border-radius: 999px; background: #d1d5db; cursor: pointer; padding: 0; transition: background .2s; }
.cm-sw.on { background: #7ecec4; }
.cm-knob { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, .15); transition: left .2s; }
.cm-sw.on .cm-knob { left: 19px; }
/* ── footer ── */
.cm-foot { display: flex; align-items: center; gap: 8px; width: 100%; }
.cm-grow { flex: 1; }
.cm-btn-ghost { border: 1px solid #cfe9e5; background: #fff; color: #1a2e45; border-radius: 10px; padding: 10px 14px; font-size: 13px; font-weight: 700; cursor: pointer; }
.cm-btn-ghost:hover:not(:disabled) { background: #f0faf9; border-color: #7ecec4; }
.cm-btn-ghost:disabled { opacity: .45; cursor: default; }
.cm-btn-main { border: 0; background: #1a2e45; color: #fff; border-radius: 10px; padding: 10px 16px; font-size: 13px; font-weight: 700; cursor: pointer; }
.cm-btn-main:hover { background: #243d5c; }
</style>
