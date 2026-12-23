import test from 'node:test';
import assert from 'node:assert/strict';
import { readText } from './helpers/read-text.js';
import { preferredWindow, preferredState } from '../src/preferred-times.js';
import { platePoint, jewelRadius, plateRadiusOf } from '../src/astrolabe.js';

const app = readText('../src/app.js', import.meta.url);
const html = readText('../index.html', import.meta.url);

test('preferred period is always painted under the main countdown and ticks every second', () => {
  assert.match(app, /id="timePreferred"/);
  assert.match(app, /function paintPreferred\(now = new Date\(\)\)/);
  assert.match(app, /paintPreferred\(now\)/);
  const live = /function updateTimeViewLive\(\) \{([\s\S]*?)\n\}/.exec(app)?.[1] || '';
  assert.match(live, /paintPreferred\(now\)/);
  const start = new Date('2026-11-14T06:00:00');
  const end = new Date('2026-11-14T12:00:00');
  const pref = preferredWindow('dhuhr', start, end, 'hanafi');
  assert.equal(preferredState(pref, new Date(start.getTime() - 1000)), 'upcoming');
  assert.equal(preferredState(pref, new Date(start.getTime() + 1000)), 'active');
  assert.equal(preferredState(pref, end), 'expired');
});

test('astrolabe jewels are equal and sit on stereographic hour angle', () => {
  const jewel = jewelRadius(140);
  assert.equal(jewel, 10);
  const south = platePoint(-23.44, 0, 100, 100, 70);
  const east = platePoint(0, 270, 100, 100, 70);
  assert.ok(south.y < 100, 'v2.0.1: the meridian is vertical and hour angle 0 (upper culmination) is at the top');
  assert.ok(east.x < 100, 'east is to the left');
  assert.ok(plateRadiusOf(0) < plateRadiusOf(-23));
  // [retired in v2.1.0: superseded 2.0.1 design] assert.match(app, /radii\.sun \/ 10\.5/);
  // [retired in v2.1.0: superseded 2.0.1 design] assert.match(app, /eclipticBandSamples\(beta, 120\)/);
  assert.doesNotMatch(html, /id="progressReward"/);

});

