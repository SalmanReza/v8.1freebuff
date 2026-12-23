import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readText } from './helpers/read-text.js';
import { STARS } from '../src/sky-data/bsc5-stars.js';
import { SKY_NAMES } from '../src/sky-data/names-en-bn.js';
import { CONSTELLATION_LINES } from '../src/sky-data/constellation-lines.js';
import { loadKernel } from '../src/moon-engine.js';
import { skyAt, bodyAt } from '../src/sky-engine.js';
import {
  constellationOf, solarLongitude, solarLongitudeJ2000, solarDeclination, nextSeason, sunSeasonTrend,
  moonDistanceKm, nextApsis, nextMoonPhases, nextMeteorShowers, METEOR_SHOWERS, nextConjunctions, nextOppositions,
  tonightPlan, nextSkyTransition, skyPhaseAt, intervalsWhere, compassOf, GALACTIC_CENTRE, galacticCentreAt
} from '../src/celestial-guide.js';
import { nextEclipse, clearEclipseCache } from '../src/eclipse.js';
import { TIP_TIMING, createTipController } from '../src/plate-tooltip.js';
import { morningBoundary, splitMorning, morningView, phaseKey, morningName } from '../src/morning.js';
import { serializeLocal, restoreArchive, exportRecords, readRecords, inspectRecord, packRecords } from '../src/record-store.js';
import { setCivilZone } from '../src/civil-time.js';
setCivilZone('Asia/Dhaka');

const app = readText('../src/app.js', import.meta.url);
const html = readText('../index.html', import.meta.url);
const NOW = Date.parse('2026-12-22T13:26:00Z');
const DAY = 86400000;
const LAT = 23.9181, LON = 90.2507;
let loaded = false;
function kernel() {
  if (loaded) return;
  const buf = Buffer.concat([1, 2].map(i => readFileSync(new URL('../kernel-part' + i + '/de442s.bsp.00' + i, import.meta.url))));
  loadKernel(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  loaded = true;
}

test('v8.1.0 tooltip timing: 120 ms appearance, 120 ms switch, 0 ms dismissal, 3 px tolerance', () => {
  assert.deepEqual({ ...TIP_TIMING }, { appear: 120, switch: 120, dismiss: 0, tolerance: 3 });
  let clock = 0, seq = 0;
  const timers = new Map();
  const setTimer = (fn, ms) => { const id = ++seq; timers.set(id, { at: clock + ms, fn }); return id; };
  const clearTimer = id => timers.delete(id);
  const advance = ms => { const end = clock + ms; for (;;) { let next = null; for (const [id, t] of timers) if (t.at <= end && (!next || t.at < next.t.at)) next = { id, t }; if (!next) break; timers.delete(next.id); clock = next.t.at; next.t.fn(); } clock = end; };
  const shows = [], hides = [];
  const tip = createTipController({ setTimer, clearTimer, onShow: h => shows.push(h.key), onHide: h => hides.push(h.key) });
  const A = { key: 'star:1' }, B = { key: 'con:Ori' };
  tip.move(A, 10, 10);
  assert.equal(tip.shown, null, 'nothing shows before the delay');
  advance(119); assert.equal(tip.shown, null);
  advance(1); assert.equal(tip.shown.key, 'star:1'); assert.deepEqual(shows, ['star:1']);
  // Pointer jitter inside 3 px keeps the same target and does not restart a timer.
  tip.move(A, 12, 11); advance(500); assert.deepEqual(shows, ['star:1']);
  // A different target waits 120 ms; the old card stays until then.
  tip.move(B, 40, 40); advance(60); assert.equal(tip.shown.key, 'star:1');
  advance(60); assert.equal(tip.shown.key, 'con:Ori'); assert.deepEqual(shows, ['star:1', 'con:Ori']);
  // Moving back to the first target also switches after 120 ms.
  tip.move(A, 10, 10); advance(120); assert.equal(tip.shown.key, 'star:1');
  // Leaving dismisses at once (0 ms), with no timer left behind.
  const before = shows.length;
  tip.move(null, 80, 80); assert.equal(tip.shown, null); assert.equal(timers.size, 0);
  advance(500); assert.equal(shows.length, before, 'no delayed re-appearance after leaving');
  // A tiny move off the target inside the tolerance keeps the shown card.
  tip.move(A, 10, 10); advance(120); tip.move(null, 11, 10); assert.equal(tip.shown.key, 'star:1');
  tip.leave(); assert.equal(tip.shown, null);
  // refresh() keeps the same target open after a live redraw and closes for another target.
  tip.move(A, 10, 10); advance(120); tip.refresh({ key: 'star:1' }, 10, 10); assert.equal(tip.shown.key, 'star:1');
  tip.refresh({ key: 'star:2' }, 10, 10); assert.equal(tip.shown, null);
});

test('v8.1.0 tooltip targeting: star before constellation, nearest body, only the target is highlighted', () => {
  const hit = app.slice(app.indexOf('function plateTipHitAt'), app.indexOf('function paintPlateTip'));
  const starAt = hit.indexOf("key: 'star:' + best[2]");
  const conAt = hit.indexOf("closest?.('.con-hit')");
  assert.ok(starAt > 0 && conAt > starAt, 'stars are tested before constellation lines');
  assert.match(hit, /let best = null, bd = reach \* reach;/, 'nearest star wins inside the reach');
  assert.match(hit, /const reach = 14 \/ cssPerUnit;/, 'star reach is 14 CSS pixels converted through the rendered plate width');
  const hl = app.slice(app.indexOf('function clearPlateHover'), app.indexOf('function plateTipHitAt'));
  assert.match(hl, /querySelectorAll\('#skyPlateArt \.is-hovered, #skyPlateArt \.is-soft-hovered'\)/);
  assert.match(hl, /if \(el\) el\.classList\.add\('is-hovered'\)/);
  assert.doesNotMatch(hl, /sp-con|softCon/, 'no soft highlight of neighbouring constellation lines');
  assert.match(readText('../src/styles.css', import.meta.url), /#skyPlateArt \.sp-con\.is-hovered/);
});

test('v8.1.0 constellation lookup follows IAU (Roman 1987) boundaries', () => {
  kernel();
  assert.equal(constellationOf(37.9546, 89.2641), 'UMi', 'Polaris');
  assert.equal(constellationOf(101.2872, -16.7161), 'CMa', 'Sirius');
  assert.equal(constellationOf(279.2347, 38.7837), 'Lyr', 'Vega');
  const sun = bodyAt('sun', NOW, 0, 0);
  assert.equal(constellationOf(sun.ra, sun.dec), 'Sgr', 'the Sun on 22 December 2026 is in Sagittarius');
  const moon = bodyAt('moon', NOW, 0, 0);
  assert.ok(constellationOf(moon.ra, moon.dec), 'the Moon always has a constellation');
  const seen = new Set();
  for (let dec = -89; dec <= 89; dec += 4) for (let ra = 0; ra < 360; ra += 4) { const c = constellationOf(ra, dec); if (c) seen.add(c); }
  assert.equal(seen.size, 88, 'every IAU constellation is reachable');
});

test('v8.1.0 Sun guide: apparent longitude, published season instants, declination trend', () => {
  kernel();
  const dec = nextSeason(Date.parse('2026-11-01T00:00:00Z'));
  assert.equal(dec.key, 'decemberSolstice');
  assert.ok(Math.abs(dec.at - Date.parse('2026-12-21T20:50:00Z')) < 15 * 60000, 'December solstice 2026 ~ 20:50 UTC, got ' + new Date(dec.at).toISOString());
  const mar = nextSeason(NOW);
  assert.equal(mar.key, 'marchEquinox');
  assert.ok(Math.abs(mar.at - Date.parse('2027-03-20T20:25:00Z')) < 15 * 60000, 'March equinox 2027 ~ 20:25 UTC, got ' + new Date(mar.at).toISOString());
  const lon = solarLongitude(NOW);
  assert.ok(lon > 270.6 && lon < 271.0, 'apparent solar longitude on 22 Dec 2026: ' + lon);
  const trend = sunSeasonTrend(NOW);
  assert.equal(trend.rising, true, 'declination rises after the December solstice');
  assert.ok(Math.abs(trend.declination + 23.43) < 0.06);
  assert.match(trend.season.en, /Northern winter/);
  assert.match(trend.season.bn, /উত্তর গোলার্ধে শীত/);
  const atSolstice = solarDeclination(dec.at);
  assert.ok(Math.abs(atSolstice + 23.435) < 0.01, 'maximum southern declination at the December solstice');
});

test('v8.1.0 Moon guide: phases, perigee/apogee and distance are self-consistent', () => {
  kernel();
  const phases = nextMoonPhases(NOW);
  assert.equal(phases.length, 4);
  const targetLon = { newMoon: 0, firstQuarter: 90, fullMoon: 180, lastQuarter: 270 };
  const full = phases.find(p => p.key === 'fullMoon');
  assert.ok(Math.abs(full.at - Date.parse('2026-12-24T01:28:00Z')) < 20 * 60000, 'full moon 24 Dec 2026 ~ 01:28 UTC, got ' + new Date(full.at).toISOString());
  const byKey = Object.fromEntries(phases.map(p => [p.key, p.at]));
  assert.ok(byKey.fullMoon < byKey.lastQuarter && byKey.lastQuarter < byKey.newMoon && byKey.newMoon < byKey.firstQuarter, 'chronological from late December 2026 to mid January 2027');
  for (const p of phases) {
    assert.ok(p.at > NOW && p.at < NOW + 40 * DAY, p.key);
    // The phase angle itself (independent bodies) at the returned instant equals the target.
    const m = bodyAt('moon', p.at, 0, 0), s = bodyAt('sun', p.at, 0, 0);
    const rad = Math.PI / 180, eps = 23.4392911 * rad;
    const ecl = (ra, dec) => Math.atan2(Math.sin(ra * rad) * Math.cos(eps) + Math.tan(dec * rad) * Math.sin(eps), Math.cos(ra * rad)) / rad;
    const diff = ((ecl(m.ra, m.dec) - ecl(s.ra, s.dec)) % 360 + 360) % 360;
    const off = Math.abs(((diff - targetLon[p.key] + 540) % 360) - 180);
    assert.ok(off < 0.05, `${p.key} phase angle ${diff} at ${new Date(p.at).toISOString()}`);
  }
  const { perigee, apogee } = nextApsis(NOW);
  assert.ok(perigee && apogee);
  assert.ok(perigee.at > NOW && perigee.at < NOW + 35 * DAY);
  assert.ok(apogee.at > NOW && apogee.at < NOW + 35 * DAY);
  assert.ok(perigee.km < 362000 && apogee.km > 403000, `${perigee.km} / ${apogee.km}`);
  assert.ok(moonDistanceKm(perigee.at - 3600000) > perigee.km && moonDistanceKm(perigee.at + 3600000) > perigee.km, 'perigee is a distance minimum');
  assert.ok(moonDistanceKm(apogee.at - 3600000) < apogee.km && moonDistanceKm(apogee.at + 3600000) < apogee.km, 'apogee is a distance maximum');
  const d = moonDistanceKm(NOW);
  assert.ok(d > 350000 && d < 410000);
});

test('v8.1.0 Upcoming events: meteor showers, conjunctions and oppositions come from the bundled sources', () => {
  kernel();
  assert.equal(METEOR_SHOWERS.length, 16);
  const showers = nextMeteorShowers(NOW, LAT, LON, 3);
  assert.equal(showers.length, 3);
  for (const s of showers) {
    assert.ok(s.at > NOW && s.at < NOW + 400 * DAY);
    const src = METEOR_SHOWERS.find(m => m.code === s.code);
    const lonAt = solarLongitudeJ2000(s.at);
    const diff = Math.abs(((lonAt - src.lambda + 540) % 360) - 180);
    assert.ok(diff < 0.05, `${s.code} solar longitude ${lonAt} vs ${src.lambda}`);
    assert.ok(['good', 'fair', 'poor', 'low', 'none'].includes(s.quality));
    assert.ok(s.maxAlt >= -90 && s.maxAlt <= 90);
  }
  assert.ok(showers[0].at <= showers[1].at && showers[1].at <= showers[2].at, 'chronological');
  const names = showers.map(s => s.en);
  assert.ok(names.includes('Ursids') && names.includes('Quadrantids'), 'Ursids (22 Dec) then Quadrantids (3 Jan): ' + names.join(', '));
  const conj = nextConjunctions(NOW, LAT, LON, 3);
  assert.equal(conj.length, 3);
  for (const c of conj) { assert.ok(c.at > NOW && c.sep <= 3.05, `${c.nameEn} ${c.sep}`); assert.ok(c.nameEn && c.nameBn); }
  assert.ok(conj[0].at <= conj[1].at);
  const opp = nextOppositions(NOW);
  assert.ok(opp.length >= 1);
  for (const o of opp) {
    assert.ok(o.at > NOW && o.at < NOW + 950 * DAY);
    const at = bodyAt(o.id, o.at, 0, 0).elong, before = bodyAt(o.id, o.at - 2 * DAY, 0, 0).elong, after = bodyAt(o.id, o.at + 2 * DAY, 0, 0).elong;
    assert.ok(at > 165 && at >= before && at >= after, `${o.id} opposition elongation ${at}`);
  }
});

test('v8.1.0 Tonight plan, sky phases and galactic centre stay inside the local day', () => {
  kernel();
  const sky = skyAt(NOW, LAT, LON, STARS);
  const plan = tonightPlan(sky, NOW, LAT, LON);
  const { from, to } = plan.window;
  assert.equal(to - from, DAY);
  const sum = plan.darkness.intervals.reduce((s, i) => s + (i.end - i.start), 0);
  assert.equal(plan.darknessMs, sum);
  for (const i of plan.darkness.intervals) assert.ok(i.start >= from && i.end <= to && i.end > i.start);
  for (const m of plan.moonless) assert.ok(m.start >= from && m.end <= to);
  if (plan.best) assert.ok(plan.darkness.intervals.some(d => plan.best.start >= d.start && plan.best.end <= d.end));
  assert.ok(plan.peakStars > 0 && plan.peakStars < STARS.length);
  assert.ok(['none', 'low', 'moderate', 'high'].includes(plan.moonLevel));
  assert.ok(plan.moonLevel !== 'none', 'a 98% Moon interferes tonight');
  assert.equal(plan.mwBest, null, 'galactic centre is not observable during darkness at Dhaka in late December');
  for (const [alt, phase] of [[5, 'day'], [-1, 'civil'], [-8, 'nautical'], [-15, 'astronomical'], [-20, 'night']]) assert.equal(skyPhaseAt(alt), phase);
  assert.equal(skyPhaseAt(-0.833), 'civil');
  const tr = plan.transition;
  assert.ok(tr.at > NOW && tr.at <= NOW + 30 * 3600000);
  const before = skyPhaseAt(bodyAt('sun', tr.at - 60000, LAT, LON).alt), after = skyPhaseAt(bodyAt('sun', tr.at + 60000, LAT, LON).alt);
  assert.notEqual(before, after, 'a real phase change at the transition instant');
  const gc = galacticCentreAt(NOW, LAT, LON);
  assert.ok(gc.alt < -20, 'the galactic centre is far below the evening horizon in late December: ' + gc.alt.toFixed(1));
  assert.ok(gc.az >= 0 && gc.az < 360);
  const gcMid = galacticCentreAt(Date.parse('2027-06-21T18:00:00Z'), LAT, LON);
  assert.ok(gcMid.alt > 25 && gcMid.alt < 40, 'south of the zenith at local midnight in June: ' + gcMid.alt.toFixed(1));
  assert.equal(compassOf(0), 'N'); assert.equal(compassOf(90), 'E'); assert.equal(compassOf(90, true), 'পূ');
  assert.ok(Math.abs(GALACTIC_CENTRE.ra - 266.41683) < 1e-6);
  const intervals = intervalsWhere(t => t, () => true, 0, 1000, 100);
  assert.deepEqual(intervals, [{ start: 0, end: 1000 }]);
});

test('v8.1.0 local eclipses: the kind filter returns only the requested eclipse type', () => {
  kernel();
  clearEclipseCache();
  const from = new Date('2026-12-23T00:00:00Z');
  const solar = nextEclipse(from, LAT, LON, { kind: 'solar' });
  const lunar = nextEclipse(from, LAT, LON, { kind: 'lunar' });
  if (solar) { assert.equal(solar.kind, 'solar'); assert.ok(solar.covered > 0 && solar.covered <= 1); assert.ok(solar.peak >= from); assert.ok(solar.end > solar.start); }
  if (lunar) { assert.equal(lunar.kind, 'lunar'); assert.ok(lunar.covered > 0 && lunar.covered <= 1); assert.ok(lunar.peak >= from); }
  clearEclipseCache();
  const solarAtLondon = nextEclipse(new Date('2027-08-01T00:00:00Z'), 51.5074, -0.1278, { kind: 'solar' });
  assert.ok(solarAtLondon, 'the 2 August 2027 total solar eclipse is visible from London');
  assert.equal(solarAtLondon.peak.toISOString().slice(0, 10), '2027-08-02', 'the 2 August 2027 eclipse, got ' + solarAtLondon.peak.toISOString());
  assert.ok(solarAtLondon.covered > 0.2, 'London sees a partial eclipse, covered fraction ' + solarAtLondon.covered);
});

test('v8.1.0 Ishraq and Duha: one record-aware state decides the morning phase', () => {
  const sunrise = Date.parse('2026-12-23T00:38:15Z');       // 06:38:15 Dhaka
  const noon = Date.parse('2026-12-23T05:58:04Z');          // 11:58:04 Dhaka
  const zawal = Date.parse('2026-12-23T05:56:53Z');
  const ishraqStart = Date.parse('2026-12-23T01:01:54Z');
  const cut = morningBoundary({ sunrise: new Date(sunrise), solarRise: new Date(sunrise), solarNoon: new Date(noon), ishraqStart: new Date(ishraqStart), zawalStart: new Date(zawal) }).getTime();
  assert.equal(cut, Math.round((sunrise + noon) / 2), 'midpoint between sunrise and solar noon');
  assert.equal(cut, Date.parse('2026-12-23T03:18:09.500Z'));
  const event = { key: 'duha', kind: 'voluntary', start: new Date(ishraqStart), end: new Date(zawal), earlyEnd: new Date(cut) };
  const phases = splitMorning(event);
  assert.deepEqual(phases.map(p => p.phase), ['ishraq', 'duha']);
  assert.equal(phases[0].start.getTime(), ishraqStart); assert.equal(phases[0].end.getTime(), cut);
  assert.equal(phases[1].start.getTime(), cut); assert.equal(phases[1].end.getTime(), zawal);
  assert.equal(phases[0].key, 'duha');
  // Just before, exactly at, and just after the boundary, with and without a recorded Ishraq.
  for (const [t, done, phase, active] of [[cut - 1, false, 'ishraq', true], [cut, false, 'duha', true], [cut + 1, false, 'duha', true], [cut - 1, true, 'duha', false], [cut, true, 'duha', true], [cut + 1, true, 'duha', true]]) {
    const view = morningView(event, t, done);
    assert.equal(view.phase, phase, `${new Date(t).toISOString()} done=${done}`);
    assert.equal(view.start.getTime(), phase === 'ishraq' ? ishraqStart : cut);
    assert.equal(view.end.getTime(), phase === 'ishraq' ? cut : zawal);
    assert.equal(view.start.getTime() <= t && t < view.end.getTime(), active, 'an early-recorded Ishraq leaves no open voluntary window before Duha begins');
    assert.equal(morningName(view.phase, 'en'), phase === 'ishraq' ? 'Ishraq' : 'Duha');
    assert.equal(morningName(view.phase, 'bn'), phase === 'ishraq' ? 'ইশরাক' : 'দুহা');
    const other = morningView(event, t, done);
    assert.equal(phaseKey(other, t), phase);
  }
  // Routes in the interface carry that one state.
  assert.match(app, /const earlyDone = !\!\(raw\?\.key === 'duha' && dayRecord\(raw\.date, false\)\.morning\?\.ishraq\);/);
  assert.match(app, /let active = morningView\(raw, now, earlyDone\);\n  if \(active && now < active\.start\) active = null;/);
  assert.match(app, /data-live-phase="\$\{event\.phase\}"/);
  assert.match(app, /openPrayerPage\(phase \|\| button\.dataset\.liveDescription\.split\(':'\)\[1\], new Date\(\), \!\!phase\)/);
  assert.match(app, /if \(ev && \(phase === 'ishraq' \|\| now >= ev\.earlyEnd\)\)/);
  assert.match(app, /due\.key==="duha"\|\|due\.key==="ishraq"\?morningName\(due\.key,lang\(\)\):prayerName\(due\.key\)/);
  assert.match(app, /const key=morning&&\!fixedPhase\?infoPhase\(infoDay\):prayerPageKey;/);
});

test('v8.1.0 Prayer History calendar: five views, four layer filters, Hijri dates, existing storage only', () => {
  assert.match(html, /<main id="historyView"/);
  for (const id of ['historyBack', 'historyViews', 'historyPrev', 'historyNext', 'historyToday', 'historyPeriod', 'historyFilters', 'historyPick', 'historyStats', 'historyBody']) assert.ok(html.includes(`id="${id}"`), id);
  assert.match(html, /id="openPrayerHistory"[^>]*>[\s\S]*?<span>Prayer History<\/span>/);
  assert.match(app, /const HISTORY_VIEWS = \[\['day', 'Day', 'দিন'\], \['week', 'Week', 'সপ্তাহ'\], \['month', 'Month', 'মাস'\], \['year', 'Year', 'বছর'\], \['all', 'All records', 'সব রেকর্ড'\]\]/);
  assert.match(app, /const HISTORY_FILTERS = \[\['fard', 'Fard', 'ফরজ'\], \['sunnah', 'Sunnah', 'সুন্নাত'\], \['nafl', 'Nafl', 'নফল'\], \['voluntary', 'Voluntary', 'নফল ইবাদত'\]\]/);
  const section = app.slice(app.indexOf('/* ---------- v8.1.0 I: dedicated Prayer History calendar'), app.indexOf("/* Settings > Calculation profile keeps today's prohibited intervals"));
  assert.ok(section.length > 8000);
  assert.doesNotMatch(section, /state\.history\s*\[[^\]]*\]\s*=/, 'the calendar never writes a second copy of history');
  assert.doesNotMatch(section, /\bsave\(\)/, 'history views do not persist anything');
  assert.match(section, /hijriParts\(date\)/);
  assert.match(section, /histRecordedAt/);
  assert.doesNotMatch(section, /toISOString\(\)\.slice\(0, 10\)/, 'no fabricated timestamps');
  assert.match(section, /figureSvg\(layers\.flags/);
  assert.match(section, /openWeeklyDay\(key\)/, 'existing day record and corrections stay reachable');
  // Home record: compact header only.
  const home = html.slice(html.indexOf('weekly-progress-heading'), html.indexOf('id="weeklyReview"'));
  assert.doesNotMatch(home, /recordScale|recordPeriod|recordPrev|recordNext|recordNow|recordDate/);
  assert.doesNotMatch(app, /week-foot/);
});

test('v8.1.0 a century of records: compact archive, lossless restore and gzip backup', async () => {
  const start = Date.UTC(1926, 0, 1, 12), end = Date.UTC(2025, 11, 31, 12);
  const history = {};
  let count = 0;
  for (let t = start; t <= end; t += DAY) {
    const k = new Date(t).toISOString().slice(0, 10);
    const i = count % 7;
    history[k] = i === 0
      ? { fard: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }, rakahs: { fajr: 4, dhuhr: 6 }, at: { 'fard:fajr': [8, 330], 'fard:dhuhr': [20, 760] } }
      : i === 3 ? { fard: { fajr: true, dhuhr: true }, voluntary: { duha: true }, morning: { ishraq: { time: t - 20000000, count: 2 } } }
      : { fard: { fajr: true, maghrib: true } };
    count++;
  }
  assert.equal(count, 36525, '100 years including 25 leap days');
  const cutoff = '2026-11-07';
  const t0 = process.hrtime.bigint();
  const packed = serializeLocal({ history }, cutoff);
  const packedMs = Number(process.hrtime.bigint() - t0) / 1e6;
  const raw = JSON.stringify({ history });
  assert.ok(packed.length * 3 < raw.length, `packed ${packed.length} vs raw ${raw.length}`);
  const parsed = JSON.parse(packed);
  assert.ok(parsed.archive && parsed.archive.version === 1);
  assert.ok(parsed.archive.shapes.length <= 4, 'a century with three record shapes needs at most three shape strings');
  const archivedDays = Object.keys(parsed.archive.days).length;
  const recentDays = Object.keys(parsed.history).length;
  assert.equal(archivedDays + recentDays, count, 'no day is lost or duplicated');
  const restored = restoreArchive(parsed.history, parsed.archive, true);
  assert.equal(Object.keys(restored).length, count);
  const sample = '1955-06-15', other = '2001-03-04';
  assert.deepEqual(inspectRecord(restored, sample), history[sample]);
  assert.deepEqual(inspectRecord(restored, other), history[other]);
  assert.equal(typeof Object.getOwnPropertyDescriptor(restored, sample).get, 'function', 'archived days load on demand');
  let sum = 0;
  for (const k of Object.keys(restored)) { const r = inspectRecord(restored, k); sum += r.fard ? Object.keys(r.fard).filter(x => r.fard[x]).length : 0; }
  let expect = 0;
  for (const k of Object.keys(history)) expect += Object.keys(history[k].fard).filter(x => history[k].fard[x]).length;
  assert.equal(sum, expect, 'every archived day decodes to the original record');
  // Backup file: gzip, full round trip, same records, smaller than the raw archive.
  const file = await exportRecords({ history }, {}, '8.1.0');
  const magic = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  if (globalThis.CompressionStream) { assert.equal(magic[0], 31); assert.equal(magic[1], 139, 'gzip backup'); }
  const back = await readRecords(file);
  assert.equal(back.appVersion, '8.1.0');
  assert.equal(Object.keys(back.data.history).length, count);
  assert.deepEqual(inspectRecord(back.data.history, '1926-01-01'), history['1926-01-01']);
  assert.deepEqual(inspectRecord(back.data.history, '2025-12-31'), history['2025-12-31']);
  assert.ok(file.size * 10 < raw.length, `backup ${file.size} bytes vs raw ${raw.length}`);
  // A second pack of the restored century is stable (no growth, no duplicates).
  const again = packRecords(restored, cutoff);
  assert.equal(Object.keys(again.archive.days).length + Object.keys(again.history).length, count);
  assert.ok(packedMs < 15000, 'packing 100 years stays interactive: ' + packedMs.toFixed(0) + ' ms');
});

test('v8.1.0 localisation and settings structure: twelve sections, no sidebar, bilingual labels', () => {
  const dict = app.slice(app.indexOf('const BN_TEXT = {'));
  for (const key of ['Location', 'Prayer calculation', 'Appearance', 'Language and fonts', 'Sound and completion feedback', 'Time adjustments', 'Windows and reminders', 'Reward messages', 'Prayer recovery', 'Backup and reset', 'Qur’an reading', 'Sources and licences', 'LOCATION', 'PRAYER CALCULATION', 'LANGUAGE AND FONTS', 'SOUND AND COMPLETION FEEDBACK', 'WINDOWS AND REMINDERS', 'REWARD MESSAGES', 'PRAYER RECOVERY', 'BACKUP AND RESET', 'QUR’AN READING', 'SOURCES AND LICENCES', 'Prayer History']) {
    const esc = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(dict, new RegExp(`['"]${esc}['"]\\s*:\\s*['"][^'"]*[\\u0980-\\u09FF]`), key);
  }
  const sections = [...html.matchAll(/<section class="settings-card panel[^"]*"[^>]*>([\s\S]*?)<\/section>/g)].map(m => (m[1].match(/<h2>([^<]+)<\/h2>/) || [])[1]);
  assert.deepEqual(sections, ['Location', 'Prayer calculation', 'Appearance', 'Language and fonts', 'Sound and completion feedback', 'Time adjustments', 'Windows and reminders', 'Reward messages', 'Prayer recovery', 'Backup and reset', 'Qur’an reading', 'Sources and licences']);
  for (const id of ['themePreview', 'languageSelect', 'enFontSelect', 'uiFontSelect', 'compactToggle', 'clockFormatSelect', 'tempUnitSelect', 'soundToggle', 'tickSoundToggle', 'tickStyleSelect', 'adjustmentGrid', 'hijriAdjustSelect', 'startupToggle', 'notificationsToggle', 'eventReminderSettings', 'preReminderSettings', 'prefReminders', 'showRewardText', 'voluntarySeconds', 'recoveryHold', 'exportData', 'replaceBackup', 'mergeBackup', 'resetData', 'blessedSettings', 'aboutSources']) assert.ok(html.includes(`id="${id}"`), id);
  assert.equal(html.includes('preferencesIndex'), false);
  assert.equal(html.includes('preferences-layout'), false);
  assert.equal(app.includes('syncPreferenceIndex'), false);
  assert.doesNotMatch(html, /themeMode|smoothToggle|themeFadeToggle|fontDemo/, 'no theme mode, smooth-transition switch or font demonstration panel');
  assert.match(html, /Theme transitions stay on\./);
  assert.equal(readText('../src/desktop.css', import.meta.url).includes('preferencesIndex'), false, 'no sidebar rules remain in desktop.css');
});
