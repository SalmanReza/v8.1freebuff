/* v8.1.0 celestial guide: the astronomy behind the three lower cards of the expanded astrolabe page.
   Everything here is computed on this device from the same sources as the sky plate:
   - Sun, Moon and planets: the bundled NASA JPL DE442S kernel (sky-engine.js / vendor/moon-sighting.js, MIT).
   - Stars: Yale BSC5 pack (public domain).
   - Constellations: IAU boundaries, Roman (1987) catalogue VI/42, stored in sky-data/constellation-boundaries.js.
   - Meteor shower peaks: IMO Meteor Shower Calendar working list (solar longitude, equinox J2000, radiant, ZHR).
   Pure functions of (instant, latitude, longitude) and the current sky object. No DOM. */
import { RAD, norm, bodyAt, lastDeg, precessionAt, toDate, altAz } from './sky-engine.js';
import { planetVisibility, skyBrightness } from './sky-brightness.js';
import { preciseMoonPhase } from './moon-engine.js';
import { getKernel, computeTimeScales, jdTTtoET, getMoonGeocentricState } from './vendor/moon-sighting.js';
import { CONSTELLATION_BOUNDARIES } from './sky-data/constellation-boundaries.js';
import { CivilDate as Date } from './civil-time.js';

const DAY = 86400000, HOUR = 3600000, MIN = 60000;
const wrap180 = d => ((d + 540) % 360) - 180;
const EPS_J2000 = 23.4392911;
const SIDEREAL_DEG_PER_DAY = 360.98564736629;

/* ---------- constellation of a position (J2000 equatorial, degrees) ---------- */
/** Precess J2000 equatorial to the B1875 equinox used by the Roman (1987) boundary table (IAU 1976). */
function toB1875(raDeg, decDeg) {
  const t = -1.25, s = 1 / 3600, t2 = t * t, t3 = t2 * t;
  const zeta = (2306.2181 * t + 0.30188 * t2 + 0.017998 * t3) * s * RAD;
  const z = (2306.2181 * t + 1.09468 * t2 + 0.018203 * t3) * s * RAD;
  const th = (2004.3109 * t - 0.42665 * t2 - 0.041833 * t3) * s * RAD;
  const a = raDeg * RAD + zeta, d = decDeg * RAD;
  const A = Math.cos(d) * Math.sin(a);
  const B = Math.cos(th) * Math.cos(d) * Math.cos(a) - Math.sin(th) * Math.sin(d);
  const C = Math.sin(th) * Math.cos(d) * Math.cos(a) + Math.cos(th) * Math.sin(d);
  return [norm((Math.atan2(A, B) + z) / RAD), Math.asin(Math.max(-1, Math.min(1, C))) / RAD];
}
/** IAU constellation abbreviation (e.g. 'Sgr') for a J2000 right ascension and declination, in degrees. */
export function constellationOf(raJ2000, decJ2000) {
  if (!Number.isFinite(raJ2000) || !Number.isFinite(decJ2000)) return null;
  const [ra, dec] = toB1875(raJ2000, decJ2000);
  const h = norm(ra) / 15;
  for (const [a, b, decLow, abbr] of CONSTELLATION_BOUNDARIES) {
    if (dec < decLow) continue;
    if (a <= b ? (h >= a && h < b) : (h >= a || h < b)) return abbr;
  }
  return null;
}

/* ---------- the Sun ---------- */
function sunEqJ2000(ms) { const b = bodyAt('sun', ms, 0, 0); return [b.ra, b.dec]; }
function eclipticOf(ra, dec, epsDeg) {
  const e = epsDeg * RAD, a = ra * RAD, d = dec * RAD;
  return {
    lon: norm(Math.atan2(Math.sin(a) * Math.cos(e) + Math.tan(d) * Math.sin(e), Math.cos(a)) / RAD),
    lat: Math.asin(Math.max(-1, Math.min(1, Math.sin(d) * Math.cos(e) - Math.cos(d) * Math.sin(e) * Math.sin(a)))) / RAD
  };
}
/* Leading nutation/aberration terms (Meeus, Astronomical Algorithms, ch. 25): the geometric longitude of date
   becomes the apparent longitude the equinox is defined by. Without them season instants come ~8 minutes early. */
function solarApparent(ms) {
  const [ra, dec] = sunEqJ2000(ms);
  const P = precessionAt(ms);
  const [raD, decD] = toDate(ra, dec, P.jd, P);
  const geo = eclipticOf(raD, decD, P.eps).lon;
  const T = (ms - 946728000000) / 3155760000000; // Julian centuries from J2000.0
  const om = (125.04452 - 1934.136261 * T) * RAD;
  return { lon: norm(geo - 0.00569 - 0.00478 * Math.sin(om)), eps: P.eps + 0.00256 * Math.cos(om) };
}
/** Sun's apparent ecliptic longitude of date (degrees, 0 = March equinox). */
export function solarLongitude(ms) {
  return solarApparent(ms).lon;
}
/** Sun's ecliptic longitude on the J2000 equinox (degrees); the scale used by the meteor-shower list. */
export function solarLongitudeJ2000(ms) {
  const [ra, dec] = sunEqJ2000(ms);
  return eclipticOf(ra, dec, EPS_J2000).lon;
}
/** Sun's apparent declination of date (degrees). */
export function solarDeclination(ms) {
  const { lon, eps } = solarApparent(ms);
  return Math.asin(Math.max(-1, Math.min(1, Math.sin(eps * RAD) * Math.sin(lon * RAD)))) / RAD;
}
export const SEASONS = Object.freeze([
  { key: 'marchEquinox', lon: 0, en: 'March equinox', bn: 'মার্চ বিষুব' },
  { key: 'juneSolstice', lon: 90, en: 'June solstice', bn: 'জুন অয়নান্ত' },
  { key: 'septemberEquinox', lon: 180, en: 'September equinox', bn: 'সেপ্টেম্বর বিষুব' },
  { key: 'decemberSolstice', lon: 270, en: 'December solstice', bn: 'ডিসেম্বর অয়নান্ত' }
]);
/** First instant at or after ms when solar longitude of date equals target (degrees). */
function nextSolarLongitude(ms, target, fn = solarLongitude, ratePerDay = 0.9856) {
  const f = t => wrap180(fn(t) - target);
  const cur = f(ms);
  if (cur === 0) return ms;
  const ahead = cur < 0 ? -cur : 360 - cur;
  let lo = ms + (ahead / ratePerDay) * DAY - 2.5 * DAY;
  let hi = lo + 5 * DAY;
  let flo = f(lo);
  for (let g = 0; flo > 0 && g < 8; g++) { lo -= DAY; flo = f(lo); }
  let fhi = f(hi);
  for (let g = 0; fhi < 0 && g < 8; g++) { hi += DAY; fhi = f(hi); }
  if (!(flo < 0 && fhi > 0)) return null;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, fm = f(mid); if (fm < 0) lo = mid; else hi = mid; }
  return Math.round((lo + hi) / 2);
}
/** Next equinox or solstice after ms: { key, en, bn, at, lon }. */
export function nextSeason(ms) {
  let best = null;
  for (const s of SEASONS) {
    const at = nextSolarLongitude(ms, s.lon);
    if (at != null && at > ms && (!best || at < best.at)) best = { ...s, at };
  }
  return best;
}
/** Northern-hemisphere season name and declination trend for the Sun at ms. */
export function sunSeasonTrend(ms) {
  const lon = solarLongitude(ms);
  const seasonIndex = Math.floor(norm(lon) / 90) % 4;
  const season = [
    { en: 'Northern spring · Southern autumn', bn: 'উত্তর গোলার্ধে বসন্ত · দক্ষিণে শরৎ' },
    { en: 'Northern summer · Southern winter', bn: 'উত্তর গোলার্ধে গ্রীষ্ম · দক্ষিণে শীত' },
    { en: 'Northern autumn · Southern spring', bn: 'উত্তর গোলার্ধে শরৎ · দক্ষিণে বসন্ত' },
    { en: 'Northern winter · Southern summer', bn: 'উত্তর গোলার্ধে শীত · দক্ষিণে গ্রীষ্ম' }
  ][seasonIndex];
  const d0 = solarDeclination(ms), d1 = solarDeclination(ms + DAY);
  const rate = d1 - d0;
  return { longitude: lon, season, declination: d0, ratePerDay: rate, rising: rate >= 0 };
}

/* ---------- the Moon ---------- */
/** Geocentric distance to the Moon (km) from DE442S. */
export function moonDistanceKm(ms) {
  const k = getKernel(); if (!k) return NaN;
  const ts = computeTimeScales(new Date(ms));
  const p = getMoonGeocentricState(k, jdTTtoET(ts.jdTT)).position;
  return Math.hypot(p[0], p[1], p[2]);
}
function refineExtremum(center, halfSpan, fn, min) {
  const g = (Math.sqrt(5) - 1) / 2;
  let a = center - halfSpan, b = center + halfSpan;
  const f = t => fn(t) * (min ? 1 : -1);
  let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < 36; i++) {
    if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); }
    else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); }
  }
  return Math.round((a + b) / 2);
}
/** Next perigee and apogee after ms (geocentric distance extrema from DE442S). */
export function nextApsis(ms) {
  const step = 6 * HOUR;
  let prevT = ms, prev = moonDistanceKm(ms), prev2 = moonDistanceKm(ms - step);
  let perigee = null, apogee = null;
  for (let i = 1; i <= 36 * 4 && (!perigee || !apogee); i++) {
    const t = ms + i * step, d = moonDistanceKm(t);
    if (!perigee && prev < prev2 && prev <= d) { const at = refineExtremum(prevT, step, moonDistanceKm, true); perigee = { at, km: moonDistanceKm(at) }; }
    if (!apogee && prev > prev2 && prev >= d) { const at = refineExtremum(prevT, step, moonDistanceKm, false); apogee = { at, km: moonDistanceKm(at) }; }
    prev2 = prev; prev = d; prevT = t;
  }
  return { perigee, apogee };
}
/** Moon constellation from its DE442S geocentric ICRS position. */
export function moonConstellation(ms) { const b = bodyAt('moon', ms, 0, 0); return constellationOf(b.ra, b.dec); }
/** Waxing/waning and distance trend of the Moon. */
export function moonTrend(ms, sky) {
  const b = sky?.now?.moon;
  const illum = b ? b.illum : null, waxing = b ? b.east : null;
  const before = moonDistanceKm(ms - 6 * HOUR), after = moonDistanceKm(ms + 6 * HOUR);
  const kmPerDay = (after - before) * 4;
  return { illum, waxing, kmPerDay, approaching: kmPerDay < 0, ageDays: sky?.moon?.ageDays ?? null };
}

/* ---------- planets ---------- */
export const PLANET_IDS = Object.freeze(['mercury', 'venus', 'mars', 'jupiter', 'saturn']);
export function planetSummary(sky) {
  const items = PLANET_IDS.map(id => ({ id, ...sky.now[id], visibility: planetVisibility(sky, sky.now[id]) }));
  const above = items.filter(p => p.alt > 0);
  const observable = items.filter(p => p.alt > 0 && p.visibility >= 0.5).sort((a, b) => a.mag - b.mag);
  return { items, above, observable, brightest: observable[0] || null };
}

/* ---------- stars ---------- */
export function starSummary(sky) {
  const stars = sky.stars || [], visibility = sky.bright?.visibility;
  let above = 0, observable = 0, brightest = null, brightestAbove = null, zenith = null;
  for (const s of stars) {
    if (!(s.alt > 0)) continue;
    above++;
    if (!brightestAbove || s.v < brightestAbove.v) brightestAbove = s;
    if (!zenith || s.alt > zenith.alt) zenith = s;
    if (visibility && visibility(s.v, s.alt, s.az) >= 0.5) {
      observable++;
      if (!brightest || s.v < brightest.v) brightest = s;
    }
  }
  return { above, observable, brightest, brightestAbove, zenith, limiting: sky.limMag };
}

/* ---------- constellations ---------- */
/** Next time a celestial point (J2000 RA/Dec) rises above the horizon, or null if it never sets / never rises. */
export function nextRiseTime(ms, lat, lon, raJ2000, decJ2000) {
  const P = precessionAt(ms);
  const [ra, dec] = toDate(raJ2000, decJ2000, P.jd, P);
  const lst = lastDeg(ms, lon);
  const H = norm(lst - ra);
  const cosH0 = -Math.tan(lat * RAD) * Math.tan(dec * RAD);
  if (cosH0 <= -1 || cosH0 >= 1) return null;
  const H0 = Math.acos(cosH0) / RAD;
  const dtHours = norm((360 - H0) - H) / (SIDEREAL_DEG_PER_DAY / 24);
  return ms + dtHours * HOUR;
}
export function constellationSummary(sky, ms, lat, lon, cen, lines) {
  const byHr = new Map((sky.stars || []).map(s => [s.hr, s]));
  const memberOf = new Map();
  const stats = [];
  const src = lines || {};
  for (const [abbr, segs] of Object.entries(src)) {
    let any = false, all = true, count = 0, brightest = null;
    for (const seg of segs) for (const hr of seg) {
      const s = byHr.get(hr); if (!s) continue;
      memberOf.set(hr, abbr);
      count++;
      if (s.alt > 0) { any = true; if (!brightest || s.v < brightest.v) brightest = { ...s, abbr }; } else all = false;
      if (!memberOf.has(s.hr)) memberOf.set(s.hr, abbr);
    }
    if (!count) continue;
    stats.push({ abbr, anyAbove: any, fullyRisen: any && all, brightest });
  }
  const above = stats.filter(c => c.anyAbove);
  const fullyRisen = stats.filter(c => c.fullyRisen);
  const zenithStar = starSummary(sky).zenith;
  const zenithAbbr = zenithStar ? (memberOf.get(zenithStar.hr) || constellationOf(zenithStar.ra0, zenithStar.dec0)) : null;
  let nextRise = null;
  for (const c of stats) {
    if (c.anyAbove) continue;
    const at = cen?.[c.abbr] ? nextRiseTime(ms, lat, lon, cen[c.abbr][0], cen[c.abbr][1]) : null;
    if (at != null && (!nextRise || at < nextRise.at)) nextRise = { abbr: c.abbr, at };
  }
  let prominent = null;
  for (const c of above) if (c.brightest && (!prominent || c.brightest.v < prominent.v)) prominent = c.brightest;
  return { above, fullyRisen, zenithAbbr, nextRise, prominent };
}

/* ---------- Milky Way (galactic centre, Sgr A*, J2000) ---------- */
export const GALACTIC_CENTRE = Object.freeze({ ra: 266.41683, dec: -29.00781 });
const COMPASS_EN = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const COMPASS_BN = ['উ', 'উউপূ', 'উপূ', 'পূউপূ', 'পূ', 'পূদপূ', 'দপূ', 'দদপূ', 'দ', 'দদপ', 'দপ', 'পদপ', 'প', 'পউপ', 'উপ', 'উউপ'];
export function compassOf(az, bn = false) { return (bn ? COMPASS_BN : COMPASS_EN)[Math.round(norm(az) / 22.5) % 16]; }
export function galacticCentreAt(ms, lat, lon) {
  const P = precessionAt(ms);
  const [ra, dec] = toDate(GALACTIC_CENTRE.ra, GALACTIC_CENTRE.dec, P.jd, P);
  const lst = lastDeg(ms, lon);
  const [alt, az] = altAz(ra, dec, lst, lat);
  return { alt, az, ra, dec };
}
/** Next transit of the galactic centre over the local meridian. */
export function galacticCentreTransit(ms, lon) {
  const P = precessionAt(ms);
  const [ra] = toDate(GALACTIC_CENTRE.ra, GALACTIC_CENTRE.dec, P.jd, P);
  const lst = lastDeg(ms, lon);
  const hours = norm(ra - lst) / (SIDEREAL_DEG_PER_DAY / 24);
  return ms + hours * HOUR;
}

/* ---------- sampling helpers ---------- */
/** Intervals in [from, to] where pred(fn(t)) holds, with edges refined by bisection. */
export function intervalsWhere(fn, pred, from, to, step = 10 * MIN, refine = 18) {
  const out = [];
  let prevT = from, prev = pred(fn(from)), start = prev ? from : null;
  for (let t = Math.min(from + step, to); ; t = Math.min(t + step, to)) {
    const cur = pred(fn(t));
    if (cur !== prev) {
      let lo = prevT, hi = t, flo = prev;
      for (let i = 0; i < refine; i++) { const mid = (lo + hi) / 2, fm = pred(fn(mid)); if (fm === flo) lo = mid; else hi = mid; }
      const edge = Math.round((lo + hi) / 2);
      if (cur) start = edge; else if (start != null && edge > start) { out.push({ start, end: edge }); start = null; }
    }
    prev = cur; prevT = t;
    if (t >= to) break;
  }
  if (start != null && to > start) out.push({ start, end: to });
  return out;
}
const totalMs = list => list.reduce((sum, i) => sum + (i.end - i.start), 0);
const longest = list => list.reduce((best, i) => (!best || i.end - i.start > best.end - best.start ? i : best), null);
function intersect(a, b) {
  const out = [];
  for (const x of a) for (const y of b) { const s = Math.max(x.start, y.start), e = Math.min(x.end, y.end); if (e > s) out.push({ start: s, end: e }); }
  return out.sort((x, y) => x.start - y.start);
}

/* ---------- Tonight's Sky ---------- */
/** Sky phase word from the Sun's altitude (degrees). */
export function skyPhaseAt(sunAlt) {
  return sunAlt > -0.833 ? 'day' : sunAlt > -6 ? 'civil' : sunAlt > -12 ? 'nautical' : sunAlt > -18 ? 'astronomical' : 'night';
}
const PHASE_LABEL = {
  day: ['Day', 'দিন'], civil: ['Civil twilight', 'বেসামরিক গোধূলি'], nautical: ['Nautical twilight', 'নৌ গোধূলি'],
  astronomical: ['Astronomical twilight', 'জ্যোতির্জ্ঞানিক গোধূলি'], night: ['Astronomical night', 'জ্যোতির্জ্ঞানিক রাত']
};
/** Next change of the Sun's twilight phase after ms. */
export function nextSkyTransition(ms, lat, lon) {
  const alt = t => bodyAt('sun', t, lat, lon).alt;
  const nowPhase = skyPhaseAt(alt(ms));
  const step = 5 * MIN;
  let prevT = ms, prevA = alt(ms);
  for (let t = ms + step; t <= ms + 30 * HOUR; t += step) {
    const a = alt(t);
    const phase = skyPhaseAt(a);
    if (phase !== nowPhase) {
      let lo = prevT, hi = t;
      for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (skyPhaseAt(alt(mid)) === nowPhase) lo = mid; else hi = mid; }
      const at = Math.round((lo + hi) / 2);
      return { at, from: phaseAtOf(prevA, nowPhase), to: phase, label: PHASE_LABEL[phase] };
    }
    prevT = t; prevA = a;
  }
  return null;
}
function phaseAtOf(alt, fallback) { return skyPhaseAt(alt) || fallback; }

export function tonightPlan(sky, ms, lat, lon) {
  const noon = new Date(ms); noon.setHours(12, 0, 0, 0);
  const from = noon.getTime(), to = from + DAY;
  const sunAlt = t => bodyAt('sun', t, lat, lon).alt;
  const moonAt = t => { const b = bodyAt('moon', t, lat, lon); return { alt: b.alt, az: b.az, phaseAngle: b.phaseAngle }; };
  const dark = intervalsWhere(sunAlt, a => a <= -18, from, to, 10 * MIN);
  const darknessMs = totalMs(dark);
  const moonBelow = t => moonAt(t).alt <= -0.833;
  const moonless = [];
  for (const d of dark) moonless.push(...intervalsWhere(moonBelow, x => x, d.start, d.end, 10 * MIN));
  const moonlessMs = totalMs(moonless);
  const best = longest(moonless);
  // Milky Way: galactic centre at least 10 degrees high during astronomical darkness and without the Moon.
  const gcUp = t => galacticCentreAt(t, lat, lon).alt >= 10;
  const mwIntervals = [];
  for (const d of dark) {
    const up = intervalsWhere(gcUp, x => x, d.start, d.end, 10 * MIN);
    const clear = intervalsWhere(moonBelow, x => x, d.start, d.end, 10 * MIN);
    mwIntervals.push(...intersect(up, clear));
  }
  const mwBest = longest(mwIntervals);
  // Moonlight interference across the dark intervals.
  const peakIllum = sky?.now?.moon?.illum ?? 0;
  let darkSamples = 0, moonUpSamples = 0, brightMoonSamples = 0;
  for (const d of dark) {
    for (let t = d.start; t <= d.end; t += 10 * MIN) {
      darkSamples++;
      const m = moonAt(t);
      if (m.alt > 0) { moonUpSamples++; if (peakIllum * Math.max(0.25, Math.min(1, m.alt / 25)) > 0.25) brightMoonSamples++; }
    }
  }
  const upFraction = darkSamples ? moonUpSamples / darkSamples : 0;
  const brightFraction = darkSamples ? brightMoonSamples / darkSamples : 0;
  const moonLevel = brightFraction >= 0.5 ? 'high' : brightFraction >= 0.15 || upFraction >= 0.35 ? 'moderate' : upFraction > 0.05 ? 'low' : 'none';
  // Peak observable star count: sampled through astronomical darkness with the sky-brightness model.
  let peakStars = null, peakAt = null;
  const stars = sky?.stars || [];
  for (const d of dark) {
    for (let t = d.start; t <= d.end + 1; t += 30 * MIN) {
      const ts = Math.min(t, d.end);
      const sa = sunAlt(ts), m = moonAt(ts);
      const bright = skyBrightness({ alt: sa }, { alt: m.alt, az: m.az, phaseAngle: m.phaseAngle });
      const lst = norm(sky.lst + (ts - ms) / DAY * SIDEREAL_DEG_PER_DAY);
      let count = 0;
      for (const s of stars) {
        const [alt, az] = altAz(s.ra, s.dec, lst, lat);
        if (alt > 0 && bright.visibility(s.v, alt, az) >= 0.5) count++;
      }
      if (peakStars == null || count > peakStars) { peakStars = count; peakAt = ts; }
      if (ts >= d.end) break;
    }
  }
  const darkness = dark.length ? { start: dark[0].start, end: dark[dark.length - 1].end, intervals: dark } : null;
  const astroDark = longest(dark);
  return {
    window: { from, to }, darkness, astroDark, darknessMs, moonless, moonlessMs,
    best, mwIntervals, mwBest, peakStars, peakAt, moonLevel, moonUpFraction: upFraction, moonIllum: peakIllum,
    transition: nextSkyTransition(ms, lat, lon)
  };
}

/* ---------- Upcoming events ---------- */
/** Ecliptic longitude difference Moon − Sun (J2000 ecliptic, degrees). Phase instants are defined by this
    angle: 0 new moon, 90 first quarter, 180 full moon, 270 last quarter. */
function moonSunLonDiff(ms) {
  const m = bodyAt('moon', ms, 0, 0), s = bodyAt('sun', ms, 0, 0);
  return norm(eclipticOf(m.ra, m.dec, EPS_J2000).lon - eclipticOf(s.ra, s.dec, EPS_J2000).lon);
}
/** Next new moon, first quarter, full moon and last quarter after ms. */
export function nextMoonPhases(ms) {
  const targets = [
    { key: 'newMoon', lon: 0, en: 'New moon', bn: 'অমাবস্যা' },
    { key: 'firstQuarter', lon: 90, en: 'First quarter', bn: 'প্রথম পাদ' },
    { key: 'fullMoon', lon: 180, en: 'Full moon', bn: 'পূর্ণিমা' },
    { key: 'lastQuarter', lon: 270, en: 'Last quarter', bn: 'শেষ পাদ' }
  ];
  const rate = 12.19; // mean synodic motion in degrees per day
  return targets.map(target => {
    const f = t => wrap180(moonSunLonDiff(t) - target.lon);
    const cur = f(ms);
    const ahead = cur < 0 ? -cur : 360 - cur;
    let lo = ms + (ahead / rate) * DAY - 2 * DAY, hi = lo + 4.5 * DAY;
    let flo = f(lo); for (let g = 0; flo > 0 && g < 8; g++) { lo -= DAY; flo = f(lo); }
    let fhi = f(hi); for (let g = 0; fhi < 0 && g < 8; g++) { hi += DAY; fhi = f(hi); }
    if (!(flo < 0 && fhi > 0)) return { ...target, at: null };
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
    return { ...target, at: Math.round((lo + hi) / 2) };
  });
}

/** Major annual meteor showers: IMO Meteor Shower Calendar working list (Table 6: maximum solar longitude J2000,
    radiant RA/Dec J2000, ZHR). Peaks are averages; real maxima vary by hours and rate. */
export const METEOR_SHOWERS = Object.freeze([
  { code: 'QUA', en: 'Quadrantids', bn: 'কোয়াড্রান্টিডস', lambda: 283.16, ra: 230, dec: 49, zhr: 120 },
  { code: 'ACE', en: 'α-Centaurids', bn: 'আলফা সেন্টরিডস', lambda: 319.2, ra: 210, dec: -59, zhr: 6 },
  { code: 'LYR', en: 'Lyrids', bn: 'লাইরিডস', lambda: 32.32, ra: 271, dec: 34, zhr: 18 },
  { code: 'ETA', en: 'η-Aquariids', bn: 'ইটা অ্যাকুয়ারিডস', lambda: 45.5, ra: 338, dec: -1, zhr: 55 },
  { code: 'JBO', en: 'June Bootids', bn: 'জুন বুটিডস', lambda: 95.7, ra: 224, dec: 48, zhr: 0 },
  { code: 'SDA', en: 'Southern δ-Aquariids', bn: 'দক্ষিণ ডেল্টা অ্যাকুয়ারিডস', lambda: 127, ra: 340, dec: -16, zhr: 16 },
  { code: 'CAP', en: 'α-Capricornids', bn: 'আলফা ক্যাপ্রিকর্নিডস', lambda: 127, ra: 307, dec: -10, zhr: 5 },
  { code: 'PER', en: 'Perseids', bn: 'পার্সিডস', lambda: 140.0, ra: 48, dec: 58, zhr: 100 },
  { code: 'KCG', en: 'κ-Cygnids', bn: 'কাপা সিগনিডস', lambda: 145, ra: 286, dec: 59, zhr: 3 },
  { code: 'DRA', en: 'Draconids', bn: 'ড্রাকোনিডস', lambda: 195.4, ra: 262, dec: 54, zhr: 0 },
  { code: 'STA', en: 'Southern Taurids', bn: 'দক্ষিণ টরিডস', lambda: 197, ra: 32, dec: 9, zhr: 5 },
  { code: 'ORI', en: 'Orionids', bn: 'ওরিয়োনিডস', lambda: 208, ra: 95, dec: 16, zhr: 20 },
  { code: 'NTA', en: 'Northern Taurids', bn: 'উত্তর টরিডস', lambda: 230, ra: 58, dec: 22, zhr: 5 },
  { code: 'LEO', en: 'Leonids', bn: 'লিওনিডস', lambda: 235.27, ra: 152, dec: 22, zhr: 15 },
  { code: 'GEM', en: 'Geminids', bn: 'জেমিনিডস', lambda: 262.2, ra: 112, dec: 33, zhr: 120 },
  { code: 'URS', en: 'Ursids', bn: 'আর্সিডস', lambda: 270.7, ra: 217, dec: 76, zhr: 10 }
]);
export const METEOR_SOURCE = 'IMO Meteor Shower Calendar, working list (Table 6, λ☉ equinox J2000)';
/** Radiant altitude and moonlight during the dark window nearest a shower peak at a place. */
function showerLocalQuality(at, lat, lon, ra0, dec0) {
  const local = new Date(at); local.setHours(12, 0, 0, 0);
  const from = local.getTime(), to = from + DAY;
  const sunAlt = t => bodyAt('sun', t, lat, lon).alt;
  const dark = intervalsWhere(sunAlt, a => a <= -18, from, to, 10 * MIN);
  if (!dark.length) return { dark: false, maxAlt: null, moonAltMax: null, illum: null, quality: 'none' };
  const d = longest(dark);
  const P = precessionAt(at);
  const [ra, dec] = toDate(ra0, dec0, P.jd, P);
  let maxAlt = -90, moonAltMax = -90, illum = 0;
  for (let t = d.start; t <= d.end; t += 15 * MIN) {
    const lst = lastDeg(t, lon);
    const [alt] = altAz(ra, dec, lst, lat);
    if (alt > maxAlt) maxAlt = alt;
    const m = bodyAt('moon', t, lat, lon);
    if (m.alt > moonAltMax) moonAltMax = m.alt;
    if (t === d.start) illum = m.illum;
  }
  const moonUp = moonAltMax > 0;
  const quality = maxAlt >= 20 ? ((!moonUp || illum < 0.35) ? 'good' : illum < 0.7 ? 'fair' : 'poor') : maxAlt >= 0 ? 'low' : 'none';
  return { dark: true, from: d.start, to: d.end, maxAlt, moonAltMax, illum, moonUp, quality };
}
/** Next peaks of the major showers: [{ code, en, bn, at, radiantAlt, moonIllum, quality, zhr }], chronological. */
export function nextMeteorShowers(ms, lat, lon, count = 3) {
  const list = METEOR_SHOWERS.map(sh => {
    const at = nextSolarLongitude(ms, sh.lambda, solarLongitudeJ2000, 0.9856);
    const q = at ? showerLocalQuality(at, lat, lon, sh.ra, sh.dec) : null;
    return { code: sh.code, en: sh.en, bn: sh.bn, zhr: sh.zhr, at, ...(q || {}) };
  }).filter(x => x.at != null).sort((a, b) => a.at - b.at);
  return list.slice(0, count);
}

function unitOfBody(id, ms) {
  const b = bodyAt(id, ms, 0, 0);
  const ra = b.ra * RAD, dec = b.dec * RAD;
  return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
}
function sepDeg(a, b) { return Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / RAD; }
const NAMES = { moon: ['Moon', 'চাঁদ'], mercury: ['Mercury', 'বুধ'], venus: ['Venus', 'শুক্র'], mars: ['Mars', 'মঙ্গল'], jupiter: ['Jupiter', 'বৃহস্পতি'], saturn: ['Saturn', 'শনি'] };
function refineClosest(center, halfSpan, fn) {
  const g = (Math.sqrt(5) - 1) / 2;
  let a = center - halfSpan, b = center + halfSpan;
  let c = b - g * (b - a), d = a + g * (b - a), fc = fn(c), fd = fn(d);
  for (let i = 0; i < 30; i++) {
    if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = fn(c); }
    else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = fn(d); }
  }
  return Math.round((a + b) / 2);
}
/** Close celestial encounters after ms: Moon–planet and planet–planet conjunctions within 3 degrees.
    Returns [{ at, a, b, sep }] sorted chronologically. Scans 45 days for lunar and 540 days for planetary pairs. */
export function nextConjunctions(ms, lat, lon, count = 3) {
  const hits = [];
  const add = (a, b, t) => {
    const sep = sepDeg(unitOfBody(a, t), unitOfBody(b, t));
    if (sep <= 3) hits.push({ at: t, a, b, sep, nameEn: `${NAMES[a][0]}–${NAMES[b][0]} conjunction`, nameBn: `${NAMES[a][1]}–${NAMES[b][1]} যোগ` });
  };
  // Moon with each planet, 6-hour steps for 45 days.
  const mStep = 6 * HOUR;
  for (const p of PLANET_IDS) {
    let t0 = ms - mStep, t1 = ms, s0 = sepDeg(unitOfBody('moon', t0), unitOfBody(p, t0)), s1 = sepDeg(unitOfBody('moon', t1), unitOfBody(p, t1));
    let risingPhase = s1 < s0;
    for (let i = 1; i <= 45 * 4; i++) {
      const t2 = ms + i * mStep; if (t2 > ms + 45 * DAY) break;
      const s2 = sepDeg(unitOfBody('moon', t2), unitOfBody(p, t2));
      if (risingPhase && s2 > s1) { const at = refineClosest(t1, mStep, t => sepDeg(unitOfBody('moon', t), unitOfBody(p, t))); add('moon', p, at); }
      risingPhase = s2 < s1; s0 = s1; s1 = s2; t0 = t1; t1 = t2;
    }
  }
  // Planet pairs, 2-day steps for 540 days.
  const pStep = 2 * DAY;
  for (let i = 0; i < PLANET_IDS.length; i++) for (let j = i + 1; j < PLANET_IDS.length; j++) {
    const a = PLANET_IDS[i], b = PLANET_IDS[j];
    const sep = t => sepDeg(unitOfBody(a, t), unitOfBody(b, t));
    let prevT = ms - pStep, prev = sep(prevT), curT = ms, cur = sep(curT);
    for (let k = 1; k <= 270; k++) {
      const nextT = ms + k * pStep, next = sep(nextT);
      if (cur <= prev && cur <= next) { const at = refineClosest(curT, pStep, sep); add(a, b, at); }
      prev = cur; cur = next; curT = nextT;
    }
  }
  // De-duplicate (same pair, same day) and sort.
  hits.sort((x, y) => x.at - y.at);
  const unique = [];
  for (const h of hits) if (!unique.some(u => u.at === h.at && u.a === h.a && u.b === h.b)) unique.push(h);
  return unique.filter(h => h.at > ms).slice(0, count);
}
/** Next opposition of Mars, Jupiter or Saturn (planet–Sun elongation maximum near 180 degrees). */
export function nextOppositions(ms) {
  const out = [];
  for (const [id, spanDays] of [['mars', 900], ['jupiter', 450], ['saturn', 450]]) {
    const el = t => bodyAt(id, t, 0, 0).elong;
    const step = DAY;
    let prev = el(ms - step), cur = el(ms), curT = ms;
    for (let i = 1; i <= spanDays; i++) {
      const t2 = ms + i * step, next = el(t2);
      if (cur > 150 && cur >= prev && cur >= next) {
        const at = refineClosest(curT, step, t => -el(t));
        const maxElong = el(at);
        if (maxElong > 165 && at > ms) { out.push({ id, at, elong: maxElong }); break; }
      }
      prev = cur; cur = next; curT = t2;
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

/** The Sun's constellation and the other Sun facts for the Celestial Sky card. */
export function sunGuide(sky, ms) {
  const b = sky.now.sun;
  return {
    constellation: constellationOf(b.ra, b.dec),
    season: nextSeason(ms),
    trend: sunSeasonTrend(ms)
  };
}
/** Complete Celestial Sky summary (six categories) for one instant. */
export function celestialSky(sky, ms, lat, lon, cen, lines) {
  const apsis = nextApsis(ms);
  return {
    sun: sunGuide(sky, ms),
    moon: {
      constellation: constellationOf(sky.now.moon.ra, sky.now.moon.dec),
      nextNew: sky.moon?.nextNew ?? null,
      ...apsis,
      trend: moonTrend(ms, sky)
    },
    planets: planetSummary(sky),
    stars: starSummary(sky),
    constellations: constellationSummary(sky, ms, lat, lon, cen, lines),
    milkyWay: milkyWaySummary(sky, ms, lat, lon)
  };
}
/** Milky Way facts now, with tonight's best window shared with Tonight's Sky. */
export function milkyWaySummary(sky, ms, lat, lon) {
  const gc = galacticCentreAt(ms, lat, lon);
  return { alt: gc.alt, az: gc.az, transit: galacticCentreTransit(ms, lon) };
}
