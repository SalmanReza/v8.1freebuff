/* v4.1.0 reward grammar. Built the same way as the v3.0.8 progress engine: templates with inline alternatives
   "[a|b|c]", expanded once and cached, realized against live features, checked (no word twice, length cap,
   punctuation) and picked deterministically. Shown only after Mark Complete, for exactly the event marked.

   One sentence, three parts:
     1. the opener names the marked prayer ("Fajr done", "ফজর আদায় হলো")
     2. a virtue of that prayer from the vetted list in src/reward-virtues.js (Qur’an or Sahih al-Bukhari /
        Sahih Muslim only; reworded, never invented, no reference attached)
     3. an optional short warm close; Friday, Ramadan and streak closes exist only on their days.
   Bangla has its own openers, closes and phrasings (not translated sentence by sentence).
   Lines are generated at runtime; forEachRewardLine enumerates every line the grammar can produce. */

import { expand, words, normalizeLine, bnNum } from './progress-lines.js';
import { VIRTUES, POOL_VIRTUES, PARTNER } from './reward-virtues.js';

export { VIRTUES, POOL_VIRTUES };

export const REWARD_NAMES = {
  en: { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha', jumuah: 'Jumu‘ah', duha: 'Duha', awwabin: 'Awwabin', qiyam: 'Qiyam al-Layl', tahajjud: 'Tahajjud', witr: 'Witr', tarawih: 'Tarawih', eid_prayer: 'the Eid prayer', other: 'your extra prayer' },
  bn: {
    fajr: { nom: 'ফজর', gen: 'ফজরের' }, dhuhr: { nom: 'যোহর', gen: 'যোহরের' }, asr: { nom: 'আসর', gen: 'আসরের' },
    maghrib: { nom: 'মাগরিব', gen: 'মাগরিবের' }, isha: { nom: 'ইশা', gen: 'ইশার' }, jumuah: { nom: 'জুমা', gen: 'জুমার' },
    duha: { nom: 'দুহা', gen: 'দুহার' }, awwabin: { nom: 'আওয়াবিন', gen: 'আওয়াবিনের' }, qiyam: { nom: 'কিয়ামুল লাইল', gen: 'কিয়ামুল লাইলের' },
    tahajjud: { nom: 'তাহাজ্জুদ', gen: 'তাহাজ্জুদের' }, witr: { nom: 'বিতর', gen: 'বিতরের' }, tarawih: { nom: 'তারাবিহ', gen: 'তারাবিহর' },
    eid_prayer: { nom: 'ঈদের নামাজ', gen: 'ঈদের নামাজের' }, other: { nom: 'বাড়তি নফল', gen: 'বাড়তি নফলের' }
  }
};
const FARD = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'jumuah'];
const RAKAH = { fajr: 2, dhuhr: 4, asr: 4, maghrib: 3, isha: 4, jumuah: 2 };

/* ---------- openers: name the marked prayer ---------- */
const OPEN = {
  en: {
    base: [
      '{D} [done|complete|prayed|offered]',
      '{D} is [done|complete|prayed|in]',
      '[Well done|Nicely done|Good work|Lovely|Beautiful], {D} [is done|is prayed|complete]',
      'You [prayed|completed|offered] {D}',
      'You’ve [prayed|completed|offered] {D}',
      'That’s {D} [done|prayed|complete]',
      '{D} marked complete',
      '{D}, {n} rak‘ahs, [done|complete|prayed|offered]',
      '{n} rak‘ahs of {D} [done|complete|prayed|offered]',
      'Done with {D}',
      '{D} [prayed|offered] and recorded',
      '{D} in, [nicely|well] done'
    ],
    recovered: [
      '{D} made up',
      'You’ve made up {D}',
      '{D} is [made up|caught up|now recorded]',
      '[Good|Well done], {D} is [made up|caught up]',
      '{D}, {n} rak‘ahs, made up'
    ],
    all_five: [
      'With {D}, all five are [done|complete|in]',
      '{D} [completes|rounds off] all five',
      'All five complete with {D}',
      '{D} done, and that’s all five',
      '[Well done|Lovely], {D} makes all five'
    ],
    other: [
      '{n} extra rak‘ahs [done|prayed|offered|recorded]',
      'You [prayed|offered] {n} extra rak‘ahs',
      '{D} is [done|recorded|in]',
      'Extra prayer [recorded|done|offered]',
      '[Well done|Lovely], {n} extra rak‘ahs [prayed|offered]'
    ],
    eid: [
      '{D} is [done|prayed|complete]',
      'You [prayed|offered] {D}',
      '[Eid Mubarak|Well done], {D} is [done|prayed]',
      '{D} [prayed|offered|complete]'
    ]
  },
  bn: {
    base: [
      '{D} [আদায় হলো|আদায় হয়ে গেল|সম্পন্ন হলো|পড়া হলো]',
      'আপনি {D} [আদায় করলেন|পড়লেন|সম্পন্ন করলেন]',
      '[মাশাআল্লাহ|চমৎকার|দারুণ|বেশ], {D} [আদায় হলো|সম্পন্ন হলো|পড়া হলো]',
      '{D} [রেকর্ডে উঠল|সম্পন্ন]',
      '{D:gen} {n} রাকাত [আদায় হলো|সম্পন্ন হলো|পড়া হলো]',
      '{D:gen} নামাজ [আদায় হলো|সম্পন্ন হলো|শেষ হলো]',
      '[আলহামদুলিল্লাহ|এই তো], {D} [আদায় হলো|পড়া হলো]',
      '{D} [ঠিকঠাক|সুন্দরভাবে] আদায় হলো',
      'যাক, {D} [আদায় হলো|পড়া হলো]',
      '{D} আদায় করে নিলেন',
      '{D:gen} ওয়াক্ত [আদায় হলো|সম্পন্ন হলো]'
    ],
    recovered: [
      '{D} [পরে আদায় হলো|পরে পড়ে নিলেন|পরে পড়া হলো]',
      'আপনি {D} [পরে আদায় করলেন|পরে পড়ে নিলেন]',
      '[বেশ|ভালো হলো], {D} পরে [আদায় হলো|পড়ে নেওয়া হলো]',
      '{D:gen} {n} রাকাত পরে আদায় হলো'
    ],
    all_five: [
      '{D} দিয়ে পাঁচ ওয়াক্তই [পূর্ণ হলো|সম্পন্ন হলো]',
      '{D} আদায়ে আজকের পাঁচ ওয়াক্ত [পূর্ণ|সম্পন্ন]',
      '[মাশাআল্লাহ|চমৎকার], {D} দিয়ে পাঁচ ওয়াক্তই হলো',
      'আজ পাঁচ ওয়াক্তই হলো, শেষে {D}'
    ],
    other: [
      'আরও {n} রাকাত নফল [আদায় হলো|পড়া হলো|রেকর্ডে উঠল]',
      'আপনি আরও {n} রাকাত [পড়লেন|আদায় করলেন]',
      '{D} [আদায় হলো|রেকর্ডে উঠল|পড়া হলো]',
      '[বেশ|চমৎকার], বাড়তি {n} রাকাত [আদায় হলো|পড়া হলো]'
    ],
    eid: [
      '{D} [আদায় হলো|সম্পন্ন হলো|পড়া হলো]',
      'আপনি {D} [আদায় করলেন|পড়লেন]',
      '[ঈদ মোবারক|মাশাআল্লাহ], {D} [আদায় হলো|সম্পন্ন হলো]'
    ]
  }
};
const SEP = { en: ': ', bn: ' — ' };
const MAX_LEN = { en: 118, bn: 128 };

/* ---------- closes: optional, short and warm ---------- */
const CLOSE = {
  en: {
    any: ['may Allah accept it', 'may it be accepted', 'may it be accepted from you', 'a deed well placed', 'keep that close', 'hold on to that', 'carry that with you', 'something to smile about', 'a quiet gift', 'well worth the pause', 'a beautiful habit', 'time well spent', 'a good thing to know', 'worth remembering today', 'a good place to be', 'a moment worth keeping', 'may it bring you peace', 'a step worth taking', 'one more good deed', 'may your day be lighter', 'a calm moment', 'worth the time', 'a good habit kept', 'steady and sincere'],
    fajr: ['a bright start to the day', 'before the day got busy'],
    dhuhr: ['a calm pause at midday', 'right in the middle of the day'],
    jumuah: ['a Friday well kept', 'a good Friday gathering'],
    asr: ['a good pause in the afternoon', 'before the day winds down'],
    maghrib: ['a peaceful close to the daylight', 'as the evening begins'],
    isha: ['a calm end to the day', 'before the night settles'],
    duha: ['in the light of the forenoon', 'a bright pause in the morning'],
    awwabin: ['as the evening begins', 'a gentle start to the night'],
    qiyam: ['in the quiet of the night', 'while the house is still'],
    tahajjud: ['in the quiet of the night', 'while the house is still'],
    witr: ['a fitting close to the night', 'the night rounded off'],
    tarawih: ['a Ramadan night well spent', 'in good company tonight'],
    eid: ['Eid Mubarak', 'on this day of Eid'],
    other: ['a free step, nicely taken', 'more than was asked'],
    recovered: ['good to have it in', 'glad it is recorded'],
    all_five: ['the whole day kept', 'a full day, calmly kept'],
    friday: ['on this Friday', 'a blessed Friday'],
    ramadan: ['in this blessed Ramadan', 'in this Ramadan'],
    streak: ['{s} days in a row now', 'day {s} of a steady run']
  },
  bn: {
    any: ['আল্লাহ কবুল করুন', 'কবুল হোক', 'আল্লাহ যেন কবুল করেন', 'সুন্দর একটি আমল', 'কথাটা মনে রাখুন', 'এটুকু সঙ্গে রাখুন', 'মনটা ভরে থাকুক', 'হাসিমুখে এগিয়ে যান', 'নীরব এক উপহার', 'থামাটা সার্থক হলো', 'সুন্দর এক অভ্যাস', 'সময়টা ভালো কাটল', 'জেনে রাখার মতো কথা', 'আজকের জন্য মনে রাখার মতো', 'সুন্দরভাবে হলো', 'মনটা শান্ত থাকুক', 'এক কদম এগোলেন', 'আরও একটি নেক আমল', 'মনটা প্রশান্ত হোক', 'সময়টা সার্থক', 'নিয়মটা বজায় রইল', 'ভালো অভ্যাস, টিকে থাকুক', 'শান্ত এক মুহূর্ত', 'আল্লাহ বরকত দিন', 'দিনটা সুন্দর থাকুক'],
    fajr: ['দিনের শুরুটা উজ্জ্বল হলো', 'ব্যস্ততার আগেই'],
    dhuhr: ['দুপুরের শান্ত বিরতি', 'দিনের ঠিক মাঝখানে'],
    jumuah: ['শুক্রবারটা সুন্দর কাটুক', 'জুমাবারের সুন্দর জমায়েত'],
    asr: ['বিকেলের ভালো বিরতি', 'দিন ফুরানোর আগেই'],
    maghrib: ['দিনের আলোর শান্ত বিদায়', 'সন্ধ্যার শুরুতেই'],
    isha: ['দিনের শান্ত সমাপ্তি', 'রাত গভীর হওয়ার আগেই'],
    duha: ['সকালের রোদে', 'সকালের উজ্জ্বল বিরতি'],
    awwabin: ['সন্ধ্যার শুরুতেই', 'রাতের কোমল শুরু'],
    qiyam: ['রাতের নিস্তব্ধতায়', 'ঘর যখন নিঝুম'],
    tahajjud: ['রাতের নিস্তব্ধতায়', 'ঘর যখন নিঝুম'],
    witr: ['রাতের সুন্দর সমাপ্তি', 'রাতটা পূর্ণ হলো'],
    tarawih: ['রমজানের রাতটা সার্থক', 'আজ রাতে ভালো সঙ্গে'],
    eid: ['ঈদ মোবারক', 'ঈদের এই দিনে'],
    other: ['বাড়তি এক কদম, সুন্দরভাবে', 'যা চাওয়া হয়েছিল তার চেয়েও বেশি'],
    recovered: ['আদায় হয়ে গেল, ভালো হলো', 'রেকর্ডে উঠল, এটাই আসল'],
    all_five: ['পুরো দিনটাই গোছানো', 'পূর্ণ একটা দিন, শান্তভাবে'],
    friday: ['এই শুক্রবারে', 'বরকতময় শুক্রবারে'],
    ramadan: ['এই বরকতময় রমজানে', 'এই রমজানে'],
    streak: ['টানা {s} দিন হলো', 'একটানা {s} দিনের ধারা']
  }
};

/* ---------- pools and context ---------- */
const POOL_OF = { fajr: 'fajr', dhuhr: 'dhuhr', jumuah: 'jumuah', asr: 'asr', maghrib: 'maghrib', isha: 'isha', duha: 'duha', awwabin: 'awwabin', qiyam: 'qiyam', tahajjud: 'tahajjud', witr: 'witr', tarawih: 'tarawih', eid_prayer: 'eid' };
export const REWARD_POOLS = Object.keys(POOL_VIRTUES);
export const EVERYDAY_POOLS = REWARD_POOLS.filter(p => !['jumuah', 'tarawih', 'eid'].includes(p));

const keyOf = (ev = {}) => {
  if (ev.other || ev.key === 'other' || ev.key === 'other_nafl') return 'other';
  if (ev.key === 'dhuhr' && ev.friday && ev.fridayChoice !== 'dhuhr' && ev.kind === 'fard') return 'jumuah';
  return ev.key;
};
/** The pool a completed event speaks from, or null. Jumu‘ah only on Fridays, Tarawih only in Ramadan, Eid only on Eid. */
export function rewardPool(ev = {}) {
  const key = keyOf(ev);
  if (key === 'other') return 'other';
  if (!POOL_OF[key]) return null;
  if (key === 'jumuah' && !ev.friday) return null;
  if (key === 'tarawih' && !ev.ramadan) return null;
  if (key === 'eid_prayer' && !ev.eid) return null;
  if (ev.recovered) return 'recovered';
  if (ev.allFive && ev.kind === 'fard') return 'all_five';
  return POOL_OF[key];
}
/** Virtues open to a pool on this day (Eid al-Fitr / Eid al-Adha verses only on their own Eid). */
export function poolVirtues(pool, ev = {}) {
  return (POOL_VIRTUES[pool] || []).filter(id => {
    const only = VIRTUES[id].only;
    if (!only) return true;
    return ev.eidKind ? ev.eidKind === only : false;
  });
}
/** The close lists open to a pool on this day. */
export function closeKinds(pool, key, ev = {}) {
  const kinds = ['any'];
  const timeKind = pool === 'recovered' || pool === 'all_five' || pool === 'other' || pool === 'eid' ? pool : key;
  if (CLOSE.en[timeKind]) kinds.push(timeKind);
  if (ev.friday && pool !== 'jumuah') kinds.push('friday');
  if (ev.ramadan && pool !== 'tarawih') kinds.push('ramadan');
  if (Number(ev.streak) >= 2 && (FARD.includes(key) || pool === 'all_five')) kinds.push('streak');
  return kinds;
}

/* ---------- realization ---------- */
function nameOf(lang, key, form = 'nom') {
  const entry = REWARD_NAMES[lang][key];
  if (!entry) return key || '';
  return lang === 'en' ? entry : (entry[form] || entry.nom);
}
const STOP_EXTRA_EN = new Set(['all', 'one', 'who', 'his', 'him', 'its', 'our', 'any', 'way']);
function repeats(text, lang) {
  const seen = new Set();
  for (const w of words(text, lang)) {
    if (lang === 'en' && STOP_EXTRA_EN.has(w)) continue;
    if (seen.has(w)) return true;
    seen.add(w);
  }
  return false;
}
function fillSlots(t, f, lang) {
  return t.replace(/\{(\w+)(?::(\w+))?\}/g, (m, slot, form) => {
    if (slot === 'D') return nameOf(lang, f.D, form);
    if (slot === 'X') return f.X ? nameOf(lang, f.X, form) : m;
    const v = f[slot];
    return v === undefined || v === null || v === '' ? m : String(v);
  });
}
const capFirst = s => s.charAt(0).toUpperCase() + s.slice(1);
export function lineOk(text, lang, cap = MAX_LEN[lang]) {
  if (!text || text.length > Math.min(MAX_LEN[lang], cap)) return false;
  if (/\{\w+(?::\w+)?\}|\s{2,}|\s+[,.!?।:]|[,.!?।]{2,}/.test(text)) return false;
  if (lang === 'bn' ? !/।$/.test(text) || /[A-Za-z]/.test(text) : !/\.$/.test(text)) return false;
  return !repeats(text, lang);
}
function assemble(open, virtue, close, lang) {
  let s = open + SEP[lang] + virtue + (close ? (lang === 'en' ? ` — ${close}` : `, ${close}`) : '');
  if (lang === 'en') s = capFirst(s);
  return s + (lang === 'bn' ? '।' : '.');
}

/* Expanded, realized option lists (cached per pool, language and features). */
const listCache = new Map();
function lists(pool, key, lang, f, ev) {
  const ck = `${pool}|${key}|${lang}|${f.n ?? ''}|${f.s ?? ''}|${ev.friday ? 1 : 0}${ev.ramadan ? 1 : 0}|${ev.eidKind || ''}`;
  if (listCache.has(ck)) return listCache.get(ck);
  const fam = OPEN[lang][pool] ? pool : 'base';
  const opens = [];
  OPEN[lang][fam].forEach((t, ti) => {
    if (lang === 'bn' && /নামাজ/.test(nameOf('bn', key)) && /\{D:gen\} নামাজ/.test(t)) return; // no "ঈদের নামাজের নামাজ"
    expand(t).forEach((e, ei) => {
      const text = fillSlots(e, f, lang);
      if (!/\{/.test(text)) opens.push({ i: `${ti}-${ei}`, fam: ti, text });
    });
  });
  const virt = poolVirtues(pool, ev).map(id => {
    const X = PARTNER[id]?.[key];
    const out = [];
    VIRTUES[id][lang].forEach((t, ti) => expand(t).forEach((e, ei) => {
      const text = fillSlots(e, { X }, lang);
      if (!/\{/.test(text)) out.push({ i: `${ti}-${ei}`, text });
    }));
    return { id, opts: out };
  });
  const closes = [];
  for (const kind of closeKinds(pool, key, ev)) {
    CLOSE[lang][kind].forEach((t, ti) => expand(t).forEach((e, ei) => {
      const text = fillSlots(e, f, lang);
      if (!/\{/.test(text)) closes.push({ i: `${kind}${ti}-${ei}`, kind, text });
    }));
  }
  const out = { opens, virt, closes };
  listCache.set(ck, out);
  return out;
}

/* ---------- deterministic choice ---------- */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function dayOfYear(dateKey) {
  const [y, m, d] = String(dateKey || '2026-01-01').split('-').map(Number);
  return Math.round((Date.UTC(y, (m || 1) - 1, d || 1) - Date.UTC(y, 0, 1)) / 86400000);
}
const opening = text => String(text || '').toLowerCase().split(/[\s,.:;?!।\-–—()“”"‘’]+/).filter(Boolean).slice(0, 2).join(' ');

function features(pool, key, lang, ev) {
  const rak = Number(ev.rakahs) || (FARD.includes(key) ? RAKAH[key] : 0);
  const num = v => (lang === 'bn' ? bnNum(v) : String(v));
  return { D: key, n: rak ? num(rak) : '', s: Number(ev.streak) >= 2 ? num(ev.streak) : '' };
}

/**
 * The reward sentence for exactly the event marked complete, or null.
 * ev: { lang, dateKey, kind, key, rakahs, recovered, other, allFive, friday, ramadan, eid, eidKind, fridayChoice,
 *       streak, count (rewards this pool already gave today), recent (ids shown lately), lastVirtue, lastOpen
 *       (opening of the line on screen, avoided), pin ({ virtue, seed } to write the same reward in the other language) }
 * No clock seed: the choice depends on the date, the pool and how often it spoke today.
 */
export function rewardLine(ev = {}) {
  const lang = ev.lang === 'bn' ? 'bn' : 'en';
  const pool = rewardPool(ev);
  if (!pool) return null;
  const key = keyOf(ev);
  const f = features(pool, key, lang, ev);
  const L = lists(pool, key, lang, f, ev);
  if (!L.opens.length || !L.virt.length) return null;
  const count = Number(ev.count) || 0;
  const salt = ev.salt == null || ev.salt === '' ? '' : `|${ev.salt}`;
  const seed = ev.pin?.seed || `${ev.dateKey}|${pool}|${count}${salt}`;
  const recent = new Set(ev.recent || []);
  const avoid = typeof ev.lastOpen === 'string' ? ev.lastOpen : '';
  // ev.maxLen: a shorter cap so the line fits two lines in a narrow window (the app measures the space)
  const cap = Number(ev.maxLen) > 0 ? Number(ev.maxLen) : MAX_LEN[lang];
  let order;
  if (ev.pin?.virtue && L.virt.some(v => v.id === ev.pin.virtue)) {
    order = L.virt.filter(v => v.id === ev.pin.virtue);
    // a pinned virtue that cannot be written short enough gives way to the pool's other virtues (same prayer)
    if (cap < MAX_LEN[lang]) order = order.concat(L.virt.filter(v => v.id !== ev.pin.virtue));
  }
  else {
    const start = (dayOfYear(ev.dateKey) + Number(String(ev.dateKey || '').slice(0, 4)) * 7 + Math.floor(hash(pool) * 997) + count) % L.virt.length;
    order = L.virt.map((_, k) => L.virt[(start + k) % L.virt.length]);
    if (order.length > 1 && ev.lastVirtue && order[0].id === ev.lastVirtue) order.push(order.shift());
  }
  let fallback = null;
  for (const v of order) {
    for (let a = 0; a < 64; a++) {
      const o = L.opens[Math.floor(hash(`${seed}|${a}|o`) * L.opens.length)];
      const p = v.opts[Math.floor(hash(`${seed}|${a}|p|${v.id}`) * v.opts.length)];
      const c = hash(`${seed}|${a}|ci`) < 0.55 && L.closes.length ? L.closes[Math.floor(hash(`${seed}|${a}|c`) * L.closes.length)] : null;
      const text = assemble(o.text, p.text, c && c.text, lang);
      if (!lineOk(text, lang, cap)) continue;
      const id = `${lang}:${pool}.${v.id}.${o.i}.${p.i}.${c ? c.i : '-'}`;
      const res = { id, text, pool, cat: pool, key, virtue: v.id, ref: VIRTUES[v.id].ref, open: opening(text), fam: o.fam, pin: { virtue: v.id, seed, lineId:id, language:lang } };
      // Reconstruct the actual accepted candidate, not the first candidate
      // tried with its seed (which may have been rejected for repetition).
      if (ev.pin) {
        if (!ev.pin.lineId || ev.pin.language!==lang || ev.maxLen || ev.pin.lineId===id) return res;
        fallback ||= res;
        continue;
      }
      if (id===ev.excludeId || text===ev.excludeText) continue;
      if (recent.has(id) || ev.wording?.includes(text)) {
        if (!fallback || (recent.has(fallback.id) && ev.recent.lastIndexOf(id)<ev.recent.lastIndexOf(fallback.id))) fallback=res;
        continue;
      }
      if (avoid && res.open === avoid) { if(!fallback || recent.has(fallback.id)) fallback=res; continue; }
      if (ev.lastFam != null && o.fam === ev.lastFam && ev.lastLang === lang) { fallback = fallback || res; continue; }

      return res;
    }
  }
  if (!fallback && cap < MAX_LEN[lang]) {
    // v4.1.0: a narrow window: the 64 seeded tries found nothing short enough, so take the shortest line that fits
    // (same prayer; the pinned virtue first, then the pool's others; no closing)
    for (const v of order) {
      let best = null;
      for (const o of L.opens) for (const p of v.opts) {
        const text = assemble(o.text, p.text, null, lang);
        if (lineOk(text, lang, cap) && (!best || text.length < best.text.length)) best = { text, o, p };
      }
      if (best) return { id: `${lang}:${pool}.${v.id}.${best.o.i}.${best.p.i}.-`, text: best.text, pool, cat: pool, key, virtue: v.id, ref: VIRTUES[v.id].ref, open: opening(best.text), fam: best.o.fam, pin: { virtue: v.id, seed } };
    }
  }
  return fallback;
}

/* ---------- enumeration: every line the grammar can produce ---------- */
const REP = { en: { n: 4, s: 7 }, bn: { n: '৪', s: '৭' } };
/**
 * Calls fn({pool, virtue, text}) for every distinct reward line in `lang` (distinct under normalizeLine and
 * passing the same checks as live lines). opts.everyday: only pools and closes that can appear on an ordinary
 * day (no Friday, Ramadan, Eid or streak). Returns the count.
 */
export function forEachRewardLine(lang, fn, opts = {}) {
  lang = lang === 'bn' ? 'bn' : 'en';
  const seen = new Set();
  const runs = [];
  const KEYS_OF = { fajr: ['fajr'], dhuhr: ['dhuhr'], jumuah: ['jumuah'], asr: ['asr'], maghrib: ['maghrib'], isha: ['isha'], duha: ['duha'], awwabin: ['awwabin'], qiyam: ['qiyam'], tahajjud: ['tahajjud'], witr: ['witr'], tarawih: ['tarawih'], eid: ['eid_prayer'], other: ['other'], recovered: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'duha', 'awwabin', 'qiyam', 'tahajjud', 'witr'], all_five: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] };
  for (const pool of opts.everyday ? EVERYDAY_POOLS : REWARD_POOLS) {
    for (const key of KEYS_OF[pool]) {
      const base = { friday: pool === 'jumuah', ramadan: pool === 'tarawih', eid: pool === 'eid' };
      if (opts.everyday) runs.push({ pool, key, ev: base });
      else if (pool === 'eid') { runs.push({ pool, key, ev: { ...base, eidKind: 'fitr', ramadan: false } }); runs.push({ pool, key, ev: { ...base, eidKind: 'adha' } }); }
      else runs.push({ pool, key, ev: { ...base, friday: true, ramadan: true, streak: 7 } });
    }
  }
  for (const { pool, key, ev } of runs) {
    const f = { D: key, n: REP[lang].n, s: REP[lang].s };
    if (key === 'witr') f.n = lang === 'bn' ? '৩' : 3;
    const L = lists(pool, key, lang, f, ev);
    for (const v of L.virt) for (const o of L.opens) for (const p of v.opts) for (const c of [null, ...L.closes]) {
      const text = assemble(o.text, p.text, c && c.text, lang);
      if (!lineOk(text, lang)) continue;
      const k = normalizeLine(text);
      if (seen.has(k)) continue;
      seen.add(k);
      if (fn) fn({ pool, key, virtue: v.id, close: c ? c.kind : null, text });
    }
  }
  return seen.size;
}
const memo = {};
/** Number of distinct reward lines the grammar can produce (memoized). kind: 'all' (default) or 'everyday'. */
export function rewardVariantCount(lang = 'en', kind = 'all') {
  const k = `${lang}|${kind}`;
  if (!(k in memo)) memo[k] = forEachRewardLine(lang, null, { everyday: kind === 'everyday' });
  return memo[k];
}
export const REWARD_MAX_LEN = MAX_LEN;
