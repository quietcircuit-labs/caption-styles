import { ease, polygon, rect, tween } from '../lib/index.js';

const CHROME = ['#15227e', '#3d78ff', '#a8dcff', '#ffffff', '#4a0c6e', '#c81e9e', '#ff9be4'];
const SUN = ['#fff275', '#ffb13b', '#ff5e62', '#ff2a9d'];

// Horizontal slices of a half circle, with gaps that widen towards the bottom.
function sunStripes(radius) {
  const stripes = [];
  let top = -radius;
  for (let i = 0; top < 0; i++) {
    const height = i ? Math.max(14, 46 - i * 4) : radius * 0.42;
    const bottom = Math.min(0, top + height);
    const half = y => Math.sqrt(Math.max(0, radius * radius - y * y));
    const ys = Array.from({ length: 24 }, (_, k) => top + (bottom - top) * k / 23);
    stripes.push({ top, bottom, shape: polygon([...ys.map(y => [half(y), y]), ...ys.reverse().map(y => [-half(y), y])]) });
    top = bottom + 3 + i * 2.4;
  }
  return stripes;
}

export default {
  name: 'Synthwave',
  group: 'Retro',
  about: 'Chrome lettering in front of a rising striped sun.',
  sample: 'meet me at the edge of the night',
  scene: 'night',
  perPage: 3,
  maxChars: 16,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Racing Sans One', size: 178, color: '#ffffff', spacing: 1 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.1, gap: 1.1, maxWidth: 880 });
    const { start: from, end: to } = page;
    const horizon = c.y + 195;

    for (const [i, { top, bottom, shape }] of sunStripes(380).entries()) {
      const middle = (top + bottom) / 2;
      const color = SUN[Math.min(SUN.length - 1, Math.floor((middle + 380) / 380 * SUN.length))];
      c.play(shape, { from, to, ms: 450, curve: ease.out, layer: 0, color, clip: [0, 0, c.W, horizon] }, p => ({
        x: c.x, y: horizon + middle + 130 * (1 - p),
      }));
    }
    c.shape(rect(820, 5), { from, to, x: c.x, y: horizon + 3, color: '#ff5fd0', outline: 3, outlineColor: '#ff2a9d', blur: 3, fade: [80, 100] });

    for (const word of words) {
      const time = { from: word.start, to };
      const pop = tween({ scale: 1.35, opacity: 0 }, { scale: 1, opacity: 1 }, { ms: 180, curve: ease.out });
      c.text(word, { ...time, layer: 1, color: '#14032e', outline: 14, outlineColor: '#14032e', shadowY: 10, shadowColor: '#14032e', shadowOpacity: 0.8, ...pop });
      c.glow(word, { ...time, layer: 2, color: '#ff2aa8', radius: 26, opacity: 0.55 });
      c.text(word, { ...time, layer: 3, color: '#ff3fbf', outline: 6, outlineColor: '#ff3fbf', ...pop });
      c.gradient(word, { ...time, layer: 4, colors: CHROME, bands: 24, ...tween({ scale: 1.35, opacity: 0 }, { scale: 1, opacity: 1 }, { ms: 180, curve: ease.out }) });
    }
  },
};
