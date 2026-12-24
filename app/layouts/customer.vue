<template>
  <div class="pm-app">
    <!-- Sidebar desktop -->
    <div class="pm-sidebar-slot">
      <DashboardSidebar :user="user" />
    </div>

    <div class="pm-main">
      <header class="pm-topbar pm-topbar-shared">
        <button
          type="button"
          class="pm-menu-btn"
          aria-label="Buka menu"
          :aria-expanded="drawerOpen"
          @click.stop="drawerOpen = true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            width="22"
            height="22"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="14" y2="17" />
          </svg>
        </button>

        <div class="pm-heading">
          <h1 class="pm-title">{{ title }}</h1>
          <p v-if="subtitle" class="pm-subtitle">{{ subtitle }}</p>
        </div>

        <CreditBadge />

        <div ref="avatarWrap" class="pm-avatar-wrap">
          <button
            type="button"
            class="pm-avatar"
            aria-label="Menu profil"
            :aria-expanded="dropdownOpen"
            @click.stop="dropdownOpen = !dropdownOpen"
          >
            {{ initials }}
          </button>

          <Transition name="pm-pop">
            <div v-if="dropdownOpen" class="pm-dropdown" role="menu">
              <div class="pm-dd-head">
                <p class="pm-dd-paket">{{ paketLabel }}</p>
                <p class="pm-dd-name">{{ user.name }}</p>
                <p class="pm-dd-email">{{ user.email }}</p>
              </div>
              <NuxtLink to="/pengaturan" class="pm-dd-item" role="menuitem"
                >Pengaturan akun</NuxtLink
              >
              <NuxtLink to="/tutorial" class="pm-dd-item" role="menuitem"
                >Tutorial</NuxtLink
              >
              <NuxtLink to="/bantuan" class="pm-dd-item" role="menuitem"
                >Bantuan</NuxtLink
              >
              <button
                type="button"
                class="pm-dd-item pm-dd-logout"
                role="menuitem"
                @click="logoutAndRedirect('/login')"
              >
                Keluar
              </button>
            </div>
          </Transition>
        </div>
      </header>

      <main class="pm-content">
        <slot />
      </main>

      <DashboardBottomNav class="pm-bottom-nav" />
    </div>

    <!-- Drawer mobile -->
    <Transition name="pm-drawer">
      <div v-if="drawerOpen" class="pm-overlay" @click="drawerOpen = false">
        <div
          class="pm-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          @click.stop
        >
          <DashboardSidebar :user="user" @navigate="drawerOpen = false" />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import DashboardSidebar from "~/components/dashboard/DashboardSidebar.vue";
import DashboardBottomNav from "~/components/dashboard/DashboardBottomNav.vue";
import CreditBadge from "~/components/dashboard/CreditBadge.vue";
import { getPaketByAdminName } from "~/config/paket";
import { useCustomerIdentity } from "~/composables/useCustomerIdentity";

const route = useRoute();
const { user, logoutAndRedirect } = useCustomerIdentity();

// Judul & subjudul diatur tiap halaman lewat definePageMeta({ title, subtitle })
const title = computed(() => route.meta.title || "Dashboard");
const subtitle = computed(() => route.meta.subtitle || "");

const initials = computed(() => {
  const n = user.value?.name;
  if (!n) return "?";
  return String(n)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
});
const paketLabel = computed(() => {
  const p = getPaketByAdminName(user.value?.paket);
  return p ? p.adminName : "Belum ada paket";
});

const drawerOpen = ref(false);
const dropdownOpen = ref(false);
const avatarWrap = ref(null);

// Tutup drawer/dropdown saat pindah halaman
watch(
  () => route.fullPath,
  () => {
    drawerOpen.value = false;
    dropdownOpen.value = false;
  },
);

// Kunci scroll body saat drawer terbuka
watch(drawerOpen, (open) => {
  if (import.meta.client) document.body.style.overflow = open ? "hidden" : "";
});

const onDocClick = (e) => {
  if (
    dropdownOpen.value &&
    avatarWrap.value &&
    !avatarWrap.value.contains(e.target)
  ) {
    dropdownOpen.value = false;
  }
};
const onKey = (e) => {
  if (e.key === "Escape") {
    drawerOpen.value = false;
    dropdownOpen.value = false;
  }
};
onMounted(() => {
  document.addEventListener("click", onDocClick);
  document.addEventListener("keydown", onKey);
});
onUnmounted(() => {
  document.removeEventListener("click", onDocClick);
  document.removeEventListener("keydown", onKey);
  document.body.style.overflow = "";
});
</script>

<style scoped>
.pm-app {
  display: flex;
  min-height: 100dvh;
  background: var(--pm-bg);
  color: var(--pm-ink);
  font-family: "Nunito", "Segoe UI", sans-serif;
}

/* ---------- Sidebar desktop ---------- */
.pm-sidebar-slot {
  display: none;
  width: var(--pm-sidebar-w);
  flex-shrink: 0;
  position: sticky;
  top: 0;
  height: 100dvh;
  border-right: 1px solid var(--pm-line);
}

.pm-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

/* ---------- Topbar ---------- */
.pm-menu-btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: none;
  background: none;
  border-radius: 10px;
  color: var(--pm-ink);
  cursor: pointer;
  flex-shrink: 0;
  margin-left: -8px;
}
.pm-menu-btn:hover {
  background: var(--pm-bg);
}
.pm-heading {
  flex: 1;
  min-width: 0;
}
.pm-title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  color: var(--pm-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pm-subtitle {
  display: none;
  margin: 1px 0 0;
  font-size: 13px;
  color: var(--pm-muted);
}

/* ---------- Avatar & dropdown ---------- */
.pm-avatar-wrap {
  position: relative;
  flex-shrink: 0;
}
.pm-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--pm-primary-soft);
  color: var(--pm-primary-dark);
  border: 1px solid #ccfbf1;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.15s;
}
.pm-avatar:hover {
  border-color: var(--pm-primary);
}
.pm-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 240px;
  background: #fff;
  border: 1px solid var(--pm-line);
  border-radius: 14px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
  padding: 6px;
  z-index: 200;
}
.pm-dd-head {
  padding: 10px 12px 12px;
  border-bottom: 1px solid var(--pm-line-soft);
  margin-bottom: 6px;
}
.pm-dd-paket {
  margin: 0 0 2px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--pm-primary-dark);
}
.pm-dd-name {
  margin: 0;
  font-size: 14px;
  font-weight: 800;
  color: var(--pm-ink);
}
.pm-dd-email {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--pm-muted);
  word-break: break-all;
}
.pm-dd-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border: none;
  background: none;
  border-radius: 8px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--pm-ink-soft);
  text-decoration: none;
  cursor: pointer;
}
.pm-dd-item:hover {
  background: var(--pm-bg);
  color: var(--pm-ink);
}
.pm-dd-logout {
  color: var(--pm-danger);
}
.pm-dd-logout:hover {
  background: #fef2f2;
  color: var(--pm-danger);
}
.pm-pop-enter-active,
.pm-pop-leave-active {
  transition:
    opacity 0.14s,
    transform 0.14s;
}
.pm-pop-enter-from,
.pm-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}

/* ---------- Konten ---------- */
.pm-content {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 16px calc(96px + env(safe-area-inset-bottom, 0px));
}

/* ---------- Drawer ---------- */
.pm-overlay {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(15, 23, 42, 0.45);
}
.pm-drawer {
  position: absolute;
  inset: 0 auto 0 0;
  width: min(300px, 86vw);
  background: #fff;
  box-shadow: 8px 0 32px rgba(15, 23, 42, 0.18);
}
.pm-drawer-enter-active,
.pm-drawer-leave-active {
  transition: opacity 0.22s;
}
.pm-drawer-enter-active .pm-drawer,
.pm-drawer-leave-active .pm-drawer {
  transition: transform 0.22s ease;
}
.pm-drawer-enter-from,
.pm-drawer-leave-to {
  opacity: 0;
}
.pm-drawer-enter-from .pm-drawer,
.pm-drawer-leave-to .pm-drawer {
  transform: translateX(-100%);
}

/* ---------- Responsif ---------- */
@media (min-width: 640px) {
  .pm-content {
    padding: 24px 24px calc(100px + env(safe-area-inset-bottom, 0px));
  }
  .pm-title {
    font-size: 20px;
  }
}
@media (min-width: 1024px) {
  .pm-sidebar-slot {
    display: block;
  }
  .pm-menu-btn {
    display: none;
  }
  .pm-bottom-nav {
    display: none !important;
  }
  .pm-subtitle {
    display: block;
  }
  .pm-content {
    padding: 32px 32px 48px;
  }
}
</style>
