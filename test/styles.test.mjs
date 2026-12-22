// Every style has to survive real transcripts, not just its own sample line.
// Check one style while you work on it:  STYLE=neon-sign node --test test/styles.test.mjs

import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { buildAss, fontsFor, paginate, timeWords } from '../lib/index.js';
import { fontLibrary, loadFonts, loadStyle, root, styleIds } from '../lib/node.js';

const GROUPS = ['Everyday', 'Loud', 'Effects', 'Retro', 'Playful', 'Cinematic'];
const only = process.env.STYLE?.split(',');
const ids = (await styleIds()).filter(id => !only || only.includes(id));

const at = (text, start, end) => ({ text, start, end });
const INPUTS = {
  'one word': [at('Hi', 0.5, 0.8)],
  'one letter': [at('I', 0, 0.12)],
  'a very long word': [at('Donaudampfschifffahrtsgesellschaft', 0, 1.2)],
  'very fast speech': 'so I said wait what do you even mean by that'.split(' ').map((w, i) => at(w, i * 0.06, i * 0.06 + 0.05)),
  'overlapping times': [at('one', 0, 0.9), at('two', 0.5, 1.4), at('three', 0.5, 1.6)],
  'a long pause': [at('wait', 0, 0.3), at('for', 0.3, 0.5), at('it', 9, 9.4)],
  'symbols that could break a file': [at('{\\b1}', 0, 0.4), at('50%', 0.4, 0.8), at('C:\\new', 0.8, 1.2), at('"yes,', 1.2, 1.5), at('<ok>', 1.5, 1.9)],
  'accents': timeWords('Señor, où est l’été à Zürich?'),
  'a letter no font has': [at('hi', 0, 0.3), at('😀', 0.3, 0.6), at('漢字', 0.6, 1)],
  'a paragraph': timeWords('This is what a normal minute of talking looks like. It has short words, unbelievably long ones, and numbers like 1,250! Does it still fit?'),
};

const seconds = stamp => stamp.split(':').reduce((sum, part) => sum * 60 + +part, 0);

function parse(ass) {
  return ass.split('\n').filter(l => l.startsWith('Dialogue:')).map(line => {
    const [layer, from, to, , , , , , , ...rest] = line.slice(10).split(',');
    return { layer: +layer, from: seconds(from), to: seconds(to), text: rest.join(',') };
  });
}

const FULL = { fonts: null, width: 1080, height: 1920 };

for (const id of ids) {
  test(id, async t => {
    const style = await loadStyle(id);
    const fonts = await loadFonts(style);
    const build = (words, options) => buildAss(style, words, { ...FULL, fonts, ...options });

    await t.test('is described', () => {
      for (const key of ['name', 'group', 'about', 'sample', 'scene', 'base']) assert.ok(style[key], `missing ${key}`);
      assert.ok(GROUPS.includes(style.group), `unknown group ${style.group}`);
      assert.match(style.about, /^[A-Z].{10,75}\.$/, 'about should be one short sentence');
      assert.ok(existsSync(path.join(root, 'tools', 'scenes', style.scene + '.jpg')), `no scene called ${style.scene}`);
      const length = paginate(timeWords(style.sample, { pace: style.pace }), style).at(-1).end;
      assert.ok(length > 1.8 && length < 5, `the sample runs ${length.toFixed(1)}s, aim for 2 to 5`);
    });

    await t.test('gives the same file every time', () => {
      assert.equal(build(timeWords(style.sample)), build(timeWords(style.sample)));
    });

    for (const [label, words] of Object.entries(INPUTS)) {
      await t.test(label, () => {
        const ass = build(words);
        const events = parse(ass);
        const end = Math.max(...words.map(w => w.end));
        assert.ok(events.length, 'drew nothing');
        assert.doesNotMatch(ass, /NaN|undefined|Infinity|\[object/);
        for (const e of events) {
          assert.ok(e.to > e.from, `an event ends before it starts: ${e.from} to ${e.to}`);
          assert.ok(e.from >= Math.min(...words.map(w => w.start)) - 0.35, 'something shows long before it is spoken');
          assert.ok(e.to <= end + 1.6, `something is still on screen ${(e.to - end).toFixed(1)}s after the last word`);
          const outside = e.text.replace(/\\[{}]/g, '').replace(/\{[^{}]*\}/g, '');
          assert.ok(!/[{}]/.test(outside), 'unbalanced braces');
        }
        const perSecond = events.length / (end + 1);
        assert.ok(perSecond < 1500, `${Math.round(perSecond)} events a second is too heavy`);
      });
    }

    await t.test('shows every word', () => {
      const words = timeWords('Never skip quick brown foxes');
      const drawn = parse(build(words)).map(e => e.text.includes('\\p1') ? '' : e.text.replace(/\{[^}]*\}/g, '')).join('').toLowerCase();
      const letters = new Set(drawn);
      for (const ch of 'neverskipquickbrownfoxes') assert.ok(letters.has(ch), `the letter "${ch}" never appears`);
    });

    await t.test('works in landscape', () => {
      const ass = build(timeWords(style.sample), { width: 1920, height: 1080 });
      assert.match(ass, /PlayResX: 2400\nPlayResY: 1350/);
    });
  });
}

test('every bundled font is used and licensed', { skip: only && 'checking one style' }, async () => {
  const used = new Set();
  for (const id of ids) fontsFor(await loadStyle(id)).forEach(name => used.add(name));
  for (const [name, { file }] of await fontLibrary()) {
    assert.ok(used.has(name), `${file} is not used by any style`);
    const family = file.split('-')[0];
    assert.ok(['OFL', 'LICENSE'].some(l => existsSync(path.join(root, 'fonts', 'licenses', `${family}-${l}.txt`))), `${family} has no licence file`);
  }
});
