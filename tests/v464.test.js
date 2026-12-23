import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { progressLead } from '../src/progress-lines.js';
import { readText } from './helpers/read-text.js';

test('v4.6.4 the progress title is the first dictionary word, not Today again', () => {
  // [changed in v4.6.5] the title is the time of day; the line under it is the whole sentence
  assert.deepEqual(progressLead("You've finished Dhuhr — a pause well spent."), { word: "You've", rest: 'finished Dhuhr — a pause well spent.' });
  assert.deepEqual(progressLead('Nice, Dhuhr is done — a calm pause.'), { word: 'Nice', rest: 'Dhuhr is done — a calm pause.' });
  assert.deepEqual(progressLead('যোহর হয়ে গেছে — শান্ত বিরতি।'), { word: 'যোহর', rest: 'হয়ে গেছে — শান্ত বিরতি।' });
  assert.deepEqual(progressLead('Done.'), { word: 'Done', rest: '' });
  assert.deepEqual(progressLead(''), { word: '', rest: '' });
  const app = readText('../src/app.js', import.meta.url);
  assert.match(app, /const plainTitle = timeAware\(new Date\(\), bn\)\.word;/);
  assert.match(app, /summary\.great \? praiseTitle\('great', titleCtx\) : summary\.good \? praiseTitle\('good', titleCtx\) : status \? status\.title : plainTitle/);
  assert.match(app, /\[line\?\.text,dateNote\]\.filter\(Boolean\)\.join\(' '\)/);
  assert.doesNotMatch(app, /const plainTitle = lang\(\) === 'bn' \? 'আজ' : 'Today'/);
  assert.match(app, /pendingLineRefresh/);
});

test('v4.6.4 rotate turns off when a page opens, and the button is on, off, then reset', () => {
  const app = readText('../src/app.js', import.meta.url);
  const time = app.slice(app.indexOf('function openTimeView'), app.indexOf('function moveInstrumentsToAstroPage'));
  const astro = app.slice(app.indexOf('function openAstroView'), app.indexOf('let astroViewKey'));
  assert.match(time, /releaseAstroRotate\(\)/);
  assert.match(astro, /releaseAstroRotate\(\)/);
  assert.match(app, /let avRotateStep = 0;/);
  assert.match(app, /if \(avRotateStep === 0\) \{ avRotateStep = 1; setAstroRotate\(true\); return; \}/);
  assert.match(app, /if \(avRotateStep === 1\) \{ avRotateStep = 2; setAstroRotate\(false\); haltAstroMotion\(\); return; \}/);
  assert.match(app, /avDial\.reset\(\)/);
  assert.match(app, /Rotate the astrolabe: off \(click to reset\)/);
  assert.match(app, /'Rotate the astrolabe: off \(click to reset\)':'আসট্রোলেব ঘোরান: বন্ধ \(আগের জায়গায় ফেরাতে ক্লিক করুন\)'/);
  const saved = app.slice(app.indexOf('function persistAstro'), app.indexOf('function persistAstro') + 400);
  assert.doesNotMatch(saved, /avRotateOn|avRotateStep/);
  assert.match(app, /cycleAstroRotate\(\)/);
  assert.doesNotMatch(app, /setAstroRotate\(!avRotateOn\)/);
});

// [retired in v5.8.0] sky-instrument.js was replaced by the Planetarium sky plate (uses siSunMarkup, siMoonMarkup)
test.skip('v4.6.4 the sun and moon keep the NASA discs, inside an engraved limb, at 4K', () => {
  const sun = siSunMarkup();
  const moon = siMoonMarkup(8.2);
  assert.match(sun, /href="sky\/sun\.png"/);
  assert.match(sun, /class="si-sun-disc" r="10\.7"/);
  assert.match(sun, /class="si-jewel si-sun-jewel"/);
  assert.doesNotMatch(sun, /si-pointer|si-sun-glow|si-sun-ray/);
  assert.match(moon, /href="sky\/moon\.png"/);
  assert.match(moon, /class="av-moon-turn"/);
  assert.match(moon, /class="si-jewel si-moon-jewel"/);
  const rings = [...sun.matchAll(/<circle class="si-tick" r="([\d.]+)"/g)].map(m => Number(m[1]));
  assert.ok(rings.length === 1 && rings[0] < 10.7, 'the engraved ring stays inside the limb');
  const globe = readText('../src/sky-globe.js', import.meta.url);
  assert.match(globe, /0\.40 \+ 0\.60 \* z/);
  assert.match(globe, /canvas\.width = 2048/);
  assert.match(globe, /sky\/sun\.png/);
  assert.match(globe, /sky\/moon\.png/);
  for (const name of ['sun.png', 'moon.png']) {
    const buf = readFileSync(new URL(`../public/sky/${name}`, import.meta.url));
    assert.equal(buf.readUInt32BE(0), 0x89504e47, `${name} is a PNG`);
    assert.ok(buf.readUInt32BE(16) >= 2048 && buf.readUInt32BE(20) >= 2048, `${name} is 4K-class`);
  }
});
