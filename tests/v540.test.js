/* v5.4.0: Mercury from DE442, IAU spin, live tray clock. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANETS, planetEquatorial, planetSpinDegrees, sunSpinDegrees, moonLibrationDegrees, planetAngular, fittedDiscRadii, LOWEST_VISIBLE_RADIUS, sunPlateRadius, planetFloorRadius, PLATE_SUN_FRACTION } from '../src/planets.js';
import { formatRemaining } from '../src/tray-tooltip.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const globe = readText('../src/sky-globe.js', import.meta.url);

// [retired in v5.8.0] sky-instrument.js was replaced by the Planetarium sky plate (uses siPlanetMarkup)
test.skip('v5.4.0 Mercury is on the plate, from the ephemeris, and a floor lift does not move Jupiter', () => {
  assert.ok(PLANETS.includes('mercury'));
  const mark = siPlanetMarkup('mercury', 'Mercury');
  assert.match(mark, /sky\/mercury\.png/);
  assert.match(mark, /data-tip="planet"/);
  const now = new Date('2026-12-14T12:00:00Z');
  const eq = planetEquatorial('mercury', now);
  assert.ok(eq.dist > 0.3 && eq.dist < 1.5);
  assert.ok(planetAngular('mercury', eq.dist).ang > 0);
  const spin = planetSpinDegrees('mercury', now);
  const later = planetSpinDegrees('mercury', new Date(now.getTime() + 86400000));
  assert.notEqual(spin, later);
  assert.ok(planetSpinDegrees('jupiter', new Date(now.getTime() + 1000)) !== planetSpinDegrees('jupiter', now));
  const lifted = fittedDiscRadii({ sun: 0.53, mercury: 0.003, jupiter: 0.012 });
  const open = fittedDiscRadii({ sun: 0.53, mercury: 0.02, jupiter: 0.012 });
  assert.equal(lifted.mercury, LOWEST_VISIBLE_RADIUS);
  assert.ok(Math.abs(lifted.jupiter - open.jupiter) < 1e-9);
  assert.match(app, /planetSpinDegrees\(el\.dataset\.planet, now\)/);
  assert.match(app, /setInterval\(\(\) => updateTrayTooltip\(\), 1000\)/);
  assert.match(globe, /jupiter-globe\.png/);
  assert.match(globe, /venus-globe\.png/);
  assert.match(globe, /mars-globe\.png/);
  assert.match(globe, /uMap/);
  assert.match(app, /sunSpinDegrees\(now\)/);
  assert.match(app, /moonLibrationDegrees\(now\)/);
  const spinDay = sunSpinDegrees(now);
  assert.notEqual(spinDay, sunSpinDegrees(new Date(now.getTime() + 86400000)));
  const lib = moonLibrationDegrees(now);
  assert.ok(Math.abs(lib) < 8);
  assert.notEqual(lib, moonLibrationDegrees(new Date(now.getTime() + 10 * 86400000)));
  assert.equal(formatRemaining(4 * 60000 + 45000), '5 min');
  assert.doesNotMatch(formatRemaining(4 * 60000 + 45000), /:/);
});

// [retired in v5.8.0] the old sun/moon discs were replaced by the Planetarium sky plate
test.skip('v5.4.3 a disc is a fraction of the plate and does not swell toward Capricorn', () => {
  const plate = 126;
  const fitted = fittedDiscRadii(
    { sun: 0.53, moon: 0.51, jupiter: 0.012, mars: 0.003 },
    { sunRadius: sunPlateRadius(plate), floor: planetFloorRadius(plate) }
  );
  assert.ok(fitted.sun < plate * 0.12, 'the sun stays a small fraction of the plate');
  assert.ok(Math.abs(fitted.sun / plate - PLATE_SUN_FRACTION * (0.53 / 0.5332)) < 1e-9);
  assert.ok(fitted.moon < fitted.sun);
  assert.equal(fitted.jupiter, planetFloorRadius(plate));
  assert.equal(fitted.mars, planetFloorRadius(plate));
  assert.ok(fitted.jupiter < fitted.sun * 0.5, 'a planet is not drawn as another sun');
  assert.doesNotMatch(app, /astrolabeDiscRadius\(/);
  assert.match(app, /plateScalePerDegree\(/);
  assert.match(app, /plateGain\(/);
  assert.match(app, /radii\.sun = fitted\.sun/);
  assert.match(app, /radii\.moon = fitted\.moon/);
  assert.match(app, /let radius = fittedRadius/);
  assert.match(app, /scalePlanetDiscs\(g, now\)/);
});
