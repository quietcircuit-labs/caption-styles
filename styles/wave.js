import { ease } from '../lib/index.js';

const clamp = t => Math.max(0, Math.min(1, t));

export default {
  name: 'Wave',
  group: 'Playful',
  about: 'Letters surf a rolling wave and the spoken word crests.',
  sample: 'just keep floating until Friday',
  scene: 'ocean',
  perPage: 3,
  maxChars: 16,
  base: { font: 'Titan One', size: 150, color: '#ffffff', spacing: 3 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.45, gap: 1.2, maxWidth: 860 });
    for (const word of words) {
      // 0 to 1 and back: how high the word is riding because it is being said.
      const crest = t => clamp((t - word.start) / 0.14) * clamp(1 - (t - word.until) / 0.16);
      for (const letter of c.letters(word)) {
        const phase = t => letter.x * 0.011 - t * 7.5 + letter.line * 1.7;
        const height = t => letter.y + Math.sin(phase(t)) * word.size * 0.13 - crest(t) * word.size * 0.2;
        // Short straight moves, a tenth of a second each, are smooth enough for a slow wave.
        for (let at = word.start, n = 0; at < page.end - 0.005; at += 0.1, n++) {
          const next = Math.min(page.end, at + 0.1);
          const rotate = Math.cos(phase((at + next) / 2)) * 8;
          const y = height(at);
          const color = (at + next) / 2 < word.until ? '#3ef0e0' : '#ffffff';
          const anim = n ? [] : [[0, 60, { scale: 1.15 }], [60, 100, { scale: 1 }]];
          const look = { from: at, to: next, x: letter.x, y, move: [letter.x, height(next)], origin: [letter.x, y], rotate, scale: n ? 1 : 0.4, anim };
          c.text(letter, { ...look, layer: 1, color: '#08306b', outline: 12, outlineColor: '#08306b', shadowY: 9, shadowColor: '#03142f', shadowOpacity: 0.6 });
          c.text(letter, { ...look, layer: 2, color });
        }
      }
    }
  },
};
