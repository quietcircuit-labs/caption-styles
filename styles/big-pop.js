import { ease, tween } from '../lib/index.js';

const COLORS = ['#ffe14d', '#5dff7f', '#ff5d5d'];

export default {
  name: 'Big Pop',
  group: 'Loud',
  about: 'Heavy capitals. The spoken word jumps up in colour.',
  sample: 'nobody talks about this trick but it works',
  scene: 'night',
  perPage: 3,
  maxChars: 16,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Anton', size: 150, color: '#ffffff', outline: 11, shadow: 5, shadowOpacity: 0.2, spacing: 1 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.12, gap: 1.35 });
    words.forEach((word, i) => {
      const color = COLORS[(page.index + i) % COLORS.length];
      // At rest, spoken, then at rest again.
      c.text(word, { from: page.start, to: word.start });
      c.text(word, {
        from: word.start, to: word.until, layer: 2, color,
        ...tween({ scale: 0.92 }, { scale: 1.14 }, { ms: 190, curve: ease.back }),
      });
      c.text(word, { from: word.until, to: page.end });
    });
  },
};
