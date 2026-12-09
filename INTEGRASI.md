# Font picker + Efek teks + Teks lengkung

## File baru (salin ke project)
- app/utils/page-fonts.js            → katalog 285 font Google (Script, Serif, Sans, Display, Tulisan tangan, Mono), loader lazy, API Google Fonts (opsional)
- app/utils/text-fx.js               → 9 efek (Lepas, Bersinar, Echo, Kerangka, Latar belakang, Splice, Berongga, Neon, Glitch) + lengkung
- app/components/editor/FontPickerModal.vue / FontField.vue
- app/components/editor/TextEffectModal.vue / TextEffectField.vue
- app/components/themes/CurvedText.vue

## File yang diubah (timpa)
- PageElementEditModal.vue, PageEditor.vue : 4 <select> font → FontField, tombol "Efek & Bentuk" di modal teks, preview ikut efek/lengkung
- TextStyleEditor.vue                      : kunci efek ikut disimpan ke store.sectionContents.elStyles

## WAJIB: tampilkan di undangan tamu / preview (file ini tidak ada di zip)
Data yang tersimpan di tiap elemen teks: fx, fxI, fxOff, fxDir, fxBlur, fxTh, fxR, fxSp, fxCol, curve, + font (string CSS).
Di renderer teks (PageStage / Tema1 applyStyle / SectionTemplate):

```vue
<script setup>
import { fxStyle, isCurved } from "~/utils/text-fx";
import { ensureFontValue, fontLinksFor } from "~/utils/page-fonts";
import CurvedText from "~/components/themes/CurvedText.vue";
// client: ensureFontValue(el.font, el.bold)   |   SSR: useHead({ link: fontLinksFor(semuaElemen.map(e => e.font)) })
</script>
<CurvedText v-if="isCurved(el)" :el="el" :text="teks" />
<div v-else :style="{ fontFamily: el.font, fontSize: el.size + 'px', color: el.color, ...fxStyle(el) }">{{ teks }}</div>
```
Untuk elStyles Tema 1 (applyStyle di DOM): `Object.assign(dom.style, fxStyle({ ...style, color: style.color || getComputedStyle(dom).color }))`
(kunci CSS camelCase aman untuk Object.assign ke style, kecuali WebkitTextStroke* — pakai dom.style.setProperty bila perlu).

## Opsional: semua Google Fonts lewat API
nuxt.config.ts → runtimeConfig: { public: { googleFontsKey: process.env.NUXT_PUBLIC_GOOGLE_FONTS_KEY } }
Buat API key di Google Cloud (Web Fonts Developer API), BATASI per HTTP referrer domain kamu (key terlihat di browser).
Tanpa key: daftar kurasi 285 font tetap jalan; tombol "Tampilkan semua Google Fonts" otomatis tersembunyi.
