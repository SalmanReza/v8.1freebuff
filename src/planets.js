/* v4.2.0: Venus, Mars, Jupiter and Saturn for the astrolabe.
   When the bundled JPL DE442S kernel is loaded, positions come from that file
   (geometric, no light-time, same frame as the sun and moon). Otherwise the
   JPL Keplerian elements (Standish, valid 1800–2050) are used, so unit tests
   and the screen before the kernel finishes stay exact. Prayer times are not
   taken from this file. */
import { julianDay } from './sky.js';
import { equatorialFromAltAz, localSiderealDegrees, plateScalePerDegree } from './astrolabe.js';
import { getKernel, NAIF_IDS, computeTimeScales, jdTTtoET, computeAzAlt, getSunGeocentricState, geodeticToECEF, itrsToGcrs } from './vendor/moon-sighting.js';

const RAD = Math.PI / 180;
const norm = d => ((d % 360) + 360) % 360;
const AU_KM = 149597870.7;
const RADIUS_KM = Object.freeze({ mercury: 2439.7, venus: 6051.8, mars: 3389.5, jupiter: 69911, saturn: 58232 });
/* Outer edge of Saturn's A ring. The Cassini frame is this wide, so the photograph scales with it. */
export const SATURN_RING_KM = 136775;
export function angularDiameterDeg(radiusKm, distanceKm) {
  if (!(distanceKm > radiusKm) || !(radiusKm > 0)) return null;
  return 2 * Math.asin(radiusKm / distanceKm) * (180 / Math.PI);
}
/** Plate diameter (same units as the sun jewel) that keeps a body's true angular ratio to the sun. */
export function angularPlateDiameter(angularDeg, sunAngularDeg, sunRadius) {
  if (!(angularDeg > 0) || !(sunAngularDeg > 0) || !(sunRadius > 0)) return 0;
  return angularDeg * ((sunRadius * 2) / sunAngularDeg);
}
/* The horizon is the edge of the sky a person can see: 180° from one side to
   the other. On this plate one degree at the equator is plateScalePerDegree(0)
   of the plate radius, so the sun's true radius is half a degree times that
   scale (about 0.003 of the plate). One magnification, the same for every
   body, makes that disc large enough to see as a sphere and still small
   beside a 10° altitude step. The moon keeps the true ratio. A planet keeps
   the true ratio too, so Jupiter stays a point next to the sun, which is how
   the eye sees it. Only a body under the floor is lifted, and that lift does
   not enlarge anything else. Nothing is drawn as large as the sun. */
const MEAN_SUN_DEG = 0.5332;
export const EYE_MAGNIFICATION = 16;
export const PLATE_SUN_FRACTION = (MEAN_SUN_DEG / 2) * plateScalePerDegree(0) * EYE_MAGNIFICATION;
export const PLATE_FLOOR_FRACTION = 0.012;
export const LOWEST_VISIBLE_RADIUS = 126 * PLATE_FLOOR_FRACTION;
export const PLANET_REF_ARCSEC = 42;
export const PLANET_REF_OF_SUN = 0.5;
/** Sun radius at the equator, before the local plate scale. */
export function sunPlateRadius(plateR) {
  const plate = plateR > 0 ? plateR : 126;
  return plate * PLATE_SUN_FRACTION;
}
/** Smallest planet bead, the same fraction of whatever plate it is drawn on. */
export function planetFloorRadius(plateR) {
  const plate = plateR > 0 ? plateR : 126;
  return plate * PLATE_FLOOR_FRACTION;
}
/** Plate radii from apparent diameters in degrees.
    Declination is applied later, by the local plate scale, so this result is
    the size at the equator. Sun and moon and every planet keep the true
    angular ratio. A body under the floor is lifted to it and nothing else moves. */
export function fittedDiscRadii(angular, { floor = LOWEST_VISIBLE_RADIUS, sunRadius = 126 * PLATE_SUN_FRACTION } = {}) {
  const items = Object.entries(angular || {}).filter(([, value]) => value > 0);
  if (!items.length) return null;
  const base = sunRadius > 0 ? sunRadius : 126 * PLATE_SUN_FRACTION;
  const radii = {};
  if (angular.sun > 0) radii.sun = base * (angular.sun / MEAN_SUN_DEG);
  if (angular.moon > 0) radii.moon = base * (angular.moon / MEAN_SUN_DEG);
  const sunR = radii.sun || base;
  const sunAng = angular.sun > 0 ? angular.sun : MEAN_SUN_DEG;
  const cap = Math.max(floor, sunR * 0.72);
  for (const [name, ang] of items) {
    if (name === 'sun' || name === 'moon') continue;
    let radius = sunR * (ang / sunAng);
    if (!(radius > 0)) continue;
    if (radius < floor) radius = floor;
    if (radius > cap) radius = cap;
    radii[name] = radius;
  }
  return radii;
}
export function planetAngular(name, distAu) {
  const km = Number(distAu) * AU_KM;
  const radius = RADIUS_KM[name];
  if (!(km > 0) || !radius) return { ang: null, ring: null };
  return {
    ang: angularDiameterDeg(radius, km),
    ring: name === 'saturn' ? angularDiameterDeg(SATURN_RING_KM, km) : null
  };
}
/** Geometric illuminated fraction, 0..1, from the sun–planet–earth angle. */
export function planetIllumination(name, date) {
  const T = (julianDay(date) - 2451545) / 36525;
  const p = helio(name, T);
  const e = helio('earth', T);
  const toSun = [-p[0], -p[1], -p[2]];
  const toEarth = [e[0] - p[0], e[1] - p[1], e[2] - p[2]];
  const ds = Math.hypot(toSun[0], toSun[1], toSun[2]);
  const de = Math.hypot(toEarth[0], toEarth[1], toEarth[2]);
  if (!(ds > 0) || !(de > 0)) return null;
  const cos = (toSun[0] * toEarth[0] + toSun[1] * toEarth[1] + toSun[2] * toEarth[2]) / (ds * de);
  return Math.max(0, Math.min(1, (1 + Math.max(-1, Math.min(1, cos))) / 2));
}
export const PLANETS = Object.freeze(['mercury', 'venus', 'mars', 'jupiter', 'saturn']);
const NAIF_PLANET = { mercury: NAIF_IDS.MERCURY_BARYCENTER, venus: NAIF_IDS.VENUS_BARYCENTER, mars: NAIF_IDS.MARS_BARYCENTER, jupiter: NAIF_IDS.JUPITER_BARYCENTER, saturn: NAIF_IDS.SATURN_BARYCENTER };
const PLANET_CENTER = { mercury: 199, venus: 299, mars: 499, jupiter: 599, saturn: 699 };
/* IAU prime-meridian angle, degrees at J2000 and degrees per day (Archinal / WGCCRE).
   Mercury, Venus, Mars and Jupiter turn a NASA map. Saturn's frame includes the rings, so it is not spun. */
const SPIN = Object.freeze({
  mercury: [329.5469, 6.1385025],
  venus: [160.20, -1.4813688],
  mars: [176.630, 350.89198226],
  jupiter: [284.95, 870.5366420],
  saturn: [38.90, 810.7939024]
});
/** Prime-meridian angle in degrees at `date`, from the IAU rate. Sampled every second by the plate. */
export function planetSpinDegrees(name, date) {
  const row = SPIN[name];
  if (!row) return 0;
  const days = julianDay(date) - 2451545;
  return ((row[0] + row[1] * days) % 360 + 360) % 360;
}
/* Carrington sidereal rate: one turn in 25.38 days. The plate samples it every second.
   The photograph is the face at launch; the globe then turns by the change, so a full
   Carrington angle is not painted onto a single disc. */
const SUN_SPIN_PER_DAY = 360 / 25.38;
export function sunSpinDegrees(date) {
  const days = julianDay(date) - 2451545;
  return ((days * SUN_SPIN_PER_DAY) % 360 + 360) % 360;
}
/** Optical libration in longitude, degrees (Meeus). The moon stays tidally locked; this is the rock, not a spin. */
export function moonLibrationDegrees(date) {
  const d = julianDay(date) - 2451545;
  const anomaly = (134.9633964 + 13.0649929509 * d) * RAD;
  return 6.289 * Math.sin(anomaly);
}
const EL = {
  earth: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0],
  mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
  venus: [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
  mars: [1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
  jupiter: [5.20288700, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
  saturn: [9.53667594, -0.00125060, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794]
};
function helio(name, T) {
  const e = EL[name];
  const a = e[0] + e[1] * T, ec = e[2] + e[3] * T, I = (e[4] + e[5] * T) * RAD, L = e[6] + e[7] * T, w = e[8] + e[9] * T, O = (e[10] + e[11] * T) * RAD;
  const wp = w * RAD - O;
  let M = norm(L - w) * RAD; if (M > Math.PI) M -= 2 * Math.PI;
  let E = M + ec * Math.sin(M);
  for (let i = 0; i < 10; i++) E -= (E - ec * Math.sin(E) - M) / (1 - ec * Math.cos(E));
  const xp = a * (Math.cos(E) - ec), yp = a * Math.sqrt(1 - ec * ec) * Math.sin(E);
  const cw = Math.cos(wp), sw = Math.sin(wp), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
  return [(cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp, (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp, sw * sI * xp + cw * sI * yp];
}
function keplerEquatorial(name, date) {
  const T = (julianDay(date) - 2451545) / 36525;
  const E0 = helio('earth', T), p = helio(name, T);
  const g = [p[0] - E0[0], p[1] - E0[1], p[2] - E0[2]];
  const eps = 23.43928 * RAD;
  const x = g[0], y = g[1] * Math.cos(eps) - g[2] * Math.sin(eps), z = g[1] * Math.sin(eps) + g[2] * Math.cos(eps);
  return { ra: norm(Math.atan2(y, x) / RAD), dec: Math.atan2(z, Math.hypot(x, y)) / RAD, dist: Math.hypot(...g) };
}
/** Geocentric equatorial position from DE442S, or null when the kernel is not loaded. */
function geocentricKm(name, et) {
  const kernel = getKernel();
  const id = NAIF_PLANET[name];
  if (!kernel || !id) return null;
  const emb = kernel.getState(NAIF_IDS.EMB, NAIF_IDS.SSB, et).position;
  const earth = kernel.getState(NAIF_IDS.EARTH, NAIF_IDS.EMB, et).position;
  const bary = kernel.getState(id, NAIF_IDS.SSB, et).position;
  let x = bary[0], y = bary[1], z = bary[2];
  const center = PLANET_CENTER[name];
  if (center) {
    try {
      const off = kernel.getState(center, id, et).position;
      x += off[0]; y += off[1]; z += off[2];
    } catch { /* this kernel half has the barycenter, which the plate cannot tell from the planet */ }
  }
  return [x - emb[0] - earth[0], y - emb[1] - earth[1], z - emb[2] - earth[2]];
}
function ephemerisPlanetEquatorial(name, date) {
  const kernel = getKernel();
  if (!kernel || !NAIF_PLANET[name]) return null;
  try {
    const et = jdTTtoET(computeTimeScales(date).jdTT);
    const g = geocentricKm(name, et);
    if (!g) return null;
    const [x, y, z] = g;
    return { ra: norm(Math.atan2(y, x) / RAD), dec: Math.atan2(z, Math.hypot(x, y)) / RAD, dist: Math.hypot(x, y, z) / AU_KM };
  } catch { return null; }
}
/** Geocentric right ascension / declination (degrees) and distance (AU) of a planet at `date`. */
export function planetEquatorial(name, date) {
  return ephemerisPlanetEquatorial(name, date) || keplerEquatorial(name, date);
}
/** Same frame as the sun and the moon: topocentric, airless, from DE442S.
    Null until the kernel is loaded. The plate uses declination and hour angle. */
export function precisePlanetSky(name, date, lat, lon) {
  const kernel = getKernel();
  if (!kernel || lat == null || lon == null || !NAIF_PLANET[name]) return null;
  try {
    const when = date instanceof Date ? date : new Date(date);
    const ts = computeTimeScales(when);
    const gcrs = geocentricKm(name, jdTTtoET(ts.jdTT));
    if (!gcrs) return null;
    const azAlt = computeAzAlt(gcrs, { lat: Number(lat), lon: Number(lon), elevation: 0 }, ts, true);
    const eq = equatorialFromAltAz(azAlt.altitude, azAlt.azimuth, Number(lat));
    const lst = localSiderealDegrees(when, Number(lon));
    const o = geodeticToECEF(Number(lat), Number(lon), 0);
    const obs = itrsToGcrs([o[0] / 1e3, o[1] / 1e3, o[2] / 1e3], ts);
    const topo = [gcrs[0] - obs[0], gcrs[1] - obs[1], gcrs[2] - obs[2]];
    const distKm = Math.hypot(topo[0], topo[1], topo[2]);
    const look = planetAngular(name, distKm / AU_KM);
    let illum = null;
    try {
      const sun = getSunGeocentricState(kernel, jdTTtoET(ts.jdTT)).position;
      const toSun = [sun[0] - gcrs[0], sun[1] - gcrs[1], sun[2] - gcrs[2]];
      const toEarth = [-gcrs[0], -gcrs[1], -gcrs[2]];
      const ds = Math.hypot(toSun[0], toSun[1], toSun[2]);
      const de = Math.hypot(toEarth[0], toEarth[1], toEarth[2]);
      if (ds > 0 && de > 0) {
        const cos = (toSun[0] * toEarth[0] + toSun[1] * toEarth[1] + toSun[2] * toEarth[2]) / (ds * de);
        illum = Math.max(0, Math.min(1, (1 + Math.max(-1, Math.min(1, cos))) / 2));
      }
    } catch { illum = null; }
    return {
      ra: norm(lst - eq.hourAngle),
      dec: eq.declination,
      dist: distKm / AU_KM,
      alt: azAlt.altitude,
      az: norm(azAlt.azimuth),
      hourAngle: eq.hourAngle,
      ang: look.ang,
      ring: look.ring,
      illum
    };
  } catch { return null; }
}
/** Altitude and azimuth (degrees, azimuth from north through east) for a given local sidereal angle. */
export function altAzOf(ra, dec, lst, lat) {
  const H = norm(lst - ra) * RAD, phi = lat * RAD, d = dec * RAD;
  const alt = Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H)) / RAD;
  const az = norm(Math.atan2(-Math.sin(H), Math.tan(d) * Math.cos(phi) - Math.sin(phi) * Math.cos(H)) / RAD);
  return { alt, az, hourAngle: norm(lst - ra) };
}
/** Next time (ms) after `fromMs` within `spanMs` that altitudeAt crosses `threshold` going up (rising=true) or down. */
export function nextCrossing(altitudeAt, fromMs, spanMs, threshold, rising, stepMs = 600000) {
  let t0 = fromMs, a0 = altitudeAt(t0) - threshold;
  for (let t1 = fromMs + stepMs; t1 <= fromMs + spanMs; t1 += stepMs) {
    const a1 = altitudeAt(t1) - threshold;
    if ((a0 < 0) !== (a1 < 0) && (a1 > a0) === rising) {
      let lo = t0, hi = t1, flo = a0;
      for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, fm = altitudeAt(m) - threshold; if ((fm < 0) === (flo < 0)) { lo = m; flo = fm; } else hi = m; }
      return Math.round((lo + hi) / 2);
    }
    t0 = t1; a0 = a1;
  }
  return null;
}
