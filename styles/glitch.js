const RED = '#ff1f4b';
const CYAN = '#00e8ff';

export default {
  name: 'Glitch',
  group: 'Effects',
  about: 'Words tear into slices, then settle with split colour.',
  sample: 'your connection is emotionally unstable',
  scene: 'night',
  perPage: 3,
  maxChars: 18,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Archivo Black', size: 140, color: '#ffffff' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.18, maxWidth: 880 });
    words.forEach((word, i) => {
      const from = word.start, to = page.end;
      const settled = Math.min(to, from + 0.22);
      const random = c.random(page.index, i);

      const draw = (a, b, dx, split, clip) => {
        const at = { from: a, to: b, ...(clip && { clip }) };
        c.text(word, { ...at, layer: 1, x: word.x + dx - split, color: CYAN, opacity: 0.9 });
        c.text(word, { ...at, layer: 2, x: word.x + dx + split, color: RED, opacity: 0.9 });
        c.text(word, { ...at, layer: 3, x: word.x + dx });
      };
      c.text(word, { from, to, layer: 0, y: word.y + 4, color: '#05030c', outline: 14, outlineColor: '#05030c', blur: 8, opacity: 0.75 });

      // Tear: horizontal slices jumping sideways, new every couple of frames.
      for (let at = from; at < settled - 0.01; at += 0.055) {
        const end = Math.min(settled, at + 0.055);
        let top = word.y - word.size * 0.8;
        const bottom = word.y + word.size * 0.8;
        while (top < bottom) {
          const next = Math.min(bottom, top + random(18, 55));
          const dx = random() < 0.35 ? random(-4, 4) : random(-60, 60);
          draw(at, end, dx, random(8, 24), [0, Math.round(top), c.W, Math.round(next)]);
          top = next;
        }
      }

      // Calm, with a short jitter now and then.
      let at = settled;
      while (at < to - 0.01) {
        const calm = Math.min(to, at + random(0.35, 0.8));
        draw(at, calm, 0, 6);
        const jitter = Math.min(to, calm + 0.08);
        if (jitter > calm + 0.01) {
          const cut = Math.round(word.y + random(-0.3, 0.3) * word.size);
          draw(calm, jitter, random(-9, 9), 13, [0, 0, c.W, cut]);
          draw(calm, jitter, random(-22, 22), 13, [0, cut, c.W, c.H]);
        }
        at = jitter;
      }
    });
  },
};
