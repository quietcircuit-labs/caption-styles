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

// The full address of a file in this repo, on GitHub's site or its server for pictures.
const HERE = /^https:\/\/(github|raw\.githubusercontent)\.com\/quietcircuit-labs\/caption-styles\/(blob\/|tree\/)?main\//;

test('every link in the guides leads somewhere', async () => {
  for (const guide of ['README.md', 'CONTRIBUTING.md']) {
    const text = await readFile(path.join(root, guide), 'utf8');
    for (const [, a, b] of text.matchAll(/\]\(([^)]+)\)|(?:href|src)="([^"]+)"/g)) {
      const link = a ?? b, file = link.replace(HERE, '');
      if (/^(https?:|#)/.test(file)) continue;
      assert.ok(existsSync(path.join(root, file)), `${guide} links to ${file}, which is not there`);
      assert.ok(guide !== 'README.md' || file !== link, `${link} needs its full address, because npm shows the README on its own site`);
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
