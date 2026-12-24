<script setup>
// components/editor/ElementHandles.vue
// Penanda elemen terpilih ala Canva: bingkai, bar kecil di atas (Duplikat · Hapus) dan tombol Geser (✥) di bawah.
// Dipasang sebagai ANAK dari pembungkus halaman yang `position: relative` & TIDAK di-scale; mencari elemen lewat [data-eid].
// Geser: posisi elemen disimpan sebagai offset dx/dy (px koordinat halaman, dipakai lewat CSS `translate`) → tampil sama di semua layar.
// Ubah ukuran (semua elemen kecuali galeri & dekorasi): 4 titik di sudut = perbesar/perkecil proporsional (huruf ikut), garis di tepi = tarik lebar atau tinggi saja (dilonjongkan; teks hanya lebar karena tingginya mengikuti isi).
// Sisi/sudut yang berlawanan tetap diam saat ditarik (seperti Canva). Ukuran disimpan di el.bw / el.bh (foto: w/h, peta: h) → tampilan tamu identik.
// Putar: tombol ⟳ (menempel ke 0° / 45° / 90°; tidak untuk peta, RSVP, kartu gift).
// Geser ala editor profesional: smart guides — menempel (snap) ke tengah/tepi halaman DAN ke tepi/tengah elemen lain, garis bantu magenta horizontal + vertikal, getar halus saat menempel.
// Saat menyeret/ubah ukuran/putar: tombol & bar disembunyikan sementara (tidak menutupi), dan muncul label langsung (ukuran "W × H" / sudut "45°").
// Kunci: tombol gembok di bar → el.locked = true: tidak bisa digeser / diubah ukuran / diputar (bingkai putus-putus + lencana gembok); buka kunci lewat tombol yang sama.
// Putar: tahan Shift = kelipatan 15°. Papan ketik: tombol panah = geser 1px, Shift+panah = 10px.
// Saat menyeret hanya style DOM yang diubah (ringan); nilai ditulis ke data SEKALI saat jari dilepas (autosave tidak dipicu berulang).
import {
  ref,
  onMounted,
  onBeforeUnmount,
  watch,
  computed,
  nextTick,
} from "vue";

const props = defineProps({
  id: { type: String, required: true },
  scale: { type: Number, default: 1 },
  actions: { type: Boolean, default: true }, // false = hanya tombol geser
  el: { type: Object, default: null }, // data elemen → dipakai untuk ubah ukuran & putar (tanpa ini hanya geser)
  transform: { type: Boolean, default: true }, // false = sembunyikan titik ukuran & tombol putar (mis. saat mengetik)
  anyDrag: { type: Boolean, default: false }, // true = elemen lain di halaman juga bisa langsung diseret (seperti frame galeri); setelah dilepas elemen itu jadi terpilih (emit select)
  bodyDrag: { type: Boolean, default: true }, // true = elemen terpilih juga bisa diseret langsung (tidak hanya lewat tombol ✥)
  tick: { type: [Number, String], default: 0 }, // ubah nilainya untuk memaksa hitung ulang posisi
});
const emit = defineEmits(["move", "duplicate", "delete", "select"]);

const root = ref(null);
const box = ref(null);
const radius = ref("6px"); // bentuk bingkai pilihan = bentuk elemen (lengkung/oval/lingkaran tidak berubah jadi kotak)
const foreign = ref(false); // sedang menyeret elemen yang bukan elemen terpilih
const offset = ref(false); // elemen sedang bergeser dari posisi aslinya → tampilkan tombol "Kembalikan posisi"
const guides = ref([]); // garis bantu (smart guides) saat menyeret: [{ o: "v"|"h", style }] (px di dalam pembungkus)
const pos = ref(""); // label posisi "x, y" (px halaman) saat menggeser
const act = ref(""); // aksi yang sedang berjalan: "move" | "rs" | "rt" | "" → sembunyikan kontrol lain & tampilkan label
let cont = null;
let timer = null;
let raf = 0;
let drag = null;

function targets(id = props.id) {
  const w = cont?.querySelector(
    `[data-eid="${window.CSS?.escape ? CSS.escape(id) : id}"]`,
  );
  if (!w) return null;
  const inner = w.classList.contains("ps-el") ? w : w.firstElementChild || w; // tombol/foto: kotak aslinya, bukan pembungkus selebar halaman
  return { w, inner };
}
function measure() {
  const t = targets();
  if (!cont || !t) {
    box.value = null;
    return;
  }
  const cr = cont.getBoundingClientRect();
  const r = t.inner.getBoundingClientRect();
  const [ox, oy] = parseTranslate(t.w);
  const rt = parseFloat(getComputedStyle(t.w).rotate) || 0;
  const pe = props.el;
  offset.value =
    Math.abs(ox) + Math.abs(oy) > 0.5 ||
    Math.abs(rt) > 0.5 ||
    !!(pe && (Number(pe.bw) > 0 || Number(pe.bh) > 0));
  const br = getComputedStyle(t.inner).borderRadius || "0px";
  const sc = props.scale || 1;
  radius.value =
    br.replace(
      /(-?\d*\.?\d+)px/g,
      (_, n) => `${(parseFloat(n) * sc + 3).toFixed(1)}px`,
    ) || "6px";
  const sc2 = props.scale || 1;
  const next = {
    x: r.left - cr.left,
    y: r.top - cr.top,
    w: r.width,
    h: r.height,
    cw: cr.width,
    ch: cr.height,
    rot: rt,
    fw: t.inner.offsetWidth * sc2,
    fh: t.inner.offsetHeight * sc2,
  };
  const o = box.value;
  if (
    !o ||
    Math.abs(o.x - next.x) > 0.5 ||
    Math.abs(o.y - next.y) > 0.5 ||
    Math.abs(o.w - next.w) > 0.5 ||
    Math.abs(o.h - next.h) > 0.5 ||
    o.rot !== next.rot ||
    Math.abs(o.fw - next.fw) > 0.5 ||
    Math.abs(o.fh - next.fh) > 0.5 ||
    o.cw !== next.cw ||
    o.ch !== next.ch
  )
    box.value = next;
}
const measureSoon = () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(measure);
};

onMounted(() => {
  cont = root.value?.parentElement || null;
  measure();
  timer = setInterval(() => {
    if (!drag) measure();
  }, 200); // ringan: dua getBoundingClientRect
  window.addEventListener("resize", measureSoon);
});
onBeforeUnmount(() => {
  document.body.style.userSelect = "";
  document.body.style.webkitUserSelect = "";
  clearInterval(timer);
  cancelAnimationFrame(raf);
  window.removeEventListener("resize", measureSoon);
});
watch(
  () => [props.id, props.scale, props.tick],
  () => {
    measure();
    measureSoon();
  },
);

const BH = 48,
  MS = 44;
const locked = computed(() => !!props.el?.locked);
const BW = computed(() =>
  props.actions
    ? ((props.el ? 3 : 2) + (offset.value && !locked.value ? 1 : 0)) * 44 + 4
    : 0,
); // Duplikat · Kunci · (Kembalikan) · Hapus
function toggleLock() {
  if (!props.el) return;
  props.el.locked = !props.el.locked;
  navigator.vibrate?.(8);
  measureSoon();
}
const clamp = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));
const above = computed(() => !box.value || box.value.y - BH - 8 >= 4);
const barStyle = computed(() => {
  const b = box.value;
  if (!b) return {};
  const x = clamp(b.x + b.w / 2 - BW.value / 2, 4, b.cw - BW.value - 4);
  const y = above.value ? b.y - BH - 8 : clamp(b.y + b.h + 8, 4, b.ch - BH - 4);
  return { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` };
});
const moveStyle = computed(() => {
  const b = box.value;
  if (!b) return {};
  const x = clamp(b.x + b.w / 2 - MS / 2, 4, b.cw - MS - 4);
  const y = above.value
    ? clamp(b.y + b.h + 8, 4, b.ch - MS - 4)
    : clamp(b.y - MS - 8, 4, b.ch - MS - 4);
  return { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` };
});
const frameStyle = computed(() => {
  const b = box.value;
  if (!b) return {};
  if (!b.rot)
    return {
      left: `${b.x - 3}px`,
      top: `${b.y - 3}px`,
      width: `${b.w + 6}px`,
      height: `${b.h + 6}px`,
      borderRadius: radius.value,
    };
  const cx = b.x + b.w / 2,
    cy = b.y + b.h / 2; // diputar mengikuti elemen (kotak aslinya, bukan kotak pembungkus miring)
  return {
    left: `${cx - b.fw / 2 - 3}px`,
    top: `${cy - b.fh / 2 - 3}px`,
    width: `${b.fw + 6}px`,
    height: `${b.fh + 6}px`,
    borderRadius: radius.value,
    transform: `rotate(${b.rot}deg)`,
  };
});
const rotStyle = computed(() => {
  const b = box.value;
  if (!b) return {};
  const m = moveStyle.value;
  return {
    left: `${clamp((parseFloat(m.left) || 0) - (MS + 8) / 2, 4, b.cw - MS - 4)}px`,
    top: m.top,
  };
});
const moveStyleShift = computed(() => {
  // tombol geser & putar berdampingan di bawah elemen; geser dipindah ke kanan supaya pasangannya tetap di tengah
  const m = moveStyle.value,
    b = box.value;
  if (!b || !canRotate.value) return m;
  return {
    ...m,
    left: `${clamp((parseFloat(m.left) || 0) + (MS + 8) / 2, 4, b.cw - MS - 4)}px`,
  };
});

// ── geser ──
function parseTranslate(el) {
  const v = getComputedStyle(el).translate;
  if (!v || v === "none") return [0, 0];
  const [a, b] = v.split(" ");
  return [parseFloat(a) || 0, parseFloat(b) || 0];
}
const SNAP = 6; // jarak tempel (px layar)
// tepi elemen lain di halaman (koordinat viewport) → target snap
function snapTargets(excludeId) {
  const out = [];
  cont.querySelectorAll("[data-eid]").forEach((n) => {
    if (n.dataset.eid === excludeId || n.dataset.etype === "layer") return;
    const inner = n.classList.contains("ps-el") ? n : n.firstElementChild || n;
    const r = inner.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    out.push({ l: r.left, r: r.right, t: r.top, b: r.bottom });
  });
  return out;
}
// mine = titik elemen (kiri/tengah/kanan atau atas/tengah/bawah); cands = [{ v, a, b }] garis target + rentang di sumbu lain
function snapAxis(mine, cands) {
  let best = null;
  for (const m of mine)
    for (const c of cands) {
      const d = c.v - m;
      if (
        Math.abs(d) <= SNAP &&
        (best === null || Math.abs(d) < Math.abs(best))
      )
        best = d;
    }
  if (best === null) return { d: 0, hits: [] };
  return {
    d: best,
    hits: cands.filter((c) =>
      mine.some((m) => Math.abs(c.v - (m + best)) < 0.8),
    ),
  };
}
function begin(cx, cy, id = props.id) {
  const t = targets(id);
  if (!t) return false;
  const stage = cont.querySelector(".ps-stage");
  const sr = (stage || cont).getBoundingClientRect();
  const r = t.inner.getBoundingClientRect();
  const s = props.scale || 1;
  const [x0, y0] = parseTranslate(t.w);
  // elemen boleh digeser sampai tersisa 40px di dalam halaman (tidak bisa hilang dari layar)
  drag = {
    id,
    t,
    s,
    x0,
    y0,
    sr,
    crr: cont.getBoundingClientRect(),
    r0: { l: r.left, r: r.right, t: r.top, b: r.bottom },
    others: snapTargets(id),
    sig: "",
    sx: cx,
    sy: cy,
    moved: false,
    x: x0,
    y: y0,
    minX: x0 + (sr.left + 40 - r.right) / s,
    maxX: x0 + (sr.right - 40 - r.left) / s,
    minY: y0 + (sr.top + 40 - r.bottom) / s,
    maxY: y0 + (sr.bottom - 40 - r.top) / s,
  };
  return true;
}
function step(cx, cy, threshold = 2) {
  if (!drag) return;
  const dx = (cx - drag.sx) / drag.s,
    dy = (cy - drag.sy) / drag.s;
  if (!drag.moved && Math.abs(dx) + Math.abs(dy) < threshold / drag.s) return;
  if (!drag.moved) {
    document.body.style.userSelect = "none";
    document.body.style.webkitUserSelect = "none";
    drag.t.w.style.willChange = "translate";
  }
  drag.moved = true;
  act.value = "move";
  let nx = clamp(drag.x0 + dx, drag.minX, drag.maxX);
  let ny = clamp(drag.y0 + dy, drag.minY, drag.maxY);
  const s = drag.s,
    o = drag.r0,
    sr = drag.sr,
    cr = drag.crr;
  const mx = (nx - drag.x0) * s,
    my = (ny - drag.y0) * s;
  const cur = { l: o.l + mx, r: o.r + mx, t: o.t + my, b: o.b + my };
  // target: tengah & tepi halaman + tepi & tengah semua elemen lain
  const px = [sr.left, sr.left + sr.width / 2, sr.right].map((v) => ({
    v,
    a: sr.top,
    b: sr.bottom,
  }));
  const py = [sr.top, sr.top + sr.height / 2, sr.bottom].map((v) => ({
    v,
    a: sr.left,
    b: sr.right,
  }));
  for (const q of drag.others) {
    for (const v of [q.l, (q.l + q.r) / 2, q.r]) px.push({ v, a: q.t, b: q.b });
    for (const v of [q.t, (q.t + q.b) / 2, q.b]) py.push({ v, a: q.l, b: q.r });
  }
  const X = snapAxis([cur.l, (cur.l + cur.r) / 2, cur.r], px);
  const Y = snapAxis([cur.t, (cur.t + cur.b) / 2, cur.b], py);
  nx += X.d / s;
  ny += Y.d / s;
  cur.l += X.d;
  cur.r += X.d;
  cur.t += Y.d;
  cur.b += Y.d;
  const lines = [];
  for (const h of X.hits) {
    const y1 = Math.min(h.a, cur.t),
      y2 = Math.max(h.b, cur.b);
    lines.push({
      o: "v",
      style: {
        left: `${Math.round(h.v - cr.left)}px`,
        top: `${Math.round(y1 - cr.top)}px`,
        height: `${Math.round(y2 - y1)}px`,
      },
    });
  }
  for (const h of Y.hits) {
    const x1 = Math.min(h.a, cur.l),
      x2 = Math.max(h.b, cur.r);
    lines.push({
      o: "h",
      style: {
        top: `${Math.round(h.v - cr.top)}px`,
        left: `${Math.round(x1 - cr.left)}px`,
        width: `${Math.round(x2 - x1)}px`,
      },
    });
  }
  const sig = lines
    .map((l) => l.o + (l.style.left ?? "") + (l.style.top ?? ""))
    .join("|");
  if (sig && sig !== drag.sig) navigator.vibrate?.(8); // getar halus tiap menempel ke garis baru
  drag.sig = sig;
  guides.value = lines;
  pos.value = `${Math.round((cur.l - sr.left) / s)}, ${Math.round((cur.t - sr.top) / s)}`;
  drag.x = Math.round(nx);
  drag.y = Math.round(ny);
  drag.t.w.style.translate = `${drag.x}px ${drag.y}px`;
  measureSoon();
}
function finish() {
  const d = drag;
  drag = null;
  guides.value = [];
  pos.value = "";
  act.value = "";
  document.body.style.userSelect = "";
  document.body.style.webkitUserSelect = "";
  if (d?.t?.w) d.t.w.style.willChange = "";
  if (d?.moved) emit("move", { id: d.id || props.id, dx: d.x, dy: d.y });
  foreign.value = false;
  if (d?.moved && d.id && d.id !== props.id) emit("select", d.id); // elemen lain yang diseret → jadi terpilih setelah dilepas
  return !!d?.moved;
}
// tombol ✥
function down(e) {
  if (locked.value || !begin(e.clientX, e.clientY)) return;
  e.preventDefault();
  e.stopPropagation();
  e.currentTarget.setPointerCapture?.(e.pointerId);
}
function moveEv(e) {
  step(e.clientX, e.clientY);
}
function up() {
  finish();
}

// seret elemennya langsung (ketuk biasa tetap berfungsi; baru dianggap menyeret setelah bergeser > 6px)
let pending = null;
function suppressClick() {
  const stop = (ev) => {
    ev.stopPropagation();
    ev.preventDefault();
  };
  window.addEventListener("click", stop, { capture: true, once: true });
  setTimeout(() => window.removeEventListener("click", stop, true), 350);
}
function bodyDown(e) {
  if (!props.bodyDrag || (e.pointerType === "mouse" && e.button !== 0)) return;
  let eid = props.id;
  const hit = e.target.closest?.("[data-eid]");
  if (hit && cont.contains(hit) && hit.dataset.eid !== props.id) {
    if (!props.anyDrag || NO_DRAG.includes(hit.dataset.etype)) return;
    eid = hit.dataset.eid;
  }
  if (eid === props.id ? props.el?.locked : hit?.dataset.locked) return; // elemen terkunci: tidak bisa diseret
  const t = targets(eid);
  if (!t || !t.w.contains(e.target)) return;
  pending = {
    x: e.clientX,
    y: e.clientY,
    id: e.pointerId,
    started: false,
    eid,
  };
  window.addEventListener("pointermove", bodyMove, { passive: false });
  window.addEventListener("pointerup", bodyUp);
  window.addEventListener("pointercancel", bodyUp);
}
function bodyMove(e) {
  if (!pending || e.pointerId !== pending.id) return;
  if (!pending.started) {
    if (Math.abs(e.clientX - pending.x) + Math.abs(e.clientY - pending.y) < 6)
      return;
    if (!begin(pending.x, pending.y, pending.eid)) {
      bodyUp();
      return;
    }
    pending.started = true;
    foreign.value = pending.eid !== props.id; // elemen lain yang diseret: bingkai elemen terpilih disembunyikan dulu
    document.activeElement?.blur?.(); // jangan memilih teks / membuka keyboard saat menyeret
  }
  e.preventDefault();
  step(e.clientX, e.clientY, 0);
}
function bodyUp() {
  window.removeEventListener("pointermove", bodyMove);
  window.removeEventListener("pointerup", bodyUp);
  window.removeEventListener("pointercancel", bodyUp);
  const was = pending?.started;
  pending = null;
  if (was && finish()) suppressClick();
}
// elemen terpilih tidak boleh ikut menggulir halaman saat disentuh-seret
function lockTouch(on) {
  const t = targets();
  if (t) t.w.style.touchAction = on && !locked.value ? "none" : "";
}
watch(
  () => [props.id, props.bodyDrag, locked.value, box.value ? 1 : 0],
  () => lockTouch(props.bodyDrag),
  { flush: "post" },
);
onMounted(() => cont?.addEventListener("pointerdown", bodyDown, true));
onBeforeUnmount(() => {
  cont?.removeEventListener("pointerdown", bodyDown, true);
  lockTouch(false);
  bodyUp();
});

// ── ubah ukuran (4 titik sudut + 4 garis tepi) & putar ──
const NO_ROTATE = ["map", "rsvp", "giftcard", "box", "layer"];
const NO_RESIZE = ["layer"]; // dekorasi diatur lewat modalnya
const NO_DRAG = ["map", "rsvp", "layer"]; // elemen interaktif: tidak diseret langsung dari badannya
// w/h = nama field lebar/tinggi; wr/hr = batas (px); hSel = bagian di dalam elemen yang tingginya diatur (default: seluruh elemen)
const SZ = {
  text: { w: "bw", h: "bh", wr: [40, 640], hr: [16, 900] },
  button: { w: "bw", h: "bh", wr: [50, 640], hr: [24, 300] },
  countdown: {
    w: "bw",
    h: "bh",
    wr: [120, 640],
    hr: [40, 400],
    hSel: ".pc-grid",
  },
  image: { w: "w", h: "h", wr: [40, 400], hr: [40, 520] },
  map: { w: "bw", h: "h", wr: [120, 640], hr: [60, 900], hSel: ".pm-frame" },
  rsvp: { w: "bw", h: "bh", wr: [200, 640], hr: [60, 900] },
  giftcard: { w: "bw", h: null, wr: [200, 640], hr: [0, 0] }, // tinggi kartu mengikuti lebar
  gallery: { w: "bw", h: null, wr: [120, 640], hr: [0, 0] }, // tinggi galeri mengikuti lebar
  box: { w: "bw", h: null, wr: [120, 640], hr: [0, 0] }, // Kotak: lebar bisa diatur, tinggi mengikuti isi
};
const cfgOf = (e) => SZ[e?.type] || SZ.text;
const canTransform = computed(
  () =>
    !!props.el &&
    props.transform &&
    !foreign.value &&
    !locked.value &&
    !NO_RESIZE.includes(props.el.type),
);
const canRotate = computed(
  () => canTransform.value && !NO_ROTATE.includes(props.el.type),
);
// semua elemen yang punya tinggi (termasuk teks) mendapat garis tepi atas/bawah; teks: kotak bisa ditinggikan, tapi tidak lebih pendek dari isinya
const hasH = computed(() => !!cfgOf(props.el).h);
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));

// panjang area sentuh garis tepi menyesuaikan panjang sisi (elemen pendek → area sentuh sudut tidak tertutup)
const fdim = computed(() => {
  const b = box.value;
  if (!b) return { w: 0, h: 0 };
  return b.rot ? { w: b.fw + 6, h: b.fh + 6 } : { w: b.w + 6, h: b.h + 6 };
});
// bingkai pendek: titik tetap di sudut persis (rapi), hanya dikecilkan & pil sisi dipendekkan supaya tidak bertabrakan
const small = computed(() => fdim.value.h > 0 && fdim.value.h < 46);
function edgeStyle(c) {
  const { w, h } = fdim.value;
  if (c === "t" || c === "b") {
    const len = clampN(w - 40, 22, 56);
    return {
      width: `${len}px`,
      height: "28px",
      left: `calc(50% - ${len / 2}px)`,
      [c === "t" ? "top" : "bottom"]: "-14px",
      "--pl": `${Math.min(28, len)}px`,
    };
  }
  const len = small.value ? clampN(h - 16, 8, 22) : clampN(h - 40, 22, 56);
  const hit = small.value ? Math.max(len, 14) : len;
  return {
    height: `${hit}px`,
    width: "28px",
    top: `calc(50% - ${hit / 2}px)`,
    [c === "l" ? "left" : "right"]: "-14px",
    "--pl": `${len}px`,
  };
}

let rs = null;
function rsDown(h, e) {
  if (!canTransform.value || !box.value) return;
  const t = targets();
  if (!t) return;
  const el = props.el,
    cfg = cfgOf(el),
    s = props.scale || 1;
  const th = ((parseFloat(getComputedStyle(t.w).rotate) || 0) * Math.PI) / 180;
  const ux = [Math.cos(th), Math.sin(th)],
    uy = [-Math.sin(th), Math.cos(th)];
  const r = t.inner.getBoundingClientRect();
  const W0 = t.inner.offsetWidth,
    H0 = t.inner.offsetHeight;
  const sx = h.includes("r") ? 1 : h.includes("l") ? -1 : 0;
  const sy = h.includes("b") ? 1 : h.includes("t") ? -1 : 0;
  const cx = (r.left + r.right) / 2,
    cy = (r.top + r.bottom) / 2;
  // titik tumpu = sisi/sudut yang berlawanan dengan titik yang ditarik (posisi layar, tetap selama menarik)
  const A = [
    cx - (ux[0] * sx * W0 * s) / 2 - (uy[0] * sy * H0 * s) / 2,
    cy - (ux[1] * sx * W0 * s) / 2 - (uy[1] * sy * H0 * s) / 2,
  ];
  const hn = cfg.hSel ? t.inner.querySelector(cfg.hSel) : null;
  rs = {
    h,
    sx,
    sy,
    s,
    ux,
    uy,
    A,
    W0,
    H0,
    cfg,
    hn0: hn ? hn.offsetHeight : H0,
    z: {
      w: Number(el.w) || 190,
      h: Number(el.h) || 250,
      size: Number(el.size) || (el.type === "countdown" ? 20 : 16),
      bh: Number(el.bh) || 0,
    },
    px: e.clientX,
    py: e.clientY,
    dirty: false,
    busy: false,
  };
  act.value = "rs";
  e.currentTarget.setPointerCapture?.(e.pointerId);
  e.preventDefault();
  e.stopPropagation();
}
function rsMove(e) {
  if (!rs) return;
  rs.px = e.clientX;
  rs.py = e.clientY;
  rs.dirty = true;
  if (!rs.busy) rsApply();
}
function rsCorner(el, q, f) {
  const c = q.cfg,
    z = q.z,
    W = Math.round(q.W0 * f);
  const fw = (v) => clampN(v, c.wr[0], c.wr[1]);
  switch (el.type) {
    case "image": {
      const w = clampN(Math.round(z.w * f), 40, 400);
      el.w = w;
      el.h = el.shape === "circle" ? w : clampN(Math.round(z.h * f), 40, 520);
      break;
    }
    case "map":
      el.bw = fw(W);
      el.h = clampN(Math.round(q.hn0 * f), c.hr[0], c.hr[1]);
      break;
    case "rsvp":
    case "giftcard":
    case "box":
      el.bw = fw(W);
      break;
    case "button":
      el.size = clampN(Math.round(z.size * f), 10, 40);
      el.bw = fw(W);
      el.bh = clampN(Math.round(q.H0 * f), c.hr[0], c.hr[1]);
      break;
    case "countdown":
      el.size = clampN(Math.round(z.size * f), 10, 48);
      el.bw = fw(W);
      el.bh = clampN(Math.round(q.hn0 * f), c.hr[0], c.hr[1]);
      break;
    default:
      el.size = clampN(Math.round(z.size * f), 8, 120);
      el.bw = fw(W);
      if (z.bh) el.bh = clampN(Math.round(z.bh * f), c.hr[0], c.hr[1]);
  }
}
function rsEdge(el, q, Wn, Hn) {
  const c = q.cfg,
    z = q.z,
    circle = el.type === "image" && el.shape === "circle";
  if (q.sx) {
    const dW = Wn - q.W0;
    if (el.type === "image") {
      const w = clampN(Math.round(z.w + dW), c.wr[0], c.wr[1]);
      el.w = w;
      if (circle) el.h = w;
    } else el[c.w] = clampN(Math.round(Wn), c.wr[0], c.wr[1]);
  }
  if (q.sy && c.h) {
    const dH = Hn - q.H0;
    if (circle) {
      const w = clampN(Math.round(z.w + dH), c.wr[0], c.wr[1]);
      el.w = w;
      el.h = w;
    } else if (el.type === "image")
      el.h = clampN(Math.round(z.h + dH), c.hr[0], c.hr[1]);
    else el[c.h] = clampN(Math.round(q.hn0 + dH), c.hr[0], c.hr[1]);
  }
}
async function rsApply() {
  const q = rs;
  if (!q) return;
  q.busy = true;
  while (q.dirty && rs === q) {
    q.dirty = false;
    const el = props.el;
    if (!el) break;
    const px = q.px - q.A[0],
      py = q.py - q.A[1];
    const pu = px * q.ux[0] + py * q.ux[1]; // jarak titik tumpu → jari, searah sumbu-x elemen (layar px)
    const pv = px * q.uy[0] + py * q.uy[1];
    if (q.sx && q.sy) {
      const w0 = q.W0 * q.s,
        h0 = q.H0 * q.s;
      rsCorner(
        el,
        q,
        clampN((pu * q.sx * w0 + pv * q.sy * h0) / (w0 * w0 + h0 * h0), 0.2, 6),
      ); // diproyeksikan ke diagonal → bentuk tetap
    } else {
      rsEdge(el, q, (q.sx * pu) / q.s, (q.sy * pv) / q.s);
    }
    await nextTick(); // tunggu DOM memakai ukuran baru, lalu geser supaya sisi tumpu tidak ikut bergeser
    const t = targets();
    if (!t || rs !== q) break;
    const r = t.inner.getBoundingClientRect();
    const W1 = t.inner.offsetWidth,
      H1 = t.inner.offsetHeight;
    const cx = (r.left + r.right) / 2,
      cy = (r.top + r.bottom) / 2;
    const a1x =
      cx - (q.ux[0] * q.sx * W1 * q.s) / 2 - (q.uy[0] * q.sy * H1 * q.s) / 2;
    const a1y =
      cy - (q.ux[1] * q.sx * W1 * q.s) / 2 - (q.uy[1] * q.sy * H1 * q.s) / 2;
    const dx = (q.A[0] - a1x) / q.s,
      dy = (q.A[1] - a1y) / q.s;
    if (Math.abs(dx) + Math.abs(dy) > 0.2) {
      el.dx = Math.round(((Number(el.dx) || 0) + dx) * 10) / 10;
      el.dy = Math.round(((Number(el.dy) || 0) + dy) * 10) / 10;
    }
    measureSoon();
  }
  q.busy = false;
}
function rsUp() {
  const q = rs;
  rs = null;
  act.value = "";
  if (q && props.el)
    emit("move", {
      id: props.el.id,
      dx: Number(props.el.dx) || 0,
      dy: Number(props.el.dy) || 0,
    }); // catat posisi akhir lewat jalur yang sama dengan geser
  measureSoon();
}
function centerPt() {
  const b = box.value,
    cr = cont.getBoundingClientRect();
  return { cx: cr.left + b.x + b.w / 2, cy: cr.top + b.y + b.h / 2 };
}
let rt = null;
const ang = (e, c) =>
  (Math.atan2(e.clientY - c.cy, e.clientX - c.cx) * 180) / Math.PI;
function rtDown(e) {
  if (!canRotate.value || !box.value) return;
  const c = centerPt();
  rt = { ...c, a0: ang(e, c), r0: Number(props.el.rot) || 0, snapped: false };
  act.value = "rt";
  e.currentTarget.setPointerCapture?.(e.pointerId);
  e.preventDefault();
  e.stopPropagation();
}
function rtMove(e) {
  if (!rt) return;
  let r = rt.r0 + (ang(e, rt) - rt.a0);
  r = ((((r + 180) % 360) + 360) % 360) - 180;
  const near = Math.round(r / 45) * 45;
  const snap = Math.abs(r - near) < 4;
  if (snap) r = near;
  else if (e.shiftKey) r = Math.round(r / 15) * 15; // Shift = kelipatan 15°
  if (snap && !rt.snapped) navigator.vibrate?.(8);
  rt.snapped = snap;
  props.el.rot = Math.round(r);
  measureSoon();
}
function rtUp() {
  rt = null;
  act.value = "";
  measureSoon();
}

// ── papan ketik: panah = geser 1px, Shift+panah = 10px (disimpan sekali setelah berhenti menekan) ──
let nudge = null,
  nudgeT = null;
function flushNudge() {
  clearTimeout(nudgeT);
  const n = nudge;
  nudge = null;
  if (n) emit("move", { id: n.id, dx: n.x, dy: n.y });
}
function onKey(e) {
  const d = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[e.key];
  if (!d || !box.value || foreign.value || locked.value || drag || rs || rt)
    return;
  const a = document.activeElement;
  if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable))
    return;
  e.preventDefault();
  if (!nudge) {
    if (!begin(0, 0)) return;
    nudge = drag;
    drag = null;
  }
  const st = e.shiftKey ? 10 : 1;
  nudge.x = Math.round(clamp(nudge.x + d[0] * st, nudge.minX, nudge.maxX));
  nudge.y = Math.round(clamp(nudge.y + d[1] * st, nudge.minY, nudge.maxY));
  nudge.t.w.style.translate = `${nudge.x}px ${nudge.y}px`;
  measureSoon();
  clearTimeout(nudgeT);
  nudgeT = setTimeout(flushNudge, 300);
}
onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  flushNudge();
});

// label langsung saat ubah ukuran / putar
const tagText = computed(() => {
  const b = box.value;
  if (!b) return "";
  if (act.value === "rs") {
    const sc = props.scale || 1;
    return `${Math.round(b.fw / sc)} × ${Math.round(b.fh / sc)}`;
  }
  if (act.value === "rt") return `${Math.round(Number(props.el?.rot) || 0)}°`;
  if (act.value === "move") return pos.value;
  return "";
});
const tagStyle = computed(() => {
  const b = box.value;
  if (!b) return {};
  const y =
    act.value === "rt"
      ? b.y - 40
      : act.value === "move"
        ? b.y - 34
        : b.y + b.h + 14;
  return {
    left: `${Math.round(clamp(b.x + b.w / 2, 36, b.cw - 36))}px`,
    top: `${Math.round(clamp(y, 4, b.ch - 32))}px`,
  };
});

function resetPos() {
  const t = targets();
  if (t) {
    t.w.style.translate = "";
    t.w.style.rotate = "";
  }
  if (props.el && props.el.rot) props.el.rot = 0;
  if (props.el) {
    if (props.el.bw) props.el.bw = 0;
    if (props.el.bh) props.el.bh = 0;
  } // lebar/tinggi kembali otomatis (foto & peta tetap)
  emit("move", { id: props.id, dx: 0, dy: 0 });
  measureSoon();
}
</script>

<template>
  <div ref="root" class="eh-root" :class="act ? ['busy', 'a-' + act] : ''">
    <template v-if="box && !foreign">
      <div class="eh-frame" :class="{ small, locked }" :style="frameStyle">
        <span v-if="locked" class="eh-lockbadge"
          ><UIcon name="i-lucide-lock"
        /></span>
        <template v-if="canTransform">
          <!-- garis tepi: tarik lebar / tinggi saja (dilonjongkan) -->
          <template v-for="c in ['t', 'r', 'b', 'l']" :key="c">
            <span
              v-if="c === 'l' || c === 'r' || hasH"
              class="eh-edge"
              :class="c"
              :style="edgeStyle(c)"
              :aria-label="
                c === 'l' || c === 'r' ? 'Ubah lebar' : 'Ubah tinggi'
              "
              @pointerdown="rsDown(c, $event)"
              @pointermove="rsMove"
              @pointerup="rsUp"
              @pointercancel="rsUp"
              ><i
            /></span>
          </template>
          <!-- titik sudut: perbesar / perkecil proporsional -->
          <span
            v-for="c in ['tl', 'tr', 'bl', 'br']"
            :key="c"
            class="eh-corner"
            :class="c"
            aria-label="Perbesar / perkecil"
            @pointerdown="rsDown(c, $event)"
            @pointermove="rsMove"
            @pointerup="rsUp"
            @pointercancel="rsUp"
            ><i
          /></span>
        </template>
      </div>
      <div
        v-for="(g, i) in guides"
        :key="i"
        class="eh-guide"
        :class="g.o"
        :style="g.style"
      />
      <div v-if="tagText" class="eh-tag" :style="tagStyle">{{ tagText }}</div>
      <div
        v-if="actions"
        class="eh-bar"
        :style="{ ...barStyle, width: BW + 'px' }"
        role="toolbar"
        aria-label="Aksi elemen"
        @pointerdown.stop
        @mousedown.prevent
      >
        <button
          type="button"
          aria-label="Duplikat"
          title="Duplikat"
          @click.stop="emit('duplicate')"
        >
          <UIcon name="i-lucide-copy-plus" />
        </button>
        <button
          v-if="el"
          type="button"
          :class="{ on: locked }"
          :aria-label="locked ? 'Buka kunci' : 'Kunci elemen'"
          :title="locked ? 'Buka kunci' : 'Kunci elemen (tidak bisa digeser)'"
          @click.stop="toggleLock"
        >
          <UIcon :name="locked ? 'i-lucide-lock' : 'i-lucide-lock-open'" />
        </button>
        <button
          v-if="offset && !locked"
          type="button"
          aria-label="Kembalikan posisi & ukuran"
          title="Kembalikan posisi & ukuran"
          @click.stop="resetPos"
        >
          <UIcon name="i-lucide-rotate-ccw" />
        </button>
        <button
          type="button"
          class="danger"
          aria-label="Hapus"
          title="Hapus"
          @click.stop="emit('delete')"
        >
          <UIcon name="i-lucide-trash-2" />
        </button>
      </div>
      <button
        v-if="canRotate"
        type="button"
        class="eh-move eh-rot"
        :style="rotStyle"
        aria-label="Putar elemen"
        title="Putar elemen"
        @pointerdown="rtDown"
        @pointermove="rtMove"
        @pointerup="rtUp"
        @pointercancel="rtUp"
        @mousedown.prevent
      >
        <UIcon name="i-lucide-rotate-cw" />
      </button>
      <button
        v-if="!locked"
        type="button"
        class="eh-move"
        :style="moveStyleShift"
        aria-label="Geser elemen"
        title="Geser elemen"
        @pointerdown="down"
        @pointermove="moveEv"
        @pointerup="up"
        @pointercancel="up"
        @mousedown.prevent
      >
        <UIcon name="i-lucide-move" />
      </button>
    </template>
  </div>
</template>

<style scoped>
.eh-root {
  position: absolute;
  inset: 0;
  z-index: 20;
  pointer-events: none;
}
/* bingkai: garis ungu + lingkaran putih tipis di luarnya supaya tetap terlihat di latar gelap / ramai */
.eh-frame {
  position: absolute;
  border: 1.5px solid #7c3aed;
  pointer-events: none;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.6);
  transition: border-color 0.12s;
}
.a-rs .eh-frame,
.a-rt .eh-frame {
  border-color: #6d28d9;
}
.eh-edge {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  touch-action: none;
  z-index: 2;
}
.eh-edge i {
  display: block;
  box-sizing: border-box;
  background: #fff;
  border: 2px solid #7c3aed;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.3),
    0 0 0 0.5px rgba(15, 23, 42, 0.08);
  border-radius: 999px;
  transition:
    background-color 0.12s,
    transform 0.12s;
}
.eh-edge:active i {
  background: #7c3aed;
}
.eh-edge.t,
.eh-edge.b {
  cursor: ns-resize;
}
.eh-edge.t i,
.eh-edge.b i {
  width: var(--pl, 26px);
  height: 10px;
}
.eh-edge.l,
.eh-edge.r {
  cursor: ew-resize;
}
.eh-edge.l i,
.eh-edge.r i {
  width: 10px;
  height: var(--pl, 26px);
}
.eh-corner {
  position: absolute;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  touch-action: none;
}
.eh-corner i {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid #7c3aed;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.3),
    0 0 0 0.5px rgba(15, 23, 42, 0.08);
  transition:
    background-color 0.12s,
    transform 0.12s;
}
.eh-corner:active i {
  background: #7c3aed;
  transform: scale(1.2);
}
@media (hover: hover) {
  .eh-corner:hover i {
    transform: scale(1.2);
  }
  .eh-edge:hover i {
    background: #f5f3ff;
  }
}
.eh-corner.tl {
  left: -16px;
  top: -16px;
  cursor: nwse-resize;
}
.eh-corner.tr {
  right: -16px;
  top: -16px;
  cursor: nesw-resize;
}
.eh-corner.bl {
  left: -16px;
  bottom: -16px;
  cursor: nesw-resize;
}
.eh-corner.br {
  right: -16px;
  bottom: -16px;
  cursor: nwse-resize;
}
.eh-corner {
  z-index: 3;
}
.eh-frame.small .eh-corner {
  width: 26px;
  height: 26px;
}
.eh-frame.small .eh-corner.tl {
  left: -13px;
  top: -13px;
}
.eh-frame.small .eh-corner.tr {
  right: -13px;
  top: -13px;
}
.eh-frame.small .eh-corner.bl {
  left: -13px;
  bottom: -13px;
}
.eh-frame.small .eh-corner.br {
  right: -13px;
  bottom: -13px;
}
.eh-frame.small .eh-corner i {
  width: 11px;
  height: 11px;
  border-width: 1.5px;
}
.eh-frame.small .eh-edge.l i,
.eh-frame.small .eh-edge.r i {
  width: 8px;
}
.eh-frame.small .eh-edge.t i,
.eh-frame.small .eh-edge.b i {
  height: 8px;
}
/* garis bantu (smart guides) */
.eh-guide {
  position: absolute;
  background: #ec4899;
  pointer-events: none;
  z-index: 1;
  box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.7);
}
.eh-guide.v {
  width: 1px;
  margin-left: -0.5px;
}
.eh-guide.h {
  height: 1px;
  margin-top: -0.5px;
}
/* label langsung: ukuran "W × H", sudut "45°", posisi "x, y" */
.eh-tag {
  position: absolute;
  transform: translateX(-50%);
  padding: 3px 10px;
  border-radius: 999px;
  background: #004835;
  color: #fff;
  font:
    600 12px/1.4 system-ui,
    sans-serif;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.35);
  z-index: 3;
}
.eh-bar,
.eh-edge,
.eh-corner {
  transition: opacity 0.12s;
}
.busy .eh-bar {
  opacity: 0;
  pointer-events: none;
}
.a-move .eh-edge,
.a-move .eh-corner,
.a-move .eh-rot {
  opacity: 0;
}
.a-rs .eh-move {
  opacity: 0;
}
.a-rt .eh-edge,
.a-rt .eh-corner,
.a-rt .eh-move:not(.eh-rot) {
  opacity: 0;
}
/* bar aksi (Duplikat · Kunci · Kembalikan · Hapus): muncul halus, tombol dipisah garis tipis */
.eh-bar {
  position: absolute;
  display: flex;
  gap: 2px;
  padding: 4px;
  height: 48px;
  box-sizing: border-box;
  border-radius: 14px;
  background: #fff;
  box-shadow:
    0 6px 20px rgba(15, 23, 42, 0.18),
    0 0 0 1px rgba(15, 23, 42, 0.06);
  pointer-events: auto;
  animation: eh-pop 0.14s ease-out;
}
.eh-bar button {
  position: relative;
  flex: 1 1 0;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: #004835;
  font-size: 19px;
  transition:
    background-color 0.12s,
    transform 0.12s;
  -webkit-tap-highlight-color: transparent;
}
.eh-bar button + button::before {
  content: "";
  position: absolute;
  left: -1px;
  top: 11px;
  bottom: 11px;
  width: 1px;
  background: #e2e8f0;
}
.eh-bar button:active {
  background: #e2e8f0;
  transform: scale(0.94);
}
.eh-bar button.danger {
  color: #dc2626;
}
.eh-bar button.danger:active {
  background: #fee2e2;
}
.eh-bar button.on {
  background: #ede9fe;
  color: #6d28d9;
}
@keyframes eh-pop {
  from {
    opacity: 0;
    transform: translateY(4px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.eh-frame.locked {
  border-style: dashed;
  border-color: #64748b;
}
.eh-lockbadge {
  position: absolute;
  right: -11px;
  top: -11px;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #64748b;
  color: #fff;
  font-size: 12px;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.35);
}
/* tombol geser ✥ & putar ⟳ */
.eh-move {
  position: absolute;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #fff;
  color: #004835;
  font-size: 21px;
  box-shadow:
    0 6px 18px rgba(15, 23, 42, 0.2),
    0 0 0 1px rgba(15, 23, 42, 0.06);
  pointer-events: auto;
  touch-action: none;
  cursor: grab;
  transition:
    opacity 0.12s,
    transform 0.12s,
    background-color 0.12s,
    color 0.12s;
  -webkit-tap-highlight-color: transparent;
}
.eh-rot {
  cursor: grab;
}
.eh-move:active {
  cursor: grabbing;
  background: #ede9fe;
  color: #6d28d9;
  transform: scale(0.94);
}
@media (hover: hover) {
  .eh-move:hover {
    background: #faf5ff;
  }
}
@media (prefers-reduced-motion: reduce) {
  .eh-bar {
    animation: none;
  }
  .eh-bar button,
  .eh-move,
  .eh-corner i,
  .eh-edge i,
  .eh-frame {
    transition: none;
  }
}
</style>
