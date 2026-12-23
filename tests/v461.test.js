import test from 'node:test';
import assert from 'node:assert/strict';
import { readText } from './helpers/read-text.js';

// [retired in v5.8.0] the live arcs on the old dials were replaced by the Tiered-steps clock and the Planetarium
test.skip('v4.6.1 the live arcs turn with the dial, and only the dials open their pages', () => {
  const app = readText('../src/app.js', import.meta.url);
  const fn = app.slice(app.indexOf('function applyAstrolabeAngle'), app.indexOf('function applyAstroMirror'));
  assert.match(fn, /avEl\('avOverlay'\)/);
  assert.match(fn, /overlay\.setAttribute\('transform', spin\)/);
  assert.match(fn, /body\.setAttribute\('transform', spin\)/);
  assert.match(app, /\$\('analogClockButton'\)\?\.addEventListener\('click', openTimeView\)/);
  assert.doesNotMatch(app, /weatherPane'\)\?\.addEventListener\('click'/);
  assert.doesNotMatch(app, /clock-readout'\)\?\.addEventListener\('click', openTimeView\)/);
  assert.match(app, /openAstroView/);
  const css = readText('../src/styles.css', import.meta.url);
  const added = css.slice(css.indexOf('v4.6.1:'));
  assert.match(added, /body \.weather-pane/);
  assert.doesNotMatch(added, /1\.1deg|transparent 0 67%/);
  assert.doesNotMatch(added, /\.instrument-row \{/);
});

// [retired in v5.8.0] sky-instrument.js was replaced by the Planetarium sky plate (uses siSunMarkup, siMoonMarkup)
test.skip('v4.6.1 sun and moon are the NASA discs at the same scale, with the phase path kept', () => {
  const sun = siSunMarkup();
  const moon = siMoonMarkup(8.2);
  assert.match(sun, /data-tip="sun"/);
  assert.match(sun, /class="av-sun-rays"/);
  assert.match(sun, /href="sky\/sun\.png"/);
  assert.match(sun, /class="si-sun-disc" r="10\.7"/);
  assert.doesNotMatch(sun, /si-sun-ray/);
  assert.match(moon, /data-tip="moon"/);
  assert.match(moon, /href="sky\/moon\.png"/);
  assert.match(moon, /class="av-moon-turn"/);
  assert.match(moon, /class="si-moon-lit"/);
  assert.match(moon, /class="si-moon-photo"/);
  const app = readText('../src/app.js', import.meta.url);
  assert.match(app, /moonLitPath\(phase\.illumination, true, 0, 0, mark, false\)/);
  assert.match(app, /radii\.sun \/ 10\.7/);
  assert.match(app, /radii\.moon \/ mark/);
  assert.match(app, /querySelector\('\.si-moon-shade'\)/);
});
