/*
 * The sounds themselves: pure Web Audio graphs, synthesised (no files, no licences).
 * Each voice schedules its nodes on any audio context, live or offline, so the same code
 * plays in the app and renders to WAV for review (scripts/render-sounds.py).
 */

export type Voice = (c: BaseAudioContext, out: AudioNode, t: number, noise: AudioBuffer) => void;

export function makeNoise(c: BaseAudioContext) {
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Envelope: linear attack to `peak`, exponential release to silence. */
function env(g: GainNode, t: number, peak: number, attack: number, release: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
}

function tone(c: BaseAudioContext, out: AudioNode, freq: number, type: OscillatorType, t: number, peak: number, attack: number, release: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  env(g, t, peak, attack, release);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + attack + release + 0.05);
}

function noiseSource(c: BaseAudioContext, noise: AudioBuffer, t: number, length: number) {
  const src = c.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.9 + Math.random() * 0.2;
  src.start(t, Math.random() * 1.2);
  src.stop(t + length);
  return src;
}

function noiseBurst(
  c: BaseAudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  t: number,
  o: { freq: number; q: number; type: BiquadFilterType; peak: number; attack: number; release: number },
) {
  const f = c.createBiquadFilter();
  f.type = o.type;
  f.frequency.value = o.freq;
  f.Q.value = o.q;
  const g = c.createGain();
  env(g, t, o.peak, o.attack, o.release);
  noiseSource(c, noise, t, o.attack + o.release + 0.05).connect(f).connect(g).connect(out);
}

/** Start: a soft bell, two clean notes with a faint metallic partial. */
export const chime: Voice = (c, out, t) => {
  tone(c, out, 1046.5, 'sine', t, 0.16, 0.006, 1.3); // C6
  tone(c, out, 1568, 'sine', t + 0.07, 0.11, 0.006, 1.1); // G6
  tone(c, out, 1046.5 * 2.76, 'sine', t, 0.018, 0.004, 0.35); // bell partial
};

/** A quiet step on a dusty path. */
export const step: Voice = (c, out, t, noise) => {
  noiseBurst(c, out, noise, t, { freq: 520 + Math.random() * 260, q: 0.9, type: 'bandpass', peak: 0.26, attack: 0.006, release: 0.09 });
};

export const softStep: Voice = (c, out, t, noise) => {
  noiseBurst(c, out, noise, t, { freq: 520 + Math.random() * 260, q: 0.9, type: 'bandpass', peak: 0.12, attack: 0.006, release: 0.09 });
};

/** Counting tick: tiny and woody. */
export const tick: Voice = (c, out, t) => {
  tone(c, out, 1850, 'triangle', t, 0.035, 0.002, 0.035);
};

/** The tag pops in. */
export const pop: Voice = (c, out, t) => {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(360, t);
  o.frequency.exponentialRampToValueAtTime(880, t + 0.07);
  env(g, t, 0.16, 0.008, 0.11);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.2);
};

/** Snare-like roll that swells under the wobbling gift box: 1.9 s, then silence before the lid. */
export const roll: Voice = (c, out, t, noise) => {
  const len = 1.9;
  for (let at = 0; at < len; at += 0.052 - 0.014 * (at / len)) {
    const k = at / len;
    noiseBurst(c, out, noise, t + at, { freq: 900 + 900 * k, q: 0.7, type: 'bandpass', peak: 0.03 + 0.17 * k * k, attack: 0.002, release: 0.05 });
  }
  noiseBurst(c, out, noise, t + len, { freq: 260, q: 0.8, type: 'lowpass', peak: 0.4, attack: 0.004, release: 0.16 });
};

/** The lid flies off: a cymbal-like splash and a short original "ta-daa". */
export const tada: Voice = (c, out, t, noise) => {
  noiseBurst(c, out, noise, t, { freq: 3200, q: 0.4, type: 'highpass', peak: 0.16, attack: 0.004, release: 1.3 });
  noiseBurst(c, out, noise, t, { freq: 130, q: 0.8, type: 'lowpass', peak: 0.5, attack: 0.004, release: 0.2 });
  const horn = c.createBiquadFilter();
  horn.type = 'lowpass';
  horn.frequency.setValueAtTime(900, t);
  horn.frequency.linearRampToValueAtTime(2600, t + 0.3);
  horn.connect(out);
  [392, 493.88, 587.33].forEach((f) => tone(c, horn, f, 'sawtooth', t, 0.05, 0.012, 0.16));
  [523.25, 659.25, 783.99, 1046.5].forEach((f) => tone(c, horn, f, 'sawtooth', t + 0.2, 0.05, 0.015, 1.1));
};

/**
 * Page turn, for the parchment unrolling: the paper lifts (a rising airy swish),
 * crackles a little as it bends, sweeps over, and settles with a soft flap.
 */
export const pageTurn: Voice = (c, out, t, noise) => {
  const len = 0.62;

  // swish: band-passed noise whose centre sweeps up as the sheet lifts, then down as it falls
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 0.7;
  band.frequency.setValueAtTime(900, t);
  band.frequency.exponentialRampToValueAtTime(3800, t + 0.2);
  band.frequency.exponentialRampToValueAtTime(1500, t + 0.46);
  const air = c.createBiquadFilter();
  air.type = 'highshelf';
  air.frequency.value = 5000;
  air.gain.value = -8;
  const swish = c.createGain();
  swish.gain.setValueAtTime(0.0001, t);
  swish.gain.linearRampToValueAtTime(0.11, t + 0.1);
  swish.gain.linearRampToValueAtTime(0.2, t + 0.22);
  swish.gain.exponentialRampToValueAtTime(0.02, t + 0.44);
  swish.gain.exponentialRampToValueAtTime(0.0001, t + len);
  noiseSource(c, noise, t, len + 0.05).connect(band).connect(air).connect(swish).connect(out);

  // paper texture: a few tiny crackles while the sheet bends
  for (let i = 0; i < 7; i++) {
    const at = t + 0.04 + Math.random() * 0.3;
    noiseBurst(c, out, noise, at, {
      freq: 3200 + Math.random() * 2600,
      q: 2.5,
      type: 'bandpass',
      peak: 0.025 + Math.random() * 0.035,
      attack: 0.002,
      release: 0.012 + Math.random() * 0.012,
    });
  }

  // settle: the page lands with a soft, low flap
  noiseBurst(c, out, noise, t + 0.4, { freq: 420, q: 0.8, type: 'lowpass', peak: 0.16, attack: 0.008, release: 0.09 });
};

/** A calm major chord, softly rolled (kept for reference; the outro now plays music). */
export const chord: Voice = (c, out, t) => {
  [261.63, 329.63, 392.0, 523.25].forEach((f, i) => {
    const at = t + i * 0.07;
    tone(c, out, f, 'sine', at, 0.08, 0.02, 2.2);
    tone(c, out, f * 2, 'triangle', at, 0.012, 0.02, 1.2);
  });
};
