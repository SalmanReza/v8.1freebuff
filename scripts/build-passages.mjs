#!/usr/bin/env node
// Stable passage IDs keep old reading marks valid across changes of translation.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dataPath = `${root}src/quran/data.json`;
const outPath = `${root}src/quran/passages.json`;

export function loadMetadata() {
  const src = readFileSync(`${root}scripts/data/tanzil-quran-data.js`, 'utf8');
  const QuranData = {};
  new Function('QuranData', src.replace(/var QuranData[^;]*;/, ''))(QuranData);
  return QuranData;
}

export function buildPassages(data, meta) {
  const surahStarts = meta.Sura.filter(x => x.length).map(s => s[0]);
  const gi = (s, a) => surahStarts[s - 1] + a - 1;
  const sections = meta.Ruku.filter(x => x.length).map(([s, a]) => gi(s, a));
  const juz = meta.Juz.filter(x => x.length && x[0] <= 114).map(([s, a]) => gi(s, a));
  const hard = new Set([...sections, ...surahStarts, ...juz]);
  const starts = JSON.parse(readFileSync(`${root}scripts/data/reading-starts.json`, 'utf8'));
  const known = new Set(starts);
  if (starts.length !== 2739 || starts[0] !== 0 || [...hard].some(i => i<data.count&&!known.has(i)))
    throw new Error('Reading plan misses a fixed section boundary');
  const pieces=starts.map((start,i)=>{
    const end=starts[i+1]??data.count;
    if (!Number.isInteger(start)||end<=start||end>data.count) throw new Error('Invalid reading offset');
    return Array.from({length:end-start},(_,j)=>start+j);
  });
  return { sections, juz, starts, pieces, forced: [] };
}

export const THEMES = Object.freeze(['gratitude', 'friday', 'dawn', 'night', 'prayer', 'mercy', 'patience', 'hereafter', 'creation', 'prophets', 'law']);
const bit = name => 1 << THEMES.indexOf(name);
/* Keyword evidence per theme, counted over the section's English text; a theme
   applies when it reaches its minimum count. The 405 hand-checked tagged verses
   (src/quran/tags.js) add their own tags on top, and they are what the app picks
   first for a theme. */
const THEME_RULES = [
  ['gratitude', /\b(grateful|gratitude|thank|thankful|ungrateful|appreciative)\b/gi, 1],
  ['dawn', /\b(dawn|daybreak|morning|sunrise|before the rising of the sun|early hours)\b/gi, 1],
  ['night', /\bnights?\b/gi, 1],
  ['prayer', /\b(prayers?|prostrat\w*|bow down|establish prayer|glorify|exalt \[Allah\])\b/gi, 1],
  ['mercy', /\b(merc\w*|forgiv\w*|compassion\w*|kind)\b/gi, 2],
  ['patience', /\b(patien\w*|steadfast\w*|endur\w*|persever\w*)\b/gi, 1],
  ['hereafter', /\b(Hereafter|Day of (Resurrection|Judgement|Recompense|Account)|Paradise|Hell\w*|the Fire|the Hour|gardens beneath|the Garden)\b/gi, 2],
  ['creation', /\b(creat\w*|heavens and (the )?earth|the sun|the moon|rain|the stars|cattle|livestock|mountains)\b/gi, 2],
  ['prophets', /\b(Noah|Abraham|Moses|Jesus|Joseph|Lot|Hud|Salih|Shu'ayb|David|Solomon|Jonah|Job|Zechariah|John|Ishmael|Isaac|Jacob|Aaron|Adam|Idrees|Elias|Elisha|Dhul-Kifl|Luqman|Dhul-Qarnayn|Mary|messengers?|prophets?)\b/gi, 2],
  ['law', /\b(lawful|unlawful|prohibited|divorc\w*|inherit\w*|zakah|fasting|retribution|debt|marr\w*|orphans?|Hajj|wash your faces|penalty|waiting period|ihram|usury|dowr\w*|bequest)\b/gi, 2]
];
export const FRIDAY_SECTIONS = Object.freeze([486]); // 62:9-11, the Jumu'ah prayer

export function sectionThemes(data, sections, tagged, verseRef) {
  const out = [];
  for (let k = 0; k < sections.length; k++) {
    const a = sections[k], b = (sections[k + 1] ?? data.count) - 1;
    let text = '';
    for (let i = a; i <= b; i++) text += ` ${data.en[i]}`;
    let mask = 0;
    for (const [name, re, min] of THEME_RULES) if ((text.match(re) || []).length >= min) mask |= bit(name);
    if (FRIDAY_SECTIONS.includes(k)) mask |= bit('friday');
    for (let i = a; i <= b; i++) for (const t of tagged.get(i) || []) if (THEMES.includes(t)) mask |= bit(t);
    out.push(mask);
  }
  return out;
}

export function distribution(pieces) {
  const d = { 1: 0, 2: 0, 3: 0, 4: 0, '5-10': 0, '>10': 0 };
  for (const p of pieces) {
    const n = p.length;
    if (n <= 4) d[n]++; else if (n <= 10) d['5-10']++; else d['>10']++;
  }
  return d;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const data = JSON.parse(readFileSync(dataPath, 'utf8'));
  const meta = loadMetadata();
  const built = buildPassages(data, meta);
  // integrity: contiguous, complete, no passage crosses a juz' boundary
  const juzSet = new Set(built.juz);
  let covered = 0;
  for (const p of built.pieces) {
    for (let k = 0; k < p.length; k++) {
      if (p[k] !== covered) throw new Error(`gap at ${covered}`);
      if (k > 0 && juzSet.has(p[k])) throw new Error(`crosses juz at ${p[k]}`);
      covered++;
    }
  }
  if (covered !== data.count) throw new Error('not all verses covered');
  // section subjects (hand-written, EN|BN) and themes
  const rows = readFileSync(`${root}scripts/data/section-subjects.tsv`, 'utf8').trim().split('\n').map(line => line.split('|'));
  if (rows.length !== built.sections.length || rows.some((r, k) => Number(r[0]) !== k || r.length !== 3 || !r[1] || !r[2])) throw new Error('section-subjects.tsv must have 556 complete rows');
  const { TAGGED_VERSES } = await import('../src/quran/tags.js');
  const tagged = new Map();
  for (const t of TAGGED_VERSES) {
    const i = data.surahs[t.s - 1].start + t.a - 1;
    tagged.set(i, t.tags);
  }
  const secThemes = sectionThemes(data, built.sections, tagged);
  // passage themes = section themes; tagged = themes of hand-checked verses inside the passage (first picks)
  const sectionOf = i => { let lo = 0, hi = built.sections.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (built.sections[mid] <= i) lo = mid; else hi = mid - 1; } return lo; };
  const pThemes = [], pTagged = [];
  for (const p of built.pieces) {
    let tmask = 0;
    for (const i of p) for (const t of tagged.get(i) || []) if (THEMES.includes(t)) tmask |= bit(t);
    pThemes.push(secThemes[sectionOf(p[0])] | tmask);
    pTagged.push(tmask);
  }
  writeFileSync(outPath, JSON.stringify({ v: 2, count: data.count, themes: THEMES, sections: built.sections, juz: built.juz, starts: built.starts, pt: pThemes, tg: pTagged }));
  writeFileSync(`${root}src/quran/sections.json`, JSON.stringify({ v: 1, en: rows.map(r => r[1]), bn: rows.map(r => r[2]), themes: secThemes }));
  if (data.ar) {
    delete data.ar;
    if (data.sources) delete data.sources.ar;
    for (const s of data.surahs || []) delete s.ar;
    writeFileSync(dataPath, JSON.stringify(data));
  }
  const dist = distribution(built.pieces);
  const themeCounts = Object.fromEntries(THEMES.map(t => [t, secThemes.filter(m => m & bit(t)).length]));
  console.log(JSON.stringify({ forced: built.forced.length, passages: built.pieces.length, sections: built.sections.length, juz: built.juz.length, dist, sectionThemes: themeCounts }));
}
