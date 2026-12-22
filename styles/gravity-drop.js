import { ease } from '../lib/index.js';

const COLORS = ['#ffcc41', '#ff718f', '#65dce7'];
const EXIT = 0.25;

export default {
  name: 'Gravity Drop',
  group: 'Playful',
  about: 'Letters rain down, bounce, then drop through the floor.',
  sample: 'gravity has a funny side',
  scene: 'space',
  perPage: 2,
  maxChars: 13,
  hold: 0.5,
  base: { font: 'Lilita One', size: 180, color: '#ffffff', outline: 9, outlineColor: '#172343', shadow: 5, shadowOpacity: 0.3 },

  draw(page, c) {
    for (const word of c.layout(page.words, { lineHeight: 1.15, gap: 1.2 })) {
      const spin = c.random(page.index, word.index);
      c.letters(word).forEach((letter, i) => {
        const color = COLORS[(word.index + i) % COLORS.length];
        const start = Math.min(page.end - 0.05, word.start + i * 0.035);
        const tilt = spin(22, 40) * (spin() > 0.5 ? 1 : -1);
        // Leave time to read it before the floor gives way.
        const exit = page.end - EXIT > start + 0.5 ? page.end - EXIT : page.end;
        c.play(letter, { from: start, to: exit, ms: 480, curve: ease.bounce, color }, p => ({
          y: letter.y - 420 * (1 - p), rotate: tilt * (1 - p),
        }));
        c.play(letter, { from: exit, to: page.end, ms: EXIT * 1000, curve: ease.in, color }, p => ({
          y: letter.y + 420 * p, rotate: -tilt * p, opacity: 1 - p,
        }));
      });
    }
  },
};
