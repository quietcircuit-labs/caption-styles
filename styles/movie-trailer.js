import { ease, rect, tween } from '../lib/index.js';

const TIGHT = 12;
const WIDE = 24;

export default {
  name: 'Movie Trailer',
  group: 'Cinematic',
  about: 'Wide capitals that drift apart over a streak of light.',
  sample: 'one man. one fridge. no regrets.',
  scene: 'space',
  perPage: 4,
  maxChars: 16,
  pace: 0.68,
  hold: 0.5,
  case: 'upper',
  base: { font: 'Marcellus', size: 136, color: '#eef3ff', spacing: WIDE, shadow: 0 },

  draw(page, c) {
    const { start: from, end: to } = page;
    const length = (to - from) * 1000;
    const { lines, size, width, bottom } = c.layout(page.words, { lineHeight: 1.25 });

    // A wide soft beam with a thin bright core. It runs between two lines, or under a single one.
    const y = lines.length % 2 ? bottom + size * 0.4 : c.y;
    for (const [height, blur, color, dim] of [[26, 22, '#3f7dff', 0.35], [5, 3, '#dbe8ff', 0.6]]) {
      c.shape(rect(Math.min(c.W * 0.94, width * 1.35), height), {
        from, to, layer: 0, color, blur, y, fade: [0, 220],
        ...tween({ scaleX: 0.05, opacity: 1 }, { scaleX: 1, opacity: dim }, { ms: length * 0.8, curve: ease.out }),
      });
    }

    for (const line of lines) {
      // The whole line is one event so it can spread from its centre. Each word fades in on cue.
      const runs = line.words.flatMap((word, i) => {
        const delay = (word.start - from) * 1000;
        return [i ? ' ' : '', { text: word.text, ...tween({ opacity: 0, blur: 16 }, { opacity: 1, blur: 0.6 }, { ms: 320, delay }) }];
      });
      c.text(runs.filter(Boolean), {
        from, to, y: line.y, size, spacing: TIGHT, fade: [0, 220], anim: [[0, length, { spacing: WIDE }]],
      });
    }
  },
};
