# Weekly recap prototype · Anyway

A clickable, story-style weekly recap for **Anyway**, a habit app. It looks back at the week, lights up the small wins and hands over one piece of advice for the week ahead.

Designed in Figma by Marianna and built from that file screen by screen: colours, type, spacing, radii and shadows come from the Figma variables and styles, and every illustration is the original vector artwork, split into layers so it can move.

**Live prototype:** _link coming with the first deploy_

## What's inside

- **Welcome → 6 stories → Welcome.** Intro, active week, quiet week, journaling, a scroll with advice, outro.
- **Story navigation.** Tap the left third to go back and the rest to go forward; buttons, fields and scrolls never page. On desktop the same with the mouse, plus ← → and Esc.
- **Motion with a purpose.** A flashlight beam lights up the footprints behind you; steps walk in, the weekly tag pops and the total counts up by six; a quiet week arrives gently; a scroll unties and unrolls; the mascot waves goodbye and walks on along the path. Only `transform` and `opacity` are animated. With *reduce motion* turned on, screens appear in their final state.
- **Sound.** Quiet and short: a bell on Start, footsteps, counting ticks, a page turn, a chord at the end. All of it is synthesised in the browser with the Web Audio API, so there are no audio files and no third-party licences. A toggle in the recap header remembers your choice.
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

## Sound sources

All sounds are generated at runtime by `src/audio/voices.ts` (oscillators and filtered noise). No recordings or sample libraries are used.

## Credits

Product and visual design: Marianna. Built with Claude.
