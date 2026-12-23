import {CivilDate as Date} from './civil-time.js';
/* v5.8.0 sky engine for the Sky Plate (ported from the final4 mockup). Sun, Moon, planets: JPL DE442S through the app's own
   code (vendor/moon-sighting.js, MIT). Stars: the Yale BSC5 pack in sky-data/. Sidereal time, precession (IAU 1976),
   nutation (IAU 1980 main terms), galactic frame (IAU 1958, J2000): formulas, no data files. Naked-eye bodies only
   (Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn). No prayer logic. The local day follows the device clock. */
import { getKernel, NAIF_IDS, computeTimeScales, jdTTtoET, computeAzAlt, getSunGeocentricState, getMoonGeocentricState, geodeticToECEF, itrsToGcrs, previousNewMoon } from './vendor/moon-sighting.js';
import { skyBrightness } from './sky-brightness.js';
export const RAD = Math.PI / 180, AU = 149597870.7, CLIGHT = 299792.458, DAY = 86400000;
export const localMidnight = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const norm = d => ((d % 360) + 360) % 360;
export const BODIES = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
const RADIUS = { sun: 695700, moon: 1737.4, mercury: 2439.7, venus: 6051.8, mars: 3389.5, jupiter: 69911, saturn: 58232 };
const BARY = { mercury: 1, venus: 2, mars: 4, jupiter: 5, saturn: 6 }, CENTER = { mercury: 199, venus: 299 };
const EPS0 = 23.4392911 * RAD;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))))) / RAD;
function scales(ms) { const ts = computeTimeScales(new Date(ms)); return { ts, et: jdTTtoET(ts.jdTT) }; }
function geoVec(k, n, et) { if (n === 'sun') return getSunGeocentricState(k, et).position; if (n === 'moon') return getMoonGeocentricState(k, et).position;
  const emb = k.getState(NAIF_IDS.EMB, NAIF_IDS.SSB, et).position, earth = k.getState(NAIF_IDS.EARTH, NAIF_IDS.EMB, et).position, b = k.getState(BARY[n], NAIF_IDS.SSB, et).position; let [x, y, z] = b;
  if (CENTER[n]) { try { const o = k.getState(CENTER[n], BARY[n], et).position; x += o[0]; y += o[1]; z += o[2]; } catch { } } return [x - emb[0] - earth[0], y - emb[1] - earth[1], z - emb[2] - earth[2]]; }
const jdOf = ms => ms / DAY + 2440587.5;
/* ---- formulas: sidereal time, nutation, precession ---- */
export function nutation(jd) { const T = (jd - 2451545) / 36525; const Om = (125.04452 - 1934.136261 * T) * RAD, L = (280.4665 + 36000.7698 * T) * RAD, Lp = (218.3165 + 481267.8813 * T) * RAD;
  const dpsi = (-17.2 * Math.sin(Om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lp) + 0.21 * Math.sin(2 * Om)) / 3600, deps = (9.2 * Math.cos(Om) + 0.57 * Math.cos(2 * L) + 0.1 * Math.cos(2 * Lp) - 0.09 * Math.cos(2 * Om)) / 3600;
  const eps = (23.4392911 - 0.0130042 * T) + deps; return { dpsi, deps, eps }; }
/** local apparent sidereal time, degrees (GMST IAU 1982 + equation of the equinoxes) */
export function lastDeg(ms, lon) { const jd = jdOf(ms), T = (jd - 2451545) / 36525; const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T - T * T * T / 38710000; const n = nutation(jd); return norm(gmst + n.dpsi * Math.cos(n.eps * RAD) + lon); }
/** J2000 mean RA/Dec -> apparent RA/Dec of date (precession IAU 1976 + nutation); degrees */
export function toDate(ra, dec, jd, P) { const [a, d] = [ra * RAD, dec * RAD]; const A = Math.cos(d) * Math.sin(a + P.zeta), B = P.cT * Math.cos(d) * Math.cos(a + P.zeta) - P.sT * Math.sin(d), C = P.sT * Math.cos(d) * Math.cos(a + P.zeta) + P.cT * Math.sin(d);
  let ra2 = Math.atan2(A, B) + P.z, dec2 = Math.asin(Math.max(-1, Math.min(1, C)));
  const e = P.eps * RAD, dpsi = P.dpsi * RAD, deps = P.deps * RAD; const dra = (Math.cos(e) + Math.sin(e) * Math.sin(ra2) * Math.tan(dec2)) * dpsi - Math.cos(ra2) * Math.tan(dec2) * deps, ddec = Math.sin(e) * Math.cos(ra2) * dpsi + Math.sin(ra2) * deps;
  return [norm((ra2 + dra) / RAD), (dec2 + ddec) / RAD]; }
export function precessionAt(ms) { const jd = jdOf(ms), t = (jd - 2451545) / 36525, s = 1 / 3600; const zeta = (2306.2181 * t + 0.30188 * t * t + 0.017998 * t ** 3) * s * RAD, z = (2306.2181 * t + 1.09468 * t * t + 0.018203 * t ** 3) * s * RAD, th = (2004.3109 * t - 0.42665 * t * t - 0.041833 * t ** 3) * s * RAD; const n = nutation(jd); return { zeta, z, cT: Math.cos(th), sT: Math.sin(th), ...n, jd }; }
export function altAz(raDate, decDate, lst, lat) { const H = norm(lst - raDate) * RAD, p = lat * RAD, d = decDate * RAD; const alt = Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H)) / RAD; const az = norm(Math.atan2(-Math.sin(H), Math.tan(d) * Math.cos(p) - Math.sin(p) * Math.cos(H)) / RAD); return [alt, az, norm(lst - raDate)]; }
/** IAU 1958 galactic frame (J2000 values): (l,b) -> J2000 RA/Dec */
const NGP_RA = 192.85948, NGP_DE = 27.12825, L_NCP = 122.93192;
export function galToEq(l, b) { const bR = b * RAD, dR = NGP_DE * RAD, x = (L_NCP - l) * RAD; const sd = Math.sin(bR) * Math.sin(dR) + Math.cos(bR) * Math.cos(dR) * Math.cos(x); const ra = NGP_RA + Math.atan2(Math.cos(bR) * Math.sin(x), Math.sin(bR) * Math.cos(dR) - Math.cos(bR) * Math.sin(dR) * Math.cos(x)) / RAD; return [norm(ra), Math.asin(sd) / RAD]; }
/* ---- apparent magnitudes: Mallama & Hilton (2018), Astronomy and Computing 25, 10-24 ---- */
export function magnitude(n, r, delta, a, B) { const d = 5 * Math.log10(r * delta);
  if (n === 'mercury') return -0.613 + 6.328e-2 * a - 1.6336e-3 * a ** 2 + 3.3644e-5 * a ** 3 - 3.4265e-7 * a ** 4 + 1.6893e-9 * a ** 5 - 3.0334e-12 * a ** 6 + d;
  if (n === 'venus') return (a < 163.7 ? -4.384 - 1.044e-3 * a + 3.687e-4 * a ** 2 - 2.814e-6 * a ** 3 + 8.938e-9 * a ** 4 : 236.05828 - 2.81914 * a + 8.39034e-3 * a ** 2) + d;
  if (n === 'mars') return (a <= 50 ? -1.601 + 2.267e-2 * a - 1.302e-4 * a ** 2 : -0.367 - 0.02573 * a + 3.445e-4 * a ** 2) + d;
  if (n === 'jupiter') return (a <= 12 ? -9.395 - 3.7e-4 * a + 6.16e-4 * a ** 2 : -9.428 - 2.5 * Math.log10(1 - 1.507 * (a / 180) - 0.363 * (a / 180) ** 2 - 0.062 * (a / 180) ** 3 + 2.809 * (a / 180) ** 4 - 1.876 * (a / 180) ** 5)) + d;
  if (n === 'saturn') { const sb = Math.sin(Math.abs(B) * RAD); return -8.914 - 1.825 * sb + 0.026 * a - 0.378 * sb * Math.exp(-2.25 * a) + d; }
  return null; }
const SAT_POLE = [40.589 * RAD, 83.537 * RAD]; // Saturn north pole, J2000 (IAU WGCCRE)
/** one body now: horizontal (DE442S, app code), RA/Dec, distance, size, phase, magnitude */
export function bodyAt(n, ms, lat, lon) { const k = getKernel(), { ts, et } = scales(ms); const g = geoVec(k, n, et), s = getSunGeocentricState(k, et).position;
  const aa = computeAzAlt(g, { lat, lon, elevation: 0 }, ts, true); const o = geodeticToECEF(lat, lon, 0), og = itrsToGcrs([o[0] / 1e3, o[1] / 1e3, o[2] / 1e3], ts), topo = [g[0] - og[0], g[1] - og[1], g[2] - og[2]], dist = len(topo);
  const ra = norm(Math.atan2(g[1], g[0]) / RAD), dec = Math.atan2(g[2], Math.hypot(g[0], g[1])) / RAD;
  const out = { name: n, alt: aa.altitude, az: norm(aa.azimuth), distKm: dist, distAu: dist / AU, lightSec: dist / CLIGHT, ra, dec, angDeg: 2 * Math.asin(RADIUS[n] / dist) / RAD };
  if (n === 'sun') { out.mag = -26.74; return out; }
  const toSun = [s[0] - g[0], s[1] - g[1], s[2] - g[2]]; out.elong = ang(g, s); out.phaseAngle = ang(toSun, [-g[0], -g[1], -g[2]]); out.illum = (1 + Math.cos(out.phaseAngle * RAD)) / 2;
  const lonOf = v => Math.atan2(v[1] * Math.cos(EPS0) + v[2] * Math.sin(EPS0), v[0]); out.east = norm((lonOf(g) - lonOf(s)) / RAD) < 180;
  out.rAu = len(toSun) / AU;
  if (n === 'moon') out.mag = -12.73 + 0.026 * out.phaseAngle + 4e-9 * out.phaseAngle ** 4; // Allen (1976) lunar phase law
  else { let B = 0; if (n === 'saturn') { const u = [Math.cos(SAT_POLE[1]) * Math.cos(SAT_POLE[0]), Math.cos(SAT_POLE[1]) * Math.sin(SAT_POLE[0]), Math.sin(SAT_POLE[1])]; B = 90 - ang(u, [-g[0], -g[1], -g[2]]); out.ringTilt = B; } out.mag = magnitude(n, out.rAu, out.distAu, out.phaseAngle, B); }
  return out; }
function refine(f, t0, t1, thr) { let lo = t0, hi = t1, flo = f(lo) - thr; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, fm = f(m) - thr; if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else hi = m; } return Math.round((lo + hi) / 2); }
const HZ = { sun: -0.8333, moon: 0.125 }; // refraction + semidiameter conventions (planets: -0.5667)
const dayCache = new Map();
/** the local day (device midnight to midnight): 10-min tracks, rise/transit/set, twilight crossings. Cached per day. */
export function dayOf(ms, lat, lon) { const t0 = localMidnight(ms), t1 = localMidnight(t0 + DAY + 3600000), key = t0 + '|' + lat + '|' + lon; if (dayCache.has(key)) return dayCache.get(key);
  const curves = {}, rts = {};
  for (const n of BODIES) { const c = []; for (let t = t0; t <= t1; t += 600000) { const b = bodyAt(n, t, lat, lon); c.push([t, b.alt, b.az]); } curves[n] = c;
    const f = t => bodyAt(n, t, lat, lon).alt, thr = HZ[n] ?? -0.5667; const ev = { rise: null, set: null, transit: null };
    for (let i = 1; i < c.length; i++) { const a0 = c[i - 1][1] - thr, a1 = c[i][1] - thr; if ((a0 < 0) !== (a1 < 0)) { const t = refine(f, c[i - 1][0], c[i][0], thr); const az = c[i][2]; if (a1 > a0 && ev.rise == null) ev.rise = { at: t, az }; if (a1 < a0 && ev.set == null) ev.set = { at: t, az }; } }
    let mi = 0; for (let i = 1; i < c.length; i++) if (c[i][1] > c[mi][1]) mi = i; if (mi > 0 && mi < c.length - 1) ev.transit = { at: c[mi][0], alt: c[mi][1] }; rts[n] = ev; }
  const tw = {}; const fs = t => bodyAt('sun', t, lat, lon).alt; const cs = curves.sun;
  for (const a of [-6, -12, -18]) { const v = { dawn: null, dusk: null }; for (let i = 1; i < cs.length; i++) { const a0 = cs[i - 1][1] - a, a1 = cs[i][1] - a; if ((a0 < 0) !== (a1 < 0)) { const t = refine(fs, cs[i - 1][0], cs[i][0], a); if (a1 > a0) v.dawn = t; else v.dusk = t; } } tw[a] = v; }
  const d = { t0, t1, curves, rts, twilight: tw }; dayCache.clear(); dayCache.set(key, d); return d; }
/** everything the plate needs at one instant */
export function skyAt(ms, lat, lon, pack) {
  const now = Object.fromEntries(BODIES.map(n => [n, bodyAt(n, ms, lat, lon)])); const day = dayOf(ms, lat, lon);
  const lst = lastDeg(ms, lon), P = precessionAt(ms);
  const stars = pack.map(s => { const [ra, dec] = toDate(s[1], s[2], P.jd, P); const [alt, az, H] = altAz(ra, dec, lst, lat); return { hr: s[0], ra0: s[1], dec0: s[2], v: s[3], bv: s[4], desig: s[5], ra, dec, alt, az, H }; });
  const ecliptic = []; const e = P.eps * RAD; for (let L = 0; L <= 360; L += 2) { const l = L * RAD; const ra = norm(Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l)) / RAD), dec = Math.asin(Math.sin(l) * Math.sin(e)) / RAD; const [alt, az, H] = altAz(ra, dec, lst, lat); ecliptic.push({ lon: L, ra, dec, alt, az, H }); }
  const pnm = previousNewMoon(jdOf(ms) + 0.0008); const newMoon = (pnm - 2440587.5) * DAY, nextNew = (previousNewMoon(pnm + 31) - 2440587.5) * DAY;
  const moon = { ageDays: (ms - newMoon) / DAY, newMoon, nextNew };
  // v5.8.0: real sky brightness (sky-brightness.js): Sun twilight, Moon phase and altitude, extinction
  const bright = skyBrightness(now.sun, now.moon);
  const limMag = bright.zenithLimit;
  return { ms, lat, lon, now, day, lst, P, stars, ecliptic, moon, limMag, bright };
}
/** the plate needs DE442S; false until the bundled kernel is loaded */
export function kernelReady() { try { return !!getKernel(); } catch { return false; } }
