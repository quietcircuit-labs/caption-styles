import { ease, tween } from '../lib/index.js';

const FAINT = [0.85, 0.45, 0.2];

export default {
  name: 'Echo',
  group: 'Cinematic',
  about: 'Outlined copies ripple up and down from each word.',
  sample: 'hello? is anybody down here?',
  scene: 'stage',
  perPage: 1,
  pace: 0.8,
  case: 'upper',
  base: { font: 'Archivo Black', size: 142, color: '#ffffff', shadow: 5, shadowOpacity: 0.35 },

  draw(page, c) {
    const [word] = c.layout(page.words, { maxWidth: 900 });
    const face = c.font();
    const step = word.size * face.capHeight / face.unitsPerEm + 10;
    FAINT.forEach((opacity, n) => {
      // Each pair of copies leaves a moment after the one before it, and travels further.
      const from = Math.min(page.end, page.start + 0.05 * n);
      for (const side of [-1, 1]) {
        c.play(word, { from, to: page.end, ms: 480, curve: ease.out, layer: 0, textOpacity: 0, outline: 3, outlineColor: '#ffffff', shadow: 0 }, p => ({
          y: word.y + side * step * (n + 1) * p,
          opacity: opacity * Math.min(1, p * 1.5),
        }));
      }
    });
    c.text(word, { from: page.start, to: page.end, layer: 1, ...tween({ scale: 1.14 }, { scale: 1 }, { ms: 180, curve: ease.out }) });
  },
};
