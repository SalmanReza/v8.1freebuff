import test from 'node:test';
import assert from 'node:assert/strict';
import { readText } from './helpers/read-text.js';

const len = v => Math.hypot(v[0], v[1], v[2]);

// [retired in v5.8.0] the sky globes were replaced by the Planetarium (uses moonLightDir)
test.skip('v4.6.3 the moon is lit as a sphere and the discs keep the sky’s angular size', () => {
  const full = moonLightDir(1, 40);
  const neu = moonLightDir(0, 10);
  const quarter = moonLightDir(0.5, 0);
  assert.ok(Math.abs(full[2] - 1) < 1e-6 && Math.hypot(full[0], full[1]) < 1e-6, 'full moon faces the camera');
  assert.ok(Math.abs(neu[2] + 1) < 1e-6 && Math.hypot(neu[0], neu[1]) < 1e-6, 'new moon is dark');
  assert.ok(quarter[0] > 0.9 && Math.abs(quarter[1]) < 1e-6 && Math.abs(quarter[2]) < 1e-6, 'quarter is lit from the right');
  assert.ok(Math.abs(len(moonLightDir(0.3, 125)) - 1) < 1e-6);
  const app = readText('../src/app.js', import.meta.url);
  const globe = readText('../src/sky-globe.js', import.meta.url);
  assert.match(app, /paintSkyGlobes\(sunEl, moonEl, phase\.illumination, toSun - qMoon\)/);
  assert.match(app, /radii\.sun \/ 10\.7/);
  assert.match(app, /radii\.moon = radii\.sun \* radii\.ratio/);
  assert.match(globe, /getContext\('webgl'/);
  assert.match(globe, /sky\/sun\.png/);
  assert.match(globe, /sky\/moon\.png/);
  assert.match(globe, /0\.40 \+ 0\.60 \* z/);
});
