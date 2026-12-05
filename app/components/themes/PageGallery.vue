<script setup>
// components/themes/PageGallery.vue
// Galeri foto bergrid (preset kolom). Tiap foto punya bentuk/frame sendiri (frames[i]) atau ikut el.frame.
// Di editor (pick=true) tiap foto bisa diklik satu per satu → emit "slot" (nomor foto) untuk diganti/diatur.
import { computed } from "vue";
import { GALLERY_PRESETS, safeUrl } from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false }, // true = slot kosong tampil sebagai placeholder
  pick: { type: Boolean, default: false }, // true = tiap foto bisa diklik (editor)
  fill: { type: Boolean, default: false } // true = 1 foto mengisi penuh kotak induk (dipakai foto biasa & pratinjau)
});
const emit = defineEmits(["slot"]);

const preset = computed(() => GALLERY_PRESETS.find((p) => p.value === props.el.preset) || GALLERY_PRESETS[0]);
const gridStyle = computed(() =>
  props.fill
    ? { gridTemplateColumns: "1fr", gridAutoRows: "1fr", height: "100%" }
    : { gridTemplateColumns: `repeat(${preset.value.cols}, 1fr)`, gridAutoRows: `${preset.value.u}px` }
);
const frameOf = (i) => props.el.frames?.[i] || props.el.frame || "round";
const cells = computed(() =>
  preset.value.cells.map(([c, cs, r, rs], i) => {
    const f = frameOf(i);
    return {
      i,
      f,
      src: safeUrl(props.el.photos?.[i]),
      style: { gridColumn: `${c} / span ${cs}`, gridRow: `${r} / span ${rs}`, ...((f === "polaroid" || f === "tape") ? { transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` } : {}) }
    };
  })
);
function onCell(i, e) {
  if (!props.pick) return;
  e.stopPropagation();
  emit("slot", i);
}
</script>

<template>
  <div class="pg-grid" :style="gridStyle">
    <div
      v-for="c in cells" :key="c.i" class="pg-cell" :class="[`f-${c.f}`, { hide: !c.src && !editable, pick }]" :style="c.style"
      :role="pick ? 'button' : undefined" :aria-label="pick ? `Foto ${c.i + 1}: ketuk untuk mengganti` : undefined" @click="onCell(c.i, $event)"
    >
      <div class="pg-in">
        <img v-if="c.src" :src="c.src" alt="" draggable="false" loading="lazy" @error="$event.target.style.visibility = 'hidden'" />
        <svg v-else class="pg-ph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="1.8" /><path d="m21 15-4.5-4.5L8 19" /></svg>
        <span v-if="pick" class="pg-edit" aria-hidden="true">{{ c.src ? "Ganti" : "+ Foto" }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pg-grid { display: grid; gap: 6px; width: 100%; }
.pg-cell { position: relative; min-width: 0; min-height: 0; box-sizing: border-box; }
.pg-cell.hide { visibility: hidden; }
.pg-cell.pick { cursor: pointer; }
.pg-in { position: relative; width: 100%; height: 100%; overflow: hidden; background: #d3dce0; color: #94a3b8; display: flex; align-items: center; justify-content: center; }
.pg-in img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pg-ph { width: 34%; max-width: 44px; height: auto; }
/* label kecil di tiap foto (hanya editor) → jelas bahwa foto ini bisa diklik satu per satu */
.pg-edit { position: absolute; left: 50%; bottom: 6px; transform: translateX(-50%); font: 600 10px sans-serif; color: #fff; background: rgba(13, 148, 136, .92); border-radius: 999px; padding: 3px 8px; white-space: nowrap; pointer-events: none; }
.pg-cell.pick:hover .pg-in { outline: 2px solid rgba(47, 198, 218, .95); outline-offset: -2px; }

/* ── bentuk / frame ── */
.f-rect .pg-in { border-radius: 0; }
.f-round .pg-in { border-radius: 12px; }
.f-squircle .pg-in { border-radius: 28px; }
.f-arch .pg-in { border-radius: 999px 999px 4px 4px; }
.f-oval .pg-in { border-radius: 50%; }
.f-pill .pg-in { border-radius: 999px; }
.f-leaf .pg-in { border-radius: 100% 0 100% 0; }
.f-blob .pg-in { border-radius: 58% 42% 55% 45% / 48% 58% 42% 52%; }
.f-hex .pg-in { clip-path: polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%); }
.f-heart .pg-in { -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3.2 1.7-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3.2 1.7-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z'/%3E%3C/svg%3E") center / contain no-repeat; }
.f-polaroid, .f-tape { background: #fff; padding: 5px 5px 20px; box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22); }
.f-polaroid .pg-in, .f-tape .pg-in { border-radius: 1px; }
.f-tape::before { content: ""; position: absolute; top: -7px; left: 50%; width: 42px; height: 14px; margin-left: -21px; background: rgba(240, 222, 170, 0.88); transform: rotate(-3deg); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15); z-index: 1; }
.f-gold { padding: 3px; background: linear-gradient(135deg, #e9dcc0, #b99a5b 30%, #f3ead3 55%, #a98547 80%, #e4d3a8); border-radius: 5px; }
.f-gold .pg-in { border-radius: 2px; }
.f-double { padding: 4px; border: 1.5px solid #b76b78; border-radius: 6px; }
.f-double .pg-in { border-radius: 3px; }
.f-shadow { background: #fff; padding: 4px; border-radius: 8px; box-shadow: 0 3px 12px rgba(0, 0, 0, 0.2); }
.f-shadow .pg-in { border-radius: 5px; }
</style>
