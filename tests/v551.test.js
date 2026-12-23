/* v5.6.0: eye-sized discs on the horizon scale, and smooth progress stars. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { plateScalePerDegree, platePointFromHorizon } from '../src/astrolabe.js';
import { EYE_MAGNIFICATION, PLATE_SUN_FRACTION, fittedDiscRadii, sunPlateRadius } from '../src/planets.js';
import { figureSvg } from '../src/progress-figure.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const globe = readText('../src/sky-globe.js', import.meta.url);
const css = readText('../src/styles.css', import.meta.url);

// [retired in v5.8.0] the old sun and planet discs were replaced by the Planetarium sky plate
test.skip('v5.6.0 the sun is the eye size on the horizon, and planets keep the true ratio', () => {
  const eye = (0.5332 / 2) * plateScalePerDegree(0) * EYE_MAGNIFICATION;
  assert.ok(Math.abs(PLATE_SUN_FRACTION - eye) < 1e-12);
  assert.ok(PLATE_SUN_FRACTION < 0.06, 'smaller than the old 0.108 disc');
  assert.ok(Math.abs(sunPlateRadius(126) / 126 - PLATE_SUN_FRACTION) < 1e-12);
  const fitted = fittedDiscRadii({ sun: 0.5332, moon: 0.52, jupiter: 0.012, mars: 0.004 });
  assert.ok(Math.abs(fitted.moon / fitted.sun - 0.52 / 0.5332) < 1e-9);
  assert.ok(fitted.jupiter < fitted.sun * 0.5);
  const lat = 23.81, cx = 200, cy = 200, R = 126;
  const south = platePointFromHorizon(0, 180, lat, cx, cy, R);
  const higher = platePointFromHorizon(30, 180, lat, cx, cy, R);
  assert.ok(Math.hypot(south.x - higher.x, south.y - higher.y) > 40);
  assert.match(app, /function plateGain\(declination\)/);
  assert.match(app, /Math\.min\(1\.8, Math\.max\(0\.5, gain\)\)/);
  assert.match(globe, /\/ 0\.01\) \* 0\.01/);
});

// [retired in v5.8.0] the ring figure was replaced by the v8 rosette (uses ringAnnulusPath)
test.skip('v5.6.0 progress figure is filled vector shapes, not a rounded bitmap [changed in v5.7.0: rings]', () => {
  const closed = ringAnnulusPath(80, 90);
  assert.match(closed, /^M/);
  const svg = figureSvg({ fard: [true, false, false, false, false], sunnah: [false], nafl: [], voluntary: [] });
  assert.match(svg, /fill-rule="evenodd"/);
  assert.doesNotMatch(svg, /stroke-linejoin="round"/);
  assert.doesNotMatch(svg, /Q[\d .,-]/);
  assert.doesNotMatch(app, /mountCrispStar/);
  assert.match(css, /stroke-linejoin: miter/);
  assert.match(css, /shape-rendering: geometricPrecision;/);
  assert.doesNotMatch(css, /\.is-crisp > \.pf \{ opacity:0/);
});
