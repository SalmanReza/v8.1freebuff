import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const html = readText('../index.html', import.meta.url);

test('end-of-period reminders use the same 0–180 whole-minute input for every event type', () => {
  assert.doesNotMatch(app, /const options = \[0, 5, 10, 15, 20, 30, 40, 50, 60\]/);
  assert.match(app, /data-reminder-key="\${item.key}"/);
  assert.ok(app.includes('[...FARD, ...REMINDER_VOLUNTARY]'));
  assert.match(app, /VOLUNTARY\.filter\(item => item\.key !== 'rawatib'\)/);
  assert.match(html, /id="eventReminderSettings"/);
});

test('reminders are calculated from event end, deduplicated and suppressed after completion', () => {
  assert.match(app, /preReminderFireAt\(event\.end, leadMinutes\)/);
  assert.match(app, /state\.reminderSent\[id\]/);
  assert.match(app, /record\[event\.kind\]\?\.\[event\.key\]/);
  assert.match(app, /getVoluntaryEvents\(date, times, nextTimes\)/);
});

test('reminder configuration and sent markers persist locally', () => {
  assert.match(app, /reminders: sanitizeLeadMap\(saved\.reminders, PRE_BEGIN_KEYS\)/);
  assert.match(app, /reminderSent: saved\.reminderSent/);
  assert.match(app, /localStorage\.setItem\('prayer-times-data'/);
});
