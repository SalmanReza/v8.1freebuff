import {CivilDate as Date} from './civil-time.js';
import { skySampler } from './sky-cycle.js';
/* v5.8.0 clock: v4 variation 3 "Tiered steps". A 12-hour clock with a rolling 12-hour prayer ring that rotates with time.
   The main band and one voluntary lane have distinct radii. Their labels are measured in the active UI font.
   The ring shows [now, now + 12 h): it starts at the now line and runs clockwise once round; the last 50 minutes taper in tone without sacrificing text contrast.
   No NOON or MIDNIGHT text. Labels are engraved and curved: centred along their arc and across the band thickness,
   upright (the path runs counter-clockwise on the lower half), measured in the active font so they fit or fall back
   to initials, with a face inset when even the initials cannot fit.
   Pure: no DOM. app.js passes the segments (from the prayer engine), the palette (plate-theme.js) and a text
   measurer that uses the app font. */
import { mix, ensureContrast, contrast } from './theme-contrast.js';

export const RC = Object.freeze({ W: 1000, C: 500, VIEW: '40 40 920 920', MAIN_R: 429, MAIN_W: 47, LANES: Object.freeze([[364, 400]]), FACE_R: 358, CONNECTOR_W: 2.6, FADE_MIN: 50 });
const C = RC.C, RAD = Math.PI / 180, H12 = 12 * 3600000, GAPD = 0.35;
const FS_MAIN = 19, FS_NEST = 16, FS_FB = 14;
const f = v => (+v).toFixed(3);
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const tipA = L => ' data-tip="' + esc(L.join('\n')) + '"';
export const P = (deg, r) => [C + r * Math.sin(deg * RAD), C - r * Math.cos(deg * RAD)];
const norm = d => ((d % 360) + 360) % 360;
const BND = '০১২৩৪৫৬৭৮৯';
export const dg = (s, lang) => (lang === 'bn' ? String(s).replace(/[0-9]/g, d => BND[d]) : String(s));
/** Angle on the 12-hour dial of a local time (ms since epoch). */
export function deg12(ms) { const d = new Date(ms); return ((d.getHours() % 12) * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000) / 43200 * 360; }
function sector(r0, r1, d0, d1) { let span = d1 - d0; if (span <= 0) span += 360; const A = P(d0, r1), B = P(d0 + span, r1), Cc = P(d0 + span, r0), D = P(d0, r0), big = span > 180 ? 1 : 0; return 'M' + f(A[0]) + ',' + f(A[1]) + 'A' + r1 + ',' + r1 + ' 0 ' + big + ' 1 ' + f(B[0]) + ',' + f(B[1]) + 'L' + f(Cc[0]) + ',' + f(Cc[1]) + 'A' + r0 + ',' + r0 + ' 0 ' + big + ' 0 ' + f(D[0]) + ',' + f(D[1]) + 'Z'; }
function arcPath(rr, a0, a1, rev) { const span = a1 - a0, big = span > 180 ? 1 : 0; const A = P(rev ? a1 : a0, rr), B = P(rev ? a0 : a1, rr); return 'M' + f(A[0]) + ',' + f(A[1]) + 'A' + f(rr) + ',' + f(rr) + ' 0 ' + big + ' ' + (rev ? 0 : 1) + ' ' + f(B[0]) + ',' + f(B[1]); }
export const onBottom = mid => { const m = norm(mid); return m > 90 && m < 270; };

export const NAMES = {
  fajr: ['Fajr', 'ফজর', 'Fard waqt', 'ফরজ ওয়াক্ত'], dhuhr: ['Dhuhr', 'যোহর', 'Fard waqt', 'ফরজ ওয়াক্ত'], asr: ['Asr', 'আসর', 'Fard waqt', 'ফরজ ওয়াক্ত'],
  maghrib: ['Maghrib', 'মাগরিব', 'Fard waqt', 'ফরজ ওয়াক্ত'], isha: ['Isha', 'ইশা', 'Fard waqt', 'ফরজ ওয়াক্ত'],
  morning: ['Duha (forenoon)', 'দুহা (পূর্বাহ্ণ)', 'Voluntary prayer', 'নফল নামাজ'],
  fbsunrise: ['Forbidden time · Shurūq', 'নিষিদ্ধ সময় · শুরূক', 'Prayer not allowed', 'নামাজ নিষিদ্ধ'],
  fbzawal: ['Forbidden time · Zawāl', 'নিষিদ্ধ সময় · জাওয়াল', 'Prayer not allowed', 'নামাজ নিষিদ্ধ'],
  fbsunset: ['Forbidden time · Ghurūb', 'নিষিদ্ধ সময় · গুরূব', 'Prayer not allowed', 'নামাজ নিষিদ্ধ'],
  duha: ['Duha', 'দুহা'], ishraq: ['Ishraq', 'ইশরাক'], awwabin: ['Awwabin', 'আওয়াবিন'], qiyam: ['Qiyam al-Layl', 'কিয়ামুল লাইল'], witr: ['Witr', 'বিতর'],
  tahajjud: ['Tahajjud (last third of the night)', 'তাহাজ্জুদ (রাতের শেষ তৃতীয়াংশ)'], tarawih: ['Tarawih', 'তারাবিহ'], eid_prayer: ['Eid prayer', 'ঈদের নামাজ'] };
const LB = { en: { start: 'Starts', end: 'Ends', inside: 'Inside this span:', now: 'Now', left: 'left', until: 'Starts in', h: 'h', m: 'min', at: 'At', act: 'open then' },
  bn: { start: 'শুরু', end: 'শেষ', inside: 'এই সময়ের ভেতরে:', now: 'এখন', left: 'বাকি', until: 'শুরু হতে বাকি', h: 'ঘণ্টা', m: 'মিনিট', at: 'সময়', act: 'তখন চালু' } };
/** Engraved labels: main ring (waqt and its initial), lanes (prayer events and a short form). */
export const LBL = {
  fajr: { en: 'Fajr', bn: 'ফজর', ab: ['F', 'ফ'] }, dhuhr: { en: 'Dhuhr', bn: 'যোহর', ab: ['D', 'যো'] }, asr: { en: 'Asr', bn: 'আসর', ab: ['A', 'আ'] },
  maghrib: { en: 'Maghrib', bn: 'মাগরিব', ab: ['M', 'মা'] }, isha: { en: 'Isha', bn: 'ইশা', ab: ['I', 'ই'] }, morning: { en: 'Duha', bn: 'দুহা', ab: ['D', 'দু'] },
  ishraq: { en: 'Ishraq', bn: 'ইশরাক', ab: ['I','ই'] }, duha: { en: 'Duha', bn: 'দুহা', ab: ['D', 'দু'] },
  wqt: {en:'Qiyam al-Layl · Witr · Tahajjud',bn:'কিয়ামুল লাইল · বিতর · তাহাজ্জুদ',ab:['Q·W·T','কি·বি·তা']},
  wq: { en: 'Qiyam al-Layl · Witr', bn: 'কিয়ামুল লাইল · বিতর', ab: ['Q·W', 'কি·বি'] }, awwabin: { en: 'Awwabin', bn: 'আওয়াবিন', ab: ['A', 'আ'] },
  tahajjud: { en: 'Tahajjud', bn: 'তাহাজ্জুদ', ab: ['T', 'তা'] }, tarawih: { en: 'Tarawih', bn: 'তারাবিহ', ab: ['Ta', 'তা'] }, eid_prayer: { en: 'Eid', bn: 'ঈদ', ab: ['E', 'ঈ'] } };

/** Local 12-hour time as the app writes it: EN "6:13 PM"; BN day-period word first. */
export function bnDayPeriod(h) { h = ((Math.floor(h) % 24) + 24) % 24; return h >= 4 && h < 6 ? 'ভোর' : h >= 6 && h < 12 ? 'সকাল' : h >= 12 && h < 15 ? 'দুপুর' : h >= 15 && h < 18 ? 'বিকাল' : h >= 18 && h < 20 ? 'সন্ধ্যা' : 'রাত'; }
export function hm(ms, lang = 'en', clock = '12h') { const d = new Date(ms), h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0') + (d.getSeconds()?':'+String(d.getSeconds()).padStart(2,'0'):'');
  if (clock === '24h') return dg(String(h).padStart(2, '0') + ':' + m, lang);
  const h12 = h % 12 || 12; return lang === 'bn' ? bnDayPeriod(h) + ' ' + dg(h12 + ':' + m, 'bn') : h12 + ':' + m + (h < 12 ? ' AM' : ' PM'); }
function dur(ms, lang) { const m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60), L = LB[lang]; return (h ? dg(h, lang) + ' ' + L.h + ' ' : '') + dg(m % 60, lang) + ' ' + L.m; }

/** The rolling window: pieces of segments inside [ms, ms + 12 h). */
export function windowPieces(ms, segments) { const end = ms + H12, out = []; for (const s of segments) { const a = Math.max(s.start, ms), b = Math.min(s.end, end); if (b > a) out.push({ ...s, a, b }); } return out.sort((x, y) => x.a - y.a); }
export function tipFor(s, ms, lang, clock) { const L = LB[lang], i = lang === 'bn' ? 1 : 0, n = NAMES[s.k] || [s.k, s.k];
  const out = [n[i] + (n[2 + i] ? ' · ' + n[2 + i] : ''), L.start + ' ' + hm(s.start, lang, clock) + ' · ' + L.end + ' ' + hm(s.end, lang, clock) + ' · ' + dur(s.end - s.start, lang)];
  if (s.inside && s.inside.length) { out.push(L.inside); for (const p of s.inside) { const on = ms >= p.start && ms < p.end; out.push((on ? '▸ ' : '  ') + (NAMES[p.k] || [p.k, p.k])[i] + ' · ' + hm(p.start, lang, clock) + ' – ' + hm(p.end, lang, clock)); } }
  if (ms >= s.start && ms < s.end) out.push(L.now + ' · ' + dur(s.end - ms, lang) + ' ' + L.left); else if (ms < s.start) out.push(L.until + ' ' + dur(s.start - ms, lang));
  return out; }

/** Engraved tone: the band colour moved toward black or white, whichever reaches >= 4.6:1 with the smaller move. */
export function engraveTone(band) { let best = null; for (const tgt of ['#000000', '#ffffff']) for (let t = 0; t <= 1.0001; t += 0.02) { const c = mix(band, tgt, t); if (contrast(c, band) >= 4.6) { if (!best || t < best.t) best = { c, t }; break; } } return best ? best.c : '#000000'; }
/** Lane tone: the parent band moved toward white (dark themes) or black (light) until it differs by >= 1.35:1, >= 3:1 on the background. */
export function subTone(band, T) { const tgt = T.dark ? '#ffffff' : '#000000'; let c = band;
  for (let t = 0.04; t <= 0.9; t += 0.02) { c = mix(band, tgt, t); if (contrast(c, band) >= 1.35) break; }
  for (let i = 0; i < 30 && contrast(c, T.bg) < 3.05; i++) c = mix(c, band, 0.25);
  return ensureContrast(c, [T.bg,T.surface,T.clockFace], 3.05); }
const skyBands = {
  fajr: ['#929ED9','#E8B875'], ishraq: ['#F4D4A2','#F5E1AC'],
  duha: ['#F5E1AC','#BCE1F3'], morning: ['#EACD88','#92C9E8'],
  dhuhr: ['#70B4E0','#92C9E8'], asr: ['#DDB16E','#DF885E'],
  maghrib: ['#BC7088','#8067AC'], awwabin: ['#D99AAF','#A992CE'],
  isha: ['#505C99','#655B99'], wq: ['#7481B7','#887DB5']
};
const forbidden = { fbsunrise:'#00E5B0', fbzawal:'#ED45D3', fbsunset:'#FF3547' };
export function ringColours(T) {
  // A single foreground stays legible across the whole gradient, including the fade.
  const ink = T.dark ? '#000000' : '#ffffff';
  const tone = c => ensureContrast(ensureContrast(c,[ink],4.65),[T.bg,T.surface,T.clockFace],3.1);
  return { fard: k => tone(skyBands[k]?.[0] || T.pr.fard), hatchBg: '#171922', hatchLn: '#00E5B0', ink, tone };
}

/**
 * The rolling prayer ring.
 * @param {number} ms now
 * @param {object} T palette (plate-theme.js palette())
 * @param {string} lang 'en' | 'bn'
 * @param {Array} segments [{k, start, end, fb?, inside?:[{k,start,end}]}] covering at least [ms, ms + 12 h)
 * @param {object} measure { width(text, fs, weight) -> user units, ink(text, fs, weight) -> {asc, desc} user units }
 */
export function rollingRing(ms, T, lang, segments, measure, o = {}) {
  const u = o.uid || 'rc', clock = o.clock || '12h';
  /* in the app the dial is drawn at 280-540 px, not the mockup's 1000 px: labels may be enlarged up to what the band holds */
  const LS = Math.max(1, Math.min(1.6, o.labelScale || 1)), fsMain = FS_MAIN * LS, fsNest = FS_NEST * Math.min(LS, 1.35), fsFb = FS_FB * LS;
  const K = ringColours(T), r = RC.MAIN_R, w = RC.MAIN_W, end = ms + H12, li = lang === 'bn' ? 1 : 0;
  // Split the morning chronologically, before clipping. Both sectors use the full band.
  const pieces=windowPieces(ms,segments.flatMap(s=>{
    if(s.k!=='morning')return [s];
    const morning=s.inside?.find(t=>t.k==='duha');
    const cut=Math.min(s.end,Math.max(s.start,morning?.earlyEnd??s.start));
    return [{...s,k:'ishraq',end:cut,inside:[]},{...s,start:cut,inside:[]}];
  }));
  const solar = o.stops?.length ? skySampler(o.stops) : null;
  const inkAt = t => solar ? (contrast(solar(t),'#000000') >= 4.6 ? '#000000' : '#ffffff') : K.ink;
  const fadeFrom = end - RC.FADE_MIN * 60000;

  const textW = (s, fs, wt) => (measure.width(s, fs, wt) + (lang === 'bn' ? 0 : 0.025) * fs * [...s].length) * 1.06;
  const arcPx = (deg, rr) => deg * RAD * rr;
  let s = '', over = '', labels = '', nlab = 0;
  for (const [key, colour] of Object.entries(forbidden)) {
    if (!pieces.some(p => p.fb && p.k === key)) continue;
    const forward = 'M-1 11L11 -1', back = 'M-1 -1L11 11';
    const d = key === 'fbsunrise' ? forward : key === 'fbsunset' ? back : forward + back;
    s += `<defs><pattern id="${u}${key}" patternUnits="userSpaceOnUse" width="10" height="10">
      <rect width="10" height="10" fill="${K.hatchBg}" fill-opacity=".94"/>
      <path d="${d}" fill="none" stroke="${colour}" stroke-width="2.2"/></pattern></defs>`;
  }
  // Sample against the full period, so the colour at a fixed time does not
  // drift as the rolling window advances. Short arcs avoid chord distortion.
  let gradients = 0;
  function bandPath(ri, ro, d0, d1, start, stop, gap, key, event) {
    gap=Math.min(gap,(d1-d0)/4);
    const pair = skyBands[key] || ['#BCE1F3','#A992CE'];
    const night = key === 'isha' || key === 'wq';
    const middle = key === 'isha' ? '#343D78' : '#515C98';
    const ink = K.ink;
    const at = solar || (time => {
      const t = Math.max(0, Math.min(1, (time - event.start)/(event.end - event.start)));
      let colour = night ? (t < .5 ? mix(pair[0],middle,t*2) : mix(middle,pair[1],2*t-1)) : mix(...pair,t);
      if (time > fadeFrom) colour = mix(colour, ink === '#ffffff' ? '#000000' : '#ffffff', .20*(time-fadeFrom)/(end-fadeFrom));
      return K.tone(colour);
    });
    const n = Math.ceil((d1-d0)/(solar ? 12 : 80)), mid = (ri+ro)/2;
    let html = '';
    for (let i=0; i<n; i++) {
      const a = d0+gap+(d1-d0-2*gap)*i/n, b = d0+gap+(d1-d0-2*gap)*(i+1)/n;
      const [x1,y1] = P(a,mid), [x2,y2] = P(b,mid);
      const id = u + 'Sky' + gradients++;
      const sample = frac => at(start + (stop-start)*(i+frac)/n);
      html += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
        <stop stop-color="${sample(0)}"/><stop offset=".5" stop-color="${sample(.5)}"/><stop offset="1" stop-color="${sample(1)}"/>
        </linearGradient><path d="${sector(ri,ro,i ? a-.25 : a,b)}" fill="url(#${id})"/>`;
    }
    return html;
  }
  const info = [], lab = [], subs = [];
  /* label on an arc, centred along it and across the band: the baseline sits so the ink box of this string in this
     font is centred on the band's centre line; on the lower half the path is reversed so the text stays upright */
  const labelText = (rr, a0, a1, str, fs, fill, weight, cls, rev = onBottom((a0+a1)/2)) => {
    const bounds = RC.LANES.find(([a,b]) => (a+b)/2 === rr);
    const halfLane = rr >= RC.LANES[0][0] && rr < RC.LANES[0][1] && !bounds;
    const height = halfLane ? 18 : bounds ? bounds[1] - bounds[0] : RC.MAIN_W;
    const natural = measure.ink(str, fs, weight);
    fs *= Math.min(1, (height - (halfLane ? 3 : 7)) / Math.max(1, natural.asc + natural.desc));
    const ink = measure.ink(str, fs, weight); const shift = (ink.asc - ink.desc) / 2;
    // Baseline follows this lane's concentric circle. A centred partial arc
    // avoids coincident endpoints when one period fills the entire 12h view.
    const rb = rr + (rev ? shift : -shift);
    const mid = (a0+a1)/2, half = Math.min(170,(a1-a0)/2);
    const id = u + 'L' + (nlab++);
    return '<path id="' + id + '" d="' + arcPath(rb, mid-half, mid+half, rev) + '" fill="none"/><text class="' + cls + '" direction="ltr" text-rendering="geometricPrecision" pointer-events="none" font-size="' + fs + '" font-weight="' + weight + '" letter-spacing="' + (lang === 'bn' ? '0' : '0.025em') + '" fill="' + fill + '" text-anchor="middle" dominant-baseline="alphabetic"><textPath href="#' + id + '" startOffset="50%">' + esc(str) + '</textPath></text>'; };
  // An interval shorter than the glyph width cannot carry a curved label.
  // Keep its initials on the dial, clear of hour marks and the pointer.
  function inset(k,kind,str,start,stop) {
    if (!str || start !== ms && stop !== end) return;
    const angle=deg12(ms);
    const offset=start===ms ? 17 : -17;
    const rr=kind==='main'?278:246;
    const mid=angle+offset;
    const fs=23;
    labels+=labelText(rr,mid-16,mid+16,str,fs,T.ink,700,'lbl inset-label');
    lab.push({k,kind,text:str,shown:true,inset:true,rr,a0:mid-16,a1:mid+16});
  }
  for (const p of pieces) { const d0 = deg12(ms)+(p.a-ms)/H12*360, span = (p.b - p.a) / H12 * 360, d1 = d0 + span; const g = Math.min(GAPD, span / 4);
    const cur = !solar && p.a <= ms && ms < p.b;
    const child=(p.inside||[]).find(q=>q.end>p.a && q.start<p.b);
    const inner=RC.LANES[0][0], outer=r+w/2;
    const split=child && !p.fb;
    if (p.k !== 'nightOnly') {
      const body = p.fb
        ? `<path d="${sector(inner,r+w/2,d0+g,d1-g)}" fill="url(#${u}${p.k})" stroke="${forbidden[p.k]}" stroke-width="2"/>`
        : split ? bandPath(r-w/2,outer,d0,d1,p.a,p.b,g,p.k,p)
          + (child.end<p.b ? bandPath(inner,r-w/2, d0+(child.end-p.a)/H12*360,d1,child.end,p.b,g,p.k,p) : '')
          + (child.start>p.a ? bandPath(inner,r-w/2,d0,d0+(child.start-p.a)/H12*360,p.a,child.start,g,p.k,p) : '')
          : bandPath(inner,outer,d0,d1,p.a,p.b,g,p.k,p);
      s += `<g class="seg rc-seg" data-k="${p.k}" data-start="${p.start}" data-end="${p.end}"${tipA(tipFor(p, ms, lang, clock))}>${body}</g>`;
      if (cur && !p.fb) over += `<path pointer-events="none" d="${sector(inner,r+w/2,d0+g,d1-g)}" fill="none" stroke="${T.ink}" stroke-opacity=".8" stroke-width="2"/>`;
    }
    const ink = inkAt((p.a+p.b)/2);
    const degOf = t => d0 + (t - p.a) / H12 * 360;
    const visEnd = p.b;
    const put = (kind, a0, a1, rr, s0, fs, weight, fallback, fillC, key) => { if (a1 <= a0) return null; const avail = arcPx((a1 - a0) / H12 * 360, rr) - (a0===ms ? 23 : 6);
      let str = s0; if (avail < textW(s0, fs, weight) + 8) { if (fallback && avail >= textW(fallback, fs, weight) + 6) str = fallback; else { if (fallback) inset(key||p.k,kind,fallback,a0,a1); else lab.push({k:p.k,kind,text:s0,shown:false}); return null; } }
      labels += labelText(rr, degOf(a0), degOf(a1), str, fs, fillC, weight, kind === 'fb' ? 'lbl fblbl' : kind === 'sub' ? 'lbl sublbl' : 'lbl');
      lab.push({ k: key || p.k, kind, text: str, shown: true, a0: degOf(a0), a1: degOf(a1), rr }); return str; };
    if (p.fb) { const before = labels.length; const got = put('fb', p.a, visEnd, 408, '⊘', fsFb, 700, null, forbidden[p.k]);
      if (got) { const dm = degOf((p.a + visEnd) / 2), [mx, my] = P(dm, 408); labels = labels.slice(0, before) + '<circle class="fbpad" pointer-events="none" cx="' + f(mx) + '" cy="' + f(my) + '" r="14" fill="' + K.hatchBg + '"/>' + labels.slice(before); } }
    else if (p.k !== 'nightOnly') { const L = LBL[p.k] || { en: p.k, bn: p.k, ab: [null, null] }; put('main', p.a, visEnd, split?r:(inner+outer)/2, L[lang], fsMain, 650, L.ab[li], ink); }
    if (!p.fb) {
      // Only one umbrella is painted. Overlapping rites remain available in its tooltip.
      const inside = p.inside || [];
      const q = p.k === 'morning' ? inside.find(e => e.k === 'ishraq')
        : inside.find(e => ['qiyam','awwabin'].includes(e.k)) || inside[0];
      if (q) {
        const a = Math.max(q.start,p.a), b = Math.min(q.end,p.b);
        const key = q.k === 'qiyam' || q.k === 'witr' ? 'wq' : q.k;
        if (b > a) subs.push({ key, a, b, p, pk:p.k, degOf, lane:0, event:q,
          // Keep a sub-period's reading direction tied to the parent even
          // when their own midpoints straddle the 3 or 9 o'clock boundary.
          reverse: onBottom((d0+d1)/2) });
      }
    }
    info.push({ k: p.k, a: p.a, b: p.b, d0, d1 });
  }
  // Isha can stop at local midnight. Keep the underlying night event continuous.
  const drawn = [];
  for (const e of subs) {
    const prev = drawn.at(-1);
    if (e.key === 'wq' && prev?.key === e.key && prev.b === e.a && prev.event.start === e.event.start) prev.b=e.b;
    else drawn.push(e);
  }
  for (const e of drawn) { const [ri, ro] = RC.LANES[e.lane], rl = (ri + ro) / 2;
    const d0s = e.degOf(e.a), d1s = e.degOf(e.b), span = d1s - d0s; const g = Math.min(GAPD, span / 4);
    
    let body = bandPath(ri, ro, d0s, d1s, e.a, e.b, g, e.key, e.event);
    const active = ms >= e.a && ms < e.b;
    if (active && !solar) body += '<path pointer-events="none" d="' + sector(ri, ro, d0s + g, d1s - g) + '" fill="none" stroke="' + T.ink + '" stroke-opacity=".7" stroke-width="1.65"/>';
    const tip = { ...e.event, inside:e.p.inside.filter(q => q !== e.event) };
    const tl = tipFor(tip,ms,lang,clock);
    s += '<g class="seg sub rc-sub" data-k="' + e.key + '" data-parent="' + e.pk + '" data-lane="' + (e.lane + 1) + '"' + tipA(tl) + '>' + body + '</g>';
    const tah=e.key==='wq' && e.p.inside.some(t=>t.k==='tahajjud' && t.start<=ms && ms<t.end);
    const L=LBL[tah?'wqt':e.key]||{en:e.key,bn:e.key,ab:[null,null]};
    const width=arcPx(span,rl)-(active?26:12);
    const full=width>=textW(L[lang],fsNest,650);
    const str=full?L[lang]:L.ab[li];
    const size=full?fsNest:Math.min(fsNest,width*fsNest/textW(str,fsNest,650));
    if (!str || size<Math.min(fsNest,17)) { inset(e.key,'sub',L.ab[li],e.a,e.b); continue; }
    const reverse=e.key==='wq'?onBottom((d0s+d1s)/2):e.reverse;
    labels+=labelText(rl,d0s,d1s,str,size,inkAt((e.a+e.b)/2),650,'lbl sublbl',reverse);
    lab.push({k:e.key,kind:'sub',lane:1,text:str,shown:true,a0:d0s,a1:d1s,rr:rl});
  }
  s += over + labels;
  if(!o.separateHand) s += handMarkup(ms);
  return { svg: s, pieces: info, labels: lab, lanes: 1, subs: drawn.map(e => ({ k: e.key, parent: e.pk, lane: e.lane + 1, a: e.a, b: e.b })) };
}

/** Dial: plain face, hairline minute ticks, numerals every hour (12, 3, 6, 9 larger). No NOON / MIDNIGHT. */
export function faceMarkup(T, lang) {
  let s = '<circle cx="' + C + '" cy="' + C + '" r="' + RC.FACE_R + '" fill="' + T.clockFace + '" stroke="' + T.rim + '" stroke-width="1.65"/>';
  for (let m = 0; m < 60; m++) { const d = m * 6, L = m % 5 === 0 ? 13 : 7; const a = P(d, RC.FACE_R), b = P(d, RC.FACE_R - L); s += '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="' + (m % 5 === 0 ? T.tick : T.tickMinor) + '" stroke-width="' + (m % 5 === 0 ? 3.2 : 2.1) + '"/>'; }
  for (let h = 0; h < 12; h++) { const n = h === 0 ? 12 : h, big = h % 3 === 0; const [x, y] = P(h * 30, RC.FACE_R - 39);
    s += '<text class="rc-num' + (big ? ' big' : '') + '" x="' + f(x) + '" y="' + f(y) + '" font-size="' + (big ? 32 : 26) + '" font-weight="' + (big ? 700 : 550) + '" fill="' + (T.ink) + '" text-anchor="middle" dominant-baseline="central" style="font-variant-numeric:tabular-nums">' + dg(n, lang) + '</text>'; }
  return s;
}
/* v8.1.0: the original nail-shaped needle. A rounded head rests on the outer rim, a thin shaft crosses
   the main prayer band and the tip stops at the inner edge of that band (r = 406). It never reaches the
   voluntary lane (r 364-400) or the face numerals (r 358), so it cannot cover hour markings.
   Colour: warm ivory head and shaft, deep navy edge and a pale outer halo, so the same needle stays
   readable on every theme and on every prayer-ring colour without a fluorescent tone. */
export const NEEDLE = Object.freeze({ fill: '#F1E4C4', edge: '#0D1726', halo: '#FCFAF3' });
export const NEEDLE_PATH = 'M500 42 C506 42 510 46.4 510 52 C510 56.4 507.4 59.6 503.6 61.2 L502.6 70 L501.8 90 L500 94 L498.2 90 L497.4 70 L496.4 61.2 C492.6 59.6 490 56.4 490 52 C490 46.4 494 42 500 42 Z';
export function handMarkup(ms, o = {}) {
  const fill = o.fill || NEEDLE.fill, edge = o.edge || NEEDLE.edge, halo = o.halo || NEEDLE.halo;
  const d = NEEDLE_PATH;
  return `<g class="rc-hand now-tip" pointer-events="none" transform="rotate(${deg12(ms)} 500 500)" stroke-linejoin="round">
    <path class="rc-hand-halo" d="${d}" fill="${halo}" stroke="${halo}" stroke-width="6.6"/>
    <path class="rc-hand-body" d="${d}" fill="${fill}" stroke="${edge}" stroke-width="2.4"/></g>`;
}

/**
 * Centre time block, laid out so it is exactly centred on the ring centre and never moves as digits tick:
 * every digit takes the same slot width (the widest digit of the font, so Bangla digits are fixed-width even when
 * the font is not tabular), each glyph is placed at the centre of its slot, and the block (time, then the side
 * column with AM/PM and seconds) is centred as a whole. The complete stack uses measured ink bounds for its vertical centre.
 * @param {object} p {hm:string time, side:[top,bottom], above:string|null, dateLines:string[], measure}
 * @returns {Array} glyph records {cls, text, x, y, fs, weight, anchor}
 */
export function centreLayout(p) {
  const M = p.measure, out = [];
  const FS = p.fs || 94, SFS = p.sfs || 29, gap = FS * 0.13;
  const digitW = (fs,weight) => Math.max(...'0123456789'.split('').map(d => M.width(d, fs, weight)), ...(p.lang === 'bn' ? '০১২৩৪৫৬৭৮৯'.split('').map(d => M.width(d, fs, weight)) : []));
  const isDigit = ch => /[0-9০-৯]/.test(ch);
  const slots = (str, fs, weight) => { const dw = digitW(fs,weight); return [...str].map(ch => ({ ch, w: isDigit(ch) ? dw : M.width(ch, fs, weight) })); };
  const tSlots = slots(p.hm, FS, 450), tW = tSlots.reduce((a, s) => a + s.w, 0);
  const sideTexts = (p.side || []).filter(Boolean);
  const sideW = sideTexts.length ? Math.max(...sideTexts.map(t => slots(t, SFS, 500).reduce((a, s) => a + s.w, 0)), ...(p.sideAlt || []).map(t => slots(t, SFS, 500).reduce((a, s) => a + s.w, 0))) : 0;
  const total = tW + (sideW ? gap + sideW : 0);
  let x = C - total / 2;
  const digitInk = M.ink(p.lang === 'bn' ? '০১২৩৪৫৬৭৮৯' : '0123456789', FS, 450);
  const baseY = C + (digitInk.asc - digitInk.desc) / 2; // ink box of the digits centred on C
  for (const s of tSlots) { out.push({ cls: 'rc-time', text: s.ch, x: x + s.w / 2, y: baseY, fs: FS, weight: 450 }); x += s.w; }
  const timeBox = { x0: C - total / 2, x1: C - total / 2 + tW, y0: baseY - digitInk.asc, y1: baseY + digitInk.desc };
  if (sideW) { const sx = x + gap; const inkS = M.ink('0123456789AMP', SFS, 500);
    const rows = sideTexts.length === 2 ? [C - FS * 0.19, C + FS * 0.19] : [C];
    sideTexts.forEach((t, i) => { const row = slots(t,SFS,500); let xx = sx + (sideW - row.reduce((a,s)=>a+s.w,0))/2; for (const s of row) { out.push({ cls: i === sideTexts.length - 1 && /[0-9০-৯]/.test(t) ? 'rc-sec' : 'rc-ampm', text: s.ch, x: xx + s.w / 2, y: rows[i] + (inkS.asc - inkS.desc) / 2, fs: SFS, weight: 500 }); xx += s.w; } }); }
  const aboveFs = Math.round(FS * 0.32);
  const dateFs0 = Math.round(FS * 0.30), dateFs1 = Math.round(FS * 0.27), dateStep = Math.round(FS * 0.42);
  const dates = (p.dateLines || []).filter(Boolean);
  if (p.above) out.push({ cls: 'rc-period', text: p.above, x: C, y: timeBox.y0 - Math.round(FS * 0.22), fs: aboveFs, weight: 500, whole: true });
  dates.forEach((t, i) => out.push({ cls: i ? 'rc-hijri' : 'rc-greg', text: t, x: C, y: timeBox.y1 + Math.round(FS * 0.36) + i * dateStep, fs: Math.min(i ? dateFs1 : dateFs0, 486 / Math.max(1, M.width(t, 100, 500)) * 100), weight: 500, whole: true }));
  const ink = inkBounds(out,M);
  const dy = C - (ink.y0 + ink.y1) / 2;
  for (const g of out) g.y += dy;
  timeBox.y0 += dy;
  timeBox.y1 += dy;
  return { glyphs: out, box: { x0: C - total / 2, x1: C + total / 2, y0: ink.y0 + dy, y1: ink.y1 + dy, width: total }, timeBox };
}

// SVG centres the advance width at x. Visible ink may extend unevenly beyond it.
export function inkBounds(glyphs, measure, nodes) {
  let x0=Infinity, x1=-Infinity, y0=Infinity, y1=-Infinity;
  glyphs.forEach(({text,x,y,fs,weight},i) => {
    const value = nodes?.[i]?.textContent ?? text;
    const ink = measure.ink(value,fs,weight), width = measure.width(value,fs,weight);
    const origin = x - width/2;
    x0=Math.min(x0,origin-(ink.left ?? 0));
    x1=Math.max(x1,origin+(ink.right ?? width));
    y0=Math.min(y0,y-ink.asc);
    y1=Math.max(y1,y+ink.desc);
  });
  return {x0,x1,y0,y1};
}
