/* Prayer Completion Recovery. Records a prayer the user says they performed
   and forgot to record. It is not Qada, and it cannot record a prayer that
   was not performed. v3.0.7 B: the ONE Fard event immediately before now
   (the nearest whose period has ended) must already be recorded (it used to
   be the two preceding Fard events). v3.0.7 G: besides a locked Fard, recovery
   can also open a locked voluntary prayer, the Sunnah/Nafl parts of a recorded
   Fard, or "Other voluntary prayers" of a sealed day, through the normal
   rak'ah circles and Mark Complete; what it records is "recorded after its time". */

const ms = value => (value instanceof Date ? value.getTime() : Number(value));

/** v3.0.7 B: the one Fard event whose period has already ended, nearest to `now` (array of 0 or 1). */
export function precedingFard(events, now) {
  const t = ms(now);
  return (events || [])
    .filter(event => event && event.kind === 'fard' && Number.isFinite(ms(event.end)) && ms(event.end) <= t)
    .sort((a, b) => ms(b.end) - ms(a.end))
    .slice(0, 1);
}

/** Kept for compatibility (v1.4.0 helper): the two ended Fard events nearest to `now`. No longer the rule. */
export function twoPrecedingFard(events, now) {
  const t = ms(now);
  return (events || [])
    .filter(event => event && event.kind === 'fard' && Number.isFinite(ms(event.end)) && ms(event.end) <= t)
    .sort((a, b) => ms(b.end) - ms(a.end))
    .slice(0, 2);
}

/** v3.0.7 B: eligible when the Fard just before now is recorded (only the first, nearest, item is checked). */
export function recoveryEligible(preceding, isRecorded) {
  return Array.isArray(preceding) && preceding.length >= 1 && !!preceding[0] && !!isRecorded(preceding[0]);
}

/** Locked, unrecorded Fard events other than the one preceding Fard, newest first. */
export function recoverableFards(events, now, { isRecorded, isLocked }) {
  const preceding = precedingFard(events, now);
  if (!recoveryEligible(preceding, isRecorded)) return [];
  const skip = new Set(preceding.map(event => `${event.dateKey || ''}:${event.key}`));
  return (events || [])
    .filter(event => event && event.kind === 'fard' && !skip.has(`${event.dateKey || ''}:${event.key}`))
    .filter(event => !isRecorded(event) && isLocked(event))
    .sort((a, b) => ms(b.start) - ms(a.start));
}

/** v3.0.7 G: identifier of a recovery item: "fard|dhuhr|2026-11-28", "parts|dhuhr|…", "voluntary|duha|…", "other|other|…". */
export function recoveryItemId(type, key, dayKey) {
  return `${type}|${key}|${dayKey}`;
}
export function parseRecoveryItemId(id) {
  const [type, key, day] = String(id || '').split('|');
  if (!['fard', 'parts', 'voluntary', 'other'].includes(type) || !key || !/^\d{4}-\d{2}-\d{2}$/.test(day || '')) return null;
  return { type, key, day };
}

export const RECOVERY_CONFIRM = Object.freeze({
  en: 'I performed this prayer but forgot to record it.',
  bn: 'আমি এই নামাজ পড়েছি, কিন্তু রেকর্ড করতে ভুলে গেছি।'
});

/** v3.0.7 B: the rule as shown in the app. */
export const RECOVERY_RULE = Object.freeze({
  en: 'The Fard prayer just before it must already be recorded.',
  bn: 'ঠিক আগের ফরজ নামাজটি আগে থেকে রেকর্ড থাকতে হবে।'
});
