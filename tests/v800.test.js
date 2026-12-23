import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STARS} from '../src/sky-data/bsc5-stars.js';
import {SKY_NAMES} from '../src/sky-data/names-en-bn.js';
import {CONSTELLATION_LINES} from '../src/sky-data/constellation-lines.js';
import {loadKernel} from '../src/moon-engine.js';
import {skyAt,altAz} from '../src/sky-engine.js';
import {plateSVG,prepare,STYLES} from '../src/sky-plate.js';
import {palette} from '../src/plate-theme.js';
import {inspectRecord,serializeLocal,restoreArchive,exportRecords,readRecords} from '../src/record-store.js';
import {evidenceFor} from '../src/prayer-evidence.js';

test('BSC5 coordinates, HR identities and vector altitude over both hemispheres',()=>{
  assert.ok(STARS.length>9000);
  assert.equal(new Set(STARS.map(x=>x[0])).size,STARS.length);
  const sirius=STARS.find(s=>s[0]===2491);
  assert.ok(Math.abs(sirius[1]-101.287)<.002 && Math.abs(sirius[2]+16.716)<.002);
  for(const lat of [-78,-23,0,23.9181,80]){
    for(const [,ra,dec,v] of STARS){
      assert.ok(ra>=0&&ra<360&&Math.abs(dec)<=90&&Number.isFinite(v));
      const d=Math.PI/180,H=(109-ra)*d,p=lat*d,q=dec*d;
      const east=-Math.cos(q)*Math.sin(H);
      const north=Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(H);
      const up=Math.sin(p)*Math.sin(q)+Math.cos(p)*Math.cos(q)*Math.cos(H);
      const [alt,az]=altAz(ra,dec,109,lat);
      assert.ok(Math.abs(alt-Math.atan2(up,Math.hypot(east,north))/d)<1e-8);
      assert.ok(Math.abs(Math.sin((az-Math.atan2(east,north)/d)*d/2))<1e-9);
    }
  }
});
test('All below-horizon stars are addressable across two plates and dimmed bodies retain real positions',()=>{
  const buf=Buffer.concat([1,2].map(i=>readFileSync(new URL('../kernel-part'+i+'/de442s.bsp.00'+i,import.meta.url))));
  loadKernel(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
  for(const [lat,lon] of [[23.9181,90.2507],[-33.87,151.21],[0,0],[89,10]]){
    const s=skyAt(Date.parse('2026-12-22T13:26:00Z'),lat,lon,STARS);
    const data={N:{...SKY_NAMES,lang:'en'},lines:{lines:CONSTELLATION_LINES}};
    prepare(s,data);
    const indices=new Set();
    for(const pole of [1,-1]){
      const view=plateSVG(s,palette('Abyss'),STYLES.B,data,{pole});
      assert.ok(!/NaN|undefined/.test(view.svg));
      for(const [, ,idx] of view.starsXY)indices.add(idx);
      for(const [name,b] of Object.entries(s.now))if(b.alt<=0)
        assert.ok(view.svg.includes('data-horizon="below" data-body="'+name+'"'),name);
    }
    s.stars.forEach((star,i)=>{if(star.alt<=0)assert.ok(indices.has(i),'HR '+star.hr)});
  }
});
test('Morning references stay distinct in both languages and show the Quran first',()=>{
  for(const lang of ['en','bn']){
    const early=evidenceFor('ishraq','hanafi',lang),late=evidenceFor('duha','hanafi',lang);
    for(const phase of [early,late]){
      assert.equal(phase.items[0].kind,'quran');
      assert.equal(phase.items[1].kind,'hadith');
      assert.ok(phase.items.every(i=>i.ref && i.text));
    }
    assert.notEqual(early.items[0].text,late.items[0].text);
    assert.notEqual(early.items[1].text,late.items[1].text);
  }
});
test('Lazy records, corrections, legacy files and gzip restore retain all fields',async()=>{
  const a='2004-01-01',b='2026-12-22';
  const history={[a]:{at:{x:[8,320]},ignored:{q:true},xyz:[null,2,false],morning:{ishraq:{count:2,at:123}}},[b]:{fard:{isha:true}}};
  const v=JSON.parse(serializeLocal({history},b));
  const h=restoreArchive(v.history,v.archive);
  assert.equal(typeof Object.getOwnPropertyDescriptor(h,a).get,'function');
  assert.deepEqual(inspectRecord(h,a),history[a]);
  assert.equal(typeof Object.getOwnPropertyDescriptor(h,a).get,'function');
  assert.deepEqual(h,history);
  h[a].at.x[1]=321;
  const file=await exportRecords({history:h},{},'8.1.0');
  assert.deepEqual((await readRecords(file)).data.history,h);
  const legacy=new Blob([JSON.stringify({data:{history}})]);
  assert.deepEqual((await readRecords(legacy)).data.history,history);
  await assert.rejects(readRecords(file.slice(0,30)));
});
