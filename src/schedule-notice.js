// Build one message per transition, preserving phase identities across restarts.
import {splitMorning, morningName} from './morning.js';
import {PROHIBITED_LABELS} from './forbidden-times.js';
import {isReminderDue} from './reminder-schedule.js';
export function scheduleEdges(events,intervals,now,sent,dayKey){
  const starting=[],ending=[],ids=[];
  for(const event of [...events.flatMap(splitMorning),...intervals]){
    const day=dayKey(event.date);
    for(const edge of ['start','end']){
      const id='edge:'+day+':'+(event.phase||event.key)+':'+edge;
      const t=+event[edge];
      if(sent[id]||!isReminderDue(+now,t,edge==='start'?+event.end:Infinity))continue;
      ids.push(id);
      (edge==='start'?starting:ending).push(event);
    }
  }
  return {starting,ending,ids};
}
export function transitionName(e,{lang,shia,name}){
  if(e.phase)return morningName(e.phase,lang);
  if(e.kind?.startsWith('prohibited')){
    const end=e.kind==='prohibited-end';
    const key=PROHIBITED_LABELS[e.key][lang];
    return lang==='bn'?key+(end?' শেষ':shia?' · মাকরুহ সময়':' · নিষিদ্ধ সময়')
                      :key+(end?' ends':shia?' · disliked time':' · prohibited time');
  }
  return name(e);
}
export function scheduleMessage(edges,upcoming,options){
  const {lang,fmt}=options,bn=lang==='bn';
  const ended=edges.ending.filter(e=>e.kind!=='prohibited'||!edges.starting.length);
  const opened=edges.starting.filter(e=>e.kind!=='prohibited');
  const pauses=edges.starting.filter(e=>e.kind==='prohibited');
  const list=es=>es.map(e=>transitionName(e,options)).join(', ');
  const lines=[];
  if(ended.length)lines.push(bn?list(ended)+' শেষ হয়েছে।':list(ended)+' ended.');
  for(const p of pauses)lines.push(bn?transitionName(p,options)+' '+fmt(p.end)+' পর্যন্ত।':transitionName(p,options)+' until '+fmt(p.end)+'.');
  if(opened.length)lines.push(bn?list(opened)+' শুরু হয়েছে।':list(opened)+' started.');
  if(upcoming && !pauses.some(p=>+p.end===+upcoming.at && upcoming.kind==='prohibited-end')){
    const label=transitionName(upcoming,options),t=fmt(upcoming.at);
    lines.push(bn?'এরপর '+label+' · '+t+'।':'Next: '+label+' at '+t+'.');
  }
  return lines.join(' ');
}
