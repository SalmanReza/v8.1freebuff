/* v5.6.0: sharp progress stars, tray words, boot that waits for the real window size. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatRemaining, trayTooltipText } from '../src/tray-tooltip.js';
import { figureSvg } from '../src/progress-figure.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const css = readText('../src/styles.css', import.meta.url);
const rust = readText('../src-tauri/src/main.rs', import.meta.url);

test('v5.6.0 the tray says hours and minutes, and never a clock', () => {
  assert.equal(formatRemaining((10 * 60 + 26) * 60000), '10 hours 26 min');
  assert.equal(formatRemaining(60 * 60000), '1 hour');
  assert.equal(formatRemaining(26 * 60000), '26 min');
  assert.equal(
    trayTooltipText({ available: [{ name: 'Isha', msLeft: (10 * 60 + 26) * 60000 }], lang: 'en' }),
    'Isha: 10 hours 26 min left'
  );
  assert.doesNotMatch(formatRemaining((2 * 60 + 5) * 60000 + 40000), /\d:\d/);
});

// [retired in v5.8.0] the ring figure was replaced by the v8 rosette (uses ringBlockPath, ringLayout)
test.skip('v5.6.0 a progress segment is a sharp band with no rounded join', () => {
  // [changed in v5.7.0] a ring block: two true arcs joined by straight ends, closed, no curve joins
  const ring = ringLayout(false).rings.fard;
  const band = ringBlockPath(ring.inner, ring.outer, 0, 5, 14);
  assert.match(band, /^M/);
  assert.match(band, /Z$/);
  assert.doesNotMatch(band, /[QC]/);
  const svg = figureSvg({ fard: [true, false, false, false, false], sunnah: [false], nafl: [], voluntary: [] });
  assert.match(svg, /fill-rule="evenodd"/);
  assert.doesNotMatch(svg, /stroke-linecap="round"/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.fard \{[^}]*fill: var\(--ring-fard\)/);
  assert.match(css, /stroke-miterlimit: 3\.4/);
});

test('v5.6.0 boot [changed in v5.7.0]: no opening animation, the shell appears in one frame once the window is in place', () => {
  assert.doesNotMatch(app, /function whenLayoutSettled/);
  assert.doesNotMatch(app, /is-posed|is-armed/);
  assert.doesNotMatch(css, /\.app-shell\.is-posed|\.app-shell\.is-armed|scale\(0\.88\)|\.boot-veil/);
  assert.match(css, /\.app-shell\.is-opening \{[^}]*transition: none/);
  assert.match(app, /listen\('window-presented', \(\) => \{\s*clearTimeout\(fallback\);\s*finish\(\);/);
  assert.match(app, /if \(!window\.__TAURI_INTERNALS__\) \{\s*finish\(\);/);
  assert.match(app, /if \(bootMotion\) return;/);
  assert.match(app, /if \(document\.hidden \|\| bootMotion\) return;/);
  const html = readText('../index.html', import.meta.url);
  assert.doesNotMatch(html, /bootVeil|boot-veil/);
  assert.doesNotMatch(html, /is-opening\{[^}]*scale/);
  assert.match(rust, /now == last/);
  assert.match(rust, /fn present_fitted/);
});
