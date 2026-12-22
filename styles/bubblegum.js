import { chain, ease, ellipse, Shape, tween } from '../lib/index.js';

export default {
  name: 'Bubblegum',
  group: 'Playful',
  about: 'Shiny candy letters land with a squash and a stretch.',
  sample: 'sweet ideas stick around longer',
  scene: 'pastel',
  perPage: 2,
  maxChars: 13,
  base: { font: 'Titan One', size: 192, color: '#ff4b9c', spacing: 2 },

  draw(page, c) {
    const face = c.font();
    for (const word of c.layout(page.words, { lineHeight: 1.08, gap: 1.2 })) {
      const land = chain(
        tween({ scaleX: 1.3, scaleY: 0.55 }, { scaleX: 0.92, scaleY: 1.14 }, { ms: 130, curve: ease.out }),
        tween({ scaleX: 0.92, scaleY: 1.14 }, { scaleX: 1.03, scaleY: 0.97 }, { ms: 110, delay: 130 }),
        tween({ scaleX: 1.03, scaleY: 0.97 }, { scaleX: 1, scaleY: 1 }, { ms: 90, delay: 240 }),
      );
      const time = { from: word.start, to: page.end, ...land };
      c.text(word, { ...time, layer: 0, outline: 14, outlineColor: '#8d1257', shadow: 7, shadowColor: '#5b0a38', shadowOpacity: 0.4 });
      c.gradient(word, { ...time, layer: 1, bands: 20, colors: ['#ffc2e2', '#ff8cc6', '#ff4b9c', '#f42a86'] });

      // One small highlight near the top of each letter, cut out of a white copy of the word.
      const unit = word.size / face.unitsPerEm;
      const y = word.y + face.capHeight * unit / 2 - face.glyphBox('x').yMax * unit * 0.8;
      const shine = c.letters(word).map(letter => {
        const [rx, ry] = [letter.w * 0.27, word.size * 0.042];
        return ellipse(rx, ry).move(letter.x - letter.w * 0.06 - rx, y - ry);
      });
      c.text(word, { ...time, layer: 2, color: '#ffffff', opacity: 0.8, clip: Shape.join(...shine).code() });
    }
  },
};
