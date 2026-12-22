import { circle, mix, rect, star } from '../lib/index.js';

export default {
  name: 'Laser Write',
  group: 'Effects',
  about: 'A white-hot laser traces glowing hollow letter outlines.',
  sample: 'writing light where the dark was',
  scene: 'space',
  perPage: 2,
  maxChars: 13,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Audiowide', size: 144, color: '#ff5426' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.35, gap: 1.35 });
    words.forEach((word, i) => {
      const r = c.random(page.index, i);
      const duration = Math.min(0.42, Math.max(0.16, (word.until - word.start) * 0.8));
      const end = word.start + duration;
      const left = word.x - word.w / 2 - 12, travel = word.w + 24;
      for (const f of c.frames(word.start, end)) {
        const x = left + travel * f.p;
        const color = mix('#fff8e8', '#ff5426', f.p);
        const time = { from: f.from, to: f.to, textOpacity: 0 };
        const clip = [0, 0, x, c.H];
        c.glow(word, { ...time, clip, layer: 1, color, radius: 28, opacity: 0.8 });
        c.text(word, { ...time, clip, layer: 2, outline: 4, outlineColor: color });
        c.text(word, { ...time, clip: [x - 105, 0, x, c.H], layer: 3, outline: 3, outlineColor: '#ffffff' });
        c.shape(circle(22), { from: f.from, to: f.to, x, y: word.y, color: '#ff6a2c', blur: 16, opacity: 0.8, layer: 4 });
        c.shape(star(4, 24, 4), { from: f.from, to: f.to, x, y: word.y, color: '#ffffff', rotate: 45, layer: 5 });
        for (let s = 0; s < 3; s++) {
          const angle = r(-2.7, -0.4);
          const reach = 18 + f.p * 25 + s * 8;
          c.shape(rect(12, 2), { from: f.from, to: f.to, x: x + Math.cos(angle) * reach, y: word.y + Math.sin(angle) * reach, color: '#ffb13b', rotate: angle * 180 / Math.PI, opacity: 0.75, layer: 4 });
        }
      }
      c.glow(word, { from: end, to: page.end, layer: 1, color: '#ff4b24', radius: 30, opacity: 0.85, textOpacity: 0 });
      c.text(word, { from: end, to: page.end, layer: 2, textOpacity: 0, outline: 5, outlineColor: '#ff8a52' });
    });
  },
};
