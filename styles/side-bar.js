import { ease, rect } from '../lib/index.js';

export default {
  name: 'Side Bar',
  group: 'Everyday',
  about: 'A coral rail anchors clean interview-style captions.',
  sample: 'a good conversation starts with one honest question',
  scene: 'cafe',
  perPage: 5,
  maxChars: 28,
  base: { font: 'Be Vietnam Pro SemiBold', size: 104, color: '#ffffff', shadow: 4, shadowOpacity: 0.65 },

  draw(page, c) {
    const left = c.x - c.maxWidth / 2 + 90;
    const words = c.layout(page.words, { x: left, align: 'left', maxWidth: c.maxWidth - 100, lineHeight: 1.3, gap: 1.1 });
    const barX = left - 35;
    const height = words.height + 62;
    c.play(null, { from: page.start, to: page.end, ms: 160, curve: ease.out, x: barX, y: c.y, color: '#ff7066', shadow: 3, shadowOpacity: 0.35 }, p => ({
      shape: rect(20, Math.max(1, height * p)),
    }));
    for (const word of words) {
      c.play(word, { from: Math.max(word.start, page.start + 0.16), to: page.end, ms: 160, curve: ease.out }, p => ({
        x: word.x - 25 * (1 - p), opacity: p,
      }));
    }
  },
};
