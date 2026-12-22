import { chain, ease, tween } from '../lib/index.js';

const ARRIVE = 280;

export default {
  name: 'Blur In',
  group: 'Cinematic',
  about: 'Words drift into focus, then soften away.',
  sample: 'quiet moments make the best stories',
  scene: 'forest',
  perPage: 4,
  maxChars: 22,
  hold: 0.5,
  pace: 0.85,
  base: { font: 'Poppins SemiBold', size: 125, color: '#ffffff', spacing: -2 },

  draw(page, c) {
    // Drift away if there is a pause, but be quick about it if the next words are already coming.
    const last = (page.end - page.words.at(-1).start) * 1000;
    const leave = Math.min(260, Math.max(80, last - 450));

    for (const word of c.layout(page.words, { lineHeight: 1.2, gap: 1.25 })) {
      const time = { from: word.start, to: page.end };
      const delay = Math.max(ARRIVE, (page.end - word.start) * 1000 - leave);
      // `rest` is how blurry it stays: 0 for the words, more for the soft shade behind them.
      const focus = (rest, opacity) => chain(
        tween({ blur: 34, scale: 1.16, opacity: 0 }, { blur: rest, scale: 1, opacity }, { ms: ARRIVE, curve: ease.out }),
        tween({ blur: rest, opacity }, { blur: 26, opacity: 0 }, { ms: leave, delay }),
      );
      c.text(word, { ...time, layer: 0, y: word.y + 5, color: '#000000', outline: 8, ...focus(16, 0.55) });
      c.text(word, { ...time, layer: 1, ...focus(0, 1) });
    }
  },
};
