import { between, circle, ellipse } from '../lib/index.js';

const R = 38;
const NAVY = '#16225a';
const FALL = 0.26;

// Draws the ball along a path, flattened for a moment at each end that is a landing.
function hop(c, from, to, path, falling = false) {
  for (const f of c.frames(from, to)) {
    const [x, y] = path(f.p);
    const near = Math.min(falling ? 1 : f.t, to - f.from);
    const flat = 1 - 0.34 * Math.max(0, 1 - near / 0.06);
    const look = { from: f.from, to: f.to, scaleX: 2 - flat, scaleY: flat };
    const floor = y + R * (1 - flat);
    c.shape(circle(R), { ...look, layer: 4, x, y: floor, color: '#ff4a4a', outline: 9, outlineColor: NAVY });
    c.shape(ellipse(12, 8), { ...look, layer: 5, x: x - 13 * (2 - flat), y: floor - 16 * flat, color: '#ffffff', opacity: 0.9, rotate: -35 });
  }
}

export default {
  name: 'Bouncing Ball',
  group: 'Playful',
  about: 'A sing-along ball lands on every word right on time.',
  sample: 'follow the ball and sing it loud',
  scene: 'clouds',
  perPage: 3,
  maxChars: 14,
  pace: 0.85,
  case: 'upper',
  base: { font: 'Lilita One', size: 176, color: '#ffffff', outline: 10, outlineColor: NAVY, shadow: 6, shadowOpacity: 0.25 },

  drawAll(pages, c) {
    const face = c.font();
    const landings = pages.flatMap(page => {
      // Always one line, so the ball never has to cross the words.
      const size = c.fit(page.text, 880, { max: 176 });
      const words = c.layout(page.words, { size, y: c.y + 60, maxWidth: 2000 });
      const top = size * face.capHeight / face.unitsPerEm / 2 + R + 10;
      return words.map(word => {
        // Quiet until the ball hits it, then it dips and stays lit.
        c.text(word, { from: page.start, to: word.start });
        c.play(word, { from: word.start, to: page.end, ms: 260, curve: t => t, color: '#ffd92e' }, p => ({ y: word.y + 22 * Math.sin(Math.PI * p) * (1 - p) }));
        return { t: word.start, x: word.x, y: word.y - top, end: page.end };
      });
    });

    landings.forEach((here, i) => {
      const last = landings[i - 1], next = landings[i + 1];
      // Drop in from above, unless the ball is already in the air.
      if (!last || last.end < here.t - 0.01) {
        hop(c, Math.max(0, here.t - FALL), here.t, p => [here.x, here.y - 420 * (1 - p * p)], true);
      }
      if (next && next.t <= here.end + 0.01) {
        const height = Math.min(190, 60 + 300 * (next.t - here.t));
        hop(c, here.t, next.t, p => [between(here.x, next.x, p), between(here.y, next.y, p) - 4 * height * p * (1 - p)]);
      } else {
        // Nothing left to sing: bounce lower and lower on the spot.
        for (let t = here.t, height = 100; t < here.end - 0.02; height *= 0.5) {
          const span = Math.max(0.12, height / 270), high = height;
          hop(c, t, Math.min(here.end, t + span), p => [here.x, here.y - 4 * high * p * (1 - p)]);
          t += span;
        }
      }
    });
  },
};
