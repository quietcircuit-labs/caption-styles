// The README, the .ass files and the previews have to keep up with the styles.

import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { root, styleIds } from '../lib/node.js';

test('the generated files are up to date', async () => {
  await promisify(execFile)(process.execPath, [path.join(root, 'tools', 'build.mjs'), '--check']);
});

test('every style has a preview', async () => {
  for (const id of await styleIds()) {
    assert.ok(existsSync(path.join(root, 'previews', id + '.webp')), `run node tools/preview.mjs ${id}`);
  }
});

test('every link in the guides leads somewhere', async () => {
  for (const file of ['README.md', 'CONTRIBUTING.md']) {
    const text = await readFile(path.join(root, file), 'utf8');
    for (const [, a, b] of text.matchAll(/\]\(([^)]+)\)|(?:href|src)="([^"]+)"/g)) {
      const link = a ?? b;
      if (!/^(https?:|#)/.test(link)) assert.ok(existsSync(path.join(root, link)), `${file} links to ${link}, which is not there`);
    }
  }
});

test('the skill only recommends styles that exist', async () => {
  const text = await readFile(path.join(root, 'skills', 'caption-styles', 'SKILL.md'), 'utf8');
  const ids = await styleIds();
  const table = text.split('## Which style')[1].split('\n\n')[1];
  const picks = [...table.matchAll(/`([^`]+)`/g)].map(m => m[1]);
  assert.ok(picks.length > 20);
  for (const id of picks) assert.ok(ids.includes(id), `there is no style called ${id}`);
});
