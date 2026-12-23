# Anyway · two prototypes of a habit app

An early look at **Anyway**, a habit app. A start screen (the hub) leads to two clickable prototypes with hand-drawn motion and sound:

- **Weekly recap:** a story-style look back at the week. It lights up the small wins and hands over one piece of advice.
- **Gift ceremony:** day 30 of a habit opens the gift you promised yourself.

Designed in Figma by Marianna and built from that file screen by screen: colours, type, spacing, radii and shadows come from the Figma variables and styles, and every illustration is the original vector artwork, split into layers so it can move.

**Live:** [anyway-recap.vercel.app](https://anyway-recap.vercel.app)

## What's inside

- **Hub.** Two cards, full screen on desktop and phone. ×, Done and the browser's Back always return here.
- **Weekly recap, 6 stories.** Intro, active week, quiet week, journaling, a scroll with advice, outro. Tap the left third to go back and the rest to go forward; on desktop also ← → and Esc.
- **Gift ceremony.** Check off day 30 → a sheet with the news → the wrapped gift → the unwrapping → the gift → the road goes on. Closing the sheet leaves a reward card on Today that opens the same ceremony. The dark tip on the first screen is part of the demo, not of the app.
- **Motion with a purpose.** In the recap a flashlight lights up the footprints behind you and a scroll unrolls. In the ceremony the box shakes in three growing waves, the lid flies off as the music climbs to its peak, stickers and confetti jump out on every note and fall with weight: they bounce, roll and stop. Only `transform` and `opacity` are animated. With *reduce motion* turned on, screens appear in their final state.
- **Sound.** Short interface sounds are synthesised in the browser with the Web Audio API. Two recordings play as music: under the recap outro and through the unwrapping (see Credits). A toggle remembers your choice; sound starts only after a tap, as browsers require.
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

Open a screen directly:

- recap: `?screen=intro|active|quiet|journal|scroll|opened|outro` (and `&advice=0..2` for the opened scroll)
- gift: `?screen=today|sheet|card|wrapped|gift|road`

## How the Figma file becomes code

| Step | Script |
| --- | --- |
| Raw SVG exports from Figma | `design/figma-export/` |
| Split exports into animatable layers and geometry data | `scripts/split-assets.py` |
| The same for the hub and the gift ceremony, plus stickers | `scripts/split-gift-assets.py` |
| Paper grain, painted header and soft scene edges, rendered with Figma's own SVG filters | `scripts/render-bitmaps.py` |
| Side-by-side check against the Figma frames | `scripts/compare.py` → `design/compare/` |
| Record the motion in real time | `scripts/record.py` |
| Render the synthesised sounds to WAV for listening | `scripts/render-sounds.py` |
| Open Graph image, favicon and home-screen icon | `scripts/render-share.py` → `public/` |

## Sound sources

Interface sounds (bell, steps, ticks, pop, page turn) are generated at runtime by `src/audio/voices.ts` from oscillators and filtered noise. No recordings or sample libraries are used for them.

The music is two recordings, credited below: `src/assets/audio/goblin-king-outro.mp3` under the recap outro and `src/assets/audio/tomorrow-gift.mp3` in the gift ceremony.

## Credits

**Music**

> "The Path of the Goblin King" Kevin MacLeod (incompetech.com)\
> Licensed under Creative Commons: By Attribution 4.0 License\
> http://creativecommons.org/licenses/by/4.0/

Changes: excerpt 0:16–0:40, fade-in and fade-out, re-encoded at 96 kbps.

> 'Tomorrow' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au\
> https://creativecommons.org/licenses/by/4.0/

Changes: excerpt from 1:35 to the end, re-encoded at 112 kbps.

**Fonts:** Inter and Roboto Serif, SIL Open Font License.

**Product and visual design:** Marianna. Built with Claude.
