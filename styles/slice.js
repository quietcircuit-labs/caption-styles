import { ease, polygon } from '../lib/index.js';

export default {
  name: 'Slice',
  group: 'Loud',
  about: 'A blade cuts each word in half and the halves snap back.',
  sample: 'cut the boring parts out',
  scene: 'studio',
  perPage: 1,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Archivo Black', size: 200, color: '#ffffff', spacing: -4 },

  draw(page, c) {
    const [word] = c.layout(page.words);
    const { x, y } = word;
    const slope = 0.16;
    const cut = at => y - (at - x) * slope;
    const above = polygon([[0, 0], [c.W, 0], [c.W, cut(c.W)], [0, cut(0)]]).code();
    const below = polygon([[0, cut(0)], [c.W, cut(c.W)], [c.W, c.H], [0, c.H]]).code();
    const { start: from, end: to } = page;
    const joined = Math.min(to, from + 0.24);

    const slide = (side, clip) => c.play(word, { from, to: joined, ms: 240, curve: ease.out, clip, layer: 2 }, p => ({
      x: x + side * 62 * (1 - p), y: y - side * 62 * slope * (1 - p),
    }));
    slide(-1, above);
    slide(1, below);
    c.text(word, { from: joined, to, layer: 2 });

    // The blade: a thin bright line that shoots along the cut and is gone.
    const reach = word.w / 2 + 120;
    const blade = polygon([[0, 0], [reach * 2, 5], [0, 10]]);
    c.play(blade, { from, to: from + 0.2, ms: 200, curve: ease.out, color: '#ff3d3d', layer: 3, rotate: -9.1 }, p => ({
      x: x + reach * 1.5 * (p - 0.5), y: cut(x + reach * 1.5 * (p - 0.5)), opacity: 1 - p * p, scaleX: 0.3 + 0.7 * p,
    }));
  },
};
