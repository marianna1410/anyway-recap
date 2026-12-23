"""Render the synthesised sounds to WAV for listening and level checks.

Runs the exact voices from src/audio/voices.ts in Chrome's OfflineAudioContext, with the same
master chain as the app (gain 0.55 → low-pass 6.5 kHz).
Usage: npx vite build --config scripts/vite.sounds.config.ts && python3 scripts/render-sounds.py [voice ...]
Output: design/sounds/<voice>.wav and all.wav (every voice in a row, 0.5 s apart)
"""
import struct
import sys
import wave
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "design" / "sounds"
OUT.mkdir(parents=True, exist_ok=True)
JS = (ROOT / "node_modules" / ".cache" / "sounds" / "voices.js").read_text()
RATE = 44100
LENGTHS = {"chime": 1.6, "step": 0.3, "softStep": 0.3, "tick": 0.15, "pop": 0.3, "pageTurn": 0.9, "chord": 2.8, "roll": 2.3, "tada": 1.8}
names = sys.argv[1:] or list(LENGTHS)

RENDER = """async ([name, seconds, rate]) => {
  const c = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate);
  const master = c.createGain(); master.gain.value = 0.55;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
  master.connect(lp).connect(c.destination);
  const noise = Voices.makeNoise(c);
  Voices[name](c, master, 0.02, noise);
  const buf = await c.startRendering();
  return Array.from(buf.getChannelData(0));
}"""


def write_wav(path, samples):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 32767)) for s in samples))


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    page = browser.new_page()
    page.set_content("<html><body></body></html>")
    page.add_script_tag(content=JS)
    everything = []
    for n in names:
        samples = page.evaluate(RENDER, [n, LENGTHS[n], RATE])
        write_wav(OUT / f"{n}.wav", samples)
        peak = max(abs(s) for s in samples)
        rms = (sum(s * s for s in samples) / len(samples)) ** 0.5
        print(f"{n:9s} peak {peak:.3f}  rms {rms:.4f}")
        everything += samples + [0.0] * int(RATE * 0.5)
    if len(names) > 1:
        write_wav(OUT / "all.wav", everything)
    browser.close()
