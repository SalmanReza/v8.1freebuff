/* v5.7.0: the progress star became the layered ring again, and the astrolabe is three sheets of glass. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figureSvg, CENTER } from '../src/progress-figure.js';
import { readText } from './helpers/read-text.js';

const css = readText('../src/styles.css', import.meta.url);
const app = readText('../src/app.js', import.meta.url);
const fig = readText('../src/progress-figure.js', import.meta.url);
const none = n => Array(n).fill(false);

// [retired in v5.8.0] the block figure was replaced by the v8 rosette (covered by tests/v580.test.js)
test.skip('v5.7.0 the star is gone from the progress figure', () => {
  assert.doesNotMatch(fig, /starPaint|starBandPath|starVertices|starClosedBand/);
  assert.doesNotMatch(css, /--star-blank/);
  assert.match(app, /figureSvg\(layers\.flags, \{ mini: true \}\)/, 'the week cell uses the same figure');
});

// [retired in v5.8.0] the block figure was replaced by the v8 rosette (covered by tests/v580.test.js)
test.skip('v5.7.0 a day with nothing done is blank: no filled block anywhere', () => {
  const svg = figureSvg({ fard: none(5), sunnah: none(5), nafl: none(5), voluntary: none(3), seasonal: none(1) });
  assert.doesNotMatch(svg, /pf-seg|pf-disc/);
  assert.equal((svg.match(/class="pf-track /g) || []).length, 5 + 5 + 5 + 3 + 1);
  // an empty block has no fill and no tint, only a neutral outline
  const rule = css.match(/\.pf\.pf-v307 \.pf-track\.seasonal \{([^}]*)\}/)[1];
  assert.match(rule, /fill: none/);
  assert.match(rule, /stroke: var\(--ring-blank-line\)/);
  assert.doesNotMatch(rule, /ring-(fard|sunnah|nafl|vol|seasonal)/);
  assert.doesNotMatch(css, /\.pf\.pf-v307 \.pf-track[^{]*\{[^}]*color-mix\(in srgb, var\(--ring-/);
});

// [retired in v5.8.0] the block figure was replaced by the v8 rosette (covered by tests/v580.test.js)
test.skip('v5.7.0 a block fills only when its prayer is done, and undo empties it', () => {
  const one = figureSvg({ fard: [false, true, false, false, false], sunnah: none(5), nafl: none(5), voluntary: none(2) });
  assert.equal((one.match(/class="pf-seg fard done"/g) || []).length, 1);
  assert.equal((one.match(/class="pf-seg /g) || []).length, 1);
  const undone = figureSvg({ fard: none(5), sunnah: none(5), nafl: none(5), voluntary: none(2) });
  assert.doesNotMatch(undone, /pf-seg/);
});

test('v5.7.0 colours: blue Fard, green Sunnah, yellow Nafl, red for every voluntary prayer, no saffron', () => {
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.fard \{ fill: var\(--ring-fard\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.sunnah \{ fill: var\(--ring-sunnah\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.nafl \{ fill: var\(--ring-nafl\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.voluntary \{ fill: var\(--ring-vol\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.seasonal \{ fill: var\(--ring-vol\)/);
  assert.match(css, /\.progress-legend \.legend-dot\.seasonal \{ background-color: var\(--ring-vol\); \}/);
});

// [retired in v5.8.0] the ring figure was replaced by the v8 rosette (uses ringLayout, ringBlockPath, RING_OUTER)
test.skip('v5.7.0 the ring fills the square the star had, and every gap is the same width', () => {
  for (const seasonal of [false, true]) {
    const L = ringLayout(seasonal);
    assert.ok(Math.abs(L.rings[L.layers.at(-1)].outer - RING_OUTER) < 1e-9);
    assert.equal(RING_OUTER, 146);
  }
  const L = ringLayout(false);
  // the clear gap between two blocks is measured at the inner and outer edge of every ring
  for (const layer of L.layers) {
    const { inner, outer } = L.rings[layer];
    for (const count of [2, 3, 5]) {
      const pts = d => [...d.matchAll(/-?\d+\.?\d*/g)].map(Number);
      const a = pts(ringBlockPath(inner, outer, 0, count, L.gap));
      const b = pts(ringBlockPath(inner, outer, 1, count, L.gap));
      // a: M o0 A .. o1 L i1 A .. i0 Z ; b's o0 and i0 face a's o1 and i1
      const aO1 = [a[7], a[8]], aI1 = [a[9], a[10]];
      const bO0 = [b[0], b[1]], bI0 = [b[16], b[17]];
      const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      assert.ok(Math.abs(dist(aO1, bO0) - L.gap) < 0.05, layer + ' outer gap');
      assert.ok(Math.abs(dist(aI1, bI0) - L.gap) < 0.05, layer + ' inner gap');
    }
  }
  const full = figureSvg({ fard: [true, true, true, true, false], sunnah: Array(5).fill(true), nafl: none(5), voluntary: none(1) });
  assert.match(full, /<g class="pf-ring sunnah closed"[^>]*><path class="pf-seg sunnah done" d="M[^"]*Z[^"]*Z"/, 'a full layer is one annulus with no seam');
  assert.match(full, /viewBox="0 0 300 300"/);
  void CENTER;
});

// [retired in v5.8.0] sky-instrument.js was replaced by the Planetarium sky plate (uses siDefs, siPlateMarkup, siReteMarkup, siRuleMarkup)
test.skip('v5.7.0 the astrolabe is three glass sheets that never take the pointer and use no filter', () => {
  const defs = siDefs();
  assert.match(defs, /id="siGlassSheen"/);
  assert.match(defs, /id="siPlateRecess"/);
  assert.match(defs, /id="siRuleGlass"/);
  const plate = siPlateMarkup(23.81, 'en');
  const rete = siReteMarkup();
  const rule = siRuleMarkup();
  for (const [name, markup] of [['plate', plate], ['rete', rete], ['rule', rule]]) {
    assert.match(markup, /class="si-glass[^"]*" pointer-events="none"/, name);
    const glass = [...markup.matchAll(/<g class="si-glass[^>]*>.*?<\/g>/g)].map(m => m[0]).join('');
    assert.doesNotMatch(glass, /filter|data-tip/, name + ' glass has no filter and no tip');
  }
  assert.match(rete.indexOf('si-glass-rete') < rete.indexOf('si-ecliptic"') ? 'ok' : 'bad', /ok/, 'the rete sheet is under the rete lines');
  assert.match(css, /\.si-glass, \.si-glass \* \{ pointer-events: none; \}/);
  assert.match(css, /body\[data-mode="light"\] \{[^}]*--si-glass-tint/);
  // the rule turns with the sun's hour angle, as before
  assert.match(app, /rule\.setAttribute\('transform', `rotate\(\$\{\(\(\(sun\.hourAngle \+ 180\) % 360\) - 180\)/);
});
