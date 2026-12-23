/* Ivory porcelain & navy clock artwork (v3.0.10): pewter-navy bezel, railway track, Roman cartouches,
   Breguet moon hands and a date window. Navy enamel on dark themes, ivory porcelain on light, via CSS.
   String builders only (testable in Node). Functions unchanged. */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const clockDigits = (value, lang) => String(value).replace(/[0-9]/g, d => (lang === 'bn' ? BN_DIGITS[Number(d)] : d));
const f = n => (Math.round(n * 100) / 100).toString();
const polar = (r, deg) => ({ x: 100 + r * Math.sin(deg * Math.PI / 180), y: 100 - r * Math.cos(deg * Math.PI / 180) });

/* The numerals sit under the inner end of their baton. BATON_INNER is that end (radius from the centre); GAP is the clear space
   between the baton and the nearest edge of the digit's ink, the same for every numeral. */
export const NUMERAL_HOURS = Object.freeze([6, 9]);
export const BATON_INNER = 60.5;
export const NUMERAL_GAP = 5.2;

/**
 * Where to put a numeral so that the gap to its baton is identical for 6 and 9 and the glyph is optically centred on the hour
 * axis whatever its width or height. `ink` is the glyph's measured ink box relative to the text anchor and baseline
 * ({ left, right, top, bottom } in dial units, y down: top is negative above the baseline). Returns the text x/y and the radius of the ink centre.
 */
export function placeNumeral(hour, ink, { cx = 100, cy = 100, inner = BATON_INNER, gap = NUMERAL_GAP } = {}) {
  const deg = hour * 30, sin = Math.sin(deg * Math.PI / 180), cos = Math.cos(deg * Math.PI / 180);
  const halfW = (ink.right - ink.left) / 2, halfH = (ink.bottom - ink.top) / 2;
  // extent of the ink along the radial direction (the hour axis points from the centre towards the hour)
  const halfRadial = Math.abs(sin) * halfW + Math.abs(cos) * halfH;
  const radius = inner - gap - halfRadial;
  const centreX = cx + radius * sin, centreY = cy - radius * cos;
  return { x: centreX - (ink.left + ink.right) / 2, y: centreY - (ink.top + ink.bottom) / 2, radius, edge: radius + halfRadial };
}

export const CLOCK_WORDS = Object.freeze({ caption: ['LOCAL TIME', 'স্থানীয় সময়'] });

export function clockDefs() {
  return `
<linearGradient id="ckCase" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--ck-case-hi, #3a455c)"/><stop offset=".45" stop-color="var(--ck-case, #1c2740)"/><stop offset="1" stop-color="var(--ck-case-lo, #0d1424)"/></linearGradient>
<linearGradient id="ckBezel" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ck-bezel-hi, #9aa6bb)"/><stop offset=".5" stop-color="var(--ck-bezel, #2a3550)"/><stop offset="1" stop-color="var(--ck-bezel-lo, #121a2c)"/></linearGradient>
<radialGradient id="ckDial" cx="50%" cy="42%" r="68%"><stop offset="0" stop-color="var(--ck-dial-hi, #1a2b4d)"/><stop offset=".75" stop-color="var(--ck-dial, #10203a)"/><stop offset="1" stop-color="var(--ck-dial-lo, #0a1528)"/></radialGradient>
<linearGradient id="ckIndex" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--ck-index-hi, #f3ead6)"/><stop offset="1" stop-color="var(--ck-index, #d9c9a3)"/></linearGradient>
<linearGradient id="ckHand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--ck-hand-hi, #f7f0e0)"/><stop offset="1" stop-color="var(--ck-hand, #e4d7b8)"/></linearGradient>
<radialGradient id="ckGold" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="var(--ck-gold-hi, #f7efd6)"/><stop offset=".55" stop-color="var(--ck-gold, #c9b896)"/><stop offset="1" stop-color="var(--ck-gold-lo, #8a7350)"/></radialGradient>
<linearGradient id="ckGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
<clipPath id="ckDialClip"><circle cx="100" cy="100" r="87"/></clipPath>`;
}

const ROMAN = { 12: 'XII', 3: 'III', 6: 'VI', 9: 'IX' };

export function clockDialMarkup(lang = 'en') {
  let out = '';
  out += `<circle class="ck-case" cx="100" cy="100" r="98" fill="url(#ckCase)"/>`;
  out += `<circle cx="100" cy="100" r="96.6" fill="none" stroke="var(--ck-rim, #cfc3a4)" stroke-opacity=".7" stroke-width=".8"/>`;
  out += `<circle class="ck-bezel" cx="100" cy="100" r="93.2" fill="url(#ckBezel)"/>`;
  out += `<circle cx="100" cy="100" r="89.2" fill="var(--ck-well, #0a1220)"/>`;
  out += `<circle class="ck-face" cx="100" cy="100" r="87.4" fill="url(#ckDial)"/>`;
  // porcelain / enamel sheen, not a steel sunburst
  out += `<circle class="ck-face-sheen" cx="86" cy="78" r="52" fill="#fff" fill-opacity=".06"/>`;
  // railway minute track
  let minor = '', fives = '';
  for (let i = 0; i < 60; i++) {
    const five = i % 5 === 0;
    const a = polar(85.2, i * 6), b = polar(five ? 79.2 : 82, i * 6);
    const seg = `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`;
    if (five) fives += seg; else minor += seg;
  }
  out += `<circle cx="100" cy="100" r="82.8" fill="none" stroke="var(--ck-track, #e4d7b8)" stroke-opacity=".7" stroke-width=".55"/>`;
  out += `<path class="ck-tick" d="${minor}" stroke="var(--ck-tick, #e4d7b8)" stroke-opacity=".85" stroke-width=".55" fill="none"/><path class="ck-tick-hour" d="${fives}" stroke="var(--ck-tick, #e4d7b8)" stroke-width="1.35" fill="none"/>`;
  // short hour batons except where a Roman cartouche sits or the date window (3)
  for (let h = 0; h < 12; h++) {
    if (h % 3 === 0) continue;
    const deg = h * 30;
    out += `<g transform="rotate(${deg} 100 100)"><rect x="98.7" y="22.8" width="2.6" height="11" rx=".4" fill="url(#ckIndex)"/></g>`;
  }
  // Roman cartouches at 12, 6 and 9; 3 keeps the date window
  const romanHours = [12, 6, 9];
  for (const hour of romanHours) {
    const p = polar(hour === 12 ? 58 : 56, (hour === 12 ? 0 : hour) * 30);
    out += `<text x="${f(p.x)}" y="${f(p.y)}" class="ck-num" data-hour="${hour}" text-anchor="middle" dominant-baseline="central">${ROMAN[hour]}</text>`;
  }
  // keep 6 and 9 in NUMERAL_HOURS so the optical placer still runs
  // date window at three o'clock
  out += `<rect x="131" y="92.5" width="25" height="15" rx="1.6" fill="var(--ck-date-well, #0a1220)" stroke="url(#ckIndex)" stroke-width="1.1"/>`;
  out += `<rect x="132.2" y="93.7" width="22.6" height="12.6" rx="1" fill="var(--ck-date-face, #f4ecda)"/>`;
  out += `<text id="clockDateWin" x="143.5" y="100.4" class="ck-date" text-anchor="middle" dominant-baseline="central">1</text>`;
  out += `<text x="100" y="132" class="ck-caption" text-anchor="middle">${CLOCK_WORDS.caption[lang === 'bn' ? 1 : 0]}</text>`;
  return out;
}

/** Breguet moon hands, drawn pointing at twelve about the centre (100,100); the app rotates each group. */
export function clockHandsMarkup() {
  const hour = `<path d="M100 108 L100 58" fill="none" stroke="url(#ckHand)" stroke-width="3.1" stroke-linecap="round"/><circle cx="100" cy="52" r="5.1" fill="none" stroke="url(#ckHand)" stroke-width="2.4"/><path d="M100 47.2 L100 40" fill="none" stroke="url(#ckHand)" stroke-width="2.1" stroke-linecap="round"/>`;
  const minute = `<path d="M100 110 L100 36" fill="none" stroke="url(#ckHand)" stroke-width="2.25" stroke-linecap="round"/><circle cx="100" cy="30" r="4.2" fill="none" stroke="url(#ckHand)" stroke-width="1.9"/><path d="M100 26 L100 18" fill="none" stroke="url(#ckHand)" stroke-width="1.6" stroke-linecap="round"/>`;
  const second = `<path d="M100 16 L100.7 100 L99.3 100Z" fill="var(--ck-second, #c9b896)"/><path d="M99.25 100 L100.75 100 L101.3 122 L98.7 122Z" fill="var(--ck-second, #c9b896)"/><circle cx="100" cy="118" r="3" fill="var(--ck-second, #c9b896)"/><circle cx="100" cy="26" r="2.1" fill="none" stroke="var(--ck-second, #c9b896)" stroke-width=".8"/>`;
  return { hour, minute, second };
}

export function clockCapMarkup() {
  return `<circle cx="100" cy="100" r="5.2" fill="url(#ckGold)" stroke="var(--ck-gold-lo, #8a7350)" stroke-width=".5"/><circle cx="100" cy="100" r="1.7" fill="var(--ck-well, #0a1220)"/>`;
}

export function clockGlassMarkup() {
  return `<path d="M24 78A80 80 0 0 1 176 78A100 100 0 0 0 24 78Z" fill="url(#ckGlass)" opacity=".55"/>`;
}

export function clockText(lang = 'en') {
  return [...clockDialMarkup(lang).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
}
