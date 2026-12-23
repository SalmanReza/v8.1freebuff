import test from 'node:test';
import assert from 'node:assert/strict';
import { daypartKind, daypartIconMarkup } from '../src/daypart-icon.js';
import { readText } from './helpers/read-text.js';

const at = (h, m = 0) => new Date(2026, 11, 9, h, m, 0);

test('the mark follows the local hour and midday is not a crescent', () => {
  assert.equal(daypartKind(at(2)), 'third');
  assert.equal(daypartKind(at(5, 30)), 'fajr');
  assert.equal(daypartKind(at(8)), 'duha');
  assert.equal(daypartKind(at(12)), 'noon');
  assert.equal(daypartKind(at(15)), 'afternoon');
  assert.equal(daypartKind(at(18)), 'maghrib');
  assert.equal(daypartKind(at(21)), 'late');
  const noon = daypartIconMarkup('noon');
  assert.match(noon, /<circle /);
  assert.doesNotMatch(noon, /M10\.6 1\.6/);
  assert.match(daypartIconMarkup('midnight'), /<path/);
  assert.match(daypartIconMarkup('afternoon'), /<circle /);
});

test('ephemeris diameters replace the mean jewel ratio when they are in the real range', () => {
  const app = readText('../src/app.js', import.meta.url);
  // [retired in v5.8.0] the old plate's jewel radii (bodyRadii) were replaced by the Planetarium sky plate
  assert.match(app, /preciseAngularDiameters\(now, state\.lat, state\.lon\)/);
});

test('v4.6.0 boot waits for the first paint and the expanded instruments share one size', () => {
  const rust = readText('../src-tauri/src/main.rs', import.meta.url);
  const css = readText('../src/styles.css', import.meta.url);
  const app = readText('../src/app.js', import.meta.url);
  assert.match(rust, /listen\("ui-ready"/);
  assert.match(rust, /from_millis\(1200\)/);
  assert.equal((rust.match(/show_main_window\(/g) || []).length, 4);
  assert.match(app, /function signalUiReady\(/);
  assert.match(app, /emit\('ui-ready'\)/);
  assert.match(css, /--instrument-big: clamp\(15rem, min\(52vh, 36vw\), 32rem\)/);
  assert.match(css, /--clock-big: var\(--instrument-big\)/);
  assert.match(css, /--astro-big: var\(--instrument-big\)/);
  // [retired in v5.8.0] the old ring clock's limb sizing and outside-only label placement were replaced by the Tiered-steps clock
  assert.match(css, /width: calc\(var\(--instrument-big\) \+ 8rem\) !important/);
  const added = css.slice(css.indexOf('v4.6.0:'));
  assert.doesNotMatch(added, /1\.1deg|transparent 0 67%/);
  assert.doesNotMatch(added, /\.instrument-row \{/);
});
