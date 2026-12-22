const NOISE = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+=<>/?';

export default {
  name: 'Decode',
  group: 'Effects',
  about: 'Scrambled characters lock into words, left to right.',
  sample: 'the secret ingredient is more cheese',
  scene: 'studio',
  perPage: 3,
  maxChars: 16,
  case: 'upper',
  base: { font: 'Share Tech Mono', size: 156, color: '#eafff4', outline: 7, outlineColor: '#03140d', shadow: 5, shadowOpacity: 0.6 },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.16, gap: 1.1, maxWidth: 880 });
    words.forEach((word, w) => {
      const chars = [...word.text];
      const random = c.random(page.index, w);
      const spell = Math.min(0.55, 0.14 + chars.length * 0.05);
      const done = Math.min(page.end, word.start + spell);

      for (let at = word.start; at < done - 0.01; at += 0.05) {
        const locked = Math.floor(chars.length * (at - word.start) / spell);
        const noise = chars.slice(locked).map(() => NOISE[Math.floor(random(0, NOISE.length))]).join('');
        const runs = [chars.slice(0, locked).join(''), { text: noise, color: '#1fbf75' }].filter(r => r.text ?? r);
        c.text({ ...word, text: runs }, { from: at, to: Math.min(done, at + 0.05), layer: 2 });
      }

      // Locked: a green flash of light that cools down.
      const flash = Math.min(page.end, done + 0.18);
      c.glow(word, { from: done, to: flash, color: '#2dff9a', radius: 34, opacity: 0.9 });
      c.glow(word, { from: flash, to: page.end, color: '#2dff9a', radius: 26, opacity: 0.4 });
      c.text(word, { from: done, to: page.end, layer: 2 });
    });
  },
};
