/* v3.0.10: offline town / city names from the bundled GeoNames cities1000 list
   (src/geo/cities1000-part1 + part2, CC BY 4.0). Parts are joined at load and
   SHA-256 checked, never trimmed at runtime.
   v4.0.0: the two parts are no longer in the main bundle. They load with import() after the first paint
   (as v3.0.8 did with towns15000), through one helper, ensureTowns(), that the town line, City/Country
   search and Save location all await. Country names (meta.js, a few kB) stay in the main bundle.
   Rule: the most populous place within 10 km; if there is none, the nearest
   place within 50 km; otherwise nothing (the app then shows the coordinates only).
   No network. */
import { CITIES1000_META, COUNTRY_NAMES } from './geo/cities1000-part1/meta.js';

export const TOWN_RADIUS_KM = 10;
export const TOWN_NEAREST_MAX_KM = 50;
export const CITIES_META = CITIES1000_META;
export { COUNTRY_NAMES };

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function parseTowns(tsv) {
  const out = [];
  for (const line of String(tsv || '').split('\n')) {
    if (!line) continue;
    const [name, lat, lon, cc, tz, pop] = line.split('\t');
    const la = Number(lat), lo = Number(lon);
    if (!name || !Number.isFinite(la) || !Number.isFinite(lo)) continue;
    out.push({ name, lat: la, lon: lo, cc: cc || '', tz: tz || '', pop: Math.max(0, Number(pop) || 0) });
  }
  return out;
}

let cache = null;
let checked = false;
let partsPromise = null;
let townsPromise = null;

/** The two TSV parts, loaded on demand as their own chunks. */
export function loadTownParts() {
  partsPromise ||= Promise.all([
    import('./geo/cities1000-part1/towns.tsv.js'),
    import('./geo/cities1000-part2/towns.tsv.js')
  ]).then(([a, b]) => ({ TSV1: a.TSV, SHA1: a.SHA, TSV2: b.TSV, SHA2: b.SHA }));
  return partsPromise;
}

export async function verifyTownParts() {
  const { TSV1, SHA1, TSV2, SHA2 } = await loadTownParts();
  const h1 = await sha256Hex(TSV1);
  const h2 = await sha256Hex(TSV2);
  if (h1 !== SHA1 || h2 !== SHA2) {
    throw new Error('Offline place list failed its checksum and was not loaded.');
  }
  const joined = await sha256Hex(TSV1 + TSV2);
  if (joined !== CITIES1000_META.joinedSha256) {
    throw new Error('Offline place list failed its joined checksum and was not loaded.');
  }
  checked = true;
  return true;
}

/**
 * The parsed place list, loaded once: the parts are imported, checked and parsed the first time this is called.
 * Every caller (town line, City/Country search, Save location) awaits this same promise.
 */
export function ensureTowns() {
  townsPromise ||= (async () => {
    try { await verifyTownParts(); } catch (err) { if (typeof console !== 'undefined') console.warn(err); }
    const { TSV1, TSV2 } = await loadTownParts();
    cache = parseTowns(TSV1 + TSV2);
    return cache;
  })();
  return townsPromise;
}

/** The parsed list if ensureTowns() has finished, else an empty list (never blocks). */
export function loadTowns() {
  return cache || [];
}

export function allTowns() {
  return loadTowns();
}

export function townsLoaded() {
  return !!cache;
}

export function distanceKm(lat1, lon1, lat2, lon2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** { name, cc, km, pop, tz, rule: 'populous' | 'nearest' } or null. */
export function findTown(lat, lon, towns, { radiusKm = TOWN_RADIUS_KM, nearestMaxKm = TOWN_NEAREST_MAX_KM } = {}) {
  const list = towns || loadTowns();
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Array.isArray(list)) return null;
  let best = null, nearest = null;
  const latPad = Math.max(radiusKm, nearestMaxKm) / 110;
  for (const town of list) {
    if (Math.abs(town.lat - lat) > latPad) continue;
    const km = distanceKm(lat, lon, town.lat, town.lon);
    if (km <= radiusKm && (!best || town.pop > best.pop || (town.pop === best.pop && km < best.km))) best = { ...town, km };
    if (!nearest || km < nearest.km) nearest = { ...town, km };
  }
  if (best) return { name: best.name, cc: best.cc, km: best.km, pop: best.pop, tz: best.tz, rule: 'populous' };
  if (nearest && nearest.km <= nearestMaxKm) return { name: nearest.name, cc: nearest.cc, km: nearest.km, pop: nearest.pop, tz: nearest.tz, rule: 'nearest' };
  return null;
}

/** Local country name. English keeps the code ("BD"); Bangla uses the language's own name. */
export function countryLabel(cc, lang = 'en') {
  if (!cc) return '';
  if (lang !== 'bn') return cc;
  try {
    const name = new Intl.DisplayNames(['bn'], { type: 'region' }).of(String(cc).toUpperCase());
    if (name && name !== cc && /[\u0980-\u09FF]/.test(name)) return name;
  } catch { /* the code is still readable */ }
  return cc;
}

/** "near Savar, BD" / "সাভার, বাংলাদেশ-এর কাছে". Bangla writes the town in Bangla as well as the country. */
const PLACE_BN = {
  savar: 'সাভার', dhaka: 'ঢাকা', dacca: 'ঢাকা', chittagong: 'চট্টগ্রাম', chattogram: 'চট্টগ্রাম',
  khulna: 'খুলনা', rajshahi: 'রাজশাহী', sylhet: 'সিলেট', barisal: 'বরিশাল', barishal: 'বরিশাল',
  rangpur: 'রংপুর', mymensingh: 'ময়মনসিংহ', comilla: 'কুমিল্লা', cumilla: 'কুমিল্লা',
  narayanganj: 'নারায়ণগঞ্জ', gazipur: 'গাজীপুর', tongi: 'টঙ্গী', narsingdi: 'নরসিংদী',
  manikganj: 'মানিকগঞ্জ', munshiganj: 'মুন্সীগঞ্জ', faridpur: 'ফরিদপুর', jessore: 'যশোর', jashore: 'যশোর',
  bogra: 'বগুড়া', bogura: 'বগুড়া', dinajpur: 'দিনাজপুর', tangail: 'টাঙ্গাইল', pabna: 'পাবনা',
  kushtia: 'কুষ্টিয়া', coxsbazar: 'কক্সবাজার', "cox's bazar": 'কক্সবাজার', 'coxs bazar': 'কক্সবাজার',
  rajbari: 'রাজবাড়ী', gopalganj: 'গোপালগঞ্জ', madaripur: 'মাদারীপুর', shariatpur: 'শরীয়তপুর',
  sirajganj: 'সিরাজগঞ্জ', naogaon: 'নওগাঁ', natore: 'নাটোর', joypurhat: 'জয়পুরহাট',
  thakurgaon: 'ঠাকুরগাঁও', panchagarh: 'পঞ্চগড়', lalmonirhat: 'লালমনিরহাট', nilphamari: 'নীলফামারী',
  kurigram: 'কুড়িগ্রাম', gaibandha: 'গাইবান্ধা', habiganj: 'হবিগঞ্জ', moulvibazar: 'মৌলভীবাজার',
  sunamganj: 'সুনামগঞ্জ', brahmanbaria: 'ব্রাহ্মণবাড়িয়া', chandpur: 'চাঁদপুর', feni: 'ফেনী',
  noakhali: 'নোয়াখালী', lakshmipur: 'লক্ষ্মীপুর', rangamati: 'রাঙ্গামাটি', khagrachhari: 'খাগড়াছড়ি',
  bandarban: 'বান্দরবান', satkhira: 'সাতক্ষীরা', bagerhat: 'বাগেরহাট', jhenaidah: 'ঝিনাইদহ',
  magura: 'মাগুরা', meherpur: 'মেহেরপুর', chuadanga: 'চুয়াডাঙ্গা', narail: 'নড়াইল',
  pirojpur: 'পিরোজপুর', jhalokati: 'ঝালকাঠি', barguna: 'বরগুনা', bhola: 'ভোলা', patuakhali: 'পটুয়াখালী',
  jamalpur: 'জামালপুর', sherpur: 'শেরপুর', netrokona: 'নেত্রকোনা', kishoreganj: 'কিশোরগঞ্জ'
};
const BN_MULTI = [['ksh', 'ক্ষ'], ['chh', 'ছ'], ['kh', 'খ'], ['gh', 'ঘ'], ['ch', 'চ'], ['jh', 'ঝ'], ['th', 'থ'], ['dh', 'ধ'], ['ph', 'ফ'], ['bh', 'ভ'], ['sh', 'শ'], ['ng', 'ং']];
const BN_CONS = { b: 'ব', c: 'ক', d: 'দ', f: 'ফ', g: 'গ', h: 'হ', j: 'জ', k: 'ক', l: 'ল', m: 'ম', n: 'ন', p: 'প', q: 'ক', r: 'র', s: 'স', t: 'ত', v: 'ভ', w: 'ও', x: 'ক্স', y: 'য়', z: 'জ' };
const BN_FULL = { a: 'আ', e: 'এ', i: 'ই', o: 'ও', u: 'উ' };
const BN_MATRA = { a: 'া', e: 'ে', i: 'ি', o: 'ো', u: 'ু' };
function transliterateWord(raw) {
  const s = String(raw || '').toLowerCase().replace(/['’]/g, '');
  let i = 0, out = '', after = false;
  while (i < s.length) {
    const ch = s[i];
    if (!/[a-z]/.test(ch)) { out += ch; i += 1; after = false; continue; }
    if ('aeiou'.includes(ch)) {
      let token = ch;
      if (s[i + 1] === ch) { token += ch; i += 1; }
      const matra = token === 'aa' ? 'া' : token === 'ee' || token === 'ii' ? 'ী' : token === 'oo' || token === 'uu' ? 'ূ' : BN_MATRA[ch];
      const full = token === 'aa' ? 'আ' : token === 'ee' || token === 'ii' ? 'ঈ' : token === 'oo' || token === 'uu' ? 'ঊ' : BN_FULL[ch];
      out += after ? matra : full;
      after = false;
      i += 1;
      continue;
    }
    let cons = null, n = 1;
    for (const [latin, bn] of BN_MULTI) if (s.startsWith(latin, i)) { cons = bn; n = latin.length; break; }
    if (!cons) cons = BN_CONS[ch] || ch;
    if (after) out += '্';
    out += cons;
    after = cons !== 'ও';
    i += n;
  }
  return out;
}
export function banglaPlaceName(name) {
  const key = String(name || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  if (PLACE_BN[key]) return PLACE_BN[key];
  return String(name).split(/(\s+|-)/).map(part => (!part || part === '-' || /^\s+$/.test(part) || !/[A-Za-z]/.test(part) ? part : transliterateWord(part))).join('');
}
export function townLine(town, lang = 'en') {
  if (!town || !town.name) return '';
  const name = lang === 'bn' ? banglaPlaceName(town.name) : town.name;
  const place = lang === 'bn' ? countryLabel(town.cc, 'bn') : town.cc;
  const label = place ? `${name}, ${place}` : name;
  return lang === 'bn' ? `${label}-এর কাছে` : `near ${label}`;
}

function norm(s) {
  return String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function countryCodeFor(input) {
  const q = norm(input);
  if (!q) return '';
  if (/^[a-z]{2}$/.test(q)) return q.toUpperCase();
  for (const [cc, name] of Object.entries(COUNTRY_NAMES)) {
    if (norm(name) === q) return cc;
  }
  let found = '';
  for (const [cc, name] of Object.entries(COUNTRY_NAMES)) {
    if (norm(name).startsWith(q) || norm(name).includes(q)) {
      if (found && found !== cc) return ''; // ambiguous
      found = cc;
    }
  }
  return found;
}

/** Offline search by city and optional country. Returns up to `limit` matches, most populous first. */
export function searchPlace(city, country, towns, { limit = 8 } = {}) {
  const q = norm(city);
  if (q.length < 2) return [];
  const cc = countryCodeFor(country);
  const list = towns || loadTowns();
  const hits = [];
  for (const town of list) {
    if (cc && town.cc !== cc) continue;
    const n = norm(town.name);
    if (n === q || n.startsWith(q) || n.includes(q)) hits.push({ ...town, exact: n === q, prefix: n.startsWith(q) });
  }
  hits.sort((a, b) => {
    if (a.exact !== b.exact) return a.exact ? -1 : 1;
    if (a.prefix !== b.prefix) return a.prefix ? -1 : 1;
    return (b.pop || 0) - (a.pop || 0);
  });
  return hits.slice(0, limit);
}

export function townsChecksumVerified() { return checked; }
