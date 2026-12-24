// app/utils/photo-crop.js
// Geometri & render untuk modal Crop Foto (PhotoCropModal.vue) — murni, tanpa Vue, jadi gampang dites.
//
// Satuan: "piksel dasar" = piksel asli foto SETELAH diputar kelipatan 90° (lebar dasar bw × tinggi dasar bh).
// Titik asal (0,0) = tengah foto. Kotak crop { x, y, w, h } berada di bingkai layar (sejajar sumbu),
// sedangkan foto bisa miring sebesar `angle` derajat (Luruskan) di dalam bingkai itu.
// Urutan transformasi foto: putar 90° × q → balik (flipX / flipY) → miring `angle`.

export const EPS = 0.5;
export const KNOWN_RATIOS = [[1, 1], [9, 16], [16, 9], [3, 4], [4, 3], [2, 3], [3, 2], [4, 5], [5, 4]];

const rad = (deg) => (deg * Math.PI) / 180;

// Apakah kotak r seluruhnya berada di dalam foto (yang sudah dimiringkan) DAN di dalam kotak dasar?
export function rectInside(r, bw, bh, angle = 0) {
  const hw = bw / 2, hh = bh / 2;
  const t = rad(angle), cs = Math.cos(t), sn = Math.sin(t);
  const pts = [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]];
  for (const [px, py] of pts) {
    if (px < -hw - EPS || px > hw + EPS || py < -hh - EPS || py > hh + EPS) return false;
    const u = px * cs + py * sn;
    const v = -px * sn + py * cs;
    if (Math.abs(u) > hw + EPS || Math.abs(v) > hh + EPS) return false;
  }
  return true;
}

export const lerpRect = (a, b, t) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t
});

// Dari kotak valid `prev` menuju `cand`: kalau cand keluar foto, berhenti tepat di batasnya.
export function approachRect(prev, cand, bw, bh, angle) {
  if (rectInside(cand, bw, bh, angle)) return cand;
  let lo = 0, hi = 1;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (rectInside(lerpRect(prev, cand, mid), bw, bh, angle)) lo = mid; else hi = mid;
  }
  return lerpRect(prev, cand, lo);
}

// Geser kotak: tiap sumbu dicoba terpisah supaya bisa "menyusur" tepi foto.
export function moveRect(last, cand, bw, bh, angle) {
  const nx = approachRect(last, { ...last, x: cand.x }, bw, bh, angle);
  return approachRect(nx, { ...nx, y: cand.y }, bw, bh, angle);
}

// Kalau r keluar foto → kecilkan di sekeliling titik tengahnya (rasio tetap); kalau tengahnya pun di luar, kecilkan dari tengah foto.
export function fitRectInside(r, bw, bh, angle) {
  if (rectInside(r, bw, bh, angle)) return r;
  const centers = [[r.x + r.w / 2, r.y + r.h / 2], [0, 0]];
  for (const [cx, cy] of centers) {
    const mk = (f) => ({ x: cx - (r.w * f) / 2, y: cy - (r.h * f) / 2, w: r.w * f, h: r.h * f });
    if (!rectInside(mk(0.02), bw, bh, angle)) continue;
    let lo = 0.02, hi = 1;
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      if (rectInside(mk(mid), bw, bh, angle)) lo = mid; else hi = mid;
    }
    return mk(lo);
  }
  return { x: -bw / 4, y: -bh / 4, w: bw / 2, h: bh / 2 };
}

// Kotak terbesar dengan rasio `ratio` (0 = bebas → seluruh foto) yang masih muat, berpusat di (cx, cy).
export function maxRectFor(ratio, bw, bh, angle, cx = 0, cy = 0) {
  if (!ratio) return fitRectInside({ x: -bw / 2, y: -bh / 2, w: bw, h: bh }, bw, bh, angle);
  let w = bw, h = w / ratio;
  if (h > bh) { h = bh; w = h * ratio; }
  return fitRectInside({ x: cx - w / 2, y: cy - h / 2, w, h }, bw, bh, angle);
}

// Ubah ukuran dari gagang `mode` (n, s, e, w, ne, nw, se, sw). lock = rasio w/h (0 = bebas). dx, dy dalam piksel dasar.
export function resizeRect(r0, mode, dx, dy, lock, minS) {
  const hasN = mode.includes("n"), hasS = mode.includes("s"), hasE = mode.includes("e"), hasW = mode.includes("w");
  let x1 = r0.x, y1 = r0.y, x2 = r0.x + r0.w, y2 = r0.y + r0.h;
  if (!lock) {
    if (hasW) x1 = Math.min(x1 + dx, x2 - minS);
    if (hasE) x2 = Math.max(x2 + dx, x1 + minS);
    if (hasN) y1 = Math.min(y1 + dy, y2 - minS);
    if (hasS) y2 = Math.max(y2 + dy, y1 + minS);
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  const corner = (hasN || hasS) && (hasE || hasW);
  if (corner) {
    const ax = hasW ? x2 : x1, ay = hasN ? y2 : y1; // sudut seberang = jangkar
    const px = (hasE ? x2 : x1) + dx, py = (hasS ? y2 : y1) + dy;
    let w = Math.max(Math.abs(px - ax), Math.abs(py - ay) * lock, minS);
    const h = w / lock;
    return { x: hasW ? ax - w : ax, y: hasN ? ay - h : ay, w, h };
  }
  if (hasE || hasW) {
    const w = Math.max(minS, r0.w + (hasE ? dx : -dx)), h = w / lock;
    return { x: hasE ? r0.x : r0.x + r0.w - w, y: r0.y + (r0.h - h) / 2, w, h };
  }
  const h = Math.max(minS / lock, r0.h + (hasS ? dy : -dy)), w = h * lock;
  return { x: r0.x + (r0.w - w) / 2, y: hasS ? r0.y : r0.y + r0.h - h, w, h };
}

// Ukuran keluaran: sisi terpanjang dibatasi `maxSide` px.
export function outputSize(rect, maxSide = 2400) {
  const f = Math.min(1, maxSide / Math.max(rect.w, rect.h, 1));
  return { cw: Math.max(1, Math.round(rect.w * f)), ch: Math.max(1, Math.round(rect.h * f)) };
}

// Gambar hasil crop ke ctx (kanvas berukuran cw × ch). nat = { w, h } ukuran asli foto.
export function drawCrop(ctx, im, nat, o) {
  const { rect, angle = 0, flipX = false, flipY = false, q = 0, cw, ch } = o;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.save();
  ctx.translate(cw / 2, ch / 2);
  ctx.scale(cw / rect.w, ch / rect.h);
  ctx.translate(-(rect.x + rect.w / 2), -(rect.y + rect.h / 2));
  ctx.rotate(rad(angle));
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  ctx.rotate((q * Math.PI) / 2);
  ctx.drawImage(im, -nat.w / 2, -nat.h / 2, nat.w, nat.h);
  ctx.restore();
}

// Label rasio (mis. "2 : 3") untuk lencana di atas kotak crop
export function ratioLabel(lock) {
  if (!lock) return "";
  const hit = KNOWN_RATIOS.find(([a, b]) => Math.abs(a / b - lock) < 0.004);
  return hit ? `${hit[0]} : ${hit[1]}` : lock.toFixed(2);
}
