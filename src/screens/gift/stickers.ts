import bow from '../../assets/figma/sticker-bow.svg';
import butterfly from '../../assets/figma/sticker-butterfly.svg';
import candy from '../../assets/figma/sticker-candy.svg';
import flower from '../../assets/figma/sticker-flower.svg';
import heart from '../../assets/figma/sticker-heart.svg';
import pretzel from '../../assets/figma/sticker-pretzel.svg';
import smiley from '../../assets/figma/sticker-smiley.svg';
import star from '../../assets/figma/sticker-star.svg';

/* Positions from Figma «Ceremony B — opened (photo)»: centres in px for a 393 px wide screen.
   FLYING and CONFETTI count from the top of the 300 px stage, FALLEN from the bottom of the screen. */
export const STICKER_ART = { bow, butterfly, candy, flower, heart, pretzel, smiley, star };
export type StickerPlace = { art: keyof typeof STICKER_ART; size: number; x: number; y: number; turn: number };
export type ConfettiPiece = { kind: 'strip' | 'dot' | 'curl'; x: number; y: number; turn: number; color: string };

export const FLYING: StickerPlace[] = [
  { art: 'smiley', size: 44, x: 62, y: 41.7, turn: 14 },
  { art: 'butterfly', size: 46, x: 327.3, y: 19.7, turn: -12 },
  { art: 'star', size: 30, x: 192.9, y: -17.2, turn: -8 },
  { art: 'heart', size: 30, x: 122.2, y: -24.6, turn: 10 },
  { art: 'flower', size: 34, x: 258.8, y: -32, turn: -15 },
  { art: 'pretzel', size: 36, x: 31.7, y: 127.9, turn: 25 },
  { art: 'candy', size: 40, x: 371.6, y: 112, turn: -20 },
  { art: 'bow', size: 40, x: 333.4, y: 253.7, turn: 12 },
  { art: 'star', size: 26, x: 29.2, y: 225.9, turn: 15 },
  { art: 'heart', size: 24, x: 369.9, y: 191.7, turn: -10 },
  { art: 'smiley', size: 28, x: 73.6, y: 284, turn: -18 },
  { art: 'flower', size: 26, x: 281.6, y: 294.3, turn: 6 },
];

export const FALLEN: StickerPlace[] = [
  { art: 'candy', size: 36, x: 31.1, y: -69.6, turn: -35 },
  { art: 'pretzel', size: 30, x: 75.4, y: -73.2, turn: -80 },
  { art: 'butterfly', size: 34, x: 110.2, y: -54.2, turn: 20 },
  { art: 'star', size: 28, x: 168.6, y: -91.2, turn: -25 },
  { art: 'heart', size: 28, x: 195.1, y: -54.9, turn: 30 },
  { art: 'smiley', size: 32, x: 261.5, y: -74, turn: -10 },
  { art: 'bow', size: 34, x: 306.5, y: -58.8, turn: 8 },
  { art: 'flower', size: 30, x: 363.2, y: -77, turn: -20 },
  { art: 'star', size: 22, x: 378.7, y: -19.1, turn: -10 },
  { art: 'heart', size: 22, x: 8.6, y: -13.9, turn: 20 },
];

export const CONFETTI: ConfettiPiece[] = [
  { kind: 'strip', x: 29.6, y: -36.3, turn: -30, color: 'var(--blue-600)' },
  { kind: 'dot', x: 74, y: -44, turn: 0, color: 'var(--clay-400)' },
  { kind: 'curl', x: 124.6, y: -24.6, turn: 20, color: 'var(--sand-300)' },
  { kind: 'strip', x: 174.7, y: -53.6, turn: -60, color: 'var(--blue-400)' },
  { kind: 'dot', x: 218, y: -34, turn: 0, color: 'var(--green-600)' },
  { kind: 'strip', x: 261, y: -43.4, turn: 35, color: 'var(--red-700)' },
  { kind: 'curl', x: 314.4, y: -31.4, turn: -15, color: 'var(--blue-600)' },
  { kind: 'dot', x: 356, y: -38, turn: 0, color: 'var(--clay-400)' },
  { kind: 'strip', x: 20.7, y: 69.2, turn: -70, color: 'var(--sand-300)' },
  { kind: 'strip', x: 376.2, y: 70.7, turn: 25, color: 'var(--blue-400)' },
  { kind: 'dot', x: 10, y: 190, turn: 0, color: 'var(--green-600)' },
  { kind: 'dot', x: 384, y: 200, turn: 0, color: 'var(--red-700)' },
  { kind: 'strip', x: 50.2, y: 290.7, turn: -40, color: 'var(--blue-600)' },
  { kind: 'dot', x: 104, y: 304, turn: 0, color: 'var(--clay-400)' },
  { kind: 'curl', x: 164.4, y: 293.4, turn: -10, color: 'var(--sand-300)' },
  { kind: 'strip', x: 232.3, y: 305.6, turn: 60, color: 'var(--blue-400)' },
  { kind: 'dot', x: 296, y: 296, turn: 0, color: 'var(--green-600)' },
  { kind: 'curl', x: 369, y: 290.8, turn: 15, color: 'var(--red-700)' },
  { kind: 'dot', x: 144, y: 16, turn: 0, color: 'var(--blue-600)' },
  { kind: 'strip', x: 254.9, y: 8.6, turn: -20, color: 'var(--clay-400)' },
  { kind: 'curl', x: 204.3, y: -19.6, turn: -30, color: 'var(--sand-300)' },
  { kind: 'dot', x: 336, y: 16, turn: 0, color: 'var(--blue-400)' },
];

/* Where each FLYING sticker lies inside the closed box, from its centre: they cover the gift */
export const PACKED: Array<[number, number]> = [[-46, -40], [26, -54], [66, 60], [-68, 30], [-18, 22], [-52, 66], [4, 62], [48, 18], [0, -12], [70, -24], [-72, -4], [38, 52]];

/* Confetti squeezing out from under the lid, from the box centre */
export const PEEKING = [
  { x: -122, y: -86, turn: -70, round: false, color: 'var(--clay-400)' },
  { x: -122, y: -14, turn: 0, round: true, color: 'var(--sand-300)' },
  { x: -122, y: 72, turn: -110, round: false, color: 'var(--blue-400)' },
  { x: -59, y: -122, turn: -15, round: false, color: 'var(--green-600)' },
  { x: 38, y: -122, turn: 0, round: true, color: 'var(--red-700)' },
  { x: 90, y: -122, turn: 30, round: false, color: 'var(--blue-300)' },
  { x: 122, y: -66, turn: -80, round: false, color: 'var(--clay-400)' },
  { x: 122, y: 35, turn: 0, round: true, color: 'var(--sand-300)' },
  { x: 122, y: 105, turn: -60, round: false, color: 'var(--blue-400)' },
  { x: -86, y: 122, turn: 0, round: true, color: 'var(--green-600)' },
  { x: -3, y: 122, turn: -10, round: false, color: 'var(--red-700)' },
  { x: 72, y: 122, turn: 50, round: false, color: 'var(--blue-300)' },
];
