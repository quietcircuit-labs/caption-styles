// Gets timed words out of whatever a transcription tool produces, and groups them into pages.

/** Give untimed text a natural speaking rhythm. */
export function timeWords(text, { start = 0.2, pace = 1 } = {}) {
  let at = start;
  return text.trim().split(/\s+/).map(word => {
    const long = (0.17 + 0.034 * Math.min(word.length, 9)) / pace;
    const spoken = { text: word, start: at, end: at + long };
    at += long + (/[.!?…]$/.test(word) ? 0.32 : /[,;:]$/.test(word) ? 0.14 : 0.03) / pace;
    return spoken;
  });
}

/** Share a cue's time between its words, longer words getting more of it. */
function splitCue(text, start, end) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const total = words.reduce((sum, w) => sum + w.length + 2, 0);
  let at = start;
  return words.map(word => {
    const from = at;
    at += (end - start) * (word.length + 2) / total;
    return { text: word, start: from, end: at };
  });
}

function parseCues(source) {
  const stamp = String.raw`(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})`;
  const line = new RegExp(`^\\s*${stamp}\\s*-->\\s*${stamp}`);
  const seconds = ([h = 0, m, s, ms]) => h * 3600 + m * 60 + +s + ms.padEnd(3, '0') / 1000;
  const words = [];
  for (const block of source.replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n');
    const at = lines.findIndex(l => line.test(l));
    if (at < 0) continue;
    const m = line.exec(lines[at]);
    const text = lines.slice(at + 1).join(' ').replace(/<[^>]*>|\{\\[^}]*\}/g, '');
    words.push(...splitCue(text, seconds(m.slice(1, 5)), seconds(m.slice(5, 9))));
  }
  return words;
}

// Every transcription tool nests its words differently, so look for anything shaped like a word.
function parseJson(node) {
  if (Array.isArray(node)) return node.flatMap(parseJson);
  if (!node || typeof node !== 'object') return [];
  if (node.words?.length) return parseJson(node.words);
  const text = node.punctuated_word ?? node.word ?? node.text;
  const start = node.start ?? node.offsets?.from;
  const end = node.end ?? node.offsets?.to;
  if (typeof text === 'string' && Number.isFinite(start) && Number.isFinite(end)) {
    return splitCue(text, start, end);
  }
  return Object.values(node).flatMap(parseJson);
}

/** Read .srt, .vtt, word-timed .json (Whisper and friends) or plain text. */
export function parseWords(source) {
  const text = source.replace(/^\uFEFF/, '').trim();
  if (!text) throw new Error('There are no words in that file.');
  let words;
  if (/^[[{]/.test(text)) {
    words = parseJson(JSON.parse(text));
    // Some tools count in milliseconds. No spoken word lasts 20 seconds, so this tells them apart.
    const lengths = words.map(w => w.end - w.start).sort((a, b) => a - b);
    if (lengths[lengths.length >> 1] > 20) {
      words = words.map(w => ({ ...w, start: w.start / 1000, end: w.end / 1000 }));
    }
  } else if (text.includes('-->')) {
    words = parseCues(text);
  } else {
    words = timeWords(text);
  }
  if (!words.length) throw new Error('No timed words found. Use an .srt, a .vtt or a word-timed .json file.');
  return words;
}

const tidy = (text, style) => {
  if (style.punctuation === 'drop') text = text.replace(/[.,;:]+$/, '') || text;
  if (style.case === 'upper') return text.toUpperCase();
  if (style.case === 'lower') return text.toLowerCase();
  return text;
};

/**
 * Group words into pages, the bits shown together. Breaks at sentence ends and pauses, and shares
 * words out evenly so a page is never left with one stray word.
 */
export function paginate(words, style) {
  const { perPage = 4, maxChars = 24, pause = 0.7, hold = 0.35 } = style;
  const clean = [...words]
    .sort((a, b) => a.start - b.start)
    .map(w => ({ text: w.text.trim(), start: Math.max(0, w.start), end: Math.max(w.end, w.start + 0.05) }))
    .filter(w => w.text);

  const phrases = [];
  clean.forEach((word, i) => {
    const last = clean[i - 1];
    if (!last || /[.!?…]["')\]]*$/.test(last.text) || word.start - last.end > pause) phrases.push([]);
    phrases.at(-1).push(word);
  });

  const groups = phrases.flatMap(phrase => {
    const fill = limit => {
      const out = [[]];
      let chars = 0;
      for (const word of phrase) {
        const page = out.at(-1);
        if (page.length && (page.length >= limit || chars + word.text.length > maxChars)) {
          out.push([]);
          chars = 0;
        }
        out.at(-1).push(word);
        chars += word.text.length + 1;
      }
      return out;
    };
    const best = fill(perPage).length;
    let limit = perPage;
    while (limit > 1 && fill(limit - 1).length === best) limit--;
    return fill(limit);
  });

  const pages = groups.map((group, index) => {
    const next = groups[index + 1]?.[0].start ?? Infinity;
    const start = group[0].start;
    let end = group.at(-1).end + hold;
    if (next - end < 0.2) end = next;
    return {
      index, start, end,
      words: group.map((w, i) => ({
        ...w, text: tidy(w.text, style), end: Math.min(w.end, end), until: group[i + 1]?.start ?? end,
      })),
    };
  });
  pages.forEach((page, i) => {
    page.text = page.words.map(w => w.text).join(' ');
    page.last = i === pages.length - 1;
  });
  return pages;
}
