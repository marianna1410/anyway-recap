# Weekly recap prototype · Anyway

A clickable, story-style weekly recap for **Anyway**, a habit app. It looks back at the week, lights up the small wins and hands over one piece of advice for the week ahead.

Designed in Figma by Marianna and built from that file screen by screen: colours, type, spacing, radii and shadows come from the Figma variables and styles, and every illustration is the original vector artwork, split into layers so it can move.

**Live prototype:** [anyway-recap.vercel.app](https://anyway-recap.vercel.app)

## What's inside

- **Welcome → 6 stories → Welcome.** Intro, active week, quiet week, journaling, a scroll with advice, outro.
- **Story navigation.** Tap the left third to go back and the rest to go forward; buttons, fields and scrolls never page. On desktop the same with the mouse, plus ← → and Esc.
- **Motion with a purpose.** A flashlight beam lights up the footprints behind you; steps walk in, the weekly tag pops and the total counts up by six; a quiet week arrives gently; a scroll unties and unrolls; the mascot waves goodbye. Only `transform` and `opacity` are animated. With *reduce motion* turned on, screens appear in their final state.
- **Sound.** Quiet and short: a bell on Start, footsteps, counting ticks, a pop, a page turn. These are synthesised in the browser with the Web Audio API. The outro plays a quiet excerpt of a royalty-free track as background music (see Credits). A toggle in the recap header remembers your choice; sound starts only after Start, as browsers require.
- **Accessibility.** Labelled controls, visible focus, a live region that announces each story, keyboard navigation.
- **Desktop and phone.** On a wide screen the prototype sits in an iPhone frame (393 × 852) on paper; on a phone it fills the screen.

## Stack

Vite + React + TypeScript + Tailwind CSS v4 + [Motion](https://motion.dev): fast builds, one component per screen, and Motion's sequencing and springs on transform/opacity without hand-written animation loops.

Fonts: Inter and Roboto Serif (SIL Open Font License), self-hosted via Fontsource.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Open a screen directly with `?screen=intro|active|quiet|journal|scroll|opened|outro` (and `&advice=0..2` for the opened scroll).

## How the Figma file becomes code

| Step | Script |
| --- | --- |
| Raw SVG exports from Figma | `design/figma-export/` |
| Split exports into animatable layers and geometry data | `scripts/split-assets.py` |
| Paper grain, painted header and soft scene edges, rendered with Figma's own SVG filters | `scripts/render-bitmaps.py` |
| Side-by-side check against the Figma frames | `scripts/compare.py` → `design/compare/` |
| Record the motion in real time | `scripts/record.py` |
| Render the synthesised sounds to WAV for listening | `scripts/render-sounds.py` |
| Open Graph image, favicon and home-screen icon | `scripts/render-share.py` → `public/` |

## Sound sources

Interface sounds (bell, steps, ticks, pop, page turn) are generated at runtime by `src/audio/voices.ts` from oscillators and filtered noise. No recordings or sample libraries are used for them.

The outro music is a recording, credited below. The prototype uses a 24-second excerpt (0:16–0:40) with fades, played quietly in the background: `src/assets/audio/goblin-king-outro.mp3`.

## Credits

**Music**

> "The Path of the Goblin King" Kevin MacLeod (incompetech.com)\
> Licensed under Creative Commons: By Attribution 4.0 License\
> http://creativecommons.org/licenses/by/4.0/

Changes: excerpt 0:16–0:40, fade-in and fade-out, re-encoded at 96 kbps.

**Fonts:** Inter and Roboto Serif, SIL Open Font License.

**Product and visual design:** Marianna. Built with Claude.
