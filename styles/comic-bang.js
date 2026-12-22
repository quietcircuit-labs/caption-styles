import { Shape, circle, ease, star, tween } from '../lib/index.js';

const BURSTS = ['#ff3b30', '#2f7bff', '#a63dff'];
const place = (s, x, y) => ({ x: x + (s.left + s.right) / 2, y: y + (s.top + s.bottom) / 2 });

export default {
  name: 'Comic Bang',
  group: 'Loud',
  about: 'Every word explodes out of a jagged comic burst.',
  sample: 'wait that was my sandwich',
  scene: 'clouds',
  perPage: 2,
  maxChars: 14,
  pace: 0.8,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Bangers', size: 210, color: '#ffe524', spacing: 3 },

  draw(page, c) {
    const two = page.words.length > 1;
    page.words.forEach((spoken, i) => {
      const side = (page.index + i) % 2 ? 1 : -1;
      const [word] = c.layout([spoken], {
        x: c.x + (two ? side * 60 : 0), y: c.y + (two ? (i ? 130 : -130) : 0), maxWidth: 760,
      });
      const { x, y } = word;
      const random = c.random(page.index, i);
      const from = word.start, to = page.end;
      const rx = Math.max(word.w * 0.64, word.size * 0.8), ry = Math.max(100, word.size * 0.86);
      const spikes = Array.from({ length: 30 }, () => random(0.84, 1.14));
      const burst = star(15, 100, 70, n => spikes[n]);
      const stretched = new Shape(burst.commands.map(([op, px, py]) => [op, px * rx / 100, py * ry / 100]));
      const pop = tween({ scale: 0.2, rotate: side * 14 }, { scale: 1, rotate: side * 3 }, { ms: 240, curve: ease.back });

      c.shape(stretched, {
        from, to, layer: 0, ...place(stretched, x, y), color: BURSTS[(page.index + i) % BURSTS.length],
        outline: 9, shadow: 10, shadowOpacity: 0.35, ...pop,
      });

      // Halftone dots, fading in size away from two corners of the burst.
      const dots = [];
      for (const corner of [-1, 1]) {
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4 - row; col++) {
            dots.push(circle(13 - (row + col) * 3).move(corner * (rx * 0.86 - col * 34) - 13, corner * (ry * 0.94 - row * 34) - 13));
          }
        }
      }
      const tone = Shape.join(...dots);
      c.shape(tone, { from: from + 0.06, to, layer: 0, ...place(tone, x, y), color: '#111111', ...tween({ scale: 0.6 }, { scale: 1 }, { ms: 200, curve: ease.back }) });

      const slam = tween({ scale: 0.3, rotate: -side * 10 }, { scale: 1, rotate: -5 }, { ms: 220, curve: ease.back });
      const look = { from, to, skewX: -0.12, ...slam };
      c.text(word, { ...look, layer: 2, color: '#111111', outline: 14, outlineColor: '#111111', shadow: 9, shadowOpacity: 0.9 });
      c.gradient(word, { ...look, layer: 3, colors: ['#fff79a', '#ffe524', '#ff7a00'], bands: 14 });
    });
  },
};
