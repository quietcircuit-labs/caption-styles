const PINK = '#ff2e93';
const CYAN = '#22e6ff';

export default {
  name: 'Neon Sign',
  group: 'Effects',
  about: 'Glass tubes that flicker on, word by word.',
  sample: 'open late, come on in',
  scene: 'neon',
  perPage: 3,
  maxChars: 14,
  pace: 0.8,
  punctuation: 'drop',
  base: { font: 'Pacifico', size: 158, color: '#ffffff' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.3 });
    words.forEach((word, i) => {
      const color = (page.index + i) % 2 ? CYAN : PINK;
      const flicker = c.random(page.index, i);

      // The unlit tube.
      c.text(word, { from: page.start, to: page.end, layer: 0, color: '#2a1c33', opacity: 0.75 });

      // Three quick misfires, then it stays on.
      let at = word.start;
      const lit = [];
      for (let n = 0; n < 3; n++) {
        const on = flicker(0.02, 0.05);
        lit.push([at, at + on]);
        at += on + flicker(0.02, 0.06);
      }
      lit.push([at, page.end]);

      for (const [from, to] of lit) {
        c.glow(word, { from, to, layer: 1, color, radius: 44, opacity: 0.75 });
        c.text(word, { from, to, layer: 2, color, outline: 5, outlineColor: color, blur: 2 });
        c.text(word, { from, to, layer: 3, color: '#fff4fb', blur: 1.2 });
      }
    });
  },
};
