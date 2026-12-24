// utils/sound-presets.js
// Pilihan suara untuk "Sound Effect" (klik / hover / buka undangan) dan "Sound Typing" (ketik di input).
// Semua suara dibuat langsung dengan WebAudio (tanpa file audio). Pilihan user disimpan di
// store.sectionContents.sound = { effect, typing } → ikut tersimpan/ter-sync seperti isi undangan lainnya.

export const EFFECT_SOUNDS = [
  {
    value: "pop",
    label: "Pop Gelembung",
    desc: "Pop pendek ala game (bawaan)",
  },
  {
    value: "bell",
    label: "Lonceng",
    desc: "Dentingan lonceng kecil yang jernih",
  },
  { value: "chime", label: "Chime", desc: "Nada naik yang manis" },
  { value: "wood", label: "Kayu", desc: "Ketukan kayu yang hangat" },
  {
    value: "sparkle",
    label: "Berkilau",
    desc: "Percikan nada tinggi yang cepat",
  },
  { value: "soft", label: "Lembut", desc: "Nada rendah yang halus" },
];
export const TYPING_SOUNDS = [
  { value: "tick", label: "Tick", desc: "Tick ringan (bawaan)" },
  {
    value: "mechanical",
    label: "Keyboard Mekanik",
    desc: "Klik tajam ala keyboard mekanik",
  },
  { value: "typewriter", label: "Mesin Tik", desc: "Ketukan mesin tik klasik" },
  {
    value: "soft",
    label: "Lembut",
    desc: "Ketukan halus hampir tak terdengar",
  },
  { value: "bubble", label: "Gelembung", desc: "Blip kecil yang naik" },
];

export const DEFAULT_EFFECT_SOUND = "pop";
export const DEFAULT_TYPING_SOUND = "tick";

// Pilihan aktif dari store (nilai tidak dikenal → bawaan)
export function soundPick(store, which) {
  const v = store?.sectionContents?.sound?.[which];
  const list = which === "typing" ? TYPING_SOUNDS : EFFECT_SOUNDS;
  return list.some((o) => o.value === v)
    ? v
    : which === "typing"
      ? DEFAULT_TYPING_SOUND
      : DEFAULT_EFFECT_SOUND;
}

export function setSoundPick(store, which, value) {
  if (!store.sectionContents) return;
  if (
    !store.sectionContents.sound ||
    typeof store.sectionContents.sound !== "object"
  )
    store.sectionContents.sound = {};
  store.sectionContents.sound[which] = value;
}

// AudioContext bersama (dipakai pratinjau di editor)
let shared = null;
export function sharedAudioContext() {
  try {
    if (typeof window === "undefined") return null;
    if (!shared)
      shared = new (window.AudioContext || window.webkitAudioContext)();
    if (shared.state === "suspended") shared.resume().catch(() => {});
    return shared;
  } catch {
    return null;
  }
}

// Satu nada: o = { type, f0, f1, dur, vol, lp0, lp1, at (jeda mulai, detik) }
function tone(ctx, o) {
  const t0 = ctx.currentTime + (o.at || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  let last = osc;
  if (o.lp0) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(o.lp0, t0);
    filter.frequency.exponentialRampToValueAtTime(
      o.lp1 || o.lp0,
      t0 + o.dur * 0.7,
    );
    osc.connect(filter);
    last = filter;
  }
  last.connect(gain);
  gain.connect(ctx.destination);
  osc.type = o.type || "sine";
  osc.frequency.setValueAtTime(o.f0, t0);
  if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur * 0.85);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(o.vol, t0 + Math.min(0.01, o.dur / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
  osc.start(t0);
  osc.stop(t0 + o.dur + 0.01);
}

// Letupan derau pendek (untuk klik mekanik)
function noise(ctx, { dur = 0.03, vol = 0.12, hp = 1500, at = 0 }) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = hp;
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + at;
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t0);
}

// ── Sound Effect: tiap preset punya suara untuk click / hover / open ──
const EFFECTS = {
  // sama persis dengan suara bawaan sebelumnya
  pop: {
    click: [
      {
        type: "sine",
        f0: 520,
        f1: 220,
        dur: 0.13,
        vol: 0.28,
        lp0: 1800,
        lp1: 400,
      },
    ],
    hover: [
      {
        type: "sine",
        f0: 680,
        f1: 360,
        dur: 0.08,
        vol: 0.1,
        lp0: 2000,
        lp1: 600,
      },
    ],
    open: [320, 480, 640].map((f, i) => ({
      type: "sine",
      f0: f,
      f1: f * 0.45,
      dur: 0.15,
      vol: 0.22,
      lp0: 2000,
      lp1: 500,
      at: i * 0.1,
    })),
  },
  bell: {
    click: [
      { type: "sine", f0: 1320, dur: 0.35, vol: 0.14 },
      { type: "sine", f0: 1980, dur: 0.25, vol: 0.05 },
    ],
    hover: [{ type: "sine", f0: 1760, dur: 0.14, vol: 0.06 }],
    open: [988, 1319, 1760].map((f, i) => ({
      type: "sine",
      f0: f,
      dur: 0.5,
      vol: 0.13,
      at: i * 0.12,
    })),
  },
  chime: {
    click: [{ type: "triangle", f0: 700, f1: 1050, dur: 0.18, vol: 0.16 }],
    hover: [{ type: "triangle", f0: 880, f1: 1000, dur: 0.09, vol: 0.07 }],
    open: [523, 659, 784, 1047].map((f, i) => ({
      type: "triangle",
      f0: f,
      dur: 0.28,
      vol: 0.14,
      at: i * 0.09,
    })),
  },
  wood: {
    click: [
      {
        type: "triangle",
        f0: 300,
        f1: 140,
        dur: 0.07,
        vol: 0.3,
        lp0: 1200,
        lp1: 300,
      },
    ],
    hover: [
      {
        type: "triangle",
        f0: 360,
        f1: 200,
        dur: 0.045,
        vol: 0.12,
        lp0: 1200,
        lp1: 400,
      },
    ],
    open: [220, 260, 330].map((f, i) => ({
      type: "triangle",
      f0: f,
      f1: f * 0.5,
      dur: 0.09,
      vol: 0.28,
      lp0: 1200,
      lp1: 300,
      at: i * 0.11,
    })),
  },
  sparkle: {
    click: [1568, 2093].map((f, i) => ({
      type: "sine",
      f0: f,
      dur: 0.12,
      vol: 0.1,
      at: i * 0.04,
    })),
    hover: [{ type: "sine", f0: 2349, dur: 0.06, vol: 0.05 }],
    open: [1047, 1319, 1568, 2093, 2637].map((f, i) => ({
      type: "sine",
      f0: f,
      dur: 0.16,
      vol: 0.09,
      at: i * 0.06,
    })),
  },
  soft: {
    click: [
      {
        type: "sine",
        f0: 260,
        f1: 200,
        dur: 0.16,
        vol: 0.2,
        lp0: 900,
        lp1: 300,
      },
    ],
    hover: [
      {
        type: "sine",
        f0: 320,
        f1: 260,
        dur: 0.08,
        vol: 0.07,
        lp0: 900,
        lp1: 400,
      },
    ],
    open: [196, 262, 330].map((f, i) => ({
      type: "sine",
      f0: f,
      dur: 0.3,
      vol: 0.18,
      lp0: 900,
      lp1: 300,
      at: i * 0.12,
    })),
  },
};

export function PlayEffect(ctx, preset, kind = "click") {
  if (!ctx) return;
  const spec = EFFECTS[preset] || EFFECTS[DEFAULT_EFFECT_SOUND];
  (spec[kind] || spec.click).forEach((t) => tone(ctx, t));
}

// ── Sound Typing ──
export function PlayTyping(ctx, preset = DEFAULT_TYPING_SOUND) {
  if (!ctx) return;
  switch (preset) {
    case "mechanical":
      noise(ctx, { dur: 0.025, vol: 0.14, hp: 2500 });
      tone(ctx, {
        type: "square",
        f0: 180,
        f1: 90,
        dur: 0.04,
        vol: 0.05,
        lp0: 900,
        lp1: 300,
      });
      break;
    case "typewriter":
      noise(ctx, { dur: 0.04, vol: 0.12, hp: 900 });
      tone(ctx, {
        type: "square",
        f0: 420,
        f1: 200,
        dur: 0.05,
        vol: 0.07,
        lp0: 1500,
        lp1: 400,
      });
      break;
    case "soft":
      tone(ctx, { type: "sine", f0: 500, f1: 380, dur: 0.035, vol: 0.05 });
      break;
    case "bubble":
      tone(ctx, {
        type: "sine",
        f0: 420,
        f1: 820,
        dur: 0.06,
        vol: 0.09,
        lp0: 2000,
        lp1: 1200,
      });
      break;
    default: // tick (bawaan)
      tone(ctx, { type: "square", f0: 900, f1: 600, dur: 0.045, vol: 0.06 });
  }
}
