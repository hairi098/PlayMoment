<script setup>
// components/editor/ModalStyleBar.vue
// Warna PER MODAL (per halaman) di editor visual Tema 1: latar header, warna judul, latar isi modal.
// Disimpan di store.sectionContents[section].modalStyle = { head, judul, bg } → hanya modal ini yang berubah.
// Kosong = ikut bawaan (header: warna "Custom Heading Modal" di Custom Colors, judul putih, latar putih).
import { computed } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";

const props = defineProps({ section: { type: String, required: true } });
const store = useUndanganStore();

const ms = computed(
  () => store.sectionContents?.[props.section]?.modalStyle || {},
);
const FIELDS = [
  {
    k: "head",
    label: "Latar header",
    def: () => store.customColors?.popup || "#1a2e45",
  },
  { k: "judul", label: "Warna judul", def: () => "#ffffff" },
  { k: "bg", label: "Latar modal", def: () => "#ffffff" },
];
const valOf = (f) => ms.value[f.k] || f.def();
function set(k, v) {
  if (!store.sectionContents) return;
  if (!store.sectionContents[props.section])
    store.sectionContents[props.section] = {};
  const n = store.sectionContents[props.section];
  n.modalStyle = { ...(n.modalStyle || {}), [k]: v };
}
const dirty = computed(() => FIELDS.some((f) => !!ms.value[f.k]));
function reset() {
  const n = store.sectionContents?.[props.section];
  if (n) delete n.modalStyle;
}
</script>

<template>
  <div class="msb" @click.stop>
    <div class="msb-title">Warna modal ini</div>
    <div class="msb-row">
      <label v-for="f in FIELDS" :key="f.k" class="msb-it">
        <input
          type="color"
          :value="valOf(f)"
          @input="set(f.k, $event.target.value)"
        />
        <span>{{ f.label }}</span>
      </label>
    </div>
    <button v-if="dirty" type="button" class="msb-reset" @click.stop="reset">
      Kembalikan warna bawaan
    </button>
  </div>
</template>

<style scoped>
.msb {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border: 1.5px solid #cfe9e5;
  border-radius: 12px;
  background: #f8fffe;
}
.msb-title {
  font-size: 12px;
  font-weight: 800;
  color: #004835;
}
.msb-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.msb-it {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  color: #475569;
  cursor: pointer;
  text-align: center;
}
.msb-it input {
  width: 100%;
  max-width: 64px;
  height: 34px;
  padding: 0;
  border: 1px solid rgba(15, 23, 42, 0.2);
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
}
.msb-reset {
  align-self: center;
  border: 0;
  background: transparent;
  color: #64748b;
  font-size: 11.5px;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
}
</style>
