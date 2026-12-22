import { tween } from '../lib/index.js';

export default {
  name: 'Clean Fade',
  group: 'Everyday',
  about: 'The line waits faintly and each word lights up.',
  sample: 'take a breath and say it slowly',
  scene: 'ocean',
  perPage: 6,
  maxChars: 30,
  base: { font: 'Poppins SemiBold', size: 112, color: '#ffffff' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.34, maxWidth: 880 });
    const fade = [120, 120];

    for (const word of words) {
      // A blurred dark copy makes a shadow softer than the built-in one.
      const shade = { layer: 0, y: word.y + 5, color: '#000000', outline: 5, outlineColor: '#000000', blur: 10 };
      const low = { y: word.y + 7 };
      const { start: from, end: to } = page;

      if (word.start > from) {
        c.text(word, { from, to: word.start, ...shade, y: low.y + 5, opacity: 0.3, fade: [fade[0], 0] });
        c.text(word, { from, to: word.start, ...low, opacity: 0.35, fade: [fade[0], 0] });
      }
      c.text(word, { from: word.start, to, ...shade, ...tween({ opacity: 0.3 }, { opacity: 0.75 }, { ms: 200 }), fade: [0, fade[1]] });
      c.play(word, { from: word.start, to, ms: 220, layer: 1 }, p => ({
        y: word.y + 7 * (1 - p), opacity: 0.35 + 0.65 * p,
      }));
    }
  },
};
