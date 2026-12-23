// One existing daily record with two consecutive display and reminder phases.
// The midpoint is a convention for the later, warmer part of the morning.
import {CivilDate as Date} from './civil-time.js';
export function morningBoundary(times) {
  const mid=(+(times.solarRise||times.sunrise) + +times.solarNoon)/2;
  return new Date(Math.max(+times.ishraqStart,Math.min(+times.zawalStart,mid)));
}
export function splitMorning(e) {
  if(e.key!=='duha'||!e.earlyEnd)return [e];
  const cut=e.earlyEnd;
  return [
    {...e,phase:'ishraq',end:cut},
    {...e,phase:'duha',start:cut}
  ].filter(v=>v.end>v.start);
}
export function morningView(e,now,earlyDone=false) {
  if(e?.key!=='duha'||!e.earlyEnd)return e;
  const phases=splitMorning(e);
  return phases.find(p=>p.phase==='ishraq'&&!earlyDone&&now<p.end) || phases.at(-1);
}
export function morningName(phase,language){
  return language==='bn'?(phase==='ishraq'?'ইশরাক':'দুহা'):(phase==='ishraq'?'Ishraq':'Duha');
}

// One daily goal. Actions and reminders belong to the phase shown to the user.
export function phaseKey(event, now) {
  return event.key==='duha' ? event.phase || morningView(event,now)?.phase || 'duha' : event.key;
}
export function validMorningCount(phase,count) {
  return Number.isInteger(count) && count>=2 && count%2===0 && count<=(phase==='ishraq'?4:100);
}
export function reminderOccurrences(events) {
  return events.flatMap(splitMorning).map(e=>e.phase ? {...e,key:e.phase} : e);
}
// An old before-start alert meant the start of the whole morning.
// An end alert already meant the end of Duha.
export function migrateMorningReminders(settings) {
  const pre={...settings.preReminders};
  if(!settings.separateMorningAlerts && pre.duha && !('ishraq' in pre)){
    pre.ishraq=pre.duha;
    delete pre.duha;
  }
  return pre;
}
