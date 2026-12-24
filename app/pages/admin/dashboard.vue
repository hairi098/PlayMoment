<template>
  <div class="dash">
    <header class="top">
      <div>
        <h1>{{ salam }}</h1>
        <small
          >{{ hariIni
          }}<template v-if="diperbarui"
            >, data diperbarui {{ diperbarui }}</template
          ></small
        >
      </div>
      <div class="seg">
        <button
          v-for="p in pilihan"
          :key="p.n"
          type="button"
          :class="{ on: periode === p.n }"
          @click="periode = p.n"
        >
          {{ p.label }}
        </button>
        <button type="button" :disabled="memuat" @click="segarkan">
          {{ memuat ? "Memuat…" : "Segarkan" }}
        </button>
      </div>
    </header>

    <div class="kpis">
      <NuxtLink
        v-for="k in stats"
        :key="k.label"
        :to="k.to"
        class="adm-card kpi"
      >
        <span>{{ k.label }}</span
        ><strong>{{ k.value }}</strong
        ><span>{{ k.note }}</span>
      </NuxtLink>
    </div>

    <section v-if="antrean.length" class="adm-card">
      <div class="adm-card-head">
        <h2 class="adm-card-title">Antrean konfirmasi</h2>
      </div>
      <ul class="rows">
        <li v-for="o in antrean.slice(0, 5)" :key="o.id">
          <div class="who">
            <p>{{ o.nama }}, {{ rupiah(o.total) }}</p>
            <small>{{ o.invoiceCode }}, {{ formatWaktu(o.tanggal) }}</small>
          </div>
          <NuxtLink
            class="more"
            :to="{ path: '/admin/pesanan', query: { q: o.email } }"
            >Proses</NuxtLink
          >
        </li>
      </ul>
    </section>

    <div class="cols">
      <section class="adm-card">
        <div class="adm-card-head">
          <h2 class="adm-card-title">Pendapatan 7 hari terakhir</h2>
        </div>
        <div class="chart">
          <div
            v-for="h in grafik"
            :key="h.label"
            class="bar"
            :title="rupiah(h.total)"
          >
            <div><i :style="{ height: h.tinggi + '%' }" /></div>
            <small>{{ h.label }}</small>
          </div>
        </div>
      </section>
      <section class="adm-card">
        <div class="adm-card-head">
          <h2 class="adm-card-title">Paket terlaris</h2>
        </div>
        <ul class="rows">
          <li v-for="p in paket" :key="p.nama">
            <div class="who">
              <p>
                {{ p.nama }} <small>{{ p.jml }} terjual</small>
              </p>
              <div class="meter"><i :style="{ width: p.persen + '%' }" /></div>
            </div>
          </li>
          <li v-if="!paket.length"><small>Belum ada penjualan.</small></li>
        </ul>
      </section>
    </div>

    <AdminFollowUp />

    <div class="cols">
      <section class="adm-card">
        <div class="adm-card-head">
          <h2 class="adm-card-title">Pesanan terbaru</h2>
          <NuxtLink to="/admin/pesanan" class="more">Lihat semua</NuxtLink>
        </div>
        <ul class="rows">
          <li v-for="p in recentOrders" :key="p.id">
            <span class="av">{{ (p.nama || "?")[0] }}</span>
            <div class="who">
              <p>{{ p.nama }}</p>
              <small>{{ p.paket }}, {{ formatWaktu(p.tanggal) }}</small>
            </div>
            <div class="end">
              <p>{{ rupiah(p.total) }}</p>
              <span class="tag" :class="p.status">{{
                statusLabel[p.status] || p.status
              }}</span>
            </div>
          </li>
          <li v-if="!recentOrders.length"><small>Belum ada pesanan.</small></li>
        </ul>
      </section>

      <section class="adm-card">
        <div class="adm-card-head">
          <h2 class="adm-card-title">Data customer</h2>
          <button
            type="button"
            class="more"
            :disabled="!accountStore.customers.length"
            @click="exportCustomers"
          >
            Unduh CSV
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import AdminFollowUp from "~/components/admin/AdminFollowUp.vue";
import { keTanggal, formatWaktu } from "~/utils/waktu";
import { computed, ref } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";

definePageMeta({
  layout: "admin",
  title: "Dashboard",
  subtitle: "Ringkasan bisnis dan aktivitas terbaru",
});

const accountStore = useAccountStore();

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
const periode = ref(7);
const pilihan = [
  { n: 1, label: "Hari ini" },
  { n: 7, label: "7 hari" },
  { n: 30, label: "30 hari" },
];
const awalHari = (mundur) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - mundur);
  return d;
};
const lunas = computed(() =>
  accountStore.orders.filter((o) => o.status === "dikonfirmasi"),
);
const omzet = (dari, sampai) =>
  lunas.value.reduce((t, o) => {
    const d = keTanggal(o.confirmedAt || o.tanggal);
    return d && d >= dari && d < sampai ? t + Number(o.total || 0) : t;
  }, 0);
const stats = computed(() => {
  const n = periode.value;
  const kini = omzet(awalHari(n - 1), awalHari(-1));
  const lalu = omzet(awalHari(2 * n - 1), awalHari(n - 1));
  const semua = accountStore.orders.length;
  return [
    {
      label: "Pendapatan",
      value: rupiah(kini),
      note: lalu
        ? `${kini >= lalu ? "Naik" : "Turun"} ${Math.round((Math.abs(kini - lalu) / lalu) * 100)}% dari periode lalu`
        : "Belum ada pembanding",
      to: "/admin/laporan",
    },
    {
      label: "Menunggu konfirmasi",
      value: antrean.value.length,
      note: "Perlu dicek",
      to: "/admin/pesanan",
    },
    {
      label: "Pesanan lunas",
      value: semua
        ? Math.round((lunas.value.length / semua) * 100) + "%"
        : "0%",
      note: `${lunas.value.length} dari ${semua} pesanan`,
      to: "/admin/pesanan",
    },
    {
      label: "Customer",
      value: accountStore.customers.length,
      note: `${accountStore.invitations.length} undangan dibuat`,
      to: "/admin/customers",
    },
  ];
});
const grafik = computed(() => {
  const hari = [6, 5, 4, 3, 2, 1, 0].map((i) => ({
    label: awalHari(i).toLocaleDateString("id-ID", { weekday: "short" }),
    total: omzet(awalHari(i), awalHari(i - 1)),
  }));
  const max = Math.max(1, ...hari.map((h) => h.total));
  return hari.map((h) => ({ ...h, tinggi: Math.round((h.total / max) * 100) }));
});
const paket = computed(() => {
  const n = {};
  lunas.value.forEach((o) => {
    n[o.paket] = (n[o.paket] || 0) + 1;
  });
  return Object.entries(n)
    .sort((a, b) => b[1] - a[1])
    .map(([nama, jml]) => ({
      nama,
      jml,
      persen: Math.round((jml / lunas.value.length) * 100),
    }));
});
const antrean = computed(() => accountStore.ordersAwaitingConfirmation);
const memuat = ref(false);
const diperbarui = ref("");
const segarkan = async () => {
  memuat.value = true;
  await accountStore.loadAll(true);
  memuat.value = false;
  diperbarui.value = new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
};
const jam = new Date().getHours();
const salam =
  "Selamat " +
  (jam < 11 ? "pagi" : jam < 15 ? "siang" : jam < 18 ? "sore" : "malam");
const hariIni = new Date().toLocaleDateString("id-ID", { dateStyle: "full" });

const exportCustomers = () => {
  // awalan ' mencegah isi sel dibaca sebagai rumus oleh Excel
  const cell = (v) =>
    `"${String(v ?? "")
      .replace(/^[=+\-@]/, "'$&")
      .replace(/"/g, '""')}"`;
  const rows = [
    ["Nama", "Email", "HP", "Paket", "Status", "Berakhir"],
    ...accountStore.customers.map((c) => [
      c.nama,
      c.email,
      c.hp,
      c.paket,
      c.status,
      c.expiryDate?.slice(0, 10),
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "customer.csv";
  a.click();
  URL.revokeObjectURL(url);
};

const statusLabel = {
  menunggu_konfirmasi: "Menunggu",
  pending: "Pending",
  dikonfirmasi: "Dikonfirmasi",
  batal: "Dibatalkan",
};

const recentOrders = computed(() => [...accountStore.orders].slice(0, 6));
</script>

<style scoped>
.dash {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
}
.kpis {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.kpi {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  text-decoration: none;
  color: var(--pm-ink);
}
.kpi:hover {
  border-color: var(--pm-primary);
}
.kpi span,
small {
  font-size: 12.5px;
  color: var(--pm-muted);
}
.kpi strong {
  font-size: 22px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.cols {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
.rows {
  list-style: none;
  margin: 0;
  padding: 0;
}
.rows li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-top: 1px solid var(--pm-line-soft);
}
.rows li:first-child {
  border-top: 0;
}
.rows p {
  margin: 0;
  font-size: 13.5px;
  font-weight: 700;
}
.av {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--pm-primary-soft);
  color: var(--pm-primary-dark);
  font-weight: 800;
}
.who {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.end {
  text-align: right;
}
.tag {
  font-size: 11px;
  font-weight: 700;
  color: var(--pm-muted);
}
.tag.menunggu_konfirmasi,
.tag.pending {
  color: var(--pm-warn);
}
.tag.dikonfirmasi {
  color: var(--pm-primary-dark);
}
.tag.batal {
  color: var(--pm-danger);
}
.more {
  border: 0;
  background: none;
  padding: 0;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: var(--pm-primary-dark);
  text-decoration: none;
  cursor: pointer;
}
@media (min-width: 1024px) {
  .kpis {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .cols {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  }
}
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.top h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
}
.seg {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.seg button {
  padding: 8px 12px;
  border: 1px solid var(--pm-line);
  border-radius: 10px;
  background: var(--pm-surface);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  color: var(--pm-ink-soft);
}
.seg button.on {
  background: var(--pm-primary);
  border-color: var(--pm-primary);
  color: #fff;
}
.chart {
  display: flex;
  gap: 8px;
  padding: 16px;
  height: 180px;
}
.bar {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.bar div {
  flex: 1;
  width: 100%;
  max-width: 36px;
  display: flex;
  align-items: flex-end;
  background: var(--pm-bg);
  border-radius: 6px;
  overflow: hidden;
}
.bar i {
  display: block;
  width: 100%;
  background: var(--pm-primary);
}
.meter {
  height: 6px;
  margin-top: 6px;
  background: var(--pm-line-soft);
  border-radius: 3px;
  overflow: hidden;
}
.meter i {
  display: block;
  height: 100%;
  background: var(--pm-primary);
}
</style>
