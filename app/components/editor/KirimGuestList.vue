<script setup>
// components/editor/KirimGuestList.vue
// Daftar tamu + alat kirim undangan (dipakai di modal Kirim editor & halaman /kirim).
//  • Progres pengiriman + status "Terkirim" per tamu (tersimpan bersama daftar tamu)
//  • Kirim berurutan: satu tamu per ketukan → WhatsApp terbuka, otomatis ditandai terkirim, lanjut ke tamu berikutnya
//  • Filter cepat (chip), pencarian, pilih banyak, tempel banyak nama sekaligus, impor, ekspor CSV
//  • Per tamu: kirim WA, salin pesan, salin link personal, edit, hapus, lihat detail RSVP
import { ref, computed, reactive, watch } from "vue";

const props = defineProps({
  k: { type: Object, required: true }, // hasil useKirimUndangan()
  loading: { type: Boolean, default: false },
  showToast: { type: Boolean, default: true }, // matikan kalau halaman induk sudah punya toast sendiri
});
const emit = defineEmits(["import", "detail"]);

const kr = reactive(props.k); // ref/computed di dalam k otomatis di-unwrap

const PAGE = 20;
const limit = ref(PAGE);
const pasteOpen = ref(false);
const pasteText = ref("");

const FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "belum_kirim", label: "Belum dikirim" },
  { key: "terkirim", label: "Terkirim" },
  { key: "hadir", label: "Hadir" },
  { key: "tidak", label: "Tidak hadir" },
  { key: "belum", label: "Belum konfirmasi" },
];

watch(
  () => [kr.filterStatus, kr.searchTamu],
  () => {
    limit.value = PAGE;
  },
);

const visible = computed(() => kr.filteredTamu.slice(0, limit.value));
const total = computed(() => kr.counts.semua);

const pasteItems = computed(() =>
  pasteOpen.value ? kr.parseTamuText(pasteText.value) : [],
);
function submitPaste() {
  const r = kr.tambahDariTeks(pasteText.value);
  if (r.added) {
    pasteText.value = "";
    pasteOpen.value = false;
  }
}

const ctaCount = computed(() =>
  kr.selectedIds.length
    ? kr.selectedIds.length
    : kr.filteredTamu.filter((t) => !t.terkirim).length,
);
const ctaLabel = computed(() => {
  if (kr.selectedIds.length)
    return `Kirim ke ${kr.selectedIds.length} tamu terpilih`;
  return `Kirim ke ${ctaCount.value} tamu yang belum dikirim`;
});

const q = computed(() => kr.antrean);
const qPct = computed(() =>
  q.value.ids.length ? Math.round((q.value.i / q.value.ids.length) * 100) : 0,
);

function initial(n) {
  return (
    String(n || "?")
      .trim()
      .charAt(0) || "?"
  ).toUpperCase();
}
function ago(iso) {
  const d = Date.now() - new Date(iso).getTime();
  if (!(d >= 0)) return "";
  const m = Math.floor(d / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}
const answered = (t) => t.hadir !== null && t.hadir !== undefined;
</script>

<template>
  <section class="kg">
    <!-- Kepala -->
    <div class="kg-head">
      <p class="kg-title">
        Daftar Tamu <span class="kg-count">{{ total }}</span>
      </p>
      <button
        type="button"
        class="kg-btn kg-btn-primary"
        @click="kr.openTamuModal()"
      >
        <UIcon name="i-lucide-plus" /> Tamu
      </button>
    </div>
    <div class="kg-tools" role="toolbar" aria-label="Alat daftar tamu">
      <button
        type="button"
        class="kg-tool"
        :class="{ on: pasteOpen }"
        @click="pasteOpen = !pasteOpen"
      >
        <UIcon name="i-lucide-clipboard-paste" /> Tempel daftar
      </button>
      <button type="button" class="kg-tool" @click="emit('import')">
        <UIcon name="i-lucide-file-up" /> Impor
      </button>
      <button type="button" class="kg-tool" @click="kr.eksporCsv()">
        <UIcon name="i-lucide-file-down" /> Ekspor
      </button>
    </div>

    <!-- Tempel banyak nama sekaligus -->
    <div v-if="pasteOpen" class="kg-paste">
      <p class="kg-paste-hint">
        Satu tamu per baris. Boleh tambah nomor WA:
        <i>Budi Santoso 0812xxxx</i> atau <i>Sari, 0813xxxx</i>.
      </p>
      <textarea
        v-model="pasteText"
        rows="5"
        placeholder="Budi Santoso 081234567890&#10;Sari Wulandari, 081298765432&#10;Keluarga Pak Hendra"
      />
      <div class="kg-paste-acts">
        <span class="kg-paste-count">{{ pasteItems.length }} nama terbaca</span>
        <button
          type="button"
          class="kg-btn kg-btn-sm"
          @click="
            pasteOpen = false;
            pasteText = '';
          "
        >
          Batal
        </button>
        <button
          type="button"
          class="kg-btn kg-btn-sm kg-btn-primary"
          :disabled="!pasteItems.length"
          @click="submitPaste"
        >
          Tambahkan
        </button>
      </div>
    </div>

    <!-- Kirim berurutan -->
    <div
      v-if="q.aktif && kr.antreanTamu"
      class="kg-queue"
      role="region"
      aria-label="Kirim berurutan"
    >
      <div class="kg-q-top">
        <b>Kirim berurutan</b>
        <span>{{ q.i + 1 }} dari {{ q.ids.length }}</span>
      </div>
      <div class="kg-bar"><i :style="{ width: qPct + '%' }" /></div>
      <div class="kg-q-guest">
        <span class="kg-ava">{{ initial(kr.antreanTamu.nama) }}</span>
        <span class="kg-name"
          ><b>{{ kr.antreanTamu.nama }}</b
          ><small>{{
            kr.antreanTamu.whatsapp ||
            "Tanpa nomor WA — pilih kontak sendiri di WhatsApp"
          }}</small></span
        >
      </div>
      <p class="kg-q-help">
        Ketuk <b>Kirim via WhatsApp</b>, kirim pesannya, lalu kembali ke sini
        untuk lanjut ke tamu berikutnya.
      </p>
      <div class="kg-q-acts">
        <button
          type="button"
          class="kg-btn kg-btn-wa"
          @click="kr.kirimAntrean()"
        >
          <UIcon name="i-lucide-send" /> Kirim via WhatsApp
        </button>
        <button type="button" class="kg-btn" @click="kr.lanjutAntrean()">
          Lewati
        </button>
        <button
          type="button"
          class="kg-btn kg-btn-ghost"
          @click="kr.hentikanAntrean()"
        >
          Berhenti
        </button>
      </div>
    </div>
    <button
      v-else-if="total && ctaCount"
      type="button"
      class="kg-btn kg-btn-wa kg-cta"
      @click="kr.mulaiAntrean()"
    >
      <UIcon name="i-lucide-send" /> {{ ctaLabel }}
    </button>

    <!-- Filter chip -->
    <div class="kg-chips" role="tablist" aria-label="Filter tamu">
      <button
        v-for="f in FILTERS"
        :key="f.key"
        type="button"
        role="tab"
        class="kg-chip"
        :class="{ on: kr.filterStatus === f.key }"
        :aria-selected="kr.filterStatus === f.key"
        @click="kr.filterStatus = f.key"
      >
        {{ f.label }} <em>{{ kr.counts[f.key] }}</em>
      </button>
    </div>

    <!-- Cari -->
    <div class="kg-search">
      <UIcon name="i-lucide-search" />
      <input
        v-model="kr.searchTamu"
        type="search"
        placeholder="Cari nama atau nomor WA…"
        aria-label="Cari tamu"
      />
    </div>

    <!-- Pilih banyak -->
    <div class="kg-bulk">
      <label class="kg-checkall">
        <input
          type="checkbox"
          :checked="kr.allFilteredSelected"
          :disabled="!kr.filteredTamu.length"
          @change="kr.toggleSelectAll()"
        />
        {{
          kr.selectedIds.length
            ? `${kr.selectedIds.length} dipilih`
            : "Pilih semua"
        }}
      </label>
      <button
        v-if="kr.selectedIds.length"
        type="button"
        class="kg-btn kg-btn-sm kg-btn-danger"
        @click="kr.hapusTerpilih()"
      >
        <UIcon name="i-lucide-trash-2" /> Hapus
      </button>
    </div>

    <!-- Memuat -->
    <div v-if="loading" class="kg-skel" aria-hidden="true">
      <div v-for="i in 3" :key="i" class="kg-skel-row">
        <span />
        <div><i /><i /></div>
      </div>
    </div>

    <!-- Daftar -->
    <ul v-else-if="visible.length" class="kg-list">
      <li
        v-for="t in visible"
        :key="t.id"
        class="kg-item"
        :class="{ sel: kr.selectedIds.includes(t.id) }"
      >
        <div class="kg-row1">
          <input
            type="checkbox"
            class="kg-check"
            :checked="kr.selectedIds.includes(t.id)"
            :aria-label="`Pilih ${t.nama}`"
            @change="kr.toggleSelect(t.id)"
          />
          <span class="kg-ava">{{ initial(t.nama) }}</span>
          <span class="kg-name">
            <b>{{ t.nama }}</b>
            <small v-if="t.whatsapp">{{ t.whatsapp }}</small>
            <small v-else class="kg-nowa">Tanpa nomor WA</small>
          </span>
          <component
            :is="answered(t) ? 'button' : 'span'"
            class="kg-rsvp"
            :class="kr.statusClass(t)"
            :type="answered(t) ? 'button' : undefined"
            :title="answered(t) ? 'Lihat detail RSVP' : undefined"
            @click="answered(t) && emit('detail', t)"
          >
            {{ kr.statusLabel(t)
            }}<template v-if="t.hadir === true && t.jumlah">
              · {{ t.jumlah }}</template
            >
          </component>
        </div>
        <div class="kg-row2">
          <button
            type="button"
            class="kg-sent"
            :class="{ on: t.terkirim }"
            :title="
              t.terkirim
                ? 'Ketuk untuk tandai belum dikirim'
                : 'Ketuk untuk tandai sudah dikirim'
            "
            @click="kr.tandaiTerkirim(t, !t.terkirim)"
          >
            <UIcon
              :name="
                t.terkirim ? 'i-lucide-check-check' : 'i-lucide-circle-dashed'
              "
            />
            {{
              t.terkirim
                ? `Terkirim${t.terkirimAt ? " · " + ago(t.terkirimAt) : ""}`
                : "Belum dikirim"
            }}
          </button>
          <span class="kg-acts">
            <button
              type="button"
              class="kg-ic kg-ic-wa"
              :class="{ done: t.terkirim }"
              title="Kirim via WhatsApp"
              aria-label="Kirim via WhatsApp"
              @click="kr.kirimKeSatu(t)"
            >
              <UIcon name="i-lucide-send" />
            </button>
            <button
              type="button"
              class="kg-ic"
              title="Salin pesan"
              aria-label="Salin pesan"
              @click="kr.salinLinkTamu(t)"
            >
              <UIcon name="i-lucide-copy" />
            </button>
            <button
              type="button"
              class="kg-ic"
              title="Salin link personal"
              aria-label="Salin link personal"
              @click="kr.salinLinkSaja(t)"
            >
              <UIcon name="i-lucide-link" />
            </button>
            <button
              type="button"
              class="kg-ic"
              title="Edit tamu"
              aria-label="Edit tamu"
              @click="kr.openEditTamu(t)"
            >
              <UIcon name="i-lucide-pencil" />
            </button>
            <button
              type="button"
              class="kg-ic danger"
              title="Hapus tamu"
              aria-label="Hapus tamu"
              @click="kr.hapusTamu(t.id)"
            >
              <UIcon name="i-lucide-trash-2" />
            </button>
          </span>
        </div>
      </li>
      <li v-if="kr.filteredTamu.length > limit" class="kg-more">
        <button type="button" class="kg-btn kg-btn-sm" @click="limit += PAGE">
          Tampilkan lebih banyak ({{ kr.filteredTamu.length - limit }} lagi)
        </button>
      </li>
    </ul>

    <!-- Kosong -->
    <div v-else class="kg-empty">
      <UIcon name="i-lucide-users" />
      <template v-if="total">
        <p>Tidak ada tamu yang cocok dengan filter ini.</p>
        <button
          type="button"
          class="kg-btn kg-btn-sm"
          @click="
            kr.filterStatus = 'semua';
            kr.searchTamu = '';
          "
        >
          Reset filter
        </button>
      </template>
      <template v-else>
        <p>
          Belum ada tamu.<br />Tambah satu per satu, tempel banyak nama
          sekaligus, atau impor dari file.
        </p>
      </template>
    </div>

    <Transition name="kg-toast">
      <div v-if="showToast && kr.toastMsg" class="kg-toast" role="status">
        {{ kr.toastMsg }}
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.kg {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 14px;
  background: #fff;
  color: #004835;
  font-family: inherit;
}
.kg-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.kg-title {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 800;
}
.kg-count {
  min-width: 22px;
  padding: 1px 8px;
  border-radius: 999px;
  background: #eef7f6;
  color: #00664b;
  font-size: 11.5px;
  font-weight: 800;
  text-align: center;
}

.kg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #004835;
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.15s;
}
.kg-btn:active {
  background: #f1f5f9;
}
.kg-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.kg-btn-sm {
  height: 34px;
  padding: 0 11px;
  font-size: 12.5px;
  border-radius: 9px;
}
.kg-btn-primary {
  background: #00664b;
  border-color: #00664b;
  color: #fff;
}
.kg-btn-primary:active {
  background: #004835;
}
.kg-btn-wa {
  background: #16a34a;
  border-color: #16a34a;
  color: #fff;
}
.kg-btn-wa:active {
  background: #15803d;
}
.kg-btn-danger {
  border-color: #fecaca;
  color: #dc2626;
}
.kg-btn-danger:active {
  background: #fef2f2;
}
.kg-btn-ghost {
  border-color: transparent;
  color: #64748b;
  background: transparent;
}

.kg-tools {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  margin: 0 -2px 12px;
  padding: 2px;
  scrollbar-width: none;
}
.kg-tools::-webkit-scrollbar {
  display: none;
}
.kg-tool {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #f8fafc;
  color: #334155;
  font-size: 12.5px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
}
.kg-tool.on {
  background: #eef7f6;
  border-color: #a8dccb;
  color: #00664b;
}

.kg-paste {
  margin-bottom: 12px;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #f8fafc;
}
.kg-paste-hint {
  margin: 0 0 8px;
  font-size: 12px;
  line-height: 1.55;
  color: #64748b;
}
.kg-paste textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
  font-size: 13px;
  font-family: inherit;
  color: #004835;
  resize: vertical;
  outline: none;
}
.kg-paste textarea:focus {
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.25);
}
.kg-paste-acts {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}
.kg-paste-count {
  flex: 1;
  font-size: 12px;
  font-weight: 700;
  color: #00664b;
}

.kg-queue {
  margin-bottom: 12px;
  padding: 12px;
  border-radius: 12px;
}
.kg-q-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 12.5px;
  color: #475569;
}
.kg-bar {
  height: 8px;
  border-radius: 999px;
  background: #dbe7e5;
  overflow: hidden;
}
.kg-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #1f8a6c, #16a34a);
  transition: width 0.35s ease;
}
.kg-cta {
  width: 100%;
  margin-bottom: 12px;
}
.kg-queue {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
}
.kg-q-top b {
  font-size: 14px;
  color: #166534;
}
.kg-q-guest {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 12px 0 8px;
  padding: 10px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #dcfce7;
}
.kg-q-help {
  margin: 0 0 12px;
  font-size: 12px;
  line-height: 1.55;
  color: #475569;
}
.kg-q-acts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.kg-q-acts .kg-btn-wa {
  flex: 1 1 100%;
}
.kg-q-acts .kg-btn:not(.kg-btn-wa) {
  flex: 1;
}

.kg-chips {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  margin: 0 -2px 10px;
  padding: 2px;
  scrollbar-width: none;
}
.kg-chips::-webkit-scrollbar {
  display: none;
}
.kg-chip {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #fff;
  color: #475569;
  font-size: 12.5px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
}
.kg-chip em {
  font-style: normal;
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 11px;
  text-align: center;
}
.kg-chip.on {
  background: #004835;
  border-color: #004835;
  color: #fff;
}
.kg-chip.on em {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.kg-search {
  position: relative;
  margin-bottom: 8px;
}
.kg-search :deep(svg),
.kg-search .iconify {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
}
.kg-search input {
  width: 100%;
  box-sizing: border-box;
  height: 40px;
  padding: 0 12px 0 36px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
  font-size: 14px;
  font-family: inherit;
  color: #004835;
  outline: none;
}
.kg-search input:focus {
  border-color: #a8dccb;
  box-shadow: 0 0 0 3px rgba(168, 220, 203, 0.25);
}

.kg-bulk {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 36px;
  padding: 0 4px;
}
.kg-checkall {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 700;
  color: #475569;
  cursor: pointer;
}

.kg-list {
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.kg-item {
  padding: 10px 12px;
  border: 1px solid #edf2f7;
  border-radius: 12px;
  background: #fff;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}
.kg-item.sel {
  border-color: #a8dccb;
  background: #f6fbfa;
}
.kg-row1 {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.kg-check {
  flex: 0 0 auto;
}
.kg-ava {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #eef7f6;
  color: #00664b;
  font-size: 14px;
  font-weight: 800;
}
.kg-name {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.kg-name b {
  font-size: 13.5px;
  font-weight: 700;
  color: #004835;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.kg-name small {
  font-size: 11.5px;
  color: #94a3b8;
}
.kg-nowa {
  color: #d97706 !important;
}
.kg-rsvp {
  flex: 0 0 auto;
  padding: 3px 9px;
  border: 0;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  font-family: inherit;
  white-space: nowrap;
  background: #fef3c7;
  color: #b45309;
}
.kg-rsvp.hadir {
  background: #dcfce7;
  color: #15803d;
}
.kg-rsvp.tidak {
  background: #fee2e2;
  color: #b91c1c;
}
button.kg-rsvp {
  cursor: pointer;
}
.kg-row2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #edf2f7;
}
.kg-sent {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  padding: 4px 2px;
  border: 0;
  background: none;
  font-size: 11.5px;
  font-weight: 700;
  font-family: inherit;
  color: #94a3b8;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.kg-sent.on {
  color: #15803d;
}
.kg-acts {
  display: inline-flex;
  gap: 4px;
  flex: 0 0 auto;
}
.kg-ic {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #fff;
  color: #475569;
  font-size: 15px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.kg-ic:active {
  background: #f1f5f9;
}
.kg-ic.danger {
  color: #dc2626;
}
.kg-ic-wa {
  background: #16a34a;
  border-color: #16a34a;
  color: #fff;
}
.kg-ic-wa:active {
  background: #15803d;
}
.kg-ic-wa.done {
  background: #fff;
  border-color: #bbf7d0;
  color: #16a34a;
}
.kg-more {
  display: flex;
  justify-content: center;
  padding: 4px 0 2px;
}

.kg-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 28px 12px;
  text-align: center;
  font-size: 12.5px;
  line-height: 1.6;
  color: #94a3b8;
}
.kg-empty :deep(svg),
.kg-empty .iconify {
  font-size: 30px;
  color: #cbd5e1;
}
.kg-empty p {
  margin: 0;
}

.kg-skel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.kg-skel-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border: 1px solid #edf2f7;
  border-radius: 12px;
}
.kg-skel-row span {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #eef2f6;
  flex: 0 0 auto;
}
.kg-skel-row div {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.kg-skel-row i {
  display: block;
  height: 10px;
  border-radius: 6px;
  background: linear-gradient(90deg, #eef2f6 25%, #f8fafc 50%, #eef2f6 75%);
  background-size: 600px 100%;
  animation: kg-shim 1.4s infinite;
}
.kg-skel-row i:first-child {
  width: 55%;
}
.kg-skel-row i:last-child {
  width: 35%;
}
@keyframes kg-shim {
  from {
    background-position: -300px 0;
  }
  to {
    background-position: 300px 0;
  }
}

.kg-toast {
  position: fixed;
  left: 50%;
  bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 200000;
  max-width: calc(100vw - 32px);
  padding: 10px 16px;
  border-radius: 999px;
  background: #004835;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.25);
  pointer-events: none;
}
.kg-toast-enter-active,
.kg-toast-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.kg-toast-enter-from,
.kg-toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}
@media (prefers-reduced-motion: reduce) {
  .kg-bar i,
  .kg-skel-row i {
    transition: none;
    animation: none;
  }
}
@media (max-width: 380px) {
  .kg-ic {
    width: 30px;
    height: 30px;
  }
  .kg-acts {
    gap: 3px;
  }
}
</style>
