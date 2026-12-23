/*
 * Sound playback. Quiet, short and warm; the voices live in ./voices.ts.
 * The AudioContext is created on the first user gesture (Start), as browsers require.
 * The on/off choice is remembered in localStorage.
 */
import outroTrackUrl from '../assets/audio/goblin-king-outro.mp3';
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
  else stopMusic(0.4);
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
    loadTrack();
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

/*
 * Outro music: "The Path of the Goblin King" by Kevin MacLeod (incompetech.com), CC BY 4.0.
 * A 24 s excerpt from 0:16, faded in and out (src/assets/audio). It loads quietly after Start,
 * plays low under the outro like background music and fades out when the outro is left.
 */
const MUSIC_LEVEL = 0.45;
let track: AudioBuffer | null = null;
let trackLoading: Promise<void> | null = null;
let music: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
let musicWanted = false;

function loadTrack() {
  if (trackLoading || !ctx) return;
  const c = ctx;
  trackLoading = fetch(outroTrackUrl)
    .then((r) => r.arrayBuffer())
    .then((data) => c.decodeAudioData(data))
    .then((buffer) => {
      track = buffer;
    })
    .catch(() => {
      trackLoading = null; // try again on the next gesture
    });
}

function startMusic() {
  if (!musicWanted || !enabled || !ctx || !master || !track || music) return;
  const src = ctx.createBufferSource();
  src.buffer = track;
  const gain = ctx.createGain();
  const t = ctx.currentTime + 0.02;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(MUSIC_LEVEL, t + 0.8);
  src.connect(gain).connect(master);
  src.start(t);
  const current = { src, gain };
  music = current;
  src.onended = () => {
    if (music === current) music = null;
  };
}

function playMusic() {
  musicWanted = true;
  if (track) startMusic();
  else {
    loadTrack();
    void trackLoading?.then(startMusic);
  }
}

function stopMusic(fade = 0.6) {
  musicWanted = false;
  if (!ctx || !music) return;
  const { src, gain } = music;
  music = null;
  const t = ctx.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(gain.gain.value, t);
  gain.gain.linearRampToValueAtTime(0.0001, t + fade);
  src.stop(t + fade + 0.05);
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
  roll: () => play(voices.roll),
  tada: () => play(voices.tada),
  chord: () => play(voices.chord),
  music: { play: playMusic, stop: stopMusic },
};
