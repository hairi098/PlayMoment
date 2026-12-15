// composables/useSectionAdd.js
// Jembatan antara tombol "Tambah" di nav bawah editor 1 dan halaman template (SectionTemplate) yang sedang terbuka.
// Tiap SectionTemplate mode editor mendaftar di sini; "Tambah" menambah ELEMEN (bukan halaman) ke halaman yang sedang terlihat.
import { reactive } from "vue";

const entries = reactive([]); // { visible: boolean, add(kind) => boolean }

export function registerAdder(entry) {
  if (!entries.includes(entry)) entries.push(entry);
}
export function unregisterAdder(entry) {
  const i = entries.indexOf(entry);
  if (i >= 0) entries.splice(i, 1);
}
// Tambah elemen ke halaman terlihat (yang terakhir terdaftar menang). false = tidak ada halaman terbuka.
export function addToVisible(kind) {
  for (let i = entries.length - 1; i >= 0; i--) {
    if (entries[i].visible) return !!entries[i].add(kind);
  }
  return false;
}
export const hasVisibleAdder = () => entries.some((e) => e.visible);
