import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_VERSION } from '../src/branding.js';
import { calculatePrayerTimes } from '../src/prayer-engine.js';
import { activeProhibition, prohibitedIntervals } from '../src/forbidden-times.js';
import { preferredEvents } from '../src/preferred-reminders.js';
import { solarPeriod, periodText } from '../src/solar-period.js';
import { migrateRecord } from '../src/history-migrate.js';
import { mergeHistory } from '../src/backup.js';
import { tipCon, tipStar } from '../src/sky-tips.js';
import { SKY_NAMES } from '../src/sky-data/names-en-bn.js';
import { RC, rollingRing, handMarkup } from '../src/ring-clock.js';
import { palette, APP_THEMES, contrast } from '../src/plate-theme.js';

const t = offset => calculatePrayerTimes(new Date(2026,11,21+offset,12),23.9181,90.2507,360);
const day = t(0);
const h = 3600000;
test('6.0.1 · one morning boundary for the schedule, prohibition and preferred reminder',()=>{
  assert.equal(APP_VERSION,'8.1.0');
  const start = day.ishraqStart, end = day.zawalStart;
  assert.ok(start - day.sunrise > 21*60000 && start-day.sunrise < 25*60000);
  assert.equal(prohibitedIntervals(day)[0].end,start);
  assert.equal(activeProhibition(day,new Date(+start-1)).key,'sunrise');
  assert.equal(activeProhibition(day,start),null);
  const earlyEnd = new Date((+day.sunrise + +day.solarNoon)/2);
  const [event] = preferredEvents([{key:'duha',start,end,earlyEnd}]);
  assert.deepEqual(event.pref.start,earlyEnd);
  assert.deepEqual(event.pref.end,end);
  assert.equal(activeProhibition(day,end).key,'zawal');
});

test('6.0.1 · day, sunset, pre-dawn, previous full period, no rise and season edge',()=>{
  const rise = day.solarRise, set = day.solarSet;
  assert.equal(solarPeriod(rise,t).left,100);
  const mid = solarPeriod(new Date((+rise + +set)/2),t);
  assert.ok(mid.day && Math.abs(mid.left-50)<.01);
  assert.equal(mid.change, Math.round((set-rise-(t(-1).solarSet-t(-1).solarRise))/1000));
  const night = solarPeriod(set,t);
  assert.ok(!night.day && night.left===100);
  assert.equal(night.length, t(1).solarRise - set);
  assert.equal(solarPeriod(new Date(+rise-1),t).length, rise - t(-1).solarSet);
  assert.equal(solarPeriod(rise,()=>({solarRise:null})),null);
  assert.equal(periodText({...night,change:-42},false)[2][1],'42 seconds shorter');
  assert.equal(periodText({...mid,change:1},false)[2][1],'1 second longer');
  assert.doesNotMatch(JSON.stringify(periodText(mid,true)),/[a-z0-9]/i);
  const winter = calculatePrayerTimes(new Date(2026,11,21,12),65,25,120);
  assert.ok(winter.estimated && winter.ishraqStart>winter.sunrise && winter.ishraqStart<winter.zawalStart);
});

test('6.0.1 · merge morning entries once, preserve old tick, ignore invalid metadata',()=>{
  const early = {voluntary:{duha:true},morning:{ishraq:{time:+day.ishraqStart,count:2}},rakahs:{duha:2}};
  const both = {voluntary:{duha:true},morning:{...early.morning,duha:{time:+day.solarNoon-h,count:4}},rakahs:{duha:6}};
  const saved = mergeHistory({day:early},{day:both}).history.day;
  const loaded = migrateRecord(JSON.parse(JSON.stringify(saved)));
  assert.deepEqual(loaded.morning,both.morning);
  assert.equal(loaded.rakahs.duha,6);
  assert.deepEqual(loaded.voluntary,{duha:true});
  assert.deepEqual(migrateRecord({voluntary:{duha:true}}).voluntary,{duha:true});
  assert.equal(migrateRecord({...early,morning:{ishraq:{time:'x'}}}).morning,undefined);
});

test('6.0.1 · Bengali hover text keeps catalog numbers in Bengali and translates all constellations',()=>{
  const N = {...SKY_NAMES,lang:'bn'};
  for(const code of Object.keys(N.constellations)){
    const tip = tipCon({},code,6,{alt:65,az:45},N,{hr:99999,v:1,desig:'Alpha '+code});
    assert.doesNotMatch(tip.join(' '),/[a-z0-9]/i,code);
  }
  const star = tipStar({limMag:5},{hr:99999,desig:'Alpha Vir',v:1,bv:1,ra0:0,dec0:0,alt:20,az:50},N);
  assert.doesNotMatch(star.join(' '),/[a-z0-9]/i);
});

test('6.0.1 · Duha main arc with early Ishraq only, full-width prohibitions and contrast',()=>{
  const start = +day.sunrise;
  const metrics = {width:(s,fs)=>s.length*fs*.5,ink:(_,fs)=>({asc:.8*fs,desc:.2*fs})};
  const window = (k,from,to) => ({k,start:start+from*h,end:start+to*h});
  const segments = [{...window('morning',.5,5),inside:[{...window('duha',.5,5),earlyEnd:start+2*h}]},
    ...['fbsunrise','fbzawal','fbsunset'].map((k,i)=>({...window(k,i*5,i*5+.3),fb:true})),
    window('dhuhr',5.3,8),window('asr',8,10),window('maghrib',10.3,11),window('isha',11,14)];
  assert.equal(RC.LANES.length,1);
  for(const theme of APP_THEMES){
    const T = palette(theme,0.5);
    const {svg,subs,labels} = rollingRing(start,T,'en',segments,metrics);
    assert.deepEqual(subs,[]);assert.ok(labels.find(l=>l.k==='ishraq'&&l.rr===408.25));
    assert.ok(labels.some(l=>l.kind==='main' && l.text==='Duha' && l.shown));
    assert.match(svg,/rc-seg" data-k="morning"/);
    assert.doesNotMatch(svg,/data-k="duha"|data-lane="2"|NaN|undefined/);
    for (const colour of ['#00E5B0','#ED45D3','#FF3547','#F1E4C4']) assert.ok(svg.includes(colour));
    for (const [,color] of svg.matchAll(/stop-color="(#[a-f\d]{6})"/gi)) {
      assert.ok(contrast(color,T.dark?'#000000':'#ffffff')>=4.5);
    }
  }
  assert.match(handMarkup(start),/#F1E4C4/);
  assert.doesNotMatch(handMarkup(start),/#C6FF00/i);
});

test('Duha stays on the main ring after Ishraq ends in either language',()=>{
  const start = +day.ishraqStart, end = +day.zawalStart;
  const earlyEnd = Math.floor((+day.sunrise + +day.solarNoon)/2);
  const event = Object.freeze({k:'duha',start,end,earlyEnd});
  const segments = [{k:'morning',start,end,inside:[event]}];
  const measure = {width:(s,fs)=>s.length*fs*.5,ink:(_,fs)=>({asc:.8*fs,desc:.2*fs})};
  for(const lang of ['en','bn']){
    const render = t => rollingRing(t,palette('Forest',0),lang,segments,measure);
    for(const now of [start-h,start,start+60000,earlyEnd,earlyEnd+h]){
      const {pieces,labels,subs,svg}=render(now);
      assert.deepEqual(pieces.map(({k,a,b})=>[k,a,b]),[...(now<earlyEnd?[['ishraq',Math.max(now,start),earlyEnd]]:[]),['morning',Math.max(now,earlyEnd),end]]);
      assert.ok(labels.some(l=>l.kind==='main' && l.text===(lang==='bn'?'দুহা':'Duha')));
      assert.deepEqual(subs.map(({k,a,b})=>[k,a,b]),[]);
      assert.ok(svg.includes('data-start="'+earlyEnd+'" data-end="'+end+'"'));
      if(now>=earlyEnd) assert.doesNotMatch(svg,/class="seg sub rc-sub"/);
    }
    assert.equal(render(end).pieces.length,0);
    assert.equal(segments[0].inside[0],event);
  }
});
