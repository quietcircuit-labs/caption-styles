import { ease, tween } from '../lib/index.js';

export default {
  name: 'One Word',
  group: 'Everyday',
  about: 'One big word at a time, with a springy landing.',
  sample: 'wait, did it just do that?',
  scene: 'sunset',
  perPage: 1,
  hold: 0.25,
  base: { font: 'Poppins Black', size: 250, color: '#ffffff', spacing: -7 },

  draw(page, c) {
    const [word] = c.layout(page.words);
    const [, letters, mark] = /^(.*?)([^\p{L}\p{N}]*)$/u.exec(word.text);
    const lean = page.index % 2 ? 3 : -3;
    // Punctuation gets its own colour, a small thing that makes single words feel designed.
    const runs = [letters, mark && { text: mark, color: '#ffd23f' }].filter(Boolean);
    const time = { from: page.start, to: page.end };
    const spring = tween({ scale: 0.55, rotate: lean * 2.5, opacity: 0.2 }, { scale: 1, rotate: 0, opacity: 1 }, { ms: 380, curve: ease.spring });
    c.text(word, { ...time, ...spring, layer: 0, y: word.y + 8, color: '#1a0b22', outline: 12, outlineColor: '#1a0b22', blur: 16 });
    c.text({ ...word, text: runs }, { ...time, ...spring });
  },
};
