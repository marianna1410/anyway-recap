/*
 * How a piece falls: thrown up, pulled down by gravity, slowed by air, a few bounces, then it rolls until
 * friction stops it. The path is worked out once, before the piece moves, and handed to the browser as plain
 * transform keyframes, so nothing is calculated while the animation runs.
 */
export type Body = {
  radius: number;
  air: number; // drag: paper floats down slowly, a sticker drops
  bounce: number; // share of speed kept after hitting the floor
  roll: number; // friction on the floor: the larger, the sooner it stops
  up: number; // launch speed, px/s
};

const G = 1500;
const DT = 1 / 120;

/** `from` is the launch point relative to the resting place; `turn` is the angle at rest. */
export function tumble(body: Body, from: { x: number; y: number }, turn: number) {
  let y = from.y;
  let vy = -body.up;
  let v = 1; // sideways speed for a unit push; the real one is found below
  let x = 0;
  let spin = 0; // turned so far, in px of travel
  const path: Array<[number, number, number]> = [];
  for (let i = 0; i < 660; i++) {
    const grounded = y >= -0.5 && Math.abs(vy) < 40;
    if (grounded) {
      y = 0;
      vy = 0;
      v *= Math.exp(-body.roll * DT);
    } else {
      vy += (G - body.air * vy) * DT;
      v *= Math.exp(-body.air * 0.35 * DT);
      y += vy * DT;
      if (y > 0) {
        y = 0;
        vy = -vy * body.bounce;
        v *= 0.86;
      }
    }
    x += v * DT;
    spin += v * DT * (grounded ? 1 : 0.8);
    if (i % 3 === 0) path.push([x, y, spin]);
    if (grounded && v < 0.012) break;
  }
  const [endX, , endSpin] = path[path.length - 1];
  const push = -from.x / endX; // sideways travel is proportional to the push, so this lands it exactly in place
  const deg = 180 / Math.PI / body.radius;
  const frames = path.map(([px, py, s]) => ({
    transform: `translate(${(from.x + px * push).toFixed(1)}px, ${py.toFixed(1)}px) rotate(${(turn + (s - endSpin) * push * deg).toFixed(1)}deg)`,
  }));
  return { frames, duration: path.length * 3 * DT * 1000 };
}
