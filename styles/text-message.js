import { circle, ease, polygon, roundRect } from '../lib/index.js';

const FONT = 'Be Vietnam Pro SemiBold';
const SIDES = [
  { fill: '#1d7df5', ink: '#ffffff', dot: '#cfe4ff', sign: 1 },
  { fill: '#e9e9ee', ink: '#17171c', dot: '#77777f', sign: -1 },
];
const SIZE = 96, STEP = SIZE * 1.3, PADX = 52, PADY = 34, EDGE = 460, DOTS = 200;
const lerp = (a, b, p) => a + (b - a) * p;

// One bubble in a given state. `shown` is how many words are inside it.
function bubble(c, b, { from, to, width, lines, shown, old = width, p = 1, lift = 0, opacity = 1, fresh = false }) {
  const { side, words } = b;
  const height = lines * STEP + PADY * 2;
  const bottom = c.y + 190 - lift;
  const edge = c.x + EDGE * side.sign;
  const left = side.sign > 0 ? edge - width : edge;
  const time = { from, to };

  const body = roundRect(width, height, 62);
  const at = { x: left + width / 2, y: bottom - height / 2 };
  c.shape(body, { ...time, ...at, layer: 1, color: side.fill, opacity, shadowY: 7, shadowOpacity: 0.3 * opacity });
  // Only the newest bubble keeps its tail.
  if (!lift) {
    const s = side.sign;
    const tail = polygon([[0, 0], [s * 8, 30], [s * 34, 52], [s * -10, 48], [s * -48, 22]]);
    c.shape(tail, { ...time, layer: 1, x: edge - s * 22 + (tail.left + tail.right) / 2, y: bottom - 44 + tail.height / 2, color: side.fill, opacity });
  }

  for (let i = 0; i < shown; i++) {
    const word = words[i];
    const y = bottom - height + PADY + STEP * (word.line + 0.5);
    c.text(word, { ...time, layer: 2, x: left + PADX + word.x, y, color: side.ink, opacity: fresh && i === shown - 1 ? opacity * p : opacity });
  }
}

export default {
  name: 'Text Message',
  group: 'Playful',
  about: 'Captions arrive as chat bubbles, typing dots and all.',
  sample: 'are you up? I found a tiny horse',
  scene: 'cafe',
  perPage: 4,
  maxChars: 22,
  base: { font: FONT, size: SIZE, color: '#ffffff' },

  drawAll(pages, c) {
    const bubbles = pages.map((page, index) => {
      const words = c.layout(page.words, { x: 0, y: 0, align: 'left', maxWidth: 700 });
      const sizes = words.map((word, i) => ({
        width: Math.max(...words.slice(0, i + 1).map(w => w.x + w.w / 2)) + PADX * 2,
        lines: word.line + 1,
      }));
      const before = pages[index - 1];
      const dots = Math.max(0, page.start - 0.3, before ? before.words.at(-1).start + 0.12 : 0);
      return { page, words, sizes, side: SIDES[index % 2], dots };
    });

    bubbles.forEach((b, index) => {
      const { page, words, sizes } = b;
      const next = bubbles[index + 1];
      // It stays as history when the reply follows right away.
      const followed = next && next.dots - page.end < 0.3;
      const end = followed ? next.dots : page.end;

      // Typing dots.
      for (const f of c.frames(b.dots, page.start)) {
        bubble(c, b, { from: f.from, to: f.to, width: DOTS, lines: 1, shown: 0 });
        const left = b.side.sign > 0 ? c.x + EDGE - DOTS : c.x - EDGE;
        for (let n = 0; n < 3; n++) {
          const hop = Math.max(0, Math.sin((f.from * 3.2 - n * 0.18) * Math.PI * 2));
          c.shape(circle(14), { from: f.from, to: f.to, layer: 2, x: left + 55 + n * 45, y: c.y + 190 - PADY - STEP / 2 - hop * 16, color: b.side.dot });
        }
      }

      let last = { width: DOTS, lines: 1 };
      words.forEach((word, i) => {
        const from = i ? word.start : page.start;
        const to = i === words.length - 1 ? end : words[i + 1].start;
        const now = sizes[i];
        const settled = Math.min(to, from + 0.16);
        for (const f of c.frames(from, settled)) {
          const p = ease.out((f.t + 1 / c.fps) / 0.16 > 1 ? 1 : (f.t + 1 / c.fps) / 0.16);
          bubble(c, b, { from: f.from, to: f.to, width: lerp(last.width, now.width, p), lines: lerp(last.lines, now.lines, p), shown: i + 1, p, fresh: true });
        }
        if (to > settled) bubble(c, b, { from: settled, to, ...now, shown: i + 1 });
        last = now;
      });

      if (!followed) return;
      // Slide up out of the way of the reply, and fade.
      const rise = next.sizes.at(-1).lines * STEP + PADY * 2 + 34;
      const until = bubbles[index + 2] && bubbles[index + 2].dots - next.page.end < 0.3 ? bubbles[index + 2].dots : next.page.end;
      const settled = Math.min(until, end + 0.22);
      for (const f of c.frames(end, settled)) {
        const p = ease.out(Math.min(1, (f.t + 1 / c.fps) / 0.22));
        bubble(c, b, { from: f.from, to: f.to, ...last, shown: words.length, lift: rise * p, opacity: 1 - 0.45 * p });
      }
      if (until > settled) bubble(c, b, { from: settled, to: until, ...last, shown: words.length, lift: rise, opacity: 0.55 });
    });
  },
};
