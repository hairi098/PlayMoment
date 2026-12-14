<script setup>
// components/editor/ElementHandles.vue
// Penanda elemen terpilih ala Canva: bingkai, bar kecil di atas (Duplikat · Hapus) dan tombol Geser (✥) di bawah.
// Dipasang sebagai ANAK dari pembungkus halaman yang `position: relative` & TIDAK di-scale; mencari elemen lewat [data-eid].
// Geser: posisi elemen disimpan sebagai offset dx/dy (px koordinat halaman, dipakai lewat CSS `translate`) → tampil sama di semua layar.
// Ubah ukuran (semua elemen kecuali galeri & dekorasi): 4 titik di sudut = perbesar/perkecil proporsional (huruf ikut), garis di tepi = tarik lebar atau tinggi saja (dilonjongkan; teks hanya lebar karena tingginya mengikuti isi).
// Sisi/sudut yang berlawanan tetap diam saat ditarik (seperti Canva). Ukuran disimpan di el.bw / el.bh (foto: w/h, peta: h) → tampilan tamu identik.
// Putar: tombol ⟳ (menempel ke 0° / 45° / 90°; tidak untuk peta, RSVP, kartu gift).
// Saat menyeret hanya style DOM yang diubah (ringan); nilai ditulis ke data SEKALI saat jari dilepas (autosave tidak dipicu berulang).
import { ref, onMounted, onBeforeUnmount, watch, computed, nextTick } from "vue";

const props = defineProps({
  id: { type: String, required: true },
  scale: { type: Number, default: 1 },
  actions: { type: Boolean, default: true }, // false = hanya tombol geser
  el: { type: Object, default: null }, // data elemen → dipakai untuk ubah ukuran & putar (tanpa ini hanya geser)
  transform: { type: Boolean, default: true }, // false = sembunyikan titik ukuran & tombol putar (mis. saat mengetik)
  anyDrag: { type: Boolean, default: false }, // true = elemen lain di halaman juga bisa langsung diseret (seperti frame galeri); setelah dilepas elemen itu jadi terpilih (emit select)
  bodyDrag: { type: Boolean, default: true }, // true = elemen terpilih juga bisa diseret langsung (tidak hanya lewat tombol ✥)
  tick: { type: [Number, String], default: 0 } // ubah nilainya untuk memaksa hitung ulang posisi
});
const emit = defineEmits(["move", "duplicate", "delete", "select"]);

const root = ref(null);
const box = ref(null);
const radius = ref("6px"); // bentuk bingkai pilihan = bentuk elemen (lengkung/oval/lingkaran tidak berubah jadi kotak)
const foreign = ref(false); // sedang menyeret elemen yang bukan elemen terpilih
const offset = ref(false); // elemen sedang bergeser dari posisi aslinya → tampilkan tombol "Kembalikan posisi"
const guide = ref(null); // garis bantu tengah halaman saat menyeret (px di dalam pembungkus)
let cont = null;
let timer = null;
let raf = 0;
let drag = null;

function targets(id = props.id) {
  const w = cont?.querySelector(`[data-eid="${window.CSS?.escape ? CSS.escape(id) : id}"]`);
  if (!w) return null;
  const inner = w.classList.contains("ps-el") ? w : w.firstElementChild || w; // tombol/foto: kotak aslinya, bukan pembungkus selebar halaman
  return { w, inner };
}
function measure() {
  const t = targets();
  if (!cont || !t) { box.value = null; return; }
  const cr = cont.getBoundingClientRect();
  const r = t.inner.getBoundingClientRect();
  const [ox, oy] = parseTranslate(t.w);
  const rt = parseFloat(getComputedStyle(t.w).rotate) || 0;
  const pe = props.el;
  offset.value = Math.abs(ox) + Math.abs(oy) > 0.5 || Math.abs(rt) > 0.5 || !!(pe && (Number(pe.bw) > 0 || Number(pe.bh) > 0));
  const br = getComputedStyle(t.inner).borderRadius || "0px";
  const sc = props.scale || 1;
  radius.value = br.replace(/(-?\d*\.?\d+)px/g, (_, n) => `${(parseFloat(n) * sc + 2).toFixed(1)}px`) || "2px";
  const sc2 = props.scale || 1;
  const next = { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height, cw: cr.width, ch: cr.height, rot: rt, fw: t.inner.offsetWidth * sc2, fh: t.inner.offsetHeight * sc2 };
  const o = box.value;
  if (!o || Math.abs(o.x - next.x) > 0.5 || Math.abs(o.y - next.y) > 0.5 || Math.abs(o.w - next.w) > 0.5 || Math.abs(o.h - next.h) > 0.5 || o.rot !== next.rot || Math.abs(o.fw - next.fw) > 0.5 || Math.abs(o.fh - next.fh) > 0.5 || o.cw !== next.cw || o.ch !== next.ch) box.value = next;
}
const measureSoon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };

onMounted(() => {
  cont = root.value?.parentElement || null;
  measure();
  timer = setInterval(() => { if (!drag) measure(); }, 200); // ringan: dua getBoundingClientRect
  window.addEventListener("resize", measureSoon);
});
onBeforeUnmount(() => { clearInterval(timer); cancelAnimationFrame(raf); window.removeEventListener("resize", measureSoon); });
watch(() => [props.id, props.scale, props.tick], () => { measure(); measureSoon(); });

const BH = 40, MS = 36; // tinggi bar aksi & diameter tombol geser/putar (px layar)
const PAD = 2; // jarak bingkai dari tepi elemen (px layar), rapat seperti Canva
const BW = computed(() => (props.actions ? (offset.value ? 124 : 84) : 0));
const clamp = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));
const above = computed(() => !box.value || box.value.y - BH - 8 >= 4);
const barStyle = computed(() => {
  const b = box.value; if (!b) return {};
  const x = clamp(b.x + b.w / 2 - BW.value / 2, 4, b.cw - BW.value - 4);
  const y = above.value ? b.y - BH - 8 : clamp(b.y + b.h + 8, 4, b.ch - BH - 4);
  return { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` };
});
const moveStyle = computed(() => {
  const b = box.value; if (!b) return {};
  const x = clamp(b.x + b.w / 2 - MS / 2, 4, b.cw - MS - 4);
  const y = above.value ? clamp(b.y + b.h + 8, 4, b.ch - MS - 4) : clamp(b.y - MS - 8, 4, b.ch - MS - 4);
  return { left: `${Math.round(x)}px`, top: `${Math.round(y)}px` };
});
const frameStyle = computed(() => {
  const b = box.value; if (!b) return {};
  if (!b.rot) return { left: `${b.x - PAD}px`, top: `${b.y - PAD}px`, width: `${b.w + PAD * 2}px`, height: `${b.h + PAD * 2}px`, borderRadius: radius.value };
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2; // diputar mengikuti elemen (kotak aslinya, bukan kotak pembungkus miring)
  return { left: `${cx - b.fw / 2 - PAD}px`, top: `${cy - b.fh / 2 - PAD}px`, width: `${b.fw + PAD * 2}px`, height: `${b.fh + PAD * 2}px`, borderRadius: radius.value, transform: `rotate(${b.rot}deg)` };
});
const rotStyle = computed(() => {
  const b = box.value; if (!b) return {};
  const m = moveStyle.value;
  return { left: `${clamp((parseFloat(m.left) || 0) - (MS + 8) / 2, 4, b.cw - MS - 4)}px`, top: m.top };
});
const moveStyleShift = computed(() => {
  // tombol geser & putar berdampingan di bawah elemen; geser dipindah ke kanan supaya pasangannya tetap di tengah
  const m = moveStyle.value, b = box.value;
  if (!b || !canRotate.value) return m;
  return { ...m, left: `${clamp((parseFloat(m.left) || 0) + (MS + 8) / 2, 4, b.cw - MS - 4)}px` };
});

// ── geser ──
function parseTranslate(el) {
  const v = getComputedStyle(el).translate;
  if (!v || v === "none") return [0, 0];
  const [a, b] = v.split(" ");
  return [parseFloat(a) || 0, parseFloat(b) || 0];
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
    id, t, s, x0, y0, cx0: (r.left + r.right) / 2, scx: sr.left + sr.width / 2, cl: cont.getBoundingClientRect().left, snapped: false,
    sx: cx, sy: cy, moved: false, x: x0, y: y0,
    minX: x0 + (sr.left + 40 - r.right) / s, maxX: x0 + (sr.right - 40 - r.left) / s,
    minY: y0 + (sr.top + 40 - r.bottom) / s, maxY: y0 + (sr.bottom - 40 - r.top) / s
  };
  return true;
}
function step(cx, cy, threshold = 2) {
  if (!drag) return;
  const dx = (cx - drag.sx) / drag.s, dy = (cy - drag.sy) / drag.s;
  if (!drag.moved && Math.abs(dx) + Math.abs(dy) < threshold / drag.s) return;
  drag.moved = true;
  let nx = clamp(drag.x0 + dx, drag.minX, drag.maxX);
  // snap ke tengah halaman (garis bantu) bila titik tengah elemen dalam 6px dari tengah
  const off = drag.cx0 + (nx - drag.x0) * drag.s - drag.scx;
  const snap = Math.abs(off) < 6;
  if (snap) nx -= off / drag.s;
  if (snap && !drag.snapped) navigator.vibrate?.(8);
  drag.snapped = snap;
  guide.value = snap ? Math.round(drag.scx - drag.cl) : null;
  drag.x = Math.round(nx);
  drag.y = Math.round(clamp(drag.y0 + dy, drag.minY, drag.maxY));
  drag.t.w.style.translate = `${drag.x}px ${drag.y}px`;
  measureSoon();
}
function finish() {
  const d = drag;
  drag = null;
  guide.value = null;
  if (d?.moved) emit("move", { id: d.id || props.id, dx: d.x, dy: d.y });
  foreign.value = false;
  if (d?.moved && d.id && d.id !== props.id) emit("select", d.id); // elemen lain yang diseret → jadi terpilih setelah dilepas
  return !!d?.moved;
}
// tombol ✥
function down(e) {
  if (!begin(e.clientX, e.clientY)) return;
  e.preventDefault();
  e.stopPropagation();
  e.currentTarget.setPointerCapture?.(e.pointerId);
}
function moveEv(e) { step(e.clientX, e.clientY); }
function up() { finish(); }

// seret elemennya langsung (ketuk biasa tetap berfungsi; baru dianggap menyeret setelah bergeser > 6px)
let pending = null;
function suppressClick() {
  const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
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
  const t = targets(eid);
  if (!t || !t.w.contains(e.target)) return;
  pending = { x: e.clientX, y: e.clientY, id: e.pointerId, started: false, eid };
  window.addEventListener("pointermove", bodyMove, { passive: false });
  window.addEventListener("pointerup", bodyUp);
  window.addEventListener("pointercancel", bodyUp);
}
function bodyMove(e) {
  if (!pending || e.pointerId !== pending.id) return;
  if (!pending.started) {
    if (Math.abs(e.clientX - pending.x) + Math.abs(e.clientY - pending.y) < 6) return;
    if (!begin(pending.x, pending.y, pending.eid)) { bodyUp(); return; }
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
  if (t) t.w.style.touchAction = on ? "none" : "";
}
watch(() => [props.id, props.bodyDrag, box.value ? 1 : 0], () => lockTouch(props.bodyDrag), { flush: "post" });
onMounted(() => cont?.addEventListener("pointerdown", bodyDown, true));
onBeforeUnmount(() => { cont?.removeEventListener("pointerdown", bodyDown, true); lockTouch(false); bodyUp(); });

// ── ubah ukuran (4 titik sudut + 4 garis tepi) & putar ──
const NO_ROTATE = ["map", "gallery", "rsvp", "giftcard", "layer"];
const NO_RESIZE = ["gallery", "layer"]; // galeri punya pengatur frame sendiri; dekorasi diatur lewat modalnya
const NO_DRAG = ["gallery", "map", "rsvp", "layer"]; // elemen interaktif: tidak diseret langsung dari badannya
// w/h = nama field lebar/tinggi; wr/hr = batas (px); hSel = bagian di dalam elemen yang tingginya diatur (default: seluruh elemen)
const SZ = {
  text: { w: "bw", h: "bh", wr: [40, 640], hr: [16, 900] },
  button: { w: "bw", h: "bh", wr: [50, 640], hr: [24, 300] },
  countdown: { w: "bw", h: "bh", wr: [120, 640], hr: [40, 400], hSel: ".pc-grid" },
  image: { w: "w", h: "h", wr: [40, 400], hr: [40, 520] },
  map: { w: "bw", h: "h", wr: [120, 640], hr: [60, 900], hSel: ".pm-frame" },
  rsvp: { w: "bw", h: "bh", wr: [200, 640], hr: [60, 900] },
  giftcard: { w: "bw", h: null, wr: [200, 640], hr: [0, 0] } // tinggi kartu mengikuti lebar
};
const cfgOf = (e) => SZ[e?.type] || SZ.text;
const canTransform = computed(() => !!props.el && props.transform && !foreign.value && !NO_RESIZE.includes(props.el.type));
const canRotate = computed(() => canTransform.value && !NO_ROTATE.includes(props.el.type));
// teks: tingginya mengikuti isi (tidak bisa "digepengkan"), jadi garis tepi atas/bawah tidak ditampilkan — hanya lebar (kiri/kanan) + titik sudut
const hasH = computed(() => !!cfgOf(props.el).h && cfgOf(props.el) !== SZ.text);
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));

// panjang area sentuh garis tepi menyesuaikan panjang sisi (elemen pendek → area sentuh sudut tidak tertutup)
const fdim = computed(() => {
  const b = box.value;
  if (!b) return { w: 0, h: 0 };
  return b.rot ? { w: b.fw + PAD * 2, h: b.fh + PAD * 2 } : { w: b.w + PAD * 2, h: b.h + PAD * 2 };
});
// bingkai pendek: titik sudut digeser keluar supaya tidak menumpuk dengan garis tepi
const small = computed(() => fdim.value.h > 0 && fdim.value.h < 46);
function edgeStyle(c) {
  const { w, h } = fdim.value;
  if (c === "t" || c === "b") {
    const len = clampN(w - 40, 24, 56);
    return { width: `${len}px`, height: "28px", left: `calc(50% - ${len / 2}px)`, [c === "t" ? "top" : "bottom"]: "-14px", "--pl": `${Math.min(20, len)}px` };
  }
  const len = clampN(h - 40, 24, 56);
  return { height: `${len}px`, width: "28px", top: `calc(50% - ${len / 2}px)`, [c === "l" ? "left" : "right"]: "-14px", "--pl": `${Math.min(20, len)}px` };
}

let rs = null;
function rsDown(h, e) {
  if (!canTransform.value || !box.value) return;
  const t = targets();
  if (!t) return;
  const el = props.el, cfg = cfgOf(el), s = props.scale || 1;
  const th = ((parseFloat(getComputedStyle(t.w).rotate) || 0) * Math.PI) / 180;
  const ux = [Math.cos(th), Math.sin(th)], uy = [-Math.sin(th), Math.cos(th)];
  const r = t.inner.getBoundingClientRect();
  const W0 = t.inner.offsetWidth, H0 = t.inner.offsetHeight;
  const sx = h.includes("r") ? 1 : h.includes("l") ? -1 : 0;
  const sy = h.includes("b") ? 1 : h.includes("t") ? -1 : 0;
  const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
  // titik tumpu = sisi/sudut yang berlawanan dengan titik yang ditarik (posisi layar, tetap selama menarik)
  const A = [cx - (ux[0] * sx * W0 * s) / 2 - (uy[0] * sy * H0 * s) / 2, cy - (ux[1] * sx * W0 * s) / 2 - (uy[1] * sy * H0 * s) / 2];
  const hn = cfg.hSel ? t.inner.querySelector(cfg.hSel) : null;
  rs = {
    h, sx, sy, s, ux, uy, A, W0, H0, cfg, hn0: hn ? hn.offsetHeight : H0,
    z: { w: Number(el.w) || 190, h: Number(el.h) || 250, size: Number(el.size) || (el.type === "countdown" ? 20 : 16), bh: Number(el.bh) || 0 },
    px: e.clientX, py: e.clientY, dirty: false, busy: false
  };
  e.currentTarget.setPointerCapture?.(e.pointerId);
  e.preventDefault();
  e.stopPropagation();
}
function rsMove(e) {
  if (!rs) return;
  rs.px = e.clientX; rs.py = e.clientY; rs.dirty = true;
  if (!rs.busy) rsApply();
}
function rsCorner(el, q, f) {
  const c = q.cfg, z = q.z, W = Math.round(q.W0 * f);
  const fw = (v) => clampN(v, c.wr[0], c.wr[1]);
  switch (el.type) {
    case "image": { const w = clampN(Math.round(z.w * f), 40, 400); el.w = w; el.h = el.shape === "circle" ? w : clampN(Math.round(z.h * f), 40, 520); break; }
    case "map": el.bw = fw(W); el.h = clampN(Math.round(q.hn0 * f), c.hr[0], c.hr[1]); break;
    case "rsvp": case "giftcard": el.bw = fw(W); break;
    case "button": el.size = clampN(Math.round(z.size * f), 10, 40); el.bw = fw(W); el.bh = clampN(Math.round(q.H0 * f), c.hr[0], c.hr[1]); break;
    case "countdown": el.size = clampN(Math.round(z.size * f), 10, 48); el.bw = fw(W); el.bh = clampN(Math.round(q.hn0 * f), c.hr[0], c.hr[1]); break;
    default: el.size = clampN(Math.round(z.size * f), 8, 120); el.bw = fw(W); if (z.bh) el.bh = clampN(Math.round(z.bh * f), c.hr[0], c.hr[1]);
  }
}
function rsEdge(el, q, Wn, Hn) {
  const c = q.cfg, z = q.z, circle = el.type === "image" && el.shape === "circle";
  if (q.sx) {
    const dW = Wn - q.W0;
    if (el.type === "image") { const w = clampN(Math.round(z.w + dW), c.wr[0], c.wr[1]); el.w = w; if (circle) el.h = w; }
    else el[c.w] = clampN(Math.round(Wn), c.wr[0], c.wr[1]);
  }
  if (q.sy && c.h) {
    const dH = Hn - q.H0;
    if (circle) { const w = clampN(Math.round(z.w + dH), c.wr[0], c.wr[1]); el.w = w; el.h = w; }
    else if (el.type === "image") el.h = clampN(Math.round(z.h + dH), c.hr[0], c.hr[1]);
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
    const px = q.px - q.A[0], py = q.py - q.A[1];
    const pu = px * q.ux[0] + py * q.ux[1]; // jarak titik tumpu → jari, searah sumbu-x elemen (layar px)
    const pv = px * q.uy[0] + py * q.uy[1];
    if (q.sx && q.sy) {
      const w0 = q.W0 * q.s, h0 = q.H0 * q.s;
      rsCorner(el, q, clampN((pu * q.sx * w0 + pv * q.sy * h0) / (w0 * w0 + h0 * h0), 0.2, 6)); // diproyeksikan ke diagonal → bentuk tetap
    } else {
      rsEdge(el, q, (q.sx * pu) / q.s, (q.sy * pv) / q.s);
    }
    await nextTick(); // tunggu DOM memakai ukuran baru, lalu geser supaya sisi tumpu tidak ikut bergeser
    const t = targets();
    if (!t || rs !== q) break;
    const r = t.inner.getBoundingClientRect();
    const W1 = t.inner.offsetWidth, H1 = t.inner.offsetHeight;
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    const a1x = cx - (q.ux[0] * q.sx * W1 * q.s) / 2 - (q.uy[0] * q.sy * H1 * q.s) / 2;
    const a1y = cy - (q.ux[1] * q.sx * W1 * q.s) / 2 - (q.uy[1] * q.sy * H1 * q.s) / 2;
    const dx = (q.A[0] - a1x) / q.s, dy = (q.A[1] - a1y) / q.s;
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
  if (q && props.el) emit("move", { id: props.el.id, dx: Number(props.el.dx) || 0, dy: Number(props.el.dy) || 0 }); // catat posisi akhir lewat jalur yang sama dengan geser
  measureSoon();
}
function centerPt() {
  const b = box.value, cr = cont.getBoundingClientRect();
  return { cx: cr.left + b.x + b.w / 2, cy: cr.top + b.y + b.h / 2 };
}
let rt = null;
const ang = (e, c) => (Math.atan2(e.clientY - c.cy, e.clientX - c.cx) * 180) / Math.PI;
function rtDown(e) {
  if (!canRotate.value || !box.value) return;
  const c = centerPt();
  rt = { ...c, a0: ang(e, c), r0: Number(props.el.rot) || 0, snapped: false };
  e.currentTarget.setPointerCapture?.(e.pointerId);
  e.preventDefault(); e.stopPropagation();
}
function rtMove(e) {
  if (!rt) return;
  let r = rt.r0 + (ang(e, rt) - rt.a0);
  r = ((((r + 180) % 360) + 360) % 360) - 180;
  const near = Math.round(r / 45) * 45;
  const snap = Math.abs(r - near) < 4;
  if (snap) r = near;
  if (snap && !rt.snapped) navigator.vibrate?.(8);
  rt.snapped = snap;
  props.el.rot = Math.round(r);
  measureSoon();
}
function rtUp() { rt = null; measureSoon(); }

function resetPos() {
  const t = targets();
  if (t) { t.w.style.translate = ""; t.w.style.rotate = ""; }
  if (props.el && props.el.rot) props.el.rot = 0;
  if (props.el) { if (props.el.bw) props.el.bw = 0; if (props.el.bh) props.el.bh = 0; } // lebar/tinggi kembali otomatis (foto & peta tetap)
  emit("move", { id: props.id, dx: 0, dy: 0 });
  measureSoon();
}
</script>

<template>
  <div ref="root" class="eh-root">
    <template v-if="box && !foreign">
      <div class="eh-frame" :class="{ small }" :style="frameStyle">
        <template v-if="canTransform">
          <!-- garis tepi: tarik lebar / tinggi saja (dilonjongkan) -->
          <template v-for="c in ['t', 'r', 'b', 'l']" :key="c">
            <span v-if="(c === 'l' || c === 'r') || hasH" class="eh-edge" :class="c" :style="edgeStyle(c)" :aria-label="c === 'l' || c === 'r' ? 'Ubah lebar' : 'Ubah tinggi'" @pointerdown="rsDown(c, $event)" @pointermove="rsMove" @pointerup="rsUp" @pointercancel="rsUp"><i /></span>
          </template>
          <!-- titik sudut: perbesar / perkecil proporsional -->
          <span v-for="c in ['tl', 'tr', 'bl', 'br']" :key="c" class="eh-corner" :class="c" aria-label="Perbesar / perkecil" @pointerdown="rsDown(c, $event)" @pointermove="rsMove" @pointerup="rsUp" @pointercancel="rsUp"><i /></span>
        </template>
      </div>
      <div v-if="guide !== null" class="eh-guide" :style="{ left: guide + 'px' }" />
      <div v-if="actions" class="eh-bar" :style="{ ...barStyle, width: BW + 'px' }" role="toolbar" aria-label="Aksi elemen" @pointerdown.stop @mousedown.prevent>
        <button type="button" aria-label="Duplikat" title="Duplikat" @click.stop="emit('duplicate')"><UIcon name="i-lucide-copy-plus" /></button>
        <button v-if="offset" type="button" aria-label="Kembalikan posisi & ukuran" title="Kembalikan posisi & ukuran" @click.stop="resetPos"><UIcon name="i-lucide-rotate-ccw" /></button>
        <button type="button" class="danger" aria-label="Hapus" title="Hapus" @click.stop="emit('delete')"><UIcon name="i-lucide-trash-2" /></button>
      </div>
      <button v-if="canRotate" type="button" class="eh-move eh-rot" :style="rotStyle" aria-label="Putar elemen" title="Putar elemen" @pointerdown="rtDown" @pointermove="rtMove" @pointerup="rtUp" @pointercancel="rtUp" @mousedown.prevent><UIcon name="i-lucide-rotate-cw" /></button>
      <button type="button" class="eh-move" :style="moveStyleShift" aria-label="Geser elemen" title="Geser elemen" @pointerdown="down" @pointermove="moveEv" @pointerup="up" @pointercancel="up" @mousedown.prevent><UIcon name="i-lucide-move" /></button>
    </template>
  </div>
</template>

<style scoped>
/* Tampilan ala Canva: garis tipis ungu, titik sudut putih kecil, handle sisi berbentuk pil kecil, toolbar kompak */
.eh-root { --eh: #8b3dff; position: absolute; inset: 0; z-index: 20; pointer-events: none; }
.eh-frame { position: absolute; border: 1.5px solid var(--eh); box-shadow: 0 0 0 1px rgba(255, 255, 255, .45); pointer-events: none; }
.eh-edge { position: absolute; display: flex; align-items: center; justify-content: center; pointer-events: auto; touch-action: none; z-index: 2; }
.eh-edge i { display: block; box-sizing: border-box; background: #fff; border: 1.5px solid var(--eh); box-shadow: 0 1px 3px rgba(15, 23, 42, .28); border-radius: 999px; }
.eh-edge.t, .eh-edge.b { cursor: ns-resize; }
.eh-edge.t i, .eh-edge.b i { width: var(--pl, 20px); height: 8px; }
.eh-edge.l, .eh-edge.r { cursor: ew-resize; }
.eh-edge.l i, .eh-edge.r i { width: 8px; height: var(--pl, 20px); }
.eh-corner { position: absolute; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; pointer-events: auto; touch-action: none; }
.eh-corner i { width: 12px; height: 12px; border-radius: 50%; background: #fff; border: 1.5px solid var(--eh); box-shadow: 0 1px 3px rgba(15, 23, 42, .3); }
.eh-corner.tl { left: -18px; top: -18px; cursor: nwse-resize; }
.eh-corner.tr { right: -18px; top: -18px; cursor: nesw-resize; }
.eh-corner.bl { left: -18px; bottom: -18px; cursor: nesw-resize; }
.eh-corner.br { right: -18px; bottom: -18px; cursor: nwse-resize; }
.eh-frame.small .eh-corner.tl { left: -28px; top: -28px; }
.eh-frame.small .eh-corner.tr { right: -28px; top: -28px; }
.eh-frame.small .eh-corner.bl { left: -28px; bottom: -28px; }
.eh-frame.small .eh-corner.br { right: -28px; bottom: -28px; }
.eh-guide { position: absolute; top: 0; bottom: 0; width: 0; border-left: 1px solid #ff3d9a; pointer-events: none; }
.eh-bar { position: absolute; display: flex; padding: 3px; height: 40px; box-sizing: border-box; border-radius: 12px; background: #fff; box-shadow: 0 2px 10px rgba(15, 23, 42, .2), 0 0 0 1px rgba(15, 23, 42, .06); pointer-events: auto; }
.eh-bar button { position: relative; flex: 1 1 0; height: 34px; display: inline-flex; align-items: center; justify-content: center; border-radius: 9px; color: #334155; font-size: 18px; -webkit-tap-highlight-color: transparent; }
.eh-bar button + button::before { content: ""; position: absolute; left: 0; top: 8px; bottom: 8px; width: 1px; background: #e5e7eb; }
.eh-bar button:active { background: #f1f5f9; }
.eh-bar button.danger { color: #dc2626; }
.eh-move { position: absolute; width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; background: #fff; color: #334155; font-size: 18px; box-shadow: 0 2px 10px rgba(15, 23, 42, .2), 0 0 0 1px rgba(15, 23, 42, .06); pointer-events: auto; touch-action: none; cursor: grab; -webkit-tap-highlight-color: transparent; }
.eh-rot { cursor: grab; }
.eh-move:active { cursor: grabbing; background: #f3e8ff; color: #7e22ce; }
</style>
