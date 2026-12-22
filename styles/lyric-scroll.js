import { between, ease, tween } from '../lib/index.js';

const STEP = 128;
const LOOK = {
  '-1': { opacity: 0.32, blur: 3 }, 0: { opacity: 1, blur: 0 }, 1: { opacity: 0.42, blur: 2 }, 2: { opacity: 0.18, blur: 5 },
};
const HIDDEN = { opacity: 0, blur: 8 };

export default {
  name: 'Lyric Scroll',
  group: 'Cinematic',
  about: 'Lyrics scroll up as you go, with the current line lit.',
  sample: 'I came in like a shopping cart with one bad wheel',
  scene: 'neon',
  perPage: 4,
  maxChars: 17,
  base: { font: 'Be Vietnam Pro ExtraBold', size: 100, color: '#ffffff', spacing: -2, shadow: 3, shadowOpacity: 0.3 },

  drawAll(pages, c) {
    const left = c.x - 430;
    const lines = pages.map(page => {
      const size = c.fit(page.text, 860, { max: 100 });
      return c.layout(page.words, { size, x: left, y: 0, align: 'left', maxWidth: 2000 });
    });

    pages.forEach((page, now) => {
      const from = page.start;
      const to = Math.min(pages[now + 1]?.start ?? Infinity, page.end + 1.2);

      lines.forEach((words, i) => {
        const [here, before] = [LOOK[i - now], LOOK[i - now + 1]];
        if (!here && !before) return;
        // The first page has nothing to scroll from, so it simply fades up in place.
        const [a, b] = [now ? before ?? HIDDEN : HIDDEN, here ?? HIDDEN];
        const [y0, y1] = [i - now + (now ? 1 : 0), i - now].map(n => c.y - STEP * 0.4 + n * STEP);

        for (const word of words) {
          const waiting = i === now ? 0.42 : 1;
          c.play(word, { from, to: i === now ? Math.max(from, word.start) : to, ms: 300, curve: ease.out }, p => ({
            y: between(y0, y1, p), opacity: between(a.opacity, b.opacity * waiting, p), blur: between(a.blur, b.blur, p),
          }));
          if (i !== now) continue;
          const settled = f => between(y0, y1, ease.out(Math.min(1, (f - from) / 0.3)));
          for (const f of c.frames(word.start, Math.max(word.start, from + 0.3))) {
            c.text(word, { from: f.from, to: f.to, y: settled(f.from) });
          }
          c.text(word, {
            from: Math.max(word.start, from + 0.3), to, y: y1, ...tween({ opacity: word.start < from + 0.3 ? 1 : waiting }, { opacity: 1 }, { ms: 90 }),
          });
        }
      });
    });
  },
};
