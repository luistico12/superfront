// Synthesises SuperFront's original music loops (no samples, no third-party
// audio) and writes 16-bit stereo WAV files to the output directory given as
// the first argument.
import fs from "node:fs";
import path from "node:path";

const outDir = process.argv[2] ?? "/tmp/superfront-sounds";
fs.mkdirSync(outDir, { recursive: true });
const SR = 44100;
const TAU = Math.PI * 2;

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

function createTrack(seconds) {
  const len = Math.round(seconds * SR);
  const left = new Float32Array(len);
  const right = new Float32Array(len);
  return { len, left, right };
}

function onePole(buf, cutoff) {
  const a = Math.exp((-TAU * cutoff) / SR);
  let z = 0;
  for (let i = 0; i < buf.length; i++) {
    z = buf[i] * (1 - a) + z * a;
    buf[i] = z;
  }
}

function note(buf, startSec, durSec, freq, amp, opts = {}) {
  const {
    wave = "sine",
    attack = 0.01,
    decay = 0.12,
    sustain = 0.7,
    release = 0.25,
    vibrato = 0,
    vibratoRate = 5,
    pan = 0,
    filter = 0,
    detune = 0,
  } = opts;
  const start = Math.floor(startSec * SR);
  const total = Math.floor((durSec + release) * SR);
  const tmp = new Float32Array(total);
  const f = freq * Math.pow(2, detune / 1200);
  let phase = 0;
  let lfo = 0;
  for (let i = 0; i < total; i++) {
    const t = i / SR;
    let env = 1;
    if (t < attack) env = t / attack;
    else if (t < attack + decay)
      env = 1 - (1 - sustain) * ((t - attack) / decay);
    else if (t > durSec) {
      const r = Math.min(1, (t - durSec) / release);
      env = sustain * (1 - r) * (1 - r);
    } else env = sustain;
    lfo += (vibratoRate / SR) * TAU;
    const vib = vibrato ? 1 + Math.sin(lfo) * vibrato : 1;
    phase += (TAU * f * vib) / SR;
    let v;
    if (wave === "sine") v = Math.sin(phase);
    else if (wave === "tri") v = (2 / Math.PI) * Math.asin(Math.sin(phase));
    else if (wave === "saw")
      v = 2 * ((phase / TAU) % 1) - 1;
    else if (wave === "square") v = Math.sin(phase) >= 0 ? 1 : -1;
    else if (wave === "softsquare")
      v = Math.tanh(3 * Math.sin(phase));
    else v = Math.sin(phase);
    tmp[i] = v * env * amp;
  }
  if (filter > 0) onePole(tmp, filter);
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < total && start + i < buf.len; i++) {
    buf.left[start + i] += tmp[i] * gl;
    buf.right[start + i] += tmp[i] * gr;
  }
}

function noiseHit(buf, startSec, durSec, amp, { decay = 0.08, pan = 0, cutoff = 1800 } = {}) {
  const start = Math.floor(startSec * SR);
  const total = Math.floor(durSec * SR);
  const tmp = new Float32Array(total);
  let seed = Math.floor(startSec * 1000) + 777;
  for (let i = 0; i < total; i++) {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const n = seed / 2147483648 - 1;
    tmp[i] = n * Math.exp(-i / SR / decay) * amp;
  }
  onePole(tmp, cutoff);
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < total && start + i < buf.len; i++) {
    buf.left[start + i] += tmp[i] * gl;
    buf.right[start + i] += tmp[i] * gr;
  }
}

function kick(buf, startSec, amp = 0.5) {
  const start = Math.floor(startSec * SR);
  const total = Math.floor(0.32 * SR);
  let phase = 0;
  for (let i = 0; i < total && start + i < buf.len; i++) {
    const t = i / SR;
    const f = 46 + 70 * Math.exp(-t / 0.045);
    phase += (TAU * f) / SR;
    const v = Math.sin(phase) * Math.exp(-t / 0.12) * amp;
    buf.left[start + i] += v;
    buf.right[start + i] += v;
  }
}

function loopCrossfade(buf, seconds = 0.04) {
  const n = Math.floor(seconds * SR);
  for (let i = 0; i < n; i++) {
    const w = i / n;
    const l = buf.left[i] * w + buf.left[buf.len - n + i] * (1 - w);
    const r = buf.right[i] * w + buf.right[buf.len - n + i] * (1 - w);
    buf.left[i] = l;
    buf.right[i] = r;
  }
  buf.len -= n;
}

function writeWav(name, buf) {
  const n = buf.len;
  const data = Buffer.alloc(44 + n * 4);
  data.write("RIFF", 0);
  data.writeUInt32LE(36 + n * 4, 4);
  data.write("WAVE", 8);
  data.write("fmt ", 12);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(SR, 24);
  data.writeUInt32LE(SR * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, buf.left[i]));
    const r = Math.max(-1, Math.min(1, buf.right[i]));
    data.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    data.writeInt16LE(Math.round(r * 32767), 46 + i * 4);
  }
  fs.writeFileSync(path.join(outDir, name), data);
  console.log("wrote", name, (n / SR).toFixed(1) + "s");
}

// Menu theme: D minor, 84 bpm, 16 bars of slow pad plus a sparse motif.
{
  const bpm = 84;
  const beat = 60 / bpm;
  const bars = 16;
  const buf = createTrack(bars * 4 * beat);
  const chords = [
    [50, 57, 62, 65], // Dm
    [46, 53, 58, 62], // Bb
    [48, 55, 60, 64], // C
    [45, 52, 57, 60], // Am
  ];
  for (let bar = 0; bar < bars; bar++) {
    const chord = chords[Math.floor(bar / 4) % 4];
    const t0 = bar * 4 * beat;
    for (const n of chord) {
      note(buf, t0, 4 * beat * 0.96, midi(n - 12), 0.12, {
        wave: "saw", attack: 0.6, decay: 0.4, sustain: 0.75, release: 0.6, filter: 420, pan: -0.2,
      });
      note(buf, t0, 4 * beat * 0.96, midi(n), 0.045, {
        wave: "tri", attack: 0.9, decay: 0.4, sustain: 0.7, release: 0.7, filter: 900, pan: 0.25,
      });
    }
    // Sparse motif: chord tones in a dotted rhythm.
    const motif = [chord[3] + 12, chord[2] + 12, chord[1] + 12, chord[2] + 12];
    const pattern = [0, 1.5, 2.5, 3.5];
    pattern.forEach((p, idx) => {
      if ((bar + idx) % 3 === 2) return;
      note(buf, t0 + p * beat, beat * 0.7, midi(motif[idx]), 0.075, {
        wave: "tri", attack: 0.006, decay: 0.18, sustain: 0.25, release: 0.5, pan: idx % 2 ? 0.4 : -0.4,
      });
    });
    // Soft pulse underneath.
    kick(buf, t0, 0.22);
    kick(buf, t0 + 2 * beat, 0.1);
  }
  loopCrossfade(buf, 0.12);
  writeWav("menu-theme.wav", buf);
}

// Gameplay 1: A minor march, 100 bpm, 24 bars.
{
  const bpm = 100;
  const beat = 60 / bpm;
  const bars = 24;
  const buf = createTrack(bars * 4 * beat);
  const bassLine = [45, 45, 48, 45, 43, 43, 45, 48];
  const lead = [69, 72, 76, 72, 74, 72, 69, 67];
  for (let bar = 0; bar < bars; bar++) {
    const t0 = bar * 4 * beat;
    const root = bassLine[bar % bassLine.length];
    for (let b = 0; b < 4; b++) {
      note(buf, t0 + b * beat, beat * 0.42, midi(root), 0.16, {
        wave: "softsquare", attack: 0.006, decay: 0.09, sustain: 0.45, release: 0.1, filter: 320, pan: 0,
      });
      if (b % 2 === 1) noiseHit(buf, t0 + b * beat, 0.14, 0.12, { decay: 0.05, cutoff: 2600, pan: 0.12 });
      if (b === 0 || b === 2) kick(buf, t0 + b * beat, 0.34);
      noiseHit(buf, t0 + b * beat + beat / 2, 0.05, 0.035, { decay: 0.015, cutoff: 5200, pan: -0.3 });
    }
    if (bar >= 8) {
      for (let s = 0; s < 8; s++) {
        if ((bar + s) % 4 === 3) continue;
        const n = lead[(bar + s) % lead.length];
        note(buf, t0 + s * beat * 0.5, beat * 0.36, midi(n), 0.085, {
          wave: "saw", attack: 0.004, decay: 0.1, sustain: 0.32, release: 0.16, filter: 1250, pan: s % 2 ? 0.35 : -0.35,
        });
      }
    }
    note(buf, t0, 4 * beat, midi(root - 12), 0.09, {
      wave: "saw", attack: 0.3, decay: 0.3, sustain: 0.8, release: 0.4, filter: 300,
    });
  }
  loopCrossfade(buf, 0.05);
  writeWav("gameplay.wav", buf);
}

// Gameplay 2: E minor drive, 116 bpm, arpeggios.
{
  const bpm = 116;
  const beat = 60 / bpm;
  const bars = 24;
  const buf = createTrack(bars * 4 * beat);
  const progression = [
    [40, 52, 55, 59, 64],
    [36, 48, 52, 55, 60],
    [38, 50, 53, 57, 62],
    [35, 47, 50, 54, 59],
  ];
  for (let bar = 0; bar < bars; bar++) {
    const t0 = bar * 4 * beat;
    const chord = progression[Math.floor(bar / 2) % progression.length];
    for (let b = 0; b < 4; b++) {
      kick(buf, t0 + b * beat, b % 2 === 0 ? 0.3 : 0.18);
      if (b % 2 === 1) noiseHit(buf, t0 + b * beat, 0.12, 0.085, { decay: 0.045, cutoff: 3000, pan: 0.1 });
    }
    for (let s = 0; s < 16; s++) {
      const n = chord[1 + ((s * 3 + bar) % (chord.length - 1))];
      note(buf, t0 + s * beat * 0.25, beat * 0.2, midi(n + (s % 8 >= 4 ? 12 : 0)), 0.06, {
        wave: "tri", attack: 0.003, decay: 0.07, sustain: 0.2, release: 0.12, pan: s % 2 ? 0.42 : -0.42,
      });
    }
    note(buf, t0, 4 * beat, midi(chord[0]), 0.15, {
      wave: "saw", attack: 0.05, decay: 0.2, sustain: 0.65, release: 0.25, filter: 260,
    });
  }
  loopCrossfade(buf, 0.05);
  writeWav("gameplay-2.wav", buf);
}

// Gameplay 3: sparse tension in C minor, 92 bpm, toms and a low drone.
{
  const bpm = 92;
  const beat = 60 / bpm;
  const bars = 20;
  const buf = createTrack(bars * 4 * beat);
  const roots = [36, 36, 39, 34];
  for (let bar = 0; bar < bars; bar++) {
    const t0 = bar * 4 * beat;
    const root = roots[Math.floor(bar / 5) % roots.length];
    note(buf, t0, 4 * beat, midi(root), 0.2, {
      wave: "saw", attack: 0.25, decay: 0.3, sustain: 0.8, release: 0.4, filter: 210,
    });
    note(buf, t0, 4 * beat, midi(root + 7), 0.055, {
      wave: "tri", attack: 0.8, decay: 0.3, sustain: 0.7, release: 0.5, vibrato: 0.003, filter: 600, pan: -0.2,
    });
    const tomPattern = [0, 1.5, 2.5, 3];
    for (const p of tomPattern) {
      if ((bar + Math.floor(p * 2)) % 4 === 3) continue;
      kick(buf, t0 + p * beat, 0.26);
    }
    if (bar % 2 === 1) {
      for (let s = 0; s < 4; s++) {
        note(buf, t0 + s * beat, beat * 0.8, midi(root + [12, 15, 19, 15][s]), 0.07, {
          wave: "softsquare", attack: 0.02, decay: 0.2, sustain: 0.35, release: 0.35, filter: 900, pan: s % 2 ? 0.3 : -0.3,
        });
      }
    }
  }
  loopCrossfade(buf, 0.08);
  writeWav("gameplay-3.wav", buf);
}
