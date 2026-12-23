/* v5.0.0: GitHub can take each folder in one upload. No folder except the project root
   is over 24 MB or holds more than 99 files. Old evidence and checklists are gone.
   The kernel URL is unchanged. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION, versionLabel } from '../src/branding.js';
import { KERNEL_PARTS } from '../src/moon-engine.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MB24 = 24_000_000;

test('v5.0.0 each uploadable folder stays within GitHub caps and retired evidence is gone', () => {
  assert.equal(APP_VERSION, '8.1.0');
  assert.equal(versionLabel('en'), 'v8.1.0');
  assert.equal(versionLabel('bn'), 'v৮.১.০');
  assert.deepEqual(KERNEL_PARTS.map(p => p.path), ['ephemeris/part1/de442s.bsp.001', 'ephemeris/part2/de442s.bsp.002']);
  assert.ok(fs.existsSync(path.join(root, 'kernel-part1/de442s.bsp.001')));
  assert.ok(fs.existsSync(path.join(root, 'kernel-part2/de442s.bsp.002')));
  assert.ok(!fs.existsSync(path.join(root, 'public/ephemeris')));
  assert.ok(!fs.existsSync(path.join(root, 'src/fonts')));
  assert.ok(!fs.existsSync(path.join(root, 'src/geo/towns15000.js')));
  assert.ok(fs.existsSync(path.join(root, 'fonts/ui/hind-siliguri-400.woff2')));
  for (const name of ['evidence-v3.0.2', 'evidence-v3.0.3', 'evidence-v3.0.4', 'evidence-v3.0.5', 'evidence-v3.0.6', 'evidence-v3.0.7', 'evidence-v3.0.8']) {
    assert.ok(!fs.existsSync(path.join(root, name)), name);
  }
  for (const name of fs.readdirSync(root)) {
    assert.ok(!name.startsWith('CHECKLIST-'), name);
    assert.ok(!name.startsWith('evidence-'), name);
  }
  assert.ok(!fs.existsSync(path.join(root, 'scripts/build-towns.mjs')));
  assert.ok(!fs.existsSync(path.join(root, 'scripts/e2e-v302.mjs')));
  assert.ok(fs.existsSync(path.join(root, 'scripts/build-passages.mjs')));
  assert.ok(fs.existsSync(path.join(root, 'scripts/Sign-Windows.ps1')));
  const skip = new Set(['node_modules', 'dist', 'target', '.vite', '.git']);
  const walk = dir => {
    let files = 0;
    let bytes = 0;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const child = walk(full);
        files += child.files;
        bytes += child.bytes;
      } else if (entry.isFile()) {
        const size = fs.statSync(full).size;
        assert.ok(size < MB24, path.relative(root, full));
        files += 1;
        bytes += size;
      }
    }
    if (dir !== root) {
      const rel = path.relative(root, dir);
      assert.ok(files <= 99, `${rel} has ${files} files`);
      assert.ok(bytes < MB24, `${rel} is ${(bytes / 1024 / 1024).toFixed(2)} MB`);
    }
    return { files, bytes };
  };
  const tree = walk(root);
  assert.ok(tree.files > 99, 'the project itself is larger than one upload');
});
