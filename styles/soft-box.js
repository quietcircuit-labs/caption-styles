import { Shape, ease, tween } from '../lib/index.js';

// One outline around a stack of line boxes, so the see-through fill never doubles up.
// Every corner is rounded, the inner ones too.
function hug(rows, r) {
  for (let i = 1; i < rows.length; i++) {
    if (Math.abs(rows[i].half - rows[i - 1].half) < r * 2) {
      const half = Math.max(rows[i].half, rows[i - 1].half);
      for (let j = i; j >= 0 && Math.abs(rows[j].half - half) < r * 2; j--) rows[j].half = half;
      rows[i].half = half;
    }
  }
  const side = (list, sign, a, b) => list.flatMap(row => [[row.x + sign * row.half, row[a]], [row.x + sign * row.half, row[b]]]);
  const all = [...side(rows, 1, 'top', 'bottom'), ...side([...rows].reverse(), -1, 'bottom', 'top')];
  const same = (p, q) => Math.abs(p[0] - q[0]) < 0.5 && Math.abs(p[1] - q[1]) < 0.5;
  const points = all.filter((p, i) => !same(p, all.at(i - 1)));
  const corners = points.filter((p, i) => {
    const [a, b] = [points.at(i - 1), points[(i + 1) % points.length]];
    return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1;
  });

  const commands = [];
  corners.forEach((v, i) => {
    const toward = q => {
      const length = Math.hypot(q[0] - v[0], q[1] - v[1]);
      const d = Math.min(r, length / 2);
      return [v[0] + (q[0] - v[0]) * d / length, v[1] + (q[1] - v[1]) * d / length];
    };
    const a = toward(corners.at(i - 1)), b = toward(corners[(i + 1) % corners.length]);
    const bend = p => [p[0] + (v[0] - p[0]) * 0.55, p[1] + (v[1] - p[1]) * 0.55];
    commands.push([i ? 'l' : 'm', ...a], ['b', ...bend(a), ...bend(b), ...b]);
  });
  return new Shape(commands);
}

export default {
  name: 'Soft Box',
  group: 'Everyday',
  about: 'A shaded box hugs each line while the words light up.',
  sample: 'I am emotionally attached to my sofa',
  scene: 'sunset',
  perPage: 6,
  maxChars: 34,
  base: { font: 'Poppins SemiBold', size: 110, color: '#ffffff' },

  draw(page, c) {
    const words = c.layout(page.words, { lineHeight: 1.38, maxWidth: 800 });
    const step = words.size * 1.38;
    const rows = words.lines.map(line => ({
      x: line.x, half: line.w / 2 + words.size * 0.38, top: line.y - step * 0.48, bottom: line.y + step * 0.52,
    }));
    const box = hug(rows, words.size * 0.3);
    const pop = tween({ scale: 0.9 }, { scale: 1 }, { ms: 200, curve: ease.back });

    c.shape(box, { from: page.start, to: page.end, ...box.pin(0, 0), color: '#101018', opacity: 0.68, fade: [120, 100], ...pop });
    for (const word of words) {
      const to = page.end;
      if (word.start > page.start) c.text(word, { from: page.start, to: word.start, color: '#8d8d9a', fade: [120, 0] });
      c.text(word, { from: word.start, to, ...tween({ color: '#8d8d9a' }, { color: '#ffffff' }, { ms: 140 }), fade: [word.start > page.start ? 0 : 120, 100] });
    }
  },
};
