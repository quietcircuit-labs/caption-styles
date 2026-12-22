// Transcripts come in many shapes. All of these should end up as the same list of timed words.

import assert from 'node:assert/strict';
import test from 'node:test';
import { paginate, parseWords, timeWords } from '../lib/index.js';

const short = words => words.map(w => [w.text, +w.start.toFixed(2), +w.end.toFixed(2)]);
const reads = (source, expected) => assert.deepEqual(short(parseWords(typeof source === 'string' ? source : JSON.stringify(source))), expected);
const HELLO = [['Hello', 0.5, 0.9], ['world.', 1, 1.4]];

test('.srt, with tags, line breaks and Windows line endings', () => {
  const words = parseWords('\uFEFF1\r\n00:00:01,000 --> 00:00:03,000\r\n{\\an8}<i>One two</i>\r\nthree\r\n\r\n2\r\n01:00:04,500 --> 01:00:05,000\r\nfour\r\n');
  assert.deepEqual(words.map(w => w.text), ['One', 'two', 'three', 'four']);
  assert.equal(words[0].start, 1);
  assert.equal(+words[2].end.toFixed(3), 3);
  assert.equal(words[3].start, 3604.5);
  words.slice(1, 3).forEach((w, i) => assert.equal(w.start, words[i].end));
});

test('.vtt, with a header, settings and no hours', () => {
  reads('WEBVTT\nKind: captions\n\nintro\n00:00.500 --> 00:00.900 align:start position:0%\nHello\n\n00:01.000 --> 00:01.400\n<v Sam>world.</v>\n', HELLO);
});

test('Whisper', () => {
  reads({
    text: ' Hello world.', language: 'en',
    segments: [{
      id: 0, start: 0.5, end: 1.4, text: ' Hello world.', tokens: [50364],
      words: [{ word: ' Hello', start: 0.5, end: 0.9, probability: 0.9 }, { word: ' world.', start: 1, end: 1.4, probability: 0.8 }],
    }],
  }, HELLO);
});

test('Whisper without word timings shares out each sentence', () => {
  const words = parseWords(JSON.stringify({ text: 'a bb', segments: [{ start: 1, end: 2, text: ' a bb' }] }));
  assert.deepEqual(words.map(w => w.text), ['a', 'bb']);
  assert.deepEqual([words[0].start, words[1].end], [1, 2]);
});

test('whisper.cpp, in milliseconds', () => {
  reads({
    model: { type: 'base' }, result: { language: 'en' },
    transcription: [
      { timestamps: { from: '00:00:00,000', to: '00:00:00,000' }, offsets: { from: 0, to: 0 }, text: '' },
      { timestamps: { from: '00:00:00,500', to: '00:00:00,900' }, offsets: { from: 500, to: 900 }, text: ' Hello' },
      { timestamps: { from: '00:00:01,000', to: '00:00:01,400' }, offsets: { from: 1000, to: 1400 }, text: ' world.' },
    ],
  }, HELLO);
});

test('Deepgram, AssemblyAI and ElevenLabs', () => {
  reads({
    metadata: { duration: 2 },
    results: { channels: [{ alternatives: [{ transcript: 'Hello world.', words: [
      { word: 'hello', punctuated_word: 'Hello', start: 0.5, end: 0.9 }, { word: 'world', punctuated_word: 'world.', start: 1, end: 1.4 },
    ] }] }] },
  }, HELLO);
  reads({ text: 'Hello world.', words: [{ text: 'Hello', start: 500, end: 900 }, { text: 'world.', start: 1000, end: 1400 }] }, HELLO);
  reads({ text: 'Hello world.', words: [
    { text: 'Hello', start: 0.5, end: 0.9, type: 'word' }, { text: ' ', start: 0.9, end: 1, type: 'spacing' }, { text: 'world.', start: 1, end: 1.4, type: 'word' },
  ] }, HELLO);
});

test('a plain list of words', () => {
  reads([{ text: 'Hello', start: 0.5, end: 0.9 }, { text: 'world.', start: 1, end: 1.4 }], HELLO);
});

test('plain text gets a natural pace', () => {
  const words = parseWords('Hi there. A considerably longer word');
  assert.equal(words.length, 6);
  words.slice(1).forEach((w, i) => assert.ok(w.start >= words[i].end, 'words overlap'));
  const length = w => w.end - w.start;
  assert.ok(length(words[3]) > length(words[2]), 'long words should take longer');
  assert.ok(words[2].start - words[1].end > words[1].start - words[0].end, 'a full stop should leave a pause');
});

test('files without words say so', () => {
  assert.throws(() => parseWords('  \n'), /no words/);
  assert.throws(() => parseWords('{"text":"hi"}'), /No timed words/);
  assert.throws(() => parseWords('1\n00:00:01,000 --> 00:00:02,000\n\n'), /No timed words/);
});

test('pages follow sentences and never leave a stray word', () => {
  const pages = paginate(timeWords('one two three four five. six'), { perPage: 4, maxChars: 40 });
  assert.deepEqual(pages.map(p => p.text), ['one two three', 'four five.', 'six']);
  pages.slice(1).forEach((page, i) => assert.ok(page.start >= pages[i].end, 'pages overlap'));
  assert.equal(pages.at(-1).last, true);
});
