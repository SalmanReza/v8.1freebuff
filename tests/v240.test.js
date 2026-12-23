import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_VERSION } from '../src/branding.js';
import { phraseLines, highestKind, rewardSeconds } from '../src/recognition.js';
import { figureSvg, REWARD_TEXT } from '../src/progress-figure.js';
import { tickPlan, validateExtraRakahs, toggleTick, migrateVoluntaryRecord, extraErrorText, allowsExtraInput, applyExtra } from '../src/voluntary-ticks.js';
import { trayTooltipText } from '../src/tray-tooltip.js';
import { determine, progressLine, forEachLine } from '../src/progress-lines.js';
import { migrateRecord } from '../src/history-migrate.js';
import { readText } from './helpers/read-text.js';

const css = readText('../src/styles.css', import.meta.url);
const app = readText('../src/app.js', import.meta.url);
const html = readText('../index.html', import.meta.url);

test('[changed in v3.0.8 item 7] v3.0.8 version is consistent', () => {
  assert.equal(APP_VERSION, '8.1.0'); // [changed in v3.0.8 item 7] // [changed in v4.0.0] // [changed in v4.1.0]
});

test('reward phrases, highest-rank rule, duration and bilingual dictionary lines (INTENDED v3.0.10 item 4)', () => {
  assert.equal(highestKind(['voluntary', 'sunnah', 'nafl']), 'sunnah');
  assert.equal(highestKind(['nafl', 'voluntary']), 'nafl');
  assert.equal(rewardSeconds({ voluntary: 8 }), 8);
  const fard = phraseLines({ ev: { kind: 'fard', key: 'asr', rakahs: 4, dateKey: '2026-11-13', count: 0 } }, 'en'); // [changed in v4.0.0] built from the marked event
  assert.ok(fard && fard.text);
  assert.match(fard.text, /Asr/); // [changed in v4.0.0]
  assert.equal(fard.ar, '');
  const bn = phraseLines({ ev: { kind: 'voluntary', key: 'witr', rakahs: 3, dateKey: '2026-11-13', count: 0 } }, 'bn'); // [changed in v4.0.0]
  assert.ok(bn && bn.text);
  assert.match(bn.text, /[\u0980-\u09FF]/);
  assert.match(bn.text, /বিতর/); // [changed in v4.0.0]
});

test('the 23:1 card is removed; the Settings toggle remains (INTENDED v3.0.10 item 4)', () => {
  assert.doesNotMatch(app, /dayVerseLines|verseSeconds/);
  const onlyFard = figureSvg({ fard: [true, true, true, true, true], sunnah: [false, false, false, false, false], nafl: [false, false, false, false, false], voluntary: [false, false, false, false, false] }, { showVerse: false });
  assert.doesNotMatch(onlyFard, /pf-reward/);
  assert.match(app, /showRewardText/);
  assert.match(html, /id="showRewardText"/);
  assert.match(app, /Mark Complete/);
});

test('Witr odd circles, extra totals, and gap packing', () => {
  assert.deepEqual(tickPlan('witr'), [1, 3, 5, 7, 9, 11]);
  assert.equal(allowsExtraInput('witr'), true);
  assert.equal(validateExtraRakahs('witr', '13').ok, true);
  assert.equal(validateExtraRakahs('witr', '14').ok, false);
  assert.match(extraErrorText('parity', 'en', { key: 'witr', count: 14 }), /13 or 15/);
  assert.match(extraErrorText('parity', 'bn', { key: 'witr', count: 14 }), /১৩ অথবা ১৫/);
  assert.equal(validateExtraRakahs('qiyam', '14').ok, true);
  assert.equal(validateExtraRakahs('qiyam', '13').ok, false);
  const mig = migrateRecord({ voluntary: { witr: true }, rakahSets: { witr: [true, true] }, rakahs: { witr: 3 } });
  assert.deepEqual(mig.rakahSets.witr, [true, true, false, false, false, false]);
  assert.equal(mig.rakahs.witr, 3);
  const packed = migrateVoluntaryRecord('qiyam', [true, false, true], 4);
  assert.deepEqual(packed.ticks, [true, true, false, false, false, false]);
  let r = toggleTick('qiyam', [], 2);
  assert.equal(r.total, 0);
});

test('Rotate and Flip use the smooth brushed-silver ring, not knurl teeth', () => {
  const block = css.slice(css.indexOf('v2.4.0: Rotate and Flip'));
  assert.match(block, /\.astro-tool \{/);
  assert.match(block, /repeating-conic-gradient\(rgba\(0,0,0,\.075\)/);
  assert.doesNotMatch(block.slice(0, 800), /rgba\(0,0,0,\.34\) 0 1\.1deg/);
});

test('Today\'s progress circle is centred in the left third from 700px', () => {
  assert.match(css, /v2\.4\.0: Today's progress circle/);
  assert.match(css, /grid-template-columns: minmax\(0, 1fr\) minmax\(0, 2fr\)/);
});

test('tray text has no title and shows the live clock under an hour', () => {
  assert.equal(trayTooltipText({ available: [{ name: 'Isha', msLeft: 42 * 60000 }], next: { name: 'Fajr', ms: 50 * 60000 } }), 'Isha: 42 min left\nNext: Fajr in 50 min');
});

test('progress text: voluntary react wins over an older Fard react, and dictionary lines exist in both languages (INTENDED v3.0.10 item 3)', () => {
  const now = Date.UTC(2026, 10, 15, 20, 0);
  const fard = [
    { key: 'fajr', start: now - 16 * 3600000, end: now - 15 * 3600000, done: true, tickedAt: now - 10 * 60000, parts: [2] },
    { key: 'dhuhr', start: now - 8 * 3600000, end: now - 6 * 3600000, done: false },
    { key: 'asr', start: now - 5 * 3600000, end: now - 3 * 3600000, done: false },
    { key: 'maghrib', start: now - 2 * 3600000, end: now - 3600000, done: false },
    { key: 'isha', start: now - 30 * 60000, end: now + 4 * 3600000, done: false }
  ];
  const voluntary = [{ key: 'qiyam', start: now - 30 * 60000, end: now + 4 * 3600000, done: true, tickedAt: now - 60 * 1000, rakahs: 6, parts: [6] }];
  const c = determine({ now, fard, voluntary, dateKey: '2026-11-15', habits: {} });
  assert.equal(c.state, 'react');
  assert.equal(c.doneKey, 'qiyam');
  assert.equal(c.voluntary, true);
  const line = progressLine({ lang: 'en', dateKey: '2026-11-15', now, fard, voluntary, fmt: () => '8:00 PM' });
  assert.ok(line && line.text);
  const bn = progressLine({ lang: 'bn', dateKey: '2026-11-15', now, fard, voluntary, fmt: () => '২০:০০' });
  assert.ok(bn && bn.text);
  assert.match(bn.text, /[\u0980-\u09FF]/);
  // [changed in v4.1.0] the v3.0.8 grammar engine is back: its capacity (with the wording upgrades) is far above 3,700
  let n = 0;
  forEachLine('en', () => { n++; });
  assert.ok(n >= 451233, String(n));
});

test('unticking the last circle clears a custom total before dropping a tick', () => {
  const extra = applyExtra('qiyam', 14);
  const drop = toggleTick('qiyam', extra.ticks, 5, extra.total);
  assert.equal(drop.total, 12);
  assert.deepEqual(drop.ticks, extra.ticks);
  const again = toggleTick('qiyam', drop.ticks, 5, drop.total);
  assert.equal(again.total, 10);
  const witr = applyExtra('witr', 13);
  const back = toggleTick('witr', witr.ticks, 5, witr.total);
  assert.equal(back.total, 11);
  assert.ok(back.ticks.every(Boolean));
});
