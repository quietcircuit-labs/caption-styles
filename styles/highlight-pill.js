import { between, ease, roundRect } from '../lib/index.js';

export default {
  name: 'Highlight Pill',
  group: 'Everyday',
  about: 'A rounded pill glides from word to word.',
  sample: 'the one you see on every podcast clip',
  scene: 'cafe',
  perPage: 4,
  maxChars: 20,
  base: { font: 'Poppins ExtraBold', size: 116, color: '#ffffff', shadow: 3, shadowOpacity: 0.45 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.42, gap: 1.6 });
    const pad = words.size * 0.22;
    const pill = word => ({ x: word.x, y: word.y, w: word.w + pad * 2 });

    words.forEach((word, i) => {
      const now = pill(word);
      const before = words[i - 1]?.line === word.line ? pill(words[i - 1]) : { ...now, w: now.w * 0.6 };
      c.play(null, { from: word.start, to: word.until, ms: 150, curve: ease.out, color: '#6c4dff' }, p => ({
        x: between(before.x, now.x, p),
        y: now.y,
        shape: roundRect(between(before.w, now.w, p), words.size * 1.16, words.size * 0.3),
      }));
      c.text(word, { from: page.start, to: page.end });
    });
  },
};
