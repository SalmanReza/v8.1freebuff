import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readText } from './helpers/read-text.js';
import { PETALS, PETAL_PITCH, rosetteModel, figureSvg } from '../src/progress-figure.js';
import { tipBody, tipStar, tipCon, tipMW, tipPath, tipNow, tipNoon, tipMidnight } from '../src/sky-tips.js';
import { SKY_NAMES } from '../src/sky-data/names-en-bn.js';
import { plateSVG, STYLES } from '../src/sky-plate.js';
import { APP_THEMES, palette, audit, contrast } from '../src/plate-theme.js';
import { centreLayout, RC } from '../src/ring-clock.js';

const read = p => readText(p, import.meta.url);
const app = read('../src/app.js'), css = read('../src/styles.css'), html = read('../index.html');
const pkg = JSON.parse(read('../package.json'));
const tauri = JSON.parse(read('../src-tauri/tauri.conf.json'));

test('v5.9.0 version is 5.9.0 across manifests and branding', () => {
  assert.equal(pkg.version, '8.1.0');
  assert.equal(tauri.version, '8.1.0');
  assert.match(read('../src-tauri/Cargo.toml'), /^version = "8\.1\.0"$/m); // [bumped in v6.0.1]
  assert.match(read('../src/branding.js'), /APP_VERSION = '8\.1\.0'/);
  assert.match(html, />v8\.1\.0</);
});

test('v5.9.0->v5.10.0 Item 1 & 2: Design 2 concentric tracks with accurate slot counts & merged Duha', () => {
  const svg = figureSvg({ fard: [true, true, false, false, false], sunnah: Array(6).fill(false), nafl: Array(5).fill(false), vol: { ishraq: true } }, { lang: 'en' });
  assert.match(svg, /data-layer="fard"/);
  assert.match(svg, /data-layer="sunnah"/);
  assert.match(svg, /data-layer="nafl"/);
  assert.match(svg, /data-layer="voluntary"/);
  assert.match(svg, /data-slot="duha"[^>]*class="[^"]*done|class="[^"]*done"[^>]*data-slot="duha"/);
});

test('v5.9.0 Item 3 & 7: expanded pages use CSS grid classes (no inline style) and zero bottom-card inner scrollbars', () => {
  assert.match(app, /xp-grp xp-span-/);
  assert.match(app, /xp-gg xp-cols-/);
  assert.doesNotMatch(app, /xp-grp" style="grid-column/);
  assert.match(css, /\.xp-grp\.xp-span-8 \{ grid-column: span 8; \}/);
  assert.match(css, /\.xp-gg\.xp-cols-8 \{ grid-template-columns: repeat\(8, minmax\(0, 1fr\)\); \}/);
  assert.match(css, /\.clock-page-cards > \.page-card,[\s\S]*?overflow: visible !important/);
});

test('v5.9.0 Item 4: strict single-language astrolabe hover cards (EN only in EN, BN only in BN)', () => {
  const N_EN = { ...SKY_NAMES, lang: 'en', hm: () => '06:00' };
  const N_BN = { ...SKY_NAMES, lang: 'bn', hm: () => '০৬:০০' };
  const S = {
    ms: Date.UTC(2026, 11, 20, 0, 0, 0), lat: 23.81, lon: 90.41, lst: 120, limMag: 6.2,
    P: { eps: 23.44 },
    moon: { ageDays: 10.1, nextNew: Date.UTC(2027, 0, 8) },
    now: { sun: { alt: -12, az: 110, ra: 267, dec: -23.4, distKm: 147186912, lightSec: 491, mag: -26.7, angDeg: 0.54, illum: 1, east: true, elong: 0 } },
    day: { rts: { sun: { rise: { at: Date.UTC(2026, 11, 20, 0, 36), az: 115 }, set: { at: Date.UTC(2026, 11, 20, 11, 16), az: 245 } } } }
  };
  const enLines = [
    ...tipBody(S, 'sun', N_EN),
    ...tipStar(S, { hr: 2491, desig: 'Alp CMa', v: -1.46, bv: 0.0, ra0: 101.28, dec0: -16.71, alt: 20, az: 180 }, N_EN),
    ...tipCon(S, 'Ori', 20, { alt: 40, az: 180 }, N_EN),
    ...tipMW(S, 0, 6, 'Sagittarius', N_EN),
    ...tipPath(S, 'sun', N_EN),
    ...tipNow(S, N_EN),
    ...tipNoon(S, N_EN),
    ...tipMidnight(S, N_EN)
  ].join('\n');
  assert.doesNotMatch(enLines, /[\u0980-\u09FF]/, 'English hover cards contain zero Bangla characters');
  assert.equal(tipBody(S, 'sun', N_EN)[0], 'Sun');
  assert.equal(tipBody(S, 'sun', N_BN)[0], 'সূর্য');
  assert.equal(tipNow(S, N_BN)[0], 'এখন');
  assert.equal(tipNoon(S, N_BN)[0], 'দুপুর');
  assert.equal(tipMidnight(S, N_BN)[0], 'মধ্যরাত');
});

test('v5.9.0 Item 5 & 9: Rotate/Flip underneath dial & reversible 24-hour bezel', () => {
  assert.match(app, /Mirror left to right/);
  assert.match(app, /নিচে ডান দিকের বোতাম/);
  assert.doesNotMatch(app, /Corner button|কোণার বোতাম/);
  // Check both position and outward orientation with either sky projection.
  const S = {
    ms: Date.UTC(2026, 11, 20, 0, 0, 0), lat: 23.81, lon: 90.41, lst: 120, limMag: 6.2,
    P: { eps: 23.44, jd: 2461394.5 }, moon: { ageDays: 10, nextNew: Date.UTC(2027, 0, 8) },
    stars: [], ecliptic: [],
    now: {
      sun: { alt: -12, az: 110, ra: 267, dec: -23.4, distKm: 147186912, lightSec: 491, mag: -26.7, angDeg: 0.54, illum: 1, east: true, elong: 0 },
      moon: { alt: 20, az: 240, ra: 60, dec: 15, distKm: 384400, lightSec: 1.28, mag: -11, angDeg: 0.52, illum: 0.78, east: true, elong: 120 },
      mercury: { alt: -20, az: 100, ra: 250, dec: -20, distAu: 1, lightSec: 500, mag: 0, angDeg: 0.002, illum: 0.8, east: false, elong: 15, phaseAngle: 40 },
      venus: { alt: -20, az: 100, ra: 250, dec: -20, distAu: 1, lightSec: 500, mag: -4, angDeg: 0.005, illum: 0.8, east: false, elong: 35, phaseAngle: 50 },
      mars: { alt: -20, az: 100, ra: 250, dec: -20, distAu: 1.5, lightSec: 750, mag: 1, angDeg: 0.002, illum: 0.9, east: false, elong: 50, phaseAngle: 30 },
      jupiter: { alt: 40, az: 180, ra: 100, dec: 20, distAu: 4.5, lightSec: 2250, mag: -2.5, angDeg: 0.012, illum: 0.99, east: true, elong: 150, phaseAngle: 5 },
      saturn: { alt: 10, az: 250, ra: 350, dec: -5, distAu: 9.5, lightSec: 4750, mag: 0.8, angDeg: 0.005, illum: 0.99, east: true, elong: 90, phaseAngle: 6, ringTilt: 3 }
    },
    day: { rts: { sun: {}, moon: {}, mercury: {}, venus: {}, mars: {}, jupiter: {}, saturn: {} }, twilight: {} }
  };
  const D = { N: { ...SKY_NAMES, lang: 'en', hm: () => '06:00' }, lines: { lines: {} }, byHr: new Map(), cen: { Ori: [83, 5] } };
  const T = palette('Obsidian', 0);
  const normal = plateSVG(S, T, STYLES.B, D, { lang: 'en', inner: true, flipped: false }).svg;
  const flipped = plateSVG(S, T, STYLES.B, D, { lang: 'en', inner: true, flipped: true }).svg;
  for (const lang of ['en','bn']) {
    for (const flipped of [false,true]) {
      const dial = plateSVG(S, T, STYLES.B, D, {lang,inner:true,flipped}).svg;
      const numerals = [...dial.matchAll(/<text data-hour="(\d+)" x="([.\d]+)" y="([.\d]+)"[^>]*>(.*?)<\/text>/g)];
      assert.equal(numerals.length,24);
      assert.equal(new Set(numerals.map(m=>m[1])).size,24);
      const direction = flipped ? -1 : 1;
      const ticks = [...dial.split('class="sp-bezel">')[1].split('</g>')[0].matchAll(/<line x1="([.\d]+)" y1="([.\d]+)" x2="([.\d]+)" y2="([.\d]+)"/g)];
      assert.equal(ticks.length,96);
      for (const [i,[,x1,y1,x2,y2]] of ticks.entries()) {
        const a=direction*i*Math.PI/48;
        const tip=436+(i%24===0?14:i%4===0?12:i%2===0?9:5);
        for(const [x,y,r] of [[x1,y1,437],[x2,y2,tip]]) {
          assert.ok(Math.abs(x-500-r*Math.sin(a))<.01 && Math.abs(y-500+r*Math.cos(a))<.01,
            lang+' tick '+i+' flipped='+flipped);
        }
      }
      for (const [tag,hour,x,y,label] of numerals) {
        const rotation = Number(tag.match(/transform="rotate\(([-.\d]+) /)[1]);
        assert.equal((rotation+360)%360, ((direction*(+hour-12)+24)%24)*15, lang+' hour '+hour+' faces outward');
        const angle = direction*(Number(hour)-12)*Math.PI/12;
        assert.ok(Math.abs(x-500-470*Math.sin(angle))<0.1 && Math.abs(y-500+470*Math.cos(angle))<0.1);
        assert.equal(label, String(hour).padStart(2,'0').replace(/\d/g,d=>lang==='bn'?'০১২৩৪৫৬৭৮৯'[+d]:d));
      }
    }
  }
  const xOf06 = s => Number(s.match(/<text data-hour="6" x="([0-9.]+)"[^>]*>06<\/text>/)[1]);
  assert.ok(xOf06(normal) < 200, '06 is on the left when not flipped');
  assert.ok(xOf06(flipped) > 800, '06 moves right when flipped');
});

test('v5.9.0 Item 11: light themes keep light bezel with deep celestial inner sky plate & WCAG contrast across all 20 themes', () => {
  for (const th of APP_THEMES) {
    const P = palette(th, 0);
    if (th[1] === 'light') {
      assert.ok(contrast(P.face, '#000000') > 12, th[0] + ' keeps light outer bezel');
      assert.ok(contrast(P.ground, '#ffffff') > 12, th[0] + ' uses deep celestial inner ground');
      assert.ok(contrast(P.skyNightZen, '#ffffff') > 10, th[0] + ' uses deep celestial inner night sky');
    }
    const a = audit(th);
    for (const [k, v] of Object.entries(a)) {
      const isText = k.startsWith('label.') || k.startsWith('plate.') || k.startsWith('card.') || k.startsWith('body.');
      assert.ok(v >= (isText ? 4.5 : 3.0), th[0] + ' ' + k + ' = ' + v.toFixed(2));
    }
  }
});

test('v5.9.0 Item 13: proportionally enlarged clock centre text stays dead-centre', () => {
  const measure = { width: (t, fs) => (/[0-9]/.test(t) ? 0.52 : 0.34) * fs, ink: (t, fs) => ({ asc: 0.72 * fs, desc: 0 }) };
  const lay = centreLayout({ measure, hm: '06:02', side: ['AM', '39'], above: 'সকাল', dateLines: ['Sunday, 20 December 2026', '10 Rajab 1448 AH'], lang: 'en' });
  const timeFs = lay.glyphs.find(g => g.cls === 'rc-time').fs;
  const secFs = lay.glyphs.find(g => g.cls === 'rc-sec').fs;
  const gregFs = lay.glyphs.find(g => g.cls === 'rc-greg').fs;
  assert.ok(timeFs >= 80 && secFs >= 24 && gregFs >= 20, 'centre typography enlarged proportionally');
  assert.ok(Math.abs((lay.box.x0 + lay.box.x1) / 2 - RC.C) < 1e-9, 'dead-centre alignment preserved');
});
