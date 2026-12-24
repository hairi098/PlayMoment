<script setup>
import { filterCss } from "~/utils/photo-filters";
// components/themes/PageGallery.vue
// Galeri foto bergrid (preset kolom). Tiap foto punya bentuk/frame sendiri (frames[i]) atau ikut el.frame.
// Di editor (pick=true) tiap foto bisa diklik satu per satu → emit "slot" (nomor foto) untuk diganti/diatur.
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import {
  ANIM_NAME,
  GALLERY_PRESETS,
  GALLERY_ALIGN_CSS,
  GALLERY_MAX,
  galleryRatio,
  galleryFreeRects,
  galleryFreeHeight,
  freeNextRect,
  safeUrl,
} from "~/utils/page-defaults";

const props = defineProps({
  el: { type: Object, required: true },
  editable: { type: Boolean, default: false }, // true = slot kosong tampil sebagai placeholder
  pick: { type: Boolean, default: false }, // true = tiap foto bisa diklik (editor)
  fill: { type: Boolean, default: false }, // true = 1 foto mengisi penuh kotak induk (dipakai foto biasa & pratinjau)
  demo: { type: Boolean, default: false }, // true = halaman preview tema → galeri yang belum diisi memakai foto contoh
  samples: { type: Array, default: () => [] }, // daftar foto contoh (urut slot) untuk mode demo
  animate: { type: Boolean, default: false }, // true = tampilan tamu: tiap foto muncul bergantian (bukan sekaligus)
  arrange: { type: Number, default: -1 }, // >= 0: susunan bebas diatur langsung di halaman (nomor frame terpilih)
  crop: { type: Number, default: -1 }, // >= 0: frame ini sedang di-crop (geser / cubit foto di dalam frame)
  bar: { type: Boolean, default: false }, // toolbar Salin · Kunci · Hapus pada frame terpilih
  running: { type: Boolean, default: true }, // false = animasi ditahan (halaman belum terlihat)
});
const emit = defineEmits(["slot", "rects", "crop", "crop-open", "act"]);
const isLocked = (i) => !!props.el.locks?.[i];
// toolbar mengikuti sisi frame supaya tidak keluar dari tepi halaman
function barSide(i) {
  const r = freeRects.value[i], mid = r ? r.x + r.w / 2 : 50;
  return mid > 68 ? "end" : mid < 32 ? "start" : "mid";
}

const grid = ref(null);
let drag = null;
const lim = (v, a, b) => Math.round(Math.max(a, Math.min(b, v)) * 10) / 10;
const rad = (d) => (d * Math.PI) / 180;
const tiltOf = (i, f) =>
  f === "polaroid" || f === "tape" ? (i % 2 ? 1.5 : -1.5) : 0;
// sudut tampil frame: hasil putaran sendiri (rot) atau kemiringan bawaan polaroid/tape
const rotOf = (i) => {
  const rc = freeRects.value[i];
  return typeof rc?.rot === "number" ? rc.rot : tiltOf(i, frameOf(i));
};
const rotBadge = ref(null); // { i, deg } selama frame diputar
let wasDrag = false; // sentuhan terakhir menggeser frame (bukan ketukan)
let lastTap = { i: -1, t: 0 };

// mode: "move" (pindah) | "size" (titik tarik sudut/sisi, sx/sy = arah) | "rot" (putar)
function down(e, i, mode = "move", sx = 0, sy = 0) {
  if (props.arrange < 0 || !isFree.value) return;
  if (isLocked(i) && mode !== "crop") return; // frame terkunci: tidak bisa digeser / diubah
  if (props.crop === i && props.arrange === i) return cropDown(e, i);
  // sentuhan pertama pada frame yang belum dipilih hanya MEMILIH (lewat ketukan) → halaman tetap bisa di-scroll
  if (mode === "move" && props.arrange !== i && e.pointerType === "touch")
    return;
  const gb = grid.value?.getBoundingClientRect();
  const r0 = freeRects.value[i];
  if (!gb?.width || !r0) return;
  e.stopPropagation();
  const cb = (
    e.currentTarget.closest?.(".pg-cell") || e.currentTarget
  ).getBoundingClientRect();
  const cx = cb.left + cb.width / 2,
    cy = cb.top + cb.height / 2;
  wasDrag = false;
  drag = {
    i,
    mode,
    sx,
    sy,
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    r: { ...r0 },
    rot0: rotOf(i),
    u: 100 / gb.width,
    moved: false,
    cx,
    cy,
    a0: Math.atan2(e.clientY - cy, e.clientX - cx),
    snapped: false,
  };
  e.currentTarget.setPointerCapture?.(e.pointerId);
  emit("slot", i);
}
// ── Snap & garis bantu (ala Canva): tepi/tengah frame menempel ke tepi/tengah galeri & frame lain ──
const SNAP = 1.6; // jarak tarik-menempel, dalam % lebar galeri
const guides = ref([]); // [{ t: "v" | "h", at }]
function nearest(points, targets) {
  let b = null;
  for (const p of points)
    for (const t of targets) {
      const d = t - p;
      if (Math.abs(d) <= SNAP && (!b || Math.abs(d) < Math.abs(b.d)))
        b = { d, at: t };
    }
  return b;
}
function snapTargets(i, all) {
  const xs = [0, 50, 100],
    ys = [0],
    ws = [];
  all.forEach((o, k) => {
    if (k === i) return;
    xs.push(o.x, o.x + o.w / 2, o.x + o.w);
    ys.push(o.y, o.y + o.h / 2, o.y + o.h);
    ws.push(o.w);
  });
  return { xs, ys, ws };
}
function snapMove(rc, i, all) {
  const { xs, ys } = snapTargets(i, all),
    g = [];
  const bx = nearest([rc.x, rc.x + rc.w / 2, rc.x + rc.w], xs);
  if (bx) {
    rc.x = lim(rc.x + bx.d, 0, 100 - rc.w);
    g.push({ t: "v", at: bx.at });
  }
  const by = nearest([rc.y, rc.y + rc.h / 2, rc.y + rc.h], ys);
  if (by) {
    rc.y = lim(rc.y + by.d, 0, 300);
    g.push({ t: "h", at: by.at });
  }
  return g;
}
function snapSize(rc, i, all, ratio) {
  const { xs, ys, ws } = snapTargets(i, all),
    g = [];
  const w0 = rc.w;
  const bx = nearest([rc.x + rc.w], xs);
  if (bx) {
    rc.w = lim(rc.w + bx.d, 14, 100 - rc.x);
    g.push({ t: "v", at: bx.at });
  } else {
    // ukuran sama dengan frame lain → ditandai dengan garis di kedua sisi
    const same = ws.find((w) => Math.abs(w - rc.w) <= SNAP / 2);
    if (same) {
      rc.w = lim(same, 14, 100 - rc.x);
      g.push({ t: "v", at: rc.x }, { t: "v", at: rc.x + rc.w });
    }
  }
  if (ratio) rc.h = lim(rc.h * (rc.w / w0), 8, 200);
  else {
    const by = nearest([rc.y + rc.h], ys);
    if (by) {
      rc.h = lim(rc.h + by.d, 8, 200);
      g.push({ t: "h", at: by.at });
    }
  }
  return g;
}
function drift(e) {
  const d = drag;
  if (!d || e.pointerId !== d.id) return;
  if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 3) return;
  d.moved = true;
  wasDrag = true;
  const dx = (e.clientX - d.x) * d.u,
    dy = (e.clientY - d.y) * d.u,
    r = d.r;
  const next = freeRects.value.map((c) => ({ ...c }));
  const rc = next[d.i];
  const flat = Math.abs(d.rot0) < 2; // tidak miring → boleh menempel (snap) ke garis bantu
  let g = [];
  if (d.mode === "move") {
    Object.assign(rc, {
      x: lim(r.x + dx, 0, 100 - r.w),
      y: lim(r.y + dy, 0, 300),
    });
    if (flat) g = snapMove(rc, d.i, next);
  } else if (d.mode === "rot") {
    let deg =
      d.rot0 +
      ((Math.atan2(e.clientY - d.cy, e.clientX - d.cx) - d.a0) * 180) / Math.PI;
    deg = ((((deg + 180) % 360) + 360) % 360) - 180;
    const t = Math.round(deg / 45) * 45; // menempel ke 0° / 45° / 90° … kalau dekat
    const snapped = !e.altKey && Math.abs(deg - t) <= 4;
    if (snapped) deg = t;
    if (snapped && !d.snapped) navigator.vibrate?.(8);
    d.snapped = snapped;
    rc.rot = Math.round(deg * 10) / 10;
    rotBadge.value = { i: d.i, deg: rc.rot };
  } else {
    // ubah ukuran: selisih geser diputar balik ke sumbu frame, titik di seberang handle tetap diam
    const th = rad(d.rot0),
      c = Math.cos(th),
      s = Math.sin(th);
    const ldx = dx * c + dy * s,
      ldy = -dx * s + dy * c;
    const ratio = !!galleryRatio(frameOf(d.i));
    const maxW = flat ? (d.sx < 0 ? r.x + r.w : 100 - r.x) : 100;
    const maxH = flat ? (d.sy < 0 ? r.y + r.h : 200) : 200;
    let w = r.w,
      h = r.h;
    if (d.sx && d.sy) {
      // sudut: skala proporsional
      const s0 = ((r.w + d.sx * ldx) / r.w + (r.h + d.sy * ldy) / r.h) / 2;
      const smin = Math.max(14 / r.w, 8 / r.h);
      const smax = Math.max(smin, Math.min(maxW / r.w, maxH / r.h));
      const k = Math.min(smax, Math.max(smin, s0));
      w = r.w * k;
      h = r.h * k;
    } else if (d.sx)
      w = Math.min(Math.max(14, maxW), Math.max(14, r.w + d.sx * ldx));
    else if (d.sy)
      h = Math.min(Math.max(8, maxH), Math.max(8, r.h + d.sy * ldy));
    const dw = w - r.w,
      dh = h - r.h;
    const cx = r.x + r.w / 2 + (c * d.sx * dw - s * d.sy * dh) / 2;
    const cy = r.y + r.h / 2 + (s * d.sx * dw + c * d.sy * dh) / 2;
    rc.w = lim(w, 14, 100);
    rc.h = lim(h, 8, 200);
    rc.x = lim(cx - rc.w / 2, 0, 100 - rc.w);
    rc.y = lim(cy - rc.h / 2, 0, 300);
    if (flat && d.sx >= 0 && d.sy >= 0) g = snapSize(rc, d.i, next, ratio);
  }
  guides.value = e.altKey ? [] : g;
  emit("rects", next);
}
function up() {
  if (drag) wasDrag = drag.moved;
  drag = null;
  guides.value = [];
  rotBadge.value = null;
}
// ── Crop foto di dalam frame: geser = atur posisi, cubit (2 jari) / scroll = perbesar ──
const cp = new Map(); // pointerId → { x, y }
let cropS = null;
const pct = (v) => Math.round(Math.min(100, Math.max(0, v)));
const parts = (i) => {
  const cell = grid.value?.querySelector(`.pg-cell[data-i="${i}"]`);
  return {
    cell,
    box: cell?.querySelector(".pg-in"),
    img: cell?.querySelector(".pg-in img"),
  };
};
function cropEmit(i, fx, fy, zoom) {
  emit("crop", {
    i,
    focus: fx === 50 && fy === 50 ? "" : `${fx}% ${fy}%`,
    zoom: zoom > 1.001 ? Math.round(zoom * 100) / 100 : 0,
  });
}
function cropDown(e, i) {
  e.stopPropagation();
  const { cell, box, img } = parts(i);
  if (!cell || !box || !img?.naturalWidth) return;
  try {
    cell.setPointerCapture(e.pointerId);
  } catch (_) {
    /* abaikan */
  }
  cp.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const c = cells.value[i];
  if (cp.size === 1) {
    const m = /^(\d{1,3})% (\d{1,3})%$/.exec(c.pos || "");
    const gb = grid.value.getBoundingClientRect();
    cropS = {
      i,
      nw: img.naturalWidth,
      nh: img.naturalHeight,
      bw: box.offsetWidth,
      bh: box.offsetHeight,
      k: gb.width / (grid.value.offsetWidth || gb.width) || 1,
      th: rad(rotOf(i)),
      sx: e.clientX,
      sy: e.clientY,
      fx0: m ? +m[1] : 50,
      fy0: m ? +m[2] : 50,
      fx: m ? +m[1] : 50,
      fy: m ? +m[2] : 50,
      zoom: c.zoom,
      z0: c.zoom,
      dist0: 0,
    };
    emit("crop", { i, start: true });
  } else if (cropS && cp.size === 2) {
    const [a, b] = [...cp.values()];
    cropS.dist0 = Math.hypot(a.x - b.x, a.y - b.y);
    cropS.z0 = cropS.zoom;
  }
}
function cropMove(e) {
  const S = cropS;
  if (!S || !cp.has(e.pointerId)) return;
  cp.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (cp.size >= 2 && S.dist0 > 0) {
    // cubit → zoom
    const [a, b] = [...cp.values()];
    S.zoom = Math.min(
      3,
      Math.max(1, S.z0 * (Math.hypot(a.x - b.x, a.y - b.y) / S.dist0)),
    );
  } else if (cp.size === 1) {
    // geser → posisi foto (diputar balik kalau frame miring)
    const ddx = e.clientX - S.sx,
      ddy = e.clientY - S.sy,
      c = Math.cos(S.th),
      s = Math.sin(S.th);
    const ldx = (ddx * c + ddy * s) / S.k,
      ldy = (-ddx * s + ddy * c) / S.k;
    const sc = Math.max(S.bw / S.nw, S.bh / S.nh);
    const ox = S.nw * sc * S.zoom - S.bw,
      oy = S.nh * sc * S.zoom - S.bh;
    if (ox > 0.5) S.fx = pct(S.fx0 - (ldx / ox) * 100);
    if (oy > 0.5) S.fy = pct(S.fy0 - (ldy / oy) * 100);
  }
  cropEmit(S.i, S.fx, S.fy, S.zoom);
}
function cropUp(e) {
  cp.delete(e.pointerId);
  const S = cropS;
  if (!S) return;
  if (!cp.size) {
    cropS = null;
    return;
  }
  const [p] = [...cp.values()]; // sisa satu jari → lanjut geser dari titik ini
  Object.assign(S, { sx: p.x, sy: p.y, fx0: S.fx, fy0: S.fy, dist0: 0 });
}
function onWheel(e, i) {
  if (props.crop !== i || props.arrange !== i) return;
  e.preventDefault();
  const c = cells.value[i];
  const m = /^(\d{1,3})% (\d{1,3})%$/.exec(c.pos || "");
  cropEmit(
    i,
    m ? +m[1] : 50,
    m ? +m[2] : 50,
    Math.min(3, Math.max(1, c.zoom - e.deltaY * 0.002)),
  );
}
const isSel = (i) => isFree.value && props.arrange === i;
const isCrop = (i) => isSel(i) && props.crop === i;
// titik tarik: sudut = skala proporsional; sisi = melebar / meninggi (hanya frame yang bebas rasio dan cukup besar)
const CORNERS = [
  { k: "nw", sx: -1, sy: -1 },
  { k: "ne", sx: 1, sy: -1 },
  { k: "se", sx: 1, sy: 1 },
  { k: "sw", sx: -1, sy: 1 },
];
const EDGES = [
  { k: "n", sx: 0, sy: -1 },
  { k: "e", sx: 1, sy: 0 },
  { k: "s", sx: 0, sy: 1 },
  { k: "w", sx: -1, sy: 0 },
];
const handlesOf = (c) => {
  const r = freeRects.value[c.i];
  return c.fixed || !r || r.w < 24 || r.h < 16
    ? CORNERS
    : [...CORNERS, ...EDGES];
};
// tombol putar & pindah di bawah frame; kalau frame mepet dasar halaman pindah ke atas
const flipUp = (i) => {
  const r = freeRects.value[i];
  return !!r && rotOf(i) === 0 && r.y + r.h > freeH.value - 14;
};
const onMove = (e) => (cropS ? cropMove(e) : drift(e));
const onUp = (e) => (cropS ? cropUp(e) : up(e));

const guideStyle = (g) =>
  g.t === "v"
    ? { left: `${g.at}%` }
    : { top: `${(g.at / freeH.value) * 100}%` };

const preset = computed(
  () =>
    GALLERY_PRESETS.find((p) => p.value === props.el.preset) ||
    GALLERY_PRESETS[0],
);
// Mode "Bebas": tiap frame diletakkan sendiri (x, y, w, h dalam 1% lebar galeri); di editor ada tile "+" untuk menambah frame
const isFree = computed(() => props.el.preset === "free");
const freeRects = computed(() =>
  isFree.value ? galleryFreeRects(props.el) : [],
);
const showAdd = computed(
  () => isFree.value && props.pick && freeRects.value.length < GALLERY_MAX,
);
const addRect = computed(() =>
  showAdd.value ? freeNextRect(freeRects.value) : null,
);
const freeH = computed(() =>
  galleryFreeHeight(
    addRect.value ? [...freeRects.value, addRect.value] : freeRects.value,
  ),
);
const freeGridStyle = computed(() => ({
  display: "block",
  position: "relative",
  height: 0,
  paddingBottom: `${freeH.value}%`,
}));
const freePos = (r) => ({
  position: "absolute",
  left: `${r.x}%`,
  top: `${(r.y / freeH.value) * 100}%`,
  width: `${r.w}%`,
  height: `${(r.h / freeH.value) * 100}%`,
});
const addStyle = computed(() =>
  addRect.value ? freePos(addRect.value) : null,
);
const gridStyle = computed(() =>
  props.fill
    ? { gridTemplateColumns: "1fr", gridAutoRows: "1fr", height: "100%" }
    : {
        gridTemplateColumns: `repeat(${preset.value.cols}, 1fr)`,
        gridAutoRows: `${preset.value.u}px`,
      },
);
const frameOf = (i) => props.el.frames?.[i] || props.el.frame || "round";
// Galeri yang SAMA SEKALI belum diisi tidak boleh tampil kosong:
//  - preview tema (demo) → memakai foto contoh;
//  - selain itu → kotak placeholder abu-abu (tata letak tetap terlihat).
// Galeri yang sebagian terisi: slot kosong tetap disembunyikan dari tamu.
const allEmpty = computed(
  () => !(props.el.photos || []).some((p) => safeUrl(p)),
);
const animOn = computed(
  () => props.animate && props.el.anim && ANIM_NAME.test(props.el.anim),
);
// sudut frame: hasil putaran sendiri (mode bebas) atau kemiringan bawaan polaroid/tape
const rotDeg = (d, i, f) =>
  isFree.value && typeof d[0]?.rot === "number" ? d[0].rot : tiltOf(i, f);
const cells = computed(() => {
  let k = 0; // urutan foto yang tampil → jeda muncul bergantian per foto
  return (
    isFree.value ? freeRects.value.map((rc) => [rc]) : preset.value.cells
  ).map((d, i) => {
    const [c, cs, r, rs] = isFree.value ? [] : d;
    const f = frameOf(i);
    const src =
      safeUrl(props.el.photos?.[i]) ||
      (props.demo && allEmpty.value ? safeUrl(props.samples?.[i]) : "");
    const order = src ? k++ : k;
    const ratio = props.fill || isFree.value ? null : galleryRatio(f);
    const al = GALLERY_ALIGN_CSS[props.el.align] || GALLERY_ALIGN_CSS.c;
    const fc = String(props.el.focus?.[i] || "");
    return {
      i,
      f,
      src,
      ratio: !!ratio,
      fixed: !!galleryRatio(f), // frame berukuran tetap → hanya bisa diskala proporsional
      pos: /^\d{1,3}% \d{1,3}%$/.test(fc) ? fc : "",
      zoom: Math.min(3, Math.max(1, Number(props.el.zoom?.[i]) || 1)), // potong/perbesar foto (1 = normal)
      animCls: animOn.value
        ? ["animate__animated", `animate__${props.el.anim}`]
        : [],
      style: {
        ...(isFree.value
          ? freePos(d[0])
          : { gridColumn: `${c} / span ${cs}`, gridRow: `${r} / span ${rs}` }),
        ...(ratio
          ? {
              "--rw": ratio[0],
              "--rh": ratio[1],
              alignItems: al[0],
              justifyContent: al[1],
            }
          : {}),
        ...(rotDeg(d, i, f) ? { rotate: `${rotDeg(d, i, f)}deg` } : {}), // properti `rotate` terpisah dari transform → tidak hilang oleh animasi masuk
        ...(animOn.value
          ? {
              animationDelay: `${(Number(props.el.delay) || 0) + order * 0.4}s`,
              "--animate-duration": `${Number(props.el.dur) || 1.4}s`,
              animationPlayState: props.running ? "running" : "paused",
            }
          : {}),
      },
    };
  });
});

// posisi foto + zoom: titik fokus (x% y%) tetap di tempatnya saat diperbesar, jadi foto selalu memenuhi frame
const imgStyle = (c) => {
  if (!c.pos && c.zoom <= 1) return null;
  return {
    objectPosition: c.pos || undefined,
    ...(c.zoom > 1
      ? { transform: `scale(${c.zoom})`, transformOrigin: c.pos || "50% 50%" }
      : {}),
  };
};
// ── Pratinjau foto (lightbox): hanya galeri di tampilan tamu. Klik foto → muncul besar, geser/scroll ke samping untuk foto berikutnya.
const canView = computed(() => !props.pick && !props.editable && !props.fill);
const filled = computed(() => cells.value.filter((c) => c.src));
const lbOpen = ref(false);
const lbIdx = ref(0);
const lbBox = ref(null);
async function openAt(k) {
  lbIdx.value = k;
  lbOpen.value = true;
  await nextTick();
  const b = lbBox.value;
  if (b) b.scrollLeft = k * b.clientWidth;
}
function onLbScroll() {
  const b = lbBox.value;
  if (b && b.clientWidth)
    lbIdx.value = Math.round(b.scrollLeft / b.clientWidth);
}
function lbGo(d) {
  const b = lbBox.value;
  if (!b) return;
  const n = Math.min(filled.value.length - 1, Math.max(0, lbIdx.value + d));
  b.scrollTo({ left: n * b.clientWidth, behavior: "smooth" });
}
function lbKey(e) {
  if (e.key === "Escape") lbOpen.value = false;
  else if (e.key === "ArrowRight") lbGo(1);
  else if (e.key === "ArrowLeft") lbGo(-1);
}
watch(lbOpen, (v) => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = v ? "hidden" : "";
  if (v) window.addEventListener("keydown", lbKey);
  else window.removeEventListener("keydown", lbKey);
});
onBeforeUnmount(() => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = "";
  window.removeEventListener("keydown", lbKey);
});
function onCell(i, e) {
  if (props.pick) {
    e.stopPropagation();
    if (props.arrange >= 0 && i < freeRects.value.length) {
      if (props.crop === i) return;
      if (props.arrange !== i) {
        lastTap = { i: -1, t: 0 };
        emit("slot", i);
        return;
      } // ketuk frame lain → pilih
      const now = Date.now(); // ketuk 2× pada frame terpilih → mode crop
      if (!wasDrag && lastTap.i === i && now - lastTap.t < 350) {
        lastTap = { i: -1, t: 0 };
        emit("crop-open", i);
      } else lastTap = { i, t: wasDrag ? 0 : now };
      return;
    }
    emit("slot", i);
    return;
  }
  if (!canView.value) return;
  const k = filled.value.findIndex((c) => c.i === i);
  if (k < 0) return;
  e.stopPropagation();
  openAt(k);
}
</script>

<template>
  <div ref="grid" class="pg-grid" :style="isFree ? freeGridStyle : gridStyle">
    <div
      v-for="c in cells"
      :key="c.i"
      class="pg-cell"
      :class="[
        `f-${c.f}`,
        c.animCls,
        {
          'fr-ratio': c.ratio,
          hide: !c.src && !editable && !allEmpty,
          pick,
          view: canView && c.src,
          sel: isSel(c.i),
          cropping: isCrop(c.i),
          flip: flipUp(c.i),
        },
      ]"
      :style="c.style"
      :data-i="c.i"
      :role="pick || (canView && c.src) ? 'button' : undefined"
      :aria-label="
        pick
          ? `Foto ${c.i + 1}: ketuk untuk mengganti`
          : canView && c.src
            ? `Lihat foto ${c.i + 1}`
            : undefined
      "
      @click="onCell(c.i, $event)"
      @pointerdown="down($event, c.i)"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @wheel="onWheel($event, c.i)"
    >
      <template v-if="isSel(c.i)">
        <span
          class="pg-sel"
          :class="{ crop: isCrop(c.i) }"
          aria-hidden="true"
        />
        <template v-if="!isCrop(c.i)">
          <span
            v-if="!isLocked(c.i)"
            class="pg-hs"
          ><span
            v-for="h in handlesOf(c)"
            :key="h.k"
            class="pg-h"
            :class="`h-${h.k}`"
            role="button"
            :aria-label="
              h.sx && h.sy
                ? 'Tarik untuk ubah ukuran'
                : 'Tarik untuk ubah lebar / tinggi'
            "
            @pointerdown.stop.prevent="down($event, c.i, 'size', h.sx, h.sy)"
            ><i
          /></span>
          </span>
          <span v-if="bar || !isLocked(c.i)" class="pg-bar" :class="barSide(c.i)" @click.stop @pointerdown.stop>
            <span v-if="!isLocked(c.i)" class="pg-btn rot" role="button" aria-label="Tahan & putar frame" @pointerdown.stop.prevent="down($event, c.i, 'rot')">
              <UIcon name="i-lucide-rotate-cw" />
            </span>
            <template v-if="bar">
              <button type="button" class="pg-btn" aria-label="Salin foto" @click.stop="emit('act', 'copy')"><UIcon name="i-lucide-copy" /></button>
              <button type="button" class="pg-btn" :class="{ on: isLocked(c.i) }" :aria-label="isLocked(c.i) ? 'Buka kunci' : 'Kunci foto'" @click.stop="emit('act', 'lock')"><UIcon :name="isLocked(c.i) ? 'i-lucide-lock' : 'i-lucide-lock-open'" /></button>
              <button type="button" class="pg-btn del" aria-label="Hapus foto" @click.stop="emit('act', 'delete')"><UIcon name="i-lucide-trash-2" /></button>
            </template>
          </span>
          <span
            v-if="rotBadge && rotBadge.i === c.i"
            class="pg-rotbadge"
            aria-hidden="true"
            >{{ Math.round(rotBadge.deg) }}°</span
          >
        </template>
        <span v-else class="pg-crophint" aria-hidden="true"
          >Geser &amp; cubit foto</span
        >
      </template>
      <span v-if="arrange >= 0 && isFree" class="pg-num" aria-hidden="true">{{
        c.i + 1
      }}</span>
      <div class="pg-in" :style="el.fade?.[c.i] ? { opacity: 1 - el.fade[c.i] } : null">
        <img
          v-if="c.src"
          :src="c.src"
          :style="[imgStyle(c), el.flips?.[c.i] || el.flipsV?.[c.i] ? { scale: `${el.flips?.[c.i] ? -1 : 1} ${el.flipsV?.[c.i] ? -1 : 1}` } : null, { filter: filterCss(el.filters?.[c.i]) || undefined }]"
          alt=""
          draggable="false"
          loading="lazy"
          @error="$event.target.style.visibility = 'hidden'"
        />
        <svg
          v-else
          class="pg-ph"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="9" cy="9" r="1.8" />
          <path d="m21 15-4.5-4.5L8 19" />
        </svg>
        <span v-if="pick" class="pg-edit" aria-hidden="true">{{
          c.src ? "Ganti" : "+ Foto"
        }}</span>
      </div>
    </div>

    <i
      v-for="(g, k) in guides"
      :key="`g${k}`"
      class="pg-guide"
      :class="g.t"
      :style="guideStyle(g)"
      aria-hidden="true"
    />
    <div
      v-if="showAdd"
      class="pg-cell pg-add"
      :style="addStyle"
      role="button"
      aria-label="Tambah frame foto"
      @click.stop="emit('slot', freeRects.length)"
    >
      <span>+</span>
    </div>

    <Teleport to="body">
      <div
        v-if="lbOpen"
        class="pg-lb"
        role="dialog"
        aria-modal="true"
        aria-label="Pratinjau foto"
        @click.self="lbOpen = false"
      >
        <button
          type="button"
          class="pg-lb-x"
          aria-label="Tutup"
          @click="lbOpen = false"
        >
          &times;
        </button>
        <div
          ref="lbBox"
          class="pg-lb-track"
          @scroll.passive="onLbScroll"
          @click.self="lbOpen = false"
        >
          <div
            v-for="c in filled"
            :key="c.i"
            class="pg-lb-slide"
            @click.self="lbOpen = false"
          >
            <img :src="c.src" alt="" draggable="false" />
          </div>
        </div>
        <button
          v-if="lbIdx > 0"
          type="button"
          class="pg-lb-nav prev"
          aria-label="Foto sebelumnya"
          @click="lbGo(-1)"
        >
          &#8249;
        </button>
        <button
          v-if="lbIdx < filled.length - 1"
          type="button"
          class="pg-lb-nav next"
          aria-label="Foto berikutnya"
          @click="lbGo(1)"
        >
          &#8250;
        </button>
        <div class="pg-lb-count">{{ lbIdx + 1 }} / {{ filled.length }}</div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pg-grid {
  display: grid;
  gap: 6px;
  width: 100%;
}
.pg-cell {
  position: relative;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
}
.pg-cell.hide {
  visibility: hidden;
}
.pg-add {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px dashed #7ecec4;
  border-radius: 12px;
  background: rgba(126, 206, 196, 0.14);
  color: #0f766e;
  font: 700 26px/1 sans-serif;
  cursor: pointer;
}
.pg-cell.pick {
  cursor: pointer;
}
.pg-cell.view {
  cursor: zoom-in;
}
.pg-in {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #d3dce0;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pg-in img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.pg-ph {
  width: 34%;
  max-width: 44px;
  height: auto;
}
/* label kecil di tiap foto (hanya editor) → jelas bahwa foto ini bisa diklik satu per satu */
.pg-edit {
  position: absolute;
  left: 50%;
  bottom: 6px;
  transform: translateX(-50%);
  font: 600 10px sans-serif;
  color: #fff;
  background: rgba(126, 206, 196, 0.92);
  border-radius: 999px;
  padding: 3px 8px;
  white-space: nowrap;
  pointer-events: none;
}
.pg-cell.pick:hover .pg-in {
  outline: 2px solid rgba(47, 198, 218, 0.95);
  outline-offset: -2px;
}

/* ── frame berukuran tetap (potret / lanskap / persegi / lebar / tinggi): muat penuh di dalam kotak layout, posisi mengikuti el.align ── */
.pg-cell.fr-ratio {
  display: flex;
  container-type: size;
}
.pg-cell.fr-ratio .pg-in {
  flex: none;
  width: min(100cqw, calc(100cqh * var(--rw) / var(--rh)));
  height: min(100cqh, calc(100cqw * var(--rh) / var(--rw)));
  border-radius: 10px;
}
@supports not (width: 1cqw) {
  .pg-cell.fr-ratio .pg-in {
    width: 100%;
    height: 100%;
  }
}
/* ── bentuk / frame ── */
.f-rect .pg-in {
  border-radius: 0;
}
.f-round .pg-in {
  border-radius: 12px;
}
.f-squircle .pg-in {
  border-radius: 28px;
}
.f-arch .pg-in {
  border-radius: 999px 999px 4px 4px;
}
.f-oval .pg-in {
  border-radius: 50%;
}
.f-pill .pg-in {
  border-radius: 999px;
}
.f-leaf .pg-in {
  border-radius: 100% 0 100% 0;
}
.f-blob .pg-in {
  border-radius: 58% 42% 55% 45% / 48% 58% 42% 52%;
}
.f-hex .pg-in {
  clip-path: polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%);
}
.f-heart .pg-in {
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3.2 1.7-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z'/%3E%3C/svg%3E")
    center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3.2 1.7-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z'/%3E%3C/svg%3E")
    center / contain no-repeat;
}
.f-archdown .pg-in {
  border-radius: 4px 4px 999px 999px;
}
.f-diamond .pg-in {
  clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
}
.f-octagon .pg-in {
  clip-path: polygon(
    30% 0,
    70% 0,
    100% 30%,
    100% 70%,
    70% 100%,
    30% 100%,
    0 70%,
    0 30%
  );
}
.f-pentagon .pg-in {
  clip-path: polygon(50% 0, 100% 38%, 82% 100%, 18% 100%, 0 38%);
}
.f-star .pg-in {
  clip-path: polygon(
    50% 2%,
    61% 36%,
    98% 36%,
    68% 57%,
    79% 92%,
    50% 71%,
    21% 92%,
    32% 57%,
    2% 36%,
    39% 36%
  );
}
.f-flower .pg-in {
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='5.5'/%3E%3Ccircle cx='18.2' cy='12' r='4.2'/%3E%3Ccircle cx='15.1' cy='17.4' r='4.2'/%3E%3Ccircle cx='8.9' cy='17.4' r='4.2'/%3E%3Ccircle cx='5.8' cy='12' r='4.2'/%3E%3Ccircle cx='8.9' cy='6.6' r='4.2'/%3E%3Ccircle cx='15.1' cy='6.6' r='4.2'/%3E%3C/svg%3E")
    center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='5.5'/%3E%3Ccircle cx='18.2' cy='12' r='4.2'/%3E%3Ccircle cx='15.1' cy='17.4' r='4.2'/%3E%3Ccircle cx='8.9' cy='17.4' r='4.2'/%3E%3Ccircle cx='5.8' cy='12' r='4.2'/%3E%3Ccircle cx='8.9' cy='6.6' r='4.2'/%3E%3Ccircle cx='15.1' cy='6.6' r='4.2'/%3E%3C/svg%3E")
    center / contain no-repeat;
}
.f-drop .pg-in {
  border-radius: 50% 50% 50% 0;
}
.f-leaf2 .pg-in {
  border-radius: 0 100% 0 100%;
}
.f-cut .pg-in {
  clip-path: polygon(0 0, 86% 0, 100% 14%, 100% 100%, 14% 100%, 0 86%);
}
.f-goldoval {
  padding: 3px;
  background: linear-gradient(
    135deg,
    #e9dcc0,
    #b99a5b 30%,
    #f3ead3 55%,
    #a98547 80%,
    #e4d3a8
  );
  border-radius: 50%;
}
.f-goldoval .pg-in {
  border-radius: 50%;
}
.f-doubleround {
  padding: 4px;
  border: 1.5px solid #b76b78;
  border-radius: 50%;
}
.f-doubleround .pg-in {
  border-radius: 50%;
}
.f-shadowround {
  background: #fff;
  padding: 4px;
  border-radius: 50%;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.2);
}
.f-shadowround .pg-in {
  border-radius: 50%;
}
.f-whiteb {
  background: #fff;
  padding: 9px;
  border-radius: 3px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
}
.f-whiteb .pg-in {
  border-radius: 1px;
}
.f-polaroid,
.f-tape {
  background: #fff;
  padding: 5px 5px 20px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.22);
}
.f-polaroid .pg-in,
.f-tape .pg-in {
  border-radius: 1px;
}
.f-tape::before {
  content: "";
  position: absolute;
  top: -7px;
  left: 50%;
  width: 42px;
  height: 14px;
  margin-left: -21px;
  background: rgba(240, 222, 170, 0.88);
  transform: rotate(-3deg);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  z-index: 1;
}
.f-gold {
  padding: 3px;
  background: linear-gradient(
    135deg,
    #e9dcc0,
    #b99a5b 30%,
    #f3ead3 55%,
    #a98547 80%,
    #e4d3a8
  );
  border-radius: 5px;
}
.f-gold .pg-in {
  border-radius: 2px;
}
.f-double {
  padding: 4px;
  border: 1.5px solid #b76b78;
  border-radius: 6px;
}
.f-double .pg-in {
  border-radius: 3px;
}
.f-shadow {
  background: #fff;
  padding: 4px;
  border-radius: 8px;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.2);
}
.f-shadow .pg-in {
  border-radius: 5px;
}
/* pratinjau foto (lightbox) */
.pg-lb {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(10, 10, 12, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pg-lb-in 0.25s ease-out;
}
@keyframes pg-lb-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.pg-lb-track {
  position: absolute;
  inset: 0;
  display: flex;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}
.pg-lb-track::-webkit-scrollbar {
  display: none;
}
.pg-lb-slide {
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  scroll-snap-align: center;
  scroll-snap-stop: always;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 56px 12px;
  box-sizing: border-box;
}
.pg-lb-slide img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
  user-select: none;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}
.pg-lb-x {
  position: absolute;
  top: 10px;
  right: 14px;
  z-index: 2;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 26px;
  line-height: 1;
  cursor: pointer;
}
.pg-lb-nav {
  position: absolute;
  top: 50%;
  z-index: 2;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
}
.pg-lb-nav.prev {
  left: 10px;
}
.pg-lb-nav.next {
  right: 10px;
}
.pg-lb-count {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  color: #fff;
  font: 600 13px sans-serif;
  background: rgba(0, 0, 0, 0.45);
  border-radius: 999px;
  padding: 4px 12px;
}
/* ── Mode atur susunan (bebas): pilihan ala Canva — bingkai ungu, titik sudut & sisi, putar (kiri bawah), pindah (kanan bawah) ── */
.pg-grid:has(.pg-num) .pg-cell:not(.pg-add):not(.sel) .pg-in {
  outline: 1px dashed rgba(109, 40, 217, 0.4);
  outline-offset: -1px;
}
.pg-grid:has(.pg-num) .pg-cell:not(.sel):not(.pg-add) {
  touch-action: pan-y;
} /* frame belum dipilih: sentuhan tetap men-scroll halaman */
.pg-cell.sel {
  z-index: 5;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}
.pg-cell.sel:not(.cropping) {
  cursor: move;
}
.pg-cell.sel .pg-in {
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.22);
}
.pg-sel {
  position: absolute;
  inset: -1px;
  border: 2px solid #7c3aed;
  border-radius: 2px;
  pointer-events: none;
  z-index: 4;
}
.pg-sel.crop {
  border-style: dashed;
}
/* titik tarik: tampilan bulat kecil, area sentuh 40px */
.pg-h {
  position: absolute;
  z-index: 6;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%);
  touch-action: none;
}
.pg-h i {
  display: block;
  width: 17px;
  height: 17px;
  box-sizing: border-box;
  border-radius: 50%;
  background: #fff;
  border: 2px solid #c7cbd4;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
.h-n i,
.h-s i {
  width: 30px;
  height: 11px;
  border-radius: 999px;
}
.h-e i,
.h-w i {
  width: 11px;
  height: 30px;
  border-radius: 999px;
}
.h-nw {
  left: 0;
  top: 0;
  cursor: nwse-resize;
}
.h-se {
  left: 100%;
  top: 100%;
  cursor: nwse-resize;
}
.h-ne {
  left: 100%;
  top: 0;
  cursor: nesw-resize;
}
.h-sw {
  left: 0;
  top: 100%;
  cursor: nesw-resize;
}
.h-n {
  left: 50%;
  top: 0;
  cursor: ns-resize;
}
.h-s {
  left: 50%;
  top: 100%;
  cursor: ns-resize;
}
.h-e {
  left: 100%;
  top: 50%;
  cursor: ew-resize;
}
.h-w {
  left: 0;
  top: 50%;
  cursor: ew-resize;
}
/* toolbar frame terpilih */
.pg-hs { display: contents; }
.pg-bar { position: absolute; z-index: 7; top: calc(100% + 18px); display: flex; gap: 2px; padding: 3px; border-radius: 12px; background: #fff; box-shadow: 0 3px 14px rgba(15, 23, 42, .24); }
.pg-bar.mid { left: 50%; transform: translateX(-50%); }
.pg-bar.start { left: 0; }
.pg-bar.end { right: 0; }
.pg-cell.flip .pg-bar { top: auto; bottom: calc(100% + 18px); }
.pg-btn { width: 34px; height: 34px; flex: none; display: flex; align-items: center; justify-content: center; padding: 0; border: 0; border-radius: 9px; background: transparent; color: #1f2937; font-size: 17px; touch-action: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.pg-btn:active, .pg-btn.on { background: #ede9fe; color: #6d28d9; }
.pg-btn.del { color: #dc2626; }
.pg-btn.rot { cursor: grab; }
.pg-rotbadge {
  position: absolute;
  z-index: 8;
  left: 50%;
  top: -34px;
  transform: translateX(-50%);
  padding: 3px 10px;
  border-radius: 999px;
  background: #1f2937;
  color: #fff;
  font: 700 12px/1.4 sans-serif;
  white-space: nowrap;
  pointer-events: none;
}
.pg-crophint {
  position: absolute;
  z-index: 8;
  left: 50%;
  bottom: 8px;
  transform: translateX(-50%);
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(31, 41, 55, 0.78);
  color: #fff;
  font: 600 11px/1.4 sans-serif;
  white-space: nowrap;
  pointer-events: none;
}
.pg-cell.cropping {
  cursor: grab;
}
.pg-cell.cropping:active {
  cursor: grabbing;
}
.pg-num {
  position: absolute;
  top: 5px;
  left: 5px;
  z-index: 4;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  color: #fff;
  font: 700 11px/20px sans-serif;
  text-align: center;
  pointer-events: none;
}
.pg-cell.sel .pg-num {
  background: #7c3aed;
}
.pg-guide {
  position: absolute;
  z-index: 6;
  pointer-events: none;
  background: #ec4899;
}
.pg-guide.v {
  top: 0;
  bottom: 0;
  width: 1px;
  margin-left: -0.5px;
}
.pg-guide.h {
  left: 0;
  right: 0;
  height: 1px;
  margin-top: -0.5px;
}
</style>
