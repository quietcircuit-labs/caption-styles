// Reads the handful of TrueType tables needed to measure text the way libass lays it out.
// Works in Node and in the browser.

export class Font {
  #attachment;

  constructor(data) {
    const bytes = this.bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    const view = this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const tables = this.tables = {};
    for (let i = 0, n = view.getUint16(4); i < n; i++) {
      const at = 12 + i * 16;
      tables[String.fromCharCode(...bytes.subarray(at, at + 4))] = view.getUint32(at + 8);
    }

    this.unitsPerEm = view.getUint16(tables.head + 18);
    this.longLoca = view.getInt16(tables.head + 50) === 1;
    this.metricCount = view.getUint16(tables.hhea + 34);

    // libass sizes a font by its Windows ascent + descent, not by its em square.
    const os2 = tables['OS/2'];
    this.ascent = view.getUint16(os2 + 74);
    this.descent = view.getUint16(os2 + 76);
    if (!this.ascent && !this.descent) {
      this.ascent = view.getInt16(tables.hhea + 4);
      this.descent = -view.getInt16(tables.hhea + 6);
    }

    this.cmap = this.#findCmap();
    this.capHeight = this.glyphBox('H')?.yMax
      || (view.getUint16(os2) >= 2 && view.getInt16(os2 + 88))
      || this.unitsPerEm * 0.7;
    this.family = this.#name(1);
    this.fullName = this.#name(4);
  }

  /** The whole font as text, for the [Fonts] part of an .ass file. */
  get attachment() {
    return this.#attachment ??= `fontname: ${this.fullName.replace(/\s+/g, '-')}.ttf\n${pack(this.bytes)}`;
  }

  /** Convert a CSS-like size (em, in pixels) to the Fontsize an .ass file needs. */
  assSize(em) {
    return em * (this.ascent + this.descent) / this.unitsPerEm;
  }

  /** Width of a string in pixels at the given em size. */
  measure(text, em, spacing = 0) {
    let units = 0;
    let count = 0;
    for (const ch of text) { units += this.advance(ch); count++; }
    return units * em / this.unitsPerEm + spacing * count;
  }

  /** Distance from the middle of the line box down to the middle of a capital letter. */
  capOffset(em) {
    return (this.ascent - this.descent - this.capHeight) / 2 * em / this.unitsPerEm;
  }

  has(ch) {
    return this.glyph(ch) !== 0;
  }

  advance(ch) {
    const id = Math.min(this.glyph(ch), this.metricCount - 1);
    return this.view.getUint16(this.tables.hmtx + id * 4);
  }

  /** Outline bounds of one character in font units, or null when it has no outline. */
  glyphBox(ch) {
    const { glyf, loca } = this.tables;
    if (!glyf) return null;
    const { view } = this;
    const id = this.glyph(ch);
    const offset = i => this.longLoca ? view.getUint32(loca + i * 4) : view.getUint16(loca + i * 2) * 2;
    if (offset(id) === offset(id + 1)) return null;
    const at = glyf + offset(id);
    return {
      xMin: view.getInt16(at + 2), yMin: view.getInt16(at + 4),
      xMax: view.getInt16(at + 6), yMax: view.getInt16(at + 8),
    };
  }

  glyph(ch) {
    const code = ch.codePointAt(0);
    const { view, cmap } = this;
    if (cmap.format === 12) {
      for (let i = 0, n = view.getUint32(cmap.at + 12); i < n; i++) {
        const g = cmap.at + 16 + i * 12;
        const start = view.getUint32(g);
        if (code >= start && code <= view.getUint32(g + 4)) return view.getUint32(g + 8) + code - start;
      }
      return 0;
    }
    const size = view.getUint16(cmap.at + 6);
    const ends = cmap.at + 14;
    const starts = ends + size + 2;
    for (let i = 0; i < size; i += 2) {
      if (code > view.getUint16(ends + i)) continue;
      const start = view.getUint16(starts + i);
      if (code < start) return 0;
      const delta = view.getUint16(starts + size + i);
      const rangeAt = starts + size * 2 + i;
      const range = view.getUint16(rangeAt);
      if (!range) return (code + delta) & 0xffff;
      const id = view.getUint16(rangeAt + range + (code - start) * 2);
      return id && (id + delta) & 0xffff;
    }
    return 0;
  }

  #findCmap() {
    const { view, tables } = this;
    let best;
    for (let i = 0, n = view.getUint16(tables.cmap + 2); i < n; i++) {
      const at = tables.cmap + view.getUint32(tables.cmap + 8 + i * 8);
      const platform = view.getUint16(tables.cmap + 4 + i * 8);
      const format = view.getUint16(at);
      if (platform === 1 || (format !== 4 && format !== 12)) continue;
      if (!best || format > best.format) best = { at, format };
    }
    if (!best) throw new Error('This font has no Unicode character map.');
    return best;
  }

  #name(id) {
    const { view, tables } = this;
    const count = view.getUint16(tables.name + 2);
    const strings = tables.name + view.getUint16(tables.name + 4);
    for (let i = 0; i < count; i++) {
      const at = tables.name + 6 + i * 12;
      if (view.getUint16(at) !== 3 || view.getUint16(at + 6) !== id) continue;
      let text = '';
      for (let j = 0; j < view.getUint16(at + 8); j += 2) {
        text += String.fromCharCode(view.getUint16(strings + view.getUint16(at + 10) + j));
      }
      return text;
    }
    return '';
  }
}

// An .ass file stores every 3 bytes as 4 printable characters, 80 to a line.
function pack(bytes) {
  const lines = [];
  for (let at = 0; at < bytes.length; at += 60) {
    const codes = [];
    for (let i = at; i < Math.min(at + 60, bytes.length); i += 3) {
      const [a, b = 0, c = 0] = bytes.subarray(i, i + 3);
      codes.push(a >> 2, (a & 3) << 4 | b >> 4, (b & 15) << 2 | c >> 6, c & 63);
    }
    const left = bytes.length - at;
    if (left < 60 && left % 3) codes.length -= 3 - left % 3;
    lines.push(String.fromCharCode(...codes.map(code => code + 33)));
  }
  return lines.join('\n');
}
