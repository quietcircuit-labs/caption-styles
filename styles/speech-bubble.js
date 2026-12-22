import { between, circle, ease, Shape, tween } from '../lib/index.js';

const INK = '#141414';
const LIFT = 40;

// Bubble and tail in one outline, so no line shows where they meet. `side` is -1 or 1.
function bubble(w, h, side) {
  const r = Math.min(90, h / 2), k = r * 0.4477, root = w * 0.7;
  const right = [
    ['m', r, 0], ['l', w - r, 0], ['b', w - k, 0, w, k, w, r],
    ['l', w, h - r], ['b', w, h - k, w - k, h, w - r, h], ['l', root + 44, h],
    ['b', root + 50, h + 40, root + 70, h + 78, root + 104, h + 96],
    ['b', root + 40, h + 88, root - 30, h + 50, root - 44, h],
    ['l', r, h], ['b', k, h, 0, h - k, 0, h - r], ['l', 0, r], ['b', 0, k, k, 0, r, 0],
  ];
  const flip = x => side > 0 ? x : w - x;
  const shape = new Shape(right.map(([op, ...p]) => [op, ...p.map((v, i) => i % 2 ? v : flip(v))]));
  return { shape, tip: [flip(root + 104), h + 96] };
}

// Dots that shrink away from the bottom corner, like cheap comic print.
function halftone(w, h, side) {
  const dots = [];
  for (let col = 0; col < 13; col++) for (let row = 0; row < 7; row++) {
    const r = 13 - (col + row * 1.5) * 1.05;
    if (r > 2) dots.push(circle(r).move((side < 0 ? w - 12 - col * 26 : 12 + col * 26) - r, h - 14 - row * 26 - col % 2 * 13 - r));
  }
  return Shape.join(...dots);
}

export default {
  name: 'Speech Bubble',
  group: 'Playful',
  about: 'A comic bubble springs open and fills up with words.',
  sample: 'nobody asked but here we go again',
  scene: 'sunset',
  perPage: 4,
  maxChars: 20,
  case: 'upper',
  base: { font: 'Patrick Hand', size: 140, color: INK, outline: 3, outlineColor: INK },

  draw(page, c) {
    const words = c.layout(page.words, { y: c.y - LIFT, lineHeight: 1.08, gap: 1.2, maxWidth: 720 });
    const side = page.index % 2 ? 1 : -1;
    const [w, h] = [Math.max(420, words.width + 170), words.height + 150];
    const [left, top] = [c.x - w / 2, c.y - LIFT - h / 2];
    const { shape, tip } = bubble(w, h, side);
    const home = shape.pin(left, top);
    const from = [left + tip[0], top + tip[1]];
    const time = { from: page.start, to: page.end };

    // It grows out of the tip of the tail.
    c.play(shape, { ...time, ms: 280, curve: ease.back, layer: 0, color: '#ffffff', outline: 9, outlineColor: INK, shadow: 13, shadowOpacity: 0.4 }, p => {
      const scale = between(0.15, 1, p);
      return { scale, x: between(from[0], home.x, scale), y: between(from[1], home.y, scale) };
    });
    const dots = halftone(w, h, side);
    c.shape(dots, { from: Math.min(page.end, page.start + 0.24), to: page.end, layer: 1, color: '#ffcf33', ...dots.pin(left, top), clip: shape.at(home.x, home.y), fade: [120, 0] });

    for (const word of words) {
      c.text(word, { from: Math.max(word.start, page.start + 0.09), to: page.end, layer: 2, ...tween({ scale: 0.4 }, { scale: 1 }, { ms: 170, curve: ease.back }) });
    }
  },
};
