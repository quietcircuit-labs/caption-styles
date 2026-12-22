import { ease, rect, Shape, tween } from '../lib/index.js';

const HEIGHT = 236;
const BAND = 34;
const LAND = 0.14;

// The black diagonals along the top and bottom edge.
function stripes(width) {
  const out = [];
  for (let x = -60; x < width; x += 74) {
    for (const y of [0, HEIGHT - BAND]) out.push(['m', x + BAND, y], ['l', x + BAND + 37, y], ['l', x + 37, y + BAND], ['l', x, y + BAND]);
  }
  return new Shape(out);
}

export default {
  name: 'Caution Tape',
  group: 'Loud',
  about: 'Hazard tape snaps across and gets stamped with words.',
  sample: 'dangerously good snacks ahead',
  scene: 'concrete',
  perPage: 2,
  maxChars: 12,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Saira Stencil One', size: 156, color: '#17150e', spacing: 2 },

  draw(page, c) {
    const words = c.layout(page.words, { size: c.fit(page.text, 880, { max: 156 }), maxWidth: 2000 });
    const width = c.W * 1.3;
    const [left, top] = [c.x - width / 2, c.y - HEIGHT / 2];
    const side = page.index % 2 ? 1 : -1;
    // Everything turns around the same point, so the words sit straight on the tape.
    const pose = { rotate: side * 4, origin: [c.x, c.y] };

    const slide = { from: page.start, to: page.end, ms: LAND * 1000, curve: ease.out, ...pose };
    for (const [shape, look] of [
      [rect(width, HEIGHT), { color: '#ffd60a', shadow: 9, shadowOpacity: 0.4 }],
      [stripes(width), { color: '#17150e' }],
    ]) {
      const home = shape.pin(left, top);
      c.play(shape, { ...slide, ...look }, p => ({ x: home.x + side * width * (1 - p), y: home.y }));
    }
    for (const word of words) {
      c.text(word, {
        from: Math.max(word.start, page.start + LAND), to: page.end, layer: 2, ...pose,
        ...tween({ scale: 1.5, opacity: 0.2 }, { scale: 1, opacity: 1 }, { ms: 120, curve: ease.in }),
      });
    }
  },
};
