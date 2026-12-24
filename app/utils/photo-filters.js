// utils/photo-filters.js
// Daftar filter foto + pengubah nilai fx menjadi CSS filter (dipakai picker dan PageStage, jadi hasilnya selalu sama).
// Kunci fx: br terang, ct kontras, sa saturasi (%, normal 100) · gs hitam putih, se sepia (%) · hr putar warna (deg) · bl blur, sh bayangan (px)
export const FILTER_GROUPS = ["Natural", "Wedding", "Film", "Hitam putih"];
export const PHOTO_FILTERS = [
  { k: "asli", l: "Asli" },
  { k: "cerah", l: "Cerah", g: "Natural", v: { br: 110, ct: 105, sa: 112 } },
  { k: "segar", l: "Segar", g: "Natural", v: { br: 106, ct: 108, sa: 132, hr: 4 } },
  { k: "lembut", l: "Lembut", g: "Natural", v: { br: 110, ct: 86, sa: 92 } },
  { k: "tajam", l: "Tajam", g: "Natural", v: { ct: 128, sa: 116, br: 98 } },
  { k: "ivory", l: "Ivory", g: "Wedding", v: { br: 112, ct: 90, sa: 82, se: 20 } },
  { k: "blush", l: "Blush", g: "Wedding", v: { br: 108, ct: 92, sa: 115, se: 22, hr: -20 } },
  { k: "keemasan", l: "Golden", g: "Wedding", v: { br: 106, ct: 104, sa: 140, se: 38, hr: -8 } },
  { k: "hangat", l: "Hangat", g: "Wedding", v: { br: 104, sa: 120, se: 26 } },
  { k: "sejuk", l: "Sejuk", g: "Wedding", v: { br: 106, ct: 96, sa: 90, hr: 14 } },
  { k: "sinema", l: "Sinema", g: "Film", v: { br: 92, ct: 124, sa: 78, se: 20 } },
  { k: "vintage", l: "Vintage", g: "Film", v: { br: 104, ct: 88, sa: 82, se: 55 } },
  { k: "retro", l: "Retro", g: "Film", v: { br: 106, ct: 112, sa: 135, se: 30, hr: -18 } },
  { k: "pudar", l: "Pudar", g: "Film", v: { br: 116, ct: 74, sa: 70, se: 14 } },
  { k: "moody", l: "Moody", g: "Film", v: { br: 84, ct: 122, sa: 72, se: 10 } },
  { k: "mono", l: "Klasik", g: "Hitam putih", v: { gs: 100, ct: 108 } },
  { k: "silver", l: "Silver", g: "Hitam putih", v: { gs: 100, br: 114, ct: 90 } },
  { k: "noir", l: "Noir", g: "Hitam putih", v: { gs: 100, br: 88, ct: 148 } },
  { k: "coklat", l: "Sepia", g: "Hitam putih", v: { gs: 100, se: 75, br: 104, ct: 96 } },
];
const BASE = { br: 100, ct: 100, sa: 100, gs: 0, se: 0, hr: 0 };

// fx untuk disimpan di elemen. "asli" → undefined (tanpa efek)
export function filterFx(key, amount = 100) {
  const p = PHOTO_FILTERS.find((f) => f.k === key);
  if (!p?.v) return undefined;
  const out = { f: key, fi: amount };
  for (const [k, v] of Object.entries(p.v)) out[k] = Math.round(BASE[k] + ((v - BASE[k]) * amount) / 100);
  return out;
}

export function filterCss(fx) {
  const f = fx || {}, out = [];
  const n = (k) => (f[k] == null ? BASE[k] : Number(f[k]));
  if (n("gs")) out.push(`grayscale(${n("gs")}%)`);
  if (n("se")) out.push(`sepia(${n("se")}%)`);
  if (n("sa") !== 100) out.push(`saturate(${n("sa")}%)`);
  if (n("hr")) out.push(`hue-rotate(${n("hr")}deg)`);
  if (n("br") !== 100) out.push(`brightness(${n("br")}%)`);
  if (n("ct") !== 100) out.push(`contrast(${n("ct")}%)`);
  if (Number(f.bl)) out.push(`blur(${Number(f.bl)}px)`); // data lama
  if (Number(f.sh)) out.push(`drop-shadow(0 ${Number(f.sh) / 2}px ${Number(f.sh)}px rgba(0,0,0,.35))`); // data lama
  return out.join(" ");
}
