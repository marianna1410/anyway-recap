/*
 * Sound playback. Quiet, short and warm; the voices live in ./voices.ts.
 * The AudioContext is created on the first user gesture (Start), as browsers require.
 * The on/off choice is remembered in localStorage.
 */
import outroTrackUrl from '../assets/audio/goblin-king-outro.mp3';
import giftTrackUrl from '../assets/audio/tomorrow-gift.mp3';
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
  if (on) {
    unlockAudio();
    startMusic();
  } else fadeMusic(0.4);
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

/*
 * Music, both CC BY 4.0 (credits in README):
 *   outro: "The Path of the Goblin King" by Kevin MacLeod, 24 s from 0:16, low like background music.
 *   gift:  "Tomorrow" by Scott Buckley, from 1:35 to the end. GIFT_PEAK seconds in, a run of six
 *          notes climbs to the loudest chord: GIFT_NOTES, in seconds from the first.
 * A track belongs to a moment on screen: if it loads late, or sound is switched off and on again, it joins
 * at the point it would have reached by then, so it never drifts away from the picture.
 */
export const GIFT_PEAK = 4.67;
export const GIFT_NOTES = [0, 0.33, 0.6, 0.8, 0.98, 1.18];
const TRACKS = {
  outro: { url: outroTrackUrl, level: 0.45, fadeIn: 0.8 },
  gift: { url: giftTrackUrl, level: 0.6, fadeIn: 1.8 },
};
type TrackName = keyof typeof TRACKS;
const buffers: Partial<Record<TrackName, AudioBuffer>> = {};
const loading: Partial<Record<TrackName, Promise<void>>> = {};
let music: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
let wanted: { name: TrackName; since: number } | null = null;

function loadTrack(name: TrackName): Promise<void> {
  if (!ctx) return Promise.resolve();
  const c = ctx;
  return (loading[name] ??= fetch(TRACKS[name].url)
    .then((r) => r.arrayBuffer())
    .then((data) => c.decodeAudioData(data))
    .then((buffer) => {
      buffers[name] = buffer;
    })
    .catch(() => {
      delete loading[name]; // try again on the next gesture
    }));
}

function startMusic() {
  if (!wanted || !enabled || !ctx || !master || music) return;
  const { name, since } = wanted;
  const buffer = buffers[name];
  if (!buffer) return;
  const offset = Math.max(0, (performance.now() - since) / 1000);
  if (offset >= buffer.duration) return;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  const t = ctx.currentTime + 0.02;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(TRACKS[name].level, t + (offset > 0.3 ? 0.4 : TRACKS[name].fadeIn));
  src.connect(gain).connect(master);
  src.start(t, offset);
  const current = { src, gain };
  music = current;
  src.onended = () => {
    if (music === current) music = null;
  };
}

function playMusic(name: TrackName, from = 0) {
  if (music) fadeMusic(0.2);
  wanted = { name, since: performance.now() - from * 1000 };
  startMusic();
  if (!buffers[name]) void loadTrack(name).then(startMusic);
}

function stopMusic(fade = 0.6) {
  wanted = null;
  fadeMusic(fade);
}

function fadeMusic(fade: number) {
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
  chord: () => play(voices.chord),
  music: { load: loadTrack, play: playMusic, stop: stopMusic },
};
