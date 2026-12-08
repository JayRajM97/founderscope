/**
 * Split-flap clatter, synthesised with Web Audio (no audio files).
 * Each flip is a tiny burst of filtered noise; a row landing gets a softer, lower "clack".
 * Browsers only allow sound after the visitor has tapped or clicked something,
 * so nothing plays (and no AudioContext is created) before that.
 */
const KEY = "fs-sound";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let last = 0;
const listeners = new Set<() => void>();

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  if (on) unlock();
  listeners.forEach((f) => f());
}

export function subscribeSound(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

function canPlay() {
  if (typeof window === "undefined" || !soundOn()) return false;
  return !!navigator.userActivation?.hasBeenActive || !!ctx;
}

/** Create or wake the audio context. Call from a click handler when you can. */
export function unlock() {
  if (typeof window === "undefined") return;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 0.04);
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
}

function burst(freq: number, q: number, peak: number, decay: number) {
  if (!ctx || !master || !noise) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.8 + Math.random() * 0.5;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(peak, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + decay);
  src.connect(bp).connect(g).connect(master);
  src.start(t);
  src.stop(t + decay + 0.01);
}

/** One step of flipping; `active` = how many cells moved, so a busy board sounds busier. */
export function flapTick(active: number) {
  if (!canPlay()) return;
  unlock();
  if (!ctx || ctx.state !== "running") return;
  const now = performance.now();
  if (now - last < 16) return; // several rows tick together: keep it to one click per frame
  last = now;
  const n = Math.min(3, Math.ceil(active / 6));
  for (let i = 0; i < n; i++) burst(1800 + Math.random() * 2200, 1.1, 0.5 + Math.random() * 0.3, 0.018 + Math.random() * 0.012);
}

/** A row has landed. */
export function flapLand() {
  if (!canPlay()) return;
  unlock();
  if (!ctx || ctx.state !== "running") return;
  burst(700 + Math.random() * 200, 0.9, 0.9, 0.06);
}
