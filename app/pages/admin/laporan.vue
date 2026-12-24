<template>
  <div class="lap-wrap">
    <p class="adm-page-desc">
      Ringkasan pendapatan dan pesanan dari data transaksi yang tercatat.
    </p>

    <!-- ── Filter periode ── -->
    <div class="lap-bar">
      <div class="lap-seg" role="tablist" aria-label="Periode">
        <button
          v-for="r in RANGES"
          :key="r.v"
          type="button"
          role="tab"
          :aria-selected="range === r.v"
          :class="{ on: range === r.v }"
          @click="range = r.v"
        >
          {{ r.l }}
        </button>
      </div>
      <div v-if="range === 'custom'" class="lap-dates">
        <input
          v-model="dFrom"
          type="date"
          class="adm-input"
          aria-label="Dari tanggal"
        />
        <span class="lap-dash">–</span>
        <input
          v-model="dTo"
          type="date"
          class="adm-input"
          aria-label="Sampai tanggal"
        />
      </div>
      <div class="lap-bar-right">
        <select
          class="adm-select lap-sel"
          v-model="filterPaket"
          aria-label="Filter paket"
        >
          <option v-for="p in paketFilterOptions" :key="p || 'all'" :value="p">
            {{ p || "Semua Paket" }}
          </option>
        </select>
        <button
          class="adm-btn adm-btn-outline"
          :disabled="!filteredTx.length"
          @click="exportCSV"
        >
          <UIcon name="i-lucide-download" />
          <span class="lap-btn-t">Export CSV</span>
        </button>
      </div>
    </div>

    <!-- ── KPI + perbandingan periode sebelumnya ── -->
    <div class="lap-kpi">
      <div v-for="k in kpis" :key="k.label" class="lap-kpi-card">
        <div class="lap-kpi-top">
          <span
            class="lap-kpi-ico"
            :style="{ background: k.bg, color: k.color }"
            ><UIcon :name="k.icon"
          /></span>
          <span
            v-if="k.delta !== null"
            class="lap-delta"
            :class="k.delta >= 0 ? 'up' : 'down'"
          >
            <UIcon
              :name="
                k.delta >= 0 ? 'i-lucide-trending-up' : 'i-lucide-trending-down'
              "
            />{{ Math.abs(k.delta) }}%
          </span>
        </div>
        <p class="lap-kpi-val">{{ k.value }}</p>
        <p class="lap-kpi-lbl">{{ k.label }}</p>
      </div>
    </div>
    <p v-if="prevLabel" class="lap-note">
      <UIcon name="i-lucide-info" /> Persentase dibandingkan {{ prevLabel }}.
      Pendapatan dihitung dari pesanan berstatus selesai.
    </p>

    <!-- ── Grafik ── -->
    <div class="lap-charts">
      <div class="adm-card lap-c-main">
        <div class="adm-card-head">
          <h3 class="adm-card-title">
            Pendapatan {{ granularity === "day" ? "Harian" : "Bulanan" }}
          </h3>
          <span class="lap-peak" v-if="peak"
            >Tertinggi: <b>{{ peak.label }}</b> · Rp {{ rp(peak.val) }}</span
          >
        </div>
        <div class="adm-card-body">
          <div
            v-if="series.length && maxBar > 0"
            class="lap-chart"
            @mouseleave="hover = -1"
          >
            <div class="lap-tip" :class="{ off: hover < 0 }">
              <template v-if="hover >= 0"
                ><b>{{ series[hover].label }}</b
                ><span
                  >Rp {{ rp(series[hover].val) }} ·
                  {{ series[hover].n }} pesanan</span
                ></template
              >
              <template v-else
                ><span
                  >Arahkan atau ketuk batang untuk melihat detail</span
                ></template
              >
            </div>
            <div class="lap-bars" :style="{ '--n': series.length }">
              <button
                v-for="(b, i) in series"
                :key="b.key"
                type="button"
                class="lap-bar-col"
                :class="{ hot: hover === i }"
                :aria-label="`${b.label}: Rp ${rp(b.val)}`"
                @mouseenter="hover = i"
                @focus="hover = i"
                @click="hover = i"
              >
                <span class="lap-bar-wrap"
                  ><span
                    class="lap-bar-fill"
                    :class="{ peak: b === peak }"
                    :style="{
                      height:
                        Math.max((b.val / maxBar) * 100, b.val ? 3 : 0) + '%',
                    }"
                /></span>
                <span class="lap-bar-lbl" :class="{ skip: !showLabel(i) }">{{
                  b.short
                }}</span>
              </button>
            </div>
          </div>
          <div v-else class="lap-empty-s">
            Belum ada pendapatan pada periode ini.
          </div>
        </div>
      </div>

      <div class="adm-card lap-c-side">
        <div class="adm-card-head">
          <h3 class="adm-card-title">Distribusi Paket</h3>
        </div>
        <div class="adm-card-body lap-donut-body">
          <svg
            viewBox="0 0 120 120"
            class="lap-donut"
            role="img"
            aria-label="Distribusi paket"
          >
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="#f0f4f8"
              stroke-width="20"
            />
            <circle
              v-for="s in donut"
              :key="s.label"
              cx="60"
              cy="60"
              r="48"
              fill="none"
              :stroke="s.color"
              stroke-width="20"
              :stroke-dasharray="`${s.len} ${C - s.len}`"
              :stroke-dashoffset="-s.off"
              transform="rotate(-90 60 60)"
            />
            <text
              x="60"
              y="58"
              text-anchor="middle"
              font-size="16"
              font-weight="800"
              fill="#1a2e45"
            >
              {{ filteredTx.length }}
            </text>
            <text
              x="60"
              y="72"
              text-anchor="middle"
              font-size="8"
              fill="#9ca3af"
            >
              pesanan
            </text>
          </svg>
          <ul class="lap-legend">
            <li v-for="s in paketStats" :key="s.label">
              <span class="lap-dot" :style="{ background: s.color }" />
              <span class="lap-leg-n">{{ s.label }}</span>
              <span class="lap-leg-v">{{ s.count }} · {{ s.pct }}%</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="lap-charts lap-charts-eq">
      <!-- Status -->
      <div class="adm-card lap-c-half">
        <div class="adm-card-head">
          <h3 class="adm-card-title">Status Pesanan</h3>
        </div>
        <div class="adm-card-body">
          <div class="lap-stack" v-if="filteredTx.length">
            <span
              v-for="s in statusStats"
              :key="s.key"
              class="lap-stack-seg"
              :style="{ flexGrow: s.count, background: s.color }"
              :title="`${s.label}: ${s.count}`"
            />
          </div>
          <ul class="lap-legend lap-legend-pad">
            <li v-for="s in statusStats" :key="s.key">
              <span class="lap-dot" :style="{ background: s.color }" />
              <span class="lap-leg-n">{{ s.label }}</span>
              <span class="lap-leg-v">{{ s.count }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Top customer -->
      <div class="adm-card lap-c-half">
        <div class="adm-card-head">
          <h3 class="adm-card-title">Customer Teratas</h3>
          <span class="lap-sub">berdasarkan nilai pesanan selesai</span>
        </div>
        <div class="adm-card-body">
          <ol v-if="topCustomers.length" class="lap-top">
            <li v-for="(c, i) in topCustomers" :key="c.key">
              <span class="lap-rank">{{ i + 1 }}</span>
              <span class="lap-top-n"
                ><b>{{ c.nama }}</b
                ><small>{{ c.n }} pesanan</small></span
              >
              <span class="lap-top-v">Rp {{ rp(c.val) }}</span>
            </li>
          </ol>
          <div v-else class="lap-empty-s">Belum ada pesanan selesai.</div>
        </div>
      </div>
    </div>

    <!-- ── Riwayat transaksi ── -->
    <div class="adm-card">
      <div class="adm-card-head">
        <h3 class="adm-card-title">Riwayat Transaksi</h3>
        <div class="lap-head-tools">
          <div class="adm-search-wrap lap-search">
            <UIcon name="i-lucide-search" class="adm-search-ico" />
            <input
              class="adm-input adm-search"
              v-model="search"
              placeholder="Cari nama, email, atau ID…"
              aria-label="Cari transaksi"
            />
          </div>
          <div class="lap-chips" role="group" aria-label="Filter status">
            <button
              v-for="s in STATUS_FILTERS"
              :key="s.v"
              type="button"
              :class="{ on: filterStatus === s.v }"
              @click="filterStatus = s.v"
            >
              {{ s.l }}
            </button>
          </div>
        </div>
      </div>

      <div class="lap-tx" role="list">
        <div class="lap-tx-head" aria-hidden="true">
          <span>ID</span><span>Customer</span><span>Paket</span>
          <button type="button" class="lap-sort" @click="toggleSort('total')">
            Total <UIcon :name="sortIcon('total')" />
          </button>
          <button type="button" class="lap-sort" @click="toggleSort('ts')">
            Tanggal <UIcon :name="sortIcon('ts')" />
          </button>
          <span>Status</span>
        </div>
        <article
          v-for="t in paginatedTx"
          :key="t.id"
          class="lap-tx-row"
          role="listitem"
        >
          <span class="lap-tx-id">#{{ t.id }}</span>
          <div class="lap-tx-cust">
            <span
              class="td-av"
              :style="{ background: t.color + '22', color: t.color }"
              >{{ (t.nama || "?")[0] }}</span
            >
            <div>
              <p class="td-nm">{{ t.nama }}</p>
              <p class="td-sub">{{ t.email }}</p>
            </div>
          </div>
          <span class="lap-tx-paket"
            ><span class="cust-paket">{{ t.paket }}</span></span
          >
          <span class="lap-tx-total">Rp {{ rp(t.amount) }}</span>
          <span class="lap-tx-date">{{ t.dateLabel }}</span>
          <span class="lap-tx-status"
            ><span class="adm-badge" :class="'bs-' + t.status">{{
              statusLabel[t.status] || t.status
            }}</span></span
          >
        </article>
        <div v-if="!paginatedTx.length" class="lap-empty">
          <span class="lap-empty-ico"><UIcon name="i-lucide-receipt" /></span>
          <p>Tidak ada transaksi pada filter ini.</p>
        </div>
      </div>

      <div class="lap-pager">
        <span class="td-sub"
          >{{ filteredTx.length }} transaksi · Rp
          {{ rp(filteredRevenue) }} selesai</span
        >
        <div class="lap-pager-r">
          <select
            v-model.number="perPage"
            class="adm-select lap-per"
            aria-label="Baris per halaman"
          >
            <option :value="10">10 / hal</option>
            <option :value="25">25 / hal</option>
            <option :value="50">50 / hal</option>
          </select>
          <button
            class="lap-pg"
            :disabled="page === 1"
            aria-label="Sebelumnya"
            @click="page--"
          >
            <UIcon name="i-lucide-chevron-left" />
          </button>
          <span class="lap-pg-i">{{ page }} / {{ totalPages }}</span>
          <button
            class="lap-pg"
            :disabled="page >= totalPages"
            aria-label="Berikutnya"
            @click="page++"
          >
            <UIcon name="i-lucide-chevron-right" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import {
  getAdminPaketFilterOptions,
  getAdminPaketNames,
  mapOrderToLaporanRow,
  formatRupiahNumber,
} from "~/config/paket";

definePageMeta({
  layout: "admin",
  title: "Laporan",
  subtitle: "Pendapatan dan pesanan",
});

const accountStore = useAccountStore();
const paketFilterOptions = getAdminPaketFilterOptions();
const rp = (n) => formatRupiahNumber(n);

const RANGES = [
  { v: "7", l: "7 Hari" },
  { v: "30", l: "30 Hari" },
  { v: "90", l: "3 Bulan" },
  { v: "365", l: "12 Bulan" },
  { v: "all", l: "Semua" },
  { v: "custom", l: "Kustom" },
];
const STATUS_FILTERS = [
  { v: "", l: "Semua" },
  { v: "selesai", l: "Selesai" },
  { v: "pending", l: "Pending" },
  { v: "batal", l: "Batal" },
];
const statusLabel = {
  pending: "Pending",
  proses: "Diproses",
  selesai: "Selesai",
  batal: "Dibatalkan",
};
const statusColor = {
  selesai: "#68d391",
  pending: "#f6ad55",
  proses: "#4299e1",
  batal: "#fc8181",
};
const palette = [
  "#7ecec4",
  "#f6ad55",
  "#b794f4",
  "#68d391",
  "#fc8181",
  "#4299e1",
];

const range = ref("30");
const dFrom = ref("");
const dTo = ref("");
const filterPaket = ref("");
const filterStatus = ref("");
const search = ref("");
const page = ref(1);
const perPage = ref(10);
const sortKey = ref("ts");
const sortDir = ref("desc");
const hover = ref(-1);

// ── Normalisasi: semua nominal & tanggal jadi angka/Date ──
const toAmount = (v) => Number(String(v ?? "0").replace(/[^\d]/g, "")) || 0;
const all = computed(() =>
  accountStore.orders.map((o, i) => {
    const row = mapOrderToLaporanRow(o, palette[i % palette.length]);
    const d = o.tanggal ? new Date(o.tanggal) : null;
    const ok = d && !isNaN(d);
    return {
      ...row,
      amount: toAmount(o.total),
      ts: ok ? d.getTime() : 0,
      dateLabel: ok
        ? d.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "-",
    };
  }),
);

// ── Periode aktif & pembanding ──
const DAY = 86400000;
const startOfDay = (t) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const win = computed(() => {
  const now = Date.now();
  if (range.value === "all") return { from: 0, to: now + DAY, prev: null };
  if (range.value === "custom") {
    const f = dFrom.value ? startOfDay(new Date(dFrom.value + "T00:00:00")) : 0;
    const t = dTo.value
      ? startOfDay(new Date(dTo.value + "T00:00:00")) + DAY
      : now + DAY;
    const span = t - f;
    return { from: f, to: t, prev: f ? { from: f - span, to: f } : null };
  }
  const n = Number(range.value);
  const to = startOfDay(now) + DAY;
  const from = to - n * DAY;
  return { from, to, prev: { from: from - n * DAY, to: from } };
});
const inWin = (t, w) => t.ts >= w.from && t.ts < w.to;
const base = computed(() =>
  all.value.filter((t) => !filterPaket.value || t.paket === filterPaket.value),
);
const periodTx = computed(() => base.value.filter((t) => inWin(t, win.value)));
const prevTx = computed(() =>
  win.value.prev ? base.value.filter((t) => inWin(t, win.value.prev)) : null,
);
const prevLabel = computed(() => {
  if (!win.value.prev) return "";
  return range.value === "custom"
    ? "periode sebelumnya dengan rentang yang sama"
    : `${RANGES.find((r) => r.v === range.value)?.l.toLowerCase()} sebelumnya`;
});

const sum = (a) =>
  a.filter((t) => t.status === "selesai").reduce((s, t) => s + t.amount, 0);
const pct = (cur, prev) =>
  prev ? Math.round(((cur - prev) / prev) * 100) : cur ? 100 : null;
const kpis = computed(() => {
  const cur = periodTx.value,
    prev = prevTx.value;
  const rev = sum(cur),
    done = cur.filter((t) => t.status === "selesai").length;
  const avg = done ? Math.round(rev / done) : 0;
  const conv = cur.length ? Math.round((done / cur.length) * 100) : 0;
  const pDone = prev ? prev.filter((t) => t.status === "selesai").length : 0;
  const pAvg = prev && pDone ? Math.round(sum(prev) / pDone) : 0;
  const pConv =
    prev && prev.length ? Math.round((pDone / prev.length) * 100) : 0;
  return [
    {
      label: "Total Pendapatan",
      value: "Rp " + rp(rev),
      icon: "i-lucide-wallet",
      color: "#0f766e",
      bg: "rgba(126,206,196,.2)",
      delta: prev ? pct(rev, sum(prev)) : null,
    },
    {
      label: "Total Pesanan",
      value: cur.length,
      icon: "i-lucide-shopping-bag",
      color: "#b45309",
      bg: "rgba(246,173,85,.18)",
      delta: prev ? pct(cur.length, prev.length) : null,
    },
    {
      label: "Rata-rata Nilai Pesanan",
      value: "Rp " + rp(avg),
      icon: "i-lucide-receipt",
      color: "#6d28d9",
      bg: "rgba(183,148,244,.2)",
      delta: prev ? pct(avg, pAvg) : null,
    },
    {
      label: "Tingkat Selesai",
      value: conv + "%",
      icon: "i-lucide-circle-check",
      color: "#166534",
      bg: "rgba(104,211,145,.2)",
      delta: prev ? conv - pConv : null,
    },
  ];
});

// ── Grafik pendapatan ──
const granularity = computed(() => {
  const w = win.value;
  const from =
    w.from ||
    Math.min(...periodTx.value.map((t) => t.ts).filter(Boolean), Date.now());
  return (Math.min(w.to, Date.now() + DAY) - from) / DAY <= 45
    ? "day"
    : "month";
});
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const series = computed(() => {
  const done = periodTx.value.filter((t) => t.status === "selesai" && t.ts);
  const w = win.value;
  const first =
    w.from || (done.length ? Math.min(...done.map((t) => t.ts)) : 0);
  if (!first) return [];
  const last = Math.min(w.to - 1, Date.now());
  const out = [];
  if (granularity.value === "day") {
    for (let t = startOfDay(first); t <= last; t += DAY) {
      const d = new Date(t);
      out.push({
        key: t,
        from: t,
        to: t + DAY,
        label: d.toLocaleDateString("id-ID", { day: "numeric", month: "long" }),
        short: String(d.getDate()),
        val: 0,
        n: 0,
      });
    }
  } else {
    const a = new Date(first);
    a.setDate(1);
    a.setHours(0, 0, 0, 0);
    for (
      let d = new Date(a);
      d.getTime() <= last;
      d.setMonth(d.getMonth() + 1)
    ) {
      const f = d.getTime(),
        e = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
      out.push({
        key: f,
        from: f,
        to: e,
        label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
        short: MONTHS[d.getMonth()],
        val: 0,
        n: 0,
      });
    }
  }
  done.forEach((t) => {
    const b = out.find((x) => t.ts >= x.from && t.ts < x.to);
    if (b) {
      b.val += t.amount;
      b.n++;
    }
  });
  return out;
});
const maxBar = computed(() => Math.max(...series.value.map((b) => b.val), 0));
const peak = computed(() =>
  maxBar.value ? series.value.find((b) => b.val === maxBar.value) : null,
);
const showLabel = (i) => {
  const n = series.value.length;
  const step = n > 24 ? 5 : n > 14 ? 2 : 1;
  return i % step === 0;
};

// ── Distribusi paket ──
const names = getAdminPaketNames();
const paketColors = [
  "#7ecec4",
  "#f6ad55",
  "#b794f4",
  "#f59e0b",
  "#4299e1",
  "#fc8181",
];
const C = 2 * Math.PI * 48;
const filteredTxBase = computed(() => periodTx.value);
const paketStats = computed(() => {
  const tot = filteredTxBase.value.length || 1;
  return names.map((n, i) => {
    const count = filteredTxBase.value.filter((t) => t.paket === n).length;
    return {
      label: n,
      color: paketColors[i % paketColors.length],
      count,
      pct: Math.round((count / tot) * 100),
    };
  });
});
const donut = computed(() => {
  const tot = filteredTxBase.value.length;
  if (!tot) return [];
  let off = 0;
  return paketStats.value
    .filter((s) => s.count)
    .map((s) => {
      const len = (s.count / tot) * C;
      const seg = { label: s.label, color: s.color, len, off };
      off += len;
      return seg;
    });
});

// ── Status & top customer ──
const statusStats = computed(() =>
  ["selesai", "pending", "proses", "batal"]
    .map((k) => ({
      key: k,
      label: statusLabel[k],
      color: statusColor[k],
      count: periodTx.value.filter((t) => t.status === k).length,
    }))
    .filter((s) => s.count || ["selesai", "pending", "batal"].includes(s.key)),
);
const topCustomers = computed(() => {
  const m = new Map();
  periodTx.value
    .filter((t) => t.status === "selesai")
    .forEach((t) => {
      const k = (t.email || t.nama || "").toLowerCase();
      const c = m.get(k) || { key: k, nama: t.nama, val: 0, n: 0 };
      c.val += t.amount;
      c.n++;
      m.set(k, c);
    });
  return [...m.values()].sort((a, b) => b.val - a.val).slice(0, 5);
});

// ── Tabel transaksi ──
const filteredTx = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = periodTx.value.filter((t) => {
    if (filterStatus.value && t.status !== filterStatus.value) return false;
    return (
      !q ||
      [t.nama, t.email, String(t.id)].some((x) =>
        String(x || "")
          .toLowerCase()
          .includes(q),
      )
    );
  });
  const dir = sortDir.value === "asc" ? 1 : -1;
  return [...list].sort((a, b) => (a[sortKey.value] - b[sortKey.value]) * dir);
});
const filteredRevenue = computed(() => sum(filteredTx.value));
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredTx.value.length / perPage.value)),
);
const paginatedTx = computed(() =>
  filteredTx.value.slice(
    (page.value - 1) * perPage.value,
    page.value * perPage.value,
  ),
);
watch([range, dFrom, dTo, filterPaket, filterStatus, search, perPage], () => {
  page.value = 1;
  hover.value = -1;
});
function toggleSort(k) {
  if (sortKey.value === k)
    sortDir.value = sortDir.value === "asc" ? "desc" : "asc";
  else {
    sortKey.value = k;
    sortDir.value = "desc";
  }
}
const sortIcon = (k) =>
  sortKey.value !== k
    ? "i-lucide-chevrons-up-down"
    : sortDir.value === "asc"
      ? "i-lucide-arrow-up"
      : "i-lucide-arrow-down";

// ── Export CSV (data sesuai filter, aman untuk Excel) ──
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
function exportCSV() {
  const rows = [
    ["ID", "Nama", "Email", "Paket", "Total (Rp)", "Tanggal", "Status"],
  ];
  filteredTx.value.forEach((t) =>
    rows.push([
      t.id,
      t.nama,
      t.email,
      t.paket,
      t.amount,
      t.dateLabel,
      statusLabel[t.status] || t.status,
    ]),
  );
  const blob = new Blob(
    ["\ufeff" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `laporan-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
</script>

<style scoped>
.lap-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.lap-wrap .adm-page-desc {
  margin: 0;
}

/* Bar filter */
.lap-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.lap-seg {
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  background: #eef2f6;
  border-radius: 10px;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
}
.lap-seg::-webkit-scrollbar {
  display: none;
}
.lap-seg button {
  min-height: 34px;
  padding: 0 14px;
  border-radius: 8px;
  border: 0;
  background: transparent;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
  transition:
    background 0.15s,
    color 0.15s;
}
.lap-seg button.on {
  background: #fff;
  color: #1a2e45;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}
.lap-dates {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.lap-dates .adm-input {
  width: 150px;
}
.lap-dash {
  color: #9ca3af;
}
.lap-bar-right {
  margin-left: auto;
  display: flex;
  gap: 8px;
}
.lap-sel {
  width: auto;
  min-width: 130px;
}

/* KPI */
.lap-kpi {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
@media (min-width: 900px) {
  .lap-kpi {
    grid-template-columns: repeat(4, 1fr);
  }
}
.lap-kpi-card {
  background: #fff;
  border: 1.5px solid #e8edf3;
  border-radius: 16px;
  padding: 14px 16px;
  min-width: 0;
}
.lap-kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.lap-kpi-ico {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
}
.lap-delta {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 800;
}
.lap-delta.up {
  background: rgba(104, 211, 145, 0.18);
  color: #166534;
}
.lap-delta.down {
  background: rgba(248, 113, 113, 0.16);
  color: #b91c1c;
}
.lap-kpi-val {
  margin: 0;
  font-size: clamp(17px, 2.2vw, 22px);
  font-weight: 800;
  color: #1a2e45;
  line-height: 1.15;
  overflow-wrap: anywhere;
}
.lap-kpi-lbl {
  margin: 3px 0 0;
  font-size: 12px;
  color: #6b7280;
  font-weight: 600;
}
.lap-note {
  margin: -4px 0 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
}

/* Grafik */
.lap-charts {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}
@media (min-width: 900px) {
  .lap-charts {
    grid-template-columns: 2fr 1fr;
  }
  .lap-charts-eq {
    grid-template-columns: 1fr 1fr;
  }
}
.lap-c-half {
  min-width: 0;
}
.lap-peak {
  font-size: 12px;
  color: #6b7280;
}
.lap-peak b {
  color: #1a2e45;
}
.lap-sub {
  font-size: 11.5px;
  color: #9ca3af;
}
.lap-tip {
  min-height: 38px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-bottom: 8px;
  padding: 6px 12px;
  border-radius: 10px;
  background: #f4f8fb;
  font-size: 12px;
  color: #475569;
}
.lap-tip b {
  color: #1a2e45;
  font-size: 13px;
}
.lap-tip.off {
  color: #9ca3af;
}
.lap-bars {
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  align-items: end;
  gap: clamp(2px, 0.6vw, 8px);
  height: 190px;
}
.lap-bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  min-width: 0;
  font-family: inherit;
}
.lap-bar-wrap {
  width: 100%;
  flex: 1;
  display: flex;
  align-items: flex-end;
}
.lap-bar-fill {
  width: 100%;
  border-radius: 5px 5px 0 0;
  background: #cfeae6;
  transition:
    height 0.35s,
    background 0.15s;
}
.lap-bar-fill.peak {
  background: #8fd6cc;
}
.lap-bar-col.hot .lap-bar-fill {
  background: #0f9d8a;
}
.lap-bar-lbl {
  font-size: 10px;
  color: #9ca3af;
  font-weight: 600;
  height: 12px;
  white-space: nowrap;
}
.lap-bar-lbl.skip {
  visibility: hidden;
}
.lap-bar-col:focus-visible {
  outline: 2px solid #1a2e45;
  outline-offset: 2px;
  border-radius: 6px;
}
.lap-empty-s {
  padding: 36px 12px;
  text-align: center;
  font-size: 13px;
  color: #9ca3af;
}

/* Donut & legenda */
.lap-donut-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}
.lap-donut {
  width: 130px;
  height: 130px;
}
.lap-legend {
  list-style: none;
  margin: 0;
  padding: 0;
  width: 100%;
}
.lap-legend li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 0;
  border-bottom: 1px solid #f3f5f8;
  font-size: 12.5px;
}
.lap-legend li:last-child {
  border-bottom: 0;
}
.lap-legend-pad {
  margin-top: 12px;
}
.lap-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}
.lap-leg-n {
  flex: 1;
  font-weight: 700;
  color: #1a2e45;
}
.lap-leg-v {
  color: #6b7280;
  font-weight: 600;
}
.lap-stack {
  display: flex;
  height: 14px;
  border-radius: 999px;
  overflow: hidden;
  gap: 2px;
  background: #f0f4f8;
}
.lap-stack-seg {
  min-width: 4px;
}

/* Top customer */
.lap-top {
  list-style: none;
  margin: 0;
  padding: 0;
}
.lap-top li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px solid #f3f5f8;
}
.lap-top li:last-child {
  border-bottom: 0;
}
.lap-rank {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: #eef7f6;
  color: #0f766e;
  font-size: 12px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.lap-top-n {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.lap-top-n b {
  font-size: 13px;
  color: #1a2e45;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lap-top-n small {
  font-size: 11px;
  color: #9ca3af;
}
.lap-top-v {
  font-size: 13px;
  font-weight: 800;
  color: #0f766e;
  white-space: nowrap;
}

/* Transaksi */
.lap-head-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.lap-search {
  width: 240px;
  max-width: 100%;
}
.lap-chips {
  display: inline-flex;
  gap: 6px;
  flex-wrap: wrap;
}
.lap-chips button {
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1.5px solid #e8edf3;
  background: #fff;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
  font-family: inherit;
}
.lap-chips button.on {
  background: #1a2e45;
  border-color: #1a2e45;
  color: #fff;
}
.lap-tx {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
}
.lap-tx-head,
.lap-tx-row {
  display: grid;
  grid-template-columns: 90px minmax(180px, 2fr) 110px 120px 120px 120px;
  align-items: center;
  column-gap: 14px;
  padding: 0 20px;
}
.lap-tx-head {
  min-height: 40px;
  background: #f7fafc;
  border-bottom: 1px solid #f0f4f8;
  font-size: 11px;
  font-weight: 700;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.lap-sort {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  background: transparent;
  padding: 0;
  font: inherit;
  color: inherit;
  text-transform: inherit;
  letter-spacing: inherit;
  cursor: pointer;
  text-align: left;
}
.lap-sort:hover {
  color: #1a2e45;
}
.lap-tx-row {
  padding-top: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f4f8;
}
.lap-tx-row:hover {
  background: #fafcff;
}
.lap-tx-row:last-child {
  border-bottom: 0;
}
.lap-tx-id {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-weight: 800;
  font-size: 12px;
  color: #0f766e;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lap-tx-cust {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.lap-tx-cust > div {
  min-width: 0;
}
.lap-tx-cust .td-nm,
.lap-tx-cust .td-sub {
  overflow: hidden;
  text-overflow: ellipsis;
}
.lap-tx-total {
  font-weight: 800;
  font-size: 13px;
  color: #1a2e45;
  white-space: nowrap;
}
.lap-tx-date {
  font-size: 12.5px;
  color: #6b7280;
}
.cust-paket {
  font-size: 11px;
  font-weight: 700;
  background: rgba(126, 206, 196, 0.18);
  color: #1a2e45;
  padding: 3px 10px;
  border-radius: 20px;
  white-space: nowrap;
}
@container (max-width: 760px) {
  .lap-tx-head {
    display: none;
  }
  .lap-tx-row {
    grid-template-columns: 1fr auto;
    grid-template-areas: "cust status" "id total" "paket date";
    gap: 8px 12px;
    padding: 14px 16px;
  }
  .lap-tx-cust {
    grid-area: cust;
  }
  .lap-tx-status {
    grid-area: status;
    justify-self: end;
  }
  .lap-tx-id {
    grid-area: id;
  }
  .lap-tx-total {
    grid-area: total;
    justify-self: end;
  }
  .lap-tx-paket {
    grid-area: paket;
  }
  .lap-tx-date {
    grid-area: date;
    justify-self: end;
  }
}
.lap-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 36px 12px;
  font-size: 13px;
  color: #9ca3af;
}
.lap-empty-ico {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: #eef7f6;
  color: #0f766e;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}
.lap-pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 20px;
  border-top: 1px solid #e8edf3;
}
.lap-pager-r {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.lap-per {
  width: auto;
  padding-right: 28px;
}
.lap-pg {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  border: 1.5px solid #e8edf3;
  background: #fff;
  color: #1a2e45;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.lap-pg:hover:not(:disabled) {
  border-color: #7ecec4;
  background: #f0faf9;
}
.lap-pg:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.lap-pg-i {
  font-size: 12.5px;
  font-weight: 700;
  color: #475569;
  min-width: 48px;
  text-align: center;
}

@media (max-width: 768px) {
  .lap-bar-right {
    margin-left: 0;
    width: 100%;
  }
  .lap-bar-right .lap-sel {
    flex: 1;
  }
  .lap-dates {
    width: 100%;
  }
  .lap-dates .adm-input {
    width: auto;
    flex: 1;
  }
  .lap-search {
    width: 100%;
  }
  .lap-head-tools {
    width: 100%;
  }
  .lap-pager {
    padding: 12px 14px;
  }
  .lap-bars {
    height: 160px;
  }
}
@media (max-width: 420px) {
  .lap-btn-t {
    display: none;
  }
}
</style>
