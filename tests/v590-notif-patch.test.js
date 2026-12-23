import test from 'node:test';
import assert from 'node:assert/strict';
import { parseReminderMinutes, sanitizeLeadMap, mergeLegacyIshraq, sanitizeReminderMap, preReminderFireAt } from '../src/reminder-schedule.js';
import { sanitizePrefReminders, dueReminders } from '../src/preferred-reminders.js';
import { preferredWindow } from '../src/preferred-times.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const html = readText('../index.html', import.meta.url);
const KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'duha', 'awwabin', 'qiyam', 'tahajjud', 'witr', 'tarawih', 'eid_prayer'];

test('every notification timing input accepts any whole number 0–180 (0 = off)', () => {
  for (let m = 0; m <= 180; m++) assert.equal(parseReminderMinutes(String(m)), m);
  for (const bad of ['181', '-1', '1.5', 'abc', '']) assert.ok(bad === '' ? parseReminderMinutes(bad) === 0 : parseReminderMinutes(bad) === null, bad);
  // All four timing sections render the same number input (0–180, step 1) with "min before".
  const inputs = app.match(/class="pre-reminder-input" type="number" inputmode="numeric" min="0" max="(\$\{PRE_REMINDER_MAX\}|180)" step="1"/g) || [];
  assert.equal(inputs.length, 3, 'end-of-period, before-begin and preferred rows');
  assert.match(app, /data-reminder-key="\$\{item\.key\}"/);
  assert.doesNotMatch(app, /<select id="reminder-/);
  assert.doesNotMatch(app, /placeholder="\$\{PREF_DEFAULT_MINUTES\}"/);
  for (const id of ['eventReminderSettings', 'preReminderSettings', 'prefRowsBegin', 'prefRowsEnd']) assert.match(html, new RegExp('id="' + id + '"'));
});

test('old end-of-period dropdown values migrate onto the 0–180 scale', () => {
  assert.deepEqual(sanitizeLeadMap({ fajr: 5, dhuhr: '30', asr: 60, maghrib: 0, isha: 250, duha: -4, awwabin: 'x' }, KEYS), { fajr: 5, dhuhr: 30, asr: 60, isha: 180 });
  assert.deepEqual(sanitizeLeadMap(null, KEYS), {});
  // Legacy separate Ishraq folds into the merged Ishraq / Duha entry.
  assert.deepEqual(sanitizeLeadMap({ ishraq: 18, duha: 0 }, KEYS), { duha: 18 });
  assert.deepEqual(sanitizeLeadMap({ ishraq: 18, duha: 25 }, KEYS), { duha: 25 });
  const pre = sanitizeReminderMap(mergeLegacyIshraq({ ishraq: 18, fajr: 7 }), KEYS);
  assert.deepEqual(pre, { duha: 18, fajr: 7 });
  assert.deepEqual(sanitizeReminderMap(mergeLegacyIshraq({ ishraq: 18, duha: 9 }), KEYS), { duha: 9 });
});

test('Ishraq and Duha are one merged reminder entry', () => {
  assert.match(app, /\{ key: 'duha', en: 'Ishraq \/ Duha', bn: 'ইশরাক \/ দুহা'/);
  assert.doesNotMatch(app, /pre-reminder-ishraq|reminder-ishraq/);
});

test('end-of-period reminders fire lead minutes before the end, for any 1–180', () => {
  const end = new Date(2026, 11, 20, 12, 0);
  for (const m of [1, 7, 37, 90, 180]) assert.equal(end.getTime() - preReminderFireAt(end, m), m * 60000);
  assert.match(app, /const fireAt = preReminderFireAt\(event\.end, leadMinutes\);/);
});

test('preferred reminders: any whole 1–180 schedules, 0 or unset is off', () => {
  const at = (h, m = 0) => new Date(2026, 10, 15, h, m);
  const events = [{ key: 'asr', date: at(15, 30), start: at(15, 30), end: at(17) }];
  const pref = preferredWindow('asr', at(15, 30), at(17), 'hanafi');
  const dayKeyOf = () => '2026-11-15';
  for (const m of [1, 7, 37, 180]) {
    const cfg = sanitizePrefReminders({ begin: { enabled: true, minutes: { asr: m } }, end: { enabled: true, minutes: { asr: String(m) } } }, ['asr']);
    assert.equal(cfg.begin.minutes.asr, m);
    assert.equal(cfg.end.minutes.asr, m);
    const b = dueReminders({ now: new Date(pref.start.getTime() - m * 60000), events, config: cfg, sent: {}, school: 'hanafi', dayKeyOf });
    assert.equal(b.filter(d => d.kind === 'begin').length, 1, 'begin ' + m);
  }
  for (const off of [0, '0', 181, 'x']) {
    const cfg = sanitizePrefReminders({ begin: { enabled: true, minutes: { asr: off } } }, ['asr']);
    assert.equal(dueReminders({ now: pref.start, events, config: cfg, sent: {}, school: 'hanafi', dayKeyOf }).length, 0, String(off));
  }
});

test('helper copy describes the 0–180 whole-minute input in English and Bangla', () => {
  assert.doesNotMatch(html, /Select Off to disable an individual reminder/);
  assert.doesNotMatch(app, /Select Off to disable an individual reminder/);
  assert.match(html, /id="eventReminderSettings"/);
  assert.equal((html.match(/Enter any whole number of minutes from 0 to 180/g) || []).length, 3);
  assert.match(app, /'Enter any whole number of minutes from 0 to 180\. 0 turns that reminder off\.':'০ থেকে ১৮০ পর্যন্ত/);
  assert.match(app, /each reminder has its own switch and its own tab\. Enter any whole number of minutes from 0 to 180 for each prayer\. 0 turns that reminder off\.':'[^']*০ থেকে ১৮০/);
});
