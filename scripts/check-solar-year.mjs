// Sample a year of event ordering, including days without sunrise or sunset.
import { readFileSync } from 'node:fs';
import { CivilDate, setCivilZone } from '../src/civil-time.js';
import { calculatePrayerTimes, dateKey } from '../src/prayer-engine.js';
import { loadKernel } from '../src/moon-engine.js';
import { prohibitedIntervals } from '../src/forbidden-times.js';

const bytes = Buffer.concat([1, 2].map(i =>
  readFileSync(new URL('../kernel-part' + i + '/de442s.bsp.00' + i, import.meta.url))));
loadKernel(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));

const locations = [
  ['Europe/Oslo', 69.65, 18.96],
  ['Europe/Oslo', 78.22, 15.6],
  ['Antarctica/McMurdo', -77.85, 166.66],
  ['Etc/UTC', 90, 0],
  ['Etc/UTC', -90, 0],
  ['Europe/Helsinki', 66.5, 25.7],
  ['Atlantic/Reykjavik', 64.14, -21.9],
  ['Asia/Dhaka', 23.9, 90.25],
  ['America/New_York', 40.71, -74],
  ['Pacific/Kiritimati', 1.87, -157.4],
];
const order = ['fajr', 'sunrise', 'ishraqStart', 'zawalStart', 'solarNoon',
  'zawalEnd', 'asr', 'sunset', 'isha'];
let samples = 0, failures = 0;
for (const [zone, lat, lon] of locations) {
  setCivilZone(zone);
  for (let d = 1; d <= 365; d += 6) {
    const day = new CivilDate(2026, 0, d);
    const times = calculatePrayerTimes(day, lat, lon);
    const invalid = order.filter((key, i) => i && !(times[key] > times[order[i - 1]]));
    const intervals = prohibitedIntervals(times).length;
    if (invalid.length || intervals !== 3) {
      failures++;
      console.error(zone, lat, dateKey(day), { invalid, intervals });
    }
    samples++;
  }
}
console.log({ samples, failures });
if (failures || samples !== 610) process.exitCode = 1;
