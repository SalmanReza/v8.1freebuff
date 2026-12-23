import test from 'node:test';
import assert from 'node:assert/strict';
import {morningBoundary,splitMorning,morningView} from '../src/morning.js';
import {scheduleEdges,scheduleMessage} from '../src/schedule-notice.js';
import {buildTimeline} from '../src/day-timeline.js';
import {validateExtraRakahs} from '../src/voluntary-ticks.js';
const at=(h,m=0)=>new Date(2026,11,22,h,m);
const date=at(0);
const pause={kind:'prohibited',key:'sunrise',start:at(6,37),end:at(7,1),date};
const earlyEnd=morningBoundary({solarRise:pause.start,solarNoon:at(11,57),ishraqStart:pause.end,zawalStart:at(11,56)});
const morning={date,key:'duha',kind:'voluntary',start:pause.end,earlyEnd,end:at(11,56)};
const fajr={date,key:'fajr',kind:'fard',start:at(5,16),end:pause.start};
const zawal={date,key:'zawal',kind:'prohibited',start:at(11,56),end:at(11,58)};
const dhuhr={date,key:'dhuhr',kind:'fard',start:at(11,58),end:at(15,41)};
const timeline=buildTimeline([{fard:[fajr,dhuhr],prohibited:[pause,zawal],voluntary:[morning]}]);
test('One morning record, two contiguous windows, no early second record',()=>{
 assert.equal(+earlyEnd,+at(9,17));
 assert.deepEqual(splitMorning(morning).map(e=>[e.phase,+e.start,+e.end]),[['ishraq',+pause.end,+earlyEnd],['duha',+earlyEnd,+zawal.start]]);
 assert.equal(morningView(morning,at(8)).phase,'ishraq');
 assert.ok(morningView(morning,at(8),true).start>at(8));
 assert.equal(morningView(morning,earlyEnd).phase,'duha');
 assert.ok(validateExtraRakahs('duha','৬').ok);
 assert.ok(!validateExtraRakahs('duha','7').ok);
});
test('Fajr, Shurūq, Ishraq, Duha, Zawāl and Dhuhr are consecutive',()=>{
 assert.deepEqual(timeline.map(e=>e.phase||e.key),['fajr','sunrise','ishraq','duha','zawal','dhuhr']);
});
for(const lang of ['en','bn'])test(lang+' grouped transitions survive repeated polling and include times',()=>{
 const sent={};
 for(const [i,t] of [pause.start,pause.end,earlyEnd,zawal.start,zawal.end].entries()){
   const edges=now=>scheduleEdges([fajr,morning,dhuhr],[pause,zawal],now,sent,()=> '2026-12-22');
   const edge=edges(t);
   assert.equal(edge.ids.length,2);
   const body=scheduleMessage(edge,timeline.find(e=>e.at>t),{lang,name:e=>e.key,fmt:t=>new Date(t).toTimeString().slice(0,5)});
   if(i===0){
     assert.match(body,lang==='en'?/Shurūq.*07:01.*Ishraq/:/শুরূক.*07:01.*ইশরাক/);
     assert.doesNotMatch(body,/dhuhr/i);
   }
   for(const id of edge.ids)sent[id]=+t;
   assert.deepEqual(edges(+t+15000).ids,[]);
 }
});

import {reminderOccurrences, migrateMorningReminders, validMorningCount,phaseKey} from '../src/morning.js';
import {sanitizeLeadMap, sanitizeReminderMap} from '../src/reminder-schedule.js';
import {normalizeWeather, weatherWall, weatherUrl} from '../src/weather.js';
test('morning drafts and completions are phase-specific',()=>{
  assert.equal(phaseKey(morning,+earlyEnd-1),'ishraq');
  assert.equal(phaseKey(morning,earlyEnd),'duha');
  for(const phase of ['ishraq','duha']){
    for(const n of [0,-2,3,101,undefined,2.5])assert.equal(validMorningCount(phase,n),false);
    for(const n of [2,4])assert.ok(validMorningCount(phase,n));
    assert.equal(validMorningCount(phase,6),phase==='duha');
  }
});
test('legacy morning start migrates exactly once, separate start and end settings round-trip',()=>{
  const keys=['ishraq','duha'];
  assert.deepEqual(migrateMorningReminders({preReminders:{duha:8}}),{ishraq:8});
  for(const preReminders of [{duha:7},{ishraq:2},{ishraq:15,duha:45}]){
    const saved={preReminders,separateMorningAlerts:true};
    assert.deepEqual(sanitizeReminderMap(migrateMorningReminders(saved),keys),preReminders);
    assert.deepEqual(sanitizeLeadMap(preReminders,keys),preReminders);
  }
  assert.deepEqual(reminderOccurrences([morning]).map(e=>[e.key,e.start,e.end]),
    [['ishraq',pause.end,earlyEnd],['duha',earlyEnd,zawal.start]]);
});
test('weather keeps consecutive UTC instants across spring and autumn DST changes',()=>{
  assert.equal(new URL(weatherUrl(40,-74)).searchParams.get('timeformat'),'unixtime');
  for(const [iso,labels] of [['2026-03-08T06:00Z',[1,3,4]],['2026-11-01T05:00Z',[1,1,2]]]){
    const time=labels.map((_,i)=>Date.parse(iso)/1000+i*3600);
    const cache=normalizeWeather({hourly:{time},timezone:'America/New_York',utc_offset_seconds:-18000},{lat:40,lon:-74,fetchedAt:time[0]*1000});
    assert.deepEqual(cache.hourly.map(x=>weatherWall(cache,x.t).getUTCHours()),labels);
    assert.equal(cache.hourly[1].t-cache.hourly[0].t,3600000);
  }
});
