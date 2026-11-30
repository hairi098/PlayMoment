<script setup>
// components/admin/SectionHtmlViewer.vue
// FITUR ADMIN: tampilkan HTML lengkap sebuah halaman/section (struktur + CSS desain), BISA DIEDIT, pratinjau langsung,
// dan disimpan ke data halaman (page.customHtml) → ikut tersimpan di database undangan.
// - Hanya jalan kalau yang login role "admin" (dicek lewat useAuth). Untuk non-admin komponen ini TIDAK merender apa pun.
// - Edit hanya untuk mode "Halaman ini saja". Mode "Semua halaman" = read-only (lihat/salin/unduh).
// - Simpan → emit("save", { id, html }). Induk (PageEditor) yang menulis ke page.customHtml. html "" = kembali ke desain asli.
// - Cara kerja: me-render PageStage (komponen yang sama dengan tampilan tamu) di area tersembunyi,
//   lalu mengambil DOM + CSS yang benar-benar terpakai → jadi dokumen HTML mandiri.
import { ref, computed, watch, nextTick } from "vue";
import { useAuth } from "~/composables/useAuth";
import { useNotify } from "~/composables/useNotify";
import PageStage from "~/components/themes/PageStage.vue";
import { PAGE_STAGE, PAGE_FONT_URL } from "~/utils/page-defaults";

const props = defineProps({
  open: { type: Boolean, default: false },
  pages: { type: Array, default: () => [] }, // semua halaman (store.sectionContents.pages.items)
  currentId: { type: String, default: "" }, // halaman yang sedang dibuka di editor
  data: { type: Object, default: () => ({}) } // data undangan (store.undangan) → token & foto terikat
});
const emit = defineEmits(["update:open", "save"]);

const { isAdmin } = useAuth();
const notify = useNotify();

const openModel = computed({
  get: () => props.open && isAdmin.value,
  set: (v) => {
    if (!v && dirty.value && !confirm("Ada perubahan HTML yang belum disimpan. Tutup tanpa menyimpan?")) return;
    emit("update:open", v);
  }
});

// ── pilihan ──
const scope = ref("current"); // current | all
const tab = ref("preview"); // preview | code
const selected = computed(() => {
  const list = props.pages.filter((p) => Array.isArray(p?.elements));
  if (scope.value === "all") return list;
  const one = list.find((p) => p.id === props.currentId) || list[0];
  return one ? [one] : [];
});

// ── hasil ──
const html = ref(""); // basis (hasil build / versi tersimpan) — pembanding untuk "dirty"
const draft = ref(""); // isi editor (bisa diedit)
const previewHtml = ref(""); // draft yang sudah di-debounce → dipakai iframe
const source = ref("design"); // design = dibuat dari desain | saved = versi tersimpan di database
const forceDesign = ref(false);
const building = ref(false);
const MAX_BYTES = 1024 * 1024; // batas 1 MB per halaman
const canEdit = computed(() => scope.value === "current" && selected.value.length === 1);
const currentPage = computed(() => (canEdit.value ? selected.value[0] : null));
const hasSaved = computed(() => !!currentPage.value?.customHtml);
const dirty = computed(() => canEdit.value && draft.value !== html.value);
const stats = computed(() => {
  const bytes = new Blob([draft.value]).size;
  return { lines: draft.value ? draft.value.split("\n").length : 0, kb: (bytes / 1024).toFixed(1), over: bytes > MAX_BYTES };
});

// ── pewarnaan kode (overlay di belakang textarea) ──
const E = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sp = (c, t) => `<span class="t-${c}">${E(t)}</span>`;

function hlTag(t) {
  const m = /^<(\/?)([^\s>\/]+)([\s\S]*?)(\/?)>$/.exec(t);
  if (!m) return E(t);
  const re = /([^\s=\/]+)(?:(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'>]+))?/g;
  let out = "", last = 0, a;
  while ((a = re.exec(m[3]))) {
    out += E(m[3].slice(last, a.index)) + sp("attr", a[1]);
    if (a[2]) out += sp("punc", a[2]) + sp("str", a[3]);
    last = re.lastIndex;
  }
  out += E(m[3].slice(last));
  return sp("punc", "<" + m[1]) + sp("tag", m[2]) + out + sp("punc", m[4] + ">");
}

function hlCss(css) {
  const re = /(\/\*[\s\S]*?\*\/)|([^{}]+)(\{)|([^{};:]+)(:)([^;{}]*)(;?)|([{};])/g;
  let out = "", last = 0, m;
  while ((m = re.exec(css))) {
    out += E(css.slice(last, m.index));
    if (m[1]) out += sp("com", m[1]);
    else if (m[2] !== undefined) out += sp(m[2].trim().startsWith("@") ? "at" : "sel", m[2]) + sp("punc", m[3]);
    else if (m[4] !== undefined) out += sp("prop", m[4]) + sp("punc", m[5]) + sp("val", m[6]) + sp("punc", m[7]);
    else out += sp("punc", m[8]);
    last = re.lastIndex;
  }
  return out + E(css.slice(last));
}

function highlight(src) {
  const re = /(<!--[\s\S]*?-->)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)|(<!DOCTYPE[^>]*>)|(<\/?[a-zA-Z][^>]*>)/gi;
  let out = "", last = 0, m;
  while ((m = re.exec(src))) {
    out += E(src.slice(last, m.index));
    if (m[1]) out += sp("com", m[1]);
    else if (m[2]) out += hlTag(m[2]) + hlCss(m[3]) + hlTag(m[4]);
    else if (m[5]) out += sp("com", m[5]);
    else out += hlTag(m[6]);
    last = re.lastIndex;
  }
  return out + E(src.slice(last));
}

const HL_MAX = 300 * 1024; // di atas ini pewarnaan dimatikan supaya tetap ringan
const highlighted = computed(() => (draft.value.length > HL_MAX ? E(draft.value) : highlight(draft.value)) + "\n");
const hlRef = ref(null);
function syncScroll(e) {
  if (!hlRef.value) return;
  hlRef.value.scrollTop = e.target.scrollTop;
  hlRef.value.scrollLeft = e.target.scrollLeft;
}
function onTab(e) {
  if (!canEdit.value) return;
  const ta = e.target;
  const { selectionStart: a, selectionEnd: b } = ta;
  draft.value = draft.value.slice(0, a) + "  " + draft.value.slice(b);
  nextTick(() => { ta.selectionStart = ta.selectionEnd = a + 2; });
}

let pt = null;
watch(draft, (v) => {
  clearTimeout(pt);
  pt = setTimeout(() => { previewHtml.value = v; }, 350);
});
const stageRefs = ref({}); // id halaman → elemen pembungkus

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const VOID = new Set(["img", "br", "hr", "input", "meta", "link", "source"]);
const ORIGIN = () => (typeof location !== "undefined" ? location.origin : "");

// path situs sendiri (/themes/x.png) → URL penuh supaya HTML tetap tampil kalau dibuka di luar situs
const absolutize = (css) => css.replace(/url\((["']?)\/(?!\/)/g, (_, q) => `url(${q}${ORIGIN()}/`);

// rapikan HTML (indent). Teks murni dipertahankan apa adanya karena .ps-el memakai white-space: pre-wrap.
function pretty(node, depth = 0) {
  const pad = "  ".repeat(depth);
  if (node.nodeType === 3) {
    const t = node.textContent.trim();
    return t ? pad + esc(t) : "";
  }
  if (node.nodeType !== 1) return "";
  const tag = node.tagName.toLowerCase();
  const attrs = [...node.attributes].map((a) => ` ${a.name}="${escAttr(a.value)}"`).join("");
  if (VOID.has(tag)) return `${pad}<${tag}${attrs}>`;
  const kids = [...node.childNodes];
  if (!kids.length) return `${pad}<${tag}${attrs}></${tag}>`;
  if (kids.every((k) => k.nodeType === 3)) return `${pad}<${tag}${attrs}>${esc(node.textContent)}</${tag}>`;
  const out = kids.map((k) => pretty(k, depth + 1)).filter(Boolean);
  return `${pad}<${tag}${attrs}>\n${out.join("\n")}\n${pad}</${tag}>`;
}

// bersihkan artefak Vue pada salinan DOM: komentar <!--v-if-->, atribut data-v-*, src relatif
function cleanClone(el) {
  const clone = el.cloneNode(true);
  const walk = (n) => {
    [...n.childNodes].forEach((c) => {
      if (c.nodeType === 8) c.remove();
      else if (c.nodeType === 1) walk(c);
    });
    if (n.nodeType !== 1) return;
    [...n.attributes].forEach((a) => {
      if (a.name.startsWith("data-v-") || a.name === "draggable") n.removeAttribute(a.name);
    });
    const src = n.getAttribute("src");
    if (src && src.startsWith("/") && !src.startsWith("//")) n.setAttribute("src", ORIGIN() + src);
    const st = n.getAttribute("style");
    if (st) n.setAttribute("style", absolutize(st));
  };
  walk(clone);
  return clone;
}

// ambil hanya CSS yang benar-benar dipakai elemen-elemen di `roots` (termasuk scoped style, animate.css, @keyframes)
function collectCss(roots) {
  const els = roots.flatMap((r) => [r, ...r.querySelectorAll("*")]);
  const plain = (s) => s.replace(/::?(hover|focus|focus-visible|focus-within|active|visited|before|after|first-line|first-letter|selection|placeholder|-webkit-[\w-]+|-moz-[\w-]+)/g, "").trim();
  const matches = (sel) => {
    const s = plain(sel);
    if (!s) return true;
    try { return els.some((e) => e.matches(s)); } catch { return false; }
  };
  const keyframes = new Map();
  const out = [];

  const visit = (rules, into) => {
    for (const r of rules) {
      if (r.type === 1) { // STYLE_RULE
        const sel = r.selectorText || "";
        const global = /^\s*(::|:root|:host|html|body|\*)/.test(sel);
        if (global || sel.split(",").some(matches)) into.push(r.cssText);
      } else if (r.type === 7) { // KEYFRAMES_RULE
        keyframes.set(r.name, r.cssText);
      } else if (r.cssRules && r.cssRules.length) { // @media / @supports / @layer
        const inner = [];
        visit(r.cssRules, inner);
        if (inner.length) into.push(`${r.cssText.slice(0, r.cssText.indexOf("{"))}{${inner.join("\n")}}`);
      }
    }
  };

  for (const sheet of [...document.styleSheets]) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; } // stylesheet lintas-origin (mis. Google Fonts) → dimuat lewat <link>
    visit(rules, out);
  }

  let css = out.join("\n");
  // sertakan @keyframes yang namanya dipakai oleh CSS terkumpul atau oleh atribut style (animation-name)
  const inlineStyles = els.map((e) => e.getAttribute("style") || "").join(" ");
  const haystack = `${css} ${inlineStyles}`;
  const kf = [...keyframes].filter(([name]) => haystack.includes(name)).map(([, t]) => t);
  css = `${css}\n${kf.join("\n")}`;
  return absolutize(css.replace(/\[data-v-[0-9a-f]+\]/g, ""));
}

function buildDocument(stageEls) {
  const sections = [];
  const rootsForCss = [];
  stageEls.forEach(({ page, stage }) => {
    rootsForCss.push(stage);
    const h = Math.max(PAGE_STAGE.height, stage.offsetHeight);
    const stageHtml = pretty(cleanClone(stage), 3);
    sections.push(
      `    <section class="sec" data-page="${escAttr(page.name || page.id)}" style="position:relative;width:${PAGE_STAGE.width}px;height:${h}px;margin:0 auto;overflow:hidden;">\n${stageHtml}\n    </section>`
    );
  });
  const css = collectCss(rootsForCss);
  const title = stageEls.length === 1 ? stageEls[0].page.name || "Halaman" : "Semua Halaman";
  return [
    "<!DOCTYPE html>",
    '<html lang="id">',
    "<head>",
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${esc(title)}</title>`,
    `  <link rel="stylesheet" href="${escAttr(PAGE_FONT_URL)}">`,
    "  <style>",
    "    html, body { margin: 0; background: #e5e7eb; }",
    "    .wrap { display: flex; flex-direction: column; align-items: center; gap: 0; }",
    css.split("\n").map((l) => `    ${l}`).join("\n"),
    "  </style>",
    "</head>",
    "<body>",
    '  <main class="wrap">',
    sections.join("\n"),
    "  </main>",
    "</body>",
    "</html>"
  ].join("\n");
}

let seq = 0;
async function build() {
  if (!isAdmin.value || !openModel.value) return;
  const mine = ++seq;
  building.value = true;
  html.value = "";
  draft.value = "";
  previewHtml.value = "";
  const saved = canEdit.value && !forceDesign.value ? currentPage.value?.customHtml : "";
  if (saved) {
    html.value = saved;
    source.value = "saved";
    draft.value = saved;
    previewHtml.value = saved;
    building.value = false;
    return;
  }
  source.value = "design";
  await nextTick();
  await new Promise((r) => setTimeout(r, 120)); // beri waktu PageStage selesai render/ukur tinggi
  if (mine !== seq) return;
  try {
    const items = selected.value
      .map((page) => ({ page, stage: stageRefs.value[page.id]?.querySelector(".ps-stage") }))
      .filter((x) => x.stage);
    html.value = items.length ? buildDocument(items) : "";
    draft.value = html.value;
    previewHtml.value = html.value;
  } catch (e) {
    console.error("[SectionHtmlViewer]", e);
    notify.error("Gagal membuat HTML section");
  } finally {
    forceDesign.value = false;
    if (mine === seq) building.value = false;
  }
}

function regenerate() {
  if (dirty.value && !confirm("Perubahan yang belum disimpan akan hilang. Buat ulang dari desain?")) return;
  forceDesign.value = true;
  build();
}

watch(() => [openModel.value, scope.value, props.currentId], build, { flush: "post" });
watch(openModel, (v) => { if (v) tab.value = "preview"; });

// ── simpan ──
// Bersihkan HTML sebelum disimpan: tanpa <script>/<iframe>/<object>/<embed>, tanpa atribut on*=, tanpa javascript: URL.
// (HTML ini nanti tampil ke tamu, jadi WAJIB aman.)
function sanitize(src) {
  const doc = new DOMParser().parseFromString(src, "text/html");
  doc.querySelectorAll("script,iframe,object,embed").forEach((n) => n.remove());
  doc.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((a) => {
      const bad = /^on/i.test(a.name) || (/^(href|src|xlink:href|formaction|action)$/i.test(a.name) && /^\s*javascript:/i.test(a.value));
      if (bad) el.removeAttribute(a.name);
    });
  });
  return "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
}

function saveHtml() {
  if (!canEdit.value || !currentPage.value) return;
  if (!draft.value.trim()) { notify.error("HTML kosong. Pakai tombol Reset untuk kembali ke desain asli."); return; }
  const clean = sanitize(draft.value);
  if (new Blob([clean]).size > MAX_BYTES) { notify.error("HTML terlalu besar (maks 1 MB)."); return; }
  emit("save", { id: currentPage.value.id, html: clean });
  html.value = clean;
  draft.value = clean;
  previewHtml.value = clean;
  source.value = "saved";
  notify.success("HTML tersimpan");
}

function resetToDesign() {
  if (!currentPage.value) return;
  if (!confirm("Hapus HTML kustom halaman ini dan kembali ke desain asli?")) return;
  emit("save", { id: currentPage.value.id, html: "" });
  forceDesign.value = true;
  build();
  notify.success("Kembali ke desain asli");
}

// ── aksi ──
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
function downloadHtml() {
  const first = selected.value[0];
  const name = scope.value === "all" ? "semua-halaman" : String(first?.name || "halaman").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const url = URL.createObjectURL(new Blob([draft.value], { type: "text/html;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name || "halaman"}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

const modalUi = {
  content: "w-[calc(100vw-24px)] max-w-[900px] mx-auto my-auto max-h-[92vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]"
};
</script>

<template>
  <div v-if="isAdmin">
    <!-- Area render tersembunyi: sumber DOM yang diambil (tidak terlihat, tidak bisa diklik) -->
    <div v-if="openModel" class="shv-offscreen" aria-hidden="true">
      <div v-for="p in selected" :key="p.id" :ref="(el) => { if (el) stageRefs[p.id] = el; }" class="shv-slot" :style="{ width: PAGE_STAGE.width + 'px' }">
        <PageStage :page="p" :scale="1" :height="PAGE_STAGE.height" :data="data" grow />
      </div>
    </div>

    <UModal v-model:open="openModel" title="HTML Section (Admin)" :ui="modalUi">
      <template #body>
        <div class="shv-body">
          <div class="shv-row">
            <select v-model="scope" class="shv-select" aria-label="Cakupan">
              <option value="current">Halaman ini saja</option>
              <option value="all">Semua halaman</option>
            </select>
            <div class="shv-tabs" role="tablist">
              <button type="button" role="tab" class="shv-tab" :class="{ on: tab === 'preview' }" @click="tab = 'preview'">Tampilan</button>
              <button type="button" role="tab" class="shv-tab" :class="{ on: tab === 'code' }" @click="tab = 'code'">Kode HTML</button>
            </div>
          </div>

          <div v-if="building" class="shv-empty">Menyusun HTML…</div>
          <div v-else-if="!draft" class="shv-empty">Tidak ada halaman untuk ditampilkan.</div>
          <template v-else>
            <div v-if="canEdit" class="shv-status">
              <span class="shv-badge" :class="source">{{ source === 'saved' ? 'Versi tersimpan' : 'Dari desain (belum disimpan)' }}</span>
              <span v-if="dirty" class="shv-badge warn">Belum disimpan</span>
            </div>
            <p v-else class="shv-note">Mode “Semua halaman” hanya untuk melihat. Pilih “Halaman ini saja” untuk mengedit.</p>

            <iframe v-show="tab === 'preview'" class="shv-frame" sandbox="" :srcdoc="previewHtml" title="Pratinjau HTML section" />
            <div v-show="tab === 'code'" class="shv-editor">
              <pre ref="hlRef" class="shv-hl" aria-hidden="true"><code v-html="highlighted" /></pre>
              <textarea v-model="draft" class="shv-code" :readonly="!canEdit" spellcheck="false" wrap="off" @scroll="syncScroll" @keydown.tab.prevent="onTab" />
            </div>
            <div class="shv-foot">
              <span class="shv-meta" :class="{ over: stats.over }">{{ stats.lines }} baris · {{ stats.kb }} KB</span>
              <button v-if="canEdit && (hasSaved || source === 'saved')" type="button" class="shv-btn ghost" @click="resetToDesign"><UIcon name="i-lucide-undo-2" /> Reset</button>
              <button v-if="canEdit" type="button" class="shv-btn ghost" @click="regenerate"><UIcon name="i-lucide-refresh-cw" /> Dari desain</button>
              <button type="button" class="shv-btn ghost" @click="copyHtml"><UIcon name="i-lucide-copy" /> Salin</button>
              <button type="button" class="shv-btn ghost" @click="downloadHtml"><UIcon name="i-lucide-download" /> Unduh</button>
              <button v-if="canEdit" type="button" class="shv-btn" :disabled="!dirty" @click="saveHtml"><UIcon name="i-lucide-save" /> Simpan</button>
            </div>
          </template>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.shv-offscreen { position: fixed; left: -99999px; top: 0; width: 360px; pointer-events: none; visibility: hidden; }
.shv-slot { position: relative; }
.shv-body { display: flex; flex-direction: column; gap: 12px; color: #1a2e45; }
.shv-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.shv-select { height: 36px; border: 1px solid #cbd5e1; border-radius: 10px; padding: 0 10px; font-size: 14px; background: #fff; color: #1a2e45; }
.shv-tabs { display: inline-flex; margin-left: auto; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; }
.shv-tab { height: 36px; padding: 0 14px; font-size: 13px; font-weight: 600; background: #fff; color: #1a2e45; }
.shv-tab.on { background: #0d9488; color: #fff; }
.shv-frame { width: 100%; height: 62vh; border: 1px solid #e2e8f0; border-radius: 12px; background: #e5e7eb; }
.shv-editor { position: relative; height: 62vh; border: 1px solid #e2e8f0; border-radius: 12px; background: #0f172a; overflow: hidden; }
.shv-hl, .shv-code { position: absolute; inset: 0; margin: 0; padding: 12px; border: 0; font: 12px/1.55 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: pre; tab-size: 2; letter-spacing: 0; word-spacing: 0; }
.shv-hl { overflow: hidden; pointer-events: none; color: #e2e8f0; }
.shv-hl code { font: inherit; }
.shv-code { width: 100%; height: 100%; overflow: auto; resize: none; background: transparent; color: transparent; caret-color: #fff; outline: none; }
.shv-code::selection { background: rgba(45, 212, 191, .35); }
.shv-code[readonly] { cursor: default; }
.shv-hl :deep(.t-tag) { color: #f472b6; }
.shv-hl :deep(.t-attr) { color: #fbbf24; }
.shv-hl :deep(.t-str) { color: #86efac; }
.shv-hl :deep(.t-punc) { color: #94a3b8; }
.shv-hl :deep(.t-com) { color: #64748b; font-style: italic; }
.shv-hl :deep(.t-sel) { color: #7dd3fc; }
.shv-hl :deep(.t-at) { color: #f472b6; }
.shv-hl :deep(.t-prop) { color: #c4b5fd; }
.shv-hl :deep(.t-val) { color: #fcd9a8; }
.shv-empty { padding: 40px 0; text-align: center; font-size: 13px; color: #64748b; }
.shv-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.shv-meta { margin-right: auto; font-size: 12px; color: #64748b; }
.shv-meta.over { color: #dc2626; font-weight: 700; }
.shv-status { display: flex; gap: 6px; flex-wrap: wrap; }
.shv-badge { font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: #e2e8f0; color: #334155; }
.shv-badge.saved { background: #ccfbf1; color: #0f766e; }
.shv-badge.warn { background: #fef3c7; color: #b45309; }
.shv-note { margin: 0; font-size: 12px; color: #64748b; }
.shv-btn { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: 10px; background: #0d9488; color: #fff; font-size: 13px; font-weight: 600; }
.shv-btn:disabled { opacity: .45; cursor: not-allowed; }
.shv-btn.ghost { background: #fff; color: #1a2e45; border: 1px solid #cbd5e1; }
</style>