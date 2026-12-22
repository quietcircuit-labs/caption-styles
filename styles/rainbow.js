import { hsl } from '../lib/index.js';

export default {
  name: 'Rainbow',
  group: 'Playful',
  about: 'Colours flow through the letters and each word hops.',
  sample: 'today we choose maximum joy',
  scene: 'pastel',
  perPage: 3,
  maxChars: 15,
  base: { font: 'Chango', size: 128, color: '#ffffff', spacing: 4 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.45, gap: 1.2, maxWidth: 900 });
    for (const word of words) {
      for (const letter of c.letters(word)) {
        const hue = t => hsl(((letter.x * 0.38 + letter.line * 70 - t * 200) % 360 + 360) % 360, 0.95, 0.52);
        // One long event per stretch, with the colour stepping along inside it.
        const draw = (from, to, y) => {
          const anim = [];
          for (let t = 0; t < to - from - 0.001; t += 0.15) {
            const end = Math.min(to - from, t + 0.15);
            anim.push([t * 1000, end * 1000, { color: hue(from + end) }]);
          }
          const at = { from, to, y };
          c.text(letter, { ...at, layer: 0, y: y + 10, color: '#2a1650', outline: 17, outlineColor: '#2a1650', blur: 9, opacity: 0.45 });
          c.text(letter, { ...at, layer: 1, outline: 14, outlineColor: '#ffffff' });
          c.text(letter, { ...at, layer: 2, color: hue(from), anim });
        };

        const start = word.start + letter.letter * 0.025;
        const landed = Math.min(page.end, start + 0.28);
        for (const f of c.frames(start, landed)) {
          const p = (f.t + 1 / c.fps) / 0.28;
          draw(f.from, f.to, letter.y - Math.sin(Math.PI * Math.min(1, p)) * word.size * 0.34);
        }
        if (landed < page.end) draw(landed, page.end, letter.y);
      }
    }
  },
};
