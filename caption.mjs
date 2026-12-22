#!/usr/bin/env node
// Puts one of the styles on your words. Makes an .ass file, a finished video, or a see-through
// clip for a video editor.

import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { buildAss, parseWords, timeWords } from './lib/index.js';
import { copyFonts, loadFonts, loadStyle, run } from './lib/node.js';

const HELP = `
caption-styles <words> --style <name> [options]

  <words> is an .srt, .vtt or .txt file, or word timings in .json from Whisper or another transcriber.

  -s, --style <name>     the look, see --list (default: highlight-pill)
  -v, --video <file>     burn the captions into this video
      --overlay          make a see-through .mov for a video editor
  -o, --out <file>       where to save the result
  -t, --text <words>     type the words here instead of using a file
      --y <0 to 1>       how far down the captions sit (default: 0.7, or 0.74 if the video is not tall)
      --scale <number>   0.8 makes the captions smaller
      --size <WxH>       frame size when there is no video (default: 1080x1920)
  -l, --list             show every style
`;

async function main() {
  const { values: opt, positionals: [file] } = parseArgs({
    allowPositionals: true,
    options: {
      style: { type: 'string', short: 's' },
      video: { type: 'string', short: 'v' },
      overlay: { type: 'boolean' },
      out: { type: 'string', short: 'o' },
      text: { type: 'string', short: 't' },
      y: { type: 'string' },
      scale: { type: 'string' },
      size: { type: 'string' },
      list: { type: 'boolean', short: 'l' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (opt.list) return list();
  if (opt.help || !(file || opt.text)) return console.log(HELP);

  const style = await loadStyle(opt.style ?? 'highlight-pill');
  const words = opt.text ? timeWords(opt.text) : parseWords(await read(file));
  const video = opt.video && path.resolve(opt.video);
  const clip = video ? await probe(video) : frame(opt.size ?? '1080x1920');
  const look = {
    ...clip, fonts: await loadFonts(style),
    y: number(opt, 'y', 0, 1), scale: number(opt, 'scale', 0.2, 2),
  };

  const kind = opt.overlay ? 'mov' : video ? 'mp4' : 'ass';
  const from = path.parse(video ?? file ?? 'captions');
  const out = path.resolve(opt.out ?? path.join(from.dir, `${from.name}.${style.id}.${kind}`));
  if (out === video) throw new Error('That would replace your video. Pick another name for --out.');
  if (opt.overlay) await checkVersion();

  if (kind === 'ass') {
    await writeFile(out, buildAss(style, words, { ...look, embed: true }));
    console.log(`Saved ${out}\nThe fonts are inside it. To burn it into a video:\n  ffmpeg -i video.mp4 -vf "ass=${path.basename(out)}" captioned.mp4`);
    return;
  }

  // FFmpeg treats ":" and "\" in a filter as code, so work in a folder where every name is simple.
  const dir = await mkdtemp(path.join(os.tmpdir(), 'caption-styles-'));
  try {
    await copyFonts(style, path.join(dir, 'fonts'));
    await writeFile(path.join(dir, 'captions.ass'), buildAss(style, words, look));
    const length = clip.duration ?? Math.max(...words.map(w => w.end)) + 1.6;
    const args = opt.overlay ? overlay(clip, length) : burn(video, clip);
    await run('ffmpeg', ['-v', 'error', '-progress', 'pipe:1', '-y', ...args, out], { cwd: dir, watch: progress(length) });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
  console.log(`Saved ${out}`);
}

const DRAW = 'ass=captions.ass:fontsdir=fonts';

const burn = (video, { audio }) => [
  '-i', video, '-map', '0:v:0', '-map', '0:a:0?',
  '-vf', `crop=trunc(iw/2)*2:trunc(ih/2)*2,${DRAW}`, // H.264 needs even sizes
  '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-pix_fmt', 'yuv420p',
  ...audio === 'aac' ? ['-c:a', 'copy'] : ['-c:a', 'aac', '-b:a', '192k'],
  '-movflags', '+faststart',
];

// FFmpeg's own transparent mode makes glows and tinted boxes too faint. So draw the captions once on
// black and once on white: the closer the two pictures are at a pixel, the more solid that pixel is.
function overlay({ width, height, fps }, length) {
  const on = color => `color=${color}:s=${width}x${height}:r=${fps}:d=${length},format=gbrp,${DRAW}`;
  return [
    '-filter_complex', [
      `${on('black')},split[black][copy]`,
      `${on('white')}[white]`,
      '[white][copy]blend=all_mode=difference,negate,extractplanes=g[solid]',
      '[black][solid]mergeplanes=map0s=0:map0p=0:map1s=0:map1p=1:map2s=0:map2p=2:map3s=1:map3p=0:format=gbrap,'
        + 'unpremultiply=inplace=1,scale=out_color_matrix=bt709:out_range=tv,format=yuva444p10le[out]',
    ].join(';'),
    '-map', '[out]', '-c:v', 'prores_ks', '-profile:v', '4444', '-q:v', '8',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  ];
}

// Until version 7, FFmpeg wrote see-through ProRes with a mistake in it, and Mac editors show those clips as solid black.
async function checkVersion() {
  const [, version] = /^ffmpeg version n?(\d+)/.exec(await run('ffmpeg', ['-version'])) ?? [];
  if (version < 7) throw new Error(`--overlay needs FFmpeg 7 or newer, and this is version ${version}.`);
}

const read = file => readFile(file, 'utf8').catch(error => {
  throw new Error(error.code === 'ENOENT' ? `There is no file called ${file}` : `Could not read ${file}: ${error.message}`);
});

async function probe(file) {
  const { streams, format } = JSON.parse(await run('ffprobe', [
    '-v', 'error', '-of', 'json', '-show_entries',
    'stream=codec_type,codec_name,width,height,avg_frame_rate:stream_side_data=rotation:format=duration', file,
  ]));
  const video = streams.find(s => s.codec_type === 'video');
  if (!video) throw new Error(`There is no video in ${file}`);
  // Phones film sideways and leave a note to turn the picture. FFmpeg does that, so the size turns too.
  const turned = video.side_data_list?.some(data => Math.abs(data.rotation) % 180 === 90);
  const [frames, seconds] = video.avg_frame_rate.split('/');
  const fps = frames / seconds;
  return {
    width: turned ? video.height : video.width,
    height: turned ? video.width : video.height,
    fps: fps >= 12 && fps <= 60 ? fps : 30,
    duration: +format.duration || undefined,
    audio: streams.find(s => s.codec_type === 'audio')?.codec_name,
  };
}

function frame(size) {
  const [, width, height] = /^(\d+)x(\d+)$/i.exec(size) ?? [];
  if (!(width >= 16 && height >= 16)) throw new Error('--size should look like 1080x1920.');
  return { width: +width, height: +height, fps: 30 };
}

function number(opt, name, min, max) {
  if (opt[name] === undefined) return undefined;
  const value = Number(opt[name]);
  if (!(value >= min && value <= max)) throw new Error(`--${name} should be a number from ${min} to ${max}.`);
  return value;
}

function progress(length) {
  if (!process.stderr.isTTY) return undefined;
  return text => {
    const at = text.match(/out_time_us=\d+/g)?.at(-1).slice(12);
    if (at) process.stderr.write(`\r${Math.min(100, Math.round(at / 1e4 / length))}% `);
    if (text.includes('progress=end')) process.stderr.write('\r     \r');
  };
}

async function list() {
  const { default: styles } = await import('./styles/index.js');
  let group;
  for (const [id, style] of Object.entries(styles)) {
    if (style.group !== group) console.log(`\n${group = style.group}`);
    console.log(`  ${id.padEnd(16)} ${style.about}`);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
