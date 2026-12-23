import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readText } from './helpers/read-text.js';

const html = readText('../index.html', import.meta.url);
const app = readText('../src/app.js', import.meta.url);
const sound = readText('../src/sound.js', import.meta.url);

test('the home page does not show a Qur’an reader, history, or Sunnah section', () => {
  assert.doesNotMatch(html, /id="quranSection"/);
  assert.doesNotMatch(html, /id="quranReader"/);
  assert.doesNotMatch(html, /id="onThisDaySection"/);
  assert.doesNotMatch(html, /id="sunnahSection"/);
  assert.doesNotMatch(html, /SUNNAH & SEERAH/);
  assert.doesNotMatch(html, /ISLAMIC HISTORY/);
});

test('current Hijri date switches at local sunset when location data is available', () => {
  assert.match(app, /function islamicCalendarDateAt\(moment = new Date\(\)\)/);
  assert.match(app, /moment >= times\.maghrib \? addDays\(moment, 1\) : moment/);
  assert.match(app, /function currentHijriDate\(moment = new Date\(\)\)/);
});

test('Seerah, history and the Qur’an reader are not part of the application shell', () => {
  assert.doesNotMatch(app, /not a claim that the report occurred on this exact historical date/);
  assert.doesNotMatch(app, /historyItemsFor\(/);
  assert.doesNotMatch(app, /quranItemsFor\(/);
  assert.doesNotMatch(app, /function renderQuran|quran-verse|seerah-glimpses/);
  assert.doesNotMatch(html, /id="quranSection"|id="onThisDaySection"|id="sunnahSection"/);
});

test('completion sounds are short synthesized wooden ticks on a pentatonic set', () => {
  assert.match(app, /function playLayerSound\(layer, ticked, before, after\)/);
  assert.match(app, /playCues\(cues, state\.tickStyle, window\)/);
  assert.match(app, /if \(!state\.sound \|\| state\.tickSound === false\) return;/);
  assert.match(sound, /PENTATONIC_TICK_HZ = Object\.freeze\(\[783\.99, 880\.0, 987\.77, 1174\.66, 1318\.51\]\)/);
  assert.match(sound, /band\.type = 'bandpass'/);
  assert.doesNotMatch(sound, /fetch\(|new Audio\(|\.mp3|\.wav|\.ogg/);
});

test('signature and copyright are present in the bottom-left corner', () => {
  assert.match(html, /class="copyright-signature copyright-corner" id="copyrightMark"/);
  assert.match(html, /© 2026–2027 Salman Reza Amit/);
  assert.match(app, /'Salman Reza Amit':'সালমান রেজা অমিত'/);
  assert.match(app, /mark\.textContent = copyrightText\(lang\(\)\)/);
});

test('v1.3.4 / v8.1.0: the old home-page strip stays gone; Prayer Record keeps its heading and a Prayer History button opens the dedicated calendar', () => {
  const record = html.indexOf('weekly-progress-heading');
  const progress = html.indexOf('Prayer Record');
  assert.ok(record > 0 && record < progress);
  assert.equal(html.indexOf('Weekly Prayer History'), -1);
  assert.equal(html.indexOf('historyList'), -1);
  // v8.1.0 (H): one Prayer History button with a calendar icon; no period controls on the home page.
  assert.match(html, /id="openPrayerHistory"[^>]*>[\s\S]*?<span>Prayer History<\/span>/);
  assert.doesNotMatch(html.slice(html.indexOf('weekly-progress-heading'), html.indexOf('id="weeklyReview"')), /recordScale|recordPeriod|recordPrev|recordNext|recordNow|recordDate/);
  // v8.1.0 (I): the dedicated calendar lives in its own view with Day / Week / Month / Year / All records.
  assert.match(html, /<main id="historyView"/);
  assert.match(readText('../src/app.js', import.meta.url), /function renderHistory/);
  assert.equal(html.indexOf('LOCAL TIMETABLE'), -1, 'the home-page timetable is gone (moved to Settings in v1.3.3)');
  assert.doesNotMatch(html, /Weekly prayer rhythm/);
});
