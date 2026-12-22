import { polygon } from '../lib/index.js';

const FACES = ['Anton', 'Abril Fatface', 'Special Elite', 'Archivo Black', 'DM Serif Display Italic', 'Rubik Mono One'];
const PAPER = [
  ['#f4efe2', '#161616'], ['#161616', '#f4efe2'], ['#d8322a', '#fff6e8'], ['#f2c230', '#161616'],
  ['#ffffff', '#c22b25'], ['#2d5d8c', '#f7f1e3'], ['#e8dcc0', '#2b2118'],
];

export default {
  name: 'Ransom Note',
  group: 'Retro',
  about: 'Every letter cut from a different magazine.',
  sample: 'we have your sandwich',
  scene: 'concrete',
  perPage: 3,
  maxChars: 13,
  pace: 0.85,
  fonts: FACES,
  base: { font: 'Archivo Black', size: 104, color: '#161616' },

  draw(page, c) {
    const size = 96;
    const words = c.layout(page.words, { size, spacing: 34, lineHeight: 1.75, gap: 0.9 });
    words.forEach((word, w) => {
      const letters = c.letters(word);
      letters.forEach((letter, i) => {
        const pick = c.random(page.index, w, i, letter.text);
        const [paper, ink] = PAPER[Math.floor(pick(0, PAPER.length))];
        const font = FACES[Math.floor(pick(0, FACES.length))];
        const text = pick() > 0.35 ? letter.text.toUpperCase() : letter.text;
        const size = Math.min(c.fit(text, letter.w * 0.86, { font }), word.size * pick(0.92, 1.12));
        const [width, height] = [letter.w * pick(1.0, 1.1), word.size * pick(1.3, 1.5)];
        const scrap = polygon([
          [pick(0, 7), pick(0, 7)], [width - pick(0, 7), pick(0, 8)],
          [width - pick(0, 6), height - pick(0, 8)], [pick(0, 8), height - pick(0, 6)],
        ]);
        const place = { y: letter.y + pick(-9, 9), rotate: pick(-7, 7) };
        const from = word.start + (word.end - word.start) * 0.7 * i / letters.length;
        const time = { from, to: page.end, layer: i % 2 };

        c.shape(scrap, { ...time, x: letter.x, ...place, color: paper, shadowX: 3, shadowY: 5, shadowColor: '#000000', shadowOpacity: 0.6 });
        c.text(letter, { ...time, layer: time.layer, ...place, text: undefined, font, size, color: ink });
      });
    });
  },
};
