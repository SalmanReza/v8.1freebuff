import test from 'node:test';
import assert from 'node:assert/strict';
import { skyStops,skySampler,skyPhase } from '../src/sky-cycle.js';
import { daypartIconMarkup,daypartLabel } from '../src/daypart-icon.js';
import { APP_THEMES,palette } from '../src/plate-theme.js';
import { rollingRing,RC } from '../src/ring-clock.js';
import { ALL_FONTS,fontLabel } from '../src/ui-fonts.js';
import { rewardLine } from '../src/reward-grammar.js';
import { readText } from './helpers/read-text.js';

const at=h=>Date.UTC(2026,11,21)+h*3600000;
const times={fajr:at(5),sunrise:at(6),ishraqStart:at(6.5),solarNoon:at(12),asr:at(16),sunset:at(17),maghrib:at(17),isha:at(19)};
const stops=skyStops(times,{fajr:at(29)});
const sample=skySampler(stops);
const part=(k,start,end)=>({k,start:at(start),end:at(end)});
const inside=[part('qiyam',19,29),part('witr',19,29),part('tahajjud',25,29)];
const pieces=[{...part('isha',19,23),inside},{...part('nightOnly',23,29),inside}];
const metrics={width:(s,size)=>s.length*size*.52,ink:(_,size)=>({asc:.78*size,desc:.22*size})};
test('A continuous local solar cycle drives the rings and 16 distinct bilingual progress icons',()=>{
  const phases=new Set();
  for(const [time,col,phase] of stops){
    assert.equal(sample(time).toLowerCase(),col.toLowerCase());
    if (phase) {
      phases.add(phase);
      assert.equal(skyPhase(stops,time),phase);
      assert.match(daypartLabel(phase,'bn'),/[অ-হ]/);
    }
  }
  assert.equal(skyPhase(stops,at(16)),'asr');
  assert.equal(skyPhase(stops,at(25)),'third');
  assert.equal(phases.size,16);
  for (const dark of [false,true]) assert.equal(new Set([...phases].map(phase=>daypartIconMarkup(phase,dark))).size,16);
  assert.equal(sample(at(5)).toLowerCase(),sample(at(29)).toLowerCase());
});
test('One voluntary lane, no duplicate night label across midnight, exact Tahajjud boundary',()=>{
  assert.equal(RC.LANES.length,1);
  const colors=new Set();
  for (const theme of APP_THEMES) for(const lang of ['en','bn']){
    const r=rollingRing(at(21),palette(theme),lang,pieces,metrics,{stops});
    assert.equal(r.subs.length,1);
    assert.equal(r.subs[0].b,at(29));
    assert.deepEqual(r.labels.filter(l=>l.kind==='sub'&&l.shown).map(l=>l.k),['wq']);
    assert.doesNotMatch(r.svg,/tahajjud-divider/);
    const label=h=>rollingRing(at(h),palette(theme),lang,pieces,metrics,{stops}).labels.find(l=>l.kind==='sub');
    assert.doesNotMatch(label(24.99).text,/Tahajjud|তাহাজ্জুদ/);
    assert.match(label(25).text,/Tahajjud|তাহাজ্জুদ/);
    assert.match(label(28.99).text,/Q·W·T|কি·বি·তা/);
    assert.ok(label(28.99).inset);
    colors.add([...r.svg.matchAll(/stop-color="([^"]+)"/g)].map(x=>x[1]).join(' '));
  }
  assert.equal(colors.size,1);
  const late=rollingRing(at(26),palette('Forest'),'en',pieces,metrics,{stops});
  assert.equal(late.subs[0].a,at(26));
  assert.doesNotMatch(late.svg,/class="tahajjud-divider"[^>]* d="[^"]*L/);
  assert.doesNotMatch(rollingRing(at(29),palette('Forest'),'en',pieces,metrics,{stops}).svg,/tahajjud-divider/);
});
test('All 21 picker options have native Bengali labels and an English equivalent',()=>{
  assert.equal(ALL_FONTS.length,21);
  for (const {id} of ALL_FONTS) {
    assert.doesNotMatch(fontLabel(id,'bn'),/[A-Za-z]/);
    assert.match(fontLabel(id,'bn'),/[অ-হ]/);
    assert.match(fontLabel(id,'en'),/[A-Za-z]/);
  }
});
test('Reward reopens exclude the prior text and preserve the accepted choice on redraw',()=>{
  for(const lang of ['en','bn']){
    const ev={kind:'fard',key:'isha',rakahs:4,lang,dateKey:'2026-12-21'};
    const recent=[],wording=[];
    for(let count=0;count<18;count++){
      const pick=rewardLine({...ev,count,recent,wording,excludeId:recent.at(-1),excludeText:wording.at(-1)});
      assert.ok(pick);
      assert.notEqual(pick.text,wording.at(-1));
      assert.equal(rewardLine({...ev,pin:pick.pin}).text,pick.text);
      recent.push(pick.id);
      wording.push(pick.text);
    }
  }
});
test('Retired historical content stays out of the UI and the active reading plan remains',()=>{
  const src=readText('../src/app.js',import.meta.url);
  assert.doesNotMatch(src,/daily-reflections\.js|daily-content\.js|sections\.js|Dated events and historical context|verseSeconds/);
  assert.match(src,/renderTodaysPortion/);
  assert.doesNotMatch(src,/function syncPreferenceIndex|preferencesIndex/, 'v8.1.0 (J): the Settings sidebar is removed');
});

import {normalizeAppearance} from '../src/appearance.js';
import {loadQuran} from '../src/quran/load.js';
import {splitBackup} from '../src/backup.js';

test('v8 keeps the last applied palette and drops solar and system mode',()=>{
  for(const themeMode of ['solar','manual','system']){
    const migrated=normalizeAppearance({theme:'Forest',themeMode,nightTheme:'Abyss',dayTheme:'Sakura'});
    assert.equal(migrated.manualTheme,'Evergreen');
    assert.equal(migrated.theme,'Evergreen');
    assert.ok(!('themeMode' in migrated));
  }
});
test('Font and theme selections migrate from both previous storage schemas and round trip',()=>{
  for(const lang of ['bn','en']){
    const s=normalizeAppearance({language:lang,uiFont:'tiro',enFont:'lato',theme:'Dawn Peach',themeFade:true});
    assert.equal(s.fontEn,'sourcesans');assert.equal(s.fontBn,'tiro');
    assert.equal(s.font,lang==='en'?'sourcesans':'tiro');
    assert.equal(s.theme,'Sunrise');
    assert.deepEqual(splitBackup(s).unknown,[]);
    assert.deepEqual(normalizeAppearance({...splitBackup(s).clean,language:lang}),s);
  }
  assert.equal(normalizeAppearance({font:'inter'}).fontEn,'inter');
  assert.equal(normalizeAppearance({font:'solaiman'}).fontBn,'solaiman');
  assert.equal(normalizeAppearance({dayTheme:'Midnight'}).dayTheme,undefined);
  assert.equal(normalizeAppearance({nightTheme:'Sakura'}).nightTheme,undefined);
});
test('Both offline Goodword editions contain all numbered verses in Unicode',async()=>{
  const q=await loadQuran();
  for(const [lang,id] of [['en','en.goodword.2025'],['bn','bn.goodword.2023']]){
    assert.equal(q.sources[lang].id,id);
    assert.equal(q[lang].length,6236);
    for(const text of q[lang]){
      assert.match(text,lang==='bn'?/[অ-হ]/:/[a-z]/i);
      assert.doesNotMatch(text,/[�<>]/);
    }
  }
});
