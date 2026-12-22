import { between, ease } from '../lib/index.js';

const GAP = 24;
const letters = row => row.map(w => w.text).join('').length;

export default {
  name: 'Word Stack',
  group: 'Loud',
  about: 'Words pile up into a poster, each stretched to fit.',
  sample: 'go big or go home',
  scene: 'ember',
  perPage: 5,
  maxChars: 26,
  pace: 0.72,
  hold: 0.8,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Archivo Black', size: 200, color: '#ffffff', spacing: -3, shadow: 6, shadowOpacity: 0.45 },

  draw(page, c) {
    // Short words share a row, so "it is" fills the width instead of towering over everything.
    const rows = [];
    for (const word of page.words) {
      if (rows.length && letters(rows.at(-1)) < 4) rows.at(-1).push(word); else rows.push([word]);
    }
    if (rows.length > 1 && letters(rows.at(-1)) < 4) rows.at(-2).push(...rows.pop());

    // Every row gets the same width, picked so the whole stack is at most 560 tall.
    const face = c.font();
    const cap = size => size * face.capHeight / face.unitsPerEm;
    const unit = rows.map(row => c.fit(row.map(w => w.text).join(' '), 1));
    const width = Math.min(c.maxWidth * 0.92, (560 - GAP * (rows.length - 1)) / unit.reduce((sum, s) => sum + cap(s), 0));
    const sizes = unit.map(s => Math.min(380, s * width));

    // Where row r sits once rows 0 to n are on screen. The pile stays centred as it grows.
    const place = (r, n) => {
      const heights = sizes.slice(0, n + 1).map(cap);
      const total = heights.reduce((sum, h) => sum + h + GAP, -GAP);
      return c.y - total / 2 + heights.slice(0, r).reduce((sum, h) => sum + h + GAP, 0) + heights[r] / 2;
    };

    rows.forEach((row, r) => {
      const color = r % 2 ? '#ff6a2b' : '#ffffff';
      c.layout(row, { size: sizes[r], spacing: 0, maxWidth: 2000 }).forEach(word => {
        for (let n = r; n < rows.length; n++) {
          const from = n === r ? word.start : Math.max(word.start, rows[n][0].start);
          const to = rows[n + 1]?.[0].start ?? page.end;
          const [y0, y1] = [place(r, Math.max(r, n - 1)), place(r, n)];
          c.play(word, { from, to, ms: 170, curve: n === r ? ease.back : ease.out, color }, p => n === r
            ? { y: y1, scale: between(0.5, 1, p), opacity: Math.min(1, 0.3 + p) }
            : { y: between(y0, y1, p) });
        }
      });
    });
  },
};
