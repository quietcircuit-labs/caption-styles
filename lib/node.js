// The parts that touch the disk: loading styles and fonts, and running FFmpeg.

import { spawn } from 'node:child_process';
import { copyFile, mkdir, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fontsFor } from './engine.js';
import { Font } from './font.js';

export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const fontDir = path.join(root, 'fonts');

/** The name an .ass file should use for a font: its full name, minus a trailing "Regular". */
export const fontName = font => font.fullName.replace(/ Regular$/, '');

let library;
/** Map of font name to { file, font } for everything in fonts/. */
export function fontLibrary() {
  return library ??= (async () => {
    const files = (await readdir(fontDir)).filter(f => /\.(ttf|otf)$/i.test(f)).sort();
    const entries = await Promise.all(files.map(async file => {
      const font = new Font(await readFile(path.join(fontDir, file)));
      return [fontName(font), { file, font }];
    }));
    return new Map(entries);
  })();
}

/** The fonts one style needs, ready for buildAss. */
export async function loadFonts(style) {
  const all = await fontLibrary();
  return new Map(fontsFor(style).map(name => {
    const found = all.get(name);
    if (!found) throw new Error(`"${style.name}" needs the font "${name}", which is not in fonts/. Available: ${[...all.keys()].join(', ')}`);
    return [name, found.font];
  }));
}

/** Copy a style's font files somewhere FFmpeg can find them. */
export async function copyFonts(style, dir) {
  const all = await fontLibrary();
  await mkdir(dir, { recursive: true });
  await Promise.all(fontsFor(style).map(name => {
    const { file } = all.get(name);
    return copyFile(path.join(fontDir, file), path.join(dir, file));
  }));
}

export async function styleIds() {
  return (await readdir(path.join(root, 'styles')))
    .filter(f => f.endsWith('.js') && f !== 'index.js')
    .map(f => f.slice(0, -3)).sort();
}

export async function loadStyle(id) {
  const ids = await styleIds();
  if (!ids.includes(id)) {
    const near = ids.filter(other => other.split('-').some(part => part.length > 2 && id.includes(part)));
    throw new Error(`There is no style called "${id}". ${near.length ? `Did you mean ${near.join(' or ')}? ` : ''}See them all with --list.`);
  }
  const { default: style } = await import(pathToFileURL(path.join(root, 'styles', id + '.js')));
  return { id, ...style };
}

const NO_LIBASS = `This FFmpeg was built without libass, the part that draws captions.
On a Mac, install the full version and put it first on your PATH:
  brew install ffmpeg-full
  export PATH="$(brew --prefix ffmpeg-full)/bin:$PATH"
On Windows or Linux, get a full build from https://ffmpeg.org/download.html`;

/**
 * Run ffmpeg or ffprobe and return what it prints. `input` is piped in, and `watch` is given the
 * output as it arrives.
 * Set the FFMPEG environment variable to use one that is not on your PATH.
 */
export function run(tool, args, { cwd, input, watch } = {}) {
  const ffmpeg = process.env.FFMPEG || 'ffmpeg';
  const command = tool === 'ffprobe' ? ffmpeg.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1') : ffmpeg;
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, windowsHide: true, stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'] });
    const out = [], err = [];
    child.stdout.on('data', d => { out.push(d); watch?.(String(d)); });
    child.stderr.on('data', d => err.push(d));
    child.on('error', e => reject(e.code === 'ENOENT'
      ? new Error(`Could not find ${command}. Install FFmpeg, or set the FFMPEG environment variable to its full path.`)
      : e));
    child.stdin?.on('error', () => {}); // it stopped reading early, and its own message says why
    child.stdin?.end(input);
    child.on('close', code => {
      if (!code) return resolve(Buffer.concat(out));
      const log = Buffer.concat(err).toString().trim();
      reject(new Error(/No such filter: '?ass\b/.test(log) ? NO_LIBASS : `${tool} failed:\n${log.split('\n').slice(-12).join('\n')}`));
    });
  });
}

/** Do async work on a list, a few at a time. */
export async function parallel(items, limit, work) {
  const queue = [...items.entries()];
  const results = [];
  await Promise.all(Array.from({ length: Math.min(limit, queue.length) }, async () => {
    for (let next; next = queue.shift();) results[next[0]] = await work(next[1], next[0]);
  }));
  return results;
}
