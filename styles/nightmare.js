import { ease, Shape } from '../lib/index.js';

const BLOOD = '#c81226';
const DARK = '#1d0408';

// A thin neck that ends in a heavy round bead.
const drip = (w, h) => new Shape([
  ['m', w * 0.22, 0], ['l', w * 0.78, 0], ['b', w * 0.74, h * 0.6, w, h - w * 1.3, w, h - w * 0.5],
  ['b', w, h + w * 0.17, 0, h + w * 0.17, 0, h - w * 0.5], ['b', 0, h - w * 1.3, w * 0.26, h * 0.6, w * 0.22, 0],
]);

export default {
  name: 'Nightmare',
  group: 'Effects',
  about: 'Blood-red letters that twitch, creep closer and drip.',
  sample: 'something moved behind the attic door',
  scene: 'fog',
  perPage: 2,
  maxChars: 15,
  pace: 0.9,
  punctuation: 'drop',
  base: { font: 'Creepster', size: 182, color: BLOOD, outline: 5, outlineColor: DARK },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.08, gap: 1.25 });
    words.forEach((word, i) => {
      const r = c.random(page.index, i);
      const drips = c.letters(word).filter((_, n, all) => (n + i) % 2 === 0 || all.length < 3).map(letter => ({
        x: letter.x - word.x + letter.w * r(-0.24, 0.24), w: r(17, 30), h: r(80, 160), wait: r(0.05, 0.35),
      }));
      c.text(word, { from: word.start, to: page.end, layer: 0, color: '#050203', outline: 22, outlineColor: '#050203', blur: 18, opacity: 0.8 });

      const flash = r() > 0.4 ? Math.round(0.4 * c.fps) : -1;
      for (const f of c.frames(word.start, page.end)) {
        // Mostly still, with a sudden jerk every now and then.
        const jerk = r() > 0.86 ? 1 : 0;
        const [x, y] = [word.x + jerk * r(-9, 9), word.y + jerk * r(-6, 6)];
        const scale = 1 + 0.09 * f.p;
        const time = { from: f.from, to: f.to };
        for (const d of drips) {
          const h = d.h * ease.out(Math.min(1, Math.max(0, f.t - d.wait) / 0.9));
          if (h < d.w) continue;
          const shape = drip(d.w, h);
          c.shape(shape, { ...time, layer: 1, color: BLOOD, outline: 5, outlineColor: DARK, ...shape.pin(x + d.x * scale - d.w / 2, y + word.size * 0.18) });
        }
        c.text(word, { ...time, layer: 2, x, y, scale, rotate: jerk * r(-2.4, 2.4), color: f.i === flash ? '#ffffff' : BLOOD });
      }
    });
  },
};
