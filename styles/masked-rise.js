import { ease } from '../lib/index.js';

export default {
  name: 'Masked Rise',
  group: 'Everyday',
  about: 'Words slide up from behind an invisible edge.',
  sample: 'small details make the whole thing feel expensive',
  scene: 'forest',
  perPage: 3,
  maxChars: 20,
  base: { font: 'Be Vietnam Pro ExtraBold', size: 118, color: '#ffffff', spacing: -2, shadow: 3, shadowOpacity: 0.35 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.2, gap: 1.3 });
    const reach = words.size * 1.1;
    for (const word of words) {
      const clip = [0, word.y - reach * 0.52, c.W, word.y + reach * 0.56];
      const out = page.end - 0.14;
      c.play(word, { from: word.start, to: out, ms: 260, clip }, p => ({ y: word.y + reach * (1 - p) }));
      c.play(word, { from: out, to: page.end, ms: 140, curve: ease.in, clip }, p => ({ y: word.y - reach * p }));
    }
  },
};
