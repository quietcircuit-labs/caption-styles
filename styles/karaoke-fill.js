export default {
  name: 'Karaoke Fill',
  group: 'Everyday',
  about: 'Colour floods through each word as it is sung.',
  sample: 'sing it like nobody at work can hear you',
  scene: 'stage',
  perPage: 5,
  maxChars: 26,
  pace: 0.85,
  base: { font: 'Poppins Black', size: 112, color: '#ffffff', outline: 7, outlineColor: '#1c0b3a', shadow: 4, shadowOpacity: 0.4 },

  draw(page, c) {
    for (const word of c.layout(page.words, { lineHeight: 1.3 })) {
      c.text(word, { from: page.start, to: page.end });

      // A coloured copy on top, uncovered from left to right by a widening window.
      const [left, right] = [word.x - word.w / 2 - 8, word.x + word.w / 2 + 8];
      const window = edge => [left, 0, edge, c.H];
      c.text(word, {
        from: word.start, to: page.end, layer: 2, color: '#ffd61f', clip: window(left),
        anim: [[0, (word.end - word.start) * 1000, { clip: window(right) }]],
      });
    }
  },
};
