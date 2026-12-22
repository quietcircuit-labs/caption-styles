// Renders the two pictures that introduce the project. Everything in them is drawn by the styles.
//
//   node tools/hero.mjs            previews/hero.webp, the banner in the README
//                                  previews/social.jpg, the card shown when someone shares the link
//   node tools/hero.mjs --card     just the card
//   node tools/hero.mjs --sheet    a PNG of the banner's frames in .cache/

import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { paginate, render, timeWords } from '../lib/index.js';
import { loadFonts, loadStyle, root, run } from '../lib/node.js';

const BANNER = [
  ['big-pop', 'night', '50 caption styles'],
  ['neon-sign', 'neon', 'for short videos'],
  ['ransom-note', 'concrete', 'one file each'],
  ['caution-tape', 'studio', 'no watermark'],
  ['terminal', 'space', 'just ffmpeg'],
  ['on-fire', 'ember', 'go pick one'],
];
// Clockwise around the title, from the top left.
const CARD = 'neon-sign comic-bang ransom-note on-fire water-fill gold-foil speech-bubble terminal echo word-stack bubblegum synthwave'.split(' ');
const FPS = 25;

const work = path.join(root, '.cache', 'hero');
const save = name => path.join(root, 'previews', name);
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args], { cwd: work });
let count = 0;

/** Prepare one line of text on a background. Returns the FFmpeg input and the filter that draws it. */
async function shot(id, scene, text, { width, height, room, perPage, pace }) {
  const style = await loadStyle(id);
  if (perPage) Object.assign(style, { perPage, maxChars: 99 });
  const words = timeWords(text ?? style.sample, { start: 0.12, pace: pace ?? style.pace });
  const [page] = paginate(words, style);
  const name = `${count++}.ass`;
  await writeFile(path.join(work, name), render(style, words, {
    fonts: await loadFonts(style), embed: true, width: width * room, height: height * room, y: 0.5, fps: FPS,
  }));
  return {
    page,
    input: seconds => ['-loop', '1', '-framerate', String(FPS), '-t', seconds.toFixed(2), '-i', path.join(root, 'tools', 'scenes', `${scene ?? style.scene}.jpg`)],
    draw: `scale=${width}:-1,crop=${width}:${height},setsar=1,format=rgb24,ass=${name}`,
  };
}

async function banner() {
  const shots = await Promise.all(BANNER.map(line => shot(...line, { width: 1080, height: 432, room: 4 / 3, perPage: 9, pace: 0.9 })));
  const lengths = shots.map(({ page }) => page.end + 0.3);
  const total = lengths.reduce((a, b) => a + b);
  const inputs = shots.flatMap(({ input }, i) => input(lengths[i]));
  const joined = `${shots.map(({ draw }, i) => `[${i}]${draw}[s${i}];`).join('')}${shots.map((_, i) => `[s${i}]`).join('')}concat=n=${shots.length}`;

  if (process.argv.includes('--sheet')) {
    const file = path.join(root, '.cache', 'hero.png');
    await ffmpeg(...inputs, '-filter_complex', `${joined},fps=${24 / total},scale=540:-1,tile=4x6:padding=4`, '-frames:v', '1', '-update', '1', file);
    return file;
  }
  // Open on the finished first line. Some people only ever see the first frame.
  const cut = Math.round((shots[0].page.words.at(-1).start + 0.45) * FPS);
  await ffmpeg(...inputs, '-filter_complex', `${joined},split[a][b];`
    + `[a]trim=start_frame=${cut},setpts=PTS-STARTPTS[late];[b]trim=end_frame=${cut}[early];[late][early]concat`,
  '-c:v', 'libwebp_anim', '-loop', '0', '-q:v', '70', '-compression_level', '5', '-an', save('hero.webp'));
  return `${total.toFixed(1)}s  ${((await stat(save('hero.webp'))).size / 1048576).toFixed(1)} MB  ${save('hero.webp')}`;
}

async function card() {
  const spots = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1]];
  const shots = await Promise.all([
    shot('big-pop', 'night', '50 caption styles', { width: 640, height: 320, room: 1.35, perPage: 9 }),
    ...CARD.map(id => shot(id, undefined, undefined, { width: 320, height: 160, room: 3.4, pace: 0.6 })),
  ]);
  const inputs = [], filters = [];
  shots.forEach(({ page, input, draw }, i) => {
    const at = (page.words.at(-1).start + page.end) / 2;
    inputs.push(...input(at + 0.2));
    filters.push(`[${i}]${draw},trim=start=${at.toFixed(2)},setpts=PTS-STARTPTS[s${i}];`);
  });
  const places = ['320_160', ...spots.map(([x, y]) => `${x * 320}_${y * 160}`)];
  await ffmpeg(...inputs, '-filter_complex', `${filters.join('')}${shots.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${shots.length}:layout=${places.join('|')}`,
    '-frames:v', '1', '-update', '1', '-q:v', '2', save('social.jpg'));
  return save('social.jpg');
}

await mkdir(work, { recursive: true });
try {
  const jobs = process.argv.includes('--sheet') ? [banner()] : process.argv.includes('--card') ? [card()] : [banner(), card()];
  for (const line of await Promise.all(jobs)) console.log(line);
} finally {
  await rm(work, { recursive: true, force: true });
}
