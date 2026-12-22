import { polygon } from '../lib/index.js';

const PALETTE = ['#ffe600', '#ff5fd2', '#47f0ff', '#8dff5a'];
const DARK = '#140a33';
const TICK = 0.075;
const HOP = [2, -1];

const arrow = [[3, 0], [4, 0], [4, 1], [5, 1], [5, 2], [6, 2], [6, 3], [7, 3], [7, 4], [0, 4], [0, 3], [1, 3], [1, 2], [2, 2], [2, 1], [3, 1]];

export default {
  name: 'Arcade',
  group: 'Retro',
  about: 'Chunky pixels, flashing colours and a cursor on every word.',
  sample: 'insert coin to keep talking',
  scene: 'space',
  perPage: 3,
  maxChars: 14,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Press Start 2P', size: 112, color: '#ffffff' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.62, maxWidth: 940 });
    const px = words.size / 8; // one pixel of this font
    const pointer = polygon(arrow.map(([x, y]) => [x * px / 2, y * px / 2]));

    for (const word of words) {
      // Nothing glides. The word jumps into place in two hops and takes a new colour on every tick.
      const ticks = Math.max(3, Math.round((word.until - word.start) / TICK));
      for (let i = 0; i <= ticks; i++) {
        const from = word.start + i * TICK;
        const to = Math.min(page.end, i === ticks ? page.end : from + TICK);
        const y = word.y + (HOP[i] ?? 0) * px;
        const pixel = (step, layer, props) => c.text(word, { from, to, layer, x: word.x + step * px, y: y + step * px, ...props });
        pixel(0, 0, { color: DARK, outline: px * 0.6, outlineColor: DARK });
        pixel(1, 0, { color: DARK, outline: px * 0.6, outlineColor: DARK });
        pixel(1, 1, { color: '#7a2cff' });
        pixel(0.5, 1, { color: '#7a2cff' });
        pixel(0, 2, { color: i === ticks ? '#ffffff' : PALETTE[i % PALETTE.length] });
        if (from < word.until - 0.01) {
          c.shape(pointer, {
            from, to: Math.min(word.until, to), layer: 3, x: word.x, y: word.y + px * (6.6 + (i >> 1) % 2 * 0.5),
            color: '#ffe600', outline: 5, outlineColor: DARK,
          });
        }
      }
    }
  },
};
