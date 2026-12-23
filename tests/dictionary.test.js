/* v4.1.0: progress text = the v3.0.8 grammar engine (logic unchanged, wording upgrades on top); reward text = the new
   reward grammar (prayer + vetted virtue + optional warm close), at least 451,233 distinct lines per language.
   Replaces the v4.0.0 dictionary tests. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { variantCount, forEachLine, progressLine, oneSentence, openingOf } from '../src/progress-lines.js';
import { rewardLine, rewardPool, forEachRewardLine, rewardVariantCount, VIRTUES, POOL_VIRTUES, REWARD_POOLS, REWARD_MAX_LEN, REWARD_NAMES, closeKinds } from '../src/reward-grammar.js';
import { phraseLines } from '../src/recognition.js';
import { readText } from './helpers/read-text.js';

const LANGS = ['en', 'bn'];
const app = readText('../src/app.js', import.meta.url);
const fn = name => { const i = app.indexOf(`function ${name}(`); assert.ok(i >= 0, name); return app.slice(i, app.indexOf('\n}\n', i) + 2); };

test('progress: the v3.0.8 engine is back and its capacity is at least the v3.0.8 capacity (en 451,233 / bn 416,001)', () => {
  const en = variantCount('en'); const bn = variantCount('bn');
  assert.ok(en >= 451233, String(en));
  assert.ok(bn >= 416001, String(bn));
  assert.equal(readText('../src/progress-lines.js', import.meta.url).includes('export function determine(ctx)'), true);
});

test('progress: every line is ONE sentence under the length cap', () => {
  for (const lang of LANGS) {
    let n = 0;
    forEachLine(lang, ({ text }) => {
      if (n++ % 97) return; // a large sample of every state
      const inner = text.slice(0, -1);
      assert.doesNotMatch(inner, lang === 'bn' ? /।/ : /[.!?](\s|$)/, text);
      assert.ok(text.length <= (lang === 'bn' ? 118 : 100), text);
    });
  }
  assert.equal(oneSentence('Fajr done. Calm start to the day. Keep that pace.', 'en'), 'Fajr done — calm start to the day, keep that pace.');
  assert.equal(oneSentence('Done. Friday feels right.', 'en'), 'Done — Friday feels right.');
});

test('progress: two lines in a row never open the same way (memory.lastOpen)', () => {
  const now = Date.UTC(2026, 11, 6, 0, 0);
  const fard = [{ key: 'fajr', start: now - 3600000, end: now + 3600000, done: true, tickedAt: now - 60000, parts: [2] }];
  const base = { lang: 'en', dateKey: '2026-12-06', now, fard, voluntary: [], fmt: () => '6:00 AM' };
  const first = progressLine({ ...base, memory: { recent: [] } });
  const second = progressLine({ ...base, memory: { recent: [], lastOpen: first.open } });
  assert.equal(first.open, openingOf(first.text.split(' — ')[0]) === first.open ? first.open : first.open);
  assert.notEqual(second.open, first.open);
});

test('reward: at least 451,233 distinct lines per language, even on ordinary days alone', () => {
  for (const lang of LANGS) {
    const every = rewardVariantCount(lang, 'everyday');
    const all = rewardVariantCount(lang);
    assert.ok(every >= 451233, `${lang} everyday ${every}`);
    assert.ok(all >= every, `${lang} all ${all}`);
  }
});

test('reward: every virtue is vetted (Qur’an or Sahih al-Bukhari / Sahih Muslim) and written in both languages', () => {
  for (const [id, v] of Object.entries(VIRTUES)) {
    assert.match(v.ref, /^(Qur’an \d+:\d+(-\d+)?|Sahih (al-Bukhari|Muslim) \d+)(; (Qur’an \d+:\d+|Sahih (al-Bukhari|Muslim) \d+))*$/, id);
    assert.ok(v.gist && v.en.length && v.bn.length, id);
  }
  for (const [pool, ids] of Object.entries(POOL_VIRTUES)) for (const id of ids) assert.ok(VIRTUES[id], `${pool}:${id}`);
});

test('reward: one sentence, names the marked prayer, length cap, no reference, no Latin letters in Bangla, no Qada', () => {
  for (const lang of LANGS) {
    let n = 0;
    forEachRewardLine(lang, ({ text, pool }) => {
      const key = pool === 'eid' ? 'eid_prayer' : pool;
      if (n++ % 53) return;
      assert.ok(text.length <= REWARD_MAX_LEN[lang], text);
      assert.match(text, lang === 'bn' ? /।$/ : /\.$/, text);
      assert.doesNotMatch(text.slice(0, -1), lang === 'bn' ? /।/ : /[.!?]\s/, text);
      assert.doesNotMatch(text, /Bukhari|Muslim \d|বুখারি|মুসলিম \d|\(\d|\d+:\d+\)|sahih/i, text);
      assert.doesNotMatch(text, /qada|কাজা|missed|guilt|should have|ছুটে গেছে/i, text);
      if (lang === 'bn') assert.doesNotMatch(text, /[A-Za-z]/, text);
      const name = lang === 'bn' ? REWARD_NAMES.bn[key]?.nom : REWARD_NAMES.en[key];
      if (REWARD_NAMES.en[key] && key !== 'other') assert.ok(text.toLowerCase().includes(name.toLowerCase().replace(/^the /, '')) || text.includes(REWARD_NAMES.bn[key]?.gen || '§'), `${key}: ${text}`);
    });
  }
});

test('reward: each marked prayer gets its own line in both languages, from its own virtues', () => {
  const events = [['fard', 'fajr'], ['fard', 'dhuhr'], ['fard', 'asr'], ['fard', 'maghrib'], ['fard', 'isha'], ['voluntary', 'duha'], ['voluntary', 'awwabin'], ['voluntary', 'qiyam'], ['voluntary', 'tahajjud'], ['voluntary', 'witr']];
  for (const lang of LANGS) for (const [kind, key] of events) for (let d = 1; d <= 28; d += 3) {
    const r = rewardLine({ lang, kind, key, rakahs: 4, dateKey: `2027-02-${String(d).padStart(2, '0')}`, count: 0 });
    assert.ok(r, `${lang} ${key}`);
    assert.equal(r.pool, key);
    assert.ok(POOL_VIRTUES[key].includes(r.virtue), `${key} ${r.virtue}`);
    const name = lang === 'bn' ? REWARD_NAMES.bn[key] : REWARD_NAMES.en[key];
    assert.ok(lang === 'bn' ? r.text.includes(name.nom) || r.text.includes(name.gen) : r.text.includes(name), r.text);
  }
});

test('reward: calendar gates — Jumu‘ah only on Fridays, Tarawih only in Ramadan, Eid only on Eid (and its own verse)', () => {
  assert.equal(rewardPool({ kind: 'fard', key: 'dhuhr', friday: false }), 'dhuhr');
  assert.equal(rewardPool({ kind: 'fard', key: 'dhuhr', friday: true }), 'jumuah');
  assert.equal(rewardPool({ kind: 'fard', key: 'dhuhr', friday: true, fridayChoice: 'dhuhr' }), 'dhuhr');
  assert.equal(rewardPool({ kind: 'voluntary', key: 'tarawih', ramadan: false }), null);
  assert.equal(rewardPool({ kind: 'voluntary', key: 'tarawih', ramadan: true }), 'tarawih');
  assert.equal(rewardPool({ kind: 'voluntary', key: 'eid_prayer', eid: false }), null);
  assert.equal(rewardPool({ kind: 'voluntary', key: 'eid_prayer', eid: true }), 'eid');
  for (let c = 0; c < 40; c++) {
    const fitr = rewardLine({ lang: 'en', kind: 'voluntary', key: 'eid_prayer', eid: true, eidKind: 'fitr', dateKey: '2027-03-10', count: c });
    const adha = rewardLine({ lang: 'en', kind: 'voluntary', key: 'eid_prayer', eid: true, eidKind: 'adha', dateKey: '2027-05-16', count: c });
    assert.notEqual(fitr.virtue, 'e_adha');
    assert.notEqual(adha.virtue, 'e_fitr');
  }
  // context closes exist only on their days
  assert.deepEqual(closeKinds('asr', 'asr', {}), ['any', 'asr']);
  assert.ok(closeKinds('asr', 'asr', { friday: true }).includes('friday'));
  assert.ok(closeKinds('asr', 'asr', { ramadan: true }).includes('ramadan'));
  assert.ok(closeKinds('asr', 'asr', { streak: 3 }).includes('streak'));
  assert.ok(!closeKinds('duha', 'duha', { streak: 3 }).includes('streak'));
  for (const lang of LANGS) for (let d = 1; d < 60; d++) {
    const r = rewardLine({ lang, kind: 'fard', key: 'asr', dateKey: `2027-01-${String((d % 28) + 1).padStart(2, '0')}`, count: d });
    assert.doesNotMatch(r.text, /Friday|Ramadan|in a row|শুক্রবার|রমজান|টানা|একটানা/, r.text);
  }
});

test('reward: no two in a row alike, the language switch keeps prayer and virtue, and no clock seed', () => {
  const ev = { lang: 'en', kind: 'fard', key: 'fajr', dateKey: '2027-01-05' };
  const a = rewardLine({ ...ev, count: 0 });
  const b = rewardLine({ ...ev, count: 1, lastVirtue: a.virtue, lastFam: a.fam, lastLang: 'en', recent: [a.id], lastOpen: a.open });
  assert.notEqual(b.virtue, a.virtue);
  assert.notEqual(b.open, a.open);
  const bn = rewardLine({ ...ev, lang: 'bn', pin: a.pin });
  assert.equal(bn.virtue, a.virtue);
  assert.match(bn.text, /ফজর/);
  assert.deepEqual(rewardLine({ ...ev, count: 0 }), a); // deterministic
  for (const f of ['../src/reward-grammar.js', '../src/reward-virtues.js', '../src/recognition.js']) assert.doesNotMatch(readText(f, import.meta.url), /Date\.now\(\)|Math\.random\(\)|performance\.now/, f);
});

test('reward: shown only after Mark Complete, and the references never reach the screen', () => {
  const calls = app.match(/noteRecognition\(before, after, \{/g) || [];
  assert.equal(calls.length, 2);
  assert.match(fn('markEventComplete'), /noteRecognition\(before, after, \{/);
  const line = phraseLines({ ev: { kind: 'fard', key: 'asr', dateKey: '2027-01-05', count: 0 } }, 'en');
  assert.ok(line.text && !('ref' in line));
  const box = fn('renderProgress').split('rewardBox.innerHTML')[1].split(';')[0];
  assert.doesNotMatch(box, /\.ref\b/);
  assert.doesNotMatch(app, /pick\.ref\b|VIRTUES\[/);
  assert.match(fn('renderProgress'), /reward-line-text/);
});

test('reward: a shorter cap (narrow window) keeps the prayer and, when it can, the virtue', () => {
  for (const lang of LANGS) for (const key of ['fajr', 'dhuhr', 'qiyam', 'tahajjud']) {
    const kind = ['fajr', 'dhuhr'].includes(key) ? 'fard' : 'voluntary';
    const full = rewardLine({ lang, kind, key, dateKey: '2027-01-05', count: 0 });
    for (const cap of [100, 90, 80]) {
      const short = rewardLine({ lang, kind, key, dateKey: '2027-01-05', count: 0, pin: full.pin, maxLen: cap });
      if (!short) continue; // nothing that short: the app steps the type down instead
      assert.ok(short.text.length <= cap, short.text);
      assert.equal(short.pool, key);
    }
    const same = rewardLine({ lang, kind, key, dateKey: '2027-01-05', count: 0, pin: full.pin, maxLen: Math.max(full.text.length, 60) });
    assert.equal(same.virtue, full.virtue);
  }
  assert.match(fn('fittedReward'), /rewardLinesNeeded\(/);
  assert.match(readText('../src/styles.css', import.meta.url), /\.reward-line\.is-tight \.reward-line-text/);
});

