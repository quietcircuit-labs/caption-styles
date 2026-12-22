import { ease, tween } from '../lib/index.js';

const RINGS = [['#5b2a1d', 52], ['#d9481c', 40], ['#f58a1f', 28], ['#ffc94a', 16]];

export default {
  name: 'Groovy',
  group: 'Retro',
  about: 'Seventies lettering that ripples out in warm rings.',
  sample: 'take it easy and stay weird',
  scene: 'cafe',
  perPage: 3,
  maxChars: 14,
  pace: 0.85,
  base: { font: 'Shrikhand', size: 168, color: '#fff3da' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.22, gap: 1.25 });
    for (const word of words) {
      const time = { from: word.start, to: page.end };
      const sway = { rotate: word.index % 2 ? 1.6 : -1.6 };

      // Each ring is its own layer across the whole page, so neighbouring words melt together.
      RINGS.forEach(([color, width], i) => c.text(word, {
        ...time, ...sway, layer: i, color, outlineColor: color,
        ...tween({ outline: 0 }, { outline: width }, { ms: 460, delay: (RINGS.length - 1 - i) * 55, curve: ease.spring }),
      }));
      c.text(word, {
        ...time, layer: RINGS.length, ...tween({ scale: 0.7, ...sway }, { scale: 1, ...sway }, { ms: 260, curve: ease.back }),
      });
    }
  },
};
