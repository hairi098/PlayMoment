<template>
  <section class="adm-card">
    <div class="adm-card-head">
      <h2 class="adm-card-title">Follow-up masa aktif ({{ list.length }})</h2>
      <select
        v-model.number="rentang"
        class="adm-select fu-sel"
        aria-label="Rentang waktu"
      >
        <option :value="7">Berakhir dalam 7 hari</option>
        <option :value="14">Berakhir dalam 14 hari</option>
        <option :value="30">Berakhir dalam 30 hari</option>
        <option :value="0">Sudah berakhir (30 hari terakhir)</option>
      </select>
    </div>
    <ul class="fu">
      <li v-for="c in list" :key="c.id">
        <div class="fu-who">
          <p>{{ c.nama }}</p>
          <small
            >{{ c.paket }}, {{ c.tgl }} ({{ c.ket }})<template
              v-if="riwayat[c.kunci]"
              >. Sudah dihubungi {{ riwayat[c.kunci] }}</template
            ></small
          >
        </div>
        <a
          v-if="c.wa"
          class="adm-btn adm-btn-outline adm-btn-sm"
          :href="c.wa"
          target="_blank"
          rel="noopener"
          @click="tandai(c)"
          >WhatsApp</a
        >
        <a
          v-if="c.mail"
          class="adm-btn adm-btn-outline adm-btn-sm"
          :href="c.mail"
          @click="tandai(c)"
          >Email</a
        >
      </li>
      <li v-if="!list.length">
        <small>Tidak ada customer pada rentang ini.</small>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";
import { keTanggal } from "~/utils/waktu";

const store = useAccountStore();
const rentang = ref(7);
const riwayat = ref({});
const KEY = "admin-followup";
onMounted(() => {
  try {
    riwayat.value = JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {}
});

const list = computed(() => {
  const now = Date.now();
  const lewat = rentang.value === 0;
  return store.customers
    .map((c) => ({ c, d: keTanggal(c.expiryDate) }))
    .filter(({ c, d }) => {
      if (!d) return false;
      const hari = (d - now) / 864e5;
      return lewat
        ? hari <= 0 && hari >= -30
        : c.status === "aktif" && hari > 0 && hari <= rentang.value;
    })
    .sort((a, b) => (lewat ? b.d - a.d : a.d - b.d))
    .map(({ c, d }) => {
      const tgl = d.toLocaleDateString("id-ID", { dateStyle: "long" });
      const sisa = Math.floor((d - now) / 864e5);
      const pesan = `Halo ${c.nama}, masa aktif paket ${c.paket} Anda ${lewat ? "sudah berakhir" : "akan berakhir"} pada ${tgl}. Apakah ingin diperpanjang? Balas pesan ini, kami bantu prosesnya. Terima kasih.`;
      let hp = String(c.hp || "").replace(/\D/g, "");
      if (hp.startsWith("0")) hp = "62" + hp.slice(1);
      return {
        ...c,
        tgl,
        kunci: `${c.id}:${c.expiryDate}`,
        ket: lewat ? "sudah berakhir" : sisa ? `${sisa} hari lagi` : "hari ini",
        wa:
          hp.length >= 9
            ? `https://wa.me/${hp}?text=${encodeURIComponent(pesan)}`
            : "",
        mail: c.email
          ? `mailto:${encodeURIComponent(c.email).replace("%40", "@")}?subject=${encodeURIComponent("Masa aktif paket " + c.paket)}&body=${encodeURIComponent(pesan)}`
          : "",
      };
    });
});

// Dicatat di perangkat ini saat tombol diklik
const tandai = (c) => {
  riwayat.value = {
    ...riwayat.value,
    [c.kunci]: new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    }),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(riwayat.value));
  } catch {}
};
</script>

<style scoped>
.fu-sel {
  width: auto;
  max-width: 100%;
}
.fu {
  list-style: none;
  margin: 0;
  padding: 0;
}
.fu li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--pm-line-soft);
}
.fu-who {
  flex: 1 1 200px;
  min-width: 0;
}
.fu p {
  margin: 0;
  font-size: 13.5px;
  font-weight: 700;
}
.fu small {
  font-size: 12.5px;
  color: var(--pm-muted);
}
</style>
