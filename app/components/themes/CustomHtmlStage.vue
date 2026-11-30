<script setup>
// components/themes/CustomHtmlStage.vue
// Merender HTML kustom sebuah halaman (page.customHtml) menggantikan elemen-elemen PageStage.
// Dipakai di editor (kanvas) DAN tampilan tamu → hasil edit HTML admin langsung terlihat di keduanya.
// Aman: iframe sandbox="" (tanpa script) + HTML sudah dibersihkan saat disimpan.
import { computed, watch } from "vue";
import { PAGE_STAGE } from "~/utils/page-defaults";

const props = defineProps({
  html: { type: String, default: "" },
  scale: { type: Number, default: 1 },
});
const emit = defineEmits(["measure"]);

// tinggi dibaca dari <section class="sec" style="...height:XXXpx"> yang dibuat viewer
const h = computed(() => {
  const tag = /<section\b[^>]*>/i.exec(props.html)?.[0] || "";
  const m = /height:\s*([\d.]+)px/i.exec(tag);
  return Math.max(PAGE_STAGE.height, m ? Number(m[1]) : 0);
});
watch(h, (v) => emit("measure", v), { immediate: true });
</script>

<template>
  <div
    class="chs"
    :style="{
      width: PAGE_STAGE.width * scale + 'px',
      height: h * scale + 'px',
    }"
  >
    <iframe
      class="chs-frame"
      sandbox=""
      :srcdoc="html"
      title="Halaman HTML kustom"
      :style="{
        width: PAGE_STAGE.width + 'px',
        height: h + 'px',
        transform: `scale(${scale})`,
      }"
    />
  </div>
</template>

<style scoped>
.chs {
  position: relative;
  overflow: hidden;
  margin: 0 auto;
}
.chs-frame {
  position: absolute;
  left: 0;
  top: 0;
  border: 0;
  transform-origin: 0 0;
  background: transparent;
}
</style>
