import { ease, tween } from '../lib/index.js';

const COLORS = ['#ff5b8d', '#68e36f', '#55c9ff', '#ffd83d', '#a985ff'];

export default {
  name: 'Sticker',
  group: 'Loud',
  about: 'Colourful vinyl stickers slap down with a wobble.',
  sample: 'stick this on your group chat',
  scene: 'ocean',
  perPage: 2,
  maxChars: 15,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Luckiest Guy', size: 154, color: '#ffffff' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.16, gap: 1.3 });
    words.forEach((word, i) => {
      const tilt = c.random(page.index, i)(-6, 6);
      const move = tween({ scale: 1.48, rotate: tilt + 18 }, { scale: 1, rotate: tilt }, { ms: 270, curve: ease.back });
      const time = { from: word.start, to: page.end };
      c.text(word, { ...time, ...move, x: word.x + 10, y: word.y + 15, layer: 0, color: '#24172d', outline: 28, outlineColor: '#24172d', blur: 7, opacity: 0.42 });
      c.text(word, { ...time, ...move, layer: 1, color: '#ffffff', outline: 24, outlineColor: '#ffffff' });
      c.text(word, { ...time, ...move, layer: 2, color: COLORS[(page.index + i) % COLORS.length], outline: 10, outlineColor: '#24172d' });
    });
  },
};
