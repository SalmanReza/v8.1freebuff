import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadKernel } from '../src/moon-engine.js';
import { skyAt } from '../src/sky-engine.js';
import { planetOpacity, planetVisibility, skyBrightness } from '../src/sky-brightness.js';
import { plateSVG, STYLES } from '../src/sky-plate.js';
import { palette } from '../src/plate-theme.js';
import { SKY_NAMES } from '../src/sky-data/names-en-bn.js';
import { readText } from './helpers/read-text.js';

test('Savar on 21 December 2026: individual dawn fades and no invisible targets',()=>{
  const bytes = Buffer.concat([1,2].map(i=>readFileSync(new URL('../kernel-part'+i+'/de442s.bsp.00'+i,import.meta.url))));
  loadKernel(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  const at = hm=>skyAt(Date.parse('2026-12-21T'+hm+':00+06:00'),23.9181,90.2507,[]);
  const early=at('05:41'), dusk=at('06:15'), day=at('07:41');
  assert.equal(planetOpacity(early,early.now.jupiter),1);
  const fading=planetOpacity(dusk,dusk.now.jupiter);
  assert.ok(fading>0 && fading<1);
  for(const n of ['mercury','mars','jupiter']) assert.equal(planetOpacity(day,day.now[n]),0,n);
  assert.ok(planetOpacity(day,day.now.venus)>0 && planetOpacity(day,day.now.venus)<0.5);
  assert.equal(planetVisibility(day,day.now.saturn),0);
  assert.equal(planetOpacity(day,day.now.saturn),0.18);
  for (const lang of ['en','bn']) for(const flipped of [false,true]){
    const D={N:{...SKY_NAMES,lang},lines:{lines:{}},byHr:new Map()};
    const {svg}=plateSVG(day,palette('Forest',1),STYLES.B,D,{lang,flipped});
    assert.doesNotMatch(svg,/data-body="(mars|jupiter|mercury)"/);
    assert.match(svg,/data-body="sun" opacity="1.00"/);
    assert.match(svg,/data-horizon="below"[^>]*data-body="saturn"/);
    assert.match(svg,/data-body="venus"/);
    assert.match(svg,/data-body="moon"/);
  }
});

test('Angular glare, horizon tracking and dusk recovery',()=>{
  const sky=alt=>({now:{sun:{alt,az:180}},bright:skyBrightness({alt,az:180},null)});
  const p={mag:-4.8,alt:30,az:150,elong:60};
  const day=sky(15);
  assert.equal(planetOpacity(day,{...p,elong:2}),0);
  assert.ok(planetOpacity(day,{...p,elong:25})<planetOpacity(day,p));
  assert.equal(planetOpacity(day,{...p,alt:0}),0);
  assert.ok(planetOpacity(day,{...p,alt:-1})<0.18);
  const j={...p,mag:-2.3};
  const weights=[4,0,-3,-6,-9,-12,-16].map(alt=>planetOpacity(sky(alt),j));
  assert.equal(weights[0],0);
  assert.equal(weights.at(-1),1);
  assert.ok(weights.every((w,i)=>!i || w>=weights[i-1]));
});

test('Windows and package metadata target Node 24',()=>{
  const read = f=>readText('../'+f,import.meta.url);
  assert.equal(JSON.parse(read('package.json')).engines.node,'24.x');
  assert.equal(JSON.parse(read('package-lock.json')).packages[''].engines.node,'24.x');
  assert.match(read('BUILD-WINDOWS.ps1'),/nodeMajor -ne '24'/);
});

import { centreLayout, inkBounds, rollingRing } from '../src/ring-clock.js';

const metrics = {
  width:(s,f)=>[...s].length*f*.55,
  ink:(s,f)=>({asc:f*.78,desc:f*.15,left:-f*.025,right:[...s].length*f*.55-f*.05})
};

test('At 08:05 the curved Ishraq and Duha labels read upright across the nine o’clock line',()=>{
  const at=(h,m)=>+new Date(2026,11,21,h,m);
  const start=at(7,5), end=at(11,50), earlyEnd=at(9,17);
  const morning={k:'morning',start,end,inside:[{k:'duha',start,end,earlyEnd}]};
  for (const lang of ['en','bn']) {
    const {svg,labels}=rollingRing(at(8,5),palette('Forest',0),lang,[morning],metrics,{labelScale:1.5});
    const arcs=[...svg.matchAll(/<path id="rcL\d+" d="M[^A"]+A([\d.]+),[\d.]+ 0 [01] ([01]) /g)];
    assert.equal(arcs.length,2);
    assert.deepEqual(arcs.map(a=>a[2]),['0','1']);
    assert.deepEqual(labels.map(l=>l.rr),[408.25,408.25]);
    assert.equal(svg.match(/startOffset="50%"/g).length,2);
  }
});

test('Clock layout centres all visible lines and accounts for the live seconds',()=>{
  for(const p of [
    {lang:'en',hm:'8:06',side:['AM','20'],dateLines:['Monday, 21 December 2026','11 Rajab 1448 AH']},
    {lang:'bn',hm:'৮:০৬',above:'সকাল',side:['২০'],dateLines:['সোমবার, ২১ ডিসেম্বর ২০২৬','১১ রজব ১৪৪৮']},
    {lang:'en',hm:'22:59',side:['59'],dateLines:[]}
  ]){
    const {glyphs}=centreLayout({...p,measure:metrics});
    const b=inkBounds(glyphs,metrics);
    assert.ok(Math.abs((b.y0+b.y1)/2-500)<1e-6);
    const live=glyphs.map(g=>({textContent:g.cls==='rc-sec'?'1':g.text}));
    assert.deepEqual(inkBounds(glyphs,metrics,live),b);
    assert.ok(Number.isFinite(b.x0)&&b.x0<500&&b.x1>500);
  }
});
