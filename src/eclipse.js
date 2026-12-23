import {CivilDate as Date} from './civil-time.js';
/* Local eclipses from the bundled JPL DE442S kernel.
   Solar: topocentric separation against the sun and moon's angular radii, with the
   covered fraction from the overlapping discs. Lunar: the moon against the Earth's
   umbra (atmosphere enlarged by 2%). Penumbral-only moons are not reported.
   Until the kernel is loaded this returns null — no rough node guess. */

import {
  getKernel, NAIF_IDS, computeTimeScales, jdTTtoET, nearestNewMoon,
  geodeticToECEF, itrsToGcrs, computeAzAlt
} from './vendor/moon-sighting.js';

const RSUN = 695700;
const RMOON = 1737.4;
const REARTH = 6378.14;
const DAY = 86400000;
const LOOK_MS = 21 * DAY;
const JD_UNIX = 2440587.5;

const cache = new Map();
export function clearEclipseCache() { cache.clear(); }

const jdOf = ms => ms / DAY + JD_UNIX;
const msOfJd = jd => (jd - JD_UNIX) * DAY;

function scales(date) {
  const ts = computeTimeScales(date);
  return { ts, et: jdTTtoET(ts.jdTT) };
}
function geo(kernel, target, et) {
  return kernel.getState(target, NAIF_IDS.EARTH, et).position;
}
function topo(kernel, target, et, lat, lon, ts) {
  const g = geo(kernel, target, et);
  const o = geodeticToECEF(lat, lon, 0);
  const obs = itrsToGcrs([o[0] / 1e3, o[1] / 1e3, o[2] / 1e3], ts);
  return [g[0] - obs[0], g[1] - obs[1], g[2] - obs[2]];
}
function ang(a, b) {
  const na = Math.hypot(a[0], a[1], a[2]), nb = Math.hypot(b[0], b[1], b[2]);
  const c = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (na * nb)));
  return Math.acos(c);
}
function overlapArea(r1, r2, d) {
  if (d >= r1 + r2 || r1 <= 0 || r2 <= 0) return 0;
  if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2;
  const a = Math.acos(Math.max(-1, Math.min(1, (d * d + r1 * r1 - r2 * r2) / (2 * d * r1))));
  const b = Math.acos(Math.max(-1, Math.min(1, (d * d + r2 * r2 - r1 * r1) / (2 * d * r2))));
  return a * r1 * r1 + b * r2 * r2 - 0.5 * Math.sqrt(Math.max(0, (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2)));
}
function solarSample(kernel, ms, lat, lon) {
  const { ts, et } = scales(new Date(ms));
  const sun = topo(kernel, NAIF_IDS.SUN, et, lat, lon, ts);
  const moon = topo(kernel, NAIF_IDS.MOON, et, lat, lon, ts);
  const sep = ang(sun, moon);
  const rs = Math.asin(RSUN / Math.hypot(...sun));
  const rm = Math.asin(RMOON / Math.hypot(...moon));
  const alt = computeAzAlt(geo(kernel, NAIF_IDS.SUN, et), { lat, lon, elevation: 0 }, ts, true).altitude;
  return { sep, rs, rm, alt, inside: sep < rs + rm - 1e-7, covered: overlapArea(rs, rm, sep) / (Math.PI * rs * rs) };
}
function lunarSample(kernel, ms, lat, lon) {
  const { ts, et } = scales(new Date(ms));
  const sun = geo(kernel, NAIF_IDS.SUN, et);
  const moon = geo(kernel, NAIF_IDS.MOON, et);
  const sep = ang(moon, [-sun[0], -sun[1], -sun[2]]);
  const ds = Math.hypot(...sun), dm = Math.hypot(...moon);
  const ru = Math.max(0, (REARTH - dm * (RSUN - REARTH) / ds) * 1.02);
  const angU = Math.atan(ru / dm);
  const rm = Math.asin(RMOON / dm);
  const alt = computeAzAlt(moon, { lat, lon, elevation: 0 }, ts, true).altitude;
  return { sep, rm, angU, alt, inside: sep < angU + rm - 1e-7, covered: overlapArea(rm, angU, sep) / (Math.PI * rm * rm) };
}
function refineMin(fn, t0, t1) {
  const steps = 28;
  const step = (t1 - t0) / steps;
  let bestT = t0, best = fn(t0);
  for (let i = 1; i <= steps; i++) {
    const t = t0 + i * step, v = fn(t);
    if (v < best) { best = v; bestT = t; }
  }
  let lo = bestT - step, hi = bestT + step;
  for (let i = 0; i < 16; i++) {
    const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
    if (fn(m1) < fn(m2)) hi = m2; else lo = m1;
  }
  return (lo + hi) / 2;
}
function edge(insideAt, a, b, findingStart) {
  let lo = a, hi = b;
  if (findingStart) {
    if (insideAt(lo)) return lo;
    if (!insideAt(hi)) return null;
  } else {
    if (insideAt(hi)) return hi;
    if (!insideAt(lo)) return null;
  }
  for (let i = 0; i < 28; i++) {
    const m = (lo + hi) / 2;
    if (insideAt(m) === findingStart) hi = m; else lo = m;
  }
  return (lo + hi) / 2;
}
function locallyUp(sampleAt, start, end) {
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const s = sampleAt(start + (end - start) * (i / n));
    if (s.alt > -0.25) return true;
  }
  return false;
}
function buildOne(kind, kernel, peakMs, lat, lon, fromMs, untilMs) {
  const sample = ms => (kind === 'solar' ? solarSample(kernel, ms, lat, lon) : lunarSample(kernel, ms, lat, lon));
  const span = 5 * 3600000;
  const inside = ms => sample(ms).inside;
  if (!inside(peakMs)) return null;
  let start = edge(inside, peakMs - span, peakMs, true);
  let end = edge(inside, peakMs, peakMs + span, false);
  if (start == null || end == null || end <= start) return null;
  if (end < fromMs || start > untilMs) return null;
  if (!locallyUp(sample, Math.max(start, fromMs - 3600000), Math.min(end, untilMs + 3600000))) return null;
  const atPeak = sample(peakMs);
  if (!(atPeak.covered > 0.004)) return null;
  const limit = kind === 'solar' ? atPeak.rs : atPeak.rm;
  const other = kind === 'solar' ? atPeak.rm : atPeak.angU;
  return {
    kind,
    start: new Date(start),
    peak: new Date(peakMs),
    end: new Date(end),
    at: new Date(peakMs),
    covered: Math.max(0, Math.min(1, atPeak.covered)),
    magnitude: limit > 0 ? (limit + other - atPeak.sep) / (2 * limit) : 0,
    approximate: false
  };
}

function scan(from, lat, lon, kind = null) {
  const kernel = getKernel();
  if (!kernel) return null;
  const fromMs = from.getTime();
  const untilMs = fromMs + LOOK_MS;
  let jd = nearestNewMoon(jdOf(fromMs) - 16);
  const hits = [];
  for (let guard = 0; guard < 4 && msOfJd(jd) < untilMs + DAY; guard++) {
    const newMs = msOfJd(jd);
    try {
      const solarPeak = refineMin(ms => solarSample(kernel, ms, lat, lon).sep, newMs - 18 * 3600000, newMs + 18 * 3600000);
      const solar = buildOne('solar', kernel, solarPeak, lat, lon, fromMs, untilMs);
      if (solar) hits.push(solar);
    } catch { /* outside the kernel span */ }
    try {
      const fullGuess = newMs + 14.765294 * DAY;
      // The new-to-full gap can be nearly a day off the mean, so search two days either side, then tighten.
      const coarse = refineMin(ms => lunarSample(kernel, ms, lat, lon).sep, fullGuess - 2 * DAY, fullGuess + 2 * DAY);
      const lunarPeak = refineMin(ms => lunarSample(kernel, ms, lat, lon).sep, coarse - 4 * 3600000, coarse + 4 * 3600000);
      const lunar = buildOne('lunar', kernel, lunarPeak, lat, lon, fromMs, untilMs);
      if (lunar) hits.push(lunar);
    } catch { /* outside the kernel span */ }
    const next = nearestNewMoon(jd + 20);
    if (!(next > jd + 10)) break;
    jd = next;
  }
  hits.sort((a, b) => a.start - b.start);
  const pool = kind ? hits.filter(h => h.kind === kind) : hits;
  return pool.find(h => h.end.getTime() > fromMs) || null;
}

/** The next locally visible eclipse within 21 days, or one already in progress. Null without the kernel.
    v8.1.0: optional filter { kind: 'solar' | 'lunar' } returns the next eclipse of that kind only. */
export function nextEclipse(from, latitude, longitude, options = {}) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const kernel = getKernel();
  if (!kernel) return null;
  const kind = options.kind === 'solar' || options.kind === 'lunar' ? options.kind : null;
  const day = new Date(from);
  const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}|${Number(latitude).toFixed(3)}|${Number(longitude).toFixed(3)}|${kind || 'any'}`;
  if (cache.has(key)) {
    const hit = cache.get(key);
    if (!hit || hit.end.getTime() > from.getTime() - DAY) return hit && hit.end.getTime() > from.getTime() ? hit : null;
  }
  const hit = scan(from, Number(latitude), Number(longitude), kind);
  cache.set(key, hit);
  if (cache.size > 12) cache.clear();
  return hit && hit.end.getTime() > from.getTime() ? hit : null;
}
