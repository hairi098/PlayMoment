// utils/page-fonts.js
// Katalog font Google Fonts untuk editor undangan + loader (lazy) + sambungan opsional ke Google Fonts Developer API.
// Nilai font yang disimpan di elemen tetap berupa string CSS font-family, mis. "'Great Vibes', cursive" — sama seperti PAGE_FONTS lama.
// Tanda "*" di belakang nama = font punya bobot 700 (tombol B memakai bold asli, bukan bold tiruan browser).

export const FONT_CATS = [
  { key: "bawaan", label: "Bawaan" },
  { key: "script", label: "Script" },
  { key: "serif", label: "Serif" },
  { key: "sans", label: "Sans" },
  { key: "disPlay", label: "DisPlay" },
  { key: "hand", label: "Tulisan tangan" },
  { key: "mono", label: "Mono" },
];

const RAW = {
  script:
    "Great Vibes,Dancing Script*,Pacifico,Allura,Alex Brush,Sacramento,Parisienne,Satisfy,Tangerine*,Italianno,Pinyon Script,Mrs Saint Delafield,Herr Von Muellerhoff,Monsieur La Doulaise,Petit Formal Script,Rouge Script,Playball,Kaushan Script,Courgette,Cookie,Yellowtail,Marck Script,Lobster,Lobster Two*,Arizonia,Clicker Script,Condiment,Damion,Euphoria Script,Niconne,Norican,Rochester,Seaweed Script,Sofia,Meddon,Mr De Haviland,Mr Dafoe,Mrs Sheppards,Bilbo Swash Caps,Birthstone,Imperial Script,Ephesis,Fleur De Leah,Gwendolyn,Hurricane,Licorice,Luxurious Script,Mea Culpa,Oooh Baby,Passions Conflict,Qwitcher Grypen,Send Flowers,Splash,The Nautigal,Waterfall,WindSong,Whisper,Style Script,Vujahday Script,Water Brush,Updock,Tapestry,Moon Dance,Love Light,Lovers Quarrel,Island Moments,Inspiration,Explora,Comforter,Carattere,Babylonica,Bonheur Royale,Corinthia,Dr Sugiyama,Engagement",
  serif:
    "Playfair DisPlay*,Lora*,Merriweather*,Cormorant Garamond*,Cormorant*,Cormorant Infant*,Cormorant SC*,Cormorant Upright,EB Garamond*,Libre Baskerville*,Libre Caslon Text*,Crimson Text*,Crimson Pro*,Cinzel*,Cinzel Decorative*,Bodoni Moda*,DM Serif DisPlay,DM Serif Text,Abril Fatface,Spectral*,Noto Serif*,PT Serif*,Old Standard TT*,Gilda DisPlay,Marcellus,Cardo*,Vollkorn*,Source Serif 4*,Frank Ruhl Libre*,Prata,Rufina*,Bellefair,Italiana,Forum,Fraunces*,Young Serif,Playfair DisPlay SC*,Gloock,Instrument Serif,Newsreader*,Alegreya*,Bitter*,Zilla Slab*,Roboto Slab*,Arvo*,Domine*,Aleo*,Rozha One,Yeseva One,Lustria,Trirong*,Taviraj*,Judson*,Quattrocento*,Sorts Mill Goudy,Cantata One,Suranna,Habibi,Fanwood Text,Ovo",
  sans: "Montserrat*,Poppins*,Raleway*,Open Sans*,Roboto*,Lato*,Nunito*,Nunito Sans*,Quicksand*,Josefin Sans*,Inter*,DM Sans*,Manrope*,Work Sans*,Mulish*,Karla*,Rubik*,Outfit*,Jost*,Urbanist*,Plus Jakarta Sans*,Figtree*,Lexend*,Lexend Deca*,Sora*,Barlow*,Barlow Condensed*,Oswald*,Archivo*,Cabin*,Questrial,Didact Gothic,Comfortaa*,Varela Round,Kanit*,Prompt*,Fira Sans*,PT Sans*,Source Sans 3*,Noto Sans*,IBM Plex Sans*,Hind*,Ubuntu*,Catamaran*,Tenor Sans,Antic,Poiret One,Syncopate*,Julius Sans One,Red Hat DisPlay*,Epilogue*,Space Grotesk*,League Spartan*,Albert Sans*,Be Vietnam Pro*,Readex Pro*",
  disPlay:
    "Bebas Neue,Righteous,Fredoka*,Bungee,Monoton,Alfa Slab One,Bangers,Chewy,Luckiest Guy,Press Start 2P,Special Elite,Federo,Limelight,Unica One,Orbitron*,Audiowide,Russo One,Black Ops One,Staatliches,Anton,Fjalla One,Archivo Black,Rammetto One,Titan One,Baloo 2*,Shrikhand,Paytone One,Gravitas One,Fascinate,Fugaz One,Erica One,Bowlby One,Lilita One,Ultra,Sigmar One,Spicy Rice,Rubik Mono One,Cabin Sketch*,Sansita Swashed*,Josefin Slab*,Rye,Sancreek,Emilys Candy",
  hand: "Caveat*,Shadows Into Light,Reenie Beanie,Homemade Apple,Nothing You Could Do,La Belle Aurore,Over the Rainbow,Covered By Your Grace,Indie Flower,Patrick Hand,Kalam*,Handlee,Gloria Hallelujah,Architects Daughter,Rock Salt,Permanent Marker,Amatic SC*,Gaegu*,Just Another Hand,Sue Ellen Francisco,Zeyada,Waiting for the Sunrise,Swanky and Moo Moo,Cedarville Cursive,Mynerve,Delicious Handrawn,Nanum Pen Script,Gochi Hand,Sriracha,Itim,Mali*,Pangolin,Short Stack,Schoolbell,Crafty Girls,Annie Use Your Telescope,Give You Glory,Loved by the King,Kristi,Dawning of a New Day,Sunshiney",
  mono: "Roboto Mono*,JetBrains Mono*,Space Mono*,IBM Plex Mono*,Fira Code*,Source Code Pro*,DM Mono,Inconsolata*,Courier Prime*,Cutive Mono",
};
const GENERIC = {
  script: "cursive",
  hand: "cursive",
  serif: "serif",
  sans: "sans-serif",
  disPlay: "sans-serif",
  mono: "monospace",
};

export const fontValue = (name, generic = "sans-serif") =>
  `'${name}', ${generic}`;

/** Daftar font Google yang sudah dikurasi: [{ name, cat, bold, value }] */
export const GOOGLE_FONTS = Object.entries(RAW).flatMap(([cat, str]) =>
  str.split(",").map((s) => {
    const bold = s.endsWith("*");
    const name = s.replace(/\*$/, "").trim();
    return { name, cat, bold, value: fontValue(name, GENERIC[cat]) };
  }),
);
const INDEX = new Map(GOOGLE_FONTS.map((f) => [f.name.toLowerCase(), f]));

/** Nama keluarga pertama dari nilai CSS font-family: "'Great Vibes', cursive" → "Great Vibes" */
export function fontNameOf(value) {
  const first = String(value || "")
    .split(",")[0]
    .trim()
    .replace(/^["']|["']$/g, "");
  return first;
}
export const sameFont = (a, b) =>
  !!a && !!b && fontNameOf(a).toLowerCase() === fontNameOf(b).toLowerCase();

const SYSTEM = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
  "inherit",
  "georgia",
  "times new roman",
  "times",
  "arial",
  "helvetica",
  "verdana",
  "tahoma",
  "trebuchet ms",
  "courier new",
  "courier",
  "segoe ui",
  "ui-sans-serif",
  "ui-serif",
]);

/** URL stylesheet Google Fonts untuk SATU keluarga (satu per satu supaya nama yang salah tidak menggagalkan font lain). */
export function googleFontCss(name, bold = false) {
  const fam = encodeURIComponent(name).replace(/%20/g, "+");
  return `https://fonts.googleapis.com/css2?family=${fam}${bold ? ":wght@400;700" : ""}&disPlay=swap`;
}

const loaded = new Set();
const linkP = new Map(); // key font → promise (selesai saat <link> stylesheet termuat / gagal)
/** Pasang <link> font ke <head> (hanya sekali per font). Aman dipanggil berulang & di server (diabaikan). */
export function loadFont(name, bold = false) {
  if (typeof document === "undefined" || !name) return;
  const key = name.toLowerCase() + (bold ? "|b" : "");
  if (loaded.has(key)) return;
  loaded.add(key);
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = googleFontCss(name, bold);
  l.dataset.pf = "1";
  linkP.set(
    key,
    new Promise((res) => {
      l.onload = res;
      l.onerror = res;
    }),
  );
  document.head.appendChild(l);
}

/** Promise yang selesai saat file font benar-benar siap dipakai (maks. 6 dtk, tidak pernah reject). */
export function fontReady(name, bold = false) {
  if (typeof document === "undefined" || !name) return Promise.resolve();
  loadFont(name, bold);
  const key = name.toLowerCase() + (bold ? "|b" : "");
  const job = (linkP.get(key) || Promise.resolve())
    .then(() => document.fonts?.load?.(`${bold ? 700 : 400} 24px "${name}"`))
    .catch(() => {});
  return Promise.race([job, new Promise((res) => setTimeout(res, 6000))]).then(
    () => {},
  );
}

/** Dipanggil saat sebuah elemen ditampilkan (editor/preview/undangan tamu): pastikan fontnya termuat. */
export function ensureFontValue(value, bold = false, skip = []) {
  const name = fontNameOf(value);
  if (!name || SYSTEM.has(name.toLowerCase())) return;
  if (skip.some((s) => sameFont(s, value))) return;
  const known = INDEX.get(name.toLowerCase());
  loadFont(name, bold && (known ? known.bold : true));
}

/** Untuk SSR/useHead di halaman tamu: daftar <link> untuk kumpulan nilai font yang dipakai. */
export function fontLinksFor(values, skip = []) {
  const seen = new Set();
  const out = [];
  for (const v of values || []) {
    const name = fontNameOf(v);
    if (!name || SYSTEM.has(name.toLowerCase()) || seen.has(name.toLowerCase()))
      continue;
    if (skip.some((s) => sameFont(s, v))) continue;
    seen.add(name.toLowerCase());
    const known = INDEX.get(name.toLowerCase());
    out.push({
      rel: "stylesheet",
      href: googleFontCss(name, known ? known.bold : false),
    });
  }
  return out;
}

// ── Sambungan Google Fonts Developer API (opsional, butuh API key) ──
const CAT_MAP = {
  "sans-serif": "sans",
  serif: "serif",
  disPlay: "disPlay",
  handwriting: "hand",
  monospace: "mono",
};
let apiCache = null;
export async function fetchGoogleFontList(apiKey) {
  if (apiCache) return apiCache;
  try {
    const s = sessionStorage.getItem("pf-gf-list");
    if (s) return (apiCache = JSON.parse(s));
  } catch {
    /* abaikan */
  }
  const res = await fetch(
    `https://www.googleapis.com/webfonts/v1/webfonts?key=${encodeURIComponent(apiKey)}&sort=popularity&fields=items(family,category,variants)`,
  );
  if (!res.ok) throw new Error("Google Fonts API " + res.status);
  const json = await res.json();
  apiCache = (json.items || []).map((it) => {
    const cat = CAT_MAP[it.category] || "sans";
    const g = cat === "hand" ? "cursive" : GENERIC[cat];
    return {
      name: it.family,
      cat,
      bold: (it.variants || []).includes("700"),
      value: fontValue(it.family, g),
    };
  });
  try {
    sessionStorage.setItem("pf-gf-list", JSON.stringify(apiCache));
  } catch {
    /* kuota penuh: abaikan */
  }
  return apiCache;
}
