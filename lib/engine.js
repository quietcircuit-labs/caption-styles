// Runs a style over a list of timed words and writes the .ass file.

import { assTime, escapeText, hex, knownProps, num, styleColor, tags } from './ass.js';
import { between, ease } from './motion.js';
import { Shape } from './shapes.js';
import { paginate } from './words.js';

const BASE = {
  size: 96, color: '#ffffff', fillColor: '#ffffff',
  outline: 0, outlineColor: '#000000',
  shadow: 0, shadowColor: '#000000', shadowOpacity: 0.5,
  spacing: 0,
};
const ALIGN = { left: 4, center: 5, right: 6 };

/** What a style's draw() gets as its second argument. All sizes assume a 1080 px wide video. */
export class Canvas {
  constructor(style, { fonts, width, height, y, fps }) {
    this.style = style;
    this.base = { ...BASE, ...style.base };
    // The file's Style line has no room for the likes of skewX or blur, so all text carries those itself.
    this.extras = Object.fromEntries(Object.entries(this.base).filter(([key]) => !IN_STYLE_LINE.has(key) && !OWN.has(key)));
    this.fonts = fonts;
    this.W = width;
    this.H = height;
    this.x = width / 2;
    this.y = y;
    this.fps = fps;
    this.maxWidth = Math.min(width * 0.86, 1100);
    this.events = [];
  }

  font(name = this.base.font) {
    const font = this.fonts.get(name);
    if (!font) throw new Error(`"${name}" is not loaded. Add it to the style's fonts list.`);
    return font;
  }

  /** Width of some text in pixels. */
  measure(text, { font, size = this.base.size, spacing = this.base.spacing } = {}) {
    return this.font(font).measure(text, size, spacing);
  }

  /** The size at which text is exactly this wide. */
  fit(text, width, { font, max = Infinity } = {}) {
    return Math.min(max, width / this.font(font).measure(text, 1));
  }

  /**
   * Place words on one or more centred lines. Returns a box per word: { text, x, y, w, size, line,
   * index, start, end, until }, where x and y are the middle of the word and `until` is when the
   * next word begins. The list also has lines, width, height, left, right, top, bottom and size.
   */
  layout(words, {
    font = this.base.font, size = this.base.size, spacing = this.base.spacing,
    x = this.x, y = this.y, maxWidth = this.maxWidth, lineHeight = 1.18, gap = 1, align = 'center',
  } = {}) {
    const face = this.font(font);
    const longest = Math.max(...words.map(w => face.measure(w.text, size, spacing)));
    if (longest > maxWidth) {
      spacing *= maxWidth / longest;
      size *= maxWidth / longest;
    }
    const widths = words.map(w => face.measure(w.text, size, spacing));
    const space = (face.advance(' ') * size / face.unitsPerEm + spacing) * gap;
    const lines = wrap(widths, space, maxWidth);
    const step = size * lineHeight;
    const boxes = [];
    boxes.lines = lines.map((line, n) => {
      const w = line.reduce((sum, i) => sum + widths[i], 0) + space * (line.length - 1);
      const left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
      const mid = y + (n - (lines.length - 1) / 2) * step;
      let pen = left;
      const members = line.map(i => {
        const box = {
          ...words[i], x: pen + widths[i] / 2, y: mid, w: widths[i], size, spacing, font,
          line: n, index: i,
        };
        pen += widths[i] + space;
        boxes[i] = box;
        return box;
      });
      return { x: left + w / 2, y: mid, w, left, right: left + w, words: members };
    });
    const cap = face.capHeight * size / face.unitsPerEm;
    boxes.size = size;
    boxes.space = space;
    boxes.left = Math.min(...boxes.lines.map(l => l.left));
    boxes.right = Math.max(...boxes.lines.map(l => l.right));
    boxes.top = boxes.lines[0].y - cap / 2;
    boxes.bottom = boxes.lines.at(-1).y + cap / 2;
    boxes.width = boxes.right - boxes.left;
    boxes.height = boxes.bottom - boxes.top;
    return boxes;
  }

  /** Split a word box into one box per letter, so letters can move on their own. */
  letters(box) {
    const font = box.font ?? this.base.font;
    const spacing = box.spacing ?? 0;
    let pen = box.x - box.w / 2;
    return [...box.text].map((text, i, all) => {
      const w = this.measure(text, { font, size: box.size, spacing });
      const letter = { ...box, text, w, x: pen + w / 2, letter: i, letters: all.length, spacing: 0 };
      pen += w;
      return letter;
    });
  }

  /**
   * Draw text. `what` is a string, a box from layout() or letters(), or a list of runs such as
   * ['plain ', { text: 'red', color: '#f00' }]. x and y are the centre of the capital letters.
   */
  text(what, { from, to, layer = 1, ...props }) {
    const box = typeof what === 'string' || Array.isArray(what) ? { text: what } : what;
    props = { ...this.extras, ...props };
    const { font = box.font ?? this.base.font, size = box.size ?? this.base.size, align = 'center' } = props;
    const { x = box.x ?? this.x, y = box.y ?? this.y } = props;
    if (props.spacing === undefined && box.spacing !== undefined) props.spacing = box.spacing;
    const runs = Array.isArray(box.text) ? box.text : [box.text];
    const body = runs.map(run => typeof run === 'string'
      ? escapeText(run)
      : `{${this.#tags(run, run.font ?? font, run.size ?? size)}}${escapeText(run.text)}`).join('');
    const lift = this.font(font).capOffset(size);
    const lead = this.#place({ ...props, x, y, lift, align: ALIGN[align] ?? align });
    this.#emit(layer, from, to, `{${lead}${this.#tags({ ...props, align: undefined }, font, size)}}${body}`);
  }

  /** Draw a Shape. x and y are its centre. */
  shape(shape, { from, to, layer = 0, ...props }) {
    const { x = this.x, y = this.y } = props;
    const plain = { outline: 0, shadow: 0, ...props };
    const lead = this.#place({ ...props, x, y, lift: 0, align: 5 });
    const code = shape.code(-shape.left, -shape.top);
    this.#emit(layer, from, to, `{${lead}${this.#tags(plain, this.base.font, this.base.size)}\\p1}${code}{\\p0}`);
  }

  /**
   * Animate anything, frame by frame, for `ms`, then hold the final state until `to`.
   * `at(p)` returns props for progress p, 0 to 1. It may include x, y and, for morphs, `shape`.
   */
  play(what, { from, to, ms = 200, curve = ease.out, fade: [fadeIn, fadeOut] = [0, 0], ...rest }, at) {
    const moving = Math.min(to - from, ms / 1000);
    const settled = Math.min(to, from + Math.max(ms, fadeIn) / 1000);
    const show = (a, b, p, seen, fade) => {
      const { shape = what, ...now } = at(p);
      const props = { ...rest, ...now, fade, from: a, to: b };
      if (seen < 1) props.opacity = (props.opacity ?? 1) * seen;
      if (shape instanceof Shape) this.shape(shape, props); else this.text(shape, props);
    };
    // A \fad belongs to one event and each frame here is its own event, so work the fade out by hand.
    for (const f of this.frames(from, settled)) {
      const seen = Math.min(1, fadeIn ? f.t * 1000 / fadeIn : 1, fadeOut ? (to - f.from) * 1000 / fadeOut : 1);
      show(f.from, f.to, curve(Math.min(1, f.t / moving)), seen);
    }
    if (settled < to) show(settled, to, 1, 1, fadeOut ? [0, fadeOut] : undefined);
  }

  /** Video frames between two times: { from, to, t, p, i }. `t` is seconds since the start, `p` is 0 to 1. */
  *frames(from, to) {
    const first = Math.floor(from * this.fps + 1e-6);
    for (let i = 0, at = from; at < to - 1e-4; i++) {
      const next = Math.min(to, (first + i + 1) / this.fps);
      if (next - at > 1e-4) yield { from: at, to: next, t: at - from, p: (at - from) / (to - from), i };
      at = Math.max(at, next);
    }
  }

  /**
   * Text filled with a smooth colour ramp, top to bottom. Pass `across: true` for left to right.
   * It draws one thin slice per band, so keep outlines and shadows on a separate c.text below it.
   */
  gradient(what, { colors, bands = 16, across = false, ...props }) {
    const box = typeof what === 'string' ? { text: what } : what;
    const font = props.font ?? box.font ?? this.base.font;
    const size = props.size ?? box.size ?? this.base.size;
    const face = this.font(font);
    const x = props.x ?? box.x ?? this.x;
    const y = props.y ?? box.y ?? this.y;
    const reach = across
      ? (box.w ?? face.measure(box.text, size, props.spacing ?? box.spacing ?? 0)) / 2
      : face.capHeight * size / face.unitsPerEm / 2;
    const mid = across ? x : y;
    const edge = i => i === 0 ? -99999 : i === bands ? 99999 : Math.round(mid - reach + 2 * reach * i / bands);
    for (let i = 0; i < bands; i++) {
      const clip = across
        ? [Math.max(0, edge(i)), 0, Math.min(this.W, edge(i + 1)), this.H]
        : [0, Math.max(0, edge(i)), this.W, Math.min(this.H, edge(i + 1))];
      if (clip[2] <= clip[0] || clip[3] <= clip[1]) continue;
      this.text(what, { outline: 0, shadow: 0, ...props, color: ramp(colors, (i + 0.5) / bands), clip });
    }
  }

  /** Soft light around text. Draw the text itself on a higher layer. */
  glow(what, { color, radius = 30, opacity = 0.7, layer = 0, ...props }) {
    const look = { ...props, layer, shadow: 0, color, outlineColor: color };
    this.text(what, { ...look, outline: radius * 0.6, blur: radius, opacity: opacity * 0.55 });
    this.text(what, { ...look, outline: radius * 0.16, blur: radius * 0.3, opacity });
  }

  /** Repeatable random numbers from 0 to 1. The same seed always gives the same sequence. */
  random(...seed) {
    let h = 2166136261;
    for (const ch of [this.style.name, ...seed].join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return (min = 0, max = 1) => {
      h = h + 0x6d2b79f5 | 0;
      let t = Math.imul(h ^ h >>> 15, 1 | h);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return min + (max - min) * (((t ^ t >>> 14) >>> 0) / 4294967296);
    };
  }

  #place({ x, y, lift, align, move, origin, ...props }) {
    let out = align === 5 ? '' : `\\an${align}`;
    if (move) {
      const [x2, y2, ...when] = move;
      return out + `\\move(${[x, y - lift, x2, y2 - lift, ...when.map(Math.round)].map(num).join(',')})`;
    }
    out += `\\pos(${num(x)},${num(y - lift)})`;
    const turns = p => p.rotate !== undefined || p.rotateX !== undefined || p.rotateY !== undefined;
    if (!origin && lift && (turns(props) || props.anim?.some(step => turns(step[2])))) origin = [x, y];
    return origin ? out + `\\org(${num(origin[0])},${num(origin[1])})` : out;
  }

  // Only writes what differs from the file's Style line, which keeps the output easy to read.
  #tags(props, font, size) {
    const out = {};
    props = this.#fadeShadow(props);
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || OWN.has(key)) continue;
      if (!knownProps.has(key)) throw new Error(`"${this.style.name}" uses an unknown property: ${key}`);
      const animated = props.anim?.some(step => key in step[2]);
      const inherited = IN_STYLE_LINE.has(key) && String(value) === String(this.base[key]);
      if (animated || !inherited) out[key] = value;
    }
    if (font !== this.base.font) out.font = font;
    const fontSize = this.font(font).assSize(size);
    if (font !== this.base.font || size !== this.base.size) out.fontSize = fontSize;
    return tags(out);
  }

  // Opacity covers everything, shadow included, so a see-through shadow has to be kept see-through.
  #fadeShadow(props) {
    const see = props.shadowOpacity ?? this.base.shadowOpacity;
    const cast = ['shadow', 'shadowX', 'shadowY'].some(key => props[key] ?? this.base[key]);
    if (!cast || see === 1) return props;
    const fix = p => p.opacity === undefined ? p : { ...p, shadowOpacity: p.opacity * see };
    return { ...fix(props), ...props.anim && { anim: props.anim.map(([a, b, p, ...accel]) => [a, b, fix(p), ...accel]) } };
  }

  #emit(layer, from, to, body) {
    if (!(Number.isFinite(from) && Number.isFinite(to))) throw new Error(`"${this.style.name}" drew something without from and to times.`);
    const [start, end] = [assTime(from), assTime(to)];
    if (to <= from || start === end) return;
    this.events.push({ layer, from, start, end, body: body.replace('{}', '') });
  }
}

// Handled by #place and text(), so they never become tags by themselves.
const OWN = new Set(['x', 'y', 'font', 'size', 'align', 'move', 'origin', 'text']);
const IN_STYLE_LINE = new Set(['color', 'fillColor', 'outline', 'outlineColor', 'shadow', 'shadowColor', 'shadowOpacity', 'spacing']);

function ramp(colors, t) {
  const at = t * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(at));
  return between(colors[i], colors[i + 1], at - i);
}

// Fill lines greedily, then narrow them as far as possible without adding a line, so a caption
// reads "one two / three four" and never "one two three / four".
function wrap(widths, space, maxWidth) {
  const fill = limit => {
    const lines = [[]];
    let pen = 0;
    widths.forEach((w, i) => {
      if (pen && pen + w > limit + 0.01) { lines.push([]); pen = 0; }
      lines.at(-1).push(i);
      pen += w + space;
    });
    return lines;
  };
  const best = fill(maxWidth);
  let [low, high] = [Math.max(...widths), maxWidth];
  while (high - low > 4) {
    const mid = (low + high) / 2;
    if (fill(mid).length > best.length) low = mid; else high = mid;
  }
  return fill(high);
}

/** Every font family a style needs. */
export const fontsFor = style => [...new Set([style.base.font, ...(style.fonts ?? [])])];

/**
 * Build the .ass file.
 * @param style  a module from styles/
 * @param words  [{ text, start, end }] in seconds
 * @param options.fonts  Map of family name to Font, covering fontsFor(style)
 * @param options.width, options.height  size of the video, any resolution
 * @param options.y  how far down the captions sit, 0 to 1
 * @param options.fps  frame rate for frame-by-frame effects
 * @param options.scale  0.8 makes everything smaller
 * @param options.embed  put the fonts inside the file, so it works without installing them
 */
export function buildAss(style, words, { width = 1080, height = 1920, y, fps = 30, scale = 1, ...rest }) {
  const tall = height > width;
  // A square or wide video has less room under the captions, so there they are smaller and higher up.
  const normal = 1080 / Math.min(width, height) / (tall ? 1 : 0.8);
  const most = Math.floor(100 * width * normal / 1080) / 100;
  if (scale > most) throw new Error(`Captions that big would not fit. On this video the scale can go up to ${most}.`);
  const unit = normal / scale;
  return render(style, words, {
    ...rest, fps,
    width: Math.round(width * unit),
    height: Math.round(height * unit),
    y: y ?? (tall ? 0.7 : 0.74),
  });
}

/** Like buildAss, but width and height are used as they are. The previews use this. */
export function render(style, words, { fonts, width, height, y, fps, embed = false, note = '' }) {
  const c = new Canvas(style, { fonts, width, height, y: height * y, fps });
  const pages = paginate(words, style);
  if (style.drawAll) style.drawAll(pages, c);
  else pages.forEach(page => style.draw(page, c));

  const { base } = c;
  const events = c.events
    .map((event, order) => ({ ...event, order }))
    .sort((a, b) => a.from - b.from || a.layer - b.layer || a.order - b.order);
  hex(base.color);
  return `[Script Info]
; ${style.name}, from caption-styles${note && '\n; ' + note.split('\n').join('\n; ')}
Title: ${style.name}
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: None

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,${base.font},${num(c.font().assSize(base.size))},${styleColor(base.color)},${styleColor(base.fillColor)},${styleColor(base.outlineColor)},${styleColor(base.shadowColor, base.shadowOpacity)},0,0,0,0,100,100,${num(base.spacing)},0,1,${num(base.outline)},${num(base.shadow)},5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${events.map(e => `Dialogue: ${e.layer},${e.start},${e.end},Caption,,0,0,0,,${e.body}`).join('\n')}
${embed ? `\n[Fonts]\n${fontsFor(style).map(name => fonts.get(name).attachment).join('\n')}\n` : ''}`;
}
