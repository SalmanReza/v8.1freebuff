/* v5.6.0: bodies sit on the horizon degree, and a finished Fard star is the Fard blue. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { platePoint, platePointFromHorizon, altitudeSamples, parallacticDegrees } from '../src/astrolabe.js';
import { figureSvg } from '../src/progress-figure.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const css = readText('../src/styles.css', import.meta.url);
const globe = readText('../src/sky-globe.js', import.meta.url);

test('v5.6.0 a body altitude and azimuth is the horizon point, and southern degrees stay apart', () => {
  const lat = 23.81, cx = 200, cy = 200, R = 126;
  for (const alt of [0, 15, 30, 45, 60]) {
    for (const az of [0, 40, 90, 140, 180, 220, 270, 320]) {
      const p = platePointFromHorizon(alt, az, lat, cx, cy, R);
      if (p.radius > R * 1.02) continue;
      const samples = altitudeSamples(lat, alt, 720);
      let best = 1e9;
      for (const s of samples) {
        const q = platePoint(s.declination, s.hourAngle, cx, cy, R);
        best = Math.min(best, Math.hypot(p.x - q.x, p.y - q.y));
      }
      assert.ok(best < 0.35, `alt ${alt} az ${az} is ${best.toFixed(2)} off its circle`);
    }
  }
  const south0 = platePointFromHorizon(0, 180, lat, cx, cy, R);
  const south30 = platePointFromHorizon(30, 180, lat, cx, cy, R);
  assert.ok(Math.hypot(south0.x - south30.x, south0.y - south30.y) > 40, 'altitude 0 and 30 must not share a ring');
  assert.ok(Math.abs(parallacticDegrees(0, -23.26, lat)) < 1e-6);
  assert.ok(Math.abs(parallacticDegrees(40, -23.26, lat)) > 5);
});

// [retired in v5.8.0] sky-instrument.js was replaced by the Planetarium sky plate (uses azimuthOnLimb, siRingsMarkup, siPlanetMarkup)
test.skip('v5.6.0 the degree ring uses the horizon azimuths, and every body is placed and spun from that', () => {
  assert.equal(azimuthOnLimb(0), 180);
  assert.equal(azimuthOnLimb(90), 270);
  assert.equal(azimuthOnLimb(180), 0);
  assert.equal(azimuthOnLimb(270), 90);
  const rings = siRingsMarkup('en');
  const north = /<text class="si-cnum" x="([^"]+)" y="([^"]+)"[^>]*>0<\/text>/.exec(rings);
  const south = /<text class="si-cnum" x="([^"]+)" y="([^"]+)"[^>]*>180<\/text>/.exec(rings);
  assert.ok(north && Number(north[2]) > 200, '0° is the north cardinal, below centre');
  assert.ok(south && Number(south[2]) < 200, '180° is the south cardinal, above centre');
  assert.match(app, /platePointFromHorizon\(/);
  assert.match(app, /parallacticDegrees\(/);
  assert.doesNotMatch(app, /glideSky/);
  assert.match(app, /sunSpinDegrees\(now\)/);
  assert.match(app, /moonLibrationDegrees\(now\)/);
  assert.match(app, /planetSpinDegrees\(el\.dataset\.planet, now\)/);
  const saturn = siPlanetMarkup('saturn', 'Saturn');
  assert.match(saturn, /si-saturn-photo/);
  assert.match(saturn, /si-planet-spin/);
  assert.match(saturn, /si-saturn-rings/);
  assert.match(globe, /saturn\.png/);
  assert.match(globe, /kind === 'saturn'/);
});

// [retired in v5.8.0] the Fard star was replaced by the v8 rosette centre disc
test.skip('v5.6.0 a finished Fard star is the same blue as the Fard circle', () => {
  const svg = figureSvg({ fard: [true, true, true, true, true], sunnah: [false], nafl: [], voluntary: [], seasonal: [] });
  assert.match(svg, /pf-disc/);
  assert.match(svg, /fard-disc/);
  assert.doesNotMatch(svg, /pfGoldShine/);
  assert.match(css, /\.pf\.pf-v307\.fard-disc \.pf-disc \{ fill: var\(--ring-fard\)/);
  assert.match(css, /\.pf\.pf-v307\.fard-disc \.pf-seg\.fard \{ fill: var\(--ring-fard\)/);
  assert.match(css, /--ring-fard: #4C82E6/);
  assert.match(css, /body\[data-mode="light"\] \{\s*--ring-fard: #2F6BD8/);
  assert.match(css, /round-check\.layer-fard\[aria-pressed="true"\] \{[^}]*background: var\(--ring-fard\)/);
});
