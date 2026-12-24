<script setup>
// Menu klik kanan di kanvas (desktop). items: [{ label, key, icon, run, off, sep }]
import { ref, watch, nextTick, onBeforeUnmount } from "vue";
const props = defineProps({ at: { type: Object, default: null }, items: { type: Array, default: () => [] } });
const emit = defineEmits(["close"]);
const el = ref(null);
const pos = ref({ left: "0px", top: "0px" });
const outside = (e) => { if (!el.value?.contains(e.target)) emit("close"); };
const esc = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); emit("close"); } };
const shut = () => emit("close");
function bind(on) {
  const f = on ? "addEventListener" : "removeEventListener";
  document[f]("pointerdown", outside, true);
  document[f]("keydown", esc, true);
  document[f]("scroll", shut, true);
  window[f]("resize", shut);
}
watch(() => props.at, async (at) => {
  bind(false);
  if (!at) return;
  pos.value = { left: at.x + "px", top: at.y + "px" };
  await nextTick();
  const r = el.value.getBoundingClientRect(); // jangan sampai keluar layar
  pos.value = { left: Math.max(8, Math.min(at.x, window.innerWidth - r.width - 8)) + "px", top: Math.max(8, Math.min(at.y, window.innerHeight - r.height - 8)) + "px" };
  bind(true);
});
onBeforeUnmount(() => bind(false));
function pick(it) { emit("close"); it.run(); }
</script>

<template>
  <Teleport to="body">
    <div v-if="at" ref="el" class="cm" :style="pos" role="menu" @contextmenu.prevent>
      <button v-for="it in items" :key="it.label" type="button" role="menuitem" class="cm-i" :class="{ sep: it.sep }" :disabled="it.off" @click="pick(it)">
        <UIcon :name="it.icon" /><span>{{ it.label }}</span><kbd>{{ it.key }}</kbd>
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.cm { position: fixed; z-index: 1000; min-width: 232px; padding: 6px; background: #fff; color: #1f2933; border: 1px solid #e3e7ea; border-radius: 10px; box-shadow: 0 10px 30px rgba(15, 30, 40, 0.18); }
.cm-i { display: flex; align-items: center; gap: 10px; width: 100%; padding: 7px 10px; border-radius: 6px; font-size: 13px; text-align: left; }
.cm-i span { flex: 1; }
.cm-i kbd { font: inherit; font-size: 11px; color: #7b8794; }
.cm-i:hover:not(:disabled), .cm-i:focus-visible { background: #e8f5f3; }
.cm-i:disabled { opacity: 0.4; }
.cm-i.sep { border-top: 1px solid #edf0f2; border-radius: 0 0 6px 6px; }
</style>
