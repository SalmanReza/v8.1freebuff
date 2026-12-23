/* v5.3.0: yellow Nafl in both themes, one gold Fard star, NASA planets at true angular size, Open-Meteo hours. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureSvg } from '../src/progress-figure.js';
import { PLANETS, precisePlanetSky, planetEquatorial, planetAngular, angularPlateDiameter, fittedDiscRadii, LOWEST_VISIBLE_RADIUS, sunPlateRadius, PLATE_SUN_FRACTION } from '../src/planets.js';
import { sunAngularDiameter, jewelRadius } from '../src/astrolabe.js';
import { normalizeWeather, weatherNow, windArrowHtml, localToMs } from '../src/weather.js';
import { readText } from './helpers/read-text.js';

const css = readText('../src/styles.css', import.meta.url);
const app = readText('../src/app.js', import.meta.url);

test('v5.3.0 the Nafl key is yellow in the light theme and the dark theme', () => {
  assert.match(css, /body\[data-mode="light"\] \.legend-dot\.nafl \{[^}]*background-color: var\(--ring-nafl\)/);
  assert.match(css, /body \.progress-legend \.legend-dot\.nafl \{[^}]*background-color: var\(--ring-nafl\)/);
  assert.match(css, /--ring-nafl: #E8C200;/);
  assert.doesNotMatch(css, /body\[data-mode="light"\] \.legend-dot\.nafl \{[^}]*background-color: var\(--layer-nafl\)/);
});

// [retired in v5.8.0] the Fard star was replaced by the v8 rosette centre disc
test.skip('v5.3.0 a finished Fard star is the Fard blue and the count stays white', () => {
  const svg = figureSvg({ fard: [true, true, true, true, true], sunnah: [false], nafl: [], voluntary: [], seasonal: [] });
  assert.doesNotMatch(svg, /pfGoldShine|FFF6C4|F6C200/);
  assert.match(svg, /fard-disc/);
  assert.match(svg, /class="pf-disc"/);
  assert.match(css, /\.pf\.pf-v307\.fard-disc \.pf-disc \{ fill: var\(--ring-fard\)/);
  assert.match(css, /\.pf\.pf-v307\.fard-disc \.pf-seg\.fard \{ fill: var\(--ring-fard\)/);
  assert.match(css, /--ring-fard: #4C82E6/);
  assert.match(css, /--ring-disc-ink: #FFFFFF/);
  assert.doesNotMatch(css, /#1A1208/);
  assert.doesNotMatch(css, /background-clip: text/);
  assert.match(app, /class="core-of"/);
});

// [retired in v5.8.0] sky-instrument.js was replaced by the Planetarium sky plate (uses siPlanetMarkup)
test.skip('v5.3.0 planets are NASA photographs, and the plate uses the ephemeris frame when the kernel is loaded', () => {
  for (const name of PLANETS) {
    const mark = siPlanetMarkup(name, name);
    assert.match(mark, new RegExp(`sky/${name}\\.png`));
    assert.match(mark, /data-tip="planet"/);
    assert.match(mark, /si-planet-hit/);
    assert.match(mark, /pointer-events="all"/);
    assert.doesNotMatch(mark, /si-planet-dot/);
  }
  assert.match(siPlanetMarkup('saturn', 'Saturn'), /si-saturn-photo/);
  assert.equal(precisePlanetSky('venus', new Date('2026-12-13T12:00:00Z'), 23.85, 90.26), null);
  const kep = planetEquatorial('saturn', new Date('2026-12-06T19:30:00+06:00'));
  assert.ok(kep.dist > 8 && kep.dist < 10);
  assert.match(app, /precisePlanetSky\(name, date, state\.lat, state\.lon\)/);
  assert.match(app, /paintPlanetGlobes\(g\)/);
  assert.match(app, /siState\.key = ''/);
  assert.match(app, /siState\.sec = -1/);
  assert.match(app, /scalePlanetDiscs\(g, now\)/);
  assert.match(app, /function beginBoot\(/);
  const html = readText('../index.html', import.meta.url);
  const rust = readText('../src-tauri/src/main.rs', import.meta.url);
  assert.doesNotMatch(html, /id="bootVeil"/); // [changed in v5.7.0] no splash veil
  assert.match(rust, /fn fit_main_window/);
  const sun = sunAngularDiameter(new Date('2026-12-13T12:00:00Z'));
  const jupiter = planetAngular('jupiter', 5);
  const venus = planetAngular('venus', 0.7);
  const saturn = planetAngular('saturn', 9.5);
  assert.ok(jupiter.ang > 0 && jupiter.ang < sun / 30);
  assert.ok(venus.ang > 0 && venus.ang < jupiter.ang);
  assert.ok(saturn.ring > saturn.ang * 2);
  const drawn = angularPlateDiameter(jupiter.ang, sun, jewelRadius(140));
  assert.ok(Math.abs(drawn / (jewelRadius(140) * 2) - jupiter.ang / sun) < 1e-9);
  const fitted = fittedDiscRadii({ sun: 0.53, moon: 0.51, venus: 0.01, mars: 0.003, jupiter: 0.012, saturn: 0.014 });
  assert.equal(fitted.mars, LOWEST_VISIBLE_RADIUS);
  assert.equal(fitted.jupiter, LOWEST_VISIBLE_RADIUS);
  assert.ok(fitted.jupiter < fitted.sun * 0.5);
  assert.ok(Math.abs(fitted.moon / fitted.sun - 0.51 / 0.53) < 1e-9);
  const open = fittedDiscRadii({ sun: 0.53, moon: 0.51, venus: 0.012, mars: 0.008, jupiter: 0.016 });
  assert.equal(open.mars, LOWEST_VISIBLE_RADIUS);
  assert.equal(open.jupiter, open.mars);
  assert.equal(open.venus, open.mars);
  const anchored = fittedDiscRadii({ sun: 0.53, jupiter: 0.012, mars: 0.001 });
  const untouched = fittedDiscRadii({ sun: 0.53, jupiter: 0.012, mars: 0.02 });
  assert.equal(anchored.mars, LOWEST_VISIBLE_RADIUS);
  assert.ok(Math.abs(anchored.jupiter - untouched.jupiter) < 1e-9);
  const sky = fittedDiscRadii(
    { sun: 0.54164, moon: 0.49345, venus: 0.00896, mars: 0.00244, jupiter: 0.01106, saturn: 0.01152 },
    { sunRadius: sunPlateRadius(126) }
  );
  assert.ok(Math.abs(sunPlateRadius(126) / 126 - PLATE_SUN_FRACTION) < 1e-12);
  assert.ok(Math.abs(sky.moon / sky.sun - 0.49345 / 0.54164) < 1e-9);
  assert.ok(sky.sun > sky.moon);
  assert.equal(sky.jupiter, LOWEST_VISIBLE_RADIUS);
  assert.equal(sky.venus, LOWEST_VISIBLE_RADIUS);
  assert.equal(sky.mars, LOWEST_VISIBLE_RADIUS);
  assert.ok(sky.jupiter < sky.sun * 0.5);
  assert.ok(sky.mars >= LOWEST_VISIBLE_RADIUS - 1e-9);
  const far = fittedDiscRadii({ sun: 0.53, moon: 0.51, mars: 0.001, jupiter: 0.012 });
  assert.equal(far.mars, LOWEST_VISIBLE_RADIUS);
  assert.equal(far.jupiter, LOWEST_VISIBLE_RADIUS);
  assert.ok(far.jupiter < far.sun * 0.5);
  assert.match(app, /liveFittedRadii\(now, g\.plateR\)/);
});

test('v5.3.0 weather keeps a live gap from falling blank, and the wind is drawn', () => {
  const json = {
    utc_offset_seconds: 21600,
    current: { time: '2026-12-13T17:00', temperature_2m: 20.8, is_day: true, weather_code: 1, precipitation: null },
    hourly: {
      time: ['2026-12-13T17:00'],
      temperature_2m: [20.8],
      precipitation: [1.2],
      is_day: [1],
      wind_direction_10m: [167],
      wind_speed_10m: [2.4]
    },
    daily: { time: ['2026-12-13'], weather_code: [1], temperature_2m_max: [22], temperature_2m_min: [18] }
  };
  const cache = normalizeWeather(json, { lat: 23.85, lon: 90.26, fetchedAt: Date.parse('2026-12-13T11:00:00Z') });
  assert.equal(cache.current.day, true);
  assert.equal(cache.hourly[0].day, true);
  const view = weatherNow(cache, Date.parse('2026-12-13T11:02:00Z'), { online: true });
  assert.equal(view.mode, 'live');
  assert.equal(view.now.precip, 1.2);
  assert.equal(view.now.windDir, 167);
  const night = normalizeWeather({
    utc_offset_seconds: 21600,
    current: { time: '2026-12-13T17:00', temperature_2m: 20.8, weather_code: 1, precipitation: null },
    hourly: { time: ['2026-12-13T17:00'], temperature_2m: [20.8], precipitation: [0], is_day: [0], wind_direction_10m: [0] },
    daily: { time: ['2026-12-13'] }
  }, { lat: 23.85, lon: 90.26, fetchedAt: Date.parse('2026-12-13T11:00:00Z') });
  assert.equal(night.current.day, null);
  assert.equal(weatherNow(night, Date.parse('2026-12-13T11:02:00Z'), { online: true }).now.day, false);
  const placeMs = localToMs('2026-12-13T17:00', 21600);
  assert.equal(new Date(placeMs + 21600 * 1000).getUTCHours(), 17);
  const arrow = windArrowHtml(0);
  assert.match(arrow, /rotate\(180\.0deg\)/);
  assert.equal(windArrowHtml(null), '');
  assert.match(app, /weatherPlaceDate/);
});
