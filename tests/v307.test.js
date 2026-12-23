/* v3.0.7: checks for every item of the approved command (A–J). Browser checks for the same items
   (EN and BN, faked clock for D, ring screenshot compared with the mockup for F) run in scripts/e2e-v307.mjs. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION, versionLabel } from '../src/branding.js';
import { precedingFard, recoveryEligible, recoverableFards, recoveryItemId, parseRecoveryItemId, RECOVERY_RULE } from '../src/recovery.js';
import { parseTowns, findTown, townLine, TOWN_RADIUS_KM, loadTowns, ensureTowns } from '../src/towns.js'; // [changed in v4.0.0] the gazetteer loads on demand
import { figureSvg, figureKey, figureChanges } from '../src/progress-figure.js';
import { mergeHistory } from '../src/backup.js';
import { migrateRecord } from '../src/history-migrate.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const html = readText('../index.html', import.meta.url);
const css = readText('../src/styles.css', import.meta.url);
const fn = name => { const i = app.indexOf(`function ${name}(`); assert.ok(i >= 0, name); return app.slice(i, app.indexOf('\n}\n', i) + 2); };
const at = (h, m = 0) => new Date(2026, 10, 23, h, m);
const fardDay = () => [['fajr', 5, 6], ['dhuhr', 12, 15], ['asr', 15, 17], ['maghrib', 17, 18], ['isha', 18, 23]].map(([key, s, e]) => ({ kind: 'fard', key, date: at(0), start: at(s), end: at(e) }));
await ensureTowns(); // [changed in v4.0.0] lazy chunk, awaited once
const towns = loadTowns(); // INTENDED v3.0.10 item 8: cities1000

test('A Ignore on every prayer event card, left of Mark Complete, EN/BN', () => {
  const card = fn('eventCardElement');
  assert.match(card, /<footer class="live-event-footer">\s*\$\{ignoreButtonHtml\(event\.kind, event\.key, dateKey\(event\.date\)\)\}\s*<button class="square-button is-complete mark-event-complete"/);
  assert.match(fn('ignoreButtonHtml'), /'উপেক্ষা করুন' : 'Ignore'/);
  assert.match(fn('ignoredRowHtml'), /'ফিরিয়ে আনুন' : 'Undo'/);
  assert.match(fn('renderCountdownDetails'), /\$\{ignore\}\$\{mark\}/, 'countdown page: Ignore before Mark Complete');
  assert.match(app, /ignoreButtonHtml\(active\.kind, active\.key, dateKey\(active\.date\)\)/, 'clock page completion card');
  assert.match(fn('otherRecoveryCardElement'), /'উপেক্ষা করুন' : 'Ignore'/);
});

test('A Ignore records nothing: a separate record.ignored key, never closed; kept by merge and migration', () => {
  const set = fn('setEventIgnored');
  assert.match(set, /record\.ignored/);
  assert.doesNotMatch(set, /record\.closed|\.fard\[|noteRecognition|playLayerSound/);
  assert.match(fn('renderLiveEvents'), /eventIgnored/);
  const m = mergeHistory({ d: { fard: { fajr: true }, ignored: { 'fard:dhuhr': true } } }, { d: { fard: { fajr: true }, ignored: { 'voluntary:duha': true, bad: 1 } } });
  assert.deepEqual(m.history.d.ignored, { 'fard:dhuhr': true, 'voluntary:duha': true });
  assert.deepEqual(migrateRecord({ ignored: { 'fard:asr': true, x: 'yes' } }).ignored, { 'fard:asr': true });
  assert.equal('ignored' in migrateRecord({ ignored: { x: false } }), false);
});

test('B recovery needs only the one Fard just before; texts EN/BN', () => {
  const events = fardDay();
  const now = at(16);                                                 // Asr open; Dhuhr is the Fard just before
  assert.deepEqual(precedingFard(events, now).map(e => e.key), ['dhuhr']);
  const rec = new Set(['dhuhr']);
  assert.equal(recoveryEligible(precedingFard(events, now), e => rec.has(e.key)), true, 'one recorded Fard is enough');
  assert.equal(recoveryEligible(precedingFard(events, now), () => false), false);
  assert.equal(recoveryEligible([], () => true), false);
  assert.deepEqual(recoverableFards(events, now, { isRecorded: e => rec.has(e.key), isLocked: e => e.key === 'fajr' }).map(e => e.key), ['fajr']);
  assert.equal(RECOVERY_RULE.en, 'The Fard prayer just before it must already be recorded.');
  assert.equal(RECOVERY_RULE.bn, 'ঠিক আগের ফরজ নামাজটি আগে থেকে রেকর্ড থাকতে হবে।');
  assert.match(html, /The Fard prayer just before it must already be recorded\./);
  assert.match(app, /The Fard prayer just before it must already be recorded\. Press and hold for three seconds, then confirm\.':'[^']*ঠিক আগের ফরজ নামাজটি আগে থেকে রেকর্ড থাকতে হবে।/);
  assert.match(app, /`Not available\. \$\{RECOVERY_RULE\.en\}`/);
  assert.match(app, /`এখন আনা যাবে না। \$\{RECOVERY_RULE\.bn\}`/);
  assert.doesNotMatch(app, /twoPrecedingFard\(/);
});

test('C GeoNames cities1000 bundled in parts; populous within 10 km, else nearest; EN/BN line (INTENDED v3.0.10 item 8)', () => {
  assert.ok(towns.length > 100000, String(towns.length));
  const p1 = fs.statSync(new URL('../src/geo/cities1000-part1/towns.tsv.js', import.meta.url)).size;
  const p2 = fs.statSync(new URL('../src/geo/cities1000-part2/towns.tsv.js', import.meta.url)).size;
  assert.ok(p1 < 25e6 && p2 < 25e6, String(p1)+' '+String(p2));
  assert.equal(TOWN_RADIUS_KM, 10);
  const savar = findTown(23.8583, 90.2667, towns);
  assert.equal(savar.name, 'Savar'); assert.equal(savar.cc, 'BD');
  assert.equal(townLine(savar, 'en'), 'near Savar, BD');
  assert.equal(townLine(savar, 'bn'), 'সাভার, বাংলাদেশ-এর কাছে', 'Bangla writes the town as well as the country');
  const fake = [{ name: 'Small', lat: 10, lon: 10, cc: 'XX', pop: 20000 }, { name: 'Big', lat: 10.06, lon: 10, cc: 'XX', pop: 900000 }];
  assert.equal(findTown(10, 10, fake).name, 'Big');
  assert.equal(findTown(10, 10, fake).rule, 'populous');
  assert.equal(findTown(10.2, 10, fake).rule, 'nearest');
  assert.equal(findTown(0, -30, towns), null, 'mid-ocean: coordinates only');
  assert.match(readText('../LICENSES', import.meta.url), /GeoNames[\s\S]*CC BY 4\.0/);
  assert.match(html, /GeoNames/);
  assert.match(fn('refreshTown'), /ensureTowns\(\)/, 'local module, no network'); // [changed in v4.0.0] awaits the lazy local chunk
  assert.match(fn('coordinatePlateHtml'), /cp-town/);
});

test('C CSP unchanged from v3.0.6', () => {
  const csp = JSON.parse(readText('../src-tauri/tauri.conf.json', import.meta.url)).app.security.csp;
  const old = new URL('../../3.0.6/src-tauri/tauri.conf.json', import.meta.url);
  if (fs.existsSync(old)) assert.equal(csp, JSON.parse(fs.readFileSync(old, 'utf8')).app.security.csp + ' https://api.open-meteo.com https://air-quality-api.open-meteo.com'); // [changed in v4.6.5: air quality host]
  assert.doesNotMatch(csp, /geonames/);
});

test('D paused.end is a number (activeIntervals); no .getTime() on it', () => {
  assert.doesNotMatch(app, /paused\.end\.getTime\(\)/);
  assert.match(app, /paused\.end/);
});

test('E astrolabe hover enlarge like the clock, on the SVG, not while rotating or turning', () => {
  assert.match(css, /body:not\(\.astro-expanded\) \.sky-panel \.astro-stage:not\(\.rotate-on\):not\(\.is-turning\)[^{]*:hover \.astro-svg \{[^}]*transform: scale\(1\.025\)/);
  assert.doesNotMatch(css, /:hover \.astro-svg \{[^}]*filter:/, 'a hover filter would rasterize the plate'); // [changed in v4.6.5]
});

// [retired in v5.9.0] the ring figure was replaced by the v8 rosette (uses ringSegmentAngles, RING_STROKES, RING_GAP_DEG, ringLayout, RING_OUTER)
test.skip('F ring: widths, square ends, fixed 9° gaps, full ring = one circle, no sweep/glow', () => {
  assert.deepEqual({ ...RING_STROKES }, { fard: 11, sunnah: 11, nafl: 11, voluntary: 13, seasonal: 11 });
  assert.equal(RING_GAP_DEG, 9);
  const segs = ringSegmentAngles(5);
  assert.equal(segs.length, 5);
  for (let i = 0; i < 5; i++) { assert.ok(Math.abs((segs[(i + 1) % 5].a0 - segs[i].a1 + 360) % 360 - 9) < 1e-9); }
  const flags = { fard: [true, false, false, false, false], sunnah: [true, true, true, true, true], nafl: [true, false, false, false], voluntary: [true, false, false] };
  const svg = figureSvg(flags, { sweep: new Set(['fard:0']), closing: new Set(['sunnah']) });
  assert.doesNotMatch(svg, /sweep|closing|filter|pathLength|dasharray/);
  assert.match(svg, /<g class="pf-ring sunnah closed"[^>]*><path class="pf-seg sunnah done"/, 'a full layer is one ring'); // [changed in v5.7.0] the star became the layered ring again
  // nafl edge is now the main stroke; the separate edge path is gone for smoothness
  assert.doesNotMatch(svg, /class="pf-edge nafl"/);
  // [changed in v5.7.0] the ring widths follow RING_STROKES, scaled so the outer edge is RING_OUTER
  const layout = ringLayout(false);
  for (const layer of ['fard', 'sunnah', 'nafl', 'voluntary']) {
    assert.ok(Math.abs(layout.rings[layer].w - RING_STROKES[layer] * layout.scale) < 1e-9);
    assert.match(svg, new RegExp(`class="pf-(seg|track) ${layer}`));
    assert.match(svg, /fill-rule="evenodd"/);
  }
  assert.ok(Math.abs(layout.rings.voluntary.outer - RING_OUTER) < 1e-9);
  assert.notEqual(figureKey('2026-11-23', flags), figureKey('2026-11-23', { ...flags, fard: [true, true, false, false, false] }));
  assert.equal(figureKey('2026-11-23', flags), figureKey('2026-11-23', flags));
  assert.match(fn('renderProgress'), /figure\.dataset\.figKey !== /);
  assert.equal(typeof figureChanges, 'function');
  assert.match(html, /<pattern id="hillahStripes" patternUnits="userSpaceOnUse" width="18" height="18" patternTransform="rotate\(45\)"><rect width="18" height="18" fill="#B3122E"\/><rect width="7" height="18" fill="#141414"\/>/);
  assert.doesNotMatch(css, /@keyframes pf-sweep|@keyframes pf-close/);
});

test('F colours: blue Fard, green Sunnah, yellow Nafl, red Voluntary in both themes', () => {
  assert.match(css, /--ring-fard: #4C82E6;/);
  assert.match(css, /--ring-sunnah: #1E8E5A;/);
  assert.match(css, /--ring-nafl: #E8C200;/);
  assert.match(css, /--ring-nafl-line: transparent;/);
  assert.match(css, /--ring-vol: #C23B4E;/);
  assert.match(css, /--ring-seasonal: #E8A33D;/);
  assert.match(css, /body\[data-mode="light"\] \{[^}]*--ring-fard: #2F6BD8;[^}]*--ring-fard-track: rgba\(47,107,216,\.16\);[^}]*--ring-nafl-line: transparent;[^}]*--ring-vol: #A3122E;[^}]*--ring-seasonal: #C47E10;/s);
  assert.match(css, /\.pf\.pf-v307 \.pf-disc \{[^}]*fill: var\(--ring-fard\)/);
});

test('G Record previous prayer is back (rule B for recovery); recovery covers voluntary, parts and other', () => {
  assert.match(fn('renderLiveEvents'), /previousPrayerEvents\(/);
  assert.match(fn('eventCardElement'), /'আগের নামাজ রেকর্ড করুন' : 'Record previous prayer'/);
  assert.match(fn('previousPrayerEvents'), /lateRecordable\(/);
  const items = fn('recoveryItems');
  for (const type of ['fard', 'parts', 'voluntary', 'other']) assert.match(items, new RegExp(`recoveryItemId\\('${type}'`));
  assert.deepEqual(parseRecoveryItemId(recoveryItemId('voluntary', 'duha', '2026-11-23')), { type: 'voluntary', key: 'duha', day: '2026-11-23' });
  assert.equal(parseRecoveryItemId('bogus'), null);
  const open = fn('openRecoveryCard');
  assert.match(open, /recoveryRuleHolds\(now\)/);
  assert.match(open, /pendingStore\.recovery\[id\] = \{ until: dateKey\(progressDate\(now\)\) \}/);
  assert.match(fn('markEventComplete'), /if \(granted && !recoveryRuleHolds\(now\)\)/);
  assert.match(fn('writeRecoveredOther'), /voluntary:other_nafl/); // [changed in v3.0.8 item 5] the late flag is set as soon as "+2" saves (was in completeOtherRecovery)
  // the Fard path is unchanged: still recorded directly in Settings
  assert.match(app, /record\.fard\[key\] = true;\n    save\(\);\n    \$\('recoveryPanel'\)\.hidden = true;/);
});

// [retired in v5.9.0] the analog hands were replaced by the Tiered-steps clock
test.skip('H analog hands on their own overlaid layers rotated by CSS transform', () => {
  // [changed in v4.1.0: the hands became three live rings drawn as arcs each frame (user-approved ring clock); old hand checks retired]
  assert.match(html, /id="clockRings"/);
  assert.match(fn('paintAnalogClock'), /ringFrame\(/);
  return;
  for (const id of ['clockHourLayer', 'clockMinuteLayer', 'clockSecondLayer']) assert.match(html, new RegExp(`id="${id}"`));
  for (const id of ['clockHour', 'clockMinute', 'clockSecond']) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(css, /\.analog-hand-layer \{[^}]*will-change: transform/);
  assert.match(fn('paintAnalogClock'), /style\.transform = `rotate\(/);
});

test('I Bangla digits in fixed-width cells sized per font; English unchanged', () => {
  assert.match(fn('measureDigitCells'), /--dg-w/);
  assert.match(fn('digitsHtml'), /class="dg"/);
  assert.match(fn('digitsHtml'), /lang\(\) !== 'bn'|lang\(\) === 'bn'/);
  assert.match(css, /\.dg \{[^}]*display: inline-block[^}]*width: var\(--dg-w/);
  for (const id of ['liveClock', 'bestCountdown', 'countdownLarge', 'nextCountValue']) assert.match(app, new RegExp(`setDigits\\(\\$\\('${id}'\\)`), id);
  assert.doesNotMatch(app, /\$\{escapeHtml\(countdown\(/, 'countdowns written into templates go through digitsHtml');
  assert.match(app, /querySelectorAll\('\[data-live-countdown\]'/);
});

test('[changed in v3.0.8 item 7] J version 3.0.8 everywhere; label v3.0.8 / v৩.০.৮', () => {
  assert.equal(APP_VERSION, '8.1.0'); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.equal(versionLabel('en'), 'v8.1.0'); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.equal(versionLabel('bn'), 'v৮.১.০'); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(readText('../CHANGELOG.txt', import.meta.url), /^Prayer Times Desktop v8\.1\.0/); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.match(readText('../README.md', import.meta.url), /^# Prayer Times — Windows desktop application \(v8\.1\.0\)/); // [changed in v4.0.0] // [changed in v4.1.0]
  assert.ok(!fs.existsSync(new URL('../CHECKLIST-v3.0.7.md', import.meta.url))); // v5.0.0: old checklists are removed
  assert.match(readText('../TEST-RESULTS.md', import.meta.url), /### v8\.1\.0/); // [changed in v4.0.0] // [changed in v4.1.0]
});
