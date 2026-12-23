/* v5.9.0 shared palette for the Sky Plate astrolabe, the Tiered-steps clock and the progress rosette.
   Every colour comes from the active theme through theme-contrast.js (astroPalette, mix, ensureContrast):
   text >= 4.5:1, marks >= 3:1 on every surface it can sit on. Prayer colours: blue Fard, green Sunnah, gold Nafl, red Voluntary.
   v5.9.0: light themes keep their own light outer 24-hour bezel and UI cards, while the inner sky plate uses a
   dedicated deep celestial palette (tinted subtly to harmonize with each light theme) so Milky Way, B–V star colours,
   planets, Sun/Moon, twilight, and horizon separation match the full clarity and detail of dark themes. */
import { astroPalette, ensureContrast, mix, contrast, hexToRgb, rgbToHex } from './theme-contrast.js';
export { mix, contrast, ensureContrast };
/** A translucent mark is composited over its background; `fg` at opacity `a` over `bg`. */
export function over(fg, bg, a) { if (a >= 1) return fg; const p = hexToRgb(fg), q = hexToRgb(bg); return rgbToHex(p.map((v, i) => v * a + q[i] * (1 - a))); }
/** Lowest opacity >= `base` (step .005) at which `colour` reaches `ratio`:1 over every surface, as drawn. */
export function markOpacity(colour, surfaces, base, ratio = 3.05) {
  for (let a = base; a < 0.9999; a += 0.005) if (surfaces.every(s => contrast(over(colour, s, a), s) >= ratio)) return Math.round(a * 1000) / 1000;
  return 1;
}
export const APP_THEMES = [
  ['Obsidian', 'dark', '#000000', '#131416', '#e5e7eb'],
  ['Midnight', 'dark', '#040d26', '#101f44', '#65afff'],
  ['Evergreen', 'dark', '#091a15', '#142f24', '#86e5b1'],
  ['Imperial', 'dark', '#190d31', '#321951', '#d3a4ff'],
  ['Burgundy', 'dark', '#280e1c', '#401f2a', '#ffb4a4'],
  ['Carbon', 'dark', '#181819', '#282829', '#ff9d50'],
  ['Arabian Night', 'dark', '#211609', '#382714', '#edc875'],
  ['Abyss', 'dark', '#011c24', '#07313b', '#5ee8e0'],
  ['Eclipse', 'dark', '#1b0712', '#370e20', '#ff7894'],
  ['Graphite', 'dark', '#1c2531', '#2c3848', '#afdaf3'],
  ['Porcelain', 'light', '#f2f6f4', '#ffffff', '#006548'],
  ['Parchment', 'light', '#f5e9d1', '#fff7e8', '#714313'],
  ['Glacier', 'light', '#dfedff', '#f5faff', '#174ab4'],
  ['Sakura', 'light', '#ffe5ee', '#fff7f9', '#9c1851'],
  ['Lavender', 'light', '#ede6ff', '#faf7ff', '#6425a8'],
  ['Sage', 'light', '#e0ecd7', '#f5f9ef', '#345f24'],
  ['Sandstone', 'light', '#f4dfcf', '#fff4ed', '#993c21'],
  ['Lagoon', 'light', '#d6f3f1', '#effdfb', '#006462'],
  ['Platinum', 'light', '#e3e7ed', '#f8f9fb', '#354252'],
  ['Sunrise', 'light', '#ffe6cc', '#fff8ee', '#a33a03'],
];
export const THEME_BN = { dark: 'গাঢ়', light: 'হালকা',
  'Obsidian': 'অবসিডিয়ান',
  'Midnight': 'মধ্যরাত',
  'Evergreen': 'চিরসবুজ',
  'Imperial': 'রাজকীয়',
  'Burgundy': 'বার্গান্ডি',
  'Carbon': 'কার্বন',
  'Arabian Night': 'আরব্য রজনী',
  'Abyss': 'অতল',
  'Eclipse': 'গ্রহণ',
  'Graphite': 'গ্রাফাইট',
  'Porcelain': 'চীনামাটি',
  'Parchment': 'পার্চমেন্ট',
  'Glacier': 'হিমবাহ',
  'Sakura': 'সাকুরা',
  'Lavender': 'ল্যাভেন্ডার',
  'Sage': 'সেজ',
  'Sandstone': 'বেলেপাথর',
  'Lagoon': 'লেগুন',
  'Platinum': 'প্লাটিনাম',
  'Sunrise': 'সূর্যোদয়',
};
/* B−V -> physical star hue (blackbody-like ramp, our own table) */
const BV = [[-0.3, '#9bb0ff'], [0, '#cad8ff'], [0.3, '#f6f6ff'], [0.6, '#fff1df'], [0.9, '#ffd6a0'], [1.3, '#ffb469'], [1.8, '#ff9147']];
export function bvHue(bv) { if (bv == null || isNaN(bv)) return '#f6f6ff'; if (bv <= BV[0][0]) return BV[0][1]; for (let i = 1; i < BV.length; i++) if (bv <= BV[i][0]) return mix(BV[i - 1][1], BV[i][1], (bv - BV[i - 1][0]) / (BV[i][0] - BV[i - 1][0])); return BV[BV.length - 1][1]; }
export function palette(name, skyN = 0.5) {
  const th = Array.isArray(name) ? name : (APP_THEMES.find(t => t[0].toLowerCase() === String(name).toLowerCase()) || APP_THEMES[0]);
  const [tname, mode, bg, surface, accentRaw] = th; const dark = mode === 'dark'; const a = astroPalette(th);
  /* Inner sky plate surfaces: deep celestial sky on EVERY theme (light themes subtly tinted by their theme accent
     while keeping the outer 24h bezel, ticks, numerals and cards in the light theme's own light palette). */
  const skyNightZen = dark ? a.skyNightZen : mix('#0b1423', accentRaw, 0.10);
  const skyNightHor = dark ? a.skyNightHor : mix('#1a2a40', accentRaw, 0.12);
  const skyDayZen = dark ? a.skyDayZen : mix('#1d4b75', accentRaw, 0.10);
  const skyDayHor = dark ? a.skyDayHor : mix('#336791', accentRaw, 0.10);
  const ground = dark ? a.ground : mix('#080d14', accentRaw, 0.08);
  const skyZen = mix(skyNightZen, skyDayZen, skyN), skyHor = mix(skyNightHor, skyDayHor, skyN);
  const plate = [skyNightZen, skyNightHor, skyDayZen, skyDayHor, ground, skyZen, skyHor];
  const bezel = [a.face, a.band, bg];
  const surfaces = dark ? [...plate, ...bezel] : bezel;
  const mark = c => ensureContrast(c, plate, 3.05);
  const word = c => ensureContrast(c, surfaces, 4.5);
  const plateWord = c => ensureContrast(c, plate, 4.5);
  const body = dark
    ? { sun: a.sun, moon: a.moon, mercury: a.mercury, venus: a.venus, mars: a.mars, jupiter: a.jupiter, saturn: a.saturn }
    : {
        sun: mark('#f5cf72'),
        moon: mark('#e8eef5'),
        mercury: mark('#d7dbe2'),
        venus: mark('#f3e8ba'),
        mars: mark('#ef8665'),
        jupiter: mark('#e0b384'),
        saturn: mark('#decb90')
      };
  const bodyText = Object.fromEntries(Object.entries(body).map(([k, v]) => [k, ensureContrast(v, bezel, 4.5)]));
  const starBase = dark ? a.star : ensureContrast('#f2f6fb', plate, 3.2);
  /* Full luminous B−V star tinting on EVERY theme (since the inner sky plate is deep-sky in both dark and light themes) */
  const starTint = (bv, s) => mark(mix(starBase, bvHue(bv), s));
  const clockFace = dark ? mix(bg, surface, .35) : mix(surface, bg, .25);
  const ringSurf = [a.band, bg, clockFace, a.face];
  const pbase = dark ? { fard: '#5b9cf5', sunnah: '#45c07a', nafl: '#e9c03a', vol: '#ef6a62' } : { fard: '#1f5fd0', sunnah: '#18834a', nafl: '#9a7400', vol: '#bf2f28' };
  const pr = Object.fromEntries(Object.entries(pbase).map(([k, v]) => [k, ensureContrast(mix(v, accentRaw, .08), ringSurf, 3.2)]));
  const prText = Object.fromEntries(Object.entries(pr).map(([k, v]) => [k, ensureContrast(v, [a.face, bg, surface], 4.5)]));
  const plateCon = dark ? a.con : ensureContrast(mix('#9fb8d4', accentRaw, 0.14), plate, 3.05);
  const plateHorizon = dark ? a.horizon : ensureContrast(mix('#c8d9e8', accentRaw, 0.18), plate, 3.05);
  const plateTw = dark ? a.twilight : ensureContrast('#e2be74', plate, 3.05);
  const plateGrid = dark ? a.grid : ensureContrast('#8fa8c2', plate, 3.05);
  const plateLine = dark ? a.gridFine : ensureContrast('#8aa0b8', plate, 3.05);
  const plateAccent = mark(dark ? accentRaw : mix('#98c8f5', accentRaw, 0.35));
  const bezelAccentMark = ensureContrast(accentRaw, bezel, 3.05);
  const plateMute = plateWord(dark ? a.muted : '#c9d7e6');
  const lineSurfaces = plate;
  const conOp = markOpacity(plateCon, lineSurfaces, 0.5, 3.05);
  const eclOp = markOpacity(plateAccent, lineSurfaces, 0.55, 3.05);
  return {
    pr, prText, clockFace, conOp, eclOp, name: tname, bn: THEME_BN[tname], mode, dark, accentRaw,
    bg, surface, face: a.face, band: a.band, ground, skyZen, skyHor, skyNightZen,
    ink: word(a.text), mute: word(a.muted), accent: word(a.accentText),
    accentMark: plateAccent, bezelAccentMark, plateMute,
    rim: ensureContrast(a.rim, bezel, 3.05), core: a.core,
    tick: ensureContrast(a.tick, [clockFace, ...bezel], 3.05),
    tickMinor: ensureContrast(a.tickMinor, [clockFace, ...bezel], 3.05),
    line: plateLine, grid: plateGrid, horizon: plateHorizon, tw: plateTw, twText: a.goldText,
    star: starBase, con: plateCon, moonLit: '#f7f1e4', moonDark: '#1a2433',
    tip: a.face, tipLine: a.rim, tipInk: ensureContrast(a.text, [a.face], 4.5), tipMute: ensureContrast(a.muted, [a.face], 4.5),
    body, bodyText, starTint, plateSurfaces: plate, bezelSurfaces: bezel, surfaces
  };
}
/** WCAG audit: every text token over every surface it can sit on (night and day sky, bezel and cards) */
export function audit(name) {
  const out = {};
  for (const sk of [0, .5, 1]) {
    const P = palette(name, sk);
    const pairs = [
      ['label.ink', P.ink, P.bezelSurfaces],
      ['label.mute', P.mute, P.bezelSurfaces],
      ['label.accent', P.accent, P.bezelSurfaces],
      ['plate.mute', P.plateMute, P.plateSurfaces],
      ['card.title', P.tipInk, [P.tip]],
      ['card.text', P.tipMute, [P.tip]],
      ...Object.entries(P.bodyText).map(([k, v]) => ['body.' + k, v, P.bezelSurfaces])
    ];
    for (const [k, v, S] of pairs) { const m = Math.min(...S.map(s => contrast(v, s))); out[k] = Math.min(out[k] ?? 99, m); }
    for (const [k, v] of Object.entries(P.pr)) { out['ring.' + k] = Math.min(out['ring.' + k] ?? 99, contrast(v, P.clockFace), contrast(v, P.bg), contrast(v, P.face)); }
    for (const [k, v] of Object.entries(P.prText)) out['card.' + k] = Math.min(out['card.' + k] ?? 99, contrast(v, P.tip));
    for (const [k, v] of [['mark.tick', P.tick], ['mark.rim', P.rim]]) out[k] = Math.min(out[k] ?? 99, contrast(v, P.clockFace), contrast(v, P.bg), contrast(v, P.face));
    for (const [k, v] of [['mark.star', P.star], ['mark.horizon', P.horizon], ['mark.accent', P.accentMark], ['mark.con', P.con]]) { const m = Math.min(...P.plateSurfaces.map(s => contrast(v, s))); out[k] = Math.min(out[k] ?? 99, m); }
  }
  return out;
}

/** Progress rosette colours for a theme tuple [name, mode, bg, surface, accent]: one exact colour per prayer class,
    marks >= 3:1 and words >= 4.5:1 against the page and the card. */
export function rosetteColours(theme) {
  const P = palette(theme, 0.2);
  const [, , bg, surface] = Array.isArray(theme) ? theme : [null, null, P.bg, P.surface];
  /* the rosette also sits on the tinted progress and weekly panels (accent 3-4% into the surface) and the Friday
     day cell (good 9% into the page background) */
  const accent = Array.isArray(theme) ? theme[4] : P.accentRaw, good = P.dark ? '#5dbb83' : '#27854f';
  const on = [bg, surface, mix(surface, accent, 0.04), mix(surface, accent, 0.03), mix(bg, good, 0.09)];
  const fard = ensureContrast(P.pr.fard, on, 3), sunnah = ensureContrast(P.pr.sunnah, on, 3), nafl = ensureContrast(P.pr.nafl, on, 3), vol = ensureContrast(P.pr.vol, on, 3);
  return {
    fard, sunnah, nafl, vol,
    blank: ensureContrast(mix(bg, P.ink, P.dark ? 0.42 : 0.38), on, 3.05),
    ink: ensureContrast(P.ink, on, 4.5),
    volText: ensureContrast(vol, on, 4.5),
    sub: ensureContrast(P.mute, on, 4.6),
    onFard: ensureContrast('#ffffff', [fard], 4.5)
  };
}
