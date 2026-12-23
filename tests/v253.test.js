import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_VERSION } from '../src/branding.js';
import { rewardSeconds } from '../src/recognition.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const html = readText('../index.html', import.meta.url);

test('The obsolete verse timer is removed and the reward setting remains', () => {
  assert.doesNotMatch(app, /verseSeconds/);
  assert.doesNotMatch(html, /id="verseSeconds"/);
  assert.match(html, /id="showRewardText"/);
  assert.equal(rewardSeconds({ voluntary: 8 }), 8);
});
