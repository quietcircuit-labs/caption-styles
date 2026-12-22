import { Shape, ease, polygon, rect, tween } from '../lib/index.js';

const SLANT = -0.22;

// Thin wedges from far outside, all pointing at the middle.
function speedLines(random, reach) {
  const wedges = [];
  for (let i = 0; i < 70; i++) {
    const a = (i + random(-0.4, 0.4)) / 70 * Math.PI * 2;
    const inner = random(1, 1.7), spread = random(0.006, 0.02);
    const tip = [Math.cos(a) * 420 * inner, Math.sin(a) * 270 * inner];
    wedges.push(polygon([
      tip,
      [Math.cos(a - spread) * reach, Math.sin(a - spread) * reach],
      [Math.cos(a + spread) * reach, Math.sin(a + spread) * reach],
    ]));
  }
  return Shape.join(...wedges);
}

export default {
  name: 'Anime Impact',
  group: 'Loud',
  about: 'Speed lines flash as slanted type slams into frame.',
  sample: 'this is my final form',
  scene: 'ember',
  perPage: 2,
  maxChars: 12,
  pace: 0.75,
  case: 'upper',
  punctuation: 'drop',
  base: { font: 'Anton', size: 250, color: '#ffffff', outline: 11 },

  draw(page, c) {
    const reach = Math.hypot(c.W, c.H);

    page.words.forEach((spoken, i) => {
      // Two words stack, stepped sideways like a comic panel.
      const two = page.words.length > 1;
      const [word] = c.layout([spoken], {
        x: c.x + (two ? (i ? 60 : -60) : 0), y: c.y + (two ? (i ? 135 : -135) : 0), maxWidth: 820,
      });
      const from = word.start, to = page.end;
      // The impact frame: everything inverted for two frames. Never on short pages, so even fast speech
      // stays under the three flashes a second that can harm people with photosensitive epilepsy.
      const inverted = i === 0 && to - from > 0.5 ? from + 0.07 : from;
      if (inverted > from) {
        const flash = rect(c.W, c.H);
        c.shape(flash, { from, to: inverted, layer: 0, x: c.x, y: c.H / 2, color: '#ffffff', opacity: 0.92 });
      }

      const flashEnd = Math.min(word.until, from + 0.24);
      let n = 0;
      for (let at = from; at < flashEnd - 0.01; at += 0.06, n++) {
        const lines = speedLines(c.random(page.index, i, n), reach);
        const dark = at < inverted - 0.01;
        c.shape(lines, {
          from: at, to: Math.min(flashEnd, at + 0.06), layer: 1, ...lines.pin(c.x, c.y),
          color: dark ? '#000000' : '#ffffff', opacity: n > 2 ? 0.5 : 0.95,
        });
      }

      const slam = tween({ scale: 2.4 }, { scale: 1 }, { ms: 150, curve: ease.in });
      if (inverted > from) {
        c.text(word, { from, to: inverted, layer: 3, skewX: SLANT, color: '#000000', outlineColor: '#ffffff', ...slam });
      }
      // Restart the slam where the flash left off.
      const done = (inverted - from) / 0.15;
      const rest = tween({ scale: 2.4 - 1.4 * done ** 3 }, { scale: 1 }, { ms: Math.max(30, 150 - (inverted - from) * 1000), curve: ease.in });
      c.text(word, { from: inverted, to, layer: 3, skewX: SLANT, shadowX: 13, shadowY: 13, shadowColor: '#ff1f3d', shadowOpacity: 1, ...rest });
    });
  },
};
