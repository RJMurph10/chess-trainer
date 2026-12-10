/**
 * Board sounds synthesised with the Web Audio API (no audio files), for moves,
 * captures, checks, castling, promotion and the end of a game.
 */
export type MoveSound = "move" | "capture" | "check" | "castle" | "promote" | "end";

const STORAGE_KEY = "openinglab-sound";
let context: AudioContext | null = null;
const listeners = new Set<(on: boolean) => void>();

export function soundEnabled() {
  if (typeof localStorage === "undefined") return true;
  return localStorage.getItem(STORAGE_KEY) !== "off";
}

export function setSoundEnabled(on: boolean) {
  localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  listeners.forEach((l) => l(on));
}

export function onSoundChange(listener: (on: boolean) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function audio() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

/** A short wooden "tock": filtered noise plus a low body thump. */
function knock(ctx: AudioContext, at: number, { pitch = 1, volume = 0.5 } = {}) {
  const length = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length / 9));
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 1400 * pitch;
  band.Q.value = 1.4;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = volume;
  noise.connect(band).connect(noiseGain).connect(ctx.destination);
  noise.start(at);

  const body = ctx.createOscillator();
  body.type = "sine";
  body.frequency.setValueAtTime(220 * pitch, at);
  body.frequency.exponentialRampToValueAtTime(90 * pitch, at + 0.09);
  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(volume * 0.9, at);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, at + 0.11);
  body.connect(bodyGain).connect(ctx.destination);
  body.start(at);
  body.stop(at + 0.12);
}

function tone(ctx: AudioContext, at: number, frequency: number, duration: number, volume = 0.18) {
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + duration + 0.02);
}

export function playSound(kind: MoveSound) {
  if (!soundEnabled()) return;
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime + 0.005;
  switch (kind) {
    case "move":
      knock(ctx, now);
      break;
    case "capture":
      knock(ctx, now, { pitch: 1.35, volume: 0.75 });
      knock(ctx, now + 0.035, { pitch: 0.9, volume: 0.4 });
      break;
    case "castle":
      knock(ctx, now);
      knock(ctx, now + 0.11, { pitch: 1.1 });
      break;
    case "check":
      knock(ctx, now, { volume: 0.55 });
      tone(ctx, now + 0.02, 880, 0.16);
      tone(ctx, now + 0.1, 1175, 0.2);
      break;
    case "promote":
      knock(ctx, now);
      [523, 659, 784, 1047].forEach((f, i) => tone(ctx, now + 0.05 + i * 0.06, f, 0.18, 0.14));
      break;
    case "end":
      knock(ctx, now);
      [392, 494, 587].forEach((f) => tone(ctx, now + 0.08, f, 0.7, 0.1));
      break;
  }
}

/** Unlocks audio on the first click or key press (browsers block sound until then). */
export function primeSound() {
  if (typeof window === "undefined") return;
  const unlock = () => {
    audio();
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
}
