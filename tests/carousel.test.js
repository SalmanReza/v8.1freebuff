import test from 'node:test';
import assert from 'node:assert/strict';
import { wrapIndex, stepIndex, counterLabel, showsControls, reconcileIndex, toBengaliDigits } from '../src/carousel.js';
import { readText } from './helpers/read-text.js';

test('paging wraps around in both directions', () => {
  assert.equal(stepIndex(0, 1, 5), 1);
  assert.equal(stepIndex(4, 1, 5), 0);
  assert.equal(stepIndex(0, -1, 5), 4);
  assert.equal(wrapIndex(7, 5), 2);
  assert.equal(wrapIndex(3, 0), 0);
});

test('counter reads 1 / 5 in English and uses Bengali digits in Bangla', () => {
  assert.equal(counterLabel(0, 5, 'en'), '1 / 5');
  assert.equal(counterLabel(4, 5, 'en'), '5 / 5');
  assert.equal(counterLabel(1, 12, 'bn'), '২ / ১২');
  assert.equal(toBengaliDigits('2026'), '২০২৬');
  assert.equal(counterLabel(0, 0, 'en'), '');
});

test('controls are hidden for a single item', () => {
  assert.equal(showsControls(1), false);
  assert.equal(showsControls(0), false);
  assert.equal(showsControls(2), true);
});

test('the visible page survives a re-render but resets when the items change', () => {
  assert.equal(reconcileIndex({ signature: 'a|b|c', index: 2 }, 'a|b|c', 3), 2);
  assert.equal(reconcileIndex({ signature: 'a|b|c', index: 2 }, 'a|d', 2), 0);
  assert.equal(reconcileIndex(undefined, 'a', 1), 0);
});

test('removed history, Qur’an and Seerah carousels are not rendered; date-specific prayers still page without network access', async () => {
  const app = readText('../src/app.js', import.meta.url);
  for (const id of ['islamic-history', 'quran-verses', 'sunnah-observance', 'seerah-glimpses']) assert.ok(!app.includes(`'${id}'`), `${id} carousel must be gone`);
  assert.match(app, /voluntary-date-specific:/);
  assert.match(app, /data-carousel-step="-1" aria-label="Previous item">‹/);
  assert.match(app, /data-carousel-step="1" aria-label="Next item">›/);
  assert.ok(app.includes("'Previous item':'আগেরটি'") && app.includes("'Next item':'পরেরটি'"));
  for (const file of ['app.js', 'carousel.js', 'islamic-content.js', 'sound.js', 'progress-figure.js', 'keyboard.js', 'branding.js']) {
    const source = readText(`../src/${file}`, import.meta.url);
    // [changed in v4.6.5: app.js has two fetches — the forecast and the air-quality read, both Open-Meteo; everything else stays offline]
    const offline = file === 'app.js'
      ? source.replace(/const res = await fetch\(url, \{ signal: ctrl\?\.signal, cache: 'no-store' \}\);/, '').replace(/const airRes = await fetch\(airUrl, \{ signal: ctrl\?\.signal, cache: 'no-store' \}\);/, '')
      : source;
    if (file === 'app.js') assert.equal((source.match(/\bfetch\(/g) || []).length, 2);
    assert.doesNotMatch(offline, /\bfetch\(|XMLHttpRequest|WebSocket\(|navigator\.sendBeacon/, `${file} must stay offline`);
  }
});

