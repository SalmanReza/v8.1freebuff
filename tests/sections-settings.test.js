import test from 'node:test';
import assert from 'node:assert/strict';
import { reminderRowVisible, isRamadan, isEidDay } from '../src/season.js';
import { readText } from './helpers/read-text.js';

const html = readText('../index.html', import.meta.url);
const app = readText('../src/app.js', import.meta.url);
const css = readText('../src/styles.css', import.meta.url);

test('v1.4.1 removes the home sections for descriptions, Qur’an, history and seerah without inventing new toggles', () => {
  assert.doesNotMatch(html, /id="prayerDetails"|id="descriptionList"|id="quranSection"|id="showDescriptionsToggle"|SUNNAH & SEERAH|ISLAMIC HISTORY|Finished events/);
  assert.doesNotMatch(app, /function renderQuran|function renderOnThisDay|function renderPropheticDay|function renderQuranRevelation|seerah-glimpses|islamic-history/);
  assert.match(app, /function navigateToPrayerDescription/);
  assert.match(app, /eventInfo/);
  assert.match(css, /\.section-block\[hidden\] \{ display: none !important; \}/);
});

test('settings toggles are bilingual', () => {
  for (const text of ['Send test notification']) {
    assert.ok(html.includes(text), `${text} is in the HTML`);
    assert.ok(app.includes(`'${text}':'`), `${text} has a Bangla translation`);
  }
});

test('prayer information is one card opened from the event, not a home-page description section', () => {
  assert.equal((html.match(/id="prayerDetails"/g) || []).length, 0);
  assert.doesNotMatch(html, /data-card="/);
});

test('v1.3.4 reminder rows: Tarawih only in Ramadan, Eid prayer only on Eid days, everything else always; saved values untouched', () => {
  assert.ok(isRamadan({ month: 9, day: 12 }) && !isRamadan({ month: 8, day: 29 }) && !isRamadan(null));
  assert.ok(isEidDay({ month: 10, day: 1 }) && isEidDay({ month: 12, day: 10 }));
  assert.ok(!isEidDay({ month: 10, day: 2 }) && !isEidDay({ month: 12, day: 9 }));
  assert.equal(reminderRowVisible('tarawih', { month: 3, day: 1 }), false);
  assert.equal(reminderRowVisible('tarawih', { month: 9, day: 1 }), true);
  assert.equal(reminderRowVisible('eid_prayer', { month: 9, day: 1 }), false);
  assert.equal(reminderRowVisible('eid_prayer', { month: 10, day: 1 }), true);
  assert.equal(reminderRowVisible('fajr', { month: 3, day: 1 }), true);
  assert.match(app, /\.filter\(item => reminderRowVisible\(item\.key, hijriNow\)\)/);
  // Only a user change may remove a reminder. Test the entire rendering path
  // up to the change handler instead of a fixed character count.
  const render=app.split('function renderEventReminderSettings')[1].split("input.addEventListener('change'")[0];
  assert.match(render,/preBeginItems\(\)\.map/);
  assert.doesNotMatch(render,/delete state\.reminders/, 'hiding a row never deletes the saved choice');
});
