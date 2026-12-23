/* v3.0.8: checks for every item of the approved command (1–9). Browser checks for the same items, EN and BN, and the
   item 9 screenshot sweep (sizes × languages × fonts × themes with automatic layout checks) run in scripts/e2e-v308.mjs. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { APP_VERSION, versionLabel } from '../src/branding.js';
import * as E from '../src/moon-engine.js';
import { reverseSamples, reversedTickPlan, playReversedTick, tickPlan } from '../src/sound.js';
import { UI_FONTS, EN_FONTS } from '../src/ui-fonts.js';
import { readText } from './helpers/read-text.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const app = readText('../src/app.js', import.meta.url);
const css = readText('../src/styles.css', import.meta.url);
const html = readText('../index.html', import.meta.url);
const fn = name => { const i = app.indexOf(`function ${name}(`); assert.ok(i >= 0, name); return app.slice(i, app.indexOf('\n}\n', i) + 2); };
const v308css = css.slice(css.indexOf('v3.0.8 item 1'));

test('1 the home clock dial is sized to its own card at every width; date words never split', () => {
  assert.match(v308css, /body \.instrument-row > \.clock-card \.analog-clock \{ width: min\(calc\(var\(--inst-h\) - 1rem\), calc\(100cqw - 11\.5rem\)\); height: auto; aspect-ratio: 1; \}/);
  assert.ok(!/@media[^{]*\{\s*body \.instrument-row > \.clock-card \.analog-clock \{ width: min\(calc\(var\(--inst-h\) - 1rem\), calc\(100cqw - 11\.5rem\)\)/.test(v308css.slice(0, 400)), 'not limited to a media query');
  assert.match(v308css, /body \.clock-date > div, body \.clock-card \.clock-date > div \{ overflow-wrap: normal; word-break: normal;/);
  assert.match(css, /\.instrument-row > \.sky-panel, body \.instrument-row > \.clock-card \{[^}]*container-type: inline-size/, 'the card is the size container');
});

test('2 circles in one row; Ignore and Mark Complete below on the right (home and countdown page)', () => {
  assert.match(fn('renderCountdownDetails'), /<div class="completion-row">\$\{ticks \|\| ''\}<div class="completion-actions">\$\{ignore\}\$\{mark\}<\/div><\/div>/);
  assert.match(v308css, /body \.live-event-tracking \.prayer-parts, body #eventCompletionCard \.prayer-parts \{ flex-wrap: nowrap;/);
  assert.match(v308css, /#eventCompletionCard \.completion-row \{ flex-direction: column;/);
  assert.match(v308css, /#eventCompletionCard \.completion-actions \{ display: flex; flex-wrap: wrap; justify-content: flex-end;/);
  assert.match(v308css, /@media \(max-width: 520px\) \{\s*#eventCompletionCard \.completion-actions \{ flex-direction: column; align-items: stretch; \}/);
  // home card: circles section, then the footer (Ignore, Mark Complete) on the right
  assert.match(fn('eventCardElement'), /<section class="live-event-tracking"[\s\S]*<footer class="live-event-footer">\s*\$\{ignoreButtonHtml/);
});

test('3 Prayer record cards: equal heights, status line at the bottom, Undo in its corner', () => {
  const view = fn('renderWeeklyDayView');
  assert.equal((view.match(/<div class="weekly-status">/g) || []).length, 4, 'Fard, voluntary, situational and Other cards');
  assert.match(view, /\$\{sunnahRef\}<div class="weekly-status">\$\{rows\}<\/div>\$\{weeklyUndoButton\('prayer'/);
  assert.match(v308css, /body #weeklyDayCards > \.weekly-record-card \{ display: flex; flex-direction: column; \}/);
  assert.match(v308css, /\.weekly-status \{ margin-top: auto;/);
  assert.match(v308css, /@media \(min-width: 700px\) \{\s*body #weeklyDayCards \{ grid-template-rows: auto; grid-auto-rows: 1fr; \}/);
  assert.match(v308css, /> \.undo-corner \{ position: absolute; right: \.7rem; bottom: \.6rem; \}/);
  assert.match(view, /'এই দিনে মোট' : 'THIS DAY'/, 'a past day is not labelled TODAY');
});

test('4 astrolabe line in sentence case with a true minus; letter spacing 0; the app font', () => {
  assert.match(app, /bn \? 'দিগংশ' : 'Azimuth'/);
  assert.match(html, /id="skyMoonFacts"/);
  assert.doesNotMatch(app, /\['Az',/);
  assert.match(app, /n < 0 \? '\\u2212'/);
  assert.doesNotMatch(fn('updateSky'), /toUpperCase/);
  assert.match(css, /body \.astro-top \.sky-observatory-position \{[^}]*font-family: var\(--app-font\);[^}]*letter-spacing: 0; text-transform: none;/);
});

test('4 every bundled font has its file and an @font-face; every picker font is bundled', () => {
  const faces = [...css.matchAll(/@font-face \{ font-family: "([^"]+)"; src: url\("([^"]+)"\)/g)];
  // A variable Space Grotesk file replaced two fixed-weight Lato files.
  assert.equal(new Set(faces.map(f=>f[1])).size,20);
  assert.equal(new Set(faces.map(f=>f[2])).size,26);
  for (const [, family, url] of faces) {
    const file = path.join(root, 'src', url);
    assert.ok(fs.existsSync(file), `${family}: ${url}`);
    const head = fs.readFileSync(file).subarray(0, 4).toString('latin1');
    assert.ok(head === 'wOF2' || head === 'wOFF', `${family}: ${url} is a web font (${head})`);
  }
  const families = new Set(faces.map(f => f[1]));
  for (const font of [...UI_FONTS, ...EN_FONTS]) if (font.family) assert.ok(families.has(font.family), font.family);
});

test('5 a recovered Sunnah/Nafl/voluntary tick is saved straight into the record, marked late', () => {
  const part = fn('recoveredPartToggle');
  assert.match(part, /\(record\[layer\] \|\|= \{\}\)\[key\] = true;\s*noteLate\(record, id, event, true\);/);
  assert.match(part, /if \(!added\.includes\(id\)\) return true;/, 'only ticks saved by this recovery can be taken back on the card');
  assert.match(part, /if \(!recoveryRuleHolds\(\)\)/);
  assert.match(part, /save\(\);/);
  assert.match(fn('toggleSubPrayer'), /recoveredPartToggle\(eventDate, prayerKey, layer, key, parent\)\) return;\n  if \(saved\[layer\]\?\.\[key\]\) return;/);
  const vol = fn('writeRecoveredVoluntary');
  assert.match(vol, /\(record\.voluntary \|\|= \{\}\)\[key\] = true;/);
  assert.match(vol, /noteLate\(record, id, event, true\);/);
  assert.match(fn('toggleVoluntaryTick'), /if \(recoveredVoluntaryOpen\(event\)\) \{[\s\S]*writeRecoveredVoluntary\(event, result\.ticks, result\.total\);/);
  assert.match(fn('confirmExtraRakahs'), /writeRecoveredVoluntary\(event, result\.ticks, result\.total\);/);
  assert.match(fn('writeRecoveredOther'), /entries\.push\(\{ at: null, rakahs: total \}\);[\s\S]*'voluntary:other_nafl'\] = true;/);
  assert.match(fn('recoveryItems'), /if \(!isLocked\(event\) && !eventClosed\(event\) && lateRecordable\(event, now\)\) continue;/);
  assert.match(fn('openRecoveryCard'), /Each tick is saved to the record at once/);
});

test('6 GitHub limits: the kernel is two parts in separate folders; joined, length and SHA-256 checked before parsing', async () => {
  assert.deepEqual(E.KERNEL_PARTS.map(p => p.path), ['ephemeris/part1/de442s.bsp.001', 'ephemeris/part2/de442s.bsp.002']);
  assert.ok(!fs.existsSync(path.join(root, 'public/ephemeris/de442s.bsp')), 'the 32 MB single file is gone');
  const parts = ['kernel-part1/de442s.bsp.001', 'kernel-part2/de442s.bsp.002'].map(p => fs.readFileSync(path.join(root, p)));
  parts.forEach((b, i) => { assert.equal(b.length, E.KERNEL_PARTS[i].bytes); assert.ok(b.length < 24 * 1024 * 1024); });
  const joined = E.joinKernelParts(parts.map(b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length)));
  assert.equal(joined.byteLength, E.KERNEL_BYTES);
  assert.equal(await E.sha256Hex(joined), E.KERNEL_SHA256);
  assert.equal(crypto.createHash('sha256').update(Buffer.from(joined)).digest('hex'), E.KERNEL_SHA256);
  assert.equal(crypto.createHash('md5').update(Buffer.from(joined)).digest('hex'), E.KERNEL_MD5, 'still the unmodified NAIF file');
  assert.equal(E.sha256HexSync(new TextEncoder().encode('abc')), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'built-in fallback');
  assert.equal(E.sha256HexSync(new Uint8Array(0)), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(E.joinKernelParts([parts[0].buffer.slice(parts[0].byteOffset, parts[0].byteOffset + parts[0].length)]), null, 'a missing part is refused');
  const load = readText('../src/moon-engine.js', import.meta.url);
  const body = load.slice(load.indexOf('export async function loadBundledKernel'), load.indexOf('export function joinKernelParts'));
  assert.ok(body.indexOf('sha256Hex(joined)') < body.indexOf('loadKernel(joined)'), 'hash checked before parsing');
  assert.match(body, /if \(buffer\.byteLength !== KERNEL_PARTS\[i\]\.bytes\) return false;/);
});

test('6 every file is under 24 MB and every folder holds fewer than 99 files (node_modules, dist, target excluded)', () => {
  const skip = new Set(['node_modules', 'dist', 'target', '.vite', '.git']);
  const walk = dir => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const files = entries.filter(e => e.isFile());
    assert.ok(files.length < 99, `${path.relative(root, dir) || '.'} has ${files.length} files`);
    for (const f of files) assert.ok(fs.statSync(path.join(dir, f.name)).size < 24 * 1024 * 1024, path.relative(root, path.join(dir, f.name)));
    for (const d of entries.filter(e => e.isDirectory() && !skip.has(e.name))) walk(path.join(dir, d.name));
  };
  walk(root);
});

test('7 version 3.0.8 everywhere; label v3.0.8 / v৩.০.৮', () => {
  assert.equal(APP_VERSION, '8.1.0'); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.equal(versionLabel('en'), 'v8.1.0'); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.equal(versionLabel('bn'), 'v৮.১.০'); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.equal(JSON.parse(readText('../package.json', import.meta.url)).version, '8.1.0'); // [changed in v4.0.0] // [changed in v4.1.0]
  const lock = JSON.parse(readText('../package-lock.json', import.meta.url));
  assert.equal(lock.version, '8.1.0'); assert.equal(lock.packages[''].version, '8.1.0'); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.equal(JSON.parse(readText('../src-tauri/tauri.conf.json', import.meta.url)).version, '8.1.0'); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(readText('../src-tauri/Cargo.toml', import.meta.url), /^version = "8\.1\.0"$/m); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(readText('../src-tauri/Cargo.lock', import.meta.url), /name = "prayer-times-desktop"\nversion = "8\.1\.0"/); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(html, /id="appVersionLabel">v8\.1\.0</); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(readText('../CHANGELOG.txt', import.meta.url), /^Prayer Times Desktop v8\.1\.0/); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(readText('../README.md', import.meta.url), /^# Prayer Times — Windows desktop application \(v8\.1\.0\)/); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(readText('../LICENSES', import.meta.url), /^Prayer Times v8\.1\.0/); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(readText('../TEST-RESULTS.md', import.meta.url), /^### v8\.1\.0/); /* INTENDED v3.0.10 item 11 */ // [changed in v4.0.0] // [changed in v4.1.0]
  assert.ok(!fs.existsSync(path.join(root, 'CHECKLIST-v3.0.8.md'))); // v5.0.0: old checklists are removed
});

test('8 Ignore plays the tick reversed, only when sounds are on', async () => {
  const samples = new Float32Array([0, 0.1, 0.5, -0.2]);
  assert.deepEqual([...reverseSamples(samples)], [-0.2, 0.5, 0.1, 0].map(x => Math.fround(x)));
  const fixed = () => 0.5;
  const plan = reversedTickPlan('wooden', fixed);
  const tick = tickPlan('sunnah', 1, 'wooden', fixed);
  assert.equal(plan.frequency, tick.frequency, 'the same voice as the selection tick');
  assert.equal(plan.duration, tick.duration);
  assert.equal(await playReversedTick('wooden', {}), false, 'silent no-op without Web Audio');
  const play = fn('playIgnoreSound');
  assert.match(play, /if \(!state\.sound \|\| state\.tickSound === false\) return;/);
  assert.match(play, /playReversedTick\(state\.tickStyle, window\)/);
  assert.match(fn('setEventIgnored'), /\(record\.ignored \|\|= \{\}\)\[id\] = true;\s*playIgnoreSound\(\);/);
});

test('9 polish: circles shrink to their share of a narrow row; a count stays with its word', () => {
  assert.match(v308css, /\.part-tick \{ container-type: inline-size; \}/);
  assert.match(v308css, /width: min\(var\(--own\), calc\(100cqw - \.2rem\)\)/);
  const src = /export function keepCountWithWord\(label\) \{([^\n]*)\}\n/.exec(app);
  assert.ok(src, 'keepCountWithWord');
  const keep = new Function('label', src[1]);
  assert.equal(keep('2 Jumu’ah'), '2\u00a0Jumu’ah');
  assert.equal(keep('4 Sunnah before'), '4\u00a0Sunnah before');
  assert.equal(keep('আগে ৪ রাকাত সুন্নাত'), 'আগে ৪\u00a0রাকাত সুন্নাত');
  assert.equal(keep('Sunnah after'), 'Sunnah after');
  assert.equal((app.match(/<span>\$\{escapeHtml\(keepCountWithWord\(label\)\)\}<\/span>/g) || []).length, 3);
});

test('9 polish: home "Today\'s progress" stacks under "Next event" below 760px', () => {
  assert.match(v308css, /@media \(max-width: 760px\) \{ body \.home-board \.hero-row \{ grid-template-columns: minmax\(0, 1fr\); \} \}/);
});

test('9 polish: a passed preferred window shows its range one size down, never split inside a time', () => {
  assert.match(app, /count\.classList\.toggle\('is-range', \/–\/\.test\(String\(copy\.count\)\)\)/);
  assert.match(v308css, /\.clock-preferred-count\.is-range \{[^}]*white-space: nowrap/);
});

test('9 polish: Settings words never split on narrow windows; light-theme gold; clock-page astrolabe strip grows', () => {
  assert.match(v308css, /body \.adjustment-item span \{ white-space: nowrap; \}/);
  assert.match(v308css, /@media \(max-width: 600px\) \{\s*body \.adjustment-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}\s*body \.data-actions \{ flex-wrap: wrap; \}/);
  assert.match(v308css, /body\[data-mode="light"\] \.is-best[^{]*\{ color: var\(--gold\); \}/);
  assert.match(v308css, /body\.clock-expanded \.topbar-astro > \.sky-panel\.astro-card \{ height: auto; min-height: 0; \}/);
});

test('9 polish (full sweep): preferred countdown never wraps; light-theme contrast; Friday label and fact-list labels keep their words', () => {
  assert.match(v308css, /body \.clock-preferred \{ container-type: inline-size; \}/);
  assert.match(v308css, /body \.clock-preferred-count \{ white-space: nowrap; font-size: min\(clamp\(2\.6rem, 6vw, 4\.6rem\), 18cqw\); \}/);
  assert.match(v308css, /body\[data-mode="light"\] \.pref-tab\.is-active \{ color: #ffffff; \}/);
  assert.match(v308css, /body\[data-mode="light"\] \.danger-button \{ color: #b23b38;/);
  assert.match(v308css, /body\[data-mode="light"\] \.astro-live/);
  assert.match(app, /FRIDAY_DHUHR_LABEL\[L\]\)\.replace\('\/', '\/<wbr>'\)/);
  assert.match(v308css, /body \.fact-list li > span \{ flex: 0 0 auto; white-space: nowrap; \}/);
  assert.match(v308css, /body\[data-mode="light"\] \.ref-guide \{ color: color-mix/);
});
