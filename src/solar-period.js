// A night belongs to the day on which it starts, including after midnight.
// Compare complete, consecutive nights rather than subtracting daylight from 24h.
export function solarPeriod(now, timesAt) {
  const today = timesAt(0);
  if (!today?.solarRise || !today.solarSet) return null;
  const offset = now < today.solarRise ? -1 : 0;
  const day = !offset && now < today.solarSet;
  const current = timesAt(offset), prior = timesAt(offset - 1);
  const start = day ? current?.solarRise : current?.solarSet;
  const end = day ? current?.solarSet : timesAt(offset + 1)?.solarRise;
  const lastStart = day ? prior?.solarRise : prior?.solarSet;
  const lastEnd = day ? prior?.solarSet : current?.solarRise;
  if (!start || !end || !(start <= now && now < end)) return null;
  const length = end - start;
  return { day, start, end, length, left: 100 * (end-now)/length,
    change: lastStart && lastEnd > lastStart ? Math.round((length - (lastEnd-lastStart))/1000) : null };
}

export function periodText(p, bn) {
  const n = v => bn ? String(v).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(v);
  const m = Math.round(p.length / 60000);
  const length = bn ? n(Math.floor(m/60))+' ঘণ্টা '+n(m%60)+' মিনিট' : Math.floor(m/60)+'h '+m%60+'m';
  const seconds = Math.abs(p.change);
  const part = (v,en,b) => v ? n(v)+' '+(bn ? b : en + (v === 1 ? '' : 's')) : '';
  const difference = [part(Math.floor(seconds/60),'minute','মিনিট'),part(seconds%60,'second','সেকেন্ড')].filter(Boolean).join(' ');
  const change = p.change == null ? '—' : !p.change ? (bn ? 'অপরিবর্তিত' : 'No change') :
    difference + (p.change > 0 ? (bn ? ' বেশি' : ' longer') : (bn ? ' কম' : ' shorter'));
  return [
    [p.day ? (bn?'দিনের দৈর্ঘ্য':'Day length') : (bn?'রাতের দৈর্ঘ্য':'Night length'), length],
    [p.day ? (bn?'দিন বাকি':'Day left') : (bn?'রাত বাকি':'Night left'), n(p.left.toFixed(1))+'%'],
    [p.day ? (bn?'দিনের দৈর্ঘ্যের পরিবর্তন':'Day length change') : (bn?'রাতের দৈর্ঘ্যের পরিবর্তন':'Night length change'), change]
  ];
}
