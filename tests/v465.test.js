/* v4.6.5: clock status is sentences, the five daily cards share one size, progress is nested stars. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { figureSvg, CENTER } from '../src/progress-figure.js';
import { RC, rollingRing } from '../src/ring-clock.js';
import { readText } from './helpers/read-text.js';

const app = readText('../src/app.js', import.meta.url);
const css = readText('../src/styles.css', import.meta.url);

// [retired in v5.8.0] the nested-ring figure, the old clock labels and sky-instrument.js were replaced (rosette, Tiered steps, Planetarium)
test.skip('v4.6.5 the progress figure: [changed in v5.7.0] nested rings again, block 0 at 12 o’clock', () => {
  const svg = figureSvg({
    fard: [true, false, false, false, false],
    sunnah: [true, true, true, true, true],
    nafl: [false, false, false, false, false],
    voluntary: [true, false]
  });
  assert.match(svg, /<g class="pf-ring sunnah closed"[^>]*><path class="pf-seg sunnah done" d="M[^"]*Z/);
  assert.match(svg, /class="pf-seg fard done"/);
  assert.match(svg, /class="pf-track fard"/);
  const first = svg.match(/class="pf-seg fard done" d="M([\d.]+) ([\d.]+)/);
  assert.ok(Number(first[1]) > CENTER && Number(first[2]) < CENTER, 'the first block starts just after 12 o’clock');
});

test('v4.6.5 the progress star starts blank and fills blue, green, yellow, red', () => {
  assert.match(css, /--ring-fard: #4C82E6;/);
  assert.match(css, /--ring-sunnah: #1E8E5A;/);
  assert.match(css, /--ring-nafl: #E8C200;/);
  assert.match(css, /--ring-vol: #C23B4E;/);
  assert.match(css, /--ring-seasonal: #E8A33D;/);
  assert.match(css, /--ring-blank-line: color-mix\(in srgb, var\(--text\) 34%, transparent\)/); // [changed in v5.7.0] an empty slot is an outline
  assert.match(css, /body\[data-mode="light"\] \{[^}]*--ring-fard: #2F6BD8;[^}]*--ring-nafl-line: transparent;[^}]*--ring-vol: #A3122E;[^}]*--ring-seasonal: #C47E10;[^}]*--ring-blank-line: color-mix\(in srgb, var\(--text\) 30%, transparent\)/s);
  assert.match(css, /\.pf\.pf-v307 \.pf-track\.seasonal \{ fill: none; stroke: var\(--ring-blank-line\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.fard \{[^}]*stroke: var\(--ring-fard\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.sunnah \{[^}]*stroke: var\(--ring-sunnah\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.nafl \{[^}]*stroke: var\(--ring-nafl\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.voluntary \{[^}]*stroke: var\(--ring-vol\)/);
  assert.match(css, /\.pf\.pf-v307 \.pf-seg\.seasonal \{[^}]*stroke: var\(--ring-vol\)/); // [changed in v5.7.0] date-specific is red
  assert.doesNotMatch(css, /--star-open-fard:/);
});

test('v4.6.5 tick circles follow the star colours on every card', () => {
  assert.match(css, /body \.part-tick\.fard\.done i,\s*body \.round-check\.layer-fard\[aria-pressed="true"\] \{[^}]*background: var\(--ring-fard\)/);
  assert.match(css, /body \.part-tick\.sunnah\.done i \{[^}]*background: var\(--ring-sunnah\)/);
  assert.match(css, /body \.part-tick\.nafl\.done i \{[^}]*background: var\(--ring-nafl\)/);
  assert.match(css, /body \.part-tick\.voluntary\.done i,\s*body \.round-check\.layer-voluntary\[aria-pressed="true"\] \{[^}]*background: var\(--ring-vol\)/);
  assert.match(css, /body \.round-check\.layer-seasonal\[aria-pressed="true"\] \{ background: var\(--ring-seasonal\); \}/);
});

test('v4.6.5 Friday Jumu‘ah opens the Sunnah and Nafl after it, the same as Dhuhr', () => {
  const sub = app.slice(app.indexOf('function toggleSubPrayer'), app.indexOf('function completionCount'));
  assert.match(sub, /fardSlotDone\(saved\.fard, prayerKey, eventDate\)/);
  assert.match(sub, /fardSlotDone\(selectionView\(eventDate\)\.fard, prayerKey, eventDate\)/);
  assert.doesNotMatch(sub, /!!selectionView\(eventDate\)\.fard\?\.\[prayerKey\]/);
  const late = app.slice(app.indexOf('function lateRecordable'), app.indexOf('function recoveryEvents'));
  assert.match(late, /const fardDone = fardSlotDone\(record\.fard, event\.key, event\.date\)/);
});

test('v4.6.5 the next event card matches the other cards: padded, compact countdown, quote in the spare space', () => {
  const html = readText('../index.html', import.meta.url);
  assert.match(html, /class="next-head"[\s\S]*id="nextName"[\s\S]*id="nextCountdownOpen"[\s\S]*class="next-quote"/);
  assert.match(css, /body \.hero-row > \.next-card \{[^}]*padding: 1\.05rem 1\.15rem \.95rem/);
  assert.match(css, /body \.hero-row > \.next-card \.next-head \{[^}]*grid-template-columns: minmax\(0, 1fr\) minmax\(8\.25rem, 10\.75rem\)/);
  assert.match(css, /body \.hero-row > \.next-card \.next-count-button \.countdown-card-value \{[^}]*font-size: clamp\(1\.05rem, 1\.5vw, 1\.45rem\)/);
  assert.match(css, /html\[lang="bn"\] body \.hero-row > \.next-card \.next-name/);
  assert.match(css, /body \.live-events-section \{ padding: \.35rem 0 \.2rem; \}/);
});

test('v4.6.5 the weather reading is centered without moving the clock or the astrolabe', () => {
  assert.match(css, /body \.weather-pane \.wx-summary \.wx-head,\s*body \.weather-pane \.wx-summary \.wx-main \{ justify-content: center; \}/);
  assert.match(css, /body \.weather-pane \.wx-summary \.wx-head,\s*body \.weather-pane \.wx-summary \.wx-place,\s*body \.weather-pane \.wx-summary \.wx-main \{[^}]*width: auto/);
  assert.doesNotMatch(css, /wx-summary \.wx-main \{[^}]*grid-template-columns/);
  assert.match(css, /body \.instrument-row > \.sky-panel\.astro-card \.astro-stage,\s*body \.instrument-row > \.clockweather-card > \.analog-clock\.ring-clock \{[^}]*width: var\(--pair-dial, 14rem\) !important/s);
  assert.match(css, /body \.instrument-row > \.clockweather-card > \.analog-clock\.ring-clock \{[^}]*margin-bottom: 0 !important/s);
  assert.match(css, /body \.instrument-row > \.sky-panel\.astro-card \.astro-stage \{[^}]*margin-bottom: 0 !important/s);
});

test('v4.6.5 astrolabe readings and the weather summary are cards, and the clock shows air quality', () => {
  assert.match(css, /\.sky-pos-line \{[^}]*border: 1px solid var\(--line\)/);
  assert.match(css, /\.weather-pane \.wx-summary \{[^}]*border: 1px solid/);
  assert.match(app, /class="wx-summary"/);
  assert.match(app, /wx-aqi-card/);
  assert.match(app, /factCard/);
});

// [retired in v5.8.0] the nested-ring figure, the old clock labels and sky-instrument.js were replaced (rosette, Tiered steps, Planetarium)
test.skip('v4.6.5 the clock matches the astrolabe, the next prayer stays labelled, and the seconds dot glides', () => {
  assert.match(css, /v4\.6\.5: the clock and the astrolabe are the same square/);
  assert.match(css, /body \.instrument-row > \.sky-panel\.astro-card \.astro-stage,\s*body \.instrument-row > \.clockweather-card > \.analog-clock\.ring-clock \{[^}]*width: var\(--pair-dial, 14rem\) !important;[^}]*height: var\(--pair-dial, 14rem\) !important/s);
  assert.match(css, /body\.clock-expanded \.clock-big-slot \.analog-clock\.ring-clock,\s*body\.astro-expanded \.astro-big-slot \.astro-stage \{[^}]*width: var\(--instrument-big\) !important;[^}]*height: var\(--instrument-big\) !important/s);
  assert.match(css, /width: var\(--strip-dial\) !important;\s*height: var\(--strip-dial\) !important/);
  assert.match(css, /--strip-dial: min\(11\.5rem, 42vw\)/);
  assert.match(css, /\.rc-label-next \{ display: block; \}/);
  assert.match(app, /const limb = \(raw > 48 \? raw : short\) \* \(381 \/ 400\)/);
  assert.match(app, /Math\.min\(box, short\) \* \(381 \/ 400\)/);
  assert.match(app, /short \* \(381 \/ 400\)/);
  assert.match(app, /frame\.second\.angle\.toFixed\(3\)/);
  assert.match(app, /clearR = RC\.RIM \+ 6/);
  assert.match(app, /outsideOnly: true/);
  assert.match(app, /if \(!out\.some\(x => !x\.openUntil && x\.kind === next\.kind && x\.key === next\.key\)\) out\.push\(next\)/);
  assert.match(app, /const must = labelDots\.filter\(d => d\.open \|\| d\.next\)/);
  assert.match(app, /chooseLines\(d, px\)/);
});

// [retired in v5.8.0] the ring clock API was replaced by Tiered steps (uses layoutLabels)
test.skip('v4.6.5 an open prayer is marked on the ring and can share one line', () => {
  const ringSrc = readText('../src/ring-clock.js', import.meta.url);
  assert.match(ringSrc, /open: group\.some\(d => d\.open\)/);
  assert.match(ringSrc, /Array\.isArray\(d\.lines\) && d\.lines\.length \? d\.lines/);
  assert.match(ringSrc, /rc-dot-now/);
  assert.match(css, /\.rc-now-core \{ fill: var\(--rc-text\)/);
  const now = new Date(2026, 11, 11, 2, 43, 0);
  const stamp = new Date(now.getTime() + 45000);
  const fajr = new Date(2026, 11, 11, 5, 12, 0);
  const names = { qiyam: 'Qiyam al-Layl', tahajjud: 'Tahajjud', witr: 'Witr', fajr: 'Fajr' };
  const events = [
    { key: 'qiyam', kind: 'voluntary', start: stamp, openUntil: fajr },
    { key: 'tahajjud', kind: 'voluntary', start: stamp, openUntil: fajr },
    { key: 'witr', kind: 'voluntary', start: stamp, openUntil: fajr },
    { key: 'fajr', kind: 'fard', start: fajr }
  ];
  const ring = rollingRing({ now, events, forbidden: [], sun: [], nextKey: 'fajr', nextKind: 'fard', names });
  const open = ring.dots.find(d => d.open);
  assert.ok(open, 'the prayers that are open now share a dot');
  assert.match(open.label, /Qiyam al-Layl/);
  assert.match(open.label, /Tahajjud/);
  assert.match(open.label, /Witr/);
  assert.equal(open.next, false);
  const next = ring.dots.find(d => d.next);
  assert.equal(next.key, 'fajr');
  for (const d of ring.dots) d.lines = [d.label];
  const u = 4.52;
  const halfW = 506, halfH = 608;
  const bounds = { x0: RC.C - halfW, y0: RC.C - halfH, x1: RC.C + halfW, y1: RC.C + halfH };
  const pockets = [
    { x0: bounds.x0 + 5, x1: bounds.x1 - 5, y0: bounds.y0 + 2, y1: RC.C - RC.RIM - 8 },
    { x0: bounds.x0 + 5, x1: bounds.x1 - 5, y0: RC.C + RC.RIM + 8, y1: bounds.y1 - 2 }
  ];
  const px = 11;
  const labels = layoutLabels(ring.dots, {
    measure: t => (t.length * px * 0.56 + 8) * u,
    lineH: px * 1.35 * u,
    bounds, clearR: RC.RIM + 6, pockets,
    nudges: [0, 8, -8, 16, -16, 28, -28],
    outs: [18, 32, 48, 66, 86],
    outsideOnly: true
  });
  assert.ok(labels.placed.some(l => l.open), 'the open prayer is labelled');
  assert.ok(labels.placed.some(l => l.next), 'the next prayer is labelled');
  for (const l of labels.placed) {
    const nx = Math.max(l.box.x0, Math.min(RC.C, l.box.x1));
    const ny = Math.max(l.box.y0, Math.min(RC.C, l.box.y1));
    assert.ok(Math.hypot(nx - RC.C, ny - RC.C) >= RC.RIM + 5, `${l.label} stays outside the rim`);
  }
});

test('v4.6.5 current status is not a second countdown', () => {
  const body = app.slice(app.indexOf('function renderTimeView('), app.indexOf('function openSettings('));
  assert.doesNotMatch(body, /clockStatusCount/);
  assert.doesNotMatch(body, /Time left in this prayer/);
  assert.match(body, /id="timePreferred"/);
  assert.match(app, /function paintPreferred\(now = new Date\(\)\)/);
  assert.match(app, /The preferred part has passed\. The window is still open\./);
  assert.match(app, /উত্তম অংশ পার হয়েছে। ওয়াক্ত এখনো খোলা।/);
  assert.match(app, /Still to record:/);
  assert.doesNotMatch(app.slice(app.indexOf('function preferredCopy('), app.indexOf('function paintPreferred(')), /countdown\(/);
  assert.match(body, /clock-status-rakahs/);
  assert.match(body, /clock-fact-card/);
  assert.match(app, /function timeAware\(now = new Date\(\), bn = false\)/);
  assert.match(app, /Almost midnight/);
  assert.match(app, /প্রায় মধ্যরাত/);
  assert.match(app, /Late night/);
  assert.match(app, /গভীর রাত/);
  assert.doesNotMatch(app, /সূর্য ডুবে গেছে।/);
  assert.doesNotMatch(body, /The sun has set\./);
  assert.match(app, /const plainTitle = timeAware\(new Date\(\), bn\)\.word;/);
  assert.match(app, /\[line\?\.text,dateNote\]\.filter\(Boolean\)\.join\(' '\)/);
  assert.doesNotMatch(body, /RAK'AH/);
});

test('v4.6.5 the five daily cards share one size and one arrangement', () => {
  assert.match(css, /grid-template-areas: "title title" "when remaining"/);
  assert.match(css, /body #prayerGrid \.prayer-card,\s*\nbody #voluntaryList \.voluntary-item:not\(\.other-voluntary-card\) \{[^}]*min-height: 5\.65rem/s);
  assert.match(css, /body #voluntaryList \.other-voluntary-card \{[^}]*min-height: 5\.65rem/s);
});

test('v4.6.5 a recorded other voluntary prayer has one undo and no circles or total box', () => {
  const html = app.slice(app.indexOf('function otherEntryHtml'), app.indexOf('function bindOtherEntries'));
  assert.doesNotMatch(html, /data-other-extra|Enter the total|vol-extra|data-other-tick|part-tick/);
  const undo = app.slice(app.indexOf('function undoNewestOther'), app.indexOf('function otherUndoButton'));
  assert.match(undo, /newestOtherIndex/);
  assert.match(undo, /lowerOtherEntry\(dateText, index, 0\)/);
  assert.match(undo, /playUndoSound\('voluntary'\)/);
  assert.match(app, /\$\{otherUndoButton\(date, entries\)\}/);
});

test('v4.6.5 undo prayer plays the mark-complete click in reverse on every recorded card', () => {
  const sound = readText('../src/sound.js', import.meta.url);
  assert.match(sound, /export function playReversedCompletion/);
  assert.match(sound, /playReversedCues\(soundCues\(\{ layer: voice, ticked: true, step: 1 \}\)/);
  assert.match(app, /function playUndoSound\(layer\)/);
  assert.match(app, /if \(!state\.sound \|\| state\.tickSound === false\) return;\s*playReversedCompletion\(layer, state\.tickStyle, window\)/);
  const weekly = app.slice(app.indexOf('function undoWeeklyRecord'), app.indexOf('function recordedRakahTotal'));
  assert.match(weekly, /playUndoSound\('fard'\)/);
  assert.match(weekly, /playUndoSound\(layerOf\(layer, key\)\)/);
});

test('v4.6.5 the progress key is a small smooth disc and the tally line is hidden', () => {
  assert.match(css, /\.legend-dot \{[^}]*width: 0\.75rem/);
  assert.match(css, /\.legend-dot \{[^}]*mask: var\(--legend-disc\)/);
  assert.match(css, /\.legend-dot\.voluntary \{[^}]*data:image\/png/);
  assert.match(css, /\.legend-dot\.nafl \{[^}]*data:image\/png/);
  assert.doesNotMatch(css, /\.legend-dot\.voluntary \{ background: var\(--layer-hillah\)/);
  assert.match(css, /body \.progress-caption,\s*body \.home-board \.progress-caption \{ display: none !important; \}/);
});

// [retired in v5.8.0] the nested-ring figure, the old clock labels and sky-instrument.js were replaced (rosette, Tiered steps, Planetarium)
test.skip('v4.6.5 the astrolabe and its switches stay vector-sharp, and the switches are true circles', () => {
  const html = readText('../index.html', import.meta.url);
  assert.match(html, /id="astroRotateBtn"[^>]*aria-pressed="false"/);
  assert.match(html, /class="tool-face"[^>]*preserveAspectRatio="xMidYMid meet"/);
  assert.match(html, /class="tool-rim"/);
  assert.match(css, /body \.astro-tools \.astro-tool \{[^}]*aspect-ratio: 1 \/ 1;[^}]*border: 0;/s);
  assert.match(css, /body \.astro-tools \.astro-tool \.tool-rim \{ fill: var\(--si-face\); stroke: var\(--si-rim\)/);
  assert.match(css, /body \.astro-tools \.astro-tool::before,\s*body \.astro-tools \.astro-tool::after \{ content: none;/);
  assert.match(css, /body \.astro-stage \{ filter: none; \}/);
  assert.doesNotMatch(css, /\.astro-svg \{ backface-visibility: hidden; \}/);
  assert.doesNotMatch(css, /body \.astro-stage \{ perspective: 900px; \}/);
  assert.match(css, /body \.astro-stage\.is-flipping \{ z-index: 2; perspective: 900px; \}/);
  const astro = readText('../src/astrolabe.js', import.meta.url);
  assert.match(astro, /const r = n => Math\.round\(n \* 10\) \/ 10;/, 'the locked geometry file stays at tenths');
  const inst = readText('../src/sky-instrument.js', import.meta.url);
  assert.match(inst, /d \+= `\$\{pen \? 'L' : 'M'\}\$\{f\(p\.x\)\} \$\{f\(p\.y\)\}`;/, 'the live plate keeps hundredths');
  assert.match(inst, /id="siDiscMask"/);
  assert.match(inst, /mask="url\(#siDiscMask\)"/);
  assert.doesNotMatch(inst, /clip-path="url\(#siPhotoClip\)"/);
});
