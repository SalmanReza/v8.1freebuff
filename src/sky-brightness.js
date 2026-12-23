/* v5.8.0 sky brightness and naked-eye limit, for fading the Sky Plate in real time.
   Our own model, built from published forms; no light-pollution term (a natural dark sky is assumed).
   - Twilight / daylight: zenith sky luminance against the Sun's altitude (DE442S), interpolated in log10 cd/m² through
     typical clear-sky values (day ≈ 10^3.6, sunset ≈ 10^2.6, civil end ≈ 2, nautical end ≈ 0.008, astronomical end ≈
     natural night). These are representative values, not a site measurement.
   - Natural night sky: 21.8 mag/arcsec² in V (≈ 2.1e-4 cd/m²).
   - Moonlight: Krisciunas & Schaefer (1991, PASP 103, 1033) scattering model, with the Moon's phase angle and altitude.
   - Extinction: k = 0.20 mag per airmass (V, humid low-altitude site), airmass from Kasten & Young (1989).
   - Naked-eye limit from sky brightness: NELM = 7.93 − 5·log10(10^(4.316 − B/5) + 1), B in mag/arcsec² (Schaefer 1990
     form). Clamped to −4.5 (Venus can be seen by day) … 6.5. */
const RAD = Math.PI / 180;
export const K_EXT = 0.2;
export const NATURAL_SKY_MAG = 21.8;
const CD_PER_MAG0 = 10.8e4; // cd/m² for 0 mag/arcsec²
export const naturalLuminance = () => CD_PER_MAG0 * 10 ** (-0.4 * NATURAL_SKY_MAG);
export const luminanceToMag = L => -2.5 * Math.log10(Math.max(1e-12, L) / CD_PER_MAG0);
const TW = [[90, 3.8], [30, 3.6], [10, 3.2], [0, 2.6], [-3, 1.6], [-6, 0.3], [-9, -1.0], [-12, -2.1], [-15, -3.0], [-18, -3.5]];
/** zenith luminance (cd/m²) from sunlight and twilight only */
export function twilightLuminance(sunAlt) {
  if (!Number.isFinite(sunAlt)) return 0;
  if (sunAlt <= -18) return Math.max(0, 10 ** (-3.5 - (-18 - sunAlt) * 0.5) - 0);
  if (sunAlt >= 90) return 10 ** 3.8;
  for (let i = 1; i < TW.length; i++) {
    const [a1, l1] = TW[i - 1], [a0, l0] = TW[i];
    if (sunAlt <= a1 && sunAlt >= a0) return 10 ** (l0 + (l1 - l0) * (sunAlt - a0) / (a1 - a0));
  }
  return 0;
}
/** Kasten & Young (1989) relative air mass at a zenith distance (degrees) */
export function airmass(zDeg) {
  const z = Math.min(90, Math.max(0, zDeg));
  return 1 / (Math.cos(z * RAD) + 0.50572 * (96.07995 - z) ** -1.6364);
}
export const extinctionMag = (alt, k = K_EXT) => (alt <= 0 ? 99 : k * airmass(90 - alt));
const ksX = zDeg => 1 / Math.sqrt(1 - 0.96 * Math.sin(Math.min(90, zDeg) * RAD) ** 2);
/** Krisciunas & Schaefer moonlight (cd/m²) at a sky point: rho = angle Moon–point, zPoint and zMoon zenith distances */
export function moonLuminance({ phaseAngle, moonAlt, rho, zPoint }, k = K_EXT) {
  if (!(moonAlt > -0.5) || !Number.isFinite(phaseAngle)) return 0;
  const a = Math.abs(phaseAngle);
  const I = 10 ** (-0.4 * (3.84 + 0.026 * a + 4e-9 * a ** 4));
  const r = Math.max(0.5, rho);
  const f = 10 ** 5.36 * (1.06 + Math.cos(r * RAD) ** 2) + 10 ** (6.15 - r / 40);
  const zM = 90 - Math.max(0, moonAlt);
  const nL = f * I * 10 ** (-0.4 * k * ksX(zM)) * (1 - 10 ** (-0.4 * k * ksX(zPoint)));
  return Math.max(0, nL) * 3.183e-6;
}
/** naked-eye limiting magnitude for a background luminance (cd/m²) */
export function nelm(L) {
  const B = luminanceToMag(L);
  const v = 7.93 - 5 * Math.log10(10 ** (4.316 - B / 5) + 1);
  return Math.max(-4.5, Math.min(6.5, v));
}
const sep = (a1, z1, a2, z2) => Math.acos(Math.max(-1, Math.min(1, Math.sin(a1 * RAD) * Math.sin(a2 * RAD) + Math.cos(a1 * RAD) * Math.cos(a2 * RAD) * Math.cos((z1 - z2) * RAD)))) / RAD;
/** the sky state for one instant: sun {alt}, moon {alt, az, phaseAngle} (either may be null) */
export function skyBrightness(sun, moon) {
  const base = naturalLuminance() + twilightLuminance(sun ? sun.alt : -90);
  const moonAt = (alt, az) => (moon ? moonLuminance({ phaseAngle: moon.phaseAngle, moonAlt: moon.alt, rho: sep(alt, az, moon.alt, moon.az), zPoint: 90 - Math.max(0, alt) }) : 0);
  const zenithL = base + moonAt(90, 0);
  const zenithLimit = nelm(zenithL);
  /* colour: the eye sees star colour only once it is dark adapted; 0 at ≥ 3 cd/m² (end of civil twilight), 1 at a natural night */
  const lo = Math.log10(naturalLuminance()), hi = Math.log10(3);
  const colour = Math.max(0, Math.min(1, (hi - Math.log10(zenithL)) / (hi - lo)));
  /** limit and extinction-corrected visibility (0…1) of a point source of magnitude m at alt/az */
  function visibility(m, alt, az) {
    if (alt <= 0) return 0;
    const lim = nelm(base + moonAt(alt, az));
    const mApp = m + extinctionMag(alt);
    return Math.max(0, Math.min(1, (lim - mApp + 0.5)));
  }
  return { zenithLuminance: zenithL, zenithMag: luminanceToMag(zenithL), zenithLimit, colour, visibility, limitAt: (alt, az) => nelm(base + moonAt(alt, az)) - extinctionMag(alt) };
}

// Smooth display weights, independent of the magnitude and extinction model.
function ramp(low, high, value) {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
  return t*t*(3 - 2*t);
}

export function planetVisibility(sky, planet) {
  const {alt, az, mag, elong} = planet;
  if (!(alt > 0) || !Number.isFinite(mag)) return 0;
  const {sun, moon} = sky.now;
  const model = sky.bright || skyBrightness(sun, moon);
  const visibility = model.visibility(mag, alt, az);
  // Approximate local solar glare separately from overall sky brightness.
  // Fade the penalty out with twilight and away from the Sun.
  const angle = Number.isFinite(elong) ? elong : sep(alt, az, sun.alt, sun.az);
  const glare = ramp(-12, 0, sun.alt) * (1 - ramp(3, 45, angle));
  return visibility * (1 - glare);
}

export function planetOpacity(sky, planet) {
  // Sub-horizon markers indicate position only. Ease them out at the horizon.
  return planet.alt < 0 ? 0.18 * ramp(0, 3, -planet.alt) : planetVisibility(sky, planet);
}
