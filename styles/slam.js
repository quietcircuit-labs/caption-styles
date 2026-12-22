import { ease, polygon, tween } from '../lib/index.js';

const FALL = 0.1;
const SHAKE = 0.22;

export default {
  name: 'Slam',
  group: 'Loud',
  about: 'Words crash into the screen and shake it.',
  sample: 'stop scrolling and look at this',
  scene: 'concrete',
  perPage: 2,
  maxChars: 13,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Anton', size: 216, color: '#ffffff', outline: 9, outlineColor: '#141414', shadow: 9, shadowOpacity: 0.35 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.08 });
    const hits = words.map(word => word.start + FALL);

    words.forEach((word, i) => {
      const color = (page.index + i) % 2 ? '#ff5038' : '#ffffff';
      c.text(word, {
        from: word.start, to: hits[i], layer: 3, color,
        ...tween({ scale: 3, opacity: 0, blur: 14 }, { scale: 1, opacity: 1, blur: 0 }, { ms: FALL * 1000, curve: ease.in }),
      });

      // Every later impact shakes the words that are already there.
      for (let n = i; n < hits.length; n++) {
        const until = hits[n + 1] ?? page.end;
        const calm = Math.min(until, hits[n] + SHAKE);
        const jolt = c.random(page.index, n);
        for (const f of c.frames(hits[n], calm)) {
          const force = 20 * (1 - f.p) ** 2;
          c.text(word, { from: f.from, to: f.to, layer: 2, color, x: word.x + jolt(-force, force), y: word.y + jolt(-force, force), rotate: jolt(-0.1, 0.1) * force });
        }
        c.text(word, { from: calm, to: until, layer: 2, color });
      }

      const chip = c.random(page.index, i, 'chips');
      for (let n = 0; n < 14; n++) {
        const angle = Math.PI * 2 * (n + chip(-0.3, 0.3)) / 14;
        const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
        const [x, y] = [word.x + dx * word.w * 0.42, word.y + dy * word.size * 0.34];
        const reach = chip(90, 230);
        const shard = polygon([[0, 0], [chip(26, 58), chip(0, 14)], [chip(12, 34), chip(22, 48)]]);
        c.shape(shard, {
          from: hits[i], to: hits[i] + 0.42, layer: 1, color: '#e9e6df', x, y, move: [x + dx * reach, y + dy * reach],
          ...tween({ opacity: 1, rotate: 0 }, { opacity: 0, rotate: chip(-220, 220) }, { ms: 420 }),
        });
      }
    });
  },
};
