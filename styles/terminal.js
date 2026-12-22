import { circle, rect, roundRect } from '../lib/index.js';

const GREEN = '#86ffa3';

export default {
  name: 'Terminal',
  group: 'Retro',
  about: 'Glowing green text typed live into a command line.',
  sample: 'type less ship more sleep eventually',
  scene: 'studio',
  perPage: 4,
  maxChars: 24,
  base: { font: 'VT323', size: 168, color: GREEN },

  draw(page, c) {
    const look = { y: c.y + 26, maxWidth: 740, lineHeight: 0.86 };
    const words = c.layout(page.words, { ...look, align: 'left', x: c.x + 34 - c.layout(page.words, look).width / 2 });
    const width = Math.max(620, words.width + 260), height = words.height + 230;
    const left = c.x - width / 2, top = c.y - height / 2;
    const time = { from: page.start, to: page.end };

    c.shape(roundRect(width, height, 24), { ...time, color: '#0a1112', opacity: 0.95, outline: 3, outlineColor: '#3b5750', shadow: 12, shadowOpacity: 0.55 });
    c.shape(rect(width - 40, 3), { ...time, y: top + 64, color: '#24393a', layer: 1 });
    ['#ff6b64', '#ffd45e', '#69db7c'].forEach((color, i) => c.shape(circle(10), { ...time, x: left + 42 + i * 34, y: top + 34, color, layer: 1 }));
    c.text('~/thoughts', { ...time, y: top + 34, size: 46, color: '#7f9b94', layer: 1 });
    c.text('>', { ...time, x: words.lines[0].left - words.size * 0.42, y: words.lines[0].y, color: '#4fae6c', layer: 1 });

    const keys = [];
    for (const word of words) {
      const letters = c.letters(word);
      const typing = Math.min(word.until - word.start, 0.07 * letters.length) * 0.85;
      letters.forEach((letter, i) => {
        const from = word.start + typing * i / letters.length;
        keys.push({ from, x: letter.x + letter.w / 2, y: letter.y });
        c.glow(letter, { from, to: page.end, color: GREEN, radius: 18, opacity: 0.35, layer: 1 });
        c.text(letter, { from, to: page.end, layer: 2 });
      });
    }
    // The cursor waits right after the newest letter, and blinks when nothing is being typed.
    const cursor = rect(words.size * 0.3, words.size * 0.5);
    keys.forEach((key, i) => {
      const until = keys[i + 1]?.from ?? page.end;
      for (let t = key.from; t < until; t += 0.5) {
        c.shape(cursor, { from: t, to: Math.min(until, t + 0.3), x: key.x + words.size * 0.21, y: key.y, color: GREEN, layer: 2 });
      }
    });
  },
};
