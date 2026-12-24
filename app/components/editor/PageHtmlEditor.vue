<script setup>
// components/editor/PageHtmlEditor.vue
// Panel "Section Body" per halaman: edit tampilan halaman lewat kode HTML. Tombol VIEW = pratinjau hasil.
// HANYA dipasang untuk akun admin (lihat PageEditor.vue). Tidak ada tombol AI.
import { ref, computed, onMounted } from "vue";
import {
  sanitizePageHtml,
  elementsToHtml,
  PAGE_HTML_MAX,
} from "~/utils/page-html";

const props = defineProps({
  modelValue: { type: String, default: "" },
  page: { type: Object, required: true }, // untuk "Ambil dari tampilan" & warna latar pratinjau
  data: { type: Object, default: () => ({}) }, // data undangan → mengisi token {{...}} di pratinjau
});
const emit = defineEmits(["update:modelValue"]);

const mode = ref("code"); // code | view
const taRef = ref(null);
const gutterRef = ref(null);
const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});

const code = computed(() => props.modelValue || "");
const lineCount = computed(() => Math.max(1, code.value.split("\n").length));
const overLimit = computed(() => code.value.length > PAGE_HTML_MAX);

const previewHtml = computed(() =>
  mode.value === "view" && mounted.value
    ? sanitizePageHtml(code.value, { ...props.data, nama_tamu: "Nama Tamu" })
    : "",
);
const previewStyle = computed(() => ({
  backgroundColor: props.page.bg?.color || "#fff",
}));

function onInput(e) {
  emit("update:modelValue", e.target.value.slice(0, PAGE_HTML_MAX));
}
function syncScroll(e) {
  if (gutterRef.value) gutterRef.value.scrollTop = e.target.scrollTop;
}

// Tab = 2 spasi (bukan pindah fokus)
function onTab(e) {
  const ta = e.target;
  const { selectionStart: a, selectionEnd: b, value } = ta;
  emit("update:modelValue", `${value.slice(0, a)}  ${value.slice(b)}`);
  requestAnimationFrame(() => {
    ta.selectionStart = ta.selectionEnd = a + 2;
  });
}

function fromElements() {
  if (
    code.value.trim() &&
    !confirm(
      "Ganti isi HTML dengan hasil konversi dari tampilan halaman sekarang?",
    )
  )
    return;
  emit("update:modelValue", elementsToHtml(props.page));
  mode.value = "code";
}
function clearAll() {
  if (!code.value.trim()) return;
  if (
    !confirm(
      "Hapus semua HTML? Halaman kembali memakai tampilan bawaan (teks/foto/tombol).",
    )
  )
    return;
  emit("update:modelValue", "");
}
</script>

<template>
  <div class="ph-root">
    <div class="ph-head">
      <span class="ph-title">Section Body</span>
      <button
        type="button"
        class="ph-view"
        :class="{ on: mode === 'view' }"
        @click="mode = mode === 'view' ? 'code' : 'view'"
      >
        <UIcon :name="mode === 'view' ? 'i-lucide-code' : 'i-lucide-eye'" />
        {{ mode === "view" ? "KODE" : "VIEW" }}
      </button>
    </div>

    <!-- KODE -->
    <div v-show="mode === 'code'" class="ph-editor">
      <div ref="gutterRef" class="ph-gutter" aria-hidden="true">
        <div v-for="n in lineCount" :key="n">{{ n }}</div>
      </div>
      <textarea
        ref="taRef"
        class="ph-ta"
        :value="code"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        wrap="off"
        placeholder="<div>Tulis HTML halaman di sini…</div>"
        @input="onInput"
        @scroll="syncScroll"
        @keydown.tab.prevent="onTab"
      />
    </div>

    <!-- VIEW (pratinjau hasil yang sama persis dengan yang disaring untuk tamu) -->
    <div v-if="mode === 'view'" class="ph-view-box" :style="previewStyle">
      <div v-if="previewHtml" class="ph-preview" v-html="previewHtml" />
      <p v-else class="ph-empty">
        Belum ada HTML. Halaman memakai tampilan bawaan.
      </p>
    </div>

    <div class="ph-foot">
      <span :class="{ bad: overLimit }"
        >{{ code.length.toLocaleString("id-ID") }} /
        {{ PAGE_HTML_MAX.toLocaleString("id-ID") }}</span
      >
      <span class="ph-sp" />
      <button type="button" class="ph-link" @click="fromElements">
        Ambil dari tampilan
      </button>
      <button
        type="button"
        class="ph-link danger"
        :disabled="!code.trim()"
        @click="clearAll"
      >
        Kosongkan
      </button>
    </div>
    <p class="ph-hint">
      Kalau HTML terisi, teks/foto/tombol bawaan halaman ini diganti oleh HTML
      (latar, dekorasi & panel tetap). Pakai <code>style="…"</code> inline;
      <code>&lt;script&gt;</code>, <code>&lt;style&gt;</code>,
      <code>&lt;iframe&gt;</code> &amp; atribut <code>on…</code> otomatis
      dibuang. Token: <code v-pre>{{ nama_tamu }}</code
      >, <code v-pre>{{ nama1 }}</code
      >, dst. Tombol: <code>&lt;button data-action="next"&gt;</code> atau
      <code>data-action="link" data-href="https://…"</code>.
    </p>
  </div>
</template>

<style scoped>
.ph-root {
  margin: 12px 12px 0;
  border-radius: 12px;
  overflow: hidden;
  background: #0f1012;
  border: 1px solid #26272b;
}
.ph-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #17181b;
  border-bottom: 1px solid #26272b;
}
.ph-title {
  color: #fff;
  font-weight: 700;
  font-size: 15px;
}
.ph-view {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid #3a3b40;
  color: #e5e7eb;
  background: transparent;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
}
.ph-view.on {
  background: #a8dccb;
  border-color: #a8dccb;
  color: #004835;
}
.ph-editor {
  display: flex;
  height: 320px;
}
.ph-gutter {
  flex: 0 0 auto;
  min-width: 38px;
  padding: 10px 8px 10px 10px;
  overflow: hidden;
  text-align: right;
  color: #6b7280;
  background: #0f1012;
  border-right: 1px solid #26272b;
  font:
    12px/1.6 ui-monospace,
    SFMono-Regular,
    Menlo,
    Consolas,
    monospace;
  user-select: none;
}
.ph-ta {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  resize: none;
  border: 0;
  outline: 0;
  background: #0f1012;
  color: #f2a0a0;
  white-space: pre;
  overflow: auto;
  tab-size: 2;
  font:
    12px/1.6 ui-monospace,
    SFMono-Regular,
    Menlo,
    Consolas,
    monospace;
}
.ph-ta::placeholder {
  color: #4b5563;
}
.ph-view-box {
  height: 320px;
  overflow: auto;
  padding: 0;
}
.ph-preview {
  width: 360px;
  max-width: 100%;
  margin: 0 auto;
  padding: 32px 30px;
  box-sizing: border-box;
  line-height: 1.5;
  word-break: break-word;
}
.ph-preview :deep(img) {
  max-width: 100%;
}
.ph-empty {
  margin: 0;
  padding: 24px;
  text-align: center;
  font-size: 13px;
  color: #64748b;
}
.ph-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: #17181b;
  border-top: 1px solid #26272b;
  font-size: 12px;
  color: #9ca3af;
}
.ph-foot .bad {
  color: #f87171;
}
.ph-sp {
  flex: 1;
}
.ph-link {
  color: #a8dccb;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  background: none;
}
.ph-link.danger {
  color: #fca5a5;
}
.ph-link:disabled {
  opacity: 0.35;
  cursor: default;
}
.ph-hint {
  margin: 0;
  padding: 0 12px 12px;
  background: #17181b;
  font-size: 11px;
  line-height: 1.5;
  color: #9ca3af;
}
.ph-hint code {
  color: #fcd34d;
  font-size: 11px;
}
</style>
