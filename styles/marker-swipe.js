import { between, ease, strip } from '../lib/index.js';

export default {
  name: 'Marker Swipe',
  group: 'Everyday',
  about: 'A fluorescent marker sweeps behind every spoken word.',
  sample: 'one swipe fixes a boring sentence',
  scene: 'studio',
  perPage: 4,
  maxChars: 22,
  base: { font: 'Poppins Bold', size: 126, color: '#ffffff', shadow: 4, shadowOpacity: 0.4 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.36, gap: 1.1 });
    const { size, space } = words;
    for (const line of words.lines) {
      const phase = c.random(page.index, line.y)(0, 6);
      const wobble = (x, f) => Math.sin(x * f + phase) * 3;
      const top = line.y - size * 0.52, height = size * 1.14;

      line.words.forEach((word, i) => {
        // Strokes meet in the gaps and share one tilt, so a line reads as a single swipe.
        const start = i ? word.x - word.w / 2 - space / 2 - 1 : line.left - size * 0.2;
        const end = line.words[i + 1] ? word.x + word.w / 2 + space / 2 : line.right + size * 0.2;
        const paint = (from, to, p) => {
          const edge = between(start, end, p);
          const swipe = strip(Math.max(2, edge - start), height, { top: x => wobble(start + x, 0.021), bottom: x => wobble(start + x, 0.033) });
          c.shape(swipe, { from, to, layer: 0, color: '#f1ff33', ...swipe.pin(start, top), rotate: -1.2, origin: [line.x, line.y] });
          if (p < 1) c.text(word, { from, to, clip: [edge, 0, c.W, c.H] });
          c.text(word, { from, to, layer: 2, color: '#15150d', shadow: 0, clip: p < 1 ? [0, 0, edge, c.H] : undefined });
        };

        const done = Math.min(page.end, word.start + 0.2);
        c.text(word, { from: page.start, to: word.start });
        for (const f of c.frames(word.start, done)) paint(f.from, f.to, ease.out(f.p));
        paint(done, page.end, 1);
      });
    }
  },
};
