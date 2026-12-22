import { polygon } from '../lib/index.js';

const GOLD = ['#fff6cf', '#f7d774', '#c98f2c', '#8a5a16', '#e2b04a', '#fff0b8', '#b9802a'];

export default {
  name: 'Gold Foil',
  group: 'Cinematic',
  about: 'Brushed gold with a glint that sweeps across.',
  sample: 'this is what winning looks like',
  scene: 'ember',
  perPage: 2,
  maxChars: 13,
  pace: 0.8,
  case: 'upper',
  base: { font: 'Abril Fatface', size: 160, color: '#f7d774', spacing: 2 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.1 });
    const { start: from, end: to } = page;
    const fade = [160, 160];

    for (const word of words) {
      c.text(word, { from, to, layer: 1, color: '#2a1606', outline: 5, outlineColor: '#2a1606', shadow: 7, shadowOpacity: 0.55, fade });
      c.gradient(word, { from, to, layer: 2, colors: GOLD, bands: 22, fade });
    }

    // The glint is a slanted window that moves over a white copy of the text.
    const window = polygon([[70, 0], [150, 0], [80, 420], [0, 420]]);
    const travel = words.width + 500;
    for (const f of c.frames(from + 0.15, Math.min(to, from + 0.95))) {
      const clip = window.at(words.left - 250 + travel * f.p, c.y);
      for (const word of words) c.text(word, { from: f.from, to: f.to, layer: 3, color: '#ffffff', opacity: 0.85, blur: 1, clip });
    }
  },
};
