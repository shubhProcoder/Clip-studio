/**
 * gen-sfx.mjs — Deterministic warm low-pass-filtered (< 900 Hz) sub-bass swells
 * & soft tactile clicks (-18 dB peak range, zero harsh sine-wave beeps).
 * Uses seeded mulberry32 PRNG + 2-pole biquad low-pass filter.
 */
import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 48000;
const OUT_DIR = path.resolve("public/sfx");
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const f of fs.readdirSync(OUT_DIR)) {
  if (f.endsWith(".wav")) fs.unlinkSync(path.join(OUT_DIR, f));
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lowPass(samples, cutoffHz) {
  const fc = Math.min(880, cutoffHz);
  const c = 1 / Math.tan((Math.PI * fc) / SAMPLE_RATE);
  const a0 = 1 / (1 + Math.SQRT2 * c + c * c);
  const a1 = 2 * a0;
  const a2 = a0;
  const b1 = 2 * (1 - c * c) * a0;
  const b2 = (1 - Math.SQRT2 * c + c * c) * a0;

  const out = new Float64Array(samples.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x0 = samples[i];
    const y0 = a0 * x0 + a1 * x1 + a2 * x2 - b1 * y1 - b2 * y2;
    x2 = x1; x1 = x0;
    y2 = y1; y1 = y0;
    out[i] = y0;
  }
  return out;
}

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buf = Buffer.alloc(44 + numSamples * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + numSamples * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(numSamples * 2, 40);
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-0.95, Math.min(0.95, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, filename), buf);
}

function synth(durSec, cutoffHz, fn) {
  const n = Math.floor(SAMPLE_RATE * durSec);
  const raw = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    raw[i] = fn(i / SAMPLE_RATE, i, n);
  }
  return lowPass(raw, cutoffHz);
}

const rngSwell = mulberry32(11);
writeWav(
  "sub_swell.wav",
  synth(1.1, 260, (t) => {
    const env = Math.sin(Math.min(1, t / 1.1) * Math.PI);
    const sub = Math.sin(2 * Math.PI * (48 + t * 22) * t) * 0.42;
    const air = (rngSwell() * 2 - 1) * 0.14;
    return (sub + air) * env * 0.45;
  })
);

const rngClick = mulberry32(22);
writeWav(
  "soft_click.wav",
  synth(0.14, 760, (t) => {
    const env = Math.exp(-t * 48);
    const thump = Math.sin(2 * Math.PI * (145 * Math.exp(-t * 22) + 52) * t) * 0.52;
    const tap = (rngClick() * 2 - 1) * Math.exp(-t * 90) * 0.35;
    return (thump + tap) * env * 0.45;
  })
);

const rngWhoosh = mulberry32(33);
writeWav(
  "air_whoosh.wav",
  synth(0.75, 520, (t) => {
    const env = Math.pow(Math.sin(Math.min(1, t / 0.75) * Math.PI), 1.4);
    const wind = rngWhoosh() * 2 - 1;
    const body = Math.sin(2 * Math.PI * (65 + 45 * Math.sin((t / 0.75) * Math.PI)) * t) * 0.32;
    return (wind * 0.45 + body) * env * 0.38;
  })
);

writeWav(
  "warm_resolve.wav",
  synth(1.6, 320, (t) => {
    const attack = Math.min(1, t / 0.08);
    const decay = Math.exp(-t * 2.1);
    const fund = Math.sin(2 * Math.PI * 55.0 * t) * 0.44;
    const fifth = Math.sin(2 * Math.PI * 82.41 * t) * 0.24;
    const octave = Math.sin(2 * Math.PI * 110.0 * t) * 0.14;
    return (fund + fifth + octave) * attack * decay * 0.42;
  })
);

function buildBed(durSec, seed) {
  const rng = mulberry32(seed);
  return synth(durSec, 280, (t) => {
    const fadeIn = Math.min(1, t / 1.4);
    const fadeOut = Math.min(1, (durSec - t) / 1.4);
    const breathe = 0.72 + 0.28 * Math.sin(2 * Math.PI * 0.25 * t);
    const bass = Math.sin(2 * Math.PI * 55.0 * t) * 0.26;
    const fifth = Math.sin(2 * Math.PI * 82.41 * t) * 0.16 * breathe;
    const rumble = (rng() * 2 - 1) * 0.05;
    return (bass + fifth + rumble) * fadeIn * fadeOut * 0.38;
  });
}

writeWav("warm_bed_24s.wav", buildBed(24.0, 44));
writeWav("warm_bed_30s.wav", buildBed(30.0, 55));

console.log("Generated 6 warm low-pass (< 900 Hz) deterministic WAVs in", OUT_DIR);
