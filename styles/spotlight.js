import { between, ease, ellipse, polygon } from '../lib/index.js';

const LEAD = 0.1; // the light sets off a little early, so it arrives with the word
const GLIDE = 0.26;

export default {
  name: 'Spotlight',
  group: 'Cinematic',
  about: 'A warm spotlight follows the voice from word to word.',
  sample: 'ladies and gentlemen, my cat',
  scene: 'studio',
  perPage: 3,
  maxChars: 22,
  pace: 0.75,
  hold: 0.6,
  case: 'upper',
  base: { font: 'Bebas Neue', size: 204, color: '#fffbef', spacing: 2, outline: 3, outlineColor: '#050508' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 0.98, gap: 1.2 });
    const beams = words.map(word => [word.x, word.y, word.w / 2 + 90, word.size * 0.65]);

    // Dim whatever is behind the words, so the light has something to cut through.
    c.shape(ellipse(words.width / 2 + 210, words.height / 2 + 190), { from: page.start, to: page.end, layer: 0, color: '#000000', opacity: 0.72, blur: 70 });
    for (const word of words) {
      c.text(word, { from: page.start, to: word.start, layer: 1, color: '#3f4250' });
      c.text(word, { from: word.start, to: page.end, layer: 1, color: '#9c8f72' });
    }

    for (const f of c.frames(page.start, page.end)) {
      const t = f.from + LEAD;
      const i = Math.max(0, words.findLastIndex(word => word.start <= t));
      const [x, y, wide, tall] = between(beams[Math.max(0, i - 1)], beams[i], ease.inOut(Math.min(1, (t - words[i].start) / GLIDE)));
      const iris = ease.out(Math.min(1, f.t / 0.2));
      const [rx, ry] = [wide * iris + 1, tall * iris + 1];
      const time = { from: f.from, to: f.to };

      const beam = polygon([[c.x - 26, -80], [c.x + 26, -80], [x + rx, y], [x - rx, y]]);
      c.shape(beam, { ...time, layer: 1, ...beam.pin(0, 0), color: '#ffe9b8', opacity: 0.13, blur: 16 });
      c.shape(ellipse(rx, ry), { ...time, layer: 1, x, y, color: '#ffc45e', opacity: 0.38, blur: 18 });
      c.shape(ellipse(rx * 0.72, ry * 0.62), { ...time, layer: 1, x, y, color: '#fff0c4', opacity: 0.34, blur: 34 });
      const lit = ellipse(rx, ry).at(x, y);
      words.forEach((word, n) => {
        if (Math.abs(word.x - x) < rx + word.w / 2 && Math.abs(n - i) < 3) c.text(word, { ...time, layer: 2, clip: lit });
      });
    }
  },
};
