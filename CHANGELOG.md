# Changelog

Each version is a commit on `main`. To go back to one: `git checkout <commit>`; once the project is on Vercel, every deployment can also be restored from the Vercel dashboard.

## 1.1 · Release

- Hub: a new start screen with two prototypes; it replaces the recap's welcome screen and links to the portfolio.
- Gift ceremony: a second prototype, from checking off day 30 to unwrapping the gift.
- Unwrapping set to "Tomorrow" by Scott Buckley (CC BY 4.0). Confetti and stickers bounce, roll and come to rest.
- The browser's Back returns to the hub; on desktop there is an "All prototypes" link next to the phone.
- Sound switched off and on again now resumes the music where it would have been.
- New title, description and Open Graph image; README covers both prototypes.

## 1.0 · Release

- Outro: "The Path of the Goblin King" by Kevin MacLeod (CC BY 4.0) plays quietly as background music, from 0:16, and fades out when the outro is left or sound is turned off.
- Welcome: a "Music credits" link in the footer leads to the attribution in this repository.
- Sharing: page description, favicon, home-screen icon, Open Graph image for LinkedIn and messengers.
- Live at https://anyway-recap.vercel.app

## 0.6 · Desktop polish, journaling

- No scrollbar flashes: illustrations clip their own moving layers, entrance motion stays inside its container, and the phone frame hides desktop scrollbars like iOS does.
- Journaling: fields grow with the answer from 2 to 4 lines, then scroll with a thin warm scrollbar instead of the system one.
- Journaling: Save stays disabled until at least one answer has text.
- Outro: back to the calm chord while the music track is being chosen.

## 0.5 · Phone layout

- Below 600 px wide the prototype fills the screen: no frame, safe areas respected, no double-tap zoom.
- Illustrations shrink on short screens; content scrolls instead of squeezing.
- Button labels never wrap.

## 0.4 · Outro melody, home indicator

- Outro: the mascot waves in place again (the walk-off from 0.3 is reverted).
- Outro: a short original melody, a music box with soft echoes over a warm pad, synthesised like every other sound.
- Desktop frame: the home indicator shows again (the reset Tailwind palette had dropped `bg-black`).

## 0.3 · Motion fixes — `e137d60`

- Welcome: the mascot waves with a raised arm drawn as one soft arc with a round tip, reaching mouth level (like the waving arm on the outro).
- Active week: footprints walk top to bottom, the way the feet point.
- Scroll: the parchment opens with a page-turn sound.
- Outro: the mascot walks on along the path out of the picture (reverted in 0.4).

## 0.2 · Screens, motion and sound — `2b3fc19`

- All 8 screens built from Figma: tokens, text styles, layered illustrations.
- Story navigation (tap zones, keyboard), sound toggle, reduced motion.
- Per-screen motion and synthesised sound.
- Desktop: iPhone frame with status bar and home indicator.
