import {CivilDate as Date} from './civil-time.js';
/* v5.8.0 Sky Plate hover cards, English and Bangla (full Bangla bodies with Bangla digits).
   Every function takes N = { ...SKY_NAMES, lang, hm }: lang 'en' | 'bn', hm(ms) formats a local time the way the app does. */
import { RAD, norm } from './sky-engine.js';
import { planetVisibility } from './sky-brightness.js';
const BND = '০১২৩৪৫৬৭৮৯';
const dg = (s, N) => (N.lang === 'bn' ? String(s).replace(/[0-9]/g, d => BND[d]) : String(s));
const bn = N => N.lang === 'bn';
const T = (N, en, b) => (bn(N) ? b : en);
const hmOf = (ms, N) => (ms == null ? '—' : N.hm ? N.hm(ms) : dg(new Date(ms).toTimeString().slice(0, 5), N));
const sg = (v, d, N) => dg((v < 0 ? '−' : '+') + Math.abs(v).toFixed(d), N);
const PTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const PTS_BN = ['উ', 'উউপূ', 'উপূ', 'পূউপূ', 'পূ', 'পূদপূ', 'দপূ', 'দদপূ', 'দ', 'দদপ', 'দপ', 'পদপ', 'প', 'পউপ', 'উপ', 'উউপ'];
export const compass = (az, N) => (N && bn(N) ? PTS_BN : PTS)[Math.round(norm(az) / 22.5) % 16];
export const raHms = (ra, N) => { const h = norm(ra) / 15, H = Math.floor(h), m = Math.floor((h - H) * 60), s = Math.round(((h - H) * 60 - m) * 60) % 60; return bn(N) ? dg(H + 'ঘ ' + String(m).padStart(2, '0') + 'মি ' + String(s).padStart(2, '0') + 'সে', N) : H + 'h ' + String(m).padStart(2, '0') + 'm ' + String(s).padStart(2, '0') + 's'; };
export const decDm = (d, N) => { const a = Math.abs(d), D = Math.floor(a), M = Math.round((a - D) * 60); return dg((d < 0 ? '−' : '+') + D + '° ' + String(M).padStart(2, '0') + '′', N); };
const altaz = (alt, az, N) => T(N, 'Altitude ' + sg(alt, 1, N) + '° · Azimuth ' + norm(az).toFixed(1) + '° ' + compass(az, N), 'উচ্চতা ' + sg(alt, 1, N) + '° · দিগংশ ' + dg(norm(az).toFixed(1), N) + '° ' + compass(az, N));
const nm2 = (o, N) => (bn(N) ? o.bn : o.en);
export function phaseName(illum, east, N) {
  const p = illum * 100;
  if (p < 3) return T(N, 'New moon', 'অমাবস্যা'); if (p > 97) return T(N, 'Full moon', 'পূর্ণিমা');
  if (p < 47) return east ? T(N, 'Waxing crescent', 'শুক্লপক্ষের বাঁকা চাঁদ') : T(N, 'Waning crescent', 'কৃষ্ণপক্ষের বাঁকা চাঁদ');
  if (p <= 53) return east ? T(N, 'First quarter', 'প্রথম পাদ') : T(N, 'Last quarter', 'শেষ পাদ');
  return east ? T(N, 'Waxing gibbous', 'শুক্লপক্ষের প্রায়-পূর্ণ চাঁদ') : T(N, 'Waning gibbous', 'কৃষ্ণপক্ষের প্রায়-পূর্ণ চাঁদ');
}
function bvWord(bv, N) {
  if (bv == null) return '';
  const k = bv < 0 ? 0 : bv < 0.3 ? 1 : bv < 0.6 ? 2 : bv < 1 ? 3 : bv < 1.5 ? 4 : 5;
  return (bn(N) ? ['নীলাভ সাদা', 'সাদা', 'হলদে সাদা', 'হলদে কমলা', 'কমলা', 'লালচে কমলা'] : ['blue-white', 'white', 'yellow-white', 'yellow-orange', 'orange', 'red-orange'])[k];
}
const dateOf = (ms, N) => { const d = new Date(ms); return dg(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), N); };
const nf = (v, N) => dg(Math.round(v).toLocaleString('en-US'), N);
export function tipBody(S, n, N) {
  const b = S.now[n], ev = (S.day && S.day.rts[n]) || {}, nm = N.bodies[n];
  const L = [nm2(nm, N), altaz(b.alt, b.az, N), T(N, 'RA ', 'বিষুবাংশ ') + raHms(b.ra, N) + T(N, ' · Dec ', ' · বিষুবলম্ব ') + decDm(b.dec, N) + T(N, ' (J2000)', ' (জে২০০০)')];
  if (n === 'sun' || n === 'moon') L.push(T(N, 'Distance ', 'দূরত্ব ') + nf(b.distKm, N) + T(N, ' km · light ', ' কিমি · আলো ') + (n === 'sun' ? dg((b.lightSec / 60).toFixed(2), N) + T(N, ' min', ' মিনিট') : dg(b.lightSec.toFixed(2), N) + T(N, ' s', ' সেকেন্ড')));
  else L.push(T(N, 'Distance ', 'দূরত্ব ') + dg(b.distAu.toFixed(3), N) + T(N, ' AU · light ', ' জ্যোতির্বৈজ্ঞানিক একক · আলো ') + dg((b.lightSec / 60).toFixed(1), N) + T(N, ' min', ' মিনিট'));
  L.push(T(N, 'Magnitude ', 'উজ্জ্বলতা মান ') + sg(b.mag, 1, N) + (n === 'sun' ? '' : n === 'moon' ? T(N, ' (lunar phase law)', ' (চাঁদের কলা সূত্র)') : T(N, ' (Mallama & Hilton 2018)', ' (ম্যালামা ও হিলটন ২০১৮)')));
  if (n === 'moon') { L.push(phaseName(b.illum, b.east, N) + ' · ' + dg(Math.round(b.illum * 100), N) + T(N, '% lit · age ', '% আলোকিত · বয়স ') + dg(S.moon.ageDays.toFixed(1), N) + T(N, ' d', ' দিন')); L.push(T(N, 'Next new moon ', 'পরের অমাবস্যা ') + dateOf(S.moon.nextNew, N)); }
  else if (n !== 'sun') L.push(T(N, 'Phase angle ', 'কলা কোণ ') + dg(b.phaseAngle.toFixed(1), N) + '° · ' + dg(Math.round(b.illum * 100), N) + T(N, '% lit', '% আলোকিত'));
  if (n !== 'sun') L.push(T(N, 'Elongation ', 'সূর্য থেকে কৌণিক দূরত্ব ') + dg(b.elong.toFixed(1), N) + '° ' + (b.east ? T(N, 'east (evening sky)', 'পূর্বে (সন্ধ্যার আকাশ)') : T(N, 'west (morning sky)', 'পশ্চিমে (ভোরের আকাশ)')));
  if (n === 'saturn' && b.ringTilt != null) L.push(T(N, 'Rings open ', 'বলয় খোলা ') + dg(Math.abs(b.ringTilt).toFixed(1), N) + T(N, '° to Earth', '° পৃথিবীর দিকে'));
  if (n !== 'sun' && b.alt > 0 && S.bright) {
    const vis = n === 'moon' ? S.bright.visibility(b.mag, b.alt, b.az) : planetVisibility(S, b);
    L.push(vis > 0.5 ? T(N, 'Likely visible in clear skies', 'পরিষ্কার আকাশে দেখা যেতে পারে')
      : n !== 'moon' && vis >= 0.005 ? T(N, 'Naked eye now: faint, visibility uncertain', 'এখন খালি চোখে: ক্ষীণ, দেখা অনিশ্চিত')
      : T(N, 'Naked eye now: no, sky too bright', 'এখন খালি চোখে: না, আকাশ খুব উজ্জ্বল'));
  }
  L.push(T(N, 'Rise ', 'উদয় ') + hmOf(ev.rise?.at, N) + T(N, ' · Transit ', ' · মধ্যগমন ') + hmOf(ev.transit?.at, N) + T(N, ' · Set ', ' · অস্ত ') + hmOf(ev.set?.at, N));
  const a = b.angDeg * 60; L.push(T(N, 'Apparent size ', 'আপাত আকার ') + (a >= 1 ? dg(a.toFixed(1), N) + '′' : dg((a * 60).toFixed(1), N) + '″'));
  return L;
}
export function tipStar(S, s, N) {
  const nm = N.stars[s.hr], con = s.desig ? s.desig.split(' ').pop() : null, cn = con && N.constellations[con];
  const L = [nm ? nm2(nm, N) : T(N, 'HR ', 'এইচআর ') + dg(s.hr, N)];
  L.push((s.desig && !bn(N) ? s.desig + ' · ' : '') + T(N, 'HR ', 'এইচআর ') + dg(s.hr, N) + (cn ? ' · ' + (bn(N) ? cn.bn : cn.en) : ''));
  L.push(T(N, 'Magnitude V ', 'দৃশ্যমান উজ্জ্বলতা ') + sg(s.v, 1, N) + (s.bv != null ? T(N, ' · B−V ', ' · বর্ণসূচক ') + sg(s.bv, 2, N) + ' (' + bvWord(s.bv, N) + ')' : ''));
  L.push(T(N, 'RA ', 'বিষুবাংশ ') + raHms(s.ra0, N) + T(N, ' · Dec ', ' · বিষুবলম্ব ') + decDm(s.dec0, N) + T(N, ' (J2000)', ' (জে২০০০)'));
  L.push(altaz(s.alt, s.az, N));
  const lim = S.bright ? S.bright.limitAt(Math.max(0.1, s.alt), s.az) : S.limMag;
  L.push(s.alt <= 0 ? T(N, 'Naked eye now: no, below horizon', 'এখন খালি চোখে: না, দিগন্তের নিচে') : s.v > lim ? T(N, 'Naked eye now: no, sky too bright (limit here ≈ ', 'এখন খালি চোখে: না, আকাশ খুব উজ্জ্বল (এখানে সীমা ≈ ') + sg(lim, 1, N) + ')' : T(N, 'Likely visible in clear skies', 'পরিষ্কার আকাশে দেখা যেতে পারে'));
  L.push(T(N, 'Yale Bright Star Catalogue (public domain)', 'ইয়েল ব্রাইট স্টার ক্যাটালগ (পাবলিক ডোমেইন)'));
  return L;
}
export function tipCon(S, abbr, segs, cen, N, brightest = null) {
  const cn = N.constellations[abbr] || { en: abbr, bn: abbr };
  const L = [
    nm2(cn, N) + (bn(N) ? '' : ' · ' + abbr),
    cen.alt > 0 ? T(N, 'Above horizon · ', 'দিগন্তের ওপরে · ') + sg(cen.alt, 0, N) + '° ' + compass(cen.az, N) : T(N, 'Below horizon · ', 'দিগন্তের নিচে · ') + sg(cen.alt, 0, N) + '° ' + compass(cen.az, N)
  ];
  if (brightest) {
    const bnm = N.stars[brightest.hr];
    const bLabel = bnm ? nm2(bnm, N) : ((!bn(N) && brightest.desig) || (T(N, 'HR ', 'এইচআর ') + dg(brightest.hr, N)));
    L.push(T(N, 'Brightest · ', 'উজ্জ্বলতম তারা · ') + bLabel + T(N, ' · mag ', ' · মান ') + sg(brightest.v, 1, N));
  }
  L.push((bn(N) ? '' : 'IAU ' + abbr + ' · ') + dg(segs, N) + T(N, ' line segments', 'টি রেখা'));
  return L;
}
export function tipSunCross(S, kind, N) {
  const ev = (S.day && S.day.rts && S.day.rts.sun) || {};
  const rec = kind === 'rise' ? ev.rise : ev.set;
  const title = kind === 'rise' ? T(N, 'Sunrise', 'সূর্যোদয়') : T(N, 'Sunset', 'সূর্যাস্ত');
  const L = [title, hmOf(rec?.at, N)];
  if (rec && Number.isFinite(rec.az)) L.push(T(N, 'Azimuth ', 'দিগংশ ') + dg(Math.round(rec.az), N) + '° ' + compass(rec.az, N));
  return L;
}
export function tipMW(S, l0, l1, toward, N) {
  const e = N.elements.milkyway;
  const mark = l0 <= 0 && l1 >= 0 ? T(N, ' (galactic centre)', ' (ছায়াপথের কেন্দ্র)') : l0 <= 180 && l1 >= 180 ? T(N, ' (anticentre)', ' (কেন্দ্রের বিপরীত দিক)') : '';
  return [nm2(e, N), T(N, 'Galactic longitude ', 'ছায়াপথীয় দ্রাঘিমা ') + dg(l0, N) + '°–' + dg(l1, N) + '°' + mark, T(N, 'Toward ', 'দিক: ') + toward, T(N, 'Our galaxy’s disc seen edge-on', 'আমাদের ছায়াপথের চাকতি, পাশ থেকে দেখা'), T(N, 'Plane: IAU 1958 galactic pole (J2000)', 'তল: আইএইউ ১৯৫৮ ছায়াপথীয় মেরু (জে২০০০)')];
}
export function tipHorizon(S, N) {
  const e = N.elements.horizon, s = (S.day && S.day.rts.sun) || {}, m = (S.day && S.day.rts.moon) || {};
  return [nm2(e, N), T(N, 'Sunrise ', 'সূর্যোদয় ') + hmOf(s.rise?.at, N) + T(N, ' (az ', ' (দিগংশ ') + (s.rise ? dg(Math.round(s.rise.az), N) + '°' : '—') + T(N, ') · Sunset ', ') · সূর্যাস্ত ') + hmOf(s.set?.at, N) + T(N, ' (az ', ' (দিগংশ ') + (s.set ? dg(Math.round(s.set.az), N) + '°' : '—') + ')',
    T(N, 'Moonrise ', 'চন্দ্রোদয় ') + hmOf(m.rise?.at, N) + T(N, ' · Moonset ', ' · চন্দ্রাস্ত ') + hmOf(m.set?.at, N),
    T(N, 'Day length ', 'দিনের দৈর্ঘ্য ') + (s.rise && s.set ? dg(((s.set.at - s.rise.at) / 3600000).toFixed(2), N) + T(N, ' h', ' ঘণ্টা') : '—'), S.now ? T(N, 'Sun now ', 'সূর্য এখন ') + sg(S.now.sun.alt, 1, N) + '°' : ''].filter(Boolean);
}
export function tipTw(S, a, N) {
  const k = a === -6 ? 'civil' : a === -12 ? 'nautical' : 'astronomical', e = N.elements[k], t = (S.day && S.day.twilight[a]) || {};
  return [nm2(e, N), T(N, 'Dawn ', 'ভোর ') + hmOf(t.dawn, N) + T(N, ' · Dusk ', ' · সন্ধ্যা ') + hmOf(t.dusk, N), T(N, 'The Sun crosses ', 'সূর্য এখানে ') + dg(a, N) + T(N, '° altitude here', '° উচ্চতা পেরোয়'), a === -18 ? T(N, 'Fully dark sky below this line', 'এই রেখার নিচে আকাশ পুরো অন্ধকার') : a === -12 ? T(N, 'Horizon fades out at sea', 'সমুদ্রে দিগন্ত মিলিয়ে যায়') : T(N, 'Brightest planets and stars appear', 'উজ্জ্বলতম গ্রহ ও তারা দেখা দেয়')];
}
export function sunLambda(S) { const b = S.now.sun, e = S.P.eps * RAD, a = b.ra * RAD, d = b.dec * RAD; return norm(Math.atan2(Math.sin(a) * Math.cos(e) + Math.tan(d) * Math.sin(e), Math.cos(a)) / RAD); }
export function tipEcl(S, N) { const e = N.elements.ecliptic; return [nm2(e, N), T(N, 'True obliquity ', 'প্রকৃত ক্রান্তিকোণ ') + dg(S.P.eps.toFixed(3), N) + T(N, '° (of date)', '° (আজকের)'), S.now ? T(N, 'Sun ecliptic longitude ', 'সূর্যের ক্রান্তীয় দ্রাঘিমা ') + dg(sunLambda(S).toFixed(1), N) + '°' : '', T(N, 'Path of the Sun through the year; Moon and planets stay near it', 'বছরজুড়ে সূর্যের পথ; চাঁদ ও গ্রহরা এর কাছেই থাকে')].filter(Boolean); }
export function tipEq(S, N) { const e = N.elements.equator; return [nm2(e, N), T(N, 'Declination 0°', 'বিষুবলম্ব ০°'), T(N, 'Local sidereal time ', 'স্থানীয় নাক্ষত্র সময় ') + raHms(S.lst, N)]; }
export function tipPath(S, n, N) { const nm = N.bodies[n], ev = (S.day && S.day.rts[n]) || {}; return [T(N, nm.en + '’s path today', 'আজ ' + nm.bn + 'ের পথ'), T(N, 'Rise ', 'উদয় ') + hmOf(ev.rise?.at, N) + T(N, ' · Set ', ' · অস্ত ') + hmOf(ev.set?.at, N), T(N, 'Highest ', 'সর্বোচ্চ ') + (ev.transit ? sg(ev.transit.alt, 1, N) + T(N, '° at ', '°, ') + hmOf(ev.transit.at, N) : '—'), T(N, 'Declination ', 'বিষুবলম্ব ') + decDm(S.now[n].dec, N)]; }
export function tipNow(S, N) { return [T(N, 'Now', 'এখন'), T(N, 'Local time ', 'স্থানীয় সময় ') + hmOf(S.ms, N), T(N, 'Local sidereal time ', 'স্থানীয় নাক্ষত্র সময় ') + raHms(S.lst, N), T(N, 'Naked-eye limit at the zenith ≈ magnitude ', 'খমধ্যে খালি চোখের সীমা ≈ মান ') + sg(S.limMag, 1, N)]; }
export function tipNoon(S, N) { return [T(N, 'Noon', 'দুপুর'), T(N, 'Sun on the meridian at ', 'সূর্য মধ্যরেখায় ') + hmOf(S.day?.rts.sun.transit?.at, N), T(N, 'Clock ring: 24 h local time, noon at the top', 'ঘড়ির বলয়: ২৪ ঘণ্টা স্থানীয় সময়, ওপরে দুপুর')]; }
export function tipMidnight(S, N) { return [T(N, 'Midnight', 'মধ্যরাত'), T(N, 'Clock ring: 24 h local time', 'ঘড়ির বলয়: ২৪ ঘণ্টা স্থানীয় সময়')]; }
export function tipZenith(S, N) { const e = N.elements.zenith; return [nm2(e, N), T(N, 'Straight overhead, altitude 90°', 'ঠিক মাথার ওপরে, উচ্চতা ৯০°'), dg(Math.abs(S.lat).toFixed(2), N) + '° ' + (S.lat >= 0 ? T(N, 'N', 'উ') : T(N, 'S', 'দ')) + ' ' + dg(Math.abs(S.lon).toFixed(2), N) + '° ' + (S.lon >= 0 ? T(N, 'E', 'পূ') : T(N, 'W', 'প'))]; }
