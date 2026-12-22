import { rect, roundRect } from '../lib/index.js';

const FONT = 'Barlow Condensed SemiBold';
const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const INK = '#f5f1e4';

export default {
  name: 'Split-Flap',
  group: 'Retro',
  about: 'A departure board flips its letters into place.',
  sample: 'now boarding the nap express',
  scene: 'concrete',
  perPage: 3,
  maxChars: 17,
  pace: 0.85,
  case: 'upper',
  punctuation: 'drop',
  base: { font: FONT, size: 150, color: INK },

  draw(page, c) {
    // Rows of tiles, nine to a row, with a blank tile between words.
    const rows = [];
    for (const word of page.words) {
      const row = rows.at(-1);
      const length = [...word.text].length;
      if (row && row.length + length + 1 <= 9) {
        row.length += length + 1;
        row.words.push(word);
      } else rows.push({ length, words: [word] });
    }
    const columns = Math.max(9, ...rows.map(r => r.length));
    // The board stays the same size: unused rows are blank.
    while (rows.length < 3) rows.push({ length: 0, words: [] });
    const step = Math.min(108, 920 / columns);
    const width = step - 8, height = width * 1.62;
    const size = c.fit('M', width * 0.74, { font: FONT, max: height * 0.9 });
    const face = c.font(FONT);
    const lift = face.capOffset(size);
    const { start: from, end: to } = page;
    const rowStep = height + 14;
    const top = c.y - (rows.length - 1) * rowStep / 2;

    const panel = roundRect(columns * step + 34, rows.length * rowStep + 26, 22);
    c.shape(panel, { from, to, color: '#08090b', opacity: 0.9, outline: 3, outlineColor: '#43464f', shadow: 12, shadowOpacity: 0.45 });

    rows.forEach((row, r) => {
      const y = top + r * rowStep;
      const x = col => c.x + (col - (columns - 1) / 2) * step;
      const start = Math.floor((columns - row.length) / 2);
      const tile = roundRect(width, height, width * 0.1);
      for (let col = 0; col < columns; col++) {
        c.shape(tile, { from, to, layer: 1, x: x(col), y, color: '#25272e' });
        c.shape(rect(width, height / 2), { from, to, layer: 2, x: x(col), y: y + height / 4, color: '#1b1d22' });
        c.shape(rect(width, 4), { from, to, layer: 7, x: x(col), y, color: '#050506' });
      }

      let col = start;
      for (const word of row.words) {
        const chars = [...word.text];
        chars.forEach((char, i) => {
          const at = x(col + i);
          const random = c.random(page.index, r, col + i);
          const upper = [0, 0, c.W, Math.round(y)], lower = [0, Math.round(y), c.W, c.H];
          const glyph = (text, a, b, clip, layer = 3, squash = 1, color = INK) =>
            c.text(text, { from: a, to: b, layer, x: at, y: y + lift * (1 - squash), size, scaleY: squash, clip, color });

          let time = word.start + Math.min(0.045, 0.3 / chars.length) * i;
          const flips = 3 + Math.floor(random(0, 2));
          let old = '';
          for (let n = 0; n < flips; n++, time += 0.075) {
            const next = n === flips - 1 ? char : NOISE[Math.floor(random(0, NOISE.length))];
            const half = time + 0.035, end = Math.min(to, time + 0.075);
            glyph(next, time, end, upper);
            if (old) glyph(old, time, end, lower);
            // The flap: the old top folds down, then the new bottom drops into place.
            if (old) {
              c.shape(rect(width, height * 0.45), { from: time, to: Math.min(to, half), layer: 4, x: at, y: y - height * 0.225, color: '#2f323b' });
              glyph(old, time, Math.min(to, half), upper, 5, 0.6);
            }
            c.shape(rect(width, height * 0.45), { from: half, to: end, layer: 4, x: at, y: y + height * 0.225, color: '#343741' });
            glyph(next, half, end, lower, 5, 0.6);
            old = next;
          }
          // Amber while it is being said, then white.
          const calm = Math.max(time, word.until);
          for (const [a, b, color] of [[time, Math.min(to, calm), '#ffc62e'], [calm, to, INK]]) {
            glyph(char, a, b, upper, 6, 1, color);
            glyph(char, a, b, lower, 6, 1, color);
          }
        });
        col += chars.length + 1;
      }
    });
  },
};
