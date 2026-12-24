<template>
  <div class="pg">
    <!-- ===== SIDEBAR (desktop only) ===== -->
    <div class="pg-body">
      <!-- ===== TOOLBAR ===== -->
      <div class="toolbar">
        <div class="toolbar-row">
          <div class="search-wrap">
            <svg
              class="search-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="15"
              height="15"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              class="search-input"
              v-model="searchQuery"
              placeholder="Cari nomor atau nama paket..."
            />
          </div>
          <div class="filter-wrap">
            <svg
              class="filter-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="14"
              height="14"
            >
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            <select class="filter-select" v-model="filterStatus">
              <option value="semua">Semua</option>
              <option value="lunas">Lunas</option>
              <option value="pending">Pending</option>
              <option value="gagal">Gagal</option>
            </select>
          </div>
        </div>
        <p class="toolbar-count" v-if="filteredInvoices.length > 0">
          Menampilkan <strong>{{ filteredInvoices.length }}</strong> invoice
        </p>
      </div>

      <!-- ===== RINGKASAN ===== -->
      <div v-if="invoices.length" class="summary-strip">
        <div v-for="(st, i) in summaryStats" :key="i" class="summary-item">
          <span class="summary-num">{{ st.value }}</span>
          <span class="summary-label">{{ st.label }}</span>
        </div>
      </div>

      <!-- ===== EMPTY STATE ===== -->
      <div v-if="filteredInvoices.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0d9488"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
            width="34"
            height="34"
          >
            <path
              d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
            />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        </div>
        <p class="empty-title">
          {{
            invoices.length ? "Invoice tidak ditemukan" : "Belum ada invoice"
          }}
        </p>
        <p class="empty-sub">
          {{
            invoices.length
              ? "Coba ubah kata kunci atau filter status."
              : "Riwayat pembayaran Anda akan muncul di sini."
          }}
        </p>
      </div>

      <!-- ===== DAFTAR INVOICE ===== -->
      <div v-else class="invoice-list">
        <article
          v-for="inv in filteredInvoices"
          :key="inv.id"
          class="invoice-card"
          @click="goToDetail(inv)"
        >
          <div class="invoice-top">
            <div class="invoice-title-wrap">
              <p class="invoice-id">{{ inv.id }}</p>
              <p class="invoice-paket-name">Paket {{ inv.paket }}</p>
            </div>
            <span class="invoice-status" :class="'status-' + inv.status">
              <span class="status-dot"></span>
              {{ statusLabel(inv.status) }}
            </span>
          </div>

          <p class="invoice-amount">Rp {{ formatRupiah(inv.amount) }}</p>

          <dl class="invoice-info">
            <div>
              <dt>Tanggal</dt>
              <dd>{{ formatTanggal(inv.tanggal) }}</dd>
            </div>
            <div>
              <dt>Metode bayar</dt>
              <dd>{{ (inv.metode || "-").toString().toUpperCase() }}</dd>
            </div>
          </dl>

          <div class="invoice-card-footer" @click.stop>
            <button
              type="button"
              class="btn-action"
              @click.stop="goToDetail(inv)"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="14"
                height="14"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Detail
            </button>
            <button
              v-if="inv.status === 'lunas'"
              type="button"
              class="btn-action"
              :disabled="downloadingId === inv.id"
              @click.stop="handleUnduh(inv)"
            >
              <svg
                v-if="downloadingId !== inv.id"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="14"
                height="14"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <svg
                v-else
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="14"
                height="14"
                class="spin"
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              {{ downloadingId === inv.id ? "Menyiapkan..." : "Unduh PDF" }}
            </button>
            <button
              v-if="inv.status === 'pending'"
              type="button"
              class="btn-action btn-action-primary"
              @click.stop="handleBayar(inv)"
            >
              Bayar sekarang
            </button>
          </div>
        </article>
      </div>
    </div>
    <!-- ===== TOAST NOTIF ===== -->
    <Transition name="toast">
      <div v-if="toastMsg" class="toast" :class="'toast-' + toastType">
        <svg
          v-if="toastType === 'success'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          width="16"
          height="16"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <svg
          v-else
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          width="16"
          height="16"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        {{ toastMsg }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
definePageMeta({
  layout: "customer",
  title: "Invoice",
  subtitle: "Kelola invoice dan riwayat transaksi",
});
import { ref, computed } from "vue";
import { useCustomerIdentity } from "~/composables/useCustomerIdentity";
import { useAccountStore } from "~/stores/useAccountStore";
import { mapOrderToCustomerInvoice } from "~/config/paket";

// ===== DRAWER =====
const drawerOpen = ref(false);

// ===== DROPDOWN =====
const dropdownOpen = ref(false);
const toggleDropdown = () => (dropdownOpen.value = !dropdownOpen.value);
const closeDropdown = () => (dropdownOpen.value = false);

const handleEditProfile = () => {
  closeDropdown();
  navigateTo("/pengaturan");
};
const handleTutorial = () => {
  closeDropdown();
  navigateTo("/tutorial");
};
const handleLogout = () => {
  closeDropdown();
  return logoutAndRedirect("/login");
};

// ===== USER DATA =====
const { user, logoutAndRedirect } = useCustomerIdentity();

function getInitials(name) {
  if (!name) return "?";
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

// ===== SEARCH & FILTER =====
const searchQuery = ref("");
const filterStatus = ref("semua");

// ===== DOWNLOAD STATE =====
const downloadingId = ref(null);

// ===== TOAST =====
const toastMsg = ref("");
const toastType = ref("success");
let toastTimer = null;
const showToast = (msg, type = "success") => {
  toastMsg.value = msg;
  toastType.value = type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMsg.value = "";
  }, 3000);
};

// ===== NAVIGASI KE HALAMAN DETAIL INVOICE =====
const goToDetail = (inv) => {
  navigateTo(`/invoice/${inv.id}`);
};

// ===== UNDUH PDF INVOICE =====
// Membuka tab baru dengan tampilan identik halaman _id_.vue, lalu auto-print
const handleUnduh = async (inv) => {
  if (downloadingId.value) return;
  downloadingId.value = inv.id;
  try {
    const html = generateInvoiceHtml(inv);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    if (win) {
      win.onload = () => {
        setTimeout(() => {
          win.print();
          URL.revokeObjectURL(url);
        }, 600);
      };
    } else {
      // Fallback jika pop-up diblokir
      const a = document.createElement("a");
      a.href = url;
      a.download = `Invoice-${inv.id}.html`;
      a.click();
      URL.revokeObjectURL(url);
    }
    showToast(`Invoice ${inv.id} siap diunduh`, "success");
  } catch {
    showToast("Gagal mengunduh invoice", "error");
  } finally {
    downloadingId.value = null;
  }
};

// ===== GENERATE HTML — identik tampilan halaman _id_.vue =====
const generateInvoiceHtml = (inv) => {
  // Resolve badge class & label (sama persis dengan _id_.vue statusBadge computed)
  const statusMap = {
    lunas: {
      label: "Lunas",
      dotColor: "#10b981",
      bg: "#d1fae5",
      color: "#065f46",
    },
    dikonfirmasi: {
      label: "Dibayar",
      dotColor: "#10b981",
      bg: "#d1fae5",
      color: "#065f46",
    },
    selesai: {
      label: "Selesai",
      dotColor: "#10b981",
      bg: "#d1fae5",
      color: "#065f46",
    },
    pending: {
      label: "Menunggu Pembayaran",
      dotColor: "#f59e0b",
      bg: "#fef9c3",
      color: "#92400e",
    },
    menunggu_konfirmasi: {
      label: "Menunggu Konfirmasi",
      dotColor: "#3b82f6",
      bg: "#dbeafe",
      color: "#1d4ed8",
    },
    gagal: {
      label: "Gagal",
      dotColor: "#dc2626",
      bg: "#fee2e2",
      color: "#dc2626",
    },
    cancel: {
      label: "Cancel",
      dotColor: "#dc2626",
      bg: "#fee2e2",
      color: "#dc2626",
    },
    dibatalkan: {
      label: "Dibatalkan",
      dotColor: "#dc2626",
      bg: "#fee2e2",
      color: "#dc2626",
    },
  };
  const s = statusMap[inv.status] ?? statusMap["pending"];

  // Format tanggal persis seperti formattedDate di _id_.vue
  let tglFormatted = inv.tanggal || "-";
  try {
    if (inv.tanggal) {
      const d = new Date(inv.tanggal);
      const date = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
      const time = `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}.${String(d.getSeconds()).padStart(2, "0")}`;
      tglFormatted = `${date}, ${time}`;
    }
  } catch {
    /* pakai nilai asli */
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const rp = (n) => {
    if (!n && n !== 0) return "0";
    return Math.abs(n)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  // Baris diskon & kode unik hanya tampil jika ada (sama logika _id_.vue v-if)
  const diskonRow = inv.diskon
    ? `<div class="receipt-row">
        <span class="row-label">Diskon${inv.promoKode ? " (" + inv.promoKode + ")" : ""}</span>
        <span class="row-val" style="color:#065f46">- Rp ${rp(inv.diskon)}</span>
      </div>`
    : "";

  const bankRow = inv.bank
    ? `<div class="receipt-row">
        <span class="row-label">Bank</span>
        <span class="row-val">${inv.bank}</span>
      </div>`
    : "";

  const namaRow = inv.nama
    ? `<div class="receipt-row">
        <span class="row-label">Nama</span>
        <span class="row-val">${inv.nama}</span>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Invoice ${inv.id}</title>
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Nunito','Segoe UI',sans-serif;background:#f1f5f9;color:#0f172a;min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:32px 16px 48px}
    .co-phone{width:100%;max-width:460px}
    /* Header hijau — identik .trx-header */
    .trx-header{display:flex;align-items:center;justify-content:space-between;padding:20px 20px 100px;background:#0f766e;border-radius:16px 16px 0 0}
    .trx-header-title{font-size:17px;font-weight:800;color:#fff;letter-spacing:0.2px}
    .print-badge{font-size:11px;font-weight:700;color:rgba(255,255,255,0.75);background:rgba(255,255,255,0.18);padding:4px 10px;border-radius:20px}
    /* Body overlap */
    .trx-body{padding:0 16px 32px;margin-top:-60px}
    /* Receipt card — identik .receipt-card */
    .receipt-card{background:#fff;border-radius:16px;box-shadow:0 4px 24px rgba(15,23,42,0.08);padding:24px 20px 20px}
    /* Brand */
    .receipt-brand{display:flex;justify-content:center;margin-bottom:16px}
    .receipt-brand{align-items:center;gap:8px}
    .brand-logo{height:30px;width:auto}
    .brand-name{font-size:20px;font-weight:900;letter-spacing:-0.4px;color:#1a2e45}
    .brand-name span{color:#0d9488}
    .brand-Play{color:#0f172a}
    .brand-moment{color:#0f172a}
    /* Meta */
    .receipt-meta{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
    .meta-date{font-size:11px;color:#9ca3af;font-weight:600}
    .meta-kode{font-size:12px;font-weight:900;color:#0f172a;font-family:monospace;letter-spacing:2px}
    .receipt-line{height:1px;background:#edf2f7;margin-bottom:14px}
    /* Status badge */
    .status-wrap{display:flex;justify-content:center;margin-bottom:10px}
    .status-badge{display:inline-flex;align-items:center;gap:7px;padding:6px 16px;border-radius:999px;font-size:13px;font-weight:800;background:${s.bg};color:${s.color}}
    .status-dot{width:8px;height:8px;border-radius:50%;background:${s.dotColor};display:inline-block;flex-shrink:0}
    /* Total */
    .receipt-total{font-size:28px;font-weight:900;color:#0f172a;text-align:center;letter-spacing:-0.5px;margin-bottom:16px}
    /* Dashed divider */
    .receipt-dash{border-top:1px dashed #cbd5e1;margin:4px 0 16px}
    /* Rows */
    .receipt-section-title{font-size:10.5px;font-weight:800;color:#94a3b8;letter-spacing:0.8px;margin:0 0 10px}
    .receipt-rows{display:flex;flex-direction:column;gap:11px}
    .receipt-row{display:flex;justify-content:space-between;align-items:center;gap:12px}
    .row-label{font-size:13px;color:#9ca3af;font-weight:600;flex-shrink:0}
    .row-val{font-size:13px;color:#0f172a;font-weight:700;text-align:right;word-break:break-all}
    .fw{font-weight:900}
    .receipt-divider{height:1px;background:#edf2f7;margin:2px 0}
    .row-label-total{font-size:15px;font-weight:800;color:#0f172a}
    .row-val-total{font-size:18px;font-weight:900;color:#0f172a}
    /* Footer note */
    .receipt-footer-note{margin-top:20px;text-align:center;font-size:11px;color:#cbd5e1;font-weight:600;letter-spacing:0.5px}
    /* Print styles */
    @media print{
      body{background:#fff;padding:0}
      .trx-header{border-radius:0;padding-bottom:80px}
      .receipt-card{box-shadow:none}
      .print-badge{display:none}
    }
  
/* Jarak antar blok konten (dulu di .scroll-body) */

</style>
</head>
<body>
  <div class="co-phone">
    <div class="trx-header">
      <span class="trx-header-title">Transaksi</span>
      <span class="print-badge">Invoice PDF</span>
    </div>
    <div class="trx-body">
      <div class="receipt-card">
        <div class="receipt-brand">
          <img src="${origin}/Playmoment/logo-teal.png" alt="" class="brand-logo"/><span class="brand-name">Play<span>Moment</span></span>
        </div>
        <div class="receipt-meta">
          <span class="meta-date">${tglFormatted}</span>
          <span class="meta-kode">${inv.id}</span>
        </div>
        <div class="receipt-line"></div>
        <div class="status-wrap">
          <span class="status-badge">
            <span class="status-dot"></span>
            ${s.label}
          </span>
        </div>
        <div class="receipt-total">Rp ${rp(inv.amount)}</div>
        <div class="receipt-dash"></div>
        <div class="receipt-rows">
          <p class="receipt-section-title">DETAIL PESANAN</p>
          ${namaRow}
          <div class="receipt-row">
            <span class="row-label">Email</span>
            <span class="row-val">${inv.email || inv.deskripsi || "-"}</span>
          </div>
          <div class="receipt-row">
            <span class="row-label">Paket</span>
            <span class="row-val fw">${inv.paket}</span>
          </div>
          <div class="receipt-row">
            <span class="row-label">Metode Bayar</span>
            <span class="row-val">${(inv.metode || "").toUpperCase()}</span>
          </div>
          ${bankRow}

          <div class="receipt-divider"></div>
          <p class="receipt-section-title">RINCIAN HARGA</p>

          <div class="receipt-row">
            <span class="row-label">Harga Paket</span>
            <span class="row-val">Rp ${rp(inv.harga ?? inv.amount)}</span>
          </div>
          ${diskonRow}
          ${inv.kodeUnik ? `<div class="receipt-row"><span class="row-label">Kode Unik</span><span class="row-val" style="color: #0f766e">- ${inv.kodeUnik}</span></div>` : ""}

          <div class="receipt-divider"></div>

          <div class="receipt-row" style="padding-top:4px">
            <span class="row-label-total">Total Bayar</span>
            <span class="row-val-total">Rp ${rp(inv.amount)}</span>
          </div>
        </div>
        <div class="receipt-footer-note">PlayMoment · ${inv.id}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
};

const handleBayar = (inv) => navigateTo(`/invoice/${inv.id}`);

// ===== FORMAT TANGGAL =====
const formatTanggal = (v) => {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// ===== FORMAT RUPIAH =====
const formatRupiah = (num) => {
  if (!num) return "0";
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

// ===== STATUS LABEL =====
const statusLabel = (s) => {
  if (s === "lunas") return "Lunas";
  if (s === "pending") return "Menunggu Pembayaran";
  if (s === "gagal") return "Gagal";
  return s;
};

// ===== DATA INVOICE =====
const accountStore = useAccountStore();
const invoices = computed(() => {
  const customer = accountStore.getCustomerByEmail(user.value?.email);
  const ref = customer ?? { email: user.value?.email };
  return accountStore
    .customerOrders(ref)
    .map((o) => ({
      // field dari mapOrderToCustomerInvoice (id, status, amount, tanggal, paket, metode, deskripsi)
      ...mapOrderToCustomerInvoice(o),
      // field tambahan untuk PDF — identik dengan order computed di _id_.vue
      email: o?.email || "",
      nama: o?.nama || "",
      bank: o?.bank || "",
      harga: o?.harga ?? 0,
      diskon: o?.diskon ?? 0,
      promoKode: o?.promoKode || "",
      kodeUnik: o?.kodeUnik ?? 0,
    }))
    .sort((a, b) => (b.tanggal || "").localeCompare(a.tanggal || ""));
});

// ===== RINGKASAN =====
const summaryStats = computed(() => [
  { label: "Total invoice", value: invoices.value.length },
  {
    label: "Lunas",
    value: invoices.value.filter((i) => i.status === "lunas").length,
  },
  {
    label: "Menunggu bayar",
    value: invoices.value.filter((i) => i.status === "pending").length,
  },
  {
    label: "Total dibayar",
    value:
      "Rp " +
      formatRupiah(
        invoices.value
          .filter((i) => i.status === "lunas")
          .reduce((a, b) => a + (b.amount || 0), 0),
      ),
  },
]);

// ===== FILTERED =====
const filteredInvoices = computed(() => {
  return invoices.value.filter((inv) => {
    const matchSearch =
      inv.id.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      inv.paket.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      inv.deskripsi.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchStatus =
      filterStatus.value === "semua" || inv.status === filterStatus.value;
    return matchSearch && matchStatus;
  });
});
</script>

<style scoped>
/* ===========================
   TOOLBAR
=========================== */
.toolbar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}
.toolbar-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.search-wrap {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 12px;
  color: var(--pm-muted);
  pointer-events: none;
}
.search-input {
  width: 100%;
  padding: 10px 14px 10px 36px;
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: 10px;
  font-size: 13.5px;
  color: var(--pm-ink);
  font-family: inherit;
  outline: none;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.search-input:focus {
  border-color: var(--pm-primary);
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
}
.search-input::placeholder {
  color: #94a3b8;
}
.filter-wrap {
  position: relative;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.filter-icon {
  position: absolute;
  left: 11px;
  color: var(--pm-muted);
  pointer-events: none;
}
.filter-select {
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: 10px;
  padding: 10px 12px 10px 32px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--pm-ink-soft);
  outline: none;
  font-family: inherit;
  cursor: pointer;
}
.filter-select:focus {
  border-color: var(--pm-primary);
}
.toolbar-count {
  margin: 0;
  font-size: 12.5px;
  color: var(--pm-muted);
}
.toolbar-count strong {
  color: var(--pm-ink);
}

/* ===========================
   RINGKASAN
=========================== */
.summary-strip {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}
.summary-item {
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: var(--pm-radius);
  box-shadow: var(--pm-shadow);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.summary-num {
  font-size: 20px;
  font-weight: 900;
  color: var(--pm-ink);
  line-height: 1.2;
  overflow-wrap: anywhere;
}
.summary-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--pm-muted);
}

/* ===========================
   EMPTY STATE
=========================== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56px 24px;
  gap: 8px;
  background: var(--pm-surface);
  border: 1px dashed #cbd5e1;
  border-radius: var(--pm-radius);
}
.empty-icon {
  width: 68px;
  height: 68px;
  border-radius: 18px;
  background: var(--pm-primary-soft);
  display: grid;
  place-items: center;
  margin-bottom: 4px;
}
.empty-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: var(--pm-ink);
}
.empty-sub {
  margin: 0;
  font-size: 13.5px;
  color: var(--pm-muted);
  text-align: center;
}

/* ===========================
   DAFTAR INVOICE
=========================== */
.invoice-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.invoice-card {
  background: var(--pm-surface);
  border: 1px solid var(--pm-line);
  border-radius: var(--pm-radius);
  box-shadow: var(--pm-shadow);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  cursor: pointer;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.invoice-card:hover {
  border-color: #cbd5e1;
  box-shadow:
    0 2px 4px rgba(15, 23, 42, 0.05),
    0 8px 24px rgba(15, 23, 42, 0.07);
}
.invoice-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.invoice-title-wrap {
  min-width: 0;
}
.invoice-id {
  margin: 0;
  font-size: 13px;
  font-weight: 800;
  color: var(--pm-ink);
  font-family: ui-monospace, "SFMono-Regular", Menlo, monospace;
  letter-spacing: 0.3px;
  overflow-wrap: anywhere;
}
.invoice-paket-name {
  margin: 3px 0 0;
  font-size: 13px;
  color: var(--pm-muted);
}
.invoice-amount {
  margin: 0;
  font-size: 24px;
  font-weight: 900;
  color: var(--pm-ink);
  letter-spacing: -0.3px;
}

.invoice-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
}
.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.status-lunas {
  background: #dcfce7;
  color: #166534;
}
.status-pending {
  background: #fef3c7;
  color: #92400e;
}
.status-gagal {
  background: #fee2e2;
  color: #991b1b;
}

.invoice-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: 0;
  background: var(--pm-bg);
  border: 1px solid var(--pm-line-soft);
  border-radius: 10px;
}
.invoice-info > div {
  padding: 10px 12px;
  min-width: 0;
}
.invoice-info > div + div {
  border-left: 1px solid var(--pm-line);
}
.invoice-info dt {
  margin: 0 0 2px;
  font-size: 11px;
  font-weight: 600;
  color: var(--pm-muted);
}
.invoice-info dd {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--pm-ink);
  overflow-wrap: anywhere;
}

.invoice-card-footer {
  display: flex;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--pm-line-soft);
}
.btn-action {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 10px;
  border-radius: 9px;
  border: 1px solid var(--pm-line);
  background: var(--pm-surface);
  color: var(--pm-ink-soft);
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}
.btn-action:hover:not(:disabled) {
  background: var(--pm-bg);
  color: var(--pm-ink);
}
.btn-action:disabled {
  opacity: 0.6;
  cursor: wait;
}
.btn-action-primary {
  background: var(--pm-primary);
  border-color: var(--pm-primary);
  color: #fff;
}
.btn-action-primary:hover:not(:disabled) {
  background: var(--pm-primary-dark);
  color: #fff;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.spin {
  animation: spin 0.9s linear infinite;
}

/* ===========================
   TOAST
=========================== */
.toast {
  position: fixed;
  bottom: 88px;
  left: 50%;
  transform: translateX(-50%);
  background: #fff;
  color: var(--pm-ink);
  border: 1px solid var(--pm-line);
  padding: 11px 20px;
  border-radius: 40px;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 999;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
  white-space: nowrap;
}
.toast-success {
  background: #065f46;
}
.toast-error {
  background: #991b1b;
}
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s,
    transform 0.25s;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(10px);
}

/* ===========================
   RESPONSIVE
=========================== */
@media (min-width: 640px) {
  .summary-strip {
    grid-template-columns: repeat(4, 1fr);
  }
  .invoice-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .toast {
    bottom: 30px;
  }
}
@media (min-width: 1024px) {
  .toolbar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
  .toolbar-row {
    flex: 1;
    max-width: 560px;
  }
}
@media (min-width: 1280px) {
  .invoice-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
