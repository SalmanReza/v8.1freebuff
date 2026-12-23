import {CivilDate as Date} from './civil-time.js';
/* v4.1.0 weather (Open-Meteo: open data, no account or key). Pure helpers (no DOM, no network) so every rule is
   unit-tested: the request URL for the app's own coordinates, a compact cache of the next 7 days, and what to show
   now — Live (fresh readings), Forecast (the saved forecast for this hour, when offline or a refresh failed) or
   nothing with an honest note when no forecast has been saved yet. English and Bangla (Bangla digits). */

export const WEATHER_HOST = 'https://api.open-meteo.com';
export const AIR_HOST = 'https://air-quality-api.open-meteo.com';
export const REFRESH_MS = 15 * 60000;         // Open-Meteo updates current conditions every 15 minutes
export const LIVE_MAX_AGE_MS = 30 * 60000;    // readings older than this are no longer called Live
export const CACHE_KEY = 'prayer-times-weather';

const CURRENT = 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,dew_point_2m';
const HOURLY = 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,dew_point_2m,uv_index,pressure_msl,is_day';
const DAILY = 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max';
const AIR_CURRENT = 'us_aqi,european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide';

export function weatherUrl(lat, lon) {
  if (lat == null || lon == null || lat === '' || lon === '') return null;
  const la = Number(lat), lo = Number(lon);
  if (!Number.isFinite(la) || !Number.isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) return null;
  const q = new URLSearchParams({
    latitude: la.toFixed(4), longitude: lo.toFixed(4), current: CURRENT, hourly: HOURLY, daily: DAILY,
    timezone: 'auto', timeformat: 'unixtime', forecast_days: '7', wind_speed_unit: 'kmh', temperature_unit: 'celsius', precipitation_unit: 'mm'
  });
  return `${WEATHER_HOST}/v1/forecast?${q.toString()}`;
}

/** Air quality is a second Open-Meteo host. Same coordinates, no key. Null when the place is not usable. */
export function airQualityUrl(lat, lon) {
  if (lat == null || lon == null || lat === '' || lon === '') return null;
  const la = Number(lat), lo = Number(lon);
  if (!Number.isFinite(la) || !Number.isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) return null;
  const q = new URLSearchParams({
    latitude: la.toFixed(4), longitude: lo.toFixed(4), current: AIR_CURRENT, timezone: 'auto'
  });
  return `${AIR_HOST}/v1/air-quality?${q.toString()}`;
}

/* Open-Meteo local times ("2026-12-06T19:00") are in the place's own zone; utc_offset_seconds turns them into instants. */
export function localToMs(text, offsetSeconds = 0) {
  if (typeof text==='number') return text*1000;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(String(text || ''));
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) - offsetSeconds * 1000;
}

const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const isDay = v => (v === 1 || v === true) ? true : (v === 0 || v === false) ? false : null;

/** Compact cache from an Open-Meteo response; null when the response is not usable. */
export function normalizeWeather(json, { lat, lon, fetchedAt = Date.now() } = {}) {
  if (!json || typeof json !== 'object' || !json.hourly || !Array.isArray(json.hourly.time)) return null;
  const off = Number(json.utc_offset_seconds) || 0;
  const h = json.hourly;
  const hourly = h.time.map((t, i) => ({
    t: localToMs(t, off), temp: num(h.temperature_2m?.[i]), rh: num(h.relative_humidity_2m?.[i]), feels: num(h.apparent_temperature?.[i]),
    pop: num(h.precipitation_probability?.[i]), precip: num(h.precipitation?.[i]), code: num(h.weather_code?.[i]), cloud: num(h.cloud_cover?.[i]),
    vis: num(h.visibility?.[i]), wind: num(h.wind_speed_10m?.[i]), windDir: num(h.wind_direction_10m?.[i]), gust: num(h.wind_gusts_10m?.[i]),
    dew: num(h.dew_point_2m?.[i]), uv: num(h.uv_index?.[i]), pressure: num(h.pressure_msl?.[i]), day: isDay(h.is_day?.[i])
  })).filter(x => Number.isFinite(x.t));
  const d = json.daily || {};
  const daily = (d.time || []).map((t, i) => ({
    t: localToMs(t, off), date: typeof t==='number' ? new Date((t+off)*1000).toISOString().slice(0,10) : String(t).slice(0, 10), code: num(d.weather_code?.[i]), max: num(d.temperature_2m_max?.[i]), min: num(d.temperature_2m_min?.[i]),
    sunrise: localToMs(d.sunrise?.[i], off), sunset: localToMs(d.sunset?.[i], off), uv: num(d.uv_index_max?.[i]),
    precip: num(d.precipitation_sum?.[i]), pop: num(d.precipitation_probability_max?.[i])
  }));
  const c = json.current || null;
  const current = c ? {
    t: localToMs(c.time, off), temp: num(c.temperature_2m), rh: num(c.relative_humidity_2m), feels: num(c.apparent_temperature),
    precip: num(c.precipitation), code: num(c.weather_code), cloud: num(c.cloud_cover), pressure: num(c.pressure_msl),
    wind: num(c.wind_speed_10m), windDir: num(c.wind_direction_10m), gust: num(c.wind_gusts_10m), dew: num(c.dew_point_2m), day: isDay(c.is_day)
  } : null;
  if (!hourly.length) return null;
  return { v: 1, fetchedAt, lat: Number(lat), lon: Number(lon), offset: off, timezone:json.timezone, current, hourly, daily };
}

/** Compact air-quality reading. Null when the response has no usable number. Old weather caches simply have no air. */
export function normalizeAir(json) {
  const c = json && json.current;
  if (!c || typeof c !== 'object') return null;
  const air = {
    t: c.time || null,
    us: num(c.us_aqi), eu: num(c.european_aqi), pm25: num(c.pm2_5), pm10: num(c.pm10),
    no2: num(c.nitrogen_dioxide), o3: num(c.ozone), so2: num(c.sulphur_dioxide), co: num(c.carbon_monoxide)
  };
  if (air.us == null && air.eu == null && air.pm25 == null && air.pm10 == null) return null;
  return air;
}

/** The saved forecast belongs to this place (within about 5 km). */
export function cacheMatches(cache, lat, lon) {
  return !!cache && Math.abs(cache.lat - Number(lat)) < 0.05 && Math.abs(cache.lon - Number(lon)) < 0.05;
}

const hourOf = (cache, ms) => {
  let best = null;
  for (const x of cache.hourly) { if (x.t <= ms) best = x; else break; }
  return best && ms - best.t < 3600000 ? best : null;
};
// Keep forecast instants in UTC. Resolve the offset for the actual hour.
// Callers read UTC fields on this projected date, even on a remote device.
const zoneReaders=new Map();
export function weatherWall(cache,ms) {
  const zone=cache?.timezone;
  if(zone && Number.isFinite(+ms)){
    if(!zoneReaders.has(zone)){
      let reader;
      try { reader=new Intl.DateTimeFormat('en-GB',{timeZone:zone,timeZoneName:'longOffset',hour:'2-digit'}); }
      catch { reader=null; }
      if(zoneReaders.size>=32)zoneReaders.clear();
      zoneReaders.set(zone,reader);
    }
    const reader=zoneReaders.get(zone);
    if(reader){
      const str=reader.formatToParts(+ms).find(p=>p.type==='timeZoneName')?.value;
      const m=/([+-])(\d+):(\d+)/.exec(str||'');
      if(m || str==='GMT'||str==='UTC')return new Date(+ms+(m?(m[1]==='-'?-1:1)*(+m[2]*60 + +m[3])*60000:0));
    }
  }
  return new Date(+ms+(Number(cache?.offset)||0)*1000);
}
const dayOf = (cache, ms) => {
  const local = weatherWall(cache,ms).toISOString().slice(0, 10);
  return cache.daily.find(x => x.date === local) || null;
};

/**
 * What the card shows at `now`. online: whether the system reports a connection. Returns
 * { mode: 'live'|'forecast'|'none', reason?, now: {...}, today: {...}|null, hours: [...], days: [...], updatedAt, ageMin }.
 */
export function weatherNow(cache, now = Date.now(), { online = true, hoursAhead = 6 } = {}) {
  if (!cache || !Array.isArray(cache.hourly) || !cache.hourly.length) return { mode: 'none', reason: 'never' };
  const hour = hourOf(cache, now);
  if (!hour) return { mode: 'none', reason: 'expired', updatedAt: cache.fetchedAt };
  const age = now - cache.fetchedAt;
  const live = online && cache.current && age <= LIVE_MAX_AGE_MS && Number.isFinite(cache.current.t);
  const src = live ? cache.current : hour;
  const pick = (a, b) => (a == null ? b : a);
  const today = dayOf(cache, now);
  const start = cache.hourly.findIndex(x => x === hour);
  const hours = cache.hourly.slice(start + 1, start + 1 + hoursAhead);
  const days = cache.daily.filter(x => x.date >= (today ? today.date : '')).slice(0, 7);
  return {
    mode: live ? 'live' : 'forecast',
    now: {
      temp: pick(src.temp, hour.temp), feels: pick(src.feels, hour.feels), rh: pick(src.rh, hour.rh),
      wind: pick(src.wind, hour.wind), windDir: pick(src.windDir, hour.windDir), gust: pick(src.gust, hour.gust),
      dew: pick(src.dew, hour.dew), code: pick(src.code, hour.code), day: src.day ?? hour.day,
      cloud: pick(src.cloud, hour.cloud), pressure: pick(src.pressure, hour.pressure),
      precip: pick(src.precip, hour.precip), pop: hour.pop, vis: hour.vis, uv: hour.uv
    },
    air: cache.air || null,
    today, hours, days, hour,
    updatedAt: cache.fetchedAt, ageMin: Math.max(0, Math.floor(age / 60000))
  };
}

/** The next 24 hours from the hour now (for the expanded view). */
export function next24(cache, now = Date.now()) {
  if (!cache) return [];
  const hour = hourOf(cache, now);
  if (!hour) return [];
  const i = cache.hourly.indexOf(hour);
  return cache.hourly.slice(i, i + 24);
}

/* ---------- WMO weather codes → words and an icon kind ---------- */
const WMO = [
  [[0], 'clear', ['Clear', 'পরিষ্কার']],
  [[1], 'mostly-clear', ['Mostly clear', 'প্রায় পরিষ্কার']],
  [[2], 'partly', ['Partly cloudy', 'আংশিক মেঘলা']],
  [[3], 'cloudy', ['Overcast', 'মেঘাচ্ছন্ন']],
  [[45, 48], 'fog', ['Fog', 'কুয়াশা']],
  [[51, 53, 55], 'drizzle', ['Drizzle', 'গুঁড়ি গুঁড়ি বৃষ্টি']],
  [[56, 57], 'drizzle', ['Freezing drizzle', 'হিমশীতল গুঁড়ি বৃষ্টি']],
  [[61], 'rain', ['Light rain', 'হালকা বৃষ্টি']],
  [[63], 'rain', ['Rain', 'বৃষ্টি']],
  [[65], 'rain', ['Heavy rain', 'ভারী বৃষ্টি']],
  [[66, 67], 'rain', ['Freezing rain', 'হিমশীতল বৃষ্টি']],
  [[71, 73, 75, 77], 'snow', ['Snow', 'তুষারপাত']],
  [[80, 81], 'showers', ['Rain showers', 'ঝরো বৃষ্টি']],
  [[82], 'showers', ['Heavy showers', 'প্রবল ঝরো বৃষ্টি']],
  [[85, 86], 'snow', ['Snow showers', 'তুষার ঝড়']],
  [[95], 'thunder', ['Thunderstorm', 'বজ্রঝড়']],
  [[96, 99], 'thunder', ['Thunderstorm with hail', 'শিলাসহ বজ্রঝড়']]
];
export function weatherKind(code) {
  const row = WMO.find(r => r[0].includes(Number(code)));
  return row ? row[1] : 'cloudy';
}
export function weatherText(code, lang = 'en', day = true) {
  const row = WMO.find(r => r[0].includes(Number(code)));
  if (!row) return lang === 'bn' ? 'অজানা' : 'Unknown';
  if (!day && row[1] === 'clear') return lang === 'bn' ? 'পরিষ্কার রাত' : 'Clear night';
  if (!day && row[1] === 'mostly-clear') return lang === 'bn' ? 'রাতে প্রায় পরিষ্কার' : 'Mostly clear night';
  return row[2][lang === 'bn' ? 1 : 0];
}

/* US AQI bands. Short words so the tile stays inside the existing weather grid in both languages. */
const AQI_BANDS = [
  [50, 'good', ['Good', 'ভালো']],
  [100, 'moderate', ['Moderate', 'মাঝারি']],
  [150, 'sensitive', ['Sensitive', 'সতর্ক']],
  [200, 'unhealthy', ['Unhealthy', 'অস্বাস্থ্যকর']],
  [300, 'very', ['Very unhealthy', 'খুব অস্বাস্থ্যকর']]
];
export function aqiBand(us) {
  if (us == null || !Number.isFinite(Number(us))) return null;
  const n = Number(us);
  const row = AQI_BANDS.find(r => n <= r[0]);
  return row ? row[1] : 'hazardous';
}
export function aqiText(us, lang = 'en') {
  const band = aqiBand(us);
  if (!band) return lang === 'bn' ? 'অজানা' : 'Unknown';
  if (band === 'hazardous') return lang === 'bn' ? 'বিপজ্জনক' : 'Hazardous';
  return AQI_BANDS.find(r => r[1] === band)[2][lang === 'bn' ? 1 : 0];
}

const COMPASS = [['N', 'উ'], ['NE', 'উ-পূ'], ['E', 'পূ'], ['SE', 'দ-পূ'], ['S', 'দ'], ['SW', 'দ-প'], ['W', 'প'], ['NW', 'উ-প']];
/** Meteorological direction (the way the wind comes from), eight points. */
export function windDirText(deg, lang = 'en') {
  if (deg == null || !Number.isFinite(Number(deg))) return '';
  const i = Math.round((((Number(deg) % 360) + 360) % 360) / 45) % 8;
  return COMPASS[i][lang === 'bn' ? 1 : 0];
}

/** Arrow drawn downwind from the Open-Meteo direction (degrees, where the wind comes from). */
export function windArrowHtml(deg) {
  if (deg == null || !Number.isFinite(Number(deg))) return '';
  const a = (((Number(deg) + 180) % 360) + 360) % 360;
  return `<svg class="wx-wind" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style="transform:rotate(${a.toFixed(1)}deg)"><path d="M8 13.2V3.2M8 3.2 5.4 6.2M8 3.2l2.6 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

const BN = '০১২৩৪৫৬৭৮৯';
export const bnDigits = s => String(s).replace(/[0-9]/g, d => BN[d]);
export function fmtNum(v, lang = 'en', digits = 0) {
  if (v == null || !Number.isFinite(v)) return '—';
  const t = (Math.round(v * 10 ** digits) / 10 ** digits).toFixed(digits).replace(/^-0(\.0+)?$/, '0');
  return lang === 'bn' ? bnDigits(t) : t;
}
export function fmtTemp(v, lang = 'en', unit = 'c') {
  if (v == null || !Number.isFinite(Number(v))) return '—';
  const c = Number(v);
  const shown = unit === 'f' ? c * 9 / 5 + 32 : c;
  const mark = unit === 'f' ? (lang === 'bn' ? 'ফা' : 'F') : (lang === 'bn' ? 'সে' : 'C');
  return `${fmtNum(shown, lang)}°${mark}`;
}

/** Number and a smaller unit, so °C / °সে stays beside the digits and never drops onto its own line. */
export function tempHtml(v, lang = 'en', unit = 'c') {
  if (v == null || !Number.isFinite(Number(v))) return '—';
  const c = Number(v);
  const shown = unit === 'f' ? c * 9 / 5 + 32 : c;
  const mark = unit === 'f' ? (lang === 'bn' ? 'ফা' : 'F') : (lang === 'bn' ? 'সে' : 'C');
  return `<span class="wx-t"><span class="wx-n">${fmtNum(shown, lang)}</span><span class="wx-u">°${mark}</span></span>`;
}

/** "Updated just now / 1 min ago / 2 h ago" (ticks live). */
export function updatedText(ageMin, lang = 'en') {
  const bn = lang === 'bn';
  if (!(ageMin >= 1)) return bn ? 'এইমাত্র হালনাগাদ' : 'Updated just now';
  if (ageMin < 60) return bn ? `${bnDigits(ageMin)} মিনিট আগে হালনাগাদ` : `Updated ${ageMin} min ago`;
  const h = Math.floor(ageMin / 60);
  if (h < 48) return bn ? `${bnDigits(h)} ঘণ্টা আগে হালনাগাদ` : `Updated ${h} h ago`;
  const d = Math.floor(h / 24);
  return bn ? `${bnDigits(d)} দিন আগে হালনাগাদ` : `Updated ${d} days ago`;
}

/** Small line-art icons (24×24) per kind; colours come from CSS (currentColor). */
export function weatherIcon(kind, day = true) {
  const sun = '<circle cx="12" cy="12" r="3.6"/><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4l1.4-1.4M17 7l1.4-1.4"/>';
  const moon = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  const cloud = '<path d="M7.2 17.6h9.4a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2 3 3 0 0 0-.1 5.8Z"/>';
  const smallSun = `<g transform="translate(0.6 0.4) scale(.5)">${sun}</g>`;
  const smallMoon = `<g transform="translate(13.2 .55) scale(.42)">${moon}</g>`;
  const drops = '<path d="M8.5 20.5l-1 2M12.5 20.5l-1 2M16.5 20.5l-1 2"/>';
  const flakes = '<path d="M8.5 21.3h.01M12.5 22h.01M16.5 21.3h.01"/>';
  const bolt = '<path d="M12.8 17.5l-2 3.4h2.6l-1.6 2.8"/>';
  const fog = '<path d="M4 9.5h16M3 13h18M5 16.5h14"/>';
  const lit = day ? sun : moon;
  const smallLit = day ? smallSun : smallMoon;
  const svg = inner => `<svg class="wx-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${inner}</svg>`;
  switch (kind) {
    case 'clear': return svg(lit);
    case 'mostly-clear': case 'partly': return svg(smallLit + cloud);
    case 'cloudy': return svg(cloud);
    case 'fog': return svg(fog);
    case 'drizzle': case 'rain': case 'showers': return svg(`<g transform="translate(0 -2.5)">${cloud}</g>${drops}`);
    case 'snow': return svg(`<g transform="translate(0 -2.5)">${cloud}</g>${flakes}`);
    case 'thunder': return svg(`<g transform="translate(0 -2.5)">${cloud}</g>${bolt}`);
    default: return svg(cloud);
  }
}
