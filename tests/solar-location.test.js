import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CivilDate,setCivilZone,civilFormat} from '../src/civil-time.js';
import {calculatePrayerTimes,dateKey} from '../src/prayer-engine.js';
import {loadKernel,preciseSunPosition} from '../src/moon-engine.js';
import {prohibitedIntervals,activeProhibition} from '../src/forbidden-times.js';
import {loadQuran} from '../src/quran/load.js';
import evidence from '../src/quran/evidence.json' with {type:'json'};
const bytes=Buffer.concat([1,2].map(i=>readFileSync(new URL('../kernel-part'+i+'/de442s.bsp.00'+i,import.meta.url))));
loadKernel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
const locations=[
  ['Asia/Dhaka',23.9181,90.2507,12,22],
  ['America/New_York',40.71,-74,3,8],['America/New_York',40.71,-74,11,1],
  ['Australia/Sydney',-33.87,151.21,10,4],['Asia/Kathmandu',27.72,85.32,2,21],
  ['Pacific/Kiritimati',1.87,-157.4,12,31],['Pacific/Pago_Pago',-14.27,-170.7,1,1],
  ['Africa/Nairobi',-1.29,36.82,6,21],['America/Santiago',-33.45,-70.67,9,6],
  ['Europe/Oslo',69.65,18.96,6,21,true],['Europe/Oslo',69.65,18.96,12,21,true],
  ['Antarctica/McMurdo',-77.85,166.66,12,21,true],['Etc/UTC',90,0,6,21,true],
  ['Etc/UTC',-90,0,6,21,true]
];
for(const [zone,lat,lon,m,d,polar=false] of locations)test(zone+' '+m+'/'+d+' '+lat,()=>{
  setCivilZone(zone);
  const day=new CivilDate(2026,m-1,d);
  const times=calculatePrayerTimes(day,lat,lon);
  assert.equal(times.precise,true);
  assert.equal(times.polar,polar);
  const a=prohibitedIntervals(times);
  assert.equal(a.length,3);
  for(const w of a) {
    assert.ok(w.start<w.end);
    assert.equal(activeProhibition(times,w.start)?.key,w.key);
    assert.equal(activeProhibition(times,w.end),null);
  }
  const order=['fajr','sunrise','ishraqStart','zawalStart','solarNoon','zawalEnd','asr','sunset','isha'];
  for(let i=1;i<order.length;i++)assert.ok(times[order[i]]>times[order[i-1]],order[i]+' out of order');
  assert.equal(dateKey(day),dateKey(times.solarNoon));
  assert.ok(a[1].end-a[1].start>110000 && a[1].end-a[1].start<155000);
  if(polar){
    assert.equal(times.solarRise,null);assert.equal(times.solarSet,null);assert.ok(times.estimated);
  }else{
    for(const [field,alt] of [['solarRise',-.833],['ishraqStart',4],['ghurubStart',3],['solarSet',-.833]]){
      const sun=preciseSunPosition(times[field],lat,lon);
      assert.ok(Math.abs(sun.altitude-alt)<.005,field+' altitude '+sun.altitude);
    }
  }
  if(zone==='Asia/Dhaka')console.log(a.map(w=>[w.start,w.end].map(t=>civilFormat('en-GB',{timeStyle:'medium'}).format(t))));
  setCivilZone(null);
});
test('evidence agrees with bundled Goodword texts in both languages',async()=>{
  const q=await loadQuran();
  for(const [key,text] of Object.entries(evidence)){
    const [n,i,j=i]=key.match(/\d+/g).map(Number);
    const start=q.surahs[n-1].start;
    for(const l of ['en','bn'])assert.equal(text[l],q[l].slice(start+i-1,start+j).join(' '));
  }
});

for (const [zone,lat,lon,m,d] of [['Europe/Oslo',69.65,18.96,1,19],['Europe/Oslo',69.65,18.96,11,27],['Europe/Helsinki',66.5,25.7,12,21]]) {
  test('short winter afternoon remains ordered and flagged '+zone+' '+m+'/'+d,()=>{
    setCivilZone(zone);
    try {
      const times=calculatePrayerTimes(new CivilDate(2026,m-1,d),lat,lon);
      assert.ok(times.estimated && times.solarRise && times.solarSet);
      assert.ok(times.asr>times.dhuhr && times.asr<times.ghurubStart && times.asr<times.sunset);
    } finally {setCivilZone(null);}
  });
}
