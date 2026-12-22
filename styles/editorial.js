const BODY = 'Poppins Medium';
const KEY = 'Instrument Serif Italic';
const CREAM = '#f6dfae';
const SMALL = /^(the|a|an|and|of|to|is|in|it|on|for|but|or)\W*$/i;

export default {
  name: 'Editorial',
  group: 'Cinematic',
  about: 'Magazine type where one key word turns into italic.',
  sample: 'the art of doing absolutely nothing',
  scene: 'cafe',
  perPage: 4,
  maxChars: 24,
  pace: 0.85,
  case: 'lower',
  punctuation: 'drop',
  fonts: [KEY],
  base: { font: BODY, size: 90, color: '#ffffff', spacing: -1 },

  draw(page, c) {
    const length = w => w.text.replace(/[^\p{L}\p{N}]/gu, '').length;
    // Small words only take the spotlight when there is nothing else.
    const weight = w => SMALL.test(w.text) ? 0 : length(w);
    const key = page.words.reduce((a, b) => weight(b) > weight(a) ? b : a);
    const maxWidth = 860, space = 28;

    // Two fonts on one line, so measure and wrap them here.
    const boxes = page.words.map(word => {
      const big = word === key;
      const font = big ? KEY : BODY;
      const spacing = big ? 0 : -1;
      let size = big ? 224 : 90;
      let w = c.measure(word.text, { font, size, spacing });
      if (w > maxWidth) { size *= maxWidth / w; w = maxWidth; }
      return { ...word, font, size, spacing, w, big };
    });
    const lines = [];
    for (const box of boxes) {
      const line = lines.at(-1);
      if (line && line.w + space + box.w <= maxWidth) {
        line.words.push(box);
        line.w += space + box.w;
      } else lines.push({ words: [box], w: box.w });
    }
    // The italic needs room above it, and its descenders room below.
    const hasKey = line => line?.words.some(w => w.big);
    lines.forEach((line, i) => line.tall = hasKey(line) ? 206 : hasKey(lines[i - 1]) ? 150 : 122);

    let baseline = c.y - lines.reduce((sum, l) => sum + l.tall, 0) / 2;
    for (const line of lines) {
      baseline += line.tall;
      let pen = c.x - line.w / 2;
      for (const word of line.words) {
        const face = c.font(word.font);
        const x = pen + word.w / 2;
        const y = baseline - 20 - face.capHeight * word.size / face.unitsPerEm / 2;
        pen += word.w + space;
        const color = word.big ? CREAM : '#ffffff';
        const time = { from: word.start, to: page.end, ms: 320, fade: [0, 140] };
        c.play(word, { ...time, layer: 0, color: '#000000', outline: 4, outlineColor: '#000000', blur: 12 }, p => ({
          x, y: y + 6 + 26 * (1 - p), opacity: 0.65 * p,
        }));
        c.play(word, { ...time, layer: 1, color }, p => ({ x, y: y + 26 * (1 - p), opacity: p }));
      }
    }
  },
};
