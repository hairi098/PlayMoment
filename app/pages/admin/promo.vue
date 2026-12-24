<template>
  <div class="promo-wrap">
    <p class="adm-page-desc">
      Kode promo otomatis bisa dipakai di halaman checkout customer.
    </p>

    <!-- Ringkasan -->
    <div class="pr-stats">
      <div class="pr-stat">
        <span class="pr-stat-ico pr-ico-all"
          ><UIcon name="i-lucide-ticket-percent"
        /></span>
        <div>
          <p class="pr-stat-val">{{ promos.length }}</p>
          <p class="pr-stat-lbl">Total promo</p>
        </div>
      </div>
      <div class="pr-stat">
        <span class="pr-stat-ico pr-ico-on"
          ><UIcon name="i-lucide-circle-check"
        /></span>
        <div>
          <p class="pr-stat-val">{{ aktifCount }}</p>
          <p class="pr-stat-lbl">Aktif</p>
        </div>
      </div>
      <div class="pr-stat">
        <span class="pr-stat-ico pr-ico-off"
          ><UIcon name="i-lucide-circle-pause"
        /></span>
        <div>
          <p class="pr-stat-val">{{ promos.length - aktifCount }}</p>
          <p class="pr-stat-lbl">Nonaktif</p>
        </div>
      </div>
    </div>

    <div class="adm-card">
      <div class="adm-card-head">
        <h2 class="adm-card-title">Daftar Promo</h2>
        <button class="adm-btn adm-btn-primary" @click="openForm('add')">
          <UIcon name="i-lucide-plus" /> Promo Baru
        </button>
      </div>

      <!-- Cari & filter -->
      <div class="pr-toolbar">
        <div class="adm-search-wrap pr-search">
          <UIcon name="i-lucide-search" class="adm-search-ico" />
          <input
            v-model="q"
            class="adm-input adm-search"
            placeholder="Cari kode atau label…"
            aria-label="Cari promo"
          />
        </div>
        <div class="pr-seg" role="tablist" aria-label="Filter status">
          <button
            v-for="f in FILTERS"
            :key="f.v"
            type="button"
            role="tab"
            :aria-selected="filter === f.v"
            :class="{ on: filter === f.v }"
            @click="filter = f.v"
          >
            {{ f.l }}
          </button>
        </div>
      </div>

      <div class="pr-list" role="list">
        <div class="pr-head" aria-hidden="true">
          <span>Kode</span><span>Diskon</span><span>Min. Belanja</span
          ><span>Masa berlaku</span><span>Status</span
          ><span class="pr-h-act">Aksi</span>
        </div>

        <article
          v-for="p in filtered"
          :key="p.id"
          class="pr-row-item"
          :class="{ 'pr-off': !p.active }"
          role="listitem"
        >
          <div class="pr-c pr-c-code">
            <div class="pr-codecell">
              <code class="promo-code">{{ p.code }}</code>
              <button
                type="button"
                class="pr-copy"
                :title="copied === p.id ? 'Tersalin' : 'Salin kode'"
                :aria-label="`Salin kode ${p.code}`"
                @click="salin(p)"
              >
                <UIcon
                  :name="copied === p.id ? 'i-lucide-check' : 'i-lucide-copy'"
                />
              </button>
              <span
                v-if="p.showAd"
                class="pr-ad"
                title="Tampil sebagai iklan di website"
                ><UIcon name="i-lucide-megaphone" /> Iklan</span
              >
            </div>
            <p class="pr-label">{{ p.label || "Tanpa label" }}</p>
          </div>

          <div class="pr-c pr-c-disc" data-l="Diskon">
            <span class="pr-disc">{{
              p.type === "percent" ? `${p.value}%` : `Rp ${formatRp(p.value)}`
            }}</span>
            <span v-if="p.type === 'percent' && p.maxDiskon" class="pr-sub"
              >maks. Rp {{ formatRp(p.maxDiskon) }}</span
            >
          </div>

          <div class="pr-c pr-c-min" data-l="Min. belanja">
            <span class="pr-val">{{
              p.minBelanja ? `Rp ${formatRp(p.minBelanja)}` : "Tanpa minimum"
            }}</span>
          </div>

          <div class="pr-c pr-c-exp" data-l="Berlaku">
            <span v-if="!p.validUntil" class="pr-val">Tanpa batas</span>
            <span
              v-else
              class="pr-val"
              :class="{ 'pr-expired': isPromoExpired(p) }"
              >{{ isPromoExpired(p) ? "Kedaluwarsa · " : "s/d "
              }}{{ formatPromoDate(p.validUntil) }}</span
            >
          </div>

          <div class="pr-c pr-c-state">
            <button
              type="button"
              class="pr-switch"
              :class="{ on: p.active }"
              role="switch"
              :aria-checked="p.active"
              :aria-label="`${p.active ? 'Nonaktifkan' : 'Aktifkan'} ${p.code}`"
              @click="toggle(p)"
            >
              <span class="pr-switch-knob" />
            </button>
            <span
              class="pr-state"
              :class="p.active ? 'bs-aktif' : 'bs-nonaktif'"
              >{{ p.active ? "Aktif" : "Nonaktif" }}</span
            >
          </div>

          <div class="pr-c pr-c-act">
            <button
              class="pr-iconbtn"
              :aria-label="`Edit ${p.code}`"
              @click="openForm('edit', p)"
            >
              <UIcon name="i-lucide-pencil" /><span>Edit</span>
            </button>
            <button
              class="pr-iconbtn pr-del"
              :aria-label="`Hapus ${p.code}`"
              @click="delTarget = p"
            >
              <UIcon name="i-lucide-trash-2" /><span>Hapus</span>
            </button>
          </div>
        </article>

        <div v-if="!filtered.length" class="pr-empty">
          <span class="pr-empty-ico"
            ><UIcon name="i-lucide-ticket-percent"
          /></span>
          <p class="pr-empty-ttl">
            {{
              promos.length ? "Tidak ada promo yang cocok" : "Belum ada promo"
            }}
          </p>
          <p class="pr-sub">
            {{
              promos.length
                ? "Coba ubah kata kunci atau filter."
                : "Buat kode promo pertama untuk customer."
            }}
          </p>
          <button
            v-if="!promos.length"
            class="adm-btn adm-btn-primary adm-btn-sm"
            @click="openForm('add')"
          >
            + Promo Baru
          </button>
        </div>
      </div>
    </div>

    <!-- Form Modal -->
    <Transition name="modal">
      <div
        v-if="formOpen"
        class="adm-modal-overlay"
        @click.self="formOpen = false"
      >
        <div
          class="adm-modal pr-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="formMode === 'add' ? 'Tambah promo' : 'Edit promo'"
        >
          <div class="adm-modal-head">
            <h3 class="adm-modal-title">
              {{ formMode === "add" ? "Tambah Promo" : "Edit Promo" }}
            </h3>
            <button
              class="adm-modal-close"
              aria-label="Tutup"
              @click="formOpen = false"
            >
              <UIcon name="i-lucide-x" />
            </button>
          </div>
          <div class="adm-modal-body pr-form">
            <div class="adm-field">
              <label class="adm-label" for="pr-code"
                >Kode Promo <b class="pr-req">*</b></label
              >
              <input
                id="pr-code"
                class="adm-input pr-code-in"
                :class="{ bad: errs.code }"
                v-model="formData.code"
                placeholder="HEMAT10"
                maxlength="20"
                autocomplete="off"
                @input="
                  formData.code = formData.code.toUpperCase().replace(/\s/g, '')
                "
              />
              <p v-if="errs.code" class="pr-err">{{ errs.code }}</p>
            </div>
            <div class="adm-field">
              <label class="adm-label" for="pr-label">Label</label>
              <input
                id="pr-label"
                class="adm-input"
                v-model="formData.label"
                placeholder="Diskon pelanggan baru"
                maxlength="60"
              />
            </div>

            <div class="adm-field">
              <span class="adm-label">Tipe Diskon</span>
              <div class="pr-seg pr-seg-full">
                <button
                  type="button"
                  :class="{ on: formData.type === 'fixed' }"
                  @click="formData.type = 'fixed'"
                >
                  Nominal (Rp)
                </button>
                <button
                  type="button"
                  :class="{ on: formData.type === 'percent' }"
                  @click="formData.type = 'percent'"
                >
                  Persen (%)
                </button>
              </div>
            </div>

            <div class="pr-row">
              <div class="adm-field">
                <label class="adm-label" for="pr-val">{{
                  formData.type === "percent"
                    ? "Besar Diskon"
                    : "Nominal Diskon"
                }}</label>
                <div class="pr-affix" :class="{ bad: errs.value }">
                  <span v-if="formData.type === 'fixed'" class="pr-pre"
                    >Rp</span
                  >
                  <input
                    id="pr-val"
                    v-model.number="formData.value"
                    type="number"
                    min="1"
                    :max="formData.type === 'percent' ? 100 : undefined"
                    inputmode="numeric"
                  />
                  <span v-if="formData.type === 'percent'" class="pr-suf"
                    >%</span
                  >
                </div>
                <p v-if="errs.value" class="pr-err">{{ errs.value }}</p>
              </div>
              <div v-if="formData.type === 'percent'" class="adm-field">
                <label class="adm-label" for="pr-max">Maks. Diskon</label>
                <div class="pr-affix">
                  <span class="pr-pre">Rp</span
                  ><input
                    id="pr-max"
                    v-model.number="formData.maxDiskon"
                    type="number"
                    min="0"
                    inputmode="numeric"
                    placeholder="Tanpa batas"
                  />
                </div>
              </div>
              <div class="adm-field">
                <label class="adm-label" for="pr-min">Minimal Belanja</label>
                <div class="pr-affix">
                  <span class="pr-pre">Rp</span
                  ><input
                    id="pr-min"
                    v-model.number="formData.minBelanja"
                    type="number"
                    min="0"
                    inputmode="numeric"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            <div class="pr-activerow">
              <div>
                <p class="pr-activerow-ttl">Promo aktif</p>
                <p class="pr-hint">
                  Nonaktif = kode tidak bisa dipakai di checkout.
                </p>
              </div>
              <button
                type="button"
                class="pr-switch"
                :class="{ on: formData.active }"
                role="switch"
                :aria-checked="formData.active"
                aria-label="Status promo"
                @click="formData.active = !formData.active"
              >
                <span class="pr-switch-knob" />
              </button>
            </div>

            <div class="adm-field">
              <label class="adm-label" for="pr-until"
                >Berlaku sampai <span class="pr-opt">(opsional)</span></label
              >
              <input
                id="pr-until"
                v-model="formData.validUntil"
                type="date"
                class="adm-input"
              />
              <p class="pr-hint">
                Setelah tanggal ini kode otomatis tidak bisa dipakai di checkout
                dan iklan berhenti tampil.
              </p>
            </div>

            <div class="pr-activerow">
              <div>
                <p class="pr-activerow-ttl">Tampilkan sebagai iklan</p>
                <p class="pr-hint">
                  Muncul di bawah topbar: Beranda, Fitur, Tema, Paket, Tentang.
                </p>
              </div>
              <button
                type="button"
                class="pr-switch"
                :class="{ on: formData.showAd }"
                role="switch"
                :aria-checked="formData.showAd"
                aria-label="Tampilkan sebagai iklan"
                @click="formData.showAd = !formData.showAd"
              >
                <span class="pr-switch-knob" />
              </button>
            </div>
            <div v-if="formData.showAd" class="pr-adprev">
              <p class="pr-adprev-ttl">Pratinjau iklan</p>
              <PromoBanner :preview="adPreview" />
            </div>

            <!-- Pratinjau -->
            <div class="pr-preview">
              <UIcon name="i-lucide-ticket-percent" class="pr-prev-ico" />
              <div>
                <p class="pr-prev-code">{{ formData.code || "KODE" }}</p>
                <p class="pr-prev-txt">{{ previewText }}</p>
              </div>
            </div>
          </div>
          <div class="adm-modal-footer">
            <button class="adm-btn adm-btn-outline" @click="formOpen = false">
              Batal
            </button>
            <button class="adm-btn adm-btn-primary" @click="simpan">
              Simpan
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Konfirmasi hapus -->
    <Transition name="modal">
      <div
        v-if="delTarget"
        class="adm-modal-overlay"
        @click.self="delTarget = null"
      >
        <div class="adm-modal pr-confirm" role="alertdialog" aria-modal="true">
          <div class="adm-modal-body pr-confirm-body">
            <span class="pr-confirm-ico"
              ><UIcon name="i-lucide-trash-2"
            /></span>
            <h3 class="adm-modal-title">Hapus promo?</h3>
            <p class="pr-confirm-txt">
              Kode <code class="promo-code">{{ delTarget.code }}</code> akan
              dihapus permanen dan tidak bisa dipakai lagi.
            </p>
          </div>
          <div class="adm-modal-footer">
            <button class="adm-btn adm-btn-outline" @click="delTarget = null">
              Batal
            </button>
            <button class="adm-btn adm-btn-danger" @click="hapus">
              Ya, hapus
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import { formatRupiahNumber } from "~/config/paket";
import { isPromoExpired, formatPromoDate } from "~/utils/promo";
import PromoBanner from "~/components/layout/PromoBanner.vue";

definePageMeta({
  layout: "admin",
  title: "Kelola Promo",
  subtitle: "Kode promo untuk checkout",
});

const accountStore = useAccountStore();
const promos = computed(() => accountStore.promos);
const formatRp = (n) => formatRupiahNumber(Number(n) || 0);
const aktifCount = computed(() => promos.value.filter((p) => p.active).length);

// ── Cari & filter ──
const FILTERS = [
  { v: "all", l: "Semua" },
  { v: "on", l: "Aktif" },
  { v: "off", l: "Nonaktif" },
];
const q = ref("");
const filter = ref("all");
const filtered = computed(() => {
  const k = q.value.trim().toLowerCase();
  return promos.value.filter((p) => {
    if (filter.value === "on" && !p.active) return false;
    if (filter.value === "off" && p.active) return false;
    return (
      !k ||
      String(p.code).toLowerCase().includes(k) ||
      String(p.label || "")
        .toLowerCase()
        .includes(k)
    );
  });
});

// ── Form ──
const formOpen = ref(false);
const formMode = ref("add");
const editTarget = ref(null);
const errs = ref({});
const blank = () => ({
  code: "",
  label: "",
  type: "fixed",
  value: 10000,
  minBelanja: 0,
  maxDiskon: null,
  active: true,
  validUntil: "",
  showAd: false,
});
const formData = ref(blank());

const openForm = (mode, p = null) => {
  formMode.value = mode;
  editTarget.value = p;
  errs.value = {};
  formData.value = p
    ? {
        code: p.code,
        label: p.label,
        type: p.type,
        value: p.value,
        minBelanja: p.minBelanja ?? 0,
        maxDiskon: p.maxDiskon ?? null,
        active: p.active,
        validUntil: p.validUntil || "",
        showAd: !!p.showAd,
      }
    : blank();
  formOpen.value = true;
};

const adPreview = computed(() => ({
  ...formData.value,
  code: formData.value.code || "KODE",
  validUntil: formData.value.validUntil || null,
}));
const previewText = computed(() => {
  const f = formData.value;
  const v = Number(f.value) || 0;
  const disc =
    f.type === "percent"
      ? `Diskon ${v}%${f.maxDiskon ? ` (maks. Rp ${formatRp(f.maxDiskon)})` : ""}`
      : `Potongan Rp ${formatRp(v)}`;
  const min = Number(f.minBelanja)
    ? ` · min. belanja Rp ${formatRp(f.minBelanja)}`
    : "";
  return disc + min;
});

function validate() {
  const e = {};
  const code = formData.value.code.trim().toUpperCase();
  if (!code) e.code = "Kode promo wajib diisi.";
  else if (
    promos.value.some((p) => p.code === code && p.id !== editTarget.value?.id)
  )
    e.code = "Kode ini sudah dipakai promo lain.";
  const v = Number(formData.value.value);
  if (!v || v < 1) e.value = "Besar diskon minimal 1.";
  else if (formData.value.type === "percent" && v > 100)
    e.value = "Persen maksimal 100.";
  errs.value = e;
  return !Object.keys(e).length;
}

const simpan = () => {
  if (!validate()) return;
  const payload = {
    ...formData.value,
    code: formData.value.code.trim().toUpperCase(),
    maxDiskon: formData.value.maxDiskon || null,
    validUntil: formData.value.validUntil || null,
  };
  if (formMode.value === "add") accountStore.addPromo(payload);
  else if (editTarget.value)
    accountStore.updatePromo(editTarget.value.id, payload);
  formOpen.value = false;
};

const toggle = (p) =>
  accountStore.updatePromo(p.id, { ...p, active: !p.active });

// ── Hapus (dialog sendiri, bukan confirm() bawaan browser) ──
const delTarget = ref(null);
const hapus = () => {
  if (delTarget.value) accountStore.deletePromo(delTarget.value.id);
  delTarget.value = null;
};

// ── Salin kode ──
const copied = ref(null);
let copyT = null;
async function salin(p) {
  try {
    await navigator.clipboard.writeText(p.code);
  } catch {
    return;
  }
  copied.value = p.id;
  clearTimeout(copyT);
  copyT = setTimeout(() => {
    copied.value = null;
  }, 1500);
}
</script>

<style scoped>
.promo-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.promo-wrap .adm-page-desc {
  margin: 0;
}

/* Ringkasan */
.pr-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.pr-stat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border: 1.5px solid #e8edf3;
  border-radius: 16px;
  min-width: 0;
}
.pr-stat-ico {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}
.pr-ico-all {
  background: #e8f5f3;
  color: #0f766e;
}
.pr-ico-on {
  background: rgba(104, 211, 145, 0.18);
  color: #166534;
}
.pr-ico-off {
  background: rgba(156, 163, 175, 0.18);
  color: #6b7280;
}
.pr-stat-val {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  color: #1a2e45;
  line-height: 1.1;
}
.pr-stat-lbl {
  margin: 2px 0 0;
  font-size: 12px;
  color: #6b7280;
  font-weight: 600;
}

/* Toolbar */
.pr-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  border-bottom: 1px solid #e8edf3;
  background: #fcfdfe;
}
.pr-search {
  flex: 1 1 220px;
  max-width: 340px;
}
.pr-seg {
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  background: #eef2f6;
  border-radius: 10px;
}
.pr-seg button {
  min-height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  border: 0;
  background: transparent;
  font-family: inherit;
  transition:
    background 0.15s,
    color 0.15s;
}
.pr-seg button.on {
  background: #fff;
  color: #1a2e45;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}
.pr-seg-full {
  display: flex;
  width: 100%;
}
.pr-seg-full button {
  flex: 1;
  min-height: 38px;
}

/* ── Daftar promo: baris di desktop, kartu di layar sempit (container query) ── */
.pr-list {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
}
.pr-head,
.pr-row-item {
  display: grid;
  grid-template-columns:
    minmax(200px, 2.2fr) minmax(90px, 1fr) minmax(110px, 1.1fr)
    minmax(110px, 1.1fr) minmax(130px, 1.1fr) auto;
  align-items: center;
  column-gap: 16px;
  padding: 0 20px;
}
.pr-head {
  min-height: 40px;
  background: #f7fafc;
  border-bottom: 1px solid #f0f4f8;
  font-size: 11px;
  font-weight: 700;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.pr-h-act {
  text-align: right;
}
.pr-row-item {
  padding-top: 14px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f4f8;
  transition: background 0.15s;
}
.pr-row-item:last-child {
  border-bottom: 0;
}
.pr-row-item:hover {
  background: #fafcff;
}
.pr-c {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.pr-c-state {
  flex-direction: row;
  align-items: center;
  gap: 10px;
}
.pr-c-act {
  flex-direction: row;
  justify-content: flex-end;
  gap: 6px;
}
.pr-off .promo-code,
.pr-off .pr-disc {
  opacity: 0.5;
}
.pr-codecell {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.promo-code {
  display: inline-block;
  background: #f0f7f6;
  border: 1px dashed #9fd5ce;
  padding: 4px 10px;
  border-radius: 8px;
  font-weight: 800;
  letter-spacing: 0.6px;
  color: #1a2e45;
  font-size: 12.5px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.pr-label {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 1.4;
  color: #6b7280;
  overflow-wrap: anywhere;
}
.pr-sub {
  font-size: 11.5px;
  color: #9ca3af;
  margin: 0;
}
.pr-val {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}
.pr-expired {
  color: #b91c1c;
}
.pr-disc {
  font-weight: 800;
  color: #0f766e;
  font-size: 14px;
}
.pr-ad {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 20px;
  background: #fff7e0;
  color: #a16207;
  font-size: 11px;
  font-weight: 700;
}
.pr-copy {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: #94a3b8;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
}
.pr-copy:hover {
  background: #eef2f6;
  color: #1a2e45;
}
.pr-state {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}
.pr-iconbtn {
  min-width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 9px;
  border: 1.5px solid #e8edf3;
  background: #fff;
  color: #475569;
  border-radius: 10px;
  cursor: pointer;
  font-size: 16px;
  font-family: inherit;
  transition:
    border-color 0.15s,
    color 0.15s,
    background 0.15s;
}
.pr-iconbtn span {
  display: none;
  font-size: 13px;
  font-weight: 700;
}
.pr-iconbtn:hover {
  border-color: #7ecec4;
  color: #1a2e45;
  background: #f0faf9;
}
.pr-del:hover {
  border-color: #fca5a5;
  color: #b91c1c;
  background: #fff5f5;
}

/* Kartu (lebar daftar ≤ 760px, termasuk HP) */
@container (max-width: 760px) {
  .pr-head {
    display: none;
  }
  .pr-row-item {
    grid-template-columns: 1fr 1fr;
    grid-template-areas: "code code" "disc min" "exp state" "act act";
    gap: 12px 16px;
    padding: 16px;
  }
  .pr-c-code {
    grid-area: code;
  }
  .pr-c-disc {
    grid-area: disc;
  }
  .pr-c-min {
    grid-area: min;
  }
  .pr-c-exp {
    grid-area: exp;
  }
  .pr-c-state {
    grid-area: state;
    justify-content: flex-start;
  }
  .pr-c-act {
    grid-area: act;
    justify-content: stretch;
    padding-top: 12px;
    border-top: 1px solid #eef2f6;
  }
  .pr-c-act .pr-iconbtn {
    flex: 1;
    height: 40px;
  }
  .pr-iconbtn span {
    display: inline;
  }
  .pr-c[data-l]::before {
    content: attr(data-l);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    color: #9ca3af;
  }
}

/* Switch */
.pr-switch {
  position: relative;
  width: 40px;
  height: 22px;
  border-radius: 999px;
  border: 0;
  background: #cbd5e1;
  cursor: pointer;
  vertical-align: middle;
  transition: background 0.18s;
  flex-shrink: 0;
  padding: 0;
}
.pr-switch.on {
  background: #0f9d8a;
}
.pr-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.18s;
}
.pr-switch.on .pr-switch-knob {
  transform: translateX(18px);
}
.pr-switch:focus-visible,
.pr-iconbtn:focus-visible,
.pr-copy:focus-visible,
.pr-seg button:focus-visible {
  outline: 2px solid #1a2e45;
  outline-offset: 2px;
}

/* Kosong */
.pr-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 36px 12px;
  text-align: center;
}
.pr-empty-ico {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: #eef7f6;
  color: #0f766e;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
}
.pr-empty-ttl {
  margin: 6px 0 0;
  font-size: 14px;
  font-weight: 800;
  color: #1a2e45;
}
.pr-empty .adm-btn {
  margin-top: 8px;
}

/* Modal form */
.pr-modal {
  max-width: 480px;
}
.pr-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.pr-req {
  color: #ef4444;
}
.pr-opt {
  font-weight: 500;
  color: #9ca3af;
}
.pr-hint {
  margin: 2px 0 0;
  font-size: 12px;
  line-height: 1.45;
  color: #6b7280;
}
.pr-code-in {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: 0.8px;
  font-weight: 800;
}
.pr-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}
@media (min-width: 640px) {
  .pr-row {
    grid-template-columns: repeat(2, 1fr);
  }
}
.adm-input.bad,
.pr-affix.bad {
  border-color: #f87171;
  background: #fff8f8;
}
.pr-err {
  margin: 2px 0 0;
  font-size: 12px;
  font-weight: 600;
  color: #b91c1c;
}
.pr-affix {
  display: flex;
  align-items: center;
  border: 1.5px solid #e2e8f0;
  background: #f9fafb;
  border-radius: 10px;
  overflow: hidden;
  transition:
    border-color 0.18s,
    background 0.18s,
    box-shadow 0.18s;
}
.pr-affix:focus-within {
  border-color: #7ecec4;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(126, 206, 196, 0.12);
}
.pr-affix input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  outline: none;
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 600;
  color: #1a2e45;
  font-family: inherit;
}
.pr-pre,
.pr-suf {
  padding: 0 12px;
  font-size: 12px;
  font-weight: 800;
  color: #64748b;
  background: #eef2f6;
  align-self: stretch;
  display: inline-flex;
  align-items: center;
}
.pr-activerow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1.5px solid #e8edf3;
  border-radius: 12px;
}
.pr-activerow-ttl {
  margin: 0 0 2px;
  font-size: 13px;
  font-weight: 700;
  color: #1a2e45;
}
.pr-adprev {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.pr-adprev-ttl {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  color: #374151;
}
.pr-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: linear-gradient(135deg, #e8f5f3, #f3faf9);
  border: 1px dashed #9fd5ce;
}
.pr-prev-ico {
  font-size: 26px;
  color: #0f766e;
  flex-shrink: 0;
}
.pr-prev-code {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.8px;
  color: #1a2e45;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.pr-prev-txt {
  margin: 2px 0 0;
  font-size: 12px;
  color: #475569;
  font-weight: 600;
}

/* Konfirmasi hapus */
.pr-confirm {
  max-width: 400px;
}
.pr-confirm-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}
.pr-confirm-ico {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #fee2e2;
  color: #b91c1c;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}
.pr-confirm-txt {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #475569;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .pr-stats {
    gap: 8px;
  }
  .pr-stat {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 12px;
  }
  .pr-toolbar {
    padding: 12px 14px;
  }
  .pr-search {
    max-width: none;
    flex-basis: 100%;
  }
  .pr-seg {
    width: 100%;
  }
  .pr-seg button {
    flex: 1;
  }
}
</style>
