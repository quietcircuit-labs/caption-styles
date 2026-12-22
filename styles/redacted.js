import { ease, rect, roundRect } from '../lib/index.js';

const INK = '#17161a';

export default {
  name: 'Redacted',
  group: 'Cinematic',
  about: 'Black bars slide away to reveal a leaked document.',
  sample: 'the moon is actually a giant cheese',
  scene: 'concrete',
  perPage: 4,
  maxChars: 22,
  pace: 0.85,
  case: 'upper',
  base: { font: 'Space Mono Bold', size: 100, color: INK, spacing: -2 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.62, maxWidth: 850 });
    const { start: from, end: to } = page;
    const size = words.size;
    const sheet = { w: Math.max(words.width + 110, 640), h: words.height + Math.max(size, 80) * 2.2 };
    const fade = [90, 90];

    c.shape(rect(sheet.w, sheet.h), { from, to, color: '#f1ede1', shadowX: 8, shadowY: 12, shadowOpacity: 0.5, fade });

    for (const word of words) {
      c.text(word, { from, to, layer: 1, fade });
      const bar = { w: word.w + size * 0.2, h: size * 1.08 };
      const y = word.y + size * 0.04;
      const left = word.x - bar.w / 2;
      const shape = rect(bar.w, bar.h);
      const look = { layer: 2, color: INK, x: word.x, y };
      if (word.start > from) c.shape(shape, { from, to: word.start, ...look, fade: [90, 0] });
      // The bar slides right and is cut off where it started, uncovering the word.
      const gone = Math.min(to, word.start + 0.22);
      c.play(shape, { from: word.start, to: gone, ms: 220, curve: ease.inOut, ...look, clip: [Math.round(left), 0, Math.round(left + bar.w), c.H] }, p => ({
        x: word.x + (bar.w + 2) * p,
      }));
    }

    // A rubber stamp across the corner.
    const x = c.x + sheet.w / 2 - 170, y = c.y - sheet.h / 2;
    const stamp = { from: from + 0.1, to, rotate: -7, fade };
    c.shape(roundRect(330, 82, 8), { ...stamp, layer: 3, x, y, color: '#f1ede1', outline: 6, outlineColor: '#c8252c' });
    c.text('TOP SECRET', { ...stamp, layer: 4, x, y, size: 50, spacing: 1, color: '#c8252c' });
  },
};
