import { rect } from '../lib/index.js';

const TAPES = ['#d3202f', '#1767c4', '#16181d', '#12854a'];

export default {
  name: 'Label Maker',
  group: 'Retro',
  about: 'Glossy plastic tape feeds out, punched letter by letter.',
  sample: 'snacks belong in every drawer',
  scene: 'paper',
  perPage: 3,
  maxChars: 16,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Barlow Condensed SemiBold', size: 144, color: '#ffffff', spacing: 15 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.5, maxWidth: 860 });
    const { size } = words;
    const tall = size * 1.16;

    words.lines.forEach((line, n) => {
      const tape = TAPES[(page.index * 2 + n) % TAPES.length];
      const letters = line.words.flatMap(word => c.letters(word).map((letter, i, all) => (
        { ...letter, from: word.start + (word.end - word.start) * 0.9 * i / all.length }
      )));
      const left = line.left - size * 0.24;

      letters.forEach((letter, i) => {
        // The tape is redrawn a little longer for every letter: body, gloss, and two bevelled edges.
        const time = { from: letter.from, to: letters[i + 1]?.from ?? page.end };
        const width = letter.x + letter.w / 2 + size * 0.15 - left;
        const band = (y, height, layer, look) => c.shape(rect(width, height), { ...time, layer, x: left + width / 2, y: line.y + y * tall, ...look });
        band(0, tall, 0, { color: tape, shadow: 7, shadowOpacity: 0.35 });
        band(-0.26, tall * 0.3, 1, { color: '#ffffff', opacity: 0.16, blur: 5 });
        band(-0.47, tall * 0.05, 1, { color: '#ffffff', opacity: 0.45 });
        band(0.47, tall * 0.05, 1, { color: '#000000', opacity: 0.35 });

        // A raised letter: light from the top left, shade to the bottom right, never quite level.
        const r = c.random(page.index, letter.index, i);
        const [x, y] = [letter.x, letter.y + r(-3.5, 3.5)];
        const punch = { from: letter.from, to: page.end, rotate: r(-1.4, 1.4) };
        c.text(letter, { ...punch, layer: 2, x: x + 4, y: y + 4, color: '#000000', opacity: 0.4, blur: 2 });
        c.text(letter, { ...punch, layer: 3, x, y });
      });
    });
  },
};
