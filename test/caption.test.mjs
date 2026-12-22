// Runs the command-line tool for real, on tiny videos made by FFmpeg.

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { copyFonts, loadStyle, root, run } from '../lib/node.js';

const skip = await run('ffmpeg', ['-version']).then(() => false, error => error.message);
let dir;
before(async () => { dir = await mkdtemp(path.join(os.tmpdir(), "caption test's ")); });
after(() => rm(dir, { recursive: true, force: true }));

const caption = (...args) => new Promise(resolve => {
  execFile(process.execPath, [path.join(root, 'caption.mjs'), ...args], { cwd: dir }, (error, out, err) => resolve({ ok: !error, out, err }));
});
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args], { cwd: dir });
const clip = (name, size, ...extra) => ffmpeg('-f', 'lavfi', '-i', `testsrc2=s=${size}:r=15:d=1`, '-f', 'lavfi', '-i', 'sine=d=1', '-pix_fmt', 'yuv420p', ...extra, name);

async function look(name) {
  const json = JSON.parse(await run('ffprobe', ['-v', 'error', '-of', 'json', '-show_entries', 'stream=codec_type,codec_name,width,height,pix_fmt', path.join(dir, name)]));
  const [video, audio] = ['video', 'audio'].map(type => json.streams.find(s => s.codec_type === type));
  return { size: `${video.width}x${video.height}`, video: video.codec_name, format: video.pix_fmt, audio: audio?.codec_name };
}

/** One frame as raw pixels, 4 bytes each. */
const pixels = (name, at = 0.6) => ffmpeg('-ss', String(at), '-i', name, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-');

test('says what went wrong in plain words', async () => {
  for (const [args, message] of [
    [['nope.srt'], /There is no file called nope\.srt/],
    [['--text', 'hi', '--style', 'neon'], /Did you mean neon-sign\?/],
    [['--text', 'hi', '--y', '7'], /--y should be a number from 0 to 1/],
    [['--text', 'hi', '--scale', '1.5'], /would not fit/],
    [['--text', 'hi', '--size', 'big'], /--size should look like/],
  ]) {
    const { ok, err } = await caption(...args);
    assert.equal(ok, false);
    assert.match(err, message);
    assert.doesNotMatch(err, /\n\s+at /, 'a stack trace is not an explanation');
  }
});

test('--list and --help', async () => {
  const [list, help] = await Promise.all([caption('--list'), caption('--help')]);
  assert.match(list.out, /neon-sign\s+\S/);
  assert.match(help.out, /--overlay/);
});

test('saves an .ass file next to the words', async () => {
  await writeFile(path.join(dir, 'talk.srt'), '1\n00:00:00,000 --> 00:00:01,000\nHello world\n');
  const { ok, err } = await caption('talk.srt', '--style', 'nightmare', '--size', '1280x720');
  assert.ok(ok, err);
  const ass = await readFile(path.join(dir, 'talk.nightmare.ass'), 'utf8');
  assert.match(ass, /PlayResX: 2400\nPlayResY: 1350/);
  assert.match(ass, /\n\[Fonts\]\nfontname: /);
});

test('the fonts inside an .ass file are enough on their own', { skip }, async () => {
  assert.ok((await caption('--text', 'Hello world', '--style', 'nightmare', '-o', 'solo.ass')).ok);
  await copyFonts(await loadStyle('nightmare'), path.join(dir, 'fonts'));
  const draw = filter => ffmpeg('-f', 'lavfi', '-i', 'color=gray:s=180x320:r=5:d=1', '-vf', filter, '-f', 'md5', '-');
  const [alone, withFolder] = await Promise.all([draw('ass=solo.ass'), draw('ass=solo.ass:fontsdir=fonts')]);
  assert.deepEqual(alone, withFolder);
  await writeFile(path.join(dir, 'bare.ass'), (await readFile(path.join(dir, 'solo.ass'), 'utf8')).split('\n[Fonts]')[0]);
  assert.notDeepEqual(await draw('ass=bare.ass'), withFolder, 'the font is installed on this computer, so this test proves nothing');
});

test('burns captions into a video and keeps its sound', { skip }, async () => {
  await clip('tall.mp4', '180x320');
  const { ok, err } = await caption('--text', 'Hello world', '--style', 'big-pop', '--video', 'tall.mp4');
  assert.ok(ok, err);
  assert.deepEqual(await look('tall.big-pop.mp4'), { size: '180x320', video: 'h264', format: 'yuv420p', audio: 'aac' });
  const [plain, captioned] = await Promise.all([pixels('tall.mp4'), pixels('tall.big-pop.mp4')]);
  const changed = (from, to) => {
    let sum = 0;
    for (let i = 180 * 4 * from; i < 180 * 4 * to; i++) sum += Math.abs(plain[i] - captioned[i]) > 60;
    return sum;
  };
  assert.ok(changed(200, 250) > 500, 'there are no captions');
  assert.equal(changed(0, 100), 0, 'the rest of the picture changed');
});

test('handles sideways phone videos, odd sizes and other sound formats', { skip }, async () => {
  await clip('wide.mp4', '320x180');
  await Promise.all([
    ffmpeg('-display_rotation:v:0', '90', '-i', 'wide.mp4', '-c', 'copy', 'phone.mp4'),
    clip('odd.mkv', '181x321', '-c:v', 'ffv1', '-pix_fmt', 'yuv444p', '-c:a', 'pcm_s16le'),
  ]);
  const results = await Promise.all(['phone.mp4', 'odd.mkv'].map(name => caption('--text', 'Hello', '--video', name)));
  results.forEach(({ ok, err }) => assert.ok(ok, err));
  const [phone, odd] = await Promise.all([look('phone.highlight-pill.mp4'), look('odd.highlight-pill.mp4')]);
  assert.equal(phone.size, '180x320');
  assert.deepEqual([odd.size, odd.audio], ['180x320', 'aac']);
});

test('--overlay is see-through around the captions and solid inside them', { skip }, async () => {
  const { ok, err } = await caption('--text', 'Hello world', '--style', 'block-3d', '--overlay', '--size', '180x320', '-o', 'over.mov');
  assert.ok(ok, err);
  const { video, format } = await look('over.mov');
  assert.equal(video, 'prores');
  assert.match(format, /^yuva444p/);
  const raw = await pixels('over.mov');
  const alpha = (x, y) => raw[(y * 180 + x) * 4 + 3];
  assert.deepEqual([alpha(2, 2), alpha(177, 2), alpha(90, 60)], [0, 0, 0]);
  let solid = 0;
  for (let i = 3; i < raw.length; i += 4) solid += raw[i] > 250;
  assert.ok(solid > 800, `only ${solid} solid pixels`);
});

test('never writes over the video it was given', { skip }, async () => {
  await clip('keep.mp4', '64x64');
  const { size } = await stat(path.join(dir, 'keep.mp4'));
  const { ok, err } = await caption('--text', 'hi', '--video', 'keep.mp4', '--out', './keep.mp4');
  assert.equal(ok, false);
  assert.match(err, /replace your video/);
  assert.equal((await stat(path.join(dir, 'keep.mp4'))).size, size);
});
