/* v5.0.0: the countdown page is centred on the clock, the pair matches, completion is full width. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readText } from './helpers/read-text.js';
import { APP_VERSION } from '../src/branding.js';

const css = readText('../src/styles.css', import.meta.url);

test('v5.0.0 the countdown clock, the pair and the full-width ticks stay in the stylesheet', () => {
  assert.equal(APP_VERSION, '8.1.0');
  assert.match(css, /v4\.6\.5: the clock and the astrolabe are the same square/);
  assert.match(css, /body #countdownView \.countdown-focus \.cf-centre \{ display: contents; \}/);
  assert.match(css, /body #countdownView \.countdown-focus \.countdown-description \{[^}]*grid-column: 2;/);
  assert.match(css, /body #countdownView \.page-cards:not\(\.is-recorded\) #eventPrayerCard:not\(\[hidden\]\) \{\s*display: contents;/);
  assert.match(css, /body #countdownView \.page-cards:not\(\.no-best\):not\(\.is-recorded\) #bestBlock \{ grid-column: 1; \}/);
  assert.match(css, /body #countdownView \.page-cards:not\(\.no-best\):not\(\.is-recorded\) #eventRakahCard \{ grid-column: 2; \}/);
  assert.match(css, /body #countdownView \.page-cards:not\(\.is-recorded\) #eventCompletionCard \{[^}]*grid-column: 1 \/ -1;/);
  assert.match(css, /\.page-cards\.no-best #eventPrayerCard \{ grid-column: 1 \/ -1; justify-self: center/);
  assert.match(css, /body \.prayer-parts,\s*body \.live-event \.prayer-parts,[\s\S]*?justify-content: flex-start;/);
});
