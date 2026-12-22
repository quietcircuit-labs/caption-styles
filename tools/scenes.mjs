// Paints the out-of-focus backgrounds used by the previews. Everything is drawn from code, so there
// are no stock photos to license. Run it only if you want to change a scene.

import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { hex } from '../lib/ass.js';
import { root, run } from '../lib/node.js';

const W = 540, H = 360;

class Picture {
  constructor(seed) {
    this.px = new Float32Array(W * H * 3);
    let h = seed * 7919;
    this.rnd = (a = 0, b = 1) => {
      h = h + 0x6d2b79f5 | 0;
      let t = Math.imul(h ^ h >>> 15, 1 | h);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return a + (b - a) * (((t ^ t >>> 14) >>> 0) / 4294967296);
    };
  }

  each(fn) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fn(x, y, (y * W + x) * 3);
    return this;
  }

  put(i, [r, g, b], a, add) {
    const { px } = this;
    if (add) { px[i] += r * a; px[i + 1] += g * a; px[i + 2] += b * a; return; }
    px[i] += (r - px[i]) * a; px[i + 1] += (g - px[i + 1]) * a; px[i + 2] += (b - px[i + 2]) * a;
  }

  /** Vertical ramp. Stops are [position, colour]. */
  sky(stops) {
    const list = stops.map(([at, c]) => [at * H, hex(c)]);
    return this.each((x, y, i) => {
      let n = list.findIndex(s => s[0] > y);
      if (n < 0) n = list.length - 1;
      const [a, b] = [list[Math.max(0, n - 1)], list[n]];
      const t = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])));
      const s = t * t * (3 - 2 * t);
      this.put(i, a[1].map((v, k) => v + (b[1][k] - v) * s), 1);
    });
  }

  /** Soft light. */
  glow(cx, cy, r, color, a, { add = true, sx = 1, sy = 1 } = {}) {
    const c = hex(color);
    return this.each((x, y, i) => {
      const d = Math.hypot((x - cx) / sx, (y - cy) / sy) / r;
      if (d < 3) this.put(i, c, a * Math.exp(-d * d * 1.6), add);
    });
  }

  /** One out-of-focus light, brighter at the rim like a real lens. */
  bokeh(cx, cy, r, color, a) {
    const c = hex(color);
    for (let y = Math.max(0, cy - r - 2 | 0); y < Math.min(H, cy + r + 2); y++) {
      for (let x = Math.max(0, cx - r - 2 | 0); x < Math.min(W, cx + r + 2); x++) {
        const d = Math.hypot(x - cx, y - cy);
        const edge = Math.min(1, Math.max(0, r - d + 0.5));
        this.put((y * W + x) * 3, c, a * edge * (0.62 + 0.38 * (d / r) ** 5), true);
      }
    }
    return this;
  }

  /** Fill everything below a line. */
  land(edge, color, a = 1) {
    const c = hex(color);
    return this.each((x, y, i) => {
      const cover = Math.min(1, Math.max(0, y - edge(x) + 0.5));
      if (cover) this.put(i, c, cover * a);
    });
  }

  blur(r) {
    for (let pass = 0; pass < 3; pass++) { this.#box(r, 1, W, H); this.#box(r, W, H, W); }
    return this;
  }

  #box(r, step, length, count) {
    const { px } = this;
    const line = new Float32Array(length);
    for (let c = 0; c < 3; c++) {
      for (let n = 0; n < count; n++) {
        const base = (step === 1 ? n * W : n) * 3 + c;
        for (let i = 0; i < length; i++) line[i] = px[base + i * step * 3];
        let sum = 0;
        const get = i => line[Math.min(length - 1, Math.max(0, i))];
        for (let i = -r; i <= r; i++) sum += get(i);
        for (let i = 0; i < length; i++) {
          px[base + i * step * 3] = sum / (2 * r + 1);
          sum += get(i + r + 1) - get(i - r);
        }
      }
    }
  }

  vignette(a) {
    return this.each((x, y, i) => {
      const d = Math.hypot((x / W - 0.5) * 1.25, (y / H - 0.5) * 1.15);
      const k = 1 - a * Math.min(1, Math.max(0, d - 0.18) * 1.7) ** 1.4;
      for (let c = 0; c < 3; c++) this.px[i + c] *= k;
    });
  }

  grain(a) {
    return this.each((x, y, i) => {
      const n = this.rnd(-a, a);
      for (let c = 0; c < 3; c++) this.px[i + c] += n;
    });
  }

  ppm() {
    const head = Buffer.from(`P6\n${W} ${H}\n255\n`);
    const body = Buffer.alloc(W * H * 3);
    for (let i = 0; i < body.length; i++) body[i] = Math.max(0, Math.min(255, Math.round(this.px[i])));
    return Buffer.concat([head, body]);
  }
}

const hills = (base, height, ...waves) => x =>
  base - height * waves.reduce((sum, [f, p, a = 1]) => sum + a * Math.sin(x / W * f + p), 0);

const lights = (p, count, { x = [0, W], y = [0, H], r = [6, 22], colors, a = [0.12, 0.5] }) => {
  for (let i = 0; i < count; i++) {
    p.bokeh(p.rnd(...x), p.rnd(...y), p.rnd(...r), colors[Math.floor(p.rnd(0, colors.length))], p.rnd(...a));
  }
  return p;
};

const scenes = {
  night: () => lights(new Picture(3).sky([[0, '#0a0d1f'], [0.55, '#1a1f3d'], [1, '#0a0a14']]).glow(270, 210, 210, '#38407a', 0.5),
    64, { y: [90, 300], r: [7, 25], colors: ['#ffb45e', '#ff7a45', '#ffd9a0', '#5ec8ff', '#ff5c8a', '#ffe9c9'] }).blur(1).vignette(0.7),

  sunset: () => new Picture(5).sky([[0, '#2b1a55'], [0.3, '#8c3a78'], [0.52, '#f0705a'], [0.68, '#ffb866'], [0.8, '#ffd98f']])
    .glow(350, 232, 70, '#fff0c0', 0.9).glow(350, 232, 190, '#ff9a50', 0.45)
    .land(hills(262, 14, [5, 1], [11, 2, 0.5]), '#8a3d5e').blur(3)
    .land(hills(296, 18, [4, 3], [9, 0, 0.45]), '#4a2147').blur(2)
    .land(hills(330, 12, [6, 5], [13, 1, 0.4]), '#1d0f26').blur(2).vignette(0.35),

  ocean: () => lights(new Picture(8).sky([[0, '#3f8fc4'], [0.36, '#a9dcee'], [0.44, '#e9f7f6'], [0.47, '#3fa9b5'], [0.7, '#14748c'], [1, '#07384f']])
    .glow(180, 160, 120, '#ffffff', 0.4),
  70, { y: [178, 340], r: [3, 13], colors: ['#ffffff', '#c8fbff'], a: [0.06, 0.3] }).blur(3).vignette(0.4),

  forest: () => {
    const p = new Picture(13).sky([[0, '#5c8a3d'], [0.4, '#2f5a2c'], [1, '#0c1f14']]);
    lights(p, 60, { y: [0, 210], r: [10, 34], colors: ['#c9e86a', '#7fbf4a', '#f3ffb0', '#3f8a3a'], a: [0.05, 0.26] });
    for (const x of [48, 132, 214, 372, 446, 512]) p.glow(x, 180, 13 + (x % 9), '#07130c', 0.85, { add: false, sy: 26 });
    for (const x of [170, 270, 350]) p.glow(x, 60, 34, '#f4ffc4', 0.24, { sy: 6 });
    return p.blur(5).vignette(0.55);
  },

  studio: () => new Picture(21).sky([[0, '#23252d'], [0.62, '#2f323d'], [0.7, '#24262f'], [1, '#17181e']])
    .glow(270, 150, 200, '#7c86a6', 0.42).blur(8).vignette(0.6),

  pastel: () => new Picture(34).sky([[0, '#ffd3e0'], [1, '#c9d8ff']])
    .glow(90, 80, 150, '#ffb3c7', 0.9, { add: false }).glow(450, 90, 170, '#ffe3b0', 0.9, { add: false })
    .glow(420, 310, 160, '#b9a8ff', 0.85, { add: false }).glow(110, 300, 150, '#a8e6e0', 0.85, { add: false }).blur(10),

  neon: () => {
    const p = new Picture(55).sky([[0, '#0b0616'], [0.6, '#1a0b2c'], [1, '#08040f']]);
    p.glow(110, 120, 60, '#ff1f8f', 0.85, { sy: 1.6 }).glow(430, 100, 56, '#16d9ff', 0.8, { sy: 1.8 }).glow(290, 80, 40, '#7a3cff', 0.8);
    p.glow(110, 320, 60, '#ff1f8f', 0.45, { sy: 1.2 }).glow(430, 320, 56, '#16d9ff', 0.4, { sy: 1.2 }).glow(290, 330, 60, '#7a3cff', 0.35);
    return lights(p, 26, { y: [60, 220], r: [4, 14], colors: ['#ff6ab8', '#7ae9ff', '#ffd27a'], a: [0.1, 0.4] }).blur(3).vignette(0.6);
  },

  cafe: () => lights(new Picture(89).sky([[0, '#3b2316'], [0.5, '#6b4024'], [0.72, '#4a2a18'], [1, '#1d110b']])
    .glow(420, 110, 90, '#ffdf9e', 0.75, { sx: 1.3 }).glow(90, 230, 120, '#a85a2a', 0.5),
  30, { y: [30, 220], r: [9, 30], colors: ['#ffcf87', '#ffa64d', '#ffe7bd', '#d9793a'], a: [0.08, 0.38] }).blur(4).vignette(0.55),

  paper: () => new Picture(144).sky([[0, '#f6f0e4'], [1, '#e6dcc8']]).glow(180, 100, 220, '#ffffff', 0.5, { add: false })
    .glow(480, 330, 160, '#cdbd9f', 0.45, { add: false }).blur(6).grain(2.2),

  board: () => {
    const p = new Picture(233).sky([[0, '#26443a'], [1, '#1c332c']]);
    for (let i = 0; i < 26; i++) p.glow(p.rnd(0, W), p.rnd(0, H), p.rnd(20, 70), '#7fa394', p.rnd(0.03, 0.11), { sx: p.rnd(1, 3) });
    return p.blur(4).vignette(0.5).grain(2);
  },

  space: () => {
    const p = new Picture(377).sky([[0, '#060818'], [1, '#0d0a24']]);
    p.glow(150, 230, 120, '#5a2fb0', 0.55, { sx: 1.6 }).glow(400, 120, 110, '#1f6fd0', 0.5, { sx: 1.5 }).glow(300, 190, 70, '#e0559a', 0.3, { sx: 1.8 });
    p.blur(8);
    return lights(p, 150, { r: [0.7, 1.7], colors: ['#ffffff', '#cfe0ff', '#ffe6cf'], a: [0.2, 0.95] }).vignette(0.4);
  },

  concrete: () => {
    const p = new Picture(610).sky([[0, '#9a9da1'], [0.7, '#7d8085'], [1, '#54565b']]);
    for (let i = 0; i < 40; i++) p.glow(p.rnd(0, W), p.rnd(0, H), p.rnd(14, 60), p.rnd() > 0.5 ? '#c4c6c9' : '#4e5054', p.rnd(0.08, 0.22), { add: false, sx: p.rnd(1, 2.4) });
    return p.blur(4).glow(140, 60, 200, '#ffffff', 0.22, { add: false }).vignette(0.45).grain(3);
  },

  clouds: () => {
    const p = new Picture(987).sky([[0, '#3d9be9'], [1, '#a8ddff']]);
    for (const [x, y, s] of [[90, 250, 1], [250, 300, 1.4], [440, 240, 1.1], [360, 90, 0.7], [130, 80, 0.55]]) {
      for (let i = 0; i < 9; i++) p.glow(x + p.rnd(-70, 70) * s, y + p.rnd(-16, 20) * s, p.rnd(18, 40) * s, '#ffffff', 0.5, { add: false });
    }
    return p.blur(4);
  },

  ember: () => new Picture(1597).sky([[0, '#0d0506'], [0.6, '#260a08'], [1, '#5a1607']])
    .glow(150, 380, 150, '#ff5a14', 0.6, { sx: 1.5 }).glow(420, 390, 130, '#ff8a1f', 0.5, { sx: 1.4 }).blur(6).vignette(0.6),

  fog: () => {
    const p = new Picture(4181).sky([[0, '#18212c'], [0.5, '#475863'], [1, '#12171c']]);
    p.glow(396, 78, 17, '#fbfbee', 1).glow(396, 78, 110, '#a7bcc6', 0.55);
    for (const [x, w] of [[30, 13], [92, 6], [158, 9], [318, 6], [452, 8], [512, 15]]) p.glow(x, 170, w, '#080b0f', 0.92, { add: false, sy: 26 });
    for (let i = 0; i < 16; i++) p.glow(p.rnd(0, W), p.rnd(190, 340), p.rnd(30, 70), '#8ea1ab', p.rnd(0.1, 0.24), { add: false, sx: 3 });
    return p.blur(3).vignette(0.6).grain(1.5);
  },

  stage: () => {
    const p = new Picture(2584).sky([[0, '#140a33'], [0.7, '#2a1257'], [1, '#0a0518']]);
    for (const [x, lean, c] of [[80, 0.55, '#5b7cff'], [200, 0.2, '#c04dff'], [340, -0.2, '#ff4d9e'], [470, -0.55, '#4dc3ff']]) {
      const col = hex(c);
      p.each((px, py, i) => {
        const d = Math.abs(px - x - py * lean) / (10 + py * 0.2);
        if (d < 2.5) p.put(i, col, 0.5 * Math.exp(-d * d) * (1 - py / H * 0.75), true);
      });
    }
    return lights(p, 34, { y: [270, 350], r: [6, 20], colors: ['#000000', '#1a0b38', '#ffb3e0'], a: [0.1, 0.3] }).blur(4).vignette(0.5);
  },
};

const only = process.argv.slice(2);
await mkdir(path.join(root, 'tools', 'scenes'), { recursive: true });
await Promise.all(Object.entries(scenes).filter(([name]) => !only.length || only.includes(name)).map(async ([name, paint]) => {
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'ppm', '-i', '-', '-vf', 'scale=1080:720:flags=bicubic',
    '-frames:v', '1', '-update', '1', '-q:v', '3', path.join(root, 'tools', 'scenes', name + '.jpg')], { input: paint().ppm() });
}));
console.log(Object.keys(scenes).length + ' scenes');
