import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readText } from './helpers/read-text.js';
import { APP_VERSION, versionLabel } from '../src/branding.js';
import { figureSvg, tracksModel, tracksGeometry, OUTER_EDGE } from '../src/progress-figure.js';
import { plateSVG, prepare, STYLES, RP, R_OUTER, RIM } from '../src/sky-plate.js';
import { centreLayout, RC, rollingRing } from '../src/ring-clock.js';
import { palette, APP_THEMES, audit } from '../src/plate-theme.js';
import { SKY_NAMES } from '../src/sky-data/names-en-bn.js';
import { CONSTELLATION_LINES } from '../src/sky-data/constellation-lines.js';

const read = p => readText(p, import.meta.url);
const html = read('../index.html');
const css = read('../src/styles.css');
const app = read('../src/app.js');
const plateSrc = read('../src/sky-plate.js');
const clockSrc = read('../src/ring-clock.js');

test('v5.10.0 version bump across manifests, branding, and HTML', () => {
  assert.equal(APP_VERSION, '8.1.0');
  assert.equal(versionLabel('en'), 'v8.1.0');
  assert.equal(JSON.parse(read('../package.json')).version, '8.1.0');
  assert.equal(JSON.parse(read('../src-tauri/tauri.conf.json')).version, '8.1.0');
  assert.match(read('../src-tauri/Cargo.toml'), /^version = "8\.1\.0"$/m);
  assert.match(html, /id="appVersionLabel">v8.1.0</);
});

test('v5.10.0 Item 3: zero SVG feGaussianBlur filters in astrolabe & geometricPrecision rendering', () => {
  assert.doesNotMatch(plateSrc.replace(/\/\*[\s\S]*?\*\//g, ''), /<feGaussianBlur/i);
  assert.match(clockSrc, /text-rendering="geometricPrecision"/);
  // Version 6 draws the fade continuously instead of stitching minute slices.
  const origin = new Date(2026, 11, 21, 0).getTime();
  const draw = minutes => rollingRing(origin, palette('Obsidian'), 'en',
    [{ k:'isha', start:origin, end:origin + minutes*60000 }],
    {width:(s,fs)=>s.length*fs*.6, ink:(_,fs)=>({asc:fs*.8,desc:fs*.2})}).svg;
  assert.equal(RC.FADE_MIN, 50);
  assert.match(draw(670), /<linearGradient/);
  const full = draw(720);
  assert.equal((full.match(/<linearGradient/g) || []).length, 5);
  assert.match(full, /fill="url\(#rcSky0\)"/);
  assert.ok((full.match(/<path /g) || []).length < 12);
});

test('v5.10.0 Item 4: Progress Figure Design 2 — 4/5 concentric rounded-cap tracks, constant outer diameter, seamless closure, zero Arabic inside', () => {
  const g4 = tracksGeometry(false, false);
  const g5 = tracksGeometry(true, false);
  assert.equal(g4.radii.length, 4);
  assert.equal(g5.radii.length, 5);
  assert.ok(Math.abs((g4.radii[3] + g4.w / 2) - OUTER_EDGE) < 0.01, '4-track outer edge matches OUTER_EDGE');
  assert.ok(Math.abs((g5.radii[4] + g5.w / 2) - OUTER_EDGE) < 0.01, '5-track seasonal outer edge matches exact same OUTER_EDGE');

  const mid = figureSvg({
    fard: [true, true, true, false, false],
    sunnah: [true, true, false, false, false, false],
    nafl: [true, false, false, false, false],
    vol: { duha: true, awwabin: false, witr: false, tahajjud: false, qiyam: false }
  }, { lang: 'en' });
  assert.match(mid, /stroke-linecap="round"/);
  assert.match(mid, /class="pfr-count"[^>]*>3</);
  assert.doesNotMatch(mid, /[\u0600-\u06FF]/, 'no Arabic reward text inside the progress circle');
  assert.doesNotMatch(mid, /wajib/i);

  const full = figureSvg({
    fard: [true, true, true, true, true],
    sunnah: Array(6).fill(true),
    nafl: Array(5).fill(true),
    vol: { duha: true, awwabin: true, witr: true, tahajjud: true, qiyam: true }
  }, { lang: 'bn' });
  assert.match(full, /fard-disc/);
  assert.match(full, /class="pfr-count"[^>]*>৫</);
  assert.equal((full.match(/class="pft-track pft-closed"/g) || []).length, 4, 'all 4 completed layers fuse into unbroken solid rings');
  assert.doesNotMatch(full, /[\u0600-\u06FF]/, 'no Arabic reward text even at full completion');
  assert.doesNotMatch(full, /ওয়াজিব/);
});

test('v5.10.0 Item 5: Single-Bezel #1 Sky display (~79% plate, no outer arcs/degree ring/NOON lane, NASA 3D bare-eye scale, hover-only)', () => {
  const areaRatio = (RP / R_OUTER) ** 2;
  assert.ok(areaRatio > 0.77 && areaRatio < 0.80, 'sky plate area ratio ~79%: ' + areaRatio.toFixed(3));
  assert.equal(RIM, -35);

  const S = {
    ms: Date.UTC(2026, 11, 20, 13, 30, 0), lat: 23.81, lon: 90.41, lst: 25, limMag: 4.3,
    P: { jd: 2461395.0, zeta: 0, z: 0, cT: 1, sT: 0, eps: 23.44, dpsi: 0, deps: 0 },
    moon: { ageDays: 11.4, nextNew: Date.UTC(2027, 0, 8) },
    bright: { visibility: (v, alt) => (alt > 0 && v <= 4.3 ? 0.9 : 0), limitAt: () => 4.3, zenithLimit: 4.3 },
    stars: [
      { hr: 15, ra0: 2.09, dec0: 29.09, ra: 2.09, dec: 29.09, alt: 72, az: 280, H: 20, v: 2.07, bv: -0.04, desig: 'Alp And' },
      { hr: 8781, ra0: 346.19, dec0: 15.2, ra: 346.19, dec: 15.2, alt: 65, az: 260, H: 30, v: 2.49, bv: -0.04, desig: 'Alp Peg' }
    ],
    now: {
      sun: { alt: -25, az: 255, ra: 268, dec: -23.4, distKm: 147186912, mag: -26.7, angDeg: 0.54, illum: 1, east: true, lightSec: 491, elong: 0 },
      moon: { alt: 76, az: 160, ra: 28, dec: 16, distKm: 375000, mag: -12.1, angDeg: 0.53, illum: 0.83, east: true, lightSec: 1.25, elong: 132 },
      mercury: { alt: -28, az: 250, ra: 255, dec: -22, distKm: 190000000, mag: -0.5, angDeg: 0.0014, distAu: 1.27, phaseAngle: 64, lightSec: 630, elong: 18, illum: 0.72, east: false },
      venus: { alt: -55, az: 220, ra: 224, dec: -14, distKm: 90000000, mag: -4.4, angDeg: 0.008, distAu: 0.60, phaseAngle: 82, lightSec: 300, elong: 42, illum: 0.58, east: false },
      mars: { alt: -15, az: 75, ra: 148, dec: 15, distKm: 140000000, mag: 0.2, angDeg: 0.0025, distAu: 0.94, phaseAngle: 35, lightSec: 470, elong: 110, illum: 0.91, east: false },
      jupiter: { alt: 25, az: 75, ra: 112, dec: 22, distKm: 630000000, mag: -2.6, angDeg: 0.012, distAu: 4.21, phaseAngle: 8, lightSec: 2100, elong: 155, illum: 0.99, east: false },
      saturn: { alt: 50, az: 230, ra: 355, dec: -3, distKm: 1400000000, mag: 0.7, angDeg: 0.005, ringTilt: 3.1, distAu: 9.36, phaseAngle: 5.8, lightSec: 4670, elong: 85, illum: 0.99, east: true }
    },
    day: {
      curves: { sun: [[Date.UTC(2026, 11, 20, 0), -25, 110], [Date.UTC(2026, 11, 20, 6), 40, 180]], moon: [[Date.UTC(2026, 11, 20, 0), 10, 90], [Date.UTC(2026, 11, 20, 6), 70, 180]] },
      rts: { sun: { rise: { at: Date.UTC(2026, 11, 20, 0, 35), az: 115 }, set: { at: Date.UTC(2026, 11, 20, 11, 15), az: 245 } } }
    }
  };
  const D = prepare(S, { lines: { lines: CONSTELLATION_LINES }, N: { ...SKY_NAMES, lang: 'en', hm: () => '06:35' } });
  const T = palette(APP_THEMES[0], 0);
  const exp = plateSVG(S, T, STYLES.B, D, { lang: 'en', inner: true, compact: false }).svg;
  const home = plateSVG(S, T, STYLES.B, D, { lang: 'en', inner: true, compact: true }).svg;

  assert.doesNotMatch(exp, />NOON<|>MIDNIGHT</, 'no NOON/MIDNIGHT lane');
  assert.doesNotMatch(exp, />350<|>270</, 'no 0-350 degree ring');
  assert.match(exp, /sky\/sun-3d\.png/);
  assert.match(exp, /sky\/moon-3d\.png/);
  assert.match(exp, /sky\/saturn-3d\.png/);
  assert.match(exp, /sky\/mercury-3d\.png/);
  assert.match(exp, />12<[\s\S]*?>13</, 'expanded dial carries full 00-23 numerals');
  assert.match(home, />12</);
  for (const svg of [exp, home]) {
    assert.equal((svg.match(/data-hour="/g) || []).length, 24);
    for (let h = 0; h < 24; h++) assert.ok(svg.includes('>' + String(h).padStart(2, '0') + '</text>'));
  }
});

test('v5.10.0 Item 7: Clock centre stack (time + Gregorian + Hijri) is dead-centred both horizontally and vertically', () => {
  const measure = { width: (t, fs) => (/[0-9]/.test(t) ? 0.52 : 0.34) * fs, ink: (t, fs) => ({ asc: 0.72 * fs, desc: 0 }) };
  const lay = centreLayout({ measure, hm: '6:06', side: ['PM', '00'], dateLines: ['Sunday, 20 December 2026', '10 Rajab 1448 AH'], lang: 'en' });
  assert.ok(Math.abs((lay.box.x0 + lay.box.x1) / 2 - RC.C) < 1e-6, 'exact horizontal centre');
  assert.ok(Math.abs((lay.box.y0 + lay.box.y1) / 2 - RC.C) < 1e-6, 'exact vertical centre of full stack');
});

test('v5.10.0 Item 6, 8, 10: Window edge spacing, unified pill astrolabe switches (Rotate/Flip/Reset), and GitHub upload limits', () => {
  assert.match(html, /id="astroTools"[^>]*class="[^"]*astro-pill|class="[^"]*astro-pill[^"]*"[^>]*id="astroTools"/);
  assert.match(html, /id="astroRotateBtn"/);
  assert.match(html, /id="astroFlipBtn"/);
  assert.doesNotMatch(html, /id="astroResetBtn"/);
  assert.match(css, /max-width: min\(98\.5vw, 7200px\)/);
  assert.match(app, /function cycleAstroRotate\(/);
  assert.match(app, /rotate.dataset.action = reset \? 'reset'/);
  // WCAG contrast preserved across all 20 themes
  for (const th of APP_THEMES) {
    const a = audit(th);
    for (const [k, v] of Object.entries(a)) {
      const isText = k.startsWith('label.') || k.startsWith('plate.') || k.startsWith('card.') || k.startsWith('body.');
      assert.ok(v >= (isText ? 4.5 : 3.0), th[0] + ' ' + k + ' = ' + v.toFixed(2));
    }
  }
});
