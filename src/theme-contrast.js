/* v4.1.0: colour helpers so the clock, the astrolabe and the weather card follow the theme and stay readable:
   text >= 4.5:1 and marks >= 3:1 against what they sit on (WCAG 2 relative luminance). Pure, unit-tested. */

export function hexToRgb(hex) {
  const h = String(hex).trim().replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
export function luminance(hex) {
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** a mixed toward b by t (0..1) */
export function mix(a, b, t) {
  const p = hexToRgb(a), q = hexToRgb(b);
  return rgbToHex(p.map((v, i) => v + (q[i] - v) * t));
}
/** The colour closest to `fg` (same hue family) that reaches `ratio` against every background in `bgs`. */
export function ensureContrast(fg, bgs, ratio) {
  const list = Array.isArray(bgs) ? bgs : [bgs];
  const ok = c => list.every(bg => contrast(c, bg) >= ratio);
  if (ok(fg)) return fg;
  const darkBg = list.reduce((s, bg) => s + luminance(bg), 0) / list.length < 0.18;
  const target = darkBg ? '#ffffff' : '#000000';
  for (let t = 0.04; t <= 1.0001; t += 0.04) {
    const c = mix(fg, target, Math.min(1, t));
    if (ok(c)) return c;
  }
  return target;
}

/** Clock palette for one theme: [name, mode, bg, surface, accent] as in app.js THEMES. */
export function clockPalette(theme) {
  const [, mode, bg, surface, accent] = theme;
  const dark = mode === 'dark';
  const text = dark ? '#f0f3ef' : '#202823';
  const muted = dark ? '#9daaa6' : '#6f7c74';
  const gold = dark ? '#c8a86a' : '#a78240';
  const face = dark ? mix(bg, surface, 0.5) : mix(surface, '#ffffff', 0.55);
  const rim = dark ? surface : mix(surface, '#ffffff', 0.25);
  const card = surface;
  const marks = [face];
  const words = [face, card, rim];
  return {
    face, rim,
    track: dark ? mix(face, accent, 0.2) : mix(face, text, 0.12),
    tick: ensureContrast(text, marks, 3),
    tickMinor: ensureContrast(muted, marks, 3),
    hour: ensureContrast(dark ? mix(accent, face, 0.18) : mix(accent, text, 0.15), marks, 3),
    minute: ensureContrast(text, marks, 3),
    second: ensureContrast(accent, marks, 3),
    night: ensureContrast(dark ? mix('#4f78a3', accent, 0.2) : mix('#2a4a6a', accent, 0.15), marks, 3),
    day: ensureContrast(gold, marks, 3),
    red: ensureContrast(dark ? '#e0605f' : '#b3261e', marks, 3),
    dot: ensureContrast(text, marks, 3),
    vol: ensureContrast(muted, marks, 3),
    next: ensureContrast(accent, marks, 3),
    text: ensureContrast(text, words, 4.5),
    muted: ensureContrast(muted, words, 4.5),
    label: ensureContrast(muted, words, 4.5),
    labelNext: ensureContrast(accent, words, 4.5),
    labelRed: ensureContrast(dark ? '#ef7b7a' : '#a3201a', words, 4.5),
    /* Outer lip of the dial. It is a stroke, not a surface words sit on, so it can be
       dark on a light theme and light on a dark one — the same job as the astrolabe rim. */
    edge: ensureContrast(dark ? '#e4ebf2' : '#1a2420', [face, bg, surface], 3)
  };
}

/* v4.1.0: astrolabe (sky display) colours for a theme. Every sky colour stays on the theme's side (dark themes keep a dark
   sky, light themes a light one), so marks reach 3:1 and words 4.5:1 against all of them, day or night. Words on the sky
   also carry a halo in the face colour. */
export function astroPalette(theme) {
  const [, mode, bg, surface, accent] = theme;
  const dark = mode === 'dark';
  const text = dark ? '#f0f3ef' : '#202823';
  const muted = dark ? '#a3b0ab' : '#5f6b64';
  const gold = dark ? '#d8b56c' : '#94701f';
  const silver = dark ? '#d5dde4' : '#4e5b66';
  const face = dark ? mix(bg, surface, 0.55) : mix(surface, '#ffffff', 0.5);
  const band = dark ? mix(face, accent, 0.07) : mix(face, accent, 0.06);
  const skyNightZen = dark ? mix(bg, '#06101a', 0.55) : mix(surface, '#b8c8da', 0.75);
  const skyNightHor = dark ? mix(bg, '#1d2c3a', 0.6) : mix(surface, '#cdd9e6', 0.7);
  const skyDayZen = dark ? mix(bg, '#2c5577', 0.6) : mix(surface, '#d6e6f5', 0.85);
  const skyDayHor = dark ? mix(bg, '#4b5a52', 0.5) : mix(surface, '#efe4cc', 0.8);
  const ground = dark ? mix(bg, '#000000', 0.35) : mix(surface, '#aab5ad', 0.45);
  const skies = [skyNightZen, skyNightHor, skyDayZen, skyDayHor, ground];
  const plate = [...skies, face];
  const rings = [face, band];
  const all = [...plate, band];
  return {
    face, band, ground, skyNightZen, skyNightHor, skyDayZen, skyDayHor,
    rim: ensureContrast(dark ? mix(accent, text, 0.3) : mix(accent, text, 0.35), rings, 3),
    core: ensureContrast(dark ? mix(accent, text, 0.35) : mix(accent, text, 0.3), all, 3),
    tick: ensureContrast(text, rings, 3),
    tickMinor: ensureContrast(muted, rings, 3),
    grid: ensureContrast(dark ? mix(accent, bg, 0.35) : mix(accent, surface, 0.25), plate, 3),
    gridFine: ensureContrast(dark ? mix(accent, bg, 0.5) : mix(accent, surface, 0.4), plate, 3),
    horizon: ensureContrast(dark ? mix(accent, text, 0.5) : mix(accent, text, 0.45), plate, 3),
    twilight: ensureContrast(gold, plate, 3),
    con: ensureContrast(dark ? mix(silver, accent, 0.45) : mix(silver, accent, 0.35), plate, 3),
    star: ensureContrast(text, plate, 3),
    sun: ensureContrast(gold, all, 3),
    moon: ensureContrast(silver, all, 3),
    /* Unlit limb is a dark disc in every theme, so a new moon is not a pale full moon.
       The lit limb is the bright side and is drawn as the calculated phase, turned toward the sun. */
    moonShade: dark ? '#1a2433' : '#243044',
    moonLit: '#f7f1e4',
    venus: ensureContrast(dark ? '#f1e7b8' : '#8a6a12', plate, 3),
    mercury: ensureContrast(dark ? '#d7dbe2' : '#3e4a55', plate, 3),
    mars: ensureContrast(dark ? '#e8805f' : '#b23a1f', plate, 3),
    jupiter: ensureContrast(dark ? '#dcae80' : '#8a5a2a', plate, 3),
    saturn: ensureContrast(dark ? '#d8c58a' : '#7a6a22', plate, 3),
    gaugeTrack: dark ? mix(band, text, 0.14) : mix(band, text, 0.12),
    text: ensureContrast(text, all, 4.5),
    muted: ensureContrast(muted, all, 4.5),
    goldText: ensureContrast(gold, all, 4.5),
    silverText: ensureContrast(silver, all, 4.5),
    accentText: ensureContrast(accent, all, 4.5),
    halo: face
  };
}
