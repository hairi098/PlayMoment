<template>
  <button class="as-btn" type="button" @click="show">
    Cari data <kbd>Ctrl K</kbd>
  </button>
  <Teleport to="body">
    <div
      v-if="open"
      class="as-back"
      @click.self="open = false"
      @keydown.esc="open = false"
    >
      <div class="as-box" role="dialog" aria-label="Cari data">
        <input
          ref="box"
          v-model="q"
          placeholder="Nama, email, invoice, atau judul undangan"
          @keydown.enter="hits[0] && go(hits[0])"
        />
        <button
          v-for="h in hits"
          :key="h.key"
          type="button"
          class="as-hit"
          @click="go(h)"
        >
          <b>{{ h.title }}</b
          ><span>{{ h.kind }} · {{ h.sub }}</span>
        </button>
        <p v-if="!hits.length" class="as-empty">
          {{
            q.trim().length < 2
              ? "Ketik minimal 2 huruf."
              : "Tidak ada data yang cocok."
          }}
        </p>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from "vue";
import { useAccountStore } from "~/stores/useAccountStore";

const store = useAccountStore();
const open = ref(false);
const q = ref("");
const box = ref(null);

const hits = computed(() => {
  const k = q.value.trim().toLowerCase();
  if (k.length < 2) return [];
  const find = (list, fields, map) =>
    list
      .filter((x) =>
        fields.some((f) =>
          String(x[f] || "")
            .toLowerCase()
            .includes(k),
        ),
      )
      .slice(0, 4)
      .map(map);
  return [
    ...find(store.customers, ["nama", "email", "hp"], (c) => ({
      key: "c" + c.id,
      kind: "Customer",
      title: c.nama,
      sub: c.email,
      to: "/admin/customers",
      q: c.email,
    })),
    ...find(store.orders, ["nama", "email", "invoiceCode"], (o) => ({
      key: "o" + o.id,
      kind: "Pesanan",
      title: o.nama,
      sub: o.invoiceCode || o.paket,
      to: "/admin/pesanan",
      q: o.email,
    })),
    ...find(store.invitations, ["judul", "slug", "customer"], (i) => ({
      key: "i" + i.id,
      kind: "Undangan",
      title: i.judul || i.slug,
      sub: i.customer,
      to: "/admin/undangan",
      q: i.judul || i.slug,
    })),
  ];
});

const show = async () => {
  open.value = true;
  q.value = "";
  await nextTick();
  box.value?.focus();
};
const go = (h) => {
  open.value = false;
  navigateTo({ path: h.to, query: { q: h.q } });
};
const onKey = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    show();
  }
};
onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<style scoped>
.as-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border: 1px solid var(--pm-line);
  border-radius: 10px;
  background: var(--pm-bg);
  color: var(--pm-muted);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
}
.as-back {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(15, 23, 42, 0.4);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 10vh 16px;
}
.as-box {
  width: 100%;
  max-width: 520px;
  max-height: 70vh;
  overflow: auto;
  background: #fff;
  border-radius: var(--pm-radius);
  padding: 8px;
}
.as-box input {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  border: 0;
  border-bottom: 1px solid var(--pm-line);
  outline: 0;
}
.as-hit {
  display: flex;
  flex-direction: column;
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border: 0;
  background: none;
  border-radius: 8px;
  cursor: pointer;
  color: var(--pm-ink);
}
.as-hit:hover,
.as-hit:focus-visible {
  background: var(--pm-primary-soft);
}
.as-hit span,
.as-empty {
  font-size: 12px;
  color: var(--pm-muted);
}
.as-empty {
  padding: 12px;
  margin: 0;
}
@media (max-width: 640px) {
  kbd {
    display: none;
  }
}
</style>
