/*
 * Sound playback. Quiet, short and warm; the voices live in ./voices.ts.
 * The AudioContext is created on the first user gesture (Start), as browsers require.
 * The on/off choice is remembered in localStorage.
 */
import * as voices from './voices';
import type { Voice } from './voices';

const STORAGE_KEY = 'anyway:sound';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let enabled = readEnabled();
const listeners = new Set<(on: boolean) => void>();

function readEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function isSoundOn() {
  return enabled;
}

export function setSoundOn(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable: keep the choice for this visit */
  }
  if (on) unlockAudio();
  listeners.forEach((l) => l(on));
}

export function onSoundChange(listener: (on: boolean) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Call from a click/tap handler: creates or resumes the AudioContext. */
export function unlockAudio() {
  if (!ctx) {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    master = ctx.createGain();
    master.gain.value = 0.55;
    // a gentle low-pass on everything keeps the palette soft
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 6500;
    master.connect(tone).connect(ctx.destination);
    noise = voices.makeNoise(ctx);
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

function play(voice: Voice) {
  // a context that is still resuming is fine: scheduled sounds start as soon as it runs
  if (!enabled || !ctx || !master || !noise || ctx.state === 'closed') return;
  voice(ctx, master, ctx.currentTime + 0.01, noise);
}

export const sound = {
  chime: () => play(voices.chime),
  step: (soft = false) => play(soft ? voices.softStep : voices.step),
  tick: () => play(voices.tick),
  pop: () => play(voices.pop),
  pageTurn: () => play(voices.pageTurn),
  chord: () => play(voices.chord),
  dream: () => play(voices.dream),
};
