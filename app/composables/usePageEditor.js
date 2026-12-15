// composables/usePageEditor.js
// Data halaman disimpan di store.sectionContents.pages
// -> otomatis ikut snapshot/autosave Supabase yang sudah ada (tanpa ubah snapshot).
import { computed } from "vue";
import { useUndanganStore } from "~/stores/useUndanganStore";
import { giftBlockElements } from "~/utils/page-layouts";
import { PAGES_VERSION, buildDefaultPages, buildRsvpPage, buildGiftPage, unlinkTokens, refreshAnimations, blankPage, newPageId, newTextElement, newImageElement, newButtonElement, newInstagramElement, newLayerElement, newRsvpElement, newCountdownElement, newGiftCardElement, giftKindElements, newBoxElement, newGalleryElement, newMapElement, plainQuoteFrames, upgradeDefaultAnimations, migrateMapParts, migrateGiftBoxes, groupFlow, boxSpan } from "~/utils/page-defaults";

export function usePageEditor() {
  const store = useUndanganStore();

  const pages = computed(() => store.sectionContents.pages?.items ?? []);

  // Kosong/rusak → bangun halaman default (setiap teks sudah terisi dan berdiri sendiri).
  // Data lama yang masih memakai token terhubung ({{nama1}}, dst.) → dilepas jadi teks biasa SEKALI
  // (isinya diambil dari data undangan kalau ada, kalau tidak pakai teks default). Tata letak tidak diubah.
  // Parameter `upgrade` dipertahankan supaya pemanggil lama tetap jalan.
  function ensurePages(upgrade = true) { // eslint-disable-line no-unused-vars
    const cur = store.sectionContents.pages;
    const items = cur?.items;
    const valid = Array.isArray(items) && items.length && items.every((p) => Array.isArray(p.elements));
    if (!valid) {
      store.sectionContents.pages = { v: PAGES_VERSION, items: buildDefaultPages() };
      return;
    }
    if (PAGES_VERSION && cur.v !== PAGES_VERSION) {
      unlinkTokens(items, store.undangan);
      // undangan lama belum punya halaman RSVP → sisipkan sebelum halaman terakhir (Penutup), SEKALI
      const hasRsvp = items.some((p) => p.elements.some((e) => e.type === "rsvp"));
      if (!hasRsvp) items.splice(Math.max(1, items.length - 1), 0, buildRsvpPage());
      // undangan lama belum punya halaman Gift (kartu rekening) → sisipkan sebelum Penutup, SEKALI (naik ke versi 8)
      if (!(cur.v >= 8) && !items.some((p) => p.elements.some((e) => e.type === "giftcard"))) {
        items.splice(Math.max(1, items.length - 1), 0, buildGiftPage());
      }
      if (!(cur.v >= 6)) refreshAnimations(items); // samakan animasi dengan desain referensi (sekali)
      if (!(cur.v >= 9)) upgradeDefaultAnimations(items); // animasi bawaan baru utk undangan lama (sekali)
      if (!(cur.v >= 7)) plainQuoteFrames(items); // border emas di halaman Quotes → polos (sekali)
      if (!(cur.v >= 10)) migrateMapParts(items); // peta lama (peta + teks + tombol dalam satu elemen) → 3 elemen terpisah (sekali)
      if (!(cur.v >= 11)) migrateGiftBoxes(items); // elemen gabungan "Rekening & Alamat" → Kotak + teks + foto + tombol terpisah (sekali)
      cur.v = PAGES_VERSION;
    }
  }

  function _items() {
    ensurePages();
    return store.sectionContents.pages.items;
  }

  // ── halaman ──
  // `newPage` (opsional) = halaman jadi dari katalog layout (utils/page-layouts.js); kosong → halaman kosong.
  function addPage(afterIndex = null, newPage = null) {
    const items = _items();
    const at = afterIndex === null || afterIndex < 0 ? items.length : afterIndex + 1;
    items.splice(at, 0, newPage || blankPage(`Halaman ${items.length + 1}`));
    return at;
  }
  function duplicatePage(index) {
    const items = _items();
    const src = items[index];
    if (!src) return index;
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = newPageId();
    copy.name = `${src.name} (salinan)`;
    copy.elements.forEach((e) => { e.id = newTextElement().id; });
    items.splice(index + 1, 0, copy);
    return index + 1;
  }
  function removePage(index) {
    const items = _items();
    if (items.length <= 1) return index;
    items.splice(index, 1);
    return Math.min(index, items.length - 1);
  }
  function movePage(index, dir) {
    const items = _items();
    const to = index + dir;
    if (to < 0 || to >= items.length) return index;
    const [p] = items.splice(index, 1);
    items.splice(to, 0, p);
    return to;
  }
  function renamePage(index, name) {
    const p = _items()[index];
    if (p) p.name = name;
  }
  function setPageBg(index, patch) {
    const p = _items()[index];
    if (p) p.bg = { ...p.bg, ...patch };
  }
  function setPageIcon(index, icon) {
    const p = _items()[index];
    if (p) p.icon = String(icon || "").replace(/^i-lucide-/, "");
  }
  // Background halaman: "Bg Utama" = latar bawaan halaman (disimpan sekali di bg.main), "Bg Custom" = foto pilihan user (bg.custom).
  // bg.image tetap jadi yang dirender, jadi tampilan tamu/preview tidak perlu diubah.
  // Tambahan (editor tipe page): overlay gelap/terang (bg.overlayColor + bg.overlayAlpha) dan slideshow foto otomatis
  // (bg.slideOn, bg.slides[], bg.slideFx, bg.slideSec). Centang "Terapkan ke semua halaman" (pages.bgAll) → perubahan disalin ke semua halaman.
  const bgAll = computed(() => !!store.sectionContents.pages?.bgAll);
  function _syncAll(index) {
    const root = store.sectionContents.pages;
    if (!root?.bgAll) return;
    const items = root.items || [];
    const sb = items[index]?.bg;
    if (!sb) return;
    const useCustom = !!sb.custom && sb.image === sb.custom;
    items.forEach((p, i) => {
      if (i === index) return;
      const b = p.bg || {};
      const main = b.main !== undefined ? b.main : b.image || "";
      p.bg = {
        ...b, main, custom: sb.custom || "", image: useCustom ? sb.custom : main,
        overlayColor: sb.overlayColor, overlayAlpha: sb.overlayAlpha,
        slideOn: !!sb.slideOn, slides: [...(sb.slides || [])], slideFx: sb.slideFx, slideSec: sb.slideSec
      };
    });
  }
  function setBgAll(on, index = 0) {
    _items();
    store.sectionContents.pages.bgAll = !!on;
    if (on) _syncAll(index);
  }
  // overlay / slideshow: patch berisi salah satu dari overlayColor, overlayAlpha, slideOn, slides, slideFx, slideSec
  function setPageBgFx(index, patch) {
    const p = _items()[index];
    if (!p) return;
    p.bg = { ...p.bg, ...patch };
    _syncAll(index);
  }
  function addBgSlide(index, url) {
    const p = _items()[index];
    if (!p || !url) return;
    const cur = p.bg?.slides || [];
    p.bg = { ...p.bg, slides: [...cur, url].slice(0, 8), slideOn: true };
    _syncAll(index);
  }
  // Tambah banyak foto slideshow sekaligus (maks. 8 per halaman)
  function addBgSlides(index, urls) {
    const p = _items()[index];
    const list = (urls || []).filter(Boolean);
    if (!p || !list.length) return 0;
    const cur = p.bg?.slides || [];
    const add = list.slice(0, Math.max(0, 8 - cur.length));
    if (!add.length) return 0;
    p.bg = { ...p.bg, slides: [...cur, ...add], slideOn: true };
    _syncAll(index);
    return add.length;
  }
  function removeBgSlide(index, at) {
    const p = _items()[index];
    if (!p) return;
    const next = (p.bg?.slides || []).filter((_, i) => i !== at);
    p.bg = { ...p.bg, slides: next, slideOn: next.length ? p.bg?.slideOn : false };
    _syncAll(index);
  }
  function setPageCustomBg(index, url) {
    const p = _items()[index];
    if (!p) return;
    const bg = p.bg || {};
    p.bg = { ...bg, main: bg.main !== undefined ? bg.main : bg.image || "", custom: url, image: url };
    _syncAll(index);
  }
  function usePageMainBg(index) {
    const p = _items()[index];
    if (!p) return;
    const bg = p.bg || {};
    p.bg = { ...bg, main: bg.main !== undefined ? bg.main : bg.image || "", image: bg.main !== undefined ? bg.main : bg.image || "" };
    _syncAll(index);
  }
  function usePageCustomBg(index) {
    const p = _items()[index];
    if (p?.bg?.custom) { p.bg = { ...p.bg, image: p.bg.custom }; _syncAll(index); }
  }
  function removePageCustomBg(index) {
    const p = _items()[index];
    if (!p) return;
    const bg = p.bg || {};
    p.bg = { ...bg, custom: "", image: bg.image === bg.custom ? (bg.main ?? "") : bg.image };
    _syncAll(index);
  }
  // Tipe undangan: "scroll" (digulir ke bawah) | "swipe" (geser antar halaman + navigasi ikon di bawah)
  const mode = computed(() => (store.sectionContents.pages?.mode === "swipe" ? "swipe" : "scroll"));
  function setMode(m) {
    _items();
    store.sectionContents.pages.mode = m === "swipe" ? "swipe" : "scroll";
  }
  function setPagePanel(index, patch) {
    const p = _items()[index];
    if (p) p.panel = { shape: "none", color: "#ffffff", ...(p.panel || {}), ...patch };
  }
  function setPageVisible(index, visible) {
    const p = _items()[index];
    if (p) p.visible = !!visible;
  }
  // pindahkan halaman dari posisi `from` ke `to` (drag & drop)
  function reorderPage(from, to) {
    const items = _items();
    if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return from;
    const [p] = items.splice(from, 1);
    items.splice(to, 0, p);
    return to;
  }

  // ── elemen ──
  function addElement(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newTextElement({ mt: 12 });
    p.elements.push(el);
    return el.id;
  }
  function addImage(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newImageElement({ mt: 12, frame: "none", shape: "square" }); // foto baru: polos, persegi tanpa lengkung, tanpa bingkai ornamen
    p.elements.push(el);
    return el.id;
  }
  function addButton(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newButtonElement();
    p.elements.push(el);
    return el.id;
  }
  function addInstagram(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newInstagramElement();
    p.elements.push(el);
    return el.id;
  }
  function addRsvp(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newRsvpElement();
    p.elements.push(el);
    return el.id;
  }
  function addCountdown(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newCountdownElement();
    p.elements.push(el);
    return el.id;
  }
  // kind: bank | ewallet | qris (GIFT_KINDS) atau "blk:<nilai>" untuk blok tanpa kartu (GIFT_BLOCKS). Mengembalikan id elemen pertama.
  function addGiftCard(pageIndex, kind = "bank") {
    const p = _items()[pageIndex];
    if (!p) return null;
    const blk = String(kind).startsWith("blk:");
    const els = blk ? giftBlockElements(String(kind).slice(4)) : giftKindElements(kind);
    if (!els.length) return null;
    if (blk && els.length > 1) { const g = newPageId(); els.forEach((e) => { e.grp = g; }); } // satu blok gift: hapus elemen mana pun = hapus seluruh blok
    p.elements.push(...els);
    return (els.find((e) => e.type !== "box" && e.type !== "button") || els[0]).id; // buka editor elemen isi (bukan Kotak / tombol buka)
  }
  // Kotak membungkus elemen tepat di bawahnya: ditaruh di depan (sampai) 2 elemen terakhir halaman supaya langsung terlihat membingkai sesuatu;
  // halaman kosong → Kotak + satu teks di dalamnya. Jumlah elemen yang dibungkus bisa diubah di alat "Isi".
  function addBox(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const flow = p.elements.filter((e) => e.type !== "layer" && e.type !== "box");
    const tail = flow.slice(-2);
    if (!tail.length) {
      const el = newBoxElement({ span: 1 });
      p.elements.push(el, newTextElement({ text: "Isi kotak", mt: 0 }));
      return el.id;
    }
    const el = newBoxElement({ span: tail.length });
    const at = p.elements.indexOf(tail[0]);
    p.elements.splice(at, 0, el);
    return el.id;
  }
  function addGallery(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newGalleryElement();
    p.elements.push(el);
    return el.id;
  }
  function addMap(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newMapElement();
    p.elements.push(el);
    return el.id;
  }
  function addLayer(pageIndex) {
    const p = _items()[pageIndex];
    if (!p) return null;
    const el = newLayerElement();
    p.elements.push(el);
    return el.id;
  }
  function updateElement(pageIndex, id, patch) {
    const el = _items()[pageIndex]?.elements.find((e) => e.id === id);
    if (el) Object.assign(el, patch);
  }
  function removeElement(pageIndex, id) {
    const p = _items()[pageIndex];
    if (!p) return;
    // elemen di dalam Kotak dihapus → Kotak menyusut 1 supaya tidak "menelan" elemen lain di bawahnya
    const owner = groupFlow(p.elements).find((b) => b.box && b.els.some((e) => e.id === id));
    if (owner) owner.box.span = Math.max(0, boxSpan(owner.box) - 1);
    p.elements = p.elements.filter((e) => e.id !== id);
    return owner ? owner.box.id : ""; // pemanggil memakainya untuk membatalkan (undo): span Kotak dikembalikan
  }
  function moveElement(pageIndex, id, dir) {
    const els = _items()[pageIndex]?.elements;
    if (!els) return;
    const i = els.findIndex((e) => e.id === id);
    const to = i + dir;
    if (i < 0 || to < 0 || to >= els.length) return;
    const [e] = els.splice(i, 1);
    els.splice(to, 0, e);
  }

  return {
    pages, ensurePages, mode, setMode,
    setPageIcon, setPageCustomBg, usePageMainBg, usePageCustomBg, removePageCustomBg,
    bgAll, setBgAll, setPageBgFx, addBgSlide, addBgSlides, removeBgSlide,
    addPage, duplicatePage, removePage, movePage, renamePage, setPageBg,
    setPagePanel, setPageVisible, reorderPage,
    addElement, addImage, addButton, addInstagram, addRsvp, addCountdown, addGiftCard, addBox, addGallery, addMap, addLayer, updateElement, removeElement, moveElement
  };
}
