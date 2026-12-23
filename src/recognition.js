/* v4.1.0 reward text: one sentence from the reward grammar (src/reward-grammar.js) for exactly the event marked
   complete: it names the prayer, gives a vetted virtue of that prayer (src/reward-virtues.js; the references stay in
   the source and are never shown) and may add a short warm close. It appears only after Mark Complete, as the accent
   line under the progress line. The old fixed dhikr, Qur’an 23:1 card and quote list stay removed; the Settings
   toggle and the Reward seconds setting are kept. */

import { rewardLine, rewardPool, forEachRewardLine as eachLine, rewardVariantCount } from './reward-grammar.js';

export const PHRASE_RANK = Object.freeze(['fard', 'sunnah', 'nafl', 'voluntary']);

export { rewardLine, rewardPool, rewardVariantCount };

/** The pool a completed event speaks from (the old name). */
export function rewardCategory(ev = {}) {
  return rewardPool(ev);
}

/** Compatibility wrapper (v3.0.10 name): needs the event, not just a layer. */
export function pickRewardLine(ev = {}) {
  return rewardLine(ev);
}

/**
 * Shape used by the reward line. `entry` is the remembered event ({ ev }) so the line is written again in the
 * language now shown (same prayer, same virtue), or an already written { text }. Never carries a reference.
 * opts.maxLen (v4.1.0): write it shorter (same prayer, same virtue when it can) so it fits two lines.
 */
export function phraseLines(entry, lang = 'en', opts = {}) {
  if (!entry || typeof entry !== 'object') return null;
  if (entry.ev) {
    const line = rewardLine({ ...entry.ev, lang, ...(Number(opts.maxLen) > 0 ? { maxLen: Number(opts.maxLen) } : {}) });
    if (!line) return null;
    return { ar: '', tr: '', meaning: line.text, text: line.text, id: line.id, cat: line.cat };
  }
  if (entry.text) return { ar: '', tr: '', meaning: entry.text, text: entry.text, id: entry.id || '', cat: entry.cat || '' };
  return null;
}

export function highestKind(kinds = []) {
  const set = new Set(Array.isArray(kinds) ? kinds : [kinds]);
  return PHRASE_RANK.find(key => set.has(key)) || null;
}

export const REWARD_SECONDS_DEFAULT = 8;
export const REWARD_SECONDS_MIN = 1;
export const REWARD_SECONDS_MAX = 120;

export function rewardSeconds(pace = {}) {
  const value = pace && typeof pace === 'object' ? pace.voluntary : pace;
  const n = Math.floor(Number(value));
  return n >= REWARD_SECONDS_MIN && n <= REWARD_SECONDS_MAX ? n : REWARD_SECONDS_DEFAULT;
}

/** Calls fn({pool, key, virtue, close, text}) for every reward line of a language. */
export function forEachRewardLine(lang, fn, opts) {
  return eachLine(lang === 'bn' ? 'bn' : 'en', fn, opts);
}
