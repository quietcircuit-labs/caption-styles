// Vector shapes for captions. A shape is a list of points measured from its own top-left corner,
// so it can be drawn (c.shape), moved, or used as a mask (shape.at(x, y)).

export class Shape {
  constructor(commands) {
    this.commands = commands;
    const xs = [], ys = [];
    for (const [, ...p] of commands) p.forEach((v, i) => (i % 2 ? ys : xs).push(v));
    this.left = Math.min(...xs); this.right = Math.max(...xs);
    this.top = Math.min(...ys); this.bottom = Math.max(...ys);
    this.width = this.right - this.left;
    this.height = this.bottom - this.top;
  }

  /** Drawing code with the shape's centre at x, y. Use it for `clip` and `hide`. */
  at(x, y) {
    return this.code(x - (this.left + this.right) / 2, y - (this.top + this.bottom) / 2);
  }

  /** x and y for c.shape that put the shape's own 0,0 on this point, however far it sticks out. */
  pin(x, y) {
    return { x: x + (this.left + this.right) / 2, y: y + (this.top + this.bottom) / 2 };
  }

  /** Drawing code moved by dx, dy. */
  code(dx = 0, dy = 0) {
    return this.commands
      .map(([op, ...p]) => op + ' ' + p.map((v, i) => Math.round(v + (i % 2 ? dy : dx))).join(' '))
      .join(' ');
  }

  /** Several shapes as one. Each keeps its own coordinates. */
  static join(...shapes) {
    return new Shape(shapes.flatMap(s => s.commands));
  }

  move(dx, dy) {
    return new Shape(this.commands.map(([op, ...p]) => [op, ...p.map((v, i) => v + (i % 2 ? dy : dx))]));
  }
}

/** Straight-edged shape from [x, y] points. */
export const polygon = points => new Shape(points.map(([x, y], i) => [i ? 'l' : 'm', x, y]));

export const rect = (w, h) => polygon([[0, 0], [w, 0], [w, h], [0, h]]);

/** Rectangle with rounded corners. */
export function roundRect(w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  const k = r * 0.4477;
  return new Shape([
    ['m', r, 0], ['l', w - r, 0], ['b', w - k, 0, w, k, w, r],
    ['l', w, h - r], ['b', w, h - k, w - k, h, w - r, h],
    ['l', r, h], ['b', k, h, 0, h - k, 0, h - r],
    ['l', 0, r], ['b', 0, k, k, 0, r, 0],
  ]);
}

export function ellipse(rx, ry) {
  const [w, h, kx, ky] = [rx * 2, ry * 2, rx * 0.4477, ry * 0.4477];
  return new Shape([
    ['m', rx, 0], ['b', w - kx, 0, w, ky, w, ry], ['b', w, h - ky, w - kx, h, rx, h],
    ['b', kx, h, 0, h - ky, 0, ry], ['b', 0, ky, kx, 0, rx, 0],
  ]);
}

export const circle = r => ellipse(r, r);

/** Star or burst. `points` spikes between radius `inner` and `outer`; `wobble(i)` scales each spike. */
export function star(points, outer, inner, wobble = () => 1) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const r = (i % 2 ? inner : outer) * wobble(i);
    const a = Math.PI * i / points - Math.PI / 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return polygon(pts);
}

/** A closed strip whose top edge follows `edge(x)`. Good for liquid, torn paper and rough strokes. */
export function strip(width, height, { top = () => 0, bottom = () => 0, step = 12 } = {}) {
  const pts = [];
  for (let x = 0; x < width; x += step) pts.push([x, top(x)]);
  pts.push([width, top(width)]);
  for (let x = width; x > 0; x -= step) pts.push([x, height + bottom(x)]);
  pts.push([0, height + bottom(0)]);
  return polygon(pts);
}
