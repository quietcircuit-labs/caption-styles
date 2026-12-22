import { ease, polygon } from '../lib/index.js';

// A brush stroke: it sags a little, swells near the start and thins to a point.
function stroke(width, thick) {
  const top = [], bottom = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const y = -thick * 1.1 * Math.sin(Math.PI * u) + thick * 0.5 * (1 - u);
    const half = thick / 2 * (0.18 + 0.82 * Math.sin(Math.PI * u ** 0.7) ** 0.7);
    top.push([u * width, y - half]);
    bottom.unshift([u * width, y + half]);
  }
  return polygon([...top, ...bottom]);
}

export default {
  name: 'Underline Draw',
  group: 'Everyday',
  about: 'A brush line draws itself under the word being said.',
  sample: 'this part right here actually matters',
  scene: 'night',
  perPage: 4,
  maxChars: 20,
  base: { font: 'Be Vietnam Pro ExtraBold', size: 118, color: '#ffffff', spacing: -1, outline: 3, outlineColor: '#0b0d14', shadow: 4, shadowOpacity: 0.45 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.42, gap: 1.15, maxWidth: 900 });
    for (const word of words) {
      c.text(word, { from: page.start, to: page.end, layer: 2 });

      const width = word.w * 1.08;
      const line = stroke(width, word.size * 0.17);
      const left = word.x - width / 2;
      const y = word.y + word.size * 0.57;
      const look = { x: word.x, y, color: '#3df5bd', layer: 1, outline: 3, outlineColor: '#0b0d14', shadow: 4, shadowOpacity: 0.4 };
      const last = word.until >= page.end;

      c.play(line, { from: word.start, to: word.until, ms: 200, curve: ease.out, ...look }, p => ({
        clip: [left - 12, 0, left - 12 + (width + 24) * p, c.H],
      }));
      if (!last) {
        const gone = Math.min(page.end, word.until + 0.16);
        c.play(line, { from: word.until, to: gone, ms: (gone - word.until) * 1000, curve: ease.inOut, ...look }, p => ({
          clip: [left - 12 + (width + 24) * Math.min(p, 0.999), 0, left + width + 12, c.H],
        }));
      }
    }
  },
};
