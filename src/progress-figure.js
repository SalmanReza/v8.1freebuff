/* Today's progress figure.
   v5.10.0 — Updated Design 2: Watch-Complication Concentric Tracks.
   Four concentric rounded-cap tracks around the Fard centre disc (inner to outer):
     1. Fard (blue)      — 5 obligatory prayers (Fajr, Dhuhr, Asr, Maghrib, Isha)
     2. Sunnah (green)   — SUNNAH_SLOTS from prayer-layers.js
     3. Nafl (gold)      — NAFL_SLOTS from prayer-layers.js
     4. Voluntary (red)  — 5 daily voluntary prayers (Duha, Awwabin, Witr, Tahajjud, Qiyam al-Layl)
   On Tarawih / Eid days a 5th Seasonal ring (red) is added and all 5 tracks scale to the exact same outer diameter.
   Strictly ONE colour per category per theme (--pf-fard, --pf-sunnah, --pf-nafl, --pf-vol; no extra shades or outlines).
   Unfinished slots are matching rounded-cap pills (--pf-slot); completed layers fuse into one unbroken solid ring.
   Centre: Fard count numeral (tabular / Bangla digits) + 5 symmetrical pips at 72° intervals.
   At 5/5 Fard, centre switches to a solid Fard-blue disc with 5 (৫) and 5 white pips. No Arabic reward text inside.
   Pure helpers, no DOM. */
import { SUNNAH_SLOTS, NAFL_SLOTS } from './prayer-layers.js';

export const LAYER_ORDER = Object.freeze(['fard', 'sunnah', 'nafl', 'voluntary', 'seasonal']);
export const VIEWBOX = 300;
export const CENTER = 150;
export const OUTER_EDGE = 128.75;
export const WAQTS = Object.freeze(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
export const VOL_SLOTS = Object.freeze([
  { key: 'duha', en: 'Duha', bn: 'দুহা' },
  { key: 'awwabin', en: 'Awwabin', bn: 'আওয়াবিন' },
  { key: 'witr', en: 'Witr', bn: 'বিতর' },
  { key: 'tahajjud', en: 'Tahajjud', bn: 'তাহাজ্জুদ' },
  { key: 'qiyam', en: 'Qiyam al-Layl', bn: 'কিয়ামুল লাইল' }
]);

// Retained for backwards-compatible exports
export const PETALS = Object.freeze([
  ['waqt', 'fajr'],
  ['vol', 'duha'],
  ['waqt', 'dhuhr'],
  ['waqt', 'asr'],
  ['waqt', 'maghrib'],
  ['vol', 'awwabin'],
  ['waqt', 'isha'],
  ['vol', 'qiyam']
]);
export const PETAL_PITCH = 45;
export const PETAL_HALF_WIDTH = 17.5;

const NAMES = {
  fajr: ['Fajr', 'ফজর'], dhuhr: ['Dhuhr', 'যোহর'], asr: ['Asr', 'আসর'], maghrib: ['Maghrib', 'মাগরিব'], isha: ['Isha', 'ইশা'],
  duha: ['Duha', 'দুহা'], awwabin: ['Awwabin', 'আওয়াবিন'], qiyam: ['Qiyam al-Layl', 'কিয়ামুল লাইল'],
  qiyamSub: ['Witr · Tahajjud', 'বিতর · তাহাজ্জুদ'], witr: ['Witr', 'বিতর'], tahajjud: ['Tahajjud', 'তাহাজ্জুদ'],
  fard: ['Fard', 'ফরজ'], sunnah: ['Sunnah', 'সুন্নাত'], nafl: ['Nafl', 'নফল'], voluntary: ['Voluntary', 'ঐচ্ছিক'],
  seasonal: ['Date-specific', 'বিশেষ দিন'], tarawih: ['Tarawih', 'তারাবিহ'], eid_prayer: ['Eid prayer', 'ঈদের নামাজ'],
  done: ['Done', 'হয়েছে'], open: ['Not yet', 'এখনো হয়নি'], complete: ['Complete', 'সম্পন্ন'],
  before: ['before', 'আগে'], after: ['after', 'পরে'], rakahs: ['rak‘ahs', 'রাকাত']
};

export const petalName = (key, lang = 'en') => (NAMES[key] || [key, key])[lang === 'bn' ? 1 : 0];
const BN = '০১২৩৪৫৬৭৮৯';
export const localDigits = (value, lang = 'en') => (lang === 'bn' ? String(value).replace(/[0-9]/g, d => BN[d]) : String(value));
const RAD = Math.PI / 180;
const f = n => Number(n.toFixed(2));
const P = (deg, r) => [CENTER + r * Math.sin(deg * RAD), CENTER - r * Math.cos(deg * RAD)];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Annular sector helper (kept for compatibility). */
export function annularSector(r0, r1, a0, a1) {
  const big = a1 - a0 > 180 ? 1 : 0;
  const A = P(a0, r1), B = P(a1, r1), C = P(a1, r0), D = P(a0, r0);
  return 'M' + f(A[0]) + ',' + f(A[1]) + 'A' + f(r1) + ',' + f(r1) + ' 0 ' + big + ' 1 ' + f(B[0]) + ',' + f(B[1]) + 'L' + f(C[0]) + ',' + f(C[1]) + 'A' + f(r0) + ',' + f(r0) + ' 0 ' + big + ' 0 ' + f(D[0]) + ',' + f(D[1]) + 'Z';
}

/** Rounded-cap circular arc path from a0 to a1 degrees (clockwise from 12 o'clock) at radius r. */
export function trackArc(r, a0, a1) {
  const span = a1 - a0;
  const big = span > 180 ? 1 : 0;
  const A = P(a0, r), B = P(a1, r);
  return 'M' + f(A[0]) + ',' + f(A[1]) + 'A' + f(r) + ',' + f(r) + ' 0 ' + big + ' 1 ' + f(B[0]) + ',' + f(B[1]);
}

export const sunnahSlotsOf = waqt => SUNNAH_SLOTS.filter(s => s.prayer === waqt).map(s => s.key);
export const naflSlotsOf = waqt => NAFL_SLOTS.filter(s => s.prayer === waqt).map(s => s.key);

const asLayer = value => ({ done: Math.max(0, Math.floor(Number(value?.done) || 0)), total: Math.max(0, Math.floor(Number(value?.total) || 0)) });

/**
 * Good Job = all five Fard. Great Job / Alhamdulillah = every layer present that day is complete.
 */
export function progressSummary({ fard, sunnah, nafl, voluntary, seasonal } = {}) {
  const L = { fard: asLayer(fard), sunnah: asLayer(sunnah), nafl: asLayer(nafl), voluntary: asLayer(voluntary), seasonal: asLayer(seasonal) };
  const complete = {};
  for (const key of LAYER_ORDER) complete[key] = L[key].total > 0 && L[key].done >= L[key].total;
  const hasSeasonal = L.seasonal.total > 0;
  const fardDisc = L.fard.total === 5 && complete.fard;
  const reward = fardDisc && complete.sunnah && complete.nafl && complete.voluntary && (!hasSeasonal || complete.seasonal);
  return { layers: L, complete, hasSeasonal, fardDisc, good: fardDisc, great: reward, reward };
}

export const REWARD_TEXT = 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ';

function slotMeta(slot, cat, lang) {
  const bn = lang === 'bn';
  const waqtLabel = petalName(slot.prayer, lang);
  const catLabel = petalName(cat, lang);
  const pos = slot.key.includes('Before') ? petalName('before', lang) : slot.key.includes('After') ? petalName('after', lang) : '';
  const head = waqtLabel + ' · ' + catLabel + (pos ? ' (' + pos + ')' : '');
  const rk = slot.rakahs ? ' (' + localDigits(slot.rakahs, lang) + ' ' + petalName('rakahs', lang) + ')' : '';
  return { head, rk };
}

/** Build the concentric track model from the day's layer flags. */
export function tracksModel(flags = {}, options = {}) {
  const list = key => (Array.isArray(flags[key]) ? flags[key].map(Boolean) : []);
  const fardArr = list('fard');
  const sunnahArr = list('sunnah');
  const naflArr = list('nafl');
  const volArr = list('voluntary');
  const seasonalArr = list('seasonal');
  const vol = flags.vol || null;
  const seasonalKeys = Array.isArray(options.seasonalKeys) ? options.seasonalKeys : [];

  const fardSlots = WAQTS.map((w, i) => ({ key: w, prayer: w, done: !!fardArr[i] }));
  const sunnahSlots = SUNNAH_SLOTS.map((s, i) => ({ key: s.key, prayer: s.prayer, rakahs: s.rakahs, done: !!sunnahArr[i] }));
  const naflSlots = NAFL_SLOTS.map((s, i) => ({ key: s.key, prayer: s.prayer, rakahs: s.rakahs, done: !!naflArr[i] }));
  const volSlots = VOL_SLOTS.map((s, i) => {
    let done = false;
    if (vol) done = s.key === 'duha' ? !!(vol.duha || vol.ishraq) : !!vol[s.key];
    else done = !!volArr[i];
    return { key: s.key, en: s.en, bn: s.bn, done };
  });

  const tracks = [
    { cat: 'fard', slots: fardSlots },
    { cat: 'sunnah', slots: sunnahSlots },
    { cat: 'nafl', slots: naflSlots },
    { cat: 'voluntary', slots: volSlots }
  ];
  if (seasonalArr.length) {
    tracks.push({
      cat: 'seasonal',
      colorCat: 'voluntary',
      slots: seasonalArr.map((done, i) => ({ key: seasonalKeys[i] || 'seasonal', done: !!done }))
    });
  }
  for (const t of tracks) {
    t.done = t.slots.filter(s => s.done).length;
    t.total = t.slots.length;
    t.complete = t.total > 0 && t.done === t.total;
  }
  const fardDone = fardSlots.filter(s => s.done).length;
  return {
    tracks,
    fard: fardSlots.map(s => s.done),
    fardDone,
    fardAll: fardSlots.length === 5 && fardDone === 5,
    seasonal: seasonalArr,
    hasSeasonal: seasonalArr.length > 0
  };
}

/** Backwards-compatible model alias. */
export function rosetteModel(flags = {}, options = {}) {
  const tm = tracksModel(flags, options);
  const petals = PETALS.map(([type, key]) => {
    if (type === 'waqt') {
      const wi = WAQTS.indexOf(key);
      const bands = [{ cat: 'fard', cells: [{ key: 'fard', done: !!tm.fard[wi] }] }];
      const sSlots = tm.tracks[1].slots.filter(s => s.prayer === key);
      if (sSlots.length) bands.push({ cat: 'sunnah', cells: sSlots.map(s => ({ key: s.key, done: s.done })) });
      const nSlots = tm.tracks[2].slots.filter(s => s.prayer === key);
      if (nSlots.length) bands.push({ cat: 'nafl', cells: nSlots.map(s => ({ key: s.key, done: s.done })) });
      return { type, key, bands };
    }
    const vMap = Object.fromEntries(tm.tracks[3].slots.map(s => [s.key, s.done]));
    if (key === 'qiyam') return { type, key, bands: [
      { cat: 'voluntary', cells: [{ key: 'witr', done: !!vMap.witr }] },
      { cat: 'voluntary', cells: [{ key: 'tahajjud', done: !!vMap.tahajjud }] },
      { cat: 'voluntary', cells: [{ key: 'qiyam', done: !!vMap.qiyam }] }
    ] };
    return { type, key, bands: [{ cat: 'voluntary', cells: [{ key, done: !!vMap[key] }], whole: true }] };
  });
  return { petals, fardDone: tm.fardDone, fardAll: tm.fardAll, fard: tm.fard, seasonal: tm.seasonal, tracks: tm.tracks };
}

/**
 * Geometry for 4 or 5 concentric tracks, keeping the exact same outer diameter OUTER_EDGE.
 */
export function tracksGeometry(hasSeasonal = false, mini = false) {
  if (hasSeasonal) {
    const w = mini ? 10.8 : 9.6;
    return {
      rDisc: mini ? 42 : 43,
      rPip: mini ? 31.5 : 32.5,
      w,
      radii: [56, 73, 90, 107, OUTER_EDGE - w / 2]
    };
  }
  const w = mini ? 15.2 : 13.5;
  return {
    rDisc: mini ? 45 : 46,
    rPip: mini ? 34 : 35,
    w,
    radii: [62, 82, 102, OUTER_EDGE - w / 2]
  };
}

function slotTooltip(track, slot, lang) {
  const status = petalName(slot.done ? 'done' : 'open', lang);
  if (track.cat === 'fard') {
    const head = petalName(slot.prayer, lang) + ' · ' + petalName('fard', lang);
    return [head, status];
  }
  if (track.cat === 'sunnah' || track.cat === 'nafl') {
    const { head, rk } = slotMeta(slot, track.cat, lang);
    return [head, status + rk];
  }
  if (track.cat === 'voluntary') {
    const name = lang === 'bn' ? (slot.bn || petalName(slot.key, lang)) : (slot.en || petalName(slot.key, lang));
    return [name + ' · ' + petalName('voluntary', lang), status];
  }
  const sName = petalName(slot.key, lang);
  return [sName, status];
}

/**
 * Build the SVG markup for Updated Design 2 — Watch-Complication Concentric Tracks.
 * @param {object} flags {fard:boolean[5], sunnah:boolean[], nafl:boolean[], vol:{duha,awwabin,witr,tahajjud,qiyam}, voluntary?:boolean[], seasonal?:boolean[]}
 * @param {object} options {mini, lang, seasonalKeys}
 */
export function figureSvg(flags = {}, options = {}) {
  const { mini = false } = options;
  const lang = options.lang === 'bn' ? 'bn' : 'en';
  const M = tracksModel(flags, options);
  const geo = tracksGeometry(M.hasSeasonal, mini);
  const parts = [];

  M.tracks.forEach((track, ti) => {
    const r = geo.radii[ti];
    const w = geo.w;
    const colorCat = track.colorCat || track.cat;
    const n = track.slots.length;
    if (!n) return;

    if (track.complete) {
      const tipLines = [
        petalName(track.cat, lang) + ' · ' + localDigits(track.done + '/' + track.total, lang),
        petalName('complete', lang)
      ];
      const tipStr = esc(tipLines.join('\n'));
      const titleStr = esc(tipLines.join(' — '));
      parts.push(
        '<g class="pft-track pft-closed" data-layer="' + track.cat + '" data-complete="1">' +
        '<circle class="pft-arc pft-done pfr-' + colorCat + ' done" cx="' + CENTER + '" cy="' + CENTER + '" r="' + f(r) + '" fill="none" stroke-width="' + f(w) + '"' + (mini ? '' : ' data-tip="' + tipStr + '"') + '>' +
        '<title>' + titleStr + '</title></circle></g>'
      );
      return;
    }

    const span = 360 / n;
    // Uniform pill gap wider than both semicircular caps so adjacent rounded pills never touch
    const capDeg = (w / r) * (180 / Math.PI);
    const gapDeg = n === 1 ? Math.max(12, capDeg * 1.4) : Math.min(span * 0.42, Math.max(capDeg * 1.45, 7.5));
    const halfGap = gapDeg / 2;

    let segs = '';
    track.slots.forEach((slot, si) => {
      const a0 = si * span + halfGap;
      const a1 = (si + 1) * span - halfGap;
      if (a1 <= a0) return;
      const d = trackArc(r, a0, a1);
      const tipLines = slotTooltip(track, slot, lang);
      const tipAttr = mini ? '' : ' data-tip="' + esc(tipLines.join('\n')) + '"';
      const titleTag = '<title>' + esc(tipLines.join(' — ')) + '</title>';
      const cls = slot.done
        ? 'pft-arc pft-done pfr-' + colorCat + ' done'
        : 'pft-arc pft-slot';
      segs += '<path class="' + cls + '" data-slot="' + esc(slot.key) + '" d="' + d + '" fill="none" stroke-width="' + f(w) + '" stroke-linecap="round"' + tipAttr + '>' + titleTag + '</path>';
    });
    parts.push('<g class="pft-track" data-layer="' + track.cat + '">' + segs + '</g>');
  });

  // Centre: Fard count numeral + 5 symmetrical pips at 72° intervals (36°, 108°, 180°, 252°, 324°)
  const rc = geo.rDisc;
  let centre = '<g class="pft-centre">';
  if (M.fardAll) {
    centre += '<circle class="pfr-disc" cx="' + CENTER + '" cy="' + CENTER + '" r="' + f(rc) + '"/>';
  } else {
    centre += '<circle class="pfr-ring" cx="' + CENTER + '" cy="' + CENTER + '" r="' + f(rc) + '"/>';
  }
  const pipAngles = [36, 108, 180, 252, 324];
  const pipDoneR = mini ? 2.6 : 3.2;
  const pipOpenR = mini ? 2.2 : 2.7;
  WAQTS.forEach((w, i) => {
    const [px, py] = P(pipAngles[i], geo.rPip);
    const done = !!M.fard[i];
    centre += '<circle class="pfr-pip' + (done ? ' done' : '') + '" cx="' + f(px) + '" cy="' + f(py) + '" r="' + f(done ? pipDoneR : pipOpenR) + '"/>';
  });
  const countFs = mini ? 26 : 31;
  centre += '<text class="pfr-count" x="' + CENTER + '" y="' + CENTER + '" font-size="' + countFs + '" font-weight="750" text-anchor="middle" dominant-baseline="central">' + localDigits(M.fardDone, lang) + '</text>';
  centre += '</g>';

  const cls = 'pf pf-rosette pf-tracks' + (mini ? ' pf-mini' : '') + (M.fardAll ? ' fard-disc' : '') + (M.hasSeasonal ? ' has-seasonal' : '');
  return '<svg class="' + cls + '" viewBox="0 0 ' + VIEWBOX + ' ' + VIEWBOX + '" aria-hidden="true" focusable="false" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" data-lang="' + lang + '">' + parts.join('') + centre + '</svg>';
}

/** The figure is rebuilt only when the day, a cell, the seasonal layer or the language changes. */
export function figureKey(day, flags = {}, options = {}) {
  const bits = ['fard', 'sunnah', 'nafl', 'voluntary', 'seasonal'].map(layer => (Array.isArray(flags[layer]) ? flags[layer].map(v => (v ? 1 : 0)).join('') : '-'));
  const vol = flags.vol ? ['duha', 'awwabin', 'witr', 'tahajjud', 'qiyam'].map(k => (k === 'duha' ? (flags.vol.duha || flags.vol.ishraq) : flags.vol[k]) ? 1 : 0).join('') : '-';
  return day + '|' + bits.join('/') + '|' + vol + '|' + (options.lang || 'en');
}

/** Which cells just turned on / which layers just completed between two renders. */
export function figureChanges(before = {}, after = {}) {
  const sweep = new Set();
  const closing = new Set();
  for (const layer of LAYER_ORDER) {
    const a = Array.isArray(before[layer]) ? before[layer] : [];
    const b = Array.isArray(after[layer]) ? after[layer] : [];
    b.forEach((done, index) => { if (done && !a[index]) sweep.add(layer + ':' + index); });
    const wasComplete = a.length > 0 && a.length === b.length && a.every(Boolean);
    if (b.length && b.every(Boolean) && !wasComplete) closing.add(layer);
  }
  return { sweep, closing };
}