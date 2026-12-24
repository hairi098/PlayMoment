<script setup>
// components/editor/AnimPicker.vue
// Pemilih animasi masuk ala Canva: tombol ringkas di panel; diketuk → modal berisi kotak contoh yang BERGERAK
// (animate.css) untuk tiap animasi. Ketuk salah satu = langsung terpilih & modal tertutup.
import { ref, computed, watch, onBeforeUnmount } from "vue";
import {
  ENTRANCES,
  ANIM_START_DEFAULT,
  animDurDefault,
} from "~/utils/page-defaults";
import { useUndanganStore } from "~/stores/useUndanganStore";
import { editorFeatures } from "~/config/editor-types";

const store = useUndanganStore();
// Isi otomatis Mulai & Lama hanya untuk tipe editor yang menyalakannya (lihat config/editor-types.js)
const autoDefaults = computed(
  () => editorFeatures(store.temaSlug).animAutoDefaults,
);

const model = defineModel({ type: String, default: "" });
// Mulai (delay) & Lama (dur) ikut diisi otomatis dengan nilai profesional saat animasi dipilih.
const delayModel = defineModel("delay", { type: Number, default: 0 });
const durModel = defineModel("dur", { type: Number, default: 1 });

// inline = pilihan langsung tampil (jendela toolbar), tanpa tombol "Ganti" dan tanpa modal
const props = defineProps({ inline: { type: Boolean, default: false } });
const open = ref(false);
const tick = ref(0); // naik tiap beberapa detik → semua contoh diputar ulang
let timer = null;
watch(() => open.value || props.inline, (v) => {
  clearInterval(timer);
  if (v) {
    tick.value++;
    timer = setInterval(() => {
      tick.value++;
    }, 2200);
  }
}, { immediate: true });
onBeforeUnmount(() => clearInterval(timer));

const label = computed(
  () =>
    ENTRANCES.find((a) => a.value === (model.value || ""))?.label || "Tanpa",
);
const dur = computed(
  () => `${Math.min(2, Math.max(0.5, Number(durModel.value) || 1))}s`,
);
const cls = (v) =>
  v && /^[A-Za-z]{2,32}$/.test(v) ? ["animate__animated", `animate__${v}`] : [];
// Nilai yang dianggap "belum diubah user": kosong, 0, atau sama dengan bawaan animasi sebelumnya / bawaan umum.
const untouchedDur = (d, prev) =>
  !Number(d) || [1, 1.4, animDurDefault(prev)].includes(Number(d));
function pick(v) {
  const prev = model.value || "";
  model.value = v;
  if (v && autoDefaults.value) {
    if (untouchedDur(durModel.value, prev)) durModel.value = animDurDefault(v);
    if (!Number(delayModel.value)) delayModel.value = ANIM_START_DEFAULT; // delay yang sudah diatur user tidak ditimpa
  }
  open.value = false;
  // langsung putar di halaman supaya hasilnya terlihat saat itu juga (Editor 1 & 2, semua tipe editor)
  if (typeof window !== "undefined")
    window.dispatchEvent(new CustomEvent("pm-anim-picked"));
}
</script>

<template>
  <div v-if="inline" class="ap ap-inline">
        <div class="ap-grid" role="listbox" aria-label="Daftar animasi">
          <button
            v-for="a in ENTRANCES"
            :key="a.value || 'none'"
            type="button"
            role="option"
            class="ap-card"
            :class="{ on: (model || '') === a.value }"
            :aria-selected="(model || '') === a.value"
            @click="pick(a.value)"
          >
            <span class="ap-stage">
              <span
                v-if="a.value"
                :key="`${a.value}-${tick}`"
                class="ap-dot big"
                :class="cls(a.value)"
                :style="{ '--animate-duration': dur }"
                >Aa</span
              >
              <span v-else class="ap-dot big still">Aa</span>
            </span>
            <span class="ap-name">{{ a.label }}</span>
            <UIcon
              v-if="(model || '') === a.value"
              name="i-lucide-check"
              class="ap-ck"
            />
          </button>
        </div>
  </div>
  <div v-else class="ap">
    <button type="button" class="ap-btn" @click="open = true">
      <span class="ap-mini"
        ><span
          :key="`m${tick}${model}`"
          class="ap-dot"
          :class="cls(model)"
          :style="{ '--animate-duration': dur }"
          >Aa</span
        ></span
      >
      <span class="ap-txt"
        ><small>Animasi masuk</small><b>{{ label }}</b></span
      >
      <span class="ap-chg">Ganti <UIcon name="i-lucide-chevron-right" /></span>
    </button>

    <UModal
      v-model:open="open"
      title="Pilih Animasi"
      :ui="{
        overlay: '!z-[100030]',
        content:
          '!z-[100031] w-[calc(100vw-24px)] max-w-[460px] mx-auto my-auto max-h-[88dvh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200',
        title: '!text-[#1a2e45] dark:!text-[#1a2e45]',
        body: '!p-3 overflow-y-auto overscroll-contain',
      }"
    >
      <template #body>
        <p class="ap-hint">
          Ketuk contoh yang kamu suka. Gerakannya diputar ulang otomatis.
        </p>
        <div class="ap-grid" role="listbox" aria-label="Daftar animasi">
          <button
            v-for="a in ENTRANCES"
            :key="a.value || 'none'"
            type="button"
            role="option"
            class="ap-card"
            :class="{ on: (model || '') === a.value }"
            :aria-selected="(model || '') === a.value"
            @click="pick(a.value)"
          >
            <span class="ap-stage">
              <span
                v-if="a.value"
                :key="`${a.value}-${tick}`"
                class="ap-dot big"
                :class="cls(a.value)"
                :style="{ '--animate-duration': dur }"
                >Aa</span
              >
              <span v-else class="ap-dot big still">Aa</span>
            </span>
            <span class="ap-name">{{ a.label }}</span>
            <UIcon
              v-if="(model || '') === a.value"
              name="i-lucide-check"
              class="ap-ck"
            />
          </button>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.ap {
  min-width: 0;
}
.ap-btn {
  width: 100%;
  min-height: 56px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px 6px 8px;
  border: 1.5px solid #cbd5e1;
  border-radius: 12px;
  background: #fff;
  color: #004835;
  text-align: left;
  cursor: pointer;
}
.ap-btn:active {
  background: #f1f5f9;
}
.ap-mini {
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 10px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.ap-txt {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
  flex: 1;
}
.ap-txt small {
  font-size: 11px;
  color: #64748b;
}
.ap-txt b {
  font-size: 14px;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ap-chg {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 13px;
  font-weight: 600;
  color: #00664b;
  flex: none;
}
.ap-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #a8dccb;
  color: #004835;
  font-weight: 700;
  font-size: 13px;
}
.ap-dot.big {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  font-size: 20px;
}
.ap-hint {
  margin: 0 0 10px;
  font-size: 12.5px;
  color: #64748b;
}
.ap-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.ap-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  padding: 8px;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
  cursor: pointer;
  text-align: center;
}
.ap-card.on {
  border-color: #00664b;
  background: #f0fdfa;
}
.ap-card:active {
  transform: scale(0.98);
}
.ap-stage {
  height: 84px;
  border-radius: 10px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.ap-dot.still {
  background: #cbd5e1;
  color: #64748b;
}
.ap-name {
  font-size: 12.5px;
  font-weight: 600;
  color: #004835;
  line-height: 1.25;
  min-height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ap-ck {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 20px;
  height: 20px;
  padding: 3px;
  border-radius: 999px;
  background: #00664b;
  color: #fff;
}
@media (min-width: 520px) {
  .ap-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
.ap-inline .ap-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
@media (prefers-reduced-motion: reduce) {
  .ap-dot {
    animation: none !important;
  }
}
</style>
