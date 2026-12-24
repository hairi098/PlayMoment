<template>
  <aside class="sidebar" aria-label="Menu utama">
    <div class="sidebar-brand">
      <img
        src="/Playmoment/logo-teal.png"
        alt="PlayMoment"
        class="brand-logo"
      />
      <span class="brand-text">Play<span>Moment</span></span>
    </div>

    <div class="sidebar-create">
      <button class="btn-buat" type="button" @click="onCreate">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          width="18"
          height="18"
          aria-hidden="true"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Buat Undangan
      </button>
    </div>

    <nav class="sidebar-nav" aria-label="Navigasi dashboard">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :class="{ 'is-active': isActive(item.to) }"
        :aria-current="isActive(item.to) ? 'page' : undefined"
        @click="$emit('navigate')"
      >
        <span class="nav-ico" v-html="item.svg"></span>
        <span class="nav-label">{{ item.label }}</span>
      </NuxtLink>
    </nav>

    <div class="sidebar-footer">
      <NuxtLink
        to="/pengaturan"
        class="sidebar-user"
        @click="$emit('navigate')"
      >
        <span class="user-avatar">{{ initials }}</span>
        <span class="user-info">
          <span class="user-name">{{ user?.name || "Pengguna" }}</span>
          <span class="user-paket">{{ paketLabel }}</span>
        </span>
      </NuxtLink>
      <button
        class="btn-logout"
        type="button"
        title="Keluar"
        aria-label="Keluar"
        @click="onLogout"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          width="18"
          height="18"
          aria-hidden="true"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed } from "vue";
import { getPaketByAdminName } from "~/config/paket";
import { useCustomerIdentity } from "~/composables/useCustomerIdentity";
import { useCreateInvitation } from "~/composables/useCreateInvitation";

const props = defineProps({ user: Object });
const emit = defineEmits(["navigate"]);

const route = useRoute();
const { logoutAndRedirect } = useCustomerIdentity();
const { goCreate } = useCreateInvitation();

const ico = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">${inner}</svg>`;

const items = [
  {
    to: "/dashboard",
    label: "Dashboard",
    svg: ico(
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    ),
  },
  {
    to: "/undangan",
    label: "Undangan Saya",
    svg: ico(
      '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    ),
  },
  {
    to: "/invoices",
    label: "Invoice",
    svg: ico(
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    ),
  },
  {
    to: "/tutorial",
    label: "Tutorial",
    svg: ico(
      '<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
    ),
  },
  {
    to: "/bantuan",
    label: "Bantuan",
    svg: ico(
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    ),
  },
  {
    to: "/pengaturan",
    label: "Pengaturan",
    svg: ico(
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    ),
  },
];

// "/undangan" tidak boleh ikut aktif saat di "/undangan-xyz"; cocokkan per segmen
const isActive = (to) => route.path === to || route.path.startsWith(`${to}/`);

const initials = computed(() => {
  const name = props.user?.name;
  if (!name) return "?";
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
});

const paketLabel = computed(() => {
  const p = getPaketByAdminName(props.user?.paket);
  return p ? p.adminName : "Belum ada paket";
});

const onCreate = () => {
  emit("navigate");
  goCreate();
};
const onLogout = async () => {
  emit("navigate");
  await logoutAndRedirect("/login");
};
</script>

<style scoped>
.sidebar {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--pm-surface);
  font-family: "Nunito", "Segoe UI", sans-serif;
}

/* Brand */
.sidebar-brand {
  height: var(--pm-topbar-h);
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.brand-logo {
  height: 30px;
  width: auto;
  display: block;
  flex-shrink: 0;
}
.brand-text {
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.3px;
  color: var(--pm-ink);
}
.brand-text span {
  color: var(--pm-primary);
}

/* Tombol utama di atas, seperti "Buat desain" di Canva */
.sidebar-create {
  padding: 4px 16px 16px;
  flex-shrink: 0;
}
.btn-buat {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(135deg, #14b8a6 0%, var(--pm-primary) 55%, #0f766e 100%);
  color: #fff;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(13, 148, 136, 0.28);
  transition:
    box-shadow 0.15s,
    filter 0.15s,
    transform 0.1s;
}
.btn-buat:hover {
  filter: brightness(1.06);
  box-shadow: 0 4px 14px rgba(13, 148, 136, 0.36);
}
.btn-buat:active {
  transform: scale(0.98);
}
.btn-buat:focus-visible,
.nav-item:focus-visible,
.sidebar-user:focus-visible,
.btn-logout:focus-visible {
  outline: 2px solid var(--pm-primary);
  outline-offset: 2px;
}

/* Menu */
.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 0 12px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--pm-ink-soft);
  text-decoration: none;
  transition:
    background 0.15s,
    color 0.15s;
}
.nav-ico {
  display: grid;
  place-items: center;
  width: 22px;
  color: var(--pm-muted);
  transition: color 0.15s;
}
.nav-item:hover {
  background: #f1f5f9;
  color: var(--pm-ink);
}
.nav-item:hover .nav-ico {
  color: var(--pm-ink-soft);
}
.nav-item.is-active {
  background: var(--pm-primary-soft);
  color: var(--pm-primary-dark);
  font-weight: 700;
}
.nav-item.is-active::before {
  content: "";
  position: absolute;
  left: -12px;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--pm-primary);
}
.nav-item.is-active .nav-ico {
  color: var(--pm-primary);
}

/* Profil + keluar di bawah */
.sidebar-footer {
  padding: 12px 12px calc(12px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--pm-line);
  display: flex;
  align-items: center;
  gap: 4px;
}
.sidebar-user {
  flex: 1;
  min-width: 0;
  padding: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 10px;
  text-decoration: none;
  transition: background 0.15s;
}
.sidebar-user:hover {
  background: #f1f5f9;
}
.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #5eead4, var(--pm-primary));
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 800;
  flex-shrink: 0;
}
.user-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.user-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--pm-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.user-paket {
  font-size: 11.5px;
  color: var(--pm-muted);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.btn-logout {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--pm-muted);
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}
.btn-logout:hover {
  background: #fef2f2;
  color: var(--pm-danger);
}
</style>
