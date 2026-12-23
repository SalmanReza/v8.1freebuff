import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readText } from './helpers/read-text.js';
import { PROHIBITED_LABELS } from '../src/forbidden-times.js';
import { RC, rollingRing, engraveTone, subTone, ringColours } from '../src/ring-clock.js';
import { APP_THEMES, palette, contrast } from '../src/plate-theme.js';
import { R_OUTER } from '../src/sky-plate.js';

test('6.0 · matched outer diameters and separated event lanes', () => {
  const edge = RC.MAIN_R + RC.MAIN_W/2;
  const extent = Number(RC.VIEW.split(' ')[2]);
  assert.ok(Math.abs(edge/extent - R_OUTER/1000) < 0.0002);
  assert.ok(RC.MAIN_W > 28);
  let outer = RC.MAIN_R - RC.MAIN_W/2;
  for (const [ri,ro] of RC.LANES) {
    assert.ok(ro < outer && ro-ri >= 30);
    outer = ri;
  }
  assert.ok(RC.FACE_R < outer);
});

test('6.0 · rolling labels stay on their own centreline across midnight in both languages', () => {
  const ms = new Date(2026,11,20,21,0).getTime(), hour = 3600000;
  const segments = [{k:'isha',start:ms-hour,end:ms+8*hour,inside:[
    {k:'witr',start:ms-hour,end:ms+8*hour},{k:'qiyam',start:ms-hour,end:ms+8*hour},
    {k:'tahajjud',start:ms+4*hour,end:ms+8*hour}]},
    {k:'fajr',start:ms+8*hour,end:ms+9*hour}];
  for (const lang of ['en','bn']) {
    const metrics = {width:(s,fs)=>s.length*fs*.6, ink:(_,fs)=>({asc:fs*.92,desc:fs*.29})};
    const ring = rollingRing(ms,palette('Obsidian'),lang,segments,metrics,{labelScale:1.5});
    assert.equal(ring.lanes,1);
    assert.deepEqual(ring.subs.map(s=>s.k),['wq']);
    assert.doesNotMatch(ring.labels.find(l=>l.kind==='sub').text,lang === 'bn' ? /তাহাজ্জুদ/ : /Tahajjud/);
    assert.match(ring.svg,lang === 'bn' ? /বিতর/ : /Witr/);
    assert.doesNotMatch(ring.svg,/data-lane="2"/);
    const labels=ring.labels.filter(l=>l.shown);
    assert.equal(labels.length,3);
    assert.equal((ring.svg.match(/startOffset="50%"/g)||[]).length,labels.length);
    for(const l of labels) {
      const pair=RC.LANES[l.lane-1];
      assert.equal(l.rr,l.k==='fajr'?408.25:pair?(pair[0]+pair[1])/2:RC.MAIN_R);
    }
    assert.doesNotMatch(ring.svg,/NaN|undefined/);
  }
});

test('6.0 · prayer label contrast in every theme', () => {
  for (const theme of APP_THEMES) {
    const p=palette(theme,0.5);
    for(const key of ['fajr','morning','dhuhr','asr','maghrib','isha']){
      const band=ringColours(p).fard(key);
      for (const colour of [band,subTone(band,p)])
        assert.ok(contrast(engraveTone(colour),colour)>=4.5,theme[0]+' '+key);
    }
  }
});

test('6.0 · localized interval names and exactly two physical tools', () => {
  assert.deepEqual(Object.values(PROHIBITED_LABELS).map(v=>v.en),['Shurūq','Zawāl','Ghurūb']);
  assert.deepEqual(Object.values(PROHIBITED_LABELS).map(v=>v.bn),['শুরূক','জাওয়াল','গুরূব']);
  const html=readText('../index.html',import.meta.url);
  const tools=html.split('id="astroTools"')[1].split('</div>')[0];
  assert.equal((tools.match(/<button /g)||[]).length,2);
  assert.match(tools,/astroRotateBtn/);
  assert.match(tools,/astroFlipBtn/);
  assert.doesNotMatch(html,/astroResetBtn/);
});
