import { polygon, tween } from '../lib/index.js';

// A strip of paper, roughly torn off at both ends.
function paper(random, width, height) {
  const points = [];
  for (let y = 0; y <= height; y += height / 9) points.push([width + random(-13, 13), y]);
  for (let y = height; y >= -0.1; y -= height / 9) points.push([random(-13, 13), y]);
  return polygon(points);
}

export default {
  name: 'Typewriter',
  group: 'Retro',
  about: 'Keys strike each letter onto a torn strip of paper.',
  sample: 'dear diary, the cat knows everything',
  scene: 'cafe',
  perPage: 4,
  maxChars: 22,
  base: { font: 'Special Elite', size: 116, color: '#221a14' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.6, maxWidth: 840 });
    const { start: from, end: to } = page;

    words.lines.forEach((line, n) => {
      const random = c.random(page.index, 'paper', n);
      const strip = paper(random, line.w + words.size * 0.9, words.size * 1.45);
      c.shape(strip, {
        from, to, x: line.x + random(-8, 8), y: line.y, color: '#f4ead2', rotate: random(-0.9, 0.9),
        shadowX: 5, shadowY: 9, shadowOpacity: 0.5,
      });
    });

    words.forEach((word, w) => {
      const random = c.random(page.index, w);
      const letters = c.letters(word);
      const span = Math.min(word.end - word.start, 0.09 * letters.length) * 0.85;
      letters.forEach((letter, i) => {
        const at = word.start + span * i / letters.length;
        c.text(letter, {
          from: at, to, y: letter.y + random(-4, 4), rotate: random(-3, 3), opacity: random(0.78, 1),
          outline: random(0.2, 1.6), outlineColor: '#221a14', blur: 0.6,
          ...tween({ scale: 1.22 }, { scale: 1 }, { ms: 60 }),
        });
      });
    });
  },
};
