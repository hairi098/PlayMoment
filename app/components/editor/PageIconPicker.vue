<script setup>
// components/editor/PageIconPicker.vue
// Pilih ikon halaman. Ikon ini tampil sebagai tombol navigasi bawah pada undangan tipe SWIPE.
import { PAGE_ICONS, pageIconName } from "~/utils/page-defaults";

const open = defineModel("open", { type: Boolean, default: false });
const props = defineProps({ page: { type: Object, default: null } });
const emit = defineEmits(["select"]);

const current = computed(() => pageIconName(props.page));
function choose(v) {
  emit("select", v);
  open.value = false;
}
const modalUi = {
  content:
    "w-[calc(100vw-32px)] max-w-[450px] mx-auto my-auto max-h-[85vh] rounded-2xl !bg-white !text-slate-900 ring-1 ring-slate-200",
  title: "!text-[#1a2e45] dark:!text-[#1a2e45]",
};
</script>

<template>
  <UModal v-model:open="open" title="Ikon Halaman" :ui="modalUi">
    <template #body>
      <div class="pi-body">
        <p class="pi-hint">
          Ikon ini jadi tombol navigasi di bagian bawah undangan tipe
          <b>Swipe</b>.
        </p>
        <div class="pi-grid">
          <button
            v-for="ic in PAGE_ICONS"
            :key="ic.value"
            type="button"
            class="pi-item"
            :class="{ on: current === ic.value }"
            :title="ic.label"
            :aria-label="ic.label"
            @click="choose(ic.value)"
          >
            <UIcon :name="`i-lucide-${ic.value}`" />
            <span>{{ ic.label }}</span>
          </button>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="pi-foot">
        <button type="button" class="pi-close" @click="open = false">
          Close
        </button>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.pi-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #004835;
}
.pi-hint {
  margin: 0;
  font-size: 12px;
  color: #64748b;
}
.pi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  max-height: 52vh;
  overflow-y: auto;
}
.pi-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 10px 2px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  color: #004835;
  font-size: 22px;
}
.pi-item span {
  font-size: 10px;
  line-height: 1.1;
  text-align: center;
  color: #64748b;
}
.pi-item.on {
  border-color: #a8dccb;
  background: #e6f4f1;
  color: #004835;
}
.pi-item.on span {
  color: #004835;
  font-weight: 600;
}
.pi-foot {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}
.pi-close {
  height: 40px;
  padding: 0 20px;
  border-radius: 10px;
  background: #a8dccb;
  color: #004835;
  font-weight: 700;
  font-size: 14px;
}
</style>
