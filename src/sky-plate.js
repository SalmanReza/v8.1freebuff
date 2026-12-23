/* v5.10.0 Sky Plate — Final Single-Bezel #1 · Sky display (Dial Only).
   - One 00–23 hour bezel with quarter-hour divisions: no 4 outer boxes, no 4 outer coloured arcs,
     no 0–350° degree ring, no NOON/MIDNIGHT lane, no static sunrise/sunset pills, and zero static body/star names.
   - Zero SVG <feGaussianBlur> filters or low-res raster masks: razor-sharp vector + NASA 3D sprites at every DPI.
   - Stereographic planispheric plate extending to Dec -35° (no rim cropping), driven by live JPL DE442S topocentric
     (alt, az) with parallax + atmospheric refraction and precessed/nutated Yale BSC5 stars.
   - Scientifically accurate bare-eye proportions: Sun and Moon scaled by live angular diameter (angDeg, ~0.5° each)
     with live lunar phase terminator; planets scaled compactly by live apparent magnitude (Mallama & Hilton);
     stars scaled by visual magnitude and B–V colour, filtered per (alt, az) by sky-brightness.js (NELM, airmass
     extinction, and moonlight scattering) across Clear Day -> Twilight -> Clear Night.
   - Clean hover-only details with 3-tier priority: (1) Sun/Moon/planets & sunrise/sunset dots (larger 3D preview),
     (2) individual visible stars (with parent constellation highlight), (3) constellation stick-figure lines. */
import { RAD, norm, toDate } from './sky-engine.js';
import * as TP from './sky-tips.js';
import { planetOpacity } from './sky-brightness.js';

export const W = 1000, H = 1000, CX = 500, CY = 500, RP = 436, R_OUTER = 492, RIM = -35;
export const STAR_LIMIT = 6.5;
const K = Math.tan((90 - RIM) / 2 * RAD);
const f = v => (+v).toFixed(2);
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const tipA = L => ' data-tip="' + esc(L.join('\n')) + '"';

export function proj(Hd, dec, flip = false) {
  const d = Math.max(RIM, dec);
  const r = RP * Math.tan((90 - d) / 2 * RAD) / K;
  return [CX + (flip ? -1 : 1) * r * Math.sin(Hd * RAD), CY - r * Math.cos(Hd * RAD), r];
}

export function hdOf(alt, az, lat) {
  const a = alt * RAD, z = az * RAD, p = lat * RAD;
  const sd = Math.sin(p) * Math.sin(a) + Math.cos(p) * Math.cos(a) * Math.cos(z);
  const Hh = Math.atan2(-Math.sin(z) * Math.cos(a), Math.cos(p) * Math.sin(a) - Math.sin(p) * Math.cos(a) * Math.cos(z));
  return [Hh / RAD, Math.asin(Math.max(-1, Math.min(1, sd))) / RAD];
}

function projAltAz(alt, az, lat, flip = false, pole = 1) {
  const [Hdeg, dec] = hdOf(alt, az, lat);
  const rFrac = Math.tan(((90 - dec * pole) * RAD) / 2) / K;
  if (rFrac > 1.02) return null;
  const r = rFrac * RP;
  const s = flip ? -1 : 1;
  return [CX + s * r * Math.sin(Hdeg * RAD), CY - r * Math.cos(Hdeg * RAD), r, dec, Hdeg];
}

function projEquatorial(raDeg, decDeg, lstDeg, flip = false) {
  const H = norm(lstDeg - raDeg);
  return proj(H, decDeg, flip);
}

const clockDeg = h => (h - 12) * 15;
const BND = '০১২৩৪৫৬৭৮৯';
const bnum = (s, lang) => (lang === 'bn' ? String(s).replace(/[0-9]/g, d => BND[d]) : String(s));

function curvePath(pts, closed = false) {
  if (!pts.length) return '';
  let d = 'M' + f(pts[0][0]) + ',' + f(pts[0][1]);
  for (let i = 1; i < pts.length; i++) d += 'L' + f(pts[i][0]) + ',' + f(pts[i][1]);
  return closed ? d + 'Z' : d;
}

export function bvColor(bv) {
  if (bv == null || Number.isNaN(bv)) return '#e8eef8';
  if (bv < -0.1) return '#9ec5ff';
  if (bv < 0.15) return '#cfe0ff';
  if (bv < 0.45) return '#f2f5ff';
  if (bv < 0.8)  return '#fff3d6';
  if (bv < 1.2)  return '#ffd6a5';
  return '#ffb184';
}

/* Kept for backwards compatibility with earlier imports/tests */
export function mwProfile(l) {
  const dl = Math.min(norm(l), 360 - norm(l));
  const B = 0.28 + 0.72 * Math.exp(-((dl / 70) ** 2)) + 0.25 * Math.exp(-(((norm(l) - 75) / 22) ** 2));
  const w = 4.5 + 9.5 * Math.exp(-((dl / 55) ** 2)) + 2 * Math.exp(-(((norm(l) - 75) / 25) ** 2));
  return { B: Math.min(1, B), w };
}

export const STYLES = {
  A: { key: 'A', name: 'Hairline', bn: 'সূক্ষ্মরেখা', ring: 'hair', night: 'flat', mw: 'faint', star: { tint: 0, k: 0.85, glow: false, spikes: false }, conOp: .32, glow: .22, fade: false, paths: false },
  B: { key: 'B', name: 'Sky display', bn: 'আকাশ মানচিত্র', ring: 'bezel', night: 'deep', mw: 'none', star: { tint: 1, k: 1, glow: false, spikes: false }, conOp: .28, glow: .30, fade: true, paths: true }
};

// Horizon in stereographic coordinates. Use the exterior of the circle
// when viewing the opposite pole. The equatorial limit is a straight line.
function horizonPolygon(lat) {
  const k=RP/K, p=lat*RAD;
  if(Math.abs(lat)<.05) {
    // Near the equator avoid precision loss from enormous SVG arc radii.
    const points=Array.from({length:161},(_,i)=>{
      const x=RP*(i/80-1), t=Math.tan(p);
      return [CX+x, CY+t*(k*k-x*x)/(k+Math.sqrt(k*k+t*t*(k*k-x*x)))];
    });
    return {horizonLine:curvePath(points),aboveClip:curvePath([...points,[CX+RP,CY-RP],[CX-RP,CY-RP]],true)};
  }
  const y=CY-k/Math.tan(p), r=k/Math.abs(Math.sin(p));
  const d=`M${CX-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
  return {horizonLine:d,aboveClip:(lat<0?'M0 0H1000V1000H0Z':'')+d};
}

function buildDiurnalPoints(S, bodyName, flip, pole) {
  const curve = S.day && S.day.curves && S.day.curves[bodyName];
  if (!curve || !curve.length) return [];
  const bNow = S.now[bodyName];
  const [raNow, decNow] = toDate(bNow.ra, bNow.dec, S.P.jd, S.P);
  const pts = [];
  for (let i = 0; i < curve.length; i++) {
    const [t, alt, az] = curve[i];
    const p = projAltAz(alt, az, S.lat, flip, pole);
    if (p) {
      pts.push({ x: p[0], y: p[1], alt, t });
    } else {
      // Fallback via equatorial rotation for points near rim
      const dtH = (t - S.ms) / 3600000;
      const lstT = norm(S.lst + dtH * 15.04107);
      const q = projEquatorial(raNow, pole*decNow, lstT, flip);
      pts.push({ x: q[0], y: q[1], alt, t });
    }
  }
  return pts;
}

/**
 * Render the Single-Bezel #1 Sky display astrolabe SVG.
 */
export function plateSVG(S, T, st, D, o = {}) {
  const u = (o.uid || 'sp') + '_';
  const lang = o.lang === 'bn' ? 'bn' : 'en';
  const flip = !!o.flipped;
  const compact = !!o.compact;
  const N = D.N || { lang };
  const lat = S.lat, pole = o.pole===-1 ? -1 : 1;
  const sc = RP / 252; // scale factor relative to reference 252px plate radius
  const sun = S.now.sun;
  const moon = S.now.moon;
  const br = S.bright;

  // Sky twilight palette (Clear Day -> Maghrib/Fajr Twilight -> Clear Night)
  let skyTop, skyMid, skyHoriz, glowOp = 0;
  const paletteStops=[
    [-15,[15,22,31],[19,29,40],[28,40,52],0],
    [-8,[12,21,40],[22,35,61],[58,52,68],.25],
    [-2,[16,29,56],[34,54,89],[140,90,60],.72],
    [9,[28,83,153],[50,120,196],[106,167,222],0]
  ];
  const i=Math.max(1,paletteStops.findIndex(x=>sun.alt<=x[0])===-1?3:paletteStops.findIndex(x=>sun.alt<=x[0]));
  const lo=paletteStops[i-1],hi=paletteStops[i];
  const t=Math.min(1,Math.max(0,(sun.alt-lo[0])/(hi[0]-lo[0]))),a=t*t*(3-2*t);
  [skyTop,skyMid,skyHoriz]=[1,2,3].map(j=>'rgb('+lo[j].map((x,b)=>Math.round(x+a*(hi[j][b]-x))).join(',')+')');
  glowOp=lo[4]+a*(hi[4]-lo[4]);

  const { horizonLine, aboveClip } = horizonPolygon(lat*pole);
  const duskCx = flip ? '18%' : '82%';

  let defs = '<defs>'
    + '<clipPath id="' + u + 'pl"><circle cx="' + CX + '" cy="' + CY + '" r="' + RP + '"/></clipPath>'
    + '<clipPath id="' + u + 'ab"><path fill-rule="evenodd" clip-rule="evenodd" d="' + aboveClip + '"/></clipPath>'
    + '<linearGradient id="' + u + 'sky" x1="0" y1="' + (CY - RP) + '" x2="0" y2="' + (CY + RP) + '" gradientUnits="userSpaceOnUse">'
    + '<stop offset="0%" stop-color="' + skyTop + '"/>'
    + '<stop offset="52%" stop-color="' + skyMid + '"/>'
    + '<stop offset="85%" stop-color="' + skyHoriz + '"/>'
    + '<stop offset="100%" stop-color="#0b1015"/>'
    + '</linearGradient>'
    + '<radialGradient id="' + u + 'sglow" cx="50%" cy="50%" r="50%">'
    + '<stop offset="0%" stop-color="#ffe8a3" stop-opacity="0.78"/>'
    + '<stop offset="45%" stop-color="#f6b94c" stop-opacity="0.28"/>'
    + '<stop offset="100%" stop-color="#f6b94c" stop-opacity="0"/>'
    + '</radialGradient>'
    + '<radialGradient id="' + u + 'dusk" cx="' + duskCx + '" cy="62%" r="48%">'
    + '<stop offset="0%" stop-color="#e88a45" stop-opacity="' + glowOp.toFixed(2) + '"/>'
    + '<stop offset="50%" stop-color="#a85636" stop-opacity="' + (glowOp * 0.4).toFixed(2) + '"/>'
    + '<stop offset="100%" stop-color="#18263e" stop-opacity="0"/>'
    + '</radialGradient>';

  // Use the sky's handedness for all 96 divisions, including label anchors.
  const direction = flip ? -1 : 1;
  // Draw each numeral in reading order, never inside a reflected text group.
  let bezel = `<g class="sp-bezel"><circle cx="${CX}" cy="${CY}" r="${R_OUTER}" fill="${T.face}" stroke="${T.rim}" stroke-width="2.6"/>`;
  for (let i = 0; i < 96; i++) {
    const hour = (12 + i / 4) % 24;
    const major = i % 4 === 0, cardinal = i % 24 === 0;
    const deg = direction * clockDeg(hour), a = deg * RAD;
    const x = r => f(CX + r * Math.sin(a)), y = r => f(CY - r * Math.cos(a));
    const tip = RP + (cardinal ? 14 : major ? 12 : i % 2 === 0 ? 9 : 5);
    const stroke = cardinal ? T.bezelAccentMark : major ? T.ink : T.tick;
    bezel += `<line x1="${x(RP+1)}" y1="${y(RP+1)}" x2="${x(tip)}" y2="${y(tip)}" stroke="${stroke}" stroke-linecap="round" stroke-width="${cardinal ? 5 : major ? 3.4 : 1.9}"/>`;
    if (!major) continue;
    const tx = x(470), ty = y(470);
    // Each numeral's top faces the rim. Equal 15° steps continue past 06 and 18.
    const rotation = deg;
    const size = cardinal ? 30 : compact ? 27 : 25;
    const label = bnum(String(hour).padStart(2, '0'), lang);
    bezel += `<text data-hour="${hour}" x="${tx}" y="${ty}" dominant-baseline="central" text-anchor="middle" transform="rotate(${rotation} ${tx} ${ty})" font-size="${size}" font-weight="${cardinal ? 800 : 600}" fill="${cardinal ? T.accent : T.ink}">${label}</text>`;
  }
  bezel += '</g>';

  // === ENLARGED INNER SKY PLATE (~89% OF DIAL AREA) ===
  let pl = '<g class="sp-grid" clip-path="url(#' + u + 'pl)">';
  pl += '<circle cx="' + CX + '" cy="' + CY + '" r="' + RP + '" fill="#0a0f14"/>';
  if (aboveClip) pl += '<path fill-rule="evenodd" clip-rule="evenodd" d="' + aboveClip + '" fill="url(#' + u + 'sky)"/>';
  if (glowOp > 0.05 && aboveClip) pl += '<path fill-rule="evenodd" clip-rule="evenodd" d="' + aboveClip + '" fill="url(#' + u + 'dusk)"/>';

  // Dashed twilight curves below horizon (-6°, -12°, -18°)
  for (const twAlt of [-6, -12, -18]) {
    const pts = [];
    for (let i = 0; i <= 360; i += 1) {
      const az = (i + 180) % 360;
      const p = projAltAz(twAlt, az, lat, flip, pole);
      if (p && p[2] <= RP) pts.push(p);
    }
    if (pts.length > 4) {
      pl += '<path d="' + curvePath(pts) + '" fill="none" stroke="#3c4f5e" stroke-width="1.3" stroke-dasharray="4.5 6.5" opacity="0.52"/>';
    }
  }

  // Almucantar (15°..75°) & azimuth (30°) spider-web above horizon
  pl += '<g clip-path="url(#' + u + 'ab)" opacity="' + (sun.alt > 0 ? '0.30' : '0.38') + '">';
  for (const alt of [15, 30, 45, 60, 75]) {
    const pts = [];
    for (let az = 0; az <= 360; az += 1) {
      const p = projAltAz(alt, az, lat, flip, pole);
      if (p) pts.push(p);
    }
    if (pts.length > 4) pl += '<path d="' + curvePath(pts, true) + '" fill="none" stroke="#7aa0bc" stroke-width="1.1"/>';
  }
  for (let az = 0; az < 360; az += 30) {
    const pts = [];
    for (let alt = 0; alt <= 89; alt += 1) {
      const p = projAltAz(alt, az, lat, flip, pole);
      if (p && p[2] <= RP + 2) pts.push(p);
    }
    if (pts.length > 2) pl += '<path d="' + curvePath(pts) + '" fill="none" stroke="#7aa0bc" stroke-width="1.0"/>';
  }
  pl += '<line x1="' + CX + '" y1="' + (CY - RP) + '" x2="' + CX + '" y2="' + (CY + RP) + '" stroke="#6c8ea8" stroke-width="1.2" opacity="0.5"/>';
  pl += '</g>';

  // Reopen the same aperture for interactive and time-sensitive content.
  pl += '</g><g clip-path="url(#' + u + 'pl)">';
  // Optional prayer threshold arcs (highlighted on hover from expanded cards)
  if (Array.isArray(o.thresholds) && o.thresholds.length) {
    for (const th of o.thresholds) {
      const pts = [];
      for (let az = 0; az <= 360; az += 1) {
        const p = projAltAz(th.alt, az, lat, flip, pole);
        if (p && p[2] <= RP) pts.push(p);
      }
      if (pts.length > 4) {
        pl += '<path class="thr" data-thr="' + esc(th.key) + '" d="' + curvePath(pts) + '" fill="none" stroke="' + (th.color || '#f0b84c') + '" stroke-width="2.2" stroke-dasharray="6 5" opacity="0"/>';
      }
    }
  }

  // === CONSTELLATION STICK FIGURES (hover-only, disabled in daylight) ===
  const starVis = Math.min(1,Math.max(0,(1-sun.alt)/8));
  const starToCon = new Map();
  const linesObj = (D.lines && D.lines.lines) || D.lines || {};
  if (D.byHr) {
    let conVis = '<g class="sp-cons">';
    let conHit = '<g class="sp-con-hits">';
    for (const [abbr, segs] of Object.entries(linesObj)) {
      const baseOp = 0.26 * starVis;
      let segMarkup = '';
      let hitMarkup = '';
      let brightest = null;
      let maxAlt = -90, bestAz = 0, anyVisible = false;
      const pushPair = (h1, h2) => {
        const s1 = D.byHr.get(h1), s2 = D.byHr.get(h2);
        if (!s1 || !s2) return;
        starToCon.set(h1, abbr);
        starToCon.set(h2, abbr);
        const p1 = projAltAz(s1.alt, s1.az, lat, flip, pole);
        const p2 = projAltAz(s2.alt, s2.az, lat, flip, pole);
        if (!p1 || !p2 || Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) > RP * 0.7) return;
        const bothAbove = s1.alt > 0 && s2.alt > 0;
        const below=s1.alt<=0 && s2.alt<=0;
        // v8.1.0: below-horizon figures stay as a faint chart layer and never compete with the visible sky.
        const op = bothAbove ? baseOp : below ? .085 : .055*starVis;
        if(op<=.025)return;
        anyVisible=true;
        segMarkup += '<line x1="' + f(p1[0]) + '" y1="' + f(p1[1]) + '" x2="' + f(p2[0]) + '" y2="' + f(p2[1]) + '" opacity="' + op.toFixed(2) + '"/>';
        if (op > .025) {
          hitMarkup += '<line x1="' + f(p1[0]) + '" y1="' + f(p1[1]) + '" x2="' + f(p2[0]) + '" y2="' + f(p2[1]) + '"/>';
          for (const st0 of [s1, s2]) {
            if (!brightest || st0.v < brightest.v) brightest = st0;
            if (st0.alt > maxAlt) { maxAlt = st0.alt; bestAz = st0.az; }
          }
        }
      };
      for (const seg of segs) {
        if (Array.isArray(seg) && seg.length >= 2) {
          for (let i = 0; i < seg.length - 1; i++) pushPair(seg[i], seg[i + 1]);
        }
      }
      if (segMarkup) {
        conVis += '<g class="sp-con" data-con="' + esc(abbr) + '" stroke="#8ab6d6" stroke-width="1.2" stroke-linecap="round" fill="none">' + segMarkup + '</g>';
      }
      if (anyVisible && hitMarkup) {
        const tip = TP.tipCon(S, abbr, segs.length, { alt: maxAlt, az: bestAz }, N, brightest);
        conHit += '<g class="con-hit" data-con="' + esc(abbr) + '" stroke="transparent" stroke-width="14" stroke-linecap="round" fill="none"' + tipA(tip) + '>' + hitMarkup + '</g>';
      }
    }
    conVis += '</g>';
    conHit += '</g>';
    pl += conVis + conHit;
  }

  // === REAL YALE BSC5 STARS (live NELM + extinction + moonlight visibility) ===
  const starsXY = [];
  let starMarkup = '<g class="sp-stars" pointer-events="none">';
  for (let idx = 0; idx < S.stars.length; idx++) {
    const s = S.stars[idx];
    if (s.dec*pole < RIM) continue;
    const above = s.alt > 0;
    let op = 0, fill = bvColor(s.bv), r;
    if (above) {
      const vis = br ? br.visibility(s.v, s.alt, s.az) : (s.v <= S.limMag ? 1 : 0);
      if (vis <= 0.02) continue;
      op = Math.min(1, vis);
      r = Math.max(.76, Math.min(4.1, (2.14 - s.v * .289) * sc));
    } else {
      // v8.1.0: below-horizon stars stay at their true chart positions as a faint, smaller, neutral layer.
      // They are never scaled or counted like observable stars, so they cannot dominate the visible sky.
      op = Math.max(.08, Math.min(.20, .21 - Math.abs(s.v) * .018));
      fill = '#9fb2c6';
      r = Math.max(.5, Math.min(2.1, (2.14 - s.v * .289) * sc * .62));
    }
    const p = projAltAz(s.alt, s.az, lat, flip, pole);
    if (!p || p[2] > RP - 2) continue;
    starMarkup += '<circle class="sp-star' + (above ? '' : ' is-below') + '" data-star="' + idx + '" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(r) + '" fill="' + fill + '" opacity="' + op.toFixed(2) + '"/>';
    const conCode = starToCon.get(s.hr) || (s.desig ? s.desig.split(' ').pop() : null);
    starsXY.push([p[0], p[1], idx, conCode || '', above ? 1 : 0]);
  }
  starMarkup += '</g>';
  pl += starMarkup;

  // === FULL 360° LIVE DE442S SOLAR & LUNAR DIURNAL TRACKS ===
  const drawTrack = (bodyName, colAbove, colBelow, w) => {
    const pts = buildDiurnalPoints(S, bodyName, flip, pole);
    if (!pts.length) return;
    let seg = [];
    for (const p of pts) {
      if (p.alt <= 0) seg.push([p.x, p.y]);
      else {
        if (seg.length > 1) pl += '<path d="' + curvePath(seg) + '" fill="none" stroke="' + colBelow + '" stroke-width="' + f(w * 0.85 * sc) + '" stroke-dasharray="' + f(3 * sc) + ' ' + f(3 * sc) + '" opacity="0.48"/>';
        seg = [];
      }
    }
    if (seg.length > 1) pl += '<path d="' + curvePath(seg) + '" fill="none" stroke="' + colBelow + '" stroke-width="' + f(w * 0.85 * sc) + '" stroke-dasharray="' + f(3 * sc) + ' ' + f(3 * sc) + '" opacity="0.48"/>';
    seg = [];
    for (const p of pts) {
      if (p.alt >= -0.2) seg.push([p.x, p.y]);
      else {
        if (seg.length > 1) pl += '<path d="' + curvePath(seg) + '" fill="none" stroke="' + colAbove + '" stroke-width="' + f(w * sc) + '" opacity="0.88"/>';
        seg = [];
      }
    }
    if (seg.length > 1) pl += '<path d="' + curvePath(seg) + '" fill="none" stroke="' + colAbove + '" stroke-width="' + f(w * sc) + '" opacity="0.88"/>';
  };
  drawTrack('moon', '#9cc2e8', '#607d99', 1.15);
  drawTrack('sun', '#f0b84c', '#b58435', 1.45);

  // Curved horizon line
  if (horizonLine) {
    pl += '<path d="' + horizonLine + '" fill="none" stroke="#dbe7f0" stroke-width="' + f(1.4 * sc) + '" opacity="0.9"/>';
  }

  // Golden sunrise / sunset dots on the horizon (times shown ONLY on hover!)
  const sunEv = (S.day && S.day.rts && S.day.rts.sun) || {};
  for (const [kind, rec] of [['rise', sunEv.rise], ['set', sunEv.set]]) {
    if (!rec || !Number.isFinite(rec.az)) continue;
    const p = projAltAz(0, rec.az, lat, flip, pole);
    if (!p || p[2] > RP) continue;
    const tip = TP.tipSunCross(S, kind, N);
    pl += '<g class="bd sun-cross" data-cross="' + kind + '" data-tip-key="cross:' + kind + '"' + tipA(tip) + '>'
      + '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(8.5 * sc) + '" fill="transparent"/>'
      + '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(3.4 * sc) + '" fill="#f0b84c" stroke="#0d1318" stroke-width="1.6"/>'
      + '</g>';
  }

  // E / N / W badges on the horizon (localized in BN)
  const cardLabels = lang === 'bn'
    ? [['পূ', 90], ['উ', 0], ['দ',180], ['প', 270]]
    : [['E', 90], ['N', 0], ['S',180], ['W', 270]];
  for (const [lbl, az] of cardLabels) {
    const p = projAltAz(0, az, lat, flip, pole);
    if (!p || p[2] > RP - 6) continue;
    const brR = 8.4 * sc;
    pl += '<g class="sp-card" pointer-events="none">'
      + '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(brR) + '" fill="#0e151a" stroke="#b9cbd8" stroke-width="' + f(1.1 * sc) + '"/>'
      + '<text x="' + f(p[0]) + '" y="' + f(p[1]) + '" text-anchor="middle" dominant-baseline="central" font-size="' + f(8.4 * sc) + '" font-weight="700" fill="#e6f0f7">' + esc(lbl) + '</text>'
      + '</g>';
  }

  // === REAL NASA 3D BODIES AT SCIENTIFIC BARE-EYE RELATIVE SCALE ===
  const halfDegPx = 14.0 * sc;
  const angRadius = b => halfDegPx * ((b.angDeg || 0.53) / 0.53);
  const magRadius = b => {
    const m = Number.isFinite(b.mag) ? b.mag : 1.0;
    return Math.max(2.9, Math.min(5.6, (4.2 - m) * 0.62)) * sc;
  };
  const bodySpecs = [
    { name: 'mercury', r: magRadius(S.now.mercury) },
    { name: 'mars',    r: magRadius(S.now.mars) },
    { name: 'saturn',  r: magRadius(S.now.saturn) * 1.35, isSaturn: true },
    { name: 'jupiter', r: magRadius(S.now.jupiter) },
    { name: 'venus',   r: magRadius(S.now.venus) },
    { name: 'moon',    r: angRadius(S.now.moon), isMoon: true },
    { name: 'sun',     r: angRadius(S.now.sun),  isSun: true }
  ];

  for (const sp of bodySpecs) {
    const b = S.now[sp.name];
    if (!b) continue;
    const [raD, decD] = toDate(b.ra, b.dec, S.P.jd, S.P);
    const p = projAltAz(b.alt, b.az, lat, flip, pole) || projEquatorial(raD, pole*decD, S.lst, flip);
    if (!p) continue;
    const below = b.alt <= 0;
    const rise = Math.min(1,b.alt / 2);
    const light = Math.max(0,Math.min(1,(sun.alt+6)/9));
    const op = below ? .64 : rise * (sp.isSun ? 1 : sp.isMoon ? 1-.35*light : planetOpacity(S,b));
    // Omit invisible sprites and their pointer targets together.
    if (!(op >= 0.035)) continue;
    const r = sp.r;
    const sprite = './sky/' + sp.name + '-3d.png';
    const tip = TP.tipBody(S, sp.name, N);
    if (below) tip.splice(1,0,lang==='bn'?'দিগন্তের নিচে · শুধু মানচিত্রে':'Below the horizon · chart position only');
    const hitR = Math.max(r + 6, 15);

    const spriteFlip = flip ? ' transform="translate(' + f(2*p[0]) + ' 0) scale(-1 1)"' : '';
    pl += '<g class="bd' + (below ? ' is-below' : '') + '" data-horizon="' + (below?'below':'above') + '"' + spriteFlip + ' data-body="' + sp.name + '" opacity="' + op.toFixed(2) + '"' + tipA(tip) + '>';
    pl += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(hitR) + '" fill="transparent"/>';
    if(below) pl+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r+3)}" fill="none" stroke="#b7cee5" stroke-dasharray="3 4" stroke-width="1.2"/>`;
    if (sp.isSun) {
      pl += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(r * 1.85) + '" fill="url(#' + u + 'sglow)"/>';
      pl += '<image href="' + sprite + '" x="' + f(p[0] - r) + '" y="' + f(p[1] - r) + '" width="' + f(r * 2) + '" height="' + f(r * 2) + '"/>';
    } else if (sp.isMoon) {
      const mClip = u + 'mclip';
      defs += '<clipPath id="' + mClip + '"><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(r) + '"/></clipPath>';
      pl += '<image href="' + sprite + '" x="' + f(p[0] - r) + '" y="' + f(p[1] - r) + '" width="' + f(r * 2) + '" height="' + f(r * 2) + '" clip-path="url(#' + mClip + ')"/>';
      const k = b.illum ?? 0.5;
      const rx = Math.abs(1 - 2 * k) * r;
      const waxing = b.east;
      const sweepDark = waxing ? 0 : 1;
      const sweepTerm = (k > 0.5) ? (waxing ? 1 : 0) : (waxing ? 0 : 1);
      const shadowD = 'M' + f(p[0]) + ',' + f(p[1] - r) + 'A' + f(r) + ',' + f(r) + ' 0 0 ' + sweepDark + ' ' + f(p[0]) + ',' + f(p[1] + r) + 'A' + f(rx) + ',' + f(r) + ' 0 0 ' + sweepTerm + ' ' + f(p[0]) + ',' + f(p[1] - r) + 'Z';
      pl += '<path d="' + shadowD + '" fill="#05080c" opacity="0.80" clip-path="url(#' + mClip + ')"/>';
      pl += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(r) + '" fill="none" stroke="#c8dcf0" stroke-opacity="0.45" stroke-width="1.2"/>';
    } else if (sp.isSaturn) {
      const w = r * 2.8, h = w * (271 / 680);
      pl += '<g transform="translate(' + f(p[0]) + ',' + f(p[1]) + ') rotate(-16)">';
      pl += '<image href="' + sprite + '" x="' + f(-w / 2) + '" y="' + f(-h / 2) + '" width="' + f(w) + '" height="' + f(h) + '"/>';
      pl += '</g>';
    } else {
      pl += '<image href="' + sprite + '" x="' + f(p[0] - r) + '" y="' + f(p[1] - r) + '" width="' + f(r * 2) + '" height="' + f(r * 2) + '"/>';
    }
    pl += '</g>';
  }

  // Crisp inner plate rim
  pl += '</g>';
  pl += '<circle cx="' + CX + '" cy="' + CY + '" r="' + RP + '" fill="none" stroke="' + T.rim + '" stroke-width="1.6" pointer-events="none"/>';

  defs += '</defs>';
  const innerSvg = defs + bezel + pl;
  const svg = o.inner
    ? innerSvg
    : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" shape-rendering="geometricPrecision" text-rendering="geometricPrecision">' + innerSvg + '</svg>';
  return { svg, starsXY, starVis };
}

/** Precompute per-pack helpers: HR lookup of the live star list and constellation centroids (J2000). */
export function prepare(S, D) {
  D.byHr = new Map(S.stars.map(x => [x.hr, x]));
  if (!D.cen) {
    D.cen = {};
    const linesObj = (D.lines && D.lines.lines) || D.lines || {};
    for (const [ab, segs] of Object.entries(linesObj)) {
      let x = 0, y = 0, z = 0;
      for (const pr of segs) {
        for (const h of pr) {
          const q = D.byHr.get(h);
          if (!q) continue;
          x += Math.cos(q.dec0 * RAD) * Math.cos(q.ra0 * RAD);
          y += Math.cos(q.dec0 * RAD) * Math.sin(q.ra0 * RAD);
          z += Math.sin(q.dec0 * RAD);
        }
      }
      D.cen[ab] = [norm(Math.atan2(y, x) / RAD), Math.atan2(z, Math.hypot(x, y)) / RAD];
    }
  }
  return D;
}
