/* v4.1.0: ring clock geometry, themed contrast, and the weather rules (no network: a saved Open-Meteo response). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RC, rollingRing } from '../src/ring-clock.js';
import { clockPalette, contrast, ensureContrast } from '../src/theme-contrast.js';
import { weatherUrl, airQualityUrl, normalizeWeather, normalizeAir, weatherNow, next24, cacheMatches, weatherText, weatherKind, weatherIcon, updatedText, fmtTemp, aqiText, aqiBand, windDirText, localToMs, REFRESH_MS, LIVE_MAX_AGE_MS } from '../src/weather.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const css = readText('../src/styles.css', import.meta.url);
const html = readText('../index.html', import.meta.url);
const fixture = JSON.parse(readText('./fixtures/open-meteo-dhaka-2026-12-06.json', import.meta.url));
import { APP_THEMES as THEMES } from '../src/plate-theme.js';
const at = (h, m = 0, s = 0) => new Date(2026, 11, 6, h, m, s);

// [retired in v5.8.0] the ring clock API was replaced by Tiered steps (uses ringAngles, ringFrame, dialMarkup)
test.skip('clock: prayer ring, then hour, minute, and a second dot; even gaps', () => {
  assert.ok(RC.RINGS.second < RC.RINGS.minute && RC.RINGS.minute < RC.RINGS.hour && RC.RINGS.hour < RC.RP);
  assert.equal(RC.RINGS.hour - RC.RINGS.minute, RC.RINGS.minute - RC.RINGS.second);
  const a = ringAngles(at(19, 30, 10));
  assert.ok(Math.abs(a.hour - 225.083) < 0.01 && Math.abs(a.minute - 181) < 0.01 && Math.abs(a.second - 60) < 0.01);
  const f = ringFrame(at(3, 0, 0));
  assert.equal(Math.round(f.hour.tip.x), Math.round(RC.C + RC.RINGS.hour));
  assert.match(f.hour.d, /^M/);
  const sec = ringFrame(at(12, 0, 0)).second;
  assert.equal(sec.d, ''); // a dot only: no trail, and nothing to snap shut at the minute
  assert.ok(Number.isFinite(sec.tip.x) && Number.isFinite(sec.tip.y));
  const dial = dialMarkup();
  assert.equal((dial.match(/class="rc-mark"/g) || []).length, 4); // marks at 12, 3, 6, 9
  assert.match(dial, /class="rc-edge"/); // a real outer lip, visible on light and dark
  assert.doesNotMatch(dial, /<text/); // no numerals
});

// [retired in v5.8.0] the ring clock API was replaced by Tiered steps (uses ringAngles, clockAngle, layoutLabels, prayerRingMarkup)
test.skip('clock: the rolling ring shows only now → now + 12 h, each event at its clock position, fading behind the hour tip', () => {
  const now = at(19, 30, 10);
  const d = (h, m) => new Date(2026, 11, 6, h, m);
  const ring = rollingRing({
    now, nextKey: 'fajr', names: { fajr: 'Fajr', isha: 'Isha', tahajjud: 'Tahajjud', duha: 'Ishraq / Duha', sunrise: 'Sunrise', dhuhr: 'Dhuhr' },
    events: [{ key: 'isha', kind: 'fard', start: d(18, 31) }, { key: 'fajr', kind: 'fard', start: d(29, 7) }, { key: 'tahajjud', kind: 'voluntary', start: d(25, 8) }, { key: 'duha', kind: 'voluntary', start: d(30, 47) }, { key: 'dhuhr', kind: 'fard', start: d(35, 55) }],
    forbidden: [{ key: 'sunrise', start: d(30, 27), end: d(30, 47) }], sun: [{ rise: d(30, 27), set: d(41, 11) }]
  });
  const ids = ring.dots.map(x => x.id);
  assert.ok(!ids.includes('fard:isha'), 'past events are not on the ring');
  assert.ok(!ids.includes('fard:dhuhr'), 'events beyond 12 h are not on the ring');
  const fajr = ring.dots.find(x => x.id === 'fard:fajr');
  assert.ok(Math.abs(fajr.angle - clockAngle(d(29, 7))) < 0.01, 'Fajr sits at its own clock position (~5:07)');
  assert.equal(fajr.next, true);
  const sunrise = ring.dots.find(x => x.id === 'forbidden:sunrise');
  assert.equal(sunrise.kind, 'forbidden');
  assert.equal(ring.red.length, 1);
  assert.ok(ring.segments.some(s => s.kind === 'day') && ring.segments.some(s => s.kind === 'night'));
  assert.ok(ring.segments.at(-1).opacity < 0.2, 'the ring fades just behind the hour tip');
  assert.ok(Math.abs(ring.seam - ringAngles(now).hour) < 0.01, 'the window rolls over at the hour tip');
  const labels = layoutLabels(ring.dots, { measure: t => t.length * 28, lineH: 50, bounds: { x0: -150, y0: -10, x1: 1150, y1: 1010 } });
  const boxes = labels.placed.map(l => l.box);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    assert.ok(a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0, 'labels never overlap');
  }
  for (const l of labels.placed) {
    const dot = ring.dots.find(x => x.id === l.id);
    const cx = (l.box.x0 + l.box.x1) / 2, cy = (l.box.y0 + l.box.y1) / 2;
    assert.ok(Math.hypot(cx - dot.x, cy - dot.y) < 260, `${l.id} label sits next to its dot`);
  }
  assert.ok(labels.placed.some(l => l.id === 'fard:fajr'), 'the next prayer is always labelled');
  const tight = layoutLabels(ring.dots.filter(x => x.next), {
    measure: () => 220, lineH: 36, clearR: RC.RIM + 8,
    bounds: { x0: RC.C - RC.RIM, y0: RC.C - RC.RIM, x1: RC.C + RC.RIM, y1: RC.C + RC.RIM }
  });
  assert.equal(tight.omitted.length, 0, 'the next prayer is labelled even when the dial fills the button');
  assert.equal(tight.placed[0].id, 'fard:fajr');
  const inside = layoutLabels(ring.dots.filter(x => x.next), {
    measure: () => 220, lineH: 36, clearR: RC.RINGS.second + 10, maxR: RC.RIM - 56,
    bounds: { x0: RC.C - 530, y0: RC.C - 530, x1: RC.C + 530, y1: RC.C + 530 },
    pockets: null, outs: [12, -10, -28, -48, -70, 26]
  });
  assert.equal(inside.omitted.length, 0, 'the next prayer is labelled inside a tight dial');
  const ib = inside.placed[0].box;
  for (const x of [ib.x0, ib.x1]) for (const y of [ib.y0, ib.y1]) {
    assert.ok(Math.hypot(x - RC.C, y - RC.C) <= RC.RIM - 56 + 1, 'the next prayer name stays inside the lip');
  }
  const svg = prayerRingMarkup(ring, labels, { fontUnits: 40 });
  assert.match(svg, /rc-dot-next/); assert.match(svg, /rc-dot-vol/); assert.match(svg, /rc-dot-forbidden/); assert.match(svg, /rc-red/);
});

// [retired in v5.8.0] the ring clock API was replaced by Tiered steps (uses arcPath, polar)
test.skip('clock: events at the same moment share one dot that names all of them', () => {
  const now = at(15, 0);
  const isha = new Date(2026, 11, 6, 18, 31);
  const ring = rollingRing({ now, nextKey: 'isha', events: [{ key: 'isha', kind: 'fard', start: isha }, { key: 'qiyam', kind: 'voluntary', start: isha }, { key: 'witr', kind: 'voluntary', start: isha }], forbidden: [], sun: [] });
  assert.equal(ring.dots.length, 1);
  assert.equal(ring.dots[0].r, RC.RP);
  assert.equal(ring.dots[0].next, true);
  assert.match(ring.dots[0].label, /isha/);
  assert.match(ring.dots[0].label, /qiyam/);
  assert.match(ring.dots[0].label, /witr/);
  assert.equal(arcPath(100, 10, 10), '');
  assert.match(arcPath(100, 0, 360), /A100 100 0 1 1 .*A100 100 0 1 1/);
  const p = polar(100, 90);
  assert.ok(Math.abs(p.x - 600) < 1e-9 && Math.abs(p.y - 500) < 1e-9);
});

test('clock: every theme keeps text >= 4.5:1 and marks >= 3:1', () => {
  assert.equal(THEMES.length, 20);
  for (const theme of THEMES) {
    const p = clockPalette(theme);
    for (const k of ['tick', 'tickMinor', 'hour', 'minute', 'second', 'night', 'day', 'red', 'dot', 'vol', 'next']) assert.ok(contrast(p[k], p.face) >= 3, `${theme[0]} ${k} ${contrast(p[k], p.face).toFixed(2)}`);
    for (const bg of [p.face, theme[2], theme[3]]) assert.ok(contrast(p.edge, bg) >= 3, `${theme[0]} edge ${contrast(p.edge, bg).toFixed(2)}`);
    for (const k of ['text', 'muted', 'label', 'labelNext', 'labelRed']) for (const bg of [p.face, theme[3], p.rim]) assert.ok(contrast(p[k], bg) >= 4.5, `${theme[0]} ${k} on ${bg}`);
  }
  assert.ok(contrast(ensureContrast('#777777', '#808080', 4.5), '#808080') >= 4.5);
});

test('clock: wired into the card — digital panel gone from view, readout kept for screen readers, theme variables set', () => {
  assert.match(html, /<g id="clockPrayerRing"><\/g>/);
  assert.match(html, /<section class="weather-pane" id="weatherPane"/);
  assert.doesNotMatch(html, /clockHourLayer|clockMinuteLayer|clockSecondLayer/);
  assert.match(css, /\.clockweather-card > \.clock-readout[^{]*\{ position: absolute !important;/);
  assert.match(css, /rc-edge/);
  assert.match(app, /wx-tile-wide/);
  assert.match(app, /clockPalette\(theme\)/);
  assert.match(app, /function paintPrayerRing\(/);
  // [changed in v5.8.0] RC_VOLUNTARY went with the old ring; the Tiered-steps clock nests voluntary prayers inside their waqt (clockSegments)
  assert.match(app, /function clockSegments\(/);
});

test('weather: URL for the app\'s own coordinates, no key; CSP allows only api.open-meteo.com in addition', () => {
  const url = weatherUrl(23.8103, 90.4125);
  assert.match(url, /^https:\/\/api\.open-meteo\.com\/v1\/forecast\?latitude=23\.8103&longitude=90\.4125&/);
  assert.match(url, /forecast_days=7/);
  assert.doesNotMatch(url, /key|apikey|token/i);
  assert.equal(weatherUrl(null, 3), null);
  assert.equal(weatherUrl(95, 3), null);
  const conf = JSON.parse(readText('../src-tauri/tauri.conf.json', import.meta.url));
  const csp = conf.app.security.csp;
  assert.match(csp, /connect-src 'self' ipc: http:\/\/ipc\.localhost http:\/\/127\.0\.0\.1:1420 ws:\/\/127\.0\.0\.1:1420 https:\/\/api\.open-meteo\.com https:\/\/air-quality-api\.open-meteo\.com"?$/);
  const air = airQualityUrl(23.8103, 90.4125);
  assert.match(air, /^https:\/\/air-quality-api\.open-meteo\.com\/v1\/air-quality\?latitude=23\.8103&longitude=90\.4125&/);
  assert.match(air, /us_aqi/);
  assert.equal(airQualityUrl(null, 3), null);
  assert.equal(aqiBand(42), 'good');
  assert.equal(aqiText(42, 'en'), 'Good');
  assert.equal(aqiText(42, 'bn'), 'ভালো');
  assert.equal(aqiText(301, 'en'), 'Hazardous');
  assert.equal(windDirText(0, 'en'), 'N');
  assert.equal(windDirText(45, 'bn'), 'উ-পূ');
  assert.equal(normalizeAir({ current: { us_aqi: 42, pm2_5: 11.2 } }).us, 42);
  assert.equal(normalizeAir(null), null);
  assert.equal(REFRESH_MS, 15 * 60000);
});

test('weather: live readings, then the saved forecast offline (tagged), then an honest "nothing saved"', () => {
  const fetchedAt = Date.UTC(2026, 11, 6, 12, 5); // 18:05 in Dhaka
  const cache = normalizeWeather(fixture, { lat: 23.8103, lon: 90.4125, fetchedAt });
  assert.equal(cache.hourly.length, 168);
  assert.equal(cache.daily.length, 7);
  assert.equal(cache.hourly[0].t, localToMs(fixture.hourly.time[0], 21600));
  assert.ok(cacheMatches(cache, 23.81, 90.41));
  assert.ok(!cacheMatches(cache, 22.3, 91.8));
  const live = weatherNow(cache, fetchedAt + 2 * 60000, { online: true });
  assert.equal(live.mode, 'live');
  assert.equal(live.now.temp, fixture.current.temperature_2m);
  assert.equal(live.ageMin, 2);
  assert.equal(live.hours.length, 6);
  assert.ok(live.today && live.today.max != null && live.today.min != null);
  const off = weatherNow(cache, fetchedAt + 5 * 3600000, { online: false });
  assert.equal(off.mode, 'forecast');
  const hour = cache.hourly.find(h => h.t <= fetchedAt + 5 * 3600000 && fetchedAt + 5 * 3600000 - h.t < 3600000);
  assert.equal(off.now.temp, hour.temp, 'offline shows this hour from the saved forecast');
  assert.equal(weatherNow(cache, fetchedAt + LIVE_MAX_AGE_MS + 60000, { online: true }).mode, 'forecast', 'stale readings are not called live');
  assert.equal(weatherNow(null, Date.UTC(2026, 11, 6)).mode, 'none');
  assert.equal(weatherNow(cache, fetchedAt + 9 * 86400000).mode, 'none', 'past the saved week: nothing invented');
  assert.equal(next24(cache, fetchedAt).length, 24);
  // the hourly row moves on as each hour passes
  const a = weatherNow(cache, fetchedAt, { online: false }).hours[0].t;
  const b = weatherNow(cache, fetchedAt + 3600000, { online: false }).hours[0].t;
  assert.equal(b - a, 3600000);
});

test('weather: words and numbers in English and Bangla', () => {
  assert.equal(weatherText(0, 'en', false), 'Clear night');
  assert.equal(weatherText(0, 'bn', false), 'পরিষ্কার রাত');
  assert.equal(weatherText(63, 'bn'), 'বৃষ্টি');
  assert.equal(weatherKind(95), 'thunder');
  assert.equal(fmtTemp(22.2, 'bn'), '২২°সে');
  assert.equal(fmtTemp(0, 'en', 'f'), '32°F');
  assert.equal(fmtTemp(0, 'bn', 'f'), '৩২°ফা');
  assert.doesNotMatch(weatherIcon('partly', false), /translate\(-/);
  assert.match(weatherIcon('clear', false), /viewBox="0 0 24 24"/);
  assert.equal(updatedText(2, 'en'), 'Updated 2 min ago');
  assert.equal(updatedText(2, 'bn'), '২ মিনিট আগে হালনাগাদ');
  assert.equal(updatedText(0, 'en'), 'Updated just now');
  assert.doesNotMatch(updatedText(130, 'bn'), /[0-9]/);
});

test('weather: refresh triggers (15 min, online, wake, focus/visible, location) and the expand slot', () => {
  for (const re of [/fetchWeather\('online'\)/, /slept \? 'wake' : 'interval'/, /fetchWeather\('focus'\)/, /fetchWeather\('visible'\)/, /weatherOnLocationChange\(\); \/\/ v4\.1\.0/, /\$\('clockWeatherSlot'\)\?\.append\(\$\('weatherPane'\)\)/]) assert.match(app, re);
  assert.match(html, /id="clockWeatherSlot"/);
});
