import {CivilDate as Date} from './civil-time.js';
/* v3.0.6 Sun, moon and Hijri date from moon-sighting (MIT, Aric Camarata) with the JPL DE442S
   kernel bundled in the app (loaded from the app's own files; no
   internet). v3.0.8: the kernel ships in two parts, served as ephemeris/part1/de442s.bsp.001 and
   ephemeris/part2/de442s.bsp.002. v4.7.1: those files sit in kernel-part1/ and kernel-part2/ so no folder is over 25 MB. They are joined in memory and the
   joined length and SHA-256 are checked before the kernel is parsed. See src/vendor/moon-sighting.js for what the offline copy removes.

   Positions (line M): topocentric, airless (no refraction) altitude and azimuth of the Sun and the
   Moon for the saved latitude/longitude at sea level, the Moon's illuminated fraction and
   waxing/waning from the kernel's geocentric Sun and Moon vectors, and moonrise/moonset found
   with the same horizon (-0.833 degrees) as before. Declination and hour angle for the astrolabe
   are converted from that altitude/azimuth (src/astrolabe.js equatorialFromAltAz).

   Hijri date (line H), for the saved location:
   - month k is the k-th lunation after the new moon of 25 June 2025 (1 Muharram 1447);
   - the crescent test is the Odeh (2006) criterion as implemented by moon-sighting, evaluated at
     the library's best time (sunset + 4/9 of the lag) on a given local evening; "visible" means
     Odeh zone A (naked eye), B (optical aid, may be seen by naked eye) or C (optical aid only);
   - on the evening of the 29th, if the crescent is predicted visible, the new month starts at that
     sunset (29-day month); otherwise the month completes 30 days;
   - one chain of months per location, from a fixed epoch: Muharram 1440 (September 2018) starts on
     the first visible evening after its conjunction, and every later month follows from the one
     before it by the 29th-evening rule (so every date is a fixed function of the location);
   - the day changes at Maghrib (the app's existing rule; this file works with civil dates, the
     Hijri day number of a civil date being the one current during its daytime).
   Before the epoch (Hijri 1440), after the kernel's span (it ends 2150-01-22) or before the kernel
   is loaded, callers fall back to the Umm al-Qura calendar and do not show the label. */
import {
  SpkKernel, setKernel, computeTimeScales, jdTTtoET, getMoonGeocentricState, getSunGeocentricState,
  computeAzAlt, computeIllumination, computeCrescentGeometry, computeCrescentWidth, computeOdeh,
  findAltitudeCrossing, bestTimeHeuristic, geodeticToECEF, itrsToGcrs, nearestNewMoon, NAIF_IDS
} from './vendor/moon-sighting.js';
import { equatorialFromAltAz } from './astrolabe.js';
import { horizonCrossings } from './sky.js';

export const KERNEL_PATH = 'ephemeris/de442s.bsp'; // the joined file's name (v3.0.8: shipped as KERNEL_PARTS)
/* v3.0.8 item 6: two parts in separate folders, joined in this order. */
export const KERNEL_PARTS = Object.freeze([
  Object.freeze({ path: 'ephemeris/part1/de442s.bsp.001', bytes: 16350720 }),
  Object.freeze({ path: 'ephemeris/part2/de442s.bsp.002', bytes: 16350720 })
]);
export const KERNEL_SHA256 = '54d97562a5b094d298b1b8eafa5a2e17e3e010ce85e1a366d07f003ad159323c'; // of the joined file
export const KERNEL_BYTES = 32701440;
export const KERNEL_MD5 = 'cc49327e06088124c0e39d8dde9f0b58'; // NAIF aa_checksums.txt
export const KERNEL_FIRST_MS = Date.UTC(1849, 11, 27);
export const KERNEL_LAST_MS = Date.UTC(2150, 0, 21);
export const ODEH_VISIBLE_ZONES = Object.freeze(['A', 'B', 'C']);
const HORIZON = -0.8333;
const DAY_MS = 86400000;
const SYNODIC = 29.530588853;
const REF_YEAR = 1447; // lunation 0 = Muharram 1447 (new moon 2025-06-25 10:31 UTC)
const REF_NEW_MOON_JD = 2460851.94; // approximate; nearestNewMoon() refines it

let kernel = null;
export function loadKernel(arrayBuffer) {
  kernel = SpkKernel.fromBuffer(arrayBuffer);
  setKernel(kernel);
  visibleMemo.clear();
  startMemo.clear();
  return true;
}
export function ephemerisReady() { return !!kernel; }
/** Reads the bundled kernel from the app's own files (same origin only; never the internet).
 *  `base` is the page URL (document.baseURI), `origin` the page origin. Returns true when loaded.
 *  v3.0.8: the parts are fetched, joined, and the joined length and SHA-256 checked before parsing. */
export async function loadBundledKernel(base, origin) {
  const urls = KERNEL_PARTS.map(part => new URL(part.path, base));
  if (urls.some(url => url.origin !== origin)) return false;
  const buffers = [];
  for (let i = 0; i < urls.length; i++) {
    const response = await fetch(urls[i].href);
    if (!response.ok) return false;
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength !== KERNEL_PARTS[i].bytes) return false;
    buffers.push(buffer);
  }
  const joined = joinKernelParts(buffers);
  if (!joined) return false;
  if (await sha256Hex(joined) !== KERNEL_SHA256) return false;
  loadKernel(joined);
  return true;
}
/** v3.0.8: joins the kernel parts in order; null when the joined length is not KERNEL_BYTES. */
export function joinKernelParts(buffers) {
  const total = buffers.reduce((sum, b) => sum + b.byteLength, 0);
  if (total !== KERNEL_BYTES) return null;
  const out = new Uint8Array(total);
  let at = 0;
  for (const b of buffers) { out.set(new Uint8Array(b), at); at += b.byteLength; }
  return out.buffer;
}
/** SHA-256 (hex) of an ArrayBuffer: Web Crypto when available, otherwise a small built-in implementation. */
export async function sha256Hex(buffer) {
  const subtle = globalThis.crypto?.subtle;
  if (subtle?.digest) {
    try { return [...new Uint8Array(await subtle.digest('SHA-256', buffer))].map(b => b.toString(16).padStart(2, '0')).join(''); } catch { /* fall through */ }
  }
  return sha256HexSync(new Uint8Array(buffer));
}
const SHA_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
/** Plain SHA-256 for a Uint8Array (used only when Web Crypto is missing). */
export function sha256HexSync(bytes) {
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const len = bytes.length;
  const full = Math.floor(len / 64);
  const tail = new Uint8Array(((len % 64) + 9 > 64) ? 128 : 64);
  tail.set(bytes.subarray(full * 64));
  tail[len % 64] = 0x80;
  const bits = len * 8;
  const dv = new DataView(tail.buffer);
  dv.setUint32(tail.length - 8, Math.floor(bits / 0x100000000));
  dv.setUint32(tail.length - 4, bits >>> 0);
  const block = (src, off) => {
    for (let i = 0; i < 16; i++) w[i] = (src[off + 4 * i] << 24) | (src[off + 4 * i + 1] << 16) | (src[off + 4 * i + 2] << 8) | src[off + 4 * i + 3];
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [A, B, C, D, E, F, G, H] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = ((E >>> 6) | (E << 26)) ^ ((E >>> 11) | (E << 21)) ^ ((E >>> 25) | (E << 7));
      const t1 = (H + S1 + ((E & F) ^ (~E & G)) + SHA_K[i] + w[i]) | 0;
      const S0 = ((A >>> 2) | (A << 30)) ^ ((A >>> 13) | (A << 19)) ^ ((A >>> 22) | (A << 10));
      const t2 = (S0 + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      H = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    h[0] += A; h[1] += B; h[2] += C; h[3] += D; h[4] += E; h[5] += F; h[6] += G; h[7] += H;
  };
  for (let i = 0; i < full; i++) block(bytes, i * 64);
  for (let off = 0; off < tail.length; off += 64) block(tail, off);
  return [...h].map(x => x.toString(16).padStart(8, '0')).join('');
}
export function unloadKernel() { kernel = null; setKernel(null); visibleMemo.clear(); startMemo.clear(); }
const inSpan = ms => ms >= KERNEL_FIRST_MS && ms <= KERNEL_LAST_MS;

const observer = (lat, lon) => ({ lat: Number(lat), lon: Number(lon), elevation: 0 });
function scales(date) { const ts = computeTimeScales(date instanceof Date ? date : new Date(date)); return { ts, et: jdTTtoET(ts.jdTT) }; }

/* ---------- positions (line M) ---------- */
function body(id, date, lat, lon) {
  const { ts, et } = scales(date);
  const gcrs = id === NAIF_IDS.SUN ? getSunGeocentricState(kernel, et).position : getMoonGeocentricState(kernel, et).position;
  const azAlt = computeAzAlt(gcrs, observer(lat, lon), ts, true);
  return { azAlt, gcrs, ts };
}
const norm = deg => ((deg % 360) + 360) % 360;
export function preciseSunPosition(date, lat, lon) {
  return observedPosition(NAIF_IDS.SUN, date, lat, lon);
}
export function preciseMoonPosition(date, lat, lon) {
  return observedPosition(NAIF_IDS.MOON, date, lat, lon);
}
function observedPosition(id, date, lat, lon) {
  const { azAlt, gcrs, ts } = body(id, date, lat, lon);
  const eq = equatorialFromAltAz(azAlt.altitude, azAlt.azimuth, lat);
  const o = geodeticToECEF(Number(lat), Number(lon), 0);
  const obs = itrsToGcrs([o[0] / 1e3, o[1] / 1e3, o[2] / 1e3], ts);
  const distance = Math.hypot(gcrs[0] - obs[0], gcrs[1] - obs[1], gcrs[2] - obs[2]);
  return { altitude: azAlt.altitude, azimuth: norm(azAlt.azimuth), distance, declination: eq.declination, hourAngle: eq.hourAngle };
}
const SUN_RADIUS_KM = 695700; // IAU nominal solar radius (photosphere)
const MOON_RADIUS_KM = 1737.4; // IAU mean lunar radius
function angularDiameterDeg(radiusKm, distanceKm) {
  if (!(distanceKm > radiusKm)) return null;
  return 2 * Math.asin(radiusKm / distanceKm) * (180 / Math.PI);
}
/** Apparent diameters in degrees from DE442S topocentric distance and the IAU radii.
    The kernel stores kilometres, not a picture. Null until it is loaded. */
export function preciseAngularDiameters(date, lat, lon) {
  if (!kernel) return null;
  const { ts, et } = scales(date);
  const sunG = getSunGeocentricState(kernel, et).position;
  const moonG = getMoonGeocentricState(kernel, et).position;
  const o = geodeticToECEF(Number(lat), Number(lon), 0);
  const obs = itrsToGcrs([o[0] / 1e3, o[1] / 1e3, o[2] / 1e3], ts);
  const sun = angularDiameterDeg(SUN_RADIUS_KM, Math.hypot(sunG[0] - obs[0], sunG[1] - obs[1], sunG[2] - obs[2]));
  const moon = angularDiameterDeg(MOON_RADIUS_KM, Math.hypot(moonG[0] - obs[0], moonG[1] - obs[1], moonG[2] - obs[2]));
  if (!sun || !moon) return null;
  return { sun, moon };
}
/** Same shape as sky.js moonPhase: illuminated fraction 0..1, waxing, elongation 0..360 (0 new, 180 full). */
export function preciseMoonPhase(date) {
  const { et } = scales(date);
  const m = getMoonGeocentricState(kernel, et).position, s = getSunGeocentricState(kernel, et).position;
  const ill = computeIllumination(m, s);
  return { illumination: Math.max(0, Math.min(1, ill.illumination)), waxing: ill.isWaxing, elongation: ill.isWaxing ? ill.elongationDeg : 360 - ill.elongationDeg };
}
/** Same shape and rules as sky.js moonPass, with the precise moon altitude. */
export function preciseMoonPass(now, lat, lon) {
  const t = now.getTime();
  const alt = ms => preciseMoonPosition(new Date(ms), lat, lon).altitude;
  const up = alt(t) > -0.833;
  const crossings = horizonCrossings(alt, t - 30 * 3600000, t + 30 * 3600000);
  let rise = null, set = null;
  if (up) {
    rise = [...crossings].reverse().find(c => c.rising && c.at <= t);
    set = crossings.find(c => !c.rising && c.at > t);
  } else {
    rise = crossings.find(c => c.rising && c.at > t);
    set = rise ? crossings.find(c => !c.rising && c.at > rise.at) : null;
  }
  return { up, rise: rise ? new Date(rise.at) : null, set: set ? new Date(set.at) : null };
}

/** Sunrise and sunset from DE442S for a civil local date (horizon −0.833°). Null before the kernel is ready. */
export function preciseSunRiseSet(civilDate, lat, lon) {
  if (!kernel) return null;
  const n = dayNumber(civilDate.getFullYear(), civilDate.getMonth() + 1, civilDate.getDate());
  const noonMs = n * DAY_MS + 12 * 3600000 - (Number(lon) / 15) * 3600000;
  if (!inSpan(noonMs)) return null;
  const obs = observer(lat, lon);
  const noonET = scales(new Date(noonMs)).et;
  const sunrise = findAltitudeCrossing(kernel, NAIF_IDS.SUN, obs, null, noonET - 14 * 3600, noonET, HORIZON, true);
  const sunset = findAltitudeCrossing(kernel, NAIF_IDS.SUN, obs, null, noonET, noonET + 14 * 3600, HORIZON, false);
  if (!sunrise && !sunset) return null;
  return { sunrise: sunrise || null, sunset: sunset || null };
}

/* ---------- crescent on one local evening (line H) ---------- */
// Civil day numbers: days since 1970-01-01 of a Y-M-D date (no time zone).
export const dayNumber = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
export const dayNumberOfLocalDate = date => dayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());
export function ymdOfDayNumber(n) { const d = new Date(n * DAY_MS); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }

/** The crescent at the location on the evening of civil day `n` (searches sunset from local mean noon). */
export function eveningCrescent(n, lat, lon) {
  const obs = observer(lat, lon);
  const noonMs = n * DAY_MS + 12 * 3600000 - (Number(lon) / 15) * 3600000;
  if (!kernel || !inSpan(noonMs)) return null;
  const startET = scales(new Date(noonMs)).et;
  const endET = startET + 26 * 3600;
  const sunset = findAltitudeCrossing(kernel, NAIF_IDS.SUN, obs, null, startET, startET + 20 * 3600, HORIZON, false);
  const moonset = findAltitudeCrossing(kernel, NAIF_IDS.MOON, obs, null, startET, endET, HORIZON, false);
  const base = { day: n, sunset, moonset, visible: false, zone: null, V: null, lag: null };
  if (!sunset || !moonset) return base;
  const best = bestTimeHeuristic(sunset, moonset);
  if (!best) return { ...base, lag: (moonset - sunset) / 60000 };
  const { ts, et } = scales(best.bestTimeUTC);
  const moonG = getMoonGeocentricState(kernel, et).position, sunG = getSunGeocentricState(kernel, et).position;
  const o = geodeticToECEF(obs.lat, obs.lon, 0);
  const og = itrsToGcrs([o[0] / 1e3, o[1] / 1e3, o[2] / 1e3], ts);
  const moonTopo = [moonG[0] - og[0], moonG[1] - og[1], moonG[2] - og[2]];
  const sunTopo = [sunG[0] - og[0], sunG[1] - og[1], sunG[2] - og[2]];
  const geometry = computeCrescentGeometry(computeAzAlt(moonG, obs, ts, true), computeAzAlt(sunG, obs, ts, true), moonTopo, sunTopo, sunset, moonset);
  computeCrescentWidth(moonTopo, geometry.ARCL);
  const odeh = computeOdeh(geometry);
  return { ...base, bestTime: best.bestTimeUTC, lag: best.lagMinutes, zone: odeh.zone, V: odeh.V, visible: ODEH_VISIBLE_ZONES.includes(odeh.zone) };
}

/* ---------- Hijri month chain (line H) ---------- */
const visibleMemo = new Map();
const startMemo = new Map();
const locKey = (lat, lon) => `${Number(lat).toFixed(4)},${Number(lon).toFixed(4)}`;
function visibleOn(n, lat, lon) {
  const key = `${locKey(lat, lon)}|${n}`;
  if (!visibleMemo.has(key)) { const r = eveningCrescent(n, lat, lon); visibleMemo.set(key, r ? r.visible : null); }
  return visibleMemo.get(key);
}
let refJD = null;
function conjunctionMs(k) {
  if (refJD == null) refJD = nearestNewMoon(REF_NEW_MOON_JD);
  const jd = nearestNewMoon(refJD + k * SYNODIC);
  return (jd - 2440587.5) * DAY_MS - 69000; // TT -> UTC (about 69 s in this era; only used to pick the local date)
}
/** Evening (civil day number) that starts lunation k: the first visible evening after its conjunction, scanning 4 evenings. */
function anchorEvening(k, lat, lon) {
  const c = conjunctionMs(k);
  const local = Math.floor((c + (Number(lon) / 15) * 3600000) / DAY_MS);
  for (let n = local; n <= local + 3; n++) if (visibleOn(n, lat, lon)) return n;
  return local + 1; // never visible (polar day/night): the chain's 30-day rule takes over
}
function nextStart(S, lat, lon) {
  const v = visibleOn(S + 29, lat, lon);
  if (v == null) return null;
  return v ? S + 29 : S + 30;
}
/** Civil day number of the sunset that starts lunation-month k at the location, or null.
 *  One chain per location from the fixed epoch month (Muharram 1440, September 2018), so every
 *  month follows from the month before it exactly as the rule says. Earlier months return null. */
export const EPOCH_YEAR = 1440;
const EPOCH_K = (EPOCH_YEAR - REF_YEAR) * 12;
/** Beyond the polar circles some days have no sunset, so "the evening of the 29th" does not always exist and the
 *  chain drifts away from the moon (weeks to months at 75°+). There the app keeps the Umm al-Qura date, unlabelled. */
export const POLAR_LIMIT = 66.56;
export function crescentApplies(lat) { return Number.isFinite(Number(lat)) && Math.abs(Number(lat)) <= POLAR_LIMIT; }
export function monthStartEvening(k, lat, lon) {
  if (!kernel || k < EPOCH_K || !crescentApplies(lat)) return null;
  const key = locKey(lat, lon);
  let chain = startMemo.get(key);
  if (!chain) {
    const c = conjunctionMs(EPOCH_K);
    chain = inSpan(c - 2 * DAY_MS) ? [anchorEvening(EPOCH_K, lat, lon)] : [null];
    startMemo.set(key, chain);
  }
  while (chain.length <= k - EPOCH_K) {
    const last = chain[chain.length - 1];
    const kNext = EPOCH_K + chain.length;
    if (last == null || !inSpan(conjunctionMs(kNext) + 3 * DAY_MS)) { chain.push(null); if (last == null) break; continue; }
    chain.push(nextStart(last, lat, lon));
  }
  const i = k - EPOCH_K;
  return i < chain.length ? chain[i] : null;
}
export function lunationOf(year, month) { return (year - REF_YEAR) * 12 + (month - 1); }
export function hijriOfLunation(k) { return { year: REF_YEAR + Math.floor(k / 12), month: ((k % 12) + 12) % 12 + 1 }; }
/** Length (29 or 30) of Hijri month (year, month) at the location, or null. */
export function crescentMonthLength(year, month, lat, lon) {
  const k = lunationOf(year, month);
  const a = monthStartEvening(k, lat, lon), b = monthStartEvening(k + 1, lat, lon);
  return a == null || b == null ? null : b - a;
}
/** Hijri {year, month, day} current during the daytime of civil day n, or null outside the span. */
export function crescentHijriOfDay(n, lat, lon) {
  if (!kernel || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))) return null;
  const k0 = Math.round(((n + 0.5) * DAY_MS - conjunctionMs(0)) / (SYNODIC * DAY_MS));
  for (let k = k0 - 2; k <= k0 + 1; k++) {
    const a = monthStartEvening(k, lat, lon), b = monthStartEvening(k + 1, lat, lon);
    if (a == null || b == null) continue;
    if (n > a && n <= b) return { ...hijriOfLunation(k), day: n - a };
  }
  return null;
}
/** Civil day number of the daytime of Hijri (year, month, day) at the location, or null. */
export function dayOfCrescentHijri(year, month, day, lat, lon) {
  const a = monthStartEvening(lunationOf(year, month), lat, lon);
  return a == null ? null : a + day;
}
export function clearCrescentCache() { visibleMemo.clear(); startMemo.clear(); }
