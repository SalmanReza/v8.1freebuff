/* v5.6.0: star layers share an edge, the plate keeps its own stroke weights, and each layer is that prayer's colour. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figureSvg } from '../src/progress-figure.js';
import { readText } from './helpers/read-text.js';

const css = readText('../src/styles.css', import.meta.url);
const app = readText('../src/app.js', import.meta.url);

// [retired in v5.8.0] the ring figure was replaced by the v8 rosette (uses ringLayout)
test.skip('v5.6.0 [changed in v5.7.0] the ring layers keep their order, and a fifth layer does not change the outer edge', () => {
  for (const seasonal of [false, true]) {
    const layout = ringLayout(seasonal);
    for (let i = 1; i < layout.layers.length; i++) {
      const a = layout.rings[layout.layers[i - 1]];
      const b = layout.rings[layout.layers[i]];
      assert.ok(b.inner > a.outer, layout.layers[i] + ' sits outside the layer inside it');
    }
    assert.ok(Math.abs(layout.rings[layout.layers.at(-1)].outer - 146) < 1e-9);
  }
  const svg = figureSvg({
    fard: [true, true, true, true, true],
    sunnah: [true, true, true, true, true],
    nafl: [false, false, false, false, false],
    voluntary: [true, false]
  });
  assert.match(svg, /pf-disc/);
  assert.match(svg, /fill-rule="evenodd"/);
  const paths = [...svg.matchAll(/\sd="([^"]*)"/g)].map(m => m[1]);
  assert.ok(paths.length > 3);
  for (const d of paths) assert.doesNotMatch(d, /[QC]/);
  assert.doesNotMatch(svg, /<canvas|mountCrispStar/);
  assert.doesNotMatch(svg, /stroke-linecap="round"/);
});

test('v5.6.0 the original plate weights stay, and each star layer is that prayer colour', () => {
  assert.doesNotMatch(css, /\.si-tick \{[^}]*vector-effect/);
  assert.doesNotMatch(css, /\.si-tick-minor \{[^}]*vector-effect/);
  assert.doesNotMatch(css, /\.av-d-limb path \{[^}]*vector-effect/);
  assert.doesNotMatch(css, /\.si-grid \{[^}]*vector-effect/);
  assert.doesNotMatch(css, /\.si-[^{}]*\{[^}]*non-scaling-stroke/); // [changed in v5.7.0] only the progress ring's empty outline uses it
  assert.match(app, /const floor = 1 \/ devicePerUnit;/);
  assert.match(app, /Math\.max\(base, floor\)/);
  assert.doesNotMatch(app, /base \* 2\.5/);
  assert.match(app, /const factor = Math\.max\(unit, 7 \/ 4\.6\);/);
  assert.doesNotMatch(app, /Math\.min\(1\.4/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.fard \{[^}]*fill: var\(--ring-fard\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.sunnah \{[^}]*fill: var\(--ring-sunnah\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.nafl \{[^}]*fill: var\(--ring-nafl\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.voluntary \{[^}]*fill: var\(--ring-vol\)/);
  assert.doesNotMatch(css, /\.pf\.pf-v307 \.pf-seg\.voluntary \{[^}]*url\(#hillahStripes\)/);
  assert.doesNotMatch(css, /\.pf\.pf-v307 \.pf-track\.voluntary \{[^}]*opacity/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.seasonal \{[^}]*fill: var\(--ring-vol\)/); // [changed in v5.7.0] date-specific is red
  assert.doesNotMatch(css, /--ring-nafl-track: rgba\(20,20,20/);
});
