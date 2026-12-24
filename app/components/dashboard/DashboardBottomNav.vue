<template>
  <nav class="bottom-nav" aria-label="Navigasi bawah">
    <template v-for="item in navItems" :key="item.label">
      <button
        v-if="item.center"
        type="button"
        class="nav-item nav-center"
        :aria-label="item.label + ' undangan'"
        @click="goCreate()"
      >
        <span class="nav-center-circle">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            width="24"
            height="24"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </span>
        <span class="nav-label">{{ item.label }}</span>
      </button>

      <NuxtLink
        v-else
        :to="item.route"
        class="nav-item"
        :class="{ active: isActive(item.route) }"
        :aria-current="isActive(item.route) ? 'page' : undefined"
      >
        <span class="nav-icon" v-html="item.svg"></span>
        <span class="nav-label">{{ item.label }}</span>
      </NuxtLink>
    </template>
  </nav>
</template>

<script setup>
import { useCreateInvitation } from "~/composables/useCreateInvitation";

const route = useRoute();
const { goCreate } = useCreateInvitation();

const ico = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="22" height="22">${inner}</svg>`;

const navItems = [
  {
    label: "Dashboard",
    route: "/dashboard",
    svg: ico(
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    ),
  },
  {
    label: "Undangan",
    route: "/undangan",
    svg: ico(
      '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    ),
  },
  { label: "Buat", center: true },
  {
    label: "Invoice",
    route: "/invoices",
    svg: ico(
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/>',
    ),
  },
  {
    label: "Bantuan",
    route: "/bantuan",
    svg: ico(
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    ),
  },
];

const isActive = (r) => route.path === r || route.path.startsWith(`${r}/`);
</script>

<style scoped>
.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
  display: flex;
  align-items: flex-end;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border-top: 1px solid var(--pm-line);
  padding: 6px 4px calc(8px + env(safe-area-inset-bottom, 0px));
  font-family: "Nunito", "Segoe UI", sans-serif;
}
.nav-item {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px 0;
  background: none;
  border: none;
  color: var(--pm-muted);
  text-decoration: none;
  cursor: pointer;
  font-family: inherit;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.15s;
}
.nav-item.active {
  color: var(--pm-primary-dark);
}
.nav-icon {
  display: grid;
  place-items: center;
  height: 26px;
  padding: 0 14px;
  border-radius: 999px;
  transition: background 0.15s;
}
.nav-item.active .nav-icon {
  background: var(--pm-primary-soft);
}
.nav-label {
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1;
}

.nav-item.nav-center {
  position: relative;
  top: -18px;
  margin-bottom: -18px;
  color: var(--pm-primary-dark);
}
.nav-center-circle {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: var(--pm-primary);
  color: #fff;
  display: grid;
  place-items: center;
  border: 4px solid #fff;
  box-shadow: 0 6px 16px rgba(13, 148, 136, 0.35);
  transition: transform 0.15s;
}
.nav-item.nav-center:active .nav-center-circle {
  transform: scale(0.94);
}
</style>
