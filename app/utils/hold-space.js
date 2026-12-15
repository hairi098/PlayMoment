// utils/hold-space.js
// MENGHAPUS elemen = hanya menghapus elemen itu. Elemen lain TIDAK boleh bergeser.
//
// Kenapa tanpa ini bergeser: elemen disusun berurutan dari atas ke bawah (tiap elemen = tinggi + jarak atas `mt`), dan isi halaman
// diletakkan di tengah secara vertikal. Elemen dihapus → elemen di bawahnya naik, dan (karena di tengah) elemen di atasnya ikut turun.
//
// Cara kerja: SEBELUM elemen dihapus, ukur ruang yang ditempatinya (tinggi + margin) dari tampilan yang sedang terbuka, lalu
// "titipkan" ruang itu supaya tinggi total tidak berubah:
//   • ada elemen lain sesudahnya di wadah yang sama (halaman / Kotak)  → ruangnya ditambahkan ke jarak atas (`mt`) elemen itu
//   • elemen terakhir di dalam Kotak                                  → ditambahkan ke `tail` Kotak (padding bawah)
//   • elemen terakhir di halaman                                      → ditambahkan ke `tail` halaman (padding bawah isi), secukupnya
//     supaya isi halaman tidak bergeser karena penempatan di tengah
// Mengembalikan fungsi `release()` untuk Urungkan (semua nilai dikembalikan seperti semula).
// Panggil SEBELUM data elemen dihapus (butuh ukuran dari tampilan). Tanpa tampilan (SSR / elemen tersembunyi) = tidak melakukan apa-apa.
import { groupFlow } from "~/utils/page-defaults";

const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };

function nodeOf(id) {
  if (typeof document === "undefined" || !id) return null;
  const sel = `[data-eid="${String(id).replace(/["\\]/g, "\\$&")}"]`;
  for (const n of document.querySelectorAll(sel)) if (n.offsetHeight > 0) return n;
  return null;
}
function footprint(n) {
  const cs = getComputedStyle(n);
  return n.offsetHeight + num(cs.marginTop) + num(cs.marginBottom);
}

export function holdSpace(page, ids) {
  const undo = [];
  const set = (obj, key, val) => { undo.push([obj, key, obj[key]]); obj[key] = val; };
  const release = () => {
    for (let i = undo.length - 1; i >= 0; i -= 1) {
      const [o, k, prev] = undo[i];
      if (prev === undefined) delete o[k]; else o[k] = prev;
    }
    undo.length = 0;
  };
  try {
    if (typeof document === "undefined") return release;
    const gone = new Set((Array.isArray(ids) ? ids : [ids]).filter(Boolean));
    const flow = (Array.isArray(page?.elements) ? page.elements : []).filter((e) => e.type !== "layer");
    const blocks = groupFlow(flow);
    const live = (e) => !!e && !gone.has(e.id) && !!nodeOf(e.id); // elemen yang tetap ada DAN sedang tampil
    const jobs = []; // diukur semua dulu, baru diubah

    blocks.forEach((b, bi) => {
      if (b.box) {
        if (gone.has(b.box.id)) { // seluruh Kotak (beserta isinya) dihapus
          if (!b.els.every((e) => gone.has(e.id))) return; // isinya tertinggal (jadi elemen biasa): tata letaknya berubah, tidak dititipkan
          const n = nodeOf(b.box.id);
          if (n) jobs.push({ f: footprint(n), top: bi, flowEl: n.closest(".ps-flow"), stage: n.closest(".ps-stage") });
          return;
        }
        if (b.grid) return; // baris foto-di-samping-teks: tata letaknya grid, ruang tidak bisa dititipkan dengan aman
        b.els.forEach((e, ei) => {
          if (!gone.has(e.id)) return;
          const n = nodeOf(e.id);
          if (n) jobs.push({ f: footprint(n), inBox: b, ei });
        });
        return;
      }
      const e = b.els[0];
      if (!gone.has(e.id)) return;
      const n = nodeOf(e.id);
      if (n) jobs.push({ f: footprint(n), top: bi, flowEl: n.closest(".ps-flow"), stage: n.closest(".ps-stage") });
    });

    let tailF = 0;
    let flowEl = null;
    let stage = null;
    for (const j of jobs) {
      if (!(j.f > 0)) continue;
      if (j.inBox) {
        let target = null;
        for (let k = j.ei + 1; k < j.inBox.els.length && !target; k += 1) if (live(j.inBox.els[k])) target = j.inBox.els[k];
        if (target) set(target, "mt", num(target.mt) + j.f);
        else set(j.inBox.box, "tail", num(j.inBox.box.tail) + j.f);
        continue;
      }
      let target = null;
      for (let k = j.top + 1; k < blocks.length && !target; k += 1) {
        const first = blocks[k].box || blocks[k].els[0];
        if (live(first)) target = first;
      }
      if (target) set(target, "mt", num(target.mt) + j.f);
      else { tailF += j.f; flowEl = flowEl || j.flowEl; stage = stage || j.stage; }
    }

    if (tailF > 0 && flowEl) {
      // tinggi minimum halaman = area tempat isi diletakkan di tengah (stage "auto" = min-height, stage tetap = tingginya)
      const stageMin = stage ? (stage.classList.contains("auto") ? num(getComputedStyle(stage).minHeight) : stage.clientHeight) : flowEl.clientHeight;
      const cs = getComputedStyle(flowEl);
      const avail = stageMin - num(cs.paddingTop) - num(cs.paddingBottom);
      const inner = flowEl.querySelector(".ps-inner");
      const after = (inner?.offsetHeight || 0) - tailF; // tinggi isi sesudah elemen terakhir hilang
      const t = Math.max(0, Math.min(tailF, avail - after)); // hanya sebesar yang membuat isi tidak turun/naik karena penempatan di tengah
      if (t > 0) set(page, "tail", num(page.tail) + t);
    }
  } catch (e) {
    console.warn("holdSpace gagal (elemen tetap dihapus):", e);
  }
  return release;
}
