import {CivilDate as Date} from './civil-time.js';
// Use the computed solar boundaries. Legacy imported schedules may lack these fields.
export const SUNRISE_PROHIBITED_MINUTES = 20;
export const SUNSET_PROHIBITED_MINUTES = 15;

export const PROHIBITED_LABELS = {
  sunrise: { en: 'Shurūq', bn: 'শুরূক' },
  zawal: { en: 'Zawāl', bn: 'জাওয়াল' },
  sunset: { en: 'Ghurūb', bn: 'গুরূব' }
};

const add = (date, minutes) => new Date(date.getTime() + minutes * 60000);
const valid = value => value instanceof Date && Number.isFinite(value.getTime());

export function prohibitedIntervals(times) {
  if (!times) return [];
  const sunset = valid(times.sunset) ? times.sunset : times.maghrib;
  const list = [];
  if (valid(times.sunrise)) list.push({ key: 'sunrise', start: times.solarRise || times.sunrise, end: valid(times.ishraqStart) ? times.ishraqStart : add(times.sunrise, SUNRISE_PROHIBITED_MINUTES) });
  if (valid(times.zawalStart) && valid(times.zawalEnd)) list.push({ key: 'zawal', start: times.zawalStart, end: times.zawalEnd });
  if (valid(sunset)) list.push({ key: 'sunset', start: valid(times.ghurubStart) ? times.ghurubStart : add(sunset, -SUNSET_PROHIBITED_MINUTES), end: sunset });
  return list.filter(item => item.end > item.start);
}

/* The interval that contains `now` (start inclusive, end exclusive), or null. */
export function activeProhibition(times, now = new Date()) {
  const at = now.getTime();
  return prohibitedIntervals(times).find(item => at >= item.start.getTime() && at < item.end.getTime()) || null;
}
