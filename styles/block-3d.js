import { ease, mix } from '../lib/index.js';

const DEPTH = 13;
const STEP = 4.4;
const INK = '#1c1036';
// Face and side.
const BLOCKS = [['#ffd83a', '#f0560f'], ['#5ce7ff', '#2450ea'], ['#ff86c4', '#8a22dd'], ['#a4ff6e', '#109a4a']];

export default {
  name: 'Block 3D',
  group: 'Loud',
  about: 'Chunky letters push out of the screen in full colour.',
  sample: 'build it bold then build it louder',
  scene: 'pastel',
  perPage: 2,
  maxChars: 13,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Rubik Mono One', size: 150, color: '#ffffff' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.22, gap: 0.9, maxWidth: 880 });
    words.forEach((word, i) => {
      const [face, side] = BLOCKS[(page.index * 2 + i) % BLOCKS.length];
      const time = { from: word.start, to: page.end, ms: 260, curve: ease.back };
      // The face moves up and left while the block grows down and right, so the whole thing stays centred.
      const slab = (depth, layer, props) => c.play(word, { ...time, layer, ...props }, p => ({
        x: word.x + (depth - DEPTH / 2) * STEP * p, y: word.y + (depth - DEPTH / 2) * STEP * p,
      }));
      for (let depth = DEPTH; depth >= 0; depth -= 2) slab(depth, 0, { color: INK, outline: 9, outlineColor: INK });
      for (let depth = DEPTH; depth >= 1; depth--) slab(depth, 1, { color: mix(side, INK, 0.45 * depth / DEPTH) });
      slab(0, 2, { color: face });
    });
  },
};
