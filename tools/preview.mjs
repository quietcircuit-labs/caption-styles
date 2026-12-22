// Renders the previews with real FFmpeg, so they show exactly what a style looks like in a video.
//
//   node tools/preview.mjs                 every style, to previews/<id>.webp
//   node tools/preview.mjs neon-sign       just one (or several)
//   node tools/preview.mjs neon-sign --sheet   a PNG of 12 frames in .cache/, handy while designing

import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { paginate, render, timeWords } from '../lib/index.js';
import { copyFonts, loadFonts, loadStyle, parallel, root, run, styleIds } from '../lib/node.js';

const args = process.argv.slice(2);
const sheet = args.includes('--sheet');
const picked = args.filter(a => !a.startsWith('--'));
const ids = picked.length ? picked : await styleIds();

const WIDTH = 1080, HEIGHT = 720, FPS = 25;
const cache = path.join(root, '.cache');
await mkdir(path.join(root, 'previews'), { recursive: true });
await mkdir(cache, { recursive: true });

let bytes = 0;
const problems = [];
await parallel(ids, Math.max(2, Math.floor(os.availableParallelism() / 3)), async id => {
  const work = path.join(cache, 'work-' + id);
  try {
    const style = await loadStyle(id);
    const words = timeWords(style.sample, { pace: style.pace });
    const pages = paginate(words, style);
    const length = Math.min(8, pages.at(-1).end + 0.25);
    const ass = render(style, words, {
      fonts: await loadFonts(style), width: WIDTH, height: HEIGHT, y: 0.5, fps: FPS,
    });
    await copyFonts(style, path.join(work, 'fonts'));
    await writeFile(path.join(work, 'a.ass'), ass);

    const input = ['-v', 'error', '-y', '-loop', '1', '-framerate', String(FPS), '-t', String(length),
      '-i', path.join(root, 'tools', 'scenes', (style.scene ?? 'studio') + '.jpg')];
    const draw = 'format=rgb24,ass=a.ass:fontsdir=fonts';
    if (sheet) {
      const file = path.join(cache, id + '.png');
      await run('ffmpeg', [...input, '-vf', `${draw},fps=${12 / length},scale=480:320,tile=4x3:padding=4`,
        '-frames:v', '1', '-update', '1', file], { cwd: work });
      console.log(`${id}  ${file}`);
    } else {
      // Start the loop once the first page is up. Some people only ever see the first frame.
      const cut = Math.round(FPS * (pages[0].words.at(-1).start * 0.55 + pages[0].end * 0.45));
      const file = path.join(root, 'previews', id + '.webp');
      await run('ffmpeg', [...input, '-filter_complex', `scale=540:360,${draw},split[a][b];`
        + `[a]trim=start_frame=${cut},setpts=PTS-STARTPTS[late];[b]trim=end_frame=${cut}[early];[late][early]concat`,
      '-c:v', 'libwebp_anim', '-loop', '0', '-q:v', '72', '-compression_level', '5', '-an', file], { cwd: work });
      const { size } = await stat(file);
      bytes += size;
      console.log(`${id}  ${length.toFixed(1)}s  ${Math.round(size / 1024)} KB`);
    }
  } catch (error) {
    problems.push(`${id}: ${error.message}`);
  } finally {
    await rm(work, { recursive: true, force: true });
  }
});

if (bytes) console.log(`${ids.length} previews, ${(bytes / 1048576).toFixed(1)} MB`);
if (problems.length) {
  console.error('\n' + problems.join('\n\n'));
  process.exitCode = 1;
}
