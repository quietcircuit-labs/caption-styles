import { rect } from '../lib/index.js';

const EVERY = 1.1;
const PASS = 0.42;

export default {
  name: 'VHS',
  group: 'Retro',
  about: 'Worn tape: colour bleed, smearing and a rolling tear.',
  sample: 'be kind and rewind this one',
  scene: 'forest',
  perPage: 3,
  maxChars: 15,
  case: 'upper',
  base: { font: 'VT323', size: 214, color: '#f4f6ff', spacing: 2, shadow: 5, shadowOpacity: 0.55 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 0.74 });
    const { start, end } = page;
    const noise = c.random(page.index);

    const paint = (word, from, to, dx, mask) => {
      const at = { from, to, y: word.y, ...mask, shadow: 0 };
      for (let i = 1; i <= 5; i++) c.text(word, { ...at, layer: 0, x: word.x + dx + i * 9, opacity: 0.2 - i * 0.03, blur: 3 });
      c.text(word, { ...at, layer: 1, x: word.x + dx - 7, color: '#ff2450', opacity: 0.75, blur: 2.5 });
      c.text(word, { ...at, layer: 1, x: word.x + dx + 7, color: '#17b7ff', opacity: 0.75, blur: 2.5 });
      c.text(word, { ...at, layer: 2, x: word.x + dx, blur: 1.2, shadow: undefined });
    };

    // Between passes nothing moves, so those stretches are a single event per layer.
    const low = c.y + words.height / 2 + 90;
    const high = c.y - words.height / 2 - 90;
    for (let at = start; at < end; at += EVERY) {
      const tear = Math.min(end, at + PASS);
      for (const f of c.frames(at, tear)) {
        const y = low + (high - low) * f.t / PASS;
        const band = [0, y - 34, c.W, y + 34];
        const jump = noise(20, 58);
        for (const word of words) {
          if (word.start >= f.to) continue;
          paint(word, f.from, f.to, 0, { hide: band });
          paint(word, f.from, f.to, jump, { clip: band });
        }
        for (let i = 0; i < 9; i++) {
          c.shape(rect(noise(30, 190), noise(3, 7)), {
            from: f.from, to: f.to, layer: 3, x: c.x + noise(-0.5, 0.5) * words.width * 1.2, y: y + noise(-34, 34), color: '#ffffff', opacity: noise(0.25, 0.8),
          });
        }
      }
      for (const word of words) {
        const [from, to] = [Math.max(tear, word.start), Math.min(end, at + EVERY)];
        if (from < to) paint(word, from, to, 0);
      }
    }
  },
};
