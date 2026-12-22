import { circle, polygon } from '../lib/index.js';

const CHALK = '#f6f3e6';
const JIGGLE = [[0, 0], [1.8, -1.2], [-1.4, 1.5]];
const TICK = 1 / 6;

// A quick wobbly line, as if drawn by hand in one go.
function scribble(random, width, thick) {
  const top = [], bottom = [];
  for (let i = 0; i <= 20; i++) {
    const x = width * i / 20, y = random(-3, 3) - Math.sin(Math.PI * i / 20) * 12 - i * 0.5;
    top.push([x, y]);
    bottom.unshift([x, y + thick * random(0.6, 1.2)]);
  }
  return polygon([...top, ...bottom]);
}

export default {
  name: 'Chalk',
  group: 'Playful',
  about: 'Chalk lettering written live, gently wobbling.',
  sample: 'class is now officially in session',
  scene: 'board',
  perPage: 3,
  maxChars: 18,
  base: { font: 'Cabin Sketch Bold', size: 176, color: CHALK, outline: 2, outlineColor: CHALK, shadow: 4, shadowOpacity: 0.5 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.35, gap: 1.1, maxWidth: 880 });
    const star = words.reduce((a, b) => b.text.length > a.text.length ? b : a);

    // Draw `what` from `start`, wiping in over `write` seconds, then keep it boiling.
    const boil = (what, start, write, left, width, seed, props) => {
      const drawn = Math.min(page.end, start + write);
      const jiggle = t => JIGGLE[(Math.floor(t / TICK + 1e-4) + seed) % 3];
      const at = (from, to, clip) => {
        const [dx, dy] = jiggle(from);
        const place = { from, to, x: props.x + dx, y: props.y + dy, ...(clip && { clip }) };
        if (typeof what.code === 'function') c.shape(what, { ...props, ...place });
        else c.text(what, { ...props, ...place });
      };
      for (const f of c.frames(start, drawn)) {
        at(f.from, f.to, [0, 0, Math.round(left - 15 + (width + 30) * (f.t + 1 / c.fps) / write), c.H]);
      }
      for (let t = drawn; t < page.end - 0.005;) {
        const next = Math.min(page.end, (Math.floor(t / TICK + 1e-4) + 1) * TICK);
        at(t, next);
        t = next;
      }
    };

    words.forEach((word, i) => {
      const color = word === star ? '#ffe36e' : CHALK;
      const write = Math.min(0.4, Math.max(0.14, word.end - word.start));
      boil(word, word.start, write, word.x - word.w / 2, word.w, i, { x: word.x, y: word.y, color, outlineColor: color, layer: 2 });

      // Dust falling from under the chalk.
      const random = c.random(page.index, i);
      for (let n = 0; n < 5; n++) {
        const from = word.start + write * random(0, 1);
        const x = word.x - word.w / 2 + word.w * (from - word.start) / write;
        const y = word.y + word.size * random(0.3, 0.45);
        const drift = random(-20, 20), fall = random(30, 75);
        const to = Math.min(page.end, from + 0.5);
        c.play(circle(random(2.5, 5)), { from, to, ms: 500, layer: 1, color }, p => ({
          x: x + drift * p, y: y + fall * p, opacity: 0.85 * (1 - p),
        }));
      }
    });

    const line = scribble(c.random(page.index, 'line'), star.w * 1.06, 9);
    const y = star.y + star.size * 0.52;
    boil(line, Math.min(page.end - 0.2, star.start + 0.3), 0.22, star.x - line.width / 2, line.width, 1, { x: star.x, y, color: '#ffe36e', layer: 1 });
  },
};
