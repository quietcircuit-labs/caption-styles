import { ease, strip } from '../lib/index.js';

export default {
  name: 'Water Fill',
  group: 'Playful',
  about: 'Letters fill up like glasses, sloshing as they go.',
  sample: 'drink some water right now',
  scene: 'clouds',
  perPage: 2,
  maxChars: 12,
  pace: 0.7,
  hold: 0.5,
  case: 'upper',
  base: { font: 'Titan One', size: 184, color: '#0b3f73', outline: 9, outlineColor: '#ffffff', shadow: 6, shadowColor: '#0a3a66', shadowOpacity: 0.35 },

  draw(page, c) {
    const face = c.font();
    for (const word of c.layout(page.words, { lineHeight: 1.08, gap: 1.3 })) {
      const cap = word.size * face.capHeight / face.unitsPerEm;
      const [left, width] = [word.x - word.w / 2 - 20, word.w + 40];
      const rise = Math.max(0.4, word.end - word.start);
      c.text(word, { from: page.start, to: page.end, layer: 0 });

      for (const f of c.frames(word.start, page.end)) {
        // Fills to three quarters, so the surface and its waves always show.
        const level = word.y + cap / 2 - cap * 0.76 * ease.out(Math.min(1, f.t / rise));
        const slosh = 5 + 17 * Math.exp(-f.t * 1.8);
        const wave = shift => x => slosh * Math.sin(x / 46 + f.t * 9 + shift) + slosh * 0.4 * Math.sin(x / 21 - f.t * 13 + shift);
        // Two wave-topped masks over the same word: a pale crest, and the water just below it.
        const mask = (shift, drop) => strip(width, cap * 2, { top: wave(shift), step: 16 }).code(left, level + drop);
        const water = { from: f.from, to: f.to, outline: 0, shadow: 0 };
        c.text(word, { ...water, layer: 1, color: '#c9f6ff', clip: mask(0.9, -10) });
        c.text(word, { ...water, layer: 2, color: '#1fa8f5', clip: mask(0, 0) });
      }
    }
  },
};
