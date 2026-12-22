// Turns plain objects like { color: '#ff0', scale: 1.2 } into .ass override tags.

const num = n => {
  if (!Number.isFinite(n)) throw new Error('Expected a number, got ' + n);
  return String(+n.toFixed(2));
};

/** Seconds to H:MM:SS.cc. Rounds down so back-to-back frames never leave a gap. */
export function assTime(seconds) {
  const cs = Math.max(0, Math.floor(seconds * 100 + 1e-4));
  const pad = n => String(n).padStart(2, '0');
  return `${Math.floor(cs / 360000)}:${pad(Math.floor(cs / 6000) % 60)}:${pad(Math.floor(cs / 100) % 60)}.${pad(cs % 100)}`;
}

export const hex = color => {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(color);
  if (!m) throw new Error('Expected a colour like #ffcc00, got ' + color);
  const h = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1];
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
};

const byte = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
const bgr = color => { const [r, g, b] = hex(color); return byte(b) + byte(g) + byte(r); };
const alpha = opacity => `&H${byte((1 - opacity) * 255)}&`;

/** `&HAABBGGRR` for a Style line. */
export const styleColor = (color, opacity = 1) => `&H${byte((1 - opacity) * 255)}${bgr(color)}`;

/** Blend two hex colours. `t` runs from 0 to 1. */
export function mix(a, b, t) {
  const [x, y] = [hex(a), hex(b)];
  return '#' + x.map((v, i) => byte(v + (y[i] - v) * t)).join('').toLowerCase();
}

/** HSL to hex. Hue in degrees, the rest 0 to 1. */
export function hsl(h, s, l) {
  const f = n => {
    const k = (n + h / 30) % 12;
    return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return '#' + [f(0), f(8), f(4)].map(byte).join('').toLowerCase();
}

/** Escape text a person typed so it can never be read as a tag. */
export const escapeText = text => String(text)
  .replace(/\\/g, '\\\u2060')
  .replace(/[{}]/g, c => '\\' + c)
  .replace(/\s*\n\s*/g, '\\N');

// Property name -> tag. Order matters only for readability of the output.
const TAGS = {
  align: v => `\\an${v}`,
  origin: ([x, y]) => `\\org(${num(x)},${num(y)})`,
  font: v => `\\fn${v}`,
  fontSize: v => `\\fs${num(v)}`,
  spacing: v => `\\fsp${num(v)}`,
  scale: v => `\\fscx${num(v * 100)}\\fscy${num(v * 100)}`,
  scaleX: v => `\\fscx${num(v * 100)}`,
  scaleY: v => `\\fscy${num(v * 100)}`,
  rotate: v => `\\frz${num(-v)}`,
  rotateX: v => `\\frx${num(v)}`,
  rotateY: v => `\\fry${num(v)}`,
  skewX: v => `\\fax${num(v)}`,
  skewY: v => `\\fay${num(v)}`,
  color: v => `\\1c&H${bgr(v)}&`,
  fillColor: v => `\\2c&H${bgr(v)}&`,
  outlineColor: v => `\\3c&H${bgr(v)}&`,
  shadowColor: v => `\\4c&H${bgr(v)}&`,
  opacity: v => `\\alpha${alpha(v)}`,
  textOpacity: v => `\\1a${alpha(v)}`,
  outlineOpacity: v => `\\3a${alpha(v)}`,
  shadowOpacity: v => `\\4a${alpha(v)}`,
  outline: v => `\\bord${num(v)}`,
  shadow: v => `\\shad${num(v)}`,
  shadowX: v => `\\xshad${num(v)}`,
  shadowY: v => `\\yshad${num(v)}`,
  blur: v => `\\blur${num(v)}`,
  clip: v => `\\clip(${Array.isArray(v) ? v.map(num).join(',') : v})`,
  hide: v => `\\iclip(${Array.isArray(v) ? v.map(num).join(',') : v})`,
  fade: ([a, b]) => `\\fad(${Math.round(a)},${Math.round(b)})`,
  sweep: v => `\\kf${Math.round(v * 100)}`,
};

/** `{ color: '#fff', anim: [[0, 90, { scale: 1.2 }]] }` to a tag string without braces. */
export function tags(props) {
  let out = '';
  for (const [key, write] of Object.entries(TAGS)) {
    if (props[key] !== undefined) out += write(props[key]);
  }
  for (const [from, to, change, accel] of props.anim ?? []) {
    out += `\\t(${Math.round(from)},${Math.round(to)},${accel ? num(accel) + ',' : ''}${tags(change)})`;
  }
  return out + (props.tags ?? '');
}

export const knownProps = new Set([...Object.keys(TAGS), 'anim', 'tags']);

export { num };
