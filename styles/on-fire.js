import { chain, circle, Shape, tween } from '../lib/index.js';

// One lick of flame, pointing up.
const flame = (w, h) => new Shape([
  ['m', w / 2, 0], ['b', w * 0.62, h * 0.34, w, h * 0.5, w, h * 0.74],
  ['b', w, h, w * 0.7, h, w / 2, h], ['b', w * 0.3, h, 0, h, 0, h * 0.74], ['b', 0, h * 0.5, w * 0.38, h * 0.34, w / 2, 0],
]);
const HOT = ['#ff3408', '#ff6a0c', '#ffa51f', '#ffd84a'];

export default {
  name: 'On Fire',
  group: 'Effects',
  about: 'Flames climb off the letters and throw sparks.',
  sample: 'this take is way too hot',
  scene: 'ember',
  perPage: 2,
  maxChars: 12,
  pace: 0.8,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Luckiest Guy', size: 190, color: '#ffd84a', outline: 6, outlineColor: '#7a1500' },

  draw(page, c) {
    for (const word of c.layout(page.words, { lineHeight: 1.12 })) {
      const { start: from } = word;
      const to = page.end;
      const pop = tween({ scale: 0.8 }, { scale: 1 }, { ms: 110 });
      const spark = c.random(page.index, word.index);
      const top = word.y - word.size * 0.18;
      const root = word.y + word.size * 0.2;

      // Red flames are tall and at the back, yellow ones short and at the front.
      const licks = Math.round((to - from) * word.w / 4);
      for (let i = 0; i < licks; i++) {
        const at = from + (to - from) * i / licks;
        const life = spark(0.3, 0.55);
        const heat = i % HOT.length;
        const [w, h] = [spark(64, 112) - heat * 12, spark(190, 300) - heat * 38];
        const x = word.x + spark(-0.5, 0.5) * (word.w - w);
        const y = root - h / 2;
        const ms = life * 1000;
        c.shape(flame(w, h), {
          from: at, to: Math.min(to, at + life), layer: heat, color: HOT[heat], blur: 4,
          x, y, move: [x + spark(-18, 18), y - spark(30, 80)],
          ...chain(
            tween({ opacity: 0.2, scaleX: 0.7, scaleY: 0.4 }, { opacity: 0.95, scaleX: 1, scaleY: 1 }, { ms: ms * 0.25 }),
            tween({ opacity: 0.95, scaleX: 1, scaleY: 1 }, { opacity: 0.8, scaleX: 0.55, scaleY: 1.1 }, { ms: ms * 0.45, delay: ms * 0.25 }),
            tween({ opacity: 0.8, scaleX: 0.55 }, { opacity: 0, scaleX: 0.2 }, { ms: ms * 0.3, delay: ms * 0.7 }),
          ),
        });
      }
      for (let i = 0; i < licks / 5; i++) {
        const at = spark(from, to - 0.1);
        const life = spark(0.4, 0.9);
        const [x, y] = [word.x + spark(-0.55, 0.55) * word.w, top];
        c.shape(circle(spark(3, 7)), {
          from: at, to: Math.min(to, at + life), layer: 6, color: '#ffe08a', blur: 1,
          x, y, move: [x + spark(-90, 90), y - spark(160, 290)], ...tween({ opacity: 1 }, { opacity: 0 }, { ms: life * 1000 }),
        });
      }

      c.glow(word, { from, to, layer: 0, color: '#ff4a00', radius: 60, opacity: 0.6, ...pop });
      c.text(word, { from, to, layer: 4, ...pop });
      c.gradient(word, { from, to, layer: 5, bands: 20, colors: ['#ff5a0f', '#ff9a1a', '#ffe14a', '#fffbd6'], ...pop });
    }
  },
};
