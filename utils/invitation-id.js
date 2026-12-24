// utils/invitation-id.js
// ID editor undangan: 5 karakter campuran huruf kecil + angka, contoh "k7x2m".
// Dijamin minimal 1 huruf dan 1 angka. Huruf/angka yang mirip (0/o, 1/l/i) dibuang
// supaya mudah dibaca & diketik. Kombinasi: 31^5 ≈ 28 juta.

const LETTERS = "abcdefghjkmnpqrstuvwxyz"; // tanpa i, l, o
const DIGITS = "23456789"; // tanpa 0, 1
const ALL = LETTERS + DIGITS;
export const EDITOR_ID_LENGTH = 5;

function randInt(max) {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    // rejection sampling supaya distribusi merata
    const limit = Math.floor(0x100000000 / max) * max;
    do {
      crypto.getRandomValues(buf);
    } while (buf[0] >= limit);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

const pick = (set) => set[randInt(set.length)];

export function createEditorId() {
  const chars = [pick(LETTERS), pick(DIGITS)];
  while (chars.length < EDITOR_ID_LENGTH) chars.push(pick(ALL));
  // acak urutan (Fisher–Yates) supaya huruf/angka wajib tidak selalu di depan
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

// true kalau `value` berbentuk ID editor: format baru (5 huruf kecil/angka, mis. "k7x2m")
// atau format lama (angka panjang, mis. "1796435199568161") supaya link lama tetap jalan.
export function isEditorId(value) {
  const v = String(value ?? "").trim();
  if (/^\d{10,}$/.test(v)) return true;
  return /^[a-z0-9]{5}$/i.test(v);
}
