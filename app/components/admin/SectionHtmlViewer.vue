<script setup>
// components/admin/SectionHtmlViewer.vue
// FITUR ADMIN: edit halaman lewat kode HTML (tanpa tab tampilan, langsung kode).
// - Hanya jalan kalau yang login role "admin" (dicek lewat useAuth). Untuk non-admin komponen ini TIDAK merender apa pun.
// - Kode HTML dibuat dari elemen halaman (utils/page-source.js). Klik Simpan → HTML dipetakan balik ke elemen halaman
//   (emit "apply" → PageEditor menulis ke store). Jadi halaman tetap normal: elemen tetap bisa diklik/diedit,
//   tampil sama di editor, preview & tamu, dan ikut autosave ke database seperti edit biasa.
import { ref, computed, watch, nextTick } from "vue";
import { useAuth } from "~/composables/useAuth";
import { useNotify } from "~/composables/useNotify";
import { pageToHtml, htmlToPage } from "~/utils/page-source";

const props = defineProps({
  open: { type: Boolean, default: false },
  pages: { type: Array, default: () => [] }, // semua halaman (store.sectionContents.pages.items)
  currentId: { type: String, default: "" }, // halaman yang dipilih saat modal dibuka
});
const emit = defineEmits(["update:open", "apply"]);

const { isAdmin } = useAuth();
const notify = useNotify();

const pageList = computed(() =>
  props.pages.filter((p) => Array.isArray(p?.elements)),
);
const pageId = ref("");
const page = computed(
  () => pageList.value.find((p) => p.id === pageId.value) || null,
);

const base = ref(""); // HTML hasil konversi dari halaman (pembanding)
const draft = ref(""); // isi editor
const warnings = ref([]);
const dirty = computed(() => draft.value !== base.value);

const openModel = computed({
  get: () => props.open && isAdmin.value,
  set: (v) => {
    if (
      !v &&
      dirty.value &&
      !confirm("Ada perubahan HTML yang belum disimpan. Tutup tanpa menyimpan?")
    )
      return;
    emit("update:open", v);
  },
});

function load() {
  base.value = page.value ? pageToHtml(page.value) : "";
  draft.value = base.value;
  warnings.value = [];
}

watch(
  () => [openModel.value, props.currentId],
  ([o]) => {
    if (!o) return;
    pageId.value =
      pageList.value.find((p) => p.id === props.currentId)?.id ||
      pageList.value[0]?.id ||
      "";
    load();
  },
  { flush: "post" },
);

function onPickPage(e) {
  const to = e.target.value;
  if (
    dirty.value &&
    !confirm("Perubahan di halaman ini belum disimpan. Pindah halaman?")
  ) {
    e.target.value = pageId.value;
    return;
  }
  pageId.value = to;
  load();
}

function reload() {
  if (dirty.value && !confirm("Buang perubahan dan muat ulang dari halaman?"))
    return;
  load();
}

function save() {
  const p = page.value;
  if (!p) return;
  let res;
  try {
    res = htmlToPage(draft.value, p);
  } catch (e) {
    console.error("[SectionHtmlViewer]", e);
    notify.error("Gagal membaca HTML");
    return;
  }
  if (res.error) {
    warnings.value = [res.error];
    notify.error(res.error);
    return;
  }
  emit("apply", { id: p.id, patch: res.patch });
  load(); // tampilkan hasil yang sudah dinormalisasi dari halaman
  warnings.value = res.warnings;
  notify.success("Halaman tersimpan");
}

async function copyHtml() {
  try {
    await navigator.clipboard.writeText(draft.value);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = draft.value;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  notify.success("HTML disalin");
}

// ── pewarnaan kode (overlay di belakang textarea) ──
const E = (t) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sp = (c, t) => `<span class="t-${c}">${E(t)}</span>`;

function hlTag(t) {
  const m = /^<(\/?)([^\s>\/]+)([\s\S]*?)(\/?)>$/.exec(t);
  if (!m) return E(t);
  const re = /([^\s=\/]+)(?:(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'>]+))?/g;
  let out = "",
    last = 0,
    a;
  while ((a = re.exec(m[3]))) {
    out +=
      E(m[3].slice(last, a.index)) +
      sp(a[1].startsWith("data-") ? "data" : "attr", a[1]);
    if (a[2]) out += sp("punc", a[2]) + sp("str", a[3]);
    last = re.lastIndex;
  }
  out += E(m[3].slice(last));
  return (
    sp("punc", "<" + m[1]) + sp("tag", m[2]) + out + sp("punc", m[4] + ">")
  );
}

function highlight(src) {
  const re = /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z][^>]*>)/g;
  let out = "",
    last = 0,
    m;
  while ((m = re.exec(src))) {
    out += E(src.slice(last, m.index));
    out += m[1] ? sp("com", m[1]) : hlTag(m[2]);
    last = re.lastIndex;
  }
  return out + E(src.slice(last));
}

const HL_MAX = 200 * 1024;
const highlighted = computed(
  () =>
    (draft.value.length > HL_MAX ? E(draft.value) : highlight(draft.value)) +
    "\n",
);
const lineCount = computed(() => Math.max(1, draft.value.split("\n").length));
const lineNums = computed(() =>
  Array.from({ length: lineCount.value }, (_, i) => i + 1).join("\n"),
);
const hlRef = ref(null);
const gutRef = ref(null);
function syncScroll(e) {
  const { scrollTop, scrollLeft } = e.target;
  if (hlRef.value) {
    hlRef.value.scrollTop = scrollTop;
    hlRef.value.scrollLeft = scrollLeft;
  }
  if (gutRef.value) gutRef.value.scrollTop = scrollTop;
}
function onTab(e) {
  const ta = e.target;
  const { selectionStart: a, selectionEnd: b } = ta;
  draft.value = draft.value.slice(0, a) + "  " + draft.value.slice(b);
  nextTick(() => {
    ta.selectionStart = ta.selectionEnd = a + 2;
  });
}

const modalUi = {
  content:
    "w-[calc(100vw-24px)] max-w-[900px] mx-auto my-auto max-h-[92vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]",
};
</script>

<template>
  <div v-if="isAdmin">
    <UModal v-model:open="openModel" title="HTML Section (Admin)" :ui="modalUi">
      <template #body>
        <div class="shv-body">
          <div class="shv-row">
            <select
              class="shv-select"
              aria-label="Halaman"
              :value="pageId"
              @change="onPickPage"
            >
              <option v-for="p in pageList" :key="p.id" :value="p.id">
                {{ p.name }}
              </option>
            </select>
            <span v-if="dirty" class="shv-badge">Belum disimpan</span>
          </div>

          <div v-if="!page" class="shv-empty">
            Tidak ada halaman untuk diedit.
          </div>
          <template v-else>
            <div class="shv-editor">
              <pre ref="gutRef" class="shv-gut" aria-hidden="true">{{
                lineNums
              }}</pre>
              <pre
                ref="hlRef"
                class="shv-hl"
                aria-hidden="true"
              ><code v-html="highlighted" /></pre>
              <textarea
                v-model="draft"
                class="shv-code"
                spellcheck="false"
                autocapitalize="off"
                autocomplete="off"
                wrap="off"
                aria-label="Kode HTML halaman"
                @scroll="syncScroll"
                @keydown.tab.prevent="onTab"
              />
            </div>

            <ul v-if="warnings.length" class="shv-warn">
              <li v-for="w in warnings" :key="w">{{ w }}</li>
            </ul>
            <p class="shv-hint">
              Ubah teks, font, ukuran, warna, jarak (<code>margin-top</code>),
              foto, dekorasi &amp; tombol, lalu <b>Simpan</b>. Ganti gambar
              lewat <code>src</code> (foto yang punya
              <code>data-bind</code> harus dikosongkan dulu
              <code>data-bind</code>-nya). Hasilnya langsung tampil di editor
              &amp; undangan. Jangan ubah <code>data-id</code>. Tambah elemen
              baru dengan <code>&lt;p&gt;</code>, <code>&lt;img&gt;</code>, atau
              <code>&lt;button&gt;</code>; hapus elemen dengan menghapus
              barisnya. Warna pakai <code>#rrggbb</code>.
            </p>

            <div class="shv-foot">
              <span class="shv-meta">{{ lineCount }} baris</span>
              <button type="button" class="shv-btn ghost" @click="reload">
                <UIcon name="i-lucide-refresh-cw" /> Muat ulang
              </button>
              <button type="button" class="shv-btn ghost" @click="copyHtml">
                <UIcon name="i-lucide-copy" /> Salin
              </button>
              <button
                type="button"
                class="shv-btn"
                :disabled="!dirty"
                @click="save"
              >
                <UIcon name="i-lucide-save" /> Simpan
              </button>
            </div>
          </template>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.shv-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #1a2e45;
}
.shv-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.shv-select {
  height: 36px;
  max-width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 0 10px;
  font-size: 14px;
  background: #fff;
  color: #1a2e45;
}
.shv-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  background: #fef3c7;
  color: #b45309;
}
.shv-editor {
  position: relative;
  height: 58vh;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #0f172a;
  overflow: hidden;
}
.shv-gut,
.shv-hl,
.shv-code {
  position: absolute;
  top: 0;
  bottom: 0;
  margin: 0;
  padding: 12px;
  border: 0;
  font:
    12px/1.55 ui-monospace,
    SFMono-Regular,
    Menlo,
    Consolas,
    monospace;
  white-space: pre;
  tab-size: 2;
  letter-spacing: 0;
  word-spacing: 0;
}
.shv-gut {
  left: 0;
  width: 46px;
  box-sizing: border-box;
  overflow: hidden;
  text-align: right;
  color: #64748b;
  background: #0b1222;
  border-right: 1px solid #1e293b;
  user-select: none;
  padding-right: 8px;
}
.shv-hl,
.shv-code {
  left: 46px;
  right: 0;
}
.shv-hl {
  overflow: hidden;
  pointer-events: none;
  color: #e2e8f0;
}
.shv-hl code {
  font: inherit;
}
.shv-code {
  overflow: auto;
  resize: none;
  background: transparent;
  color: transparent;
  caret-color: #fff;
  outline: none;
}
.shv-code::selection {
  background: rgba(126, 206, 196, 0.35);
}
.shv-hl :deep(.t-tag) {
  color: #f472b6;
}
.shv-hl :deep(.t-attr) {
  color: #fbbf24;
}
.shv-hl :deep(.t-data) {
  color: #7dd3fc;
}
.shv-hl :deep(.t-str) {
  color: #86efac;
}
.shv-hl :deep(.t-punc) {
  color: #94a3b8;
}
.shv-hl :deep(.t-com) {
  color: #64748b;
  font-style: italic;
}
.shv-empty {
  padding: 40px 0;
  text-align: center;
  font-size: 13px;
  color: #64748b;
}
.shv-warn {
  margin: 0;
  padding: 8px 12px 8px 28px;
  border-radius: 10px;
  background: #fef3c7;
  color: #92400e;
  font-size: 12px;
  line-height: 1.5;
}
.shv-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: #64748b;
}
.shv-hint code {
  color: #1a2e45;
  font-size: 11px;
}
.shv-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
}
.shv-meta {
  margin-right: auto;
  font-size: 12px;
  color: #64748b;
}
.shv-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  background: #7ecec4;
  color: #1a2e45;
  font-size: 13px;
  font-weight: 600;
}
.shv-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.shv-btn.ghost {
  background: #fff;
  color: #1a2e45;
  border: 1px solid #cbd5e1;
}
</style>
