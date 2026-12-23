import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readText, normalizeText } from './helpers/read-text.js';
import { skyBrightness, nelm, naturalLuminance, twilightLuminance } from '../src/sky-brightness.js';
import { STARS, STAR_SOURCE } from '../src/sky-data/bsc5-stars.js';
import { CONSTELLATION_LINES } from '../src/sky-data/constellation-lines.js';
import { SKY_NAMES } from '../src/sky-data/names-en-bn.js';
import { STAR_LIMIT } from '../src/sky-plate.js';
import { centreLayout, RC } from '../src/ring-clock.js';
import { figureSvg, PETALS, rosetteModel } from '../src/progress-figure.js';

const read = p => readText(p, import.meta.url);
const app = read('../src/app.js'), css = read('../src/styles.css'), html = read('../index.html'), plate = read('../src/sky-plate.js');

test('v5.8.0 sky brightness: dark night reaches the 6.5 limit, a full moon and twilight lower it, colour only at night', () => {
  const night = skyBrightness({ alt: -40 }, null);
  assert.equal(night.zenithLimit, 6.5);
  assert.ok(Math.abs(night.colour - 1) < 0.05);
  const full = skyBrightness({ alt: -40 }, { alt: 60, az: 180, phaseAngle: 0 });
  assert.ok(full.zenithLimit < 4.8 && full.zenithLimit > 3, 'full moon limit ' + full.zenithLimit);
  const day = skyBrightness({ alt: 30 }, null);
  assert.ok(day.zenithLimit < 0 && day.colour === 0);
  assert.ok(twilightLuminance(-6) > twilightLuminance(-12) && twilightLuminance(-12) > twilightLuminance(-18));
  assert.ok(nelm(naturalLuminance()) >= 6.4);
});

test('v5.8.0 sky data: BSC5 (public domain) to magnitude 6, all 88 constellations with our own lines and EN/BN names', () => {
  assert.match(STAR_SOURCE, /Bright Star Catalogue/);
  assert.match(STAR_SOURCE, /public domain/);
  assert.ok(STAR_LIMIT === 6.5); // [updated in v6.0.1 bare-eye sky plate]
  const naked = STARS.filter(s => s[3] <= 6.0);
  assert.ok(naked.length > 4500, 'stars to mag 6: ' + naked.length);
  const hr = new Set(STARS.map(s => s[0]));
  const keys = Object.keys(CONSTELLATION_LINES);
  assert.equal(keys.length, 88);
  for (const k of keys) {
    assert.ok(CONSTELLATION_LINES[k].length > 0, k);
    for (const [a, b] of CONSTELLATION_LINES[k]) assert.ok(hr.has(a) && hr.has(b), k + ' ' + a + '-' + b);
  }
  const text = JSON.stringify(SKY_NAMES);
  for (const k of keys) assert.ok(text.includes('"' + k + '"'), 'name for ' + k);
  assert.match(text, /[\u0980-\u09FF]/, 'Bangla names');
});

test('v5.8.0 Planetarium replaces the old plate everywhere; rim at −66.2°', () => {
  assert.match(plate, /RIM = -35/); // [updated in v6.0.1 single-bezel sky plate]
  assert.ok(!fs.existsSync(new URL('../src/astrolabe-view.js', import.meta.url)));
  assert.ok(!fs.existsSync(new URL('../src/sky-instrument.js', import.meta.url)));
  assert.doesNotMatch(read('../src/astrolabe.js'), /export const BRIGHT_STARS/);
  assert.doesNotMatch(app, /d3-celestial|BRIGHT_STARS\b(?! was)/);
  assert.match(html, /id="skySvg" focusable="false" viewBox="0 0 1000 1000"/); // [updated in v6.0.1]
  assert.match(app, /from '\.\/sky-plate\.js'/);
  assert.match(app, /Yale Bright Star Catalogue/);
  assert.match(app, /astroRotateBtn|astroFlipBtn|resetAstrolabe|Reset rotation/);
});

test('v5.8.0 Tiered-steps clock: the centre time sits on fixed digit slots, centred, and never shifts', () => {
  const measure = { width: (t, fs) => (/[0-9]/.test(t) ? 0.5 + Number(t) * 0.01 : 0.3) * fs, ink: (t, fs) => ({ asc: 0.72 * fs, desc: 0 }) };
  const a = centreLayout({ measure, hm: '11:11', side: ['07'], fs: 70, sfs: 20, lang: 'en' });
  const b = centreLayout({ measure, hm: '08:59', side: ['48'], fs: 70, sfs: 20, lang: 'en' });
  assert.deepEqual(a.glyphs.map(g => g.x), b.glyphs.map(g => g.x), 'glyph slots do not move with the digits');
  const C = Number(RC.VIEW.split(' ')[0]) + Number(RC.VIEW.split(' ')[2]) / 2;
  assert.ok(Math.abs((a.box.x0 + a.box.x1) / 2 - C) < 1e-9, 'the time block is centred on the ring');
  assert.doesNotMatch(app + read('../src/ring-clock.js'), /'NOON'|'MIDNIGHT'/);
});

test('v5.8.0->v5.9.0 rosette: eight petals, Ishraq/Duha merged, Qiyam bands Witr/Tahajjud/Qiyam, centre disc at 5/5, never "wajib"', () => {
  assert.equal(PETALS.length, 8);
  assert.ok(!PETALS.some(p => p[1] === 'ishraq') && PETALS.some(p => p[1] === 'duha'));
  const m = rosetteModel({ fard: [1, 1, 1, 1, 1], vol: { witr: true } });
  const q = m.petals.find(p => p.key === 'qiyam');
  assert.deepEqual(q.bands.map(b => b.cells[0].key), ['witr', 'tahajjud', 'qiyam']);
  assert.ok(q.bands[0].cells[0].done && !q.bands[2].cells[0].done);
  const full = figureSvg({ fard: [1, 1, 1, 1, 1] });
  assert.match(full, /class="pfr-disc"/);
  assert.match(full, /Qiyam al-Layl/);
  assert.match(full, /data-layer="voluntary"/); // [updated in v6.0.1 Design 2]
  const four = figureSvg({ fard: [1, 1, 1, 1, 0] });
  assert.doesNotMatch(four, /class="pfr-disc"/);
  assert.equal((four.match(/class="pfr-pip/g) || []).length, 5);
  const bn = figureSvg({ fard: [1, 1, 0, 0, 0] }, { lang: 'bn' });
  assert.match(bn, />২</);
  assert.doesNotMatch(read('../src/progress-figure.js'), /wajib|ওয়াজিব/i);
  const mini = figureSvg({}, { mini: true });
  assert.doesNotMatch(mini, /class="pfr-label/, 'week cells name petals on hover only');
  assert.match(mini, /<title>Fajr/);
});

test('v5.8.0 symmetrical expanded pages: one layout, same fixed heights on both pages', () => {
  assert.match(html, /<section class="astro-sky-panel panel" id="astroSkyPanel"/);
  assert.match(css, /height: 600px !important/);
  assert.match(css, /minmax\(0, 380fr\) minmax\(0, 536fr\) minmax\(0, 380fr\)/);
  assert.match(css, /\.xp-hero \{ height: 138px/);
  assert.match(css, /\.xp-tile \{ height: 64px/);
  assert.match(css, /\.xp-cell \{ height: 48px/);
  assert.match(css, /\.xp-wc \{ height: 150px/);
  assert.match(css, /--expanded-fig:/);
  assert.match(css, /overflow: visible !important/);
  assert.match(app, /function renderAstroSkyPanel\(/);
  assert.match(app, /renderAstroSkyPanel\(now\)/);
});

test('v5.8.0 weather panel shows every Open-Meteo field the app fetches, in English and Bangla', () => {
  for (const s of ['Feels like', 'Humidity', 'Dew point', 'Cloud cover', 'Air quality', "'Wind'", 'Gust', 'Rain now', 'Pressure', 'High / Low', 'Sunrise', 'Sunset', 'UV now', 'UV max', 'Visibility', 'Rain today', 'Chance today', 'US AQI', 'European AQI', "'PM2.5'", "'PM10'", 'O₃', 'NO₂', 'SO₂', "'CO'", 'Precipitation '])
    assert.ok(app.includes(s), s);
  for (const s of ['অনুভূত', 'শিশির বিন্দু', 'আজ সম্ভাবনা', 'সর্বোচ্চ ইউভি', 'দৃশ্যমানতা', 'ইউরোপীয় সূচক', 'বৃষ্টিপাত '])
    assert.ok(app.includes(s), s);
});

test('v8 observation panel shows planets and excludes unrelated prayer lists. Qibla utility remains accurate', () => {
  // v8.1.0 (F): the permanent planet table is replaced by the six-category Celestial Sky card and the two planning cards.
  const panel=app.slice(app.indexOf('function paintCelestialGuide'),app.indexOf('function renderWeather('));
  for (const key of ['sun','moon','planets','stars','constellations','milkyway']) assert.ok(panel.includes(`cgCategory('${key}'`), key);
  assert.match(panel,/Tonight's Sky/);
  assert.match(panel,/Upcoming Celestial Events/);
  assert.match(panel,/nextEclipse\(/);
  assert.doesNotMatch(panel,/Planet observing guide|xp-table/);
  assert.doesNotMatch(panel,/Qibla|Rak‘ahs|Salat al-Kusuf|White days|Ramadan/);
  const guide=readText('../src/celestial-guide.js', import.meta.url);
  assert.match(guide,/planetVisibility/);
  const src = app.slice(app.indexOf('const KAABA'), app.indexOf('const cot ='));
  const qibla = new Function(src + '; return qiblaBearing;')();
  const dhaka = qibla(23.8103, 90.4125);
  assert.ok(Math.abs(dhaka - 277.6) < 0.3, 'Dhaka Qibla ' + dhaka);
  assert.ok(Math.abs(qibla(51.5074, -0.1278) - 118.99) < 0.3, 'London Qibla');

});

test('v5.8.0 no UI text says "wajib" (English or Bangla spellings) anywhere in the app', () => {
  const root = new URL('../', import.meta.url);
  const skip = new Set(['node_modules', 'dist', 'tests', '.git']);
  const bad = /wajib|ওয়াজিব|ওয়াজিব|ওযাজিব|ওযাজিব/i;
  const hits = [];
  const walk = dir => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) { if (!skip.has(e.name)) walk(new URL(e.name + '/', dir)); continue; }
      if (!/\.(js|mjs|css|html|json|txt|md|svg|webmanifest)$/i.test(e.name)) continue;
      const f = new URL(e.name, dir);
      const text = normalizeText(fs.readFileSync(f, 'utf8')).normalize('NFC');
      if (bad.test(text) || bad.test(text.normalize('NFD'))) hits.push(f.pathname.slice(root.pathname.length));
    }
  };
  walk(root);
  assert.deepEqual(hits, []);
});

test('v5.8.0 marks reach 3:1 in all 20 themes: astrolabe lines, night stars, clock ring and connectors, rosette bands', async () => {
  const PT = await import('../src/plate-theme.js');
  const { contrast } = await import('../src/theme-contrast.js');
  const { ringColours, subTone } = await import('../src/ring-clock.js');
  assert.equal(PT.APP_THEMES.length, 20);
  const low = [];
  const need = (theme, what, ratio) => { if (!(ratio >= 3)) low.push(`${theme} ${what} ${ratio.toFixed(2)}`); };
  for (const th of PT.APP_THEMES) {
    const [name, mode, bg, surface, accent] = th;
    const P0 = PT.palette(th, 0);
    const skies = [];
    for (let k = 0; k <= 20; k++) skies.push(...PT.palette(th, k / 20).plateSurfaces);
    for (const s of skies) {
      need(name, 'threshold circle', contrast(P0.accentMark, s));
      need(name, 'constellation line', contrast(PT.over(P0.con, s, P0.conOp), s));
      need(name, 'ecliptic', contrast(PT.over(P0.accentMark, s, P0.eclOp), s));
      need(name, 'horizon', contrast(P0.horizon, s));
      need(name, 'night star', contrast(P0.star, s));
      for (const bv of [-0.3, 0, 0.3, 0.6, 0.9, 1.3, 1.8]) need(name, 'night star B-V ' + bv, contrast(P0.starTint(bv, 0.9), s));
    }
    assert.ok(P0.conOp >= 0.5 && P0.eclOp >= 0.55, name + ' keeps the Planetarium opacities as a minimum');
    const P = PT.palette(th, 0.2), K = ringColours(P);
    for (const s of [surface, bg, P.clockFace]) {
      for (const k of ['morning', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
        need(name, 'clock ring ' + k, contrast(K.fard(k), s));
        need(name, 'clock lane ' + k, contrast(subTone(K.fard(k), P), s));
      }
      need(name, 'clock connector', contrast(PT.over(P.ink, s, 0.95), s));
    }
    need(name, 'forbidden hatch lines', contrast(K.hatchLn, K.hatchBg));
    need(name, 'clock ticks', Math.min(contrast(P.tick, P.clockFace), contrast(P.tickMinor, P.clockFace)));
    const R = PT.rosetteColours(th), good = mode === 'dark' ? '#5dbb83' : '#27854f';
    const on = [bg, surface, PT.mix(surface, accent, 0.04), PT.mix(surface, accent, 0.03), PT.mix(bg, good, 0.09)];
    for (const s of on) {
      for (const k of ['fard', 'sunnah', 'nafl', 'vol']) need(name, 'rosette ' + k, contrast(R[k], s));
      need(name, 'rosette empty outline', contrast(R.blank, s));
    }
  }
  assert.deepEqual(low, []);
  // the plate draws the theme opacities
  assert.match(plate, /starVis/); // [updated in v6.0.1 real-time bare-eye fading]
  assert.match(plate, /drawTrack/); // [updated in v6.0.1 diurnal tracks]
});
