import {inspectRecord,restoreArchive,serializeLocal,readRecords,exportRecords} from './record-store.js';
import { preview, smoothBodies } from './celestial-art.js';
import { planetVisibility } from './sky-brightness.js';
import {scheduleEdges,scheduleMessage,transitionName} from './schedule-notice.js';
import {phaseKey,validMorningCount,reminderOccurrences,migrateMorningReminders,morningBoundary,splitMorning,morningName,morningView} from './morning.js';
import {CivilDate as Date,civilFormat,setCivilZone} from './civil-time.js';

import { skyStops } from './sky-cycle.js';
import { solarPeriod, periodText } from './solar-period.js';
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';
import { invoke } from '@tauri-apps/api/core';
import { listen, emit } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { TrayIcon } from '@tauri-apps/api/tray';
import { enable as enableAutostart, disable as disableAutostart, isEnabled as isAutostartEnabled } from '@tauri-apps/plugin-autostart';
import { calculatePrayerTimes, dateKey, jafariMidnight, CALCULATION_METHODS, SCHOOLS, HIGH_LATITUDE_RULES, DEFAULT_PROFILE, sanitizeProfile, presetForSchool, isShiaProfile } from './prayer-engine.js';
import { parseCoordinates, isGoogleMapsUrl } from './location.js';
import { PRAYER_GUIDANCE } from './islamic-content.js';
import { weekStart, sevenCycleDates, weeklyFardTally, isFridayDhuhr, fardSlotDone, FRIDAY_DHUHR_LABEL, WEEK_DAY_LABELS, FRIDAY } from './weekly-cycle.js';
import { shortcutFor, pageScrollDistance, carouselArrowDelta } from './keyboard.js';
import { figureSvg, figureChanges, progressSummary, figureKey } from './progress-figure.js';
import { parseTowns, findTown, townLine, ensureTowns, searchPlace, COUNTRY_NAMES } from './towns.js';
import { slotLabel, slotShortLabel, fardPartLabel, prayerParts, FARD_RAKAHS, findSlot, layerState, splitVoluntary, isSeasonal, FRIDAY_FARD_OPTIONS, fridayFardOptionLabel, fridayFardChoice, fridayFardRakahs } from './prayer-layers.js';
import { counterLabel, showsControls, stepIndex, reconcileIndex, wrapIndex } from './carousel.js';
import { playCues, soundCues, sanitizeTickStyle, DEFAULT_TICK_STYLE, playReversedTick, playReversedCompletion } from './sound.js';
import { trayTooltipText } from './tray-tooltip.js';
import { PROHIBITED_LABELS } from './forbidden-times.js';
import { parseReminderMinutes, sanitizeReminderMap, sanitizeLeadMap, isReminderDue, preReminderFireAt, PRE_REMINDER_MAX } from './reminder-schedule.js';
import { APP_VERSION, copyrightText, versionLabel, BRAND_MARK_SVG } from './branding.js';
import { normalizeAppearance } from './appearance.js';
import { EN_FONTS, UI_FONTS, DEFAULT_FONT, sanitizeUiFont, sanitizeEnFont, migrateFont, uiFontStack, enFontStack } from './ui-fonts.js';
import { dayStatus } from './day-status.js';
import { loadReading, readingLoaded, presentPassage, momentTheme, hasTheme, hasTagged, BLESSED_TITLE, READ_MORE, READ_LESS, FULL_SECTION, TODAYS_PORTION } from './blessed-reminder.js';
import { normalizeLine, progressLine, recentIdsWithin, VOLUNTARY_HEADS_UP_MINUTES, praiseTitle } from './progress-lines.js';
import { analyzeHabits, pickSuggestion, addDaysKey } from './habits.js';
import { lockInstant, dayIsLocked, nextWatermark, sealRecord, lockKey, lockTip } from './tick-lock.js';
import { recordingOpen, partRecordable, orderLocks } from './recording-window.js';
import { phraseLines, highestKind, rewardSeconds, rewardLine } from './recognition.js';
import { precedingFard, recoveryEligible, recoverableFards, RECOVERY_CONFIRM, RECOVERY_RULE, recoveryItemId, parseRecoveryItemId } from './recovery.js';
import { parseBackup, splitBackup, mergeHistory, sanitizeHijriAdjust, settingsFromBackup, HIJRI_ADJUST_OPTIONS } from './backup.js';
import { nextEclipse, clearEclipseCache } from './eclipse.js';
import { createTipController, TIP_TIMING } from './plate-tooltip.js';
import { celestialSky, tonightPlan, nextMoonPhases, nextMeteorShowers, nextConjunctions, nextOppositions, compassOf } from './celestial-guide.js';
const AV = Object.freeze({ size: 1000, cx: PLATE_CX, cy: PLATE_CY, plateR: PLATE_RP }); // v5.8.0 Sky Plate geometry (sky-plate.js)
import { DialPhysics } from './dial-physics.js';
import { dialSurface } from './dial-surface.js';
import { RC, rollingRing, faceMarkup, handMarkup, centreLayout, inkBounds } from './ring-clock.js'; // v5.8.0 Tiered-steps clock
import { clockPalette, astroPalette, mix as mixColour, ensureContrast } from './theme-contrast.js';
import { APP_THEMES as THEMES, THEME_BN, rosetteColours, palette } from './plate-theme.js';
import { plateSVG, prepare as preparePlate, STYLES as PLATE_STYLES, CX as PLATE_CX, CY as PLATE_CY, RP as PLATE_RP } from './sky-plate.js'; // v5.8.0 Sky Plate
import { skyAt, kernelReady } from './sky-engine.js';
import { tipStar, compass as skyCompass } from './sky-tips.js';
import { STARS as BSC5_STARS } from './sky-data/bsc5-stars.js';
import { CONSTELLATION_LINES } from './sky-data/constellation-lines.js';
import { SKY_NAMES } from './sky-data/names-en-bn.js';
import { PLANETS, planetEquatorial, altAzOf, nextCrossing, precisePlanetSky, planetAngular, planetIllumination, fittedDiscRadii, sunPlateRadius, planetFloorRadius, planetSpinDegrees, sunSpinDegrees, moonLibrationDegrees } from './planets.js';
import { weatherWall, weatherUrl, airQualityUrl, normalizeWeather, normalizeAir, cacheMatches, weatherNow, next24, weatherKind, weatherText, weatherIcon, fmtNum, fmtTemp, tempHtml, updatedText, aqiText, aqiBand, windDirText, windArrowHtml, REFRESH_MS, CACHE_KEY as WEATHER_CACHE_KEY } from './weather.js';
import { sanitizePrefReminders, defaultPrefReminders, dueReminders, pruneSent, reminderText, supportedKeys, PREF_DEFAULT_MINUTES } from './preferred-reminders.js';
import { ticksForTotal, tickPlan, validateExtraRakahs, toggleTick, applyExtra, allowsExtraInput, normalizeTicks, TICK_LIMIT, tickAllowed, extraErrorText as extraErrorMessage, isWitr, tickLabels, qiyamBreakdown, inTahajjudTime, qiyamRecordInTahajjud } from './voluntary-ticks.js';
import { sanitizeVoluntarySeconds, VOLUNTARY_SECONDS_DEFAULT } from './voluntary-rewards.js';
import { migrateHistory } from './history-migrate.js';
import { sunPosition as approxSunPosition, moonPosition as approxMoonPosition, moonPhase as approxMoonPhase, phaseName, moonPass as approxMoonPass, sunIntensity, moonLitPath } from './sky.js';
import { loadBundledKernel, ephemerisReady, preciseSunPosition, preciseMoonPosition, preciseMoonPhase, preciseMoonPass, preciseAngularDiameters, crescentHijriOfDay, crescentMonthLength, dayNumberOfLocalDate, lunationOf, monthStartEvening, hijriOfLunation, eveningCrescent, ymdOfDayNumber } from './moon-engine.js';
import tzlookup from './vendor/tz-lookup.js';
import { planJuz, todaysPortion, readStore, setRead, isRead, readCount, behindList, clearLegacyReading, yearReadCount, storedYears, planProgressLine, behindLine, yearLine, sanitizeReadingBackup, mergeReading, writeStore, PLAN_TEXT } from './reading-plan.js';
import { platePoint, plateRadiusOf, platePointFromHorizon, plateScalePerDegree, parallacticDegrees, bodyRadii, jewelRadius, sunAngularDiameter, moonAngularDiameter, localSiderealDegrees } from './astrolabe.js';
import { preferredWindow as basePreferredWindow, preferredState } from './preferred-times.js';
import { cardNote } from './prayer-card-notes.js';
import { evidenceFor, JAFARI_HIDDEN } from './prayer-evidence.js';
import { nextBoundary, needsRefresh, boundaryDelay } from './prayer-boundary.js';
import { buildTimeline, eventLabel } from './day-timeline.js';
import { nextPrayerEventAfter, activeIntervals } from './interval-rows.js';
import { cardCountdown } from './card-countdown.js';
import { daypartKind, daypartIconMarkup, daypartLabel } from './daypart-icon.js';
import { reminderRowVisible } from './season.js';
import { prohibitedIntervals } from './forbidden-times.js';
import { formatClock, sanitizeClockFormat, DEFAULT_CLOCK_FORMAT } from './time-format.js';

const $ = id => document.getElementById(id);

const FARD = [
  { key: 'fajr', en: 'Fajr', bn: 'ফজর' },
  { key: 'dhuhr', en: 'Dhuhr', bn: 'যোহর' },
  { key: 'asr', en: 'Asr', bn: 'আসর' },
  { key: 'maghrib', en: 'Maghrib', bn: 'মাগরিব' },
  { key: 'isha', en: 'Isha', bn: 'ইশা' }
];

/* v3.0.4 J: the picker lists every dark theme, then every light theme; each group keeps its order. Ids are unchanged. */
function themePickerOrder(list = THEMES) {
  return [...list.filter(theme => theme[1] === 'dark'), ...list.filter(theme => theme[1] !== 'dark')];
}
function themeOptionLabel(theme, language) {
  const bn = language === 'bn';
  const mode = bn ? THEME_BN[theme[1]] : theme[1];
  const name = bn ? (THEME_BN[theme[0]] || theme[0]) : theme[0];
  return bn ? `${name} (${mode})` : `${theme[0]} (${theme[1]})`;
}
/* v4.3.0: theme names are written in the current language. Rebuilt on every language change,
   and locked so the generic translator cannot freeze the first language it saw. */
function fillThemeSelect() {
  const select = $('themeSelect');
  if (!select) return;
  $('themeSelect').innerHTML = themePickerOrder().map(theme => `<option value="${escapeHtml(theme[0])}" data-i18n-lock="1">${escapeHtml(themeOptionLabel(theme, lang()))}</option>`).join('');
  $('themeSelect').value = state.manualTheme;
}

const VOLUNTARY = [
  { key: 'duha', en: 'Ishraq / Duha', bn: 'ইশরাক / দুহা', desc: 'Morning voluntary prayer once the sun has risen clearly (at 4° elevation) until Zawal.', rakahs: 'Commonly 2 or more rak‘ahs.' },
  { key: 'awwabin', en: 'Awwabin', bn: 'আওয়াবিন', desc: 'Voluntary prayer after Maghrib and before Isha. Terminology and recommended rak‘ahs differ among scholarly traditions.', rakahs: 'Commonly prayed in sets of 2.' },
  { key: 'qiyam', en: 'Qiyam al-Layl', bn: 'কিয়ামুল লাইল', desc: 'Voluntary night prayer after Isha and before Fajr.', rakahs: 'Prayed in sets of 2; no fixed maximum.' },
  { key: 'tahajjud', en: 'Tahajjud', bn: 'তাহাজ্জুদ', desc: 'Night prayer after sleep. This app highlights the final third of the night as a practical time window.', rakahs: 'Prayed in sets of 2.' },
  { key: 'tarawih', en: 'Tarawih', bn: 'তারাবিহ', desc: 'Night prayer during Ramadan, performed after Isha.', rakahs: 'Common Hanafi practice: 20 rak‘ahs.' },
  { key: 'eid_prayer', en: 'Eid prayer', bn: 'ঈদের নামাজ', desc: 'Special congregational prayer on Eid al-Fitr and Eid al-Adha.', rakahs: '2 rak‘ahs with additional takbirs according to the school.' },
  { key: 'witr', en: 'Witr', bn: 'বিতর', desc: 'The concluding odd-numbered prayer of the night.', rakahs: '3 rak‘ahs in Hanafi practice.' },
  { key: 'rawatib', en: 'Sunnah Rawatib', bn: 'সুন্নাতে রাতিবাহ', desc: 'The regular Sunnah prayers associated with the five obligatory prayers. See the guidance section for the complete 12-rak‘ah arrangement.', rakahs: '12 regular Sunnah rak‘ahs across the day and night.' }
];

const PREF_ALL_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'duha', 'awwabin', 'qiyam', 'witr', 'tahajjud', 'tarawih', 'eid_prayer'];
const REMINDER_VOLUNTARY = VOLUNTARY.filter(item => item.key !== 'rawatib')
  .flatMap(item=>item.key==='duha'?['ishraq','duha'].map(key=>({key,en:morningName(key,'en'),bn:morningName(key,'bn')})):item);
const PRE_BEGIN_KEYS = ['ishraq', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'duha', 'awwabin', 'qiyam', 'tahajjud', 'witr', 'tarawih', 'eid_prayer'];

function sanitizeAstro(value) {
  const angle = Number(value?.angle);
  return { angle: Number.isFinite(angle) ? ((((angle + 180) % 360) + 360) % 360) - 180 : 0, flipped: value?.flipped === true };
}

const DEFAULTS = {
  // Location is deliberately unset on a fresh installation. The user must
  // supply a Google Maps link or enter coordinates; no device geolocation.
  lat: null,
  lon: null,
  place: '',
  theme: 'Obsidian',
  language: 'en',
  sound: true,
  tickSound: true,
  tickStyle: DEFAULT_TICK_STYLE,
  // Calculation profile (v1.3.1). Default unchanged: Karachi 18°/18°, Hanafi Asr, no high-latitude rule.
  profile: { ...DEFAULT_PROFILE },
  // 24-hour (default, as before) or 12-hour, applied everywhere a time is shown.
  clock: DEFAULT_CLOCK_FORMAT,
  // Interface font id (see src/ui-fonts.js); 'system' is the unchanged v1.3.0 look.
  // v3.0.5: one font setting for all 20 fonts (replaces uiFont + enFont).
  font: DEFAULT_FONT,
  notifications: false,
  reminders: {},
  preReminders: {},
  reminderSent: {},
  compact: false,
  startup: false,
  adjustments: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
  history: {},
  lockWatermark: null,
  recognitionPace: { sunnah: 2, nafl: 1, voluntary: VOLUNTARY_SECONDS_DEFAULT },
  showRewardText: true,
  // v3.0.2: the "Juz' 7 · 41 of 92 passages read today" line under A Blessed Reminder (on by default).
  blessedProgress: true,
  // v3.0.3: Hijri date adjustment in whole days (-2..+2) for local moon sighting; prayer times are unchanged.
  hijriAdjust: 0,
  prefReminders: defaultPrefReminders(),
  // Astrolabe view (v2.1.1): the turn the user set (degrees) and whether it is flipped like a coin (mirrored view).
  astro: { angle: 0, flipped: false },
  // Weather temperatures are stored in Celsius and converted only for display.
  tempUnit: 'c'
};

const saved = loadState() || {};
saved.history=restoreArchive(migrateHistory(saved.history),saved.archive);
for(const key of ['archive','themeMode','themeFade','dayTheme','nightTheme'])delete saved[key];
delete saved.sections;
delete saved.cards;
const state = {
  ...DEFAULTS,
  ...saved,
  adjustments: { ...DEFAULTS.adjustments, ...(saved.adjustments || {}) },
  history: saved.history,
  lockWatermark: /^\d{4}-\d{2}-\d{2}$/.test(saved.lockWatermark || '') ? saved.lockWatermark : null,
  recognitionPace: {
    sunnah: Number(saved.recognitionPace?.sunnah) > 0 ? Number(saved.recognitionPace.sunnah) : 2,
    nafl: Number(saved.recognitionPace?.nafl) > 0 ? Number(saved.recognitionPace.nafl) : 1,
    voluntary: sanitizeVoluntarySeconds(saved.recognitionPace?.voluntary, VOLUNTARY_SECONDS_DEFAULT)
  },
  showRewardText: saved.showRewardText !== false,
  blessedProgress: saved.blessedProgress !== false,
  hijriAdjust: sanitizeHijriAdjust(saved.hijriAdjust),
  prefReminders: sanitizePrefReminders(saved.prefReminders, PREF_ALL_KEYS),
  // Minutes before a prayer period ends (0/absent = off), same 0–180 whole-minute scale.
  reminders: sanitizeLeadMap(saved.reminders, PRE_BEGIN_KEYS),
  reminderSent: saved.reminderSent && typeof saved.reminderSent === 'object' ? saved.reminderSent : {},
  // Minutes before a scheduled prayer begins (0/absent = off), validated 0–180.
  // Rawatib is omitted: it is prayed with the five prayers, not as its own start time.
  separateMorningAlerts:true,
  preReminders: sanitizeReminderMap(migrateMorningReminders(saved), PRE_BEGIN_KEYS),
  tickStyle: sanitizeTickStyle(saved.tickStyle),
  tickSound: saved.tickSound !== false,
  profile: sanitizeProfile(saved.profile),
  clock: sanitizeClockFormat(saved.clock),
  // v3.0.5: one font; older saves migrate from the two pickers (Bangla choice in Bangla, English choice in English)
  font: migrateFont(saved),
  astro: sanitizeAstro(saved.astro),
  tempUnit: saved.tempUnit === 'f' ? 'f' : 'c'
};
delete saved.history;
Object.assign(state,normalizeAppearance(saved));
delete state.uiFont;
delete state.enFont;
// v3.0.1: Friday Jumu’ah and Dhuhr are stored as separate, mutually exclusive
// choices. Older records may have fard.jumuah and/or fard.dhuhr; they still
// count as one midday Fard and are not rewritten on load.
const savedLat = state.lat;
const savedLon = state.lon;
const hasSavedLocation = savedLat !== null && savedLat !== undefined && String(savedLat).trim() !== '' &&
  savedLon !== null && savedLon !== undefined && String(savedLon).trim() !== '' &&
  Number.isFinite(Number(savedLat)) && Number.isFinite(Number(savedLon)) &&
  Math.abs(Number(savedLat)) <= 90 && Math.abs(Number(savedLon)) <= 180;
if (hasSavedLocation) {
  state.lat = Number(savedLat);
  state.lon = Number(savedLon);
} else {
  state.lat = null;
  state.lon = null;
  state.place = '';
}

function hasLocation() {
  return Number.isFinite(state.lat) && Number.isFinite(state.lon) &&
    Math.abs(state.lat) <= 90 && Math.abs(state.lon) <= 180;
}

setCivilZone(locationTimeZone());
let selectedDate = startOfDay(new Date());
let currentTimes = null;
let liveTimes = null;
let nextPrayer = null;
let countdownState = null;
let currentPage = 'home';
let prayerPageKey = '', infoDay=null, fixedPhase=false;
function infoPhase(date) {
  if(!hasLocation())return 'duha';
  const t=getTimes(date);
  return t && Date.now()<quarterDay(t) && !dayRecord(date,false).morning?.ishraq?'ishraq':'duha';
}
let homeScrollTop = 0;
let weeklyDetailDate = null;
const rakahDrafts = new Map();
/* v3.0.4 C: ticks on a card before Mark Complete are a selection. Selections live in their own storage key,
   never in history, so saved records and old backups load unchanged and nothing counts until Mark Complete.
   `days` = per-day selections, `other` = unsaved "+2 rak‘ahs" taps, `reopened` = prayers undone on the
   Prayer record page after their time (E, Revise previous prayer). */
const PENDING_KEY = 'prayer-times-pending';
function pendingObject(value) { return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
function loadPending() {
  try {
    const raw = pendingObject(JSON.parse(localStorage.getItem(PENDING_KEY) || '{}'));
    return { days: pendingObject(raw.days), other: pendingObject(raw.other), reopened: pendingObject(raw.reopened), recovery: pendingObject(raw.recovery) };
  } catch { return { days: {}, other: {}, reopened: {}, recovery: {} }; }
}
let pendingStore = loadPending();
function savePending() {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify(pendingStore)); } catch { /* storage full: selections stay in memory */ }
}
function pendingDay(date, create = true) {
  const key = dateKey(date);
  if (create && !pendingStore.days[key]) pendingStore.days[key] = {};
  const pend=pendingObject(pendingStore.days[key]);
  if (pend.rakahSets?.duha || pend.rakahs?.duha) {
    const times=getTimes(date);
    const phase=times && Date.now()<quarterDay(times) ? 'ishraq' : 'duha';
    if (pend.morningPhase !== phase) {
      // Unconfirmed early selections cannot be credited to a later prayer.
      if (pend.rakahSets) delete pend.rakahSets.duha;
      if (pend.rakahs) delete pend.rakahs.duha;
      delete pend.morningPhase;
      savePending();
    }
  }
  return pend;
}
/* Display state of a day's circles: what is recorded plus what is selected (selection never reaches history). */
function selectionView(date) {
  const record = dayRecord(date, false);
  const pend = pendingDay(date, false);
  const view = { ...record };
  for (const layer of ['fard', 'sunnah', 'nafl', 'voluntary']) view[layer] = { ...(record[layer] || {}), ...pendingObject(pend[layer]) };
  view.rakahSets = { ...(record.rakahSets || {}) };
  view.rakahs = { ...(record.rakahs || {}) };
  // A second selection starts empty while the completed Ishraq remains in history.
  if (record.morning?.ishraq && !record.morning.duha) {
    delete view.rakahs.duha;
    delete view.rakahSets.duha;
  }
  for (const [key, ticks] of Object.entries(pendingObject(pend.rakahSets))) {
    view.rakahSets[key] = ticks;
    if (pend.rakahs?.[key]) view.rakahs[key] = pend.rakahs[key]; else delete view.rakahs[key];
  }
  if (!shownFridayFard(record) && pend.fridayFard) applyFridayFard(view, pend.fridayFard);
  return view;
}
/* Drop a prayer event's selection (after Mark Complete or Undo). */
function clearPendingEvent(kind, key, date) {
  const dayKey = dateKey(date);
  const pend = pendingStore.days[dayKey];
  if (pend) {
    if (kind === 'fard') {
      if (pend.fard) delete pend.fard[key];
      if (key === 'dhuhr') delete pend.fridayFard;
      for (const part of prayerParts(key)) if (part.layer !== 'fard' && pend[part.layer]) delete pend[part.layer][part.slot.key];
    } else {
      if (key==='duha') delete pend.morningPhase;
      if (pend[kind]) delete pend[kind][key];
      if (pend.rakahSets) delete pend.rakahSets[key];
      if (pend.rakahs) delete pend.rakahs[key];
    }
    for (const field of Object.keys(pend)) if (pend[field] && typeof pend[field] === 'object' && !Object.keys(pend[field]).length) delete pend[field];
    if (!Object.keys(pend).length) delete pendingStore.days[dayKey];
  }
  delete pendingStore.reopened[`${dayKey}|${kind}|${key}`];
  dropRecoveryGrant(kind === 'fard' ? 'parts' : 'voluntary', key, dayKey); // v3.0.7 G
}
/* Selections can never be completed once their day is sealed; unsaved "+2" taps clear when the prayer day ends.
   v3.0.7 G: except on a day with an open recovery (its card keeps its selection until Mark Complete or the day ends). */
function prunePending(now = new Date()) {
  const current = dateKey(progressDate(now));
  let changed = false;
  for (const [id, grant] of Object.entries(pendingStore.recovery || {})) if (!grant || grant.until !== current) { delete pendingStore.recovery[id]; changed = true; }
  const keep = recoveryDays();
  for (const day of Object.keys(pendingStore.days)) if (!keep.has(day) && dayIsLocked(day, current, state.lockWatermark)) { delete pendingStore.days[day]; changed = true; }
  for (const day of Object.keys(pendingStore.other)) if (!keep.has(day) && day < current) { delete pendingStore.other[day]; changed = true; }
  if (changed) savePending();
}
/* v3.0.7 G: Prayer Completion Recovery (Settings, rule B) can open one locked prayer on its normal card under
   "Record previous prayer": the Sunnah/Nafl parts of a recorded Fard ('parts'), a voluntary prayer ('voluntary') or
   "Other voluntary prayers" of a sealed day ('other'). The grant lasts for the current prayer day, or until Mark
   Complete. Everything it records is marked "recorded after its time". */
function recoveryGrant(type, key, dayKey, now = new Date()) {
  const grant = pendingStore.recovery?.[recoveryItemId(type, key, dayKey)];
  return grant && grant.until === dateKey(progressDate(now)) ? grant : null;
}
function eventRecoveryGranted(event) {
  if (!event) return false;
  return !!recoveryGrant(event.kind === 'fard' ? 'parts' : 'voluntary', event.key, dateKey(event.date));
}
function dropRecoveryGrant(type, key, dayKey) {
  if (pendingStore.recovery) delete pendingStore.recovery[recoveryItemId(type, key, dayKey)];
}
/* v3.0.8 item 5: on a card opened by recovery, a tick is saved straight into the day's record (marked "recorded after
   its time"), so it shows on the Prayer record page, the week and the ring at once, even if Mark Complete is never
   pressed. A tick saved by this recovery can be taken back on the same card while the recovery is open (grant.added);
   anything recorded before it changes only from the Prayer record page, as before. Mark Complete closes the card. */
function recoveredPartToggle(eventDate, prayerKey, layer, key, event) {
  const dayText = dateKey(eventDate);
  const grant = recoveryGrant('parts', prayerKey, dayText);
  if (!grant || !event) return false;
  if (!recoveryRuleHolds()) { showToast(lang() === 'bn' ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`); return true; }
  const id = `${layer}:${key}`;
  const record = dayRecord(eventDate);
  const added = Array.isArray(grant.added) ? grant.added : (grant.added = []);
  let on;
  if (record[layer]?.[key]) {
    if (!added.includes(id)) return true; // recorded before this recovery: unchanged here
    delete record[layer][key];
    if (!Object.keys(record[layer]).length) delete record[layer];
    noteLate(record, id, event, false);
    if (record.locked) delete record.locked[lockKey(layer, key)];
    grant.added = added.filter(item => item !== id);
    on = false;
  } else {
    (record[layer] ||= {})[key] = true;
    noteLate(record, id, event, true);
    added.push(id);
    on = true;
  }
  const pend = pendingStore.days[dayText];
  if (pend?.[layer]) delete pend[layer][key];
  save();
  savePending();
  playSelectSound(layer, on, added.length || 1);
  render();
  return true;
}
/* v3.0.8 item 5: the rak'ah sets of a voluntary prayer opened by recovery go straight into the record (see above). */
function writeRecoveredVoluntary(event, ticks, total) {
  const record = dayRecord(event.date);
  const key = event.key;
  const id = `voluntary:${key}`;
  const any = Array.isArray(ticks) && ticks.some(Boolean);
  if (any) {
    (record.voluntary ||= {})[key] = true;
    (record.rakahSets ||= {})[key] = ticks;
    record.rakahs ||= {};
    if (total) record.rakahs[key] = total; else delete record.rakahs[key];
    if (key === 'qiyam' && !record.qiyamPart) record.qiyamPart = 'other';
    noteLate(record, id, event, true);
  } else {
    if (record.voluntary) delete record.voluntary[key];
    if (record.rakahSets) delete record.rakahSets[key];
    if (record.rakahs) delete record.rakahs[key];
    if (record.locked) delete record.locked[lockKey('voluntary', key)];
    noteLate(record, id, event, false);
  }
  const pend = pendingStore.days[dateKey(event.date)];
  if (pend) { if (pend.rakahSets) delete pend.rakahSets[key]; if (pend.rakahs) delete pend.rakahs[key]; }
  save();
  savePending();
}
/* v3.0.8 item 5: "Other voluntary prayers" opened by recovery: the card's running total is one entry without a time
   (saved after the day was sealed), rewritten on every "+2 rak'ahs". */
function writeRecoveredOther(dateText, total) {
  const grant = recoveryGrant('other', 'other', dateText);
  const date = dateFromKey(dateText);
  if (!grant || !date) return;
  const record = dayRecord(date);
  const entries = otherEntries(record);
  const previous = Number(grant.otherAdded) || 0;
  if (previous) {
    const index = entries.map(entry => entry.at === null && entry.rakahs === previous).lastIndexOf(true);
    if (index >= 0) entries.splice(index, 1);
  }
  if (total > 0) entries.push({ at: null, rakahs: total });
  writeOtherEntries(record, entries);
  if (total > 0) (record.late ||= {})['voluntary:other_nafl'] = true;
  grant.otherAdded = total;
  save();
  savePending();
}
function recoveredVoluntaryOpen(event) {
  return !!event && event.kind === 'voluntary' && eventRecoveryGranted(event) && new Date() >= event.end;
}
function recoveryDays() {
  const days = new Set();
  for (const id of Object.keys(pendingStore.recovery || {})) { const item = parseRecoveryItemId(id); if (item) days.add(item.day); }
  return days;
}
function recoveryRuleHolds(now = new Date()) {
  return recoveryEligible(precedingFard(fardLookback(now), now), item => !!dayRecord(item.date, false).fard?.[item.key]);
}

/* v3.0.7 A: "Ignore" / "উপেক্ষা করুন" on every prayer event card hides that card for this occurrence (until its time
   window ends; an ignored prayer does not come back under Record previous prayer either). It records nothing and counts
   nothing: the flag lives in record.ignored (never in closed), so it survives a restart and travels with backups.
   Undo brings the card back. */
function ignoredKey(kind, key, date) {
  if (key !== 'duha') return kind+':'+key;
  const record=dayRecord(date,false);
  return kind+':'+(record.morning?.ishraq || Date.now()>=quarterDay(getTimes(date)) ? 'duha' : 'ishraq');
}
function eventIgnored(event) {
  return !!event && !!dayRecord(event.date, false).ignored?.[ignoredKey(event.kind,event.key,event.date)];
}
function dateFromKey(dateText) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText || '');
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}
function setEventIgnored(kind, key, dateText, on) {
  const date = dateFromKey(dateText);
  if (!date || !['fard', 'voluntary'].includes(kind) || !key) return;
  const id = ignoredKey(kind,key,date);
  if (on) {
    const record = dayRecord(date);
    (record.ignored ||= {})[id] = true;
    playIgnoreSound(); // v3.0.8 item 8
  } else {
    const record = dayRecord(date, false);
    if (record.ignored) {
      delete record.ignored[id];
      if (!Object.keys(record.ignored).length) delete record.ignored;
    }
  }
  save();
  render();
  if (currentPage === 'countdown') renderCountdownView();
  if (currentPage === 'time') renderTimeView();
  showToast(lang() === 'bn' ? (on ? 'কার্ডটি লুকানো হয়েছে' : 'কার্ডটি ফিরে এসেছে') : (on ? 'Card hidden' : 'Card restored'));
}
function ignoreButtonHtml(kind, key, dateText) {
  const bn = lang() === 'bn';
  const label = bn ? 'উপেক্ষা করুন' : 'Ignore';
  const tip = bn ? 'এই সময়ের জন্য কার্ডটি লুকান; কিছু রেকর্ড বা গণনা হয় না' : 'Hide this card for this time; nothing is recorded or counted';
  return `<button class="square-button is-ignore ignore-event" type="button" data-ignore-event="${kind}" data-ignore-key="${escapeHtml(key)}" data-ignore-date="${dateText}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(label)}">${escapeHtml(label)}</button>`;
}
function ignoredRowHtml(kind, key, date) {
  const bn = lang() === 'bn';
  const dateText = dateKey(date);
  return `<div class="ignored-event" role="status" data-ignored-event="${kind}:${escapeHtml(key)}:${dateText}"><span><b>${escapeHtml(slotName(key, date))}</b></span><button class="secondary-button undo-ignore" type="button" data-unignore-event="${kind}" data-unignore-key="${escapeHtml(key)}" data-unignore-date="${dateText}">${bn ? 'ফিরিয়ে আনুন' : 'Undo'}</button></div>`;
}
function bindIgnoreButtons(root) {
  root.querySelectorAll('[data-ignore-event]').forEach(button => button.addEventListener('click', () => setEventIgnored(button.dataset.ignoreEvent, button.dataset.ignoreKey, button.dataset.ignoreDate, true)));
  root.querySelectorAll('[data-unignore-event]').forEach(button => button.addEventListener('click', () => setEventIgnored(button.dataset.unignoreEvent, button.dataset.unignoreKey, button.dataset.unignoreDate, false)));
}
/** v3.0.8 item 8: Ignore plays the selection tick in reverse; it follows the same sound settings (silent when off). */
function playIgnoreSound() {
  if (!state.sound || state.tickSound === false) return;
  playReversedTick(state.tickStyle, window);
}
/** The selection tick: a tick (or untick) cue only; the completion sound and the reward wait for Mark Complete. */
function playSelectSound(layer, ticked, step = 1) {
  if (!state.sound || state.tickSound === false) return;
  playCues(soundCues({ layer, ticked, step: Math.max(1, step) }), state.tickStyle, window);
}
/** Undo prayer plays that same Mark Complete click, backwards. Silent when sound is off. */
function playUndoSound(layer) {
  if (!state.sound || state.tickSound === false) return;
  playReversedCompletion(layer, state.tickStyle, window);
}
let toastHandle = null;
let tickHandle = null;
let renderHandle = null;
let lastScheduleDate = dateKey(new Date());

const gearIcon = $('settingsToggle').innerHTML;
const homeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 10.5 10.7 3a2 2 0 0 1 2.6 0L22 10.5M4.5 8.5V19a2 2 0 0 0 2 2h3v-7h5v7h3a2 2 0 0 0 2-2V8.5"/></svg>';
/* v4.3.0: one control. A gear opens Settings and becomes a house; the house returns home and becomes the gear. */
function paintNavButton() {
  hidePlateTip();
  const btn = $('settingsToggle');
  if (!btn) return;
  const home = currentPage === 'settings';
  btn.hidden = currentPage === 'time' || currentPage === 'astro';
  btn.classList.toggle('is-home', home);
  btn.innerHTML = home ? homeIcon : gearIcon;
  const label = home ? 'Home' : 'Settings';
  btn.title = label;
  btn.dataset.originalTitle = label;
  btn.setAttribute('aria-label', label);
  btn.dataset.originalAriaLabel = label;
}

function loadState() {
  try { return JSON.parse(localStorage.getItem('prayer-times-data') || '{}'); }
  catch { return {}; }
}

function save() {
  try { localStorage.setItem('prayer-times-data', serializeLocal(state,dateKey(addDays(new Date(),-45)))); }
  catch { showToast('Could not save local data. Check available disk space.'); }
}

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function addDays(date, amount) {
  const copy = startOfDay(date);
  copy.setDate(copy.getDate() + amount);
  return copy;
}

function addMinutes(date, amount) {
  return new Date(date.getTime() + amount * 60000);
}

function dayRecord(date = selectedDate, create = true) {
  const key = dateKey(date);
  if (!state.history[key] && create) state.history[key] = { fard: {}, voluntary: {} };
  return state.history[key] || { fard: {}, voluntary: {} };
}

function lang() { return state.language === 'bn' ? 'bn' : 'en'; }
function text(item) { return item[lang()] || item.en || item.key; }
function fmt(date) {
  return formatClock(date,{lang:lang(),clock:state.clock,seconds:!!date?.getSeconds?.()});
}
function prayerName(key) { const extra = { jumuah: { en: 'Jumu’ah', bn: 'জুমুআ' }, tahiyyatul_masjid: { en: 'Tahiyyat al-Masjid', bn: 'তাহিয়্যাতুল মসজিদ' }, istikhara: { en: 'Salat al-Istikhara', bn: 'সালাতুল ইস্তিখারা' }, tawbah: { en: 'Salat al-Tawbah', bn: 'নামাজুত তওবা' }, wudu_prayer: { en: 'Prayer after Wudu', bn: 'ওজুর পরের সালাত' }, kusuf: { en: 'Salat al-Kusuf (Solar Eclipse)', bn: 'সালাতুল কুসূফ (সূর্যগ্রহণ)' }, khusuf: { en: 'Salat al-Khusuf (Lunar Eclipse)', bn: 'সালাতুল খুসূফ (চন্দ্রগ্রহণ)' }, istisqa: { en: 'Salat al-Istisqa (Rain Prayer)', bn: 'সালাতুল ইস্তিসকা (বৃষ্টির সালাত)' }, janazah: { en: 'Salat al-Janazah', bn: 'সালাতুল জানাযা' }, nafl_mutlaq: { en: 'General Nafl Prayer (Salat al-Mutlaq)', bn: 'সাধারণ নফল সালাত (সালাতুল মুতলাক)'}, other_nafl: { en: 'Other voluntary prayers', bn: 'অন্যান্য নফল নামাজ' } }; return text(FARD.find(item => item.key === key) || VOLUNTARY.find(item => item.key === key) || extra[key] || { en: key, bn: key }); }
/* Friday's midday slot reads "Dhuhr/Jumu’ah" everywhere: either prayer completes it. */
function slotName(key, date) {
  if (key === 'duha' && date instanceof Date) {
    const times = getTimes(date);
    if(times)return morningName(Date.now()<quarterDay(times)&&!dayRecord(date,false).morning?.ishraq?'ishraq':'duha',lang());
  }
  return isFridayDhuhr(key, date) ? FRIDAY_DHUHR_LABEL[lang()] : prayerName(key);
}
function dayName(date) {
  return civilFormat(lang() === 'bn' ? 'bn-BD' : 'en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(date);
}
function pad(value) { return String(value).padStart(2, '0'); }
function countdown(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const value = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map(pad).join(':');
  return lang() === 'bn' ? localizeDigits(value) : value;
}
/* v3.0.7 I: Bangla digits are not equally wide in most bundled fonts, so a ticking clock or countdown changed width every
   second. In Bangla each digit of the live clock and of every countdown sits in its own inline-block cell (.dg) whose
   width (--dg-w, in em) is the widest of ০–৯ in the current app font, measured once per font change (and when web
   fonts finish loading). English text is written exactly as before. */
const BN_DIGIT_RE = /[০-৯]/;
let digitCtx = null;
let digitFontKey = '';
function measureDigitCells(force = false) {
  const root = document.documentElement;
  const family = getComputedStyle(root).getPropertyValue('--app-font').trim() || getComputedStyle(document.body).fontFamily;
  const key = `${family}|${document.fonts?.status || ''}`;
  if (!force && key === digitFontKey) return;
  digitFontKey = key;
  digitCtx ||= document.createElement('canvas').getContext('2d');
  if (!digitCtx) return;
  let widest = 0;
  for (const weight of [400, 600, 700, 800]) {
    digitCtx.font = `${weight} 100px ${family}`;
    for (const digit of '০১২৩৪৫৬৭৮৯') widest = Math.max(widest, digitCtx.measureText(digit).width);
  }
  if (widest > 0) root.style.setProperty('--dg-w', `${(widest / 100).toFixed(4)}em`);
}
function digitsHtml(text) {
  const value = String(text ?? '');
  if (lang() !== 'bn' || !BN_DIGIT_RE.test(value)) return escapeHtml(value);
  return Array.from(value, ch => (BN_DIGIT_RE.test(ch) ? `<span class="dg">${ch}</span>` : escapeHtml(ch))).join('');
}
/** Writes a clock/countdown text; in Bangla the digits go into fixed-width cells. Unchanged text is not rewritten. */
function setDigits(el, text) {
  if (!el) return;
  const value = String(text ?? '');
  if (lang() !== 'bn' || !BN_DIGIT_RE.test(value)) {
    if (el.dataset.dg !== undefined) delete el.dataset.dg;
    if (el.textContent !== value || el.firstElementChild) el.textContent = value;
    return;
  }
  if (el.dataset.dg === value && el.firstElementChild) return;
  el.dataset.dg = value;
  el.innerHTML = digitsHtml(value);
}
if (document.fonts) {
  document.fonts.addEventListener?.('loadingdone', () => measureDigitCells(true));
  document.fonts.ready?.then(() => measureDigitCells(true));
}
/* v1.3.4: header subtitle "Location: 23.8103, 90.4125" (Bangla: "অবস্থান: ২৩.৮১০৩, ৯০.৪১২৫") */
function locationSubtitle() {
  const coords = `(${state.lat.toFixed(4)}, ${state.lon.toFixed(4)})`;
  return lang() === 'bn' ? `স্থানাঙ্ক: ${localizeDigits(coords)}` : `coordinates: ${coords}`;
}
/* (v2.2.0) The coordinates plate: engraved compass mark, "23.9181° N  90.2533° E" in the selected language, place name on a second line. */
function coordinatePlateHtml() {
  const bn = lang() === 'bn';
  const num = value => { const t = Math.abs(value).toFixed(4); return bn ? localizeDigits(t) : t; };
  const dir = (value, pos, neg) => (value >= 0 ? pos : neg);
  const latText = `${num(state.lat)}° ${bn ? dir(state.lat, 'উ', 'দ') : dir(state.lat, 'N', 'S')}`;
  const lonText = `${num(state.lon)}° ${bn ? dir(state.lon, 'পূ', 'প') : dir(state.lon, 'E', 'W')}`;
  const mark = '<svg class="cp-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.6"/><path d="M12 3.4v3M12 17.6v3M3.4 12h3M17.6 12h3"/><path d="M14.9 9.1 13.2 13.2 9.1 14.9 10.8 10.8z" class="needle"/></svg>';
  const second = plateSecondLine();
  const place = second ? `<span class="cp-place${currentTown ? ' cp-town' : ''}">${escapeHtml(second)}</span>` : '';
  return `${mark}<span class="cp-text"><span class="cp-coords"><b>${latText}</b><b>${lonText}</b></span>${place}</span>`;
}
/* v3.0.7 C: the plate's second line is the nearest town from the bundled GeoNames list ("near Savar, BD"; Bangla keeps
   the English name: "Savar, BD-এর কাছে"). When no town is found it shows the coordinates only: a saved place that is just
   the coordinates again is not repeated (a real place name saved by an older version still shows). Offline only. */
const COORD_TEXT_RE = /^\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*$/;
let townList = null;
let townKey = '';
let currentTown = null;
function plateSecondLine() {
  if (!hasLocation()) return '';
  if (currentTown) return townLine(currentTown, lang());
  return state.place && !COORD_TEXT_RE.test(state.place) ? state.place : '';
}
async function refreshTown(force = false) {
  if (!hasLocation()) { currentTown = null; townKey = ''; return null; }
  const key = `${state.lat},${state.lon}`;
  if (!force && key === townKey) return currentTown;
  try {
    townList ||= await ensureTowns(); // v4.0.0: the place list loads after the first paint (its own chunk)
    if (`${state.lat},${state.lon}` !== key) return currentTown; // the location changed while the list was loading
    currentTown = findTown(state.lat, state.lon, townList);
    townKey = key;
  } catch {
    currentTown = null;
  }
  paintCoordinatePlate();
  renderWeather(false); // the place line arrives with the town; the weather card must pick it up too
  return currentTown;
}
function localizeDigits(value) { return String(value).replace(/[0-9]/g, digit => '০১২৩৪৫৬৭৮৯'[Number(digit)]); }
function setTranslatedText(id, message) {
  $(id).textContent = message;
  translateRenderedText();
}

function showToast(message) {
  const toast = $('toast');
  toast.textContent = lang()==='bn' ? (BN_TEXT[message] || message.replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)])) : message;
  toast.classList.add('show');
  clearTimeout(toastHandle);
  toastHandle = setTimeout(() => toast.classList.remove('show'), 2400);
}

function applyUiFont() {
  state.font = lang()==='bn' ? state.fontBn : state.fontEn;
  const stack = lang()==='bn' ? uiFontStack(state.fontBn) : enFontStack(state.fontEn);
  document.documentElement.style.setProperty('--ui-font', stack);
  document.documentElement.style.setProperty('--en-font', enFontStack(state.fontEn));
  document.documentElement.style.setProperty('--app-font', stack);
  for (const [id,language] of [['enFontSelect','en'],['uiFontSelect','bn']]) {
    $(id).parentElement.hidden=lang()!==language;
    $(id).disabled=lang()!==language;
    $(id).previousElementSibling.textContent=language==='en'?'English font':'বাংলা ফন্ট';
  }
  measureDigitCells(true);
  syncExpandedLayout();
}

function paintVersionLabel() {
  const text = versionLabel(lang());
  const el = $('appVersionLabel');
  if (el) el.textContent = text;
}

function renderUiFontSelect() {
  const bn=lang()==='bn';
  for(const [id,list,value,label] of [
    ['enFontSelect',EN_FONTS,state.fontEn,bn?'ইংরেজি ফন্ট':'English font'],
    ['uiFontSelect',UI_FONTS,state.fontBn,bn?'বাংলা ফন্ট':'Bangla font']
  ]){
    const select=$(id);
    select.previousElementSibling.textContent=label;
    select.innerHTML=list.map(f=>`<option value="${f.id}">${escapeHtml(f[lang()])}</option>`).join('');
    select.value=value;
  }
}
let appearanceTimer;
function switchAppearance(force=false, instant=false) {
  if(!force && !instant) return;
  const plan={theme:state.manualTheme};
  if(plan.theme!==state.theme || instant) {
    state.theme=plan.theme;
    if(!instant && !prefersReducedMotion()){
      document.body.classList.add('theme-fade');
      clearTimeout(appearanceTimer);
      appearanceTimer=setTimeout(()=>document.body.classList.remove('theme-fade'),450);
    }
    applyTheme();
    if(!instant) {renderProgress();renderWeather(true);updateSky(true);}
  }
  for(const button of $('themePreview').querySelectorAll('button'))
    button.setAttribute('aria-pressed',String(button.dataset.theme===state.theme));
}
function appearanceControls(){
  const bn=lang()==='bn';
  $('themeSelect').value=state.manualTheme;
  const gallery=$('themePreview');
  if(gallery.dataset.language!==lang()){
    gallery.dataset.language=lang();
    gallery.innerHTML=['dark','light'].map(mode=>{
      const list=THEMES.filter(t=>t[1]===mode);
      const label=bn?THEME_BN[mode]:mode==='dark'?'Dark':'Light';
      return `<fieldset><legend>${label}</legend><div class="theme-grid">`+
        list.map(([name,,bg,card,accent])=>`<button type="button" data-theme="${name}" aria-pressed="false">
          <svg class="palette-scene" aria-hidden="true" viewBox="0 0 144 56" preserveAspectRatio="xMidYMid meet">
            <rect x="0" y="0" width="144" height="56" rx="8" fill="${bg}"/>
            <rect x="6" y="6" width="132" height="44" rx="6" fill="${card}"/>
            <g fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round">
              <circle cx="30" cy="28" r="15" opacity=".23"/>
              <path d="M15 28a15 15 0 1 1 25 11"/>
              <path d="M30 20v8l6 4M58 19h43M58 28h65" stroke-width="2.6"/>
              <path d="M58 37h43" opacity=".52"/>
            </g>
          </svg>
          <span>${bn?THEME_BN[name]:name}</span></button>`).join('')+'</div></fieldset>';
    }).join('');
  }
  switchAppearance(true);
}
function bindAppearance(){
  function pick(name){
    const entry=THEMES.find(t=>t[0]===name);
    if(!entry)return;
    state.manualTheme=name;
    switchAppearance(true);
    $('themeSelect').value=state.manualTheme;
    save();
  }
  $('themePreview').addEventListener('click',e=>pick(e.target.closest('[data-theme]')?.dataset.theme));
  $('themeSelect').addEventListener('change',e=>pick(e.target.value));
  for(const [id,key,clean] of [['enFontSelect','fontEn',sanitizeEnFont],['uiFontSelect','fontBn',sanitizeUiFont]]) {
    $(id).addEventListener('change',event=>{
      state[key]=clean(event.target.value);
      applyUiFont();save();paintClockTicks();updateSky(true);renderProgress();
    });
  }
}

/* v5.8.0: one palette (plate-theme.js) for the Tiered-steps clock and the Sky Plate, contrast-checked per theme */
let plateTheme = null, plateT = null, plateThemeKey = '';
function plateKey() { return plateThemeKey; }
/* v5.8.0: the expanded-page tiles keep text ≥ 4.6:1 in every theme. The theme's muted, accent, gold and forbidden
   colours are moved toward the text colour only as far as needed against the tile and card backgrounds. */
function xpParseColour(v) {
  v = String(v || '').trim();
  let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) { let h = m[1]; if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); }
  m = v.match(/rgba?\(([^)]+)\)/);
  if (m) return m[1].split(/[ ,\/]+/).filter(Boolean).slice(0, 3).map(Number);
  return null;
}
function xpLum(c) { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function xpRatio(a, b) { const x = xpLum(a), y = xpLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function xpSafeColours() {
  const cs = getComputedStyle(document.documentElement), get = n => xpParseColour(cs.getPropertyValue(n));
  const text = get('--text'), bgs = [get('--surface2'), get('--surface'), get('--bg')].filter(Boolean);
  if (!text || !bgs.length) return;
  const root = document.documentElement.style;
  for (const [src, dst] of [['--muted', '--xp-mute'], ['--accent', '--xp-accent'], ['--gold', '--xp-gold'], ['--forbidden', '--xp-forb']]) {
    let c = get(src) || text;
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const mix = c.map((v, k) => Math.round(v + (text[k] - v) * t));
      if (bgs.every(b => xpRatio(mix, b) >= 4.6) || t >= 1) { root.setProperty(dst, 'rgb(' + mix.join(' ') + ')'); break; }
    }
  }
}
function applyPlateTheme(theme) {
  plateTheme = theme;
  plateT = palette(theme, 0.2);
  plateThemeKey = theme.join(',');
  const root = document.documentElement.style;
  root.setProperty('--pt-ink', plateT.ink);
  root.setProperty('--pt-mute', plateT.mute);
  try { xpSafeColours(); } catch { /* computed colours are read once the theme is applied */ }
  try { paintClockTicks(); } catch { /* the clock is set up later during boot */ }
  try { plateState.key = ''; renderSkyPlate(new Date(), true); } catch { /* the plate is set up later during boot */ }
}

function applyTheme() {
  applyUiFont();
  const theme = THEMES.find(item => item[0] === state.theme) || THEMES[0];
  const root = document.documentElement;
  root.style.setProperty('--bg', theme[2]);
  root.style.setProperty('--surface', theme[3]);
  root.style.setProperty('--surface2', theme[2]);
  root.style.setProperty('--accent', ensureContrast(theme[4],[theme[2],theme[3]],4.7));
  root.style.setProperty('--accent2', theme[3]);
  root.style.setProperty('--text', theme[1] === 'dark' ? '#f0f3ef' : '#202823');
  root.style.setProperty('--muted',ensureContrast(theme[1]==='dark'?'#adb8b7':'#58635e',[theme[2],theme[3]],4.7));
  root.style.setProperty('--line', theme[1] === 'dark' ? '#303d3c' : '#d9e0da');
  root.style.setProperty('--good', theme[1] === 'dark' ? '#5dbb83' : '#27854f');
  root.style.setProperty('--gold', theme[1] === 'dark' ? '#c8a86a' : '#a78240');
  document.body.dataset.mode = theme[1];
  document.documentElement.style.colorScheme = theme[1];
  // v4.1.0: the clock (and the weather card) follow the theme; every colour is checked for contrast (theme-contrast.js)
  const pal = clockPalette(theme);
  for (const [k, v] of Object.entries(pal)) root.style.setProperty(`--rc-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}`, v);
  // v4.1.0: the astrolabe follows the theme too (text 4.5:1, marks 3:1 against every sky colour)
  siPal = astroPalette(theme);
  for (const [k, v] of Object.entries(siPal)) root.style.setProperty(`--si-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}`, v);
  siSkyKey = '';
  // v5.8.0: the khatam header mark and the progress rosette follow the theme
  root.style.setProperty('--brand-ink', ensureContrast(theme[4], [theme[2], theme[3]], 3));
  for (const [k, v] of Object.entries(rosetteColours(theme))) root.style.setProperty(`--pf-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}`, v);
  root.style.setProperty('--pf-slot', theme[1] === 'dark' ? mixColour(theme[3], '#ffffff', 0.10) : mixColour(theme[2], '#000000', 0.08));
  applyPlateTheme(theme);
  $('themeSelect').value = state.manualTheme;
}

function timezoneText() {
  const zone = civilFormat().resolvedOptions().timeZone || '';
  const bn = lang() === 'bn';
  const offset = civilFormat('en', { timeZoneName: 'longOffset' }).formatToParts(new Date()).find(part => part.type === 'timeZoneName')?.value.replace('GMT', 'UTC') || '';
  if (!bn) return `${zone || 'Device local time'} · ${offset}`;
  let name = '';
  try { name = civilFormat('bn-BD', { timeZoneName: 'long' }).formatToParts(new Date()).find(part => part.type === 'timeZoneName')?.value || ''; } catch { /* fall back to the offset */ }
  return `${name || 'ডিভাইসের স্থানীয় সময়'} · ${localizeDigits(offset.replace('UTC', 'ইউটিসি'))}`;
}

function paintCoordinatePlate() {
  const coordCard = $('locationLabel');
  if (!coordCard) return;
  if (hasLocation()) {
    const t=getTimes(new Date());
    coordCard.innerHTML = coordinatePlateHtml()+(t?.estimated?'<small class="solar-estimate">'+(lang()==='bn'?'আনুমানিক সময়':'Estimated schedule')+'</small>':'');
  }
  else coordCard.textContent = lang() === 'bn' ? 'স্থানাঙ্ক: (নির্ধারিত নয়)' : 'coordinates: (not set)';
  coordCard.title = lang() === 'bn' ? 'অবস্থান সেটিংস খুলুন' : 'Open location settings';
  const second = plateSecondLine();
  coordCard.setAttribute('aria-label', (hasLocation() ? locationSubtitle() : coordCard.textContent) + (second ? ` · ${second}` : ''));
  coordCard.dataset.originalAriaLabel = coordCard.getAttribute('aria-label');
  coordCard.dataset.originalTitle = coordCard.title;
  coordCard.classList.toggle('is-unset', !hasLocation());
}

function setLanguage() {
  if (document.documentElement.lang!==lang()) hidePlateTip();
  document.documentElement.lang = lang();
  paintCoordinatePlate();
  $('timezoneLabel').textContent = timezoneText();
  paintClockDate(new Date(), true);
  paintClockNumerals();
  $('selectedDay').textContent = dateKey(selectedDate) === dateKey(new Date()) ? (lang() === 'bn' ? 'আজ' : 'Today') : dayName(selectedDate);
  const mark = $('copyrightMark');
  if (mark) mark.textContent = copyrightText(lang());
  paintVersionLabel();
  renderWeather(false);
  updateSky(false);
  fillThemeSelect();
}

const shiaMode = () => isShiaProfile(state.profile);
const SCHOOL_SHORT = { hanafi: 'Hanafi', shafii: 'Shafi‘i', maliki: 'Maliki', hanbali: 'Hanbali', jafari: 'Ja‘fari' };
const SCHOOL_SHORT_BN = { hanafi: 'হানাফি', shafii: 'শাফিঈ', maliki: 'মালিকি', hanbali: 'হাম্বলি', jafari: 'জাফরি' };
function schoolShort() { return (lang() === 'bn' ? SCHOOL_SHORT_BN : SCHOOL_SHORT)[state.profile.school] || ''; }

function profileOptions(date) {
  // Umm al-Qura's Ramadan Isha (120 min) applies to nights that belong to Ramadan.
  return { ...state.profile, ramadan: hijriParts(addDays(date, 1))?.month === 9 };
}

// The same immutable day is requested by the dial, timeline, tray and live cards.
const localSchedules=new Map();
function getTimes(date) {
  if (!Number.isFinite(state.lat) || !Number.isFinite(state.lon)) return null;
  const profile=profileOptions(date);
  const cacheKey=JSON.stringify([+startOfDay(date),dateKey(date),state.lat,state.lon,profile,state.adjustments,ephemerisReady()]);
  if (localSchedules.has(cacheKey)) return localSchedules.get(cacheKey);
  const times = calculatePrayerTimes(date, state.lat, state.lon, -startOfDay(date).getTimezoneOffset(), profile);
  for (const key of Object.keys(state.adjustments)) {
    if (times[key] instanceof Date) times[key] = addMinutes(times[key], Number(state.adjustments[key]) || 0);
  }
  if (times.solarRise && times.sunrise>times.solarRise) times.sunrise=times.solarRise;
  // Prayer adjustments do not move the physical solar boundaries.
  times.dhuhr = new Date(Math.max(+times.zawalEnd,+times.dhuhr));
  if (shiaMode()) {
    // Ja'fari: Isha ends at midnight, halfway between sunset and the next Fajr.
    const nextDay = addDays(date, 1);
    const next = calculatePrayerTimes(nextDay, state.lat, state.lon, -startOfDay(nextDay).getTimezoneOffset(), profileOptions(nextDay));
    const nextFajr = addMinutes(next.fajr, Number(state.adjustments.fajr) || 0);
    times.midnight = jafariMidnight(times.sunset, nextFajr);
  }
  if (localSchedules.size>=48) localSchedules.clear();
  localSchedules.set(cacheKey,times);
  return times;
}

/* v3.0.3: the Hijri date adjustment shifts every Hijri date the app shows or uses (occasions,
   Ramadan, Eid, the day's juz') by whole days; prayer times never use it.
   v3.0.6 (H): the Hijri date is worked out for the saved location from the predicted crescent
   (src/moon-engine.js, moon-sighting with the Odeh criterion and the bundled DE442S kernel). The
   Umm al-Qura calendar is only used where that cannot be done: before the kernel is loaded, without
   a location, before Hijri 1440 or after the kernel's end (2150); the label is then not shown. */
function hijriShift() { try { return sanitizeHijriAdjust(state.hijriAdjust); } catch { return 0; } }
function crescentHijri(date) {
  if (!ephemerisReady() || !hasLocation()) return null;
  try { return crescentHijriOfDay(dayNumberOfLocalDate(date), state.lat, state.lon); } catch { return null; }
}
function ummAlQuraParts(date) {
  try {
    const parts = civilFormat('en-u-ca-islamic-umalqura-nu-latn', {
      year: 'numeric', month: 'numeric', day: 'numeric'
    }).formatToParts(date);
    return {
      day: Number(parts.find(part => part.type === 'day')?.value),
      month: Number(parts.find(part => part.type === 'month')?.value),
      year: Number(parts.find(part => part.type === 'year')?.value)
    };
  } catch { return null; }
}
function hijriParts(date) {
  const shifted = addDays(date, hijriShift());
  return crescentHijri(shifted) || ummAlQuraParts(shifted);
}
/** True when the Hijri date of this civil date comes from the crescent prediction (the label is shown). */
function hijriByCrescent(date) { return !!crescentHijri(addDays(date, hijriShift())); }
/** Days (29 or 30) in Hijri month (year, month) of the calendar the app is using. */
function hijriMonthDays(year, month) {
  if (ephemerisReady() && hasLocation()) {
    const n = crescentMonthLength(year, month, state.lat, state.lon);
    if (n === 29 || n === 30) return n;
  }
  // Umm al-Qura: find day 29 of the month and see whether the next civil day is day 30
  const approx = new Date(Date.UTC(622, 6, 16) + ((year - 1) * 354.36707 + (month - 1) * 29.530588 + 28) * 86400000);
  for (let k = -4; k <= 4; k++) {
    const d = new Date(approx.getTime() + k * 86400000);
    const h = ummAlQuraParts(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
    if (h && h.year === year && h.month === month && h.day === 29) {
      const next = ummAlQuraParts(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 12));
      return next && next.day === 30 ? 30 : 29;
    }
  }
  return 30;
}
function hijriYearDays(year) { let n = 0; for (let m = 1; m <= 12; m++) n += hijriMonthDays(year, m); return n; }
function hijriDayOfYear(h) { let n = h.day; for (let m = 1; m < h.month; m++) n += hijriMonthDays(h.year, m); return n; }
/* Month names in the same words and order as the Intl Umm al-Qura format the app used before v3.0.6. */
const hijriNameCache = new Map();
function hijriDateText(h, bn) {
  const key = `${bn ? 'bn' : 'en'}|${h.month}`;
  if (!hijriNameCache.has(key)) {
    const fmt = civilFormat(bn ? 'bn-BD' : 'en-GB-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', calendar: 'islamic-umalqura' });
    let parts = null;
    for (let k = 0; k < 400 && !parts; k += 7) {
      const d = new Date(2026, 0, 1 + k, 12);
      const u = ummAlQuraParts(d);
      if (u && u.month === h.month) parts = fmt.formatToParts(d);
    }
    hijriNameCache.set(key, parts);
  }
  const parts = hijriNameCache.get(key);
  const digits = value => (bn ? localizeDigits(value) : String(value));
  if (!parts) return `${digits(h.day)} ${h.month} ${digits(h.year)}`;
  return parts.map(part => part.type === 'day' ? digits(h.day) : part.type === 'year' ? digits(h.year) : part.value).join('');
}
const HIJRI_SOURCE_LABEL = { en: 'Predicted by crescent visibility', bn: 'নতুন চাঁদ দেখা যাওয়ার পূর্বাভাস অনুযায়ী' };

/* v3.0.6 (M): the astrolabe, its Sun and Moon cards and the other sky readouts use the precise sun and
   moon from the bundled kernel; the low-precision series in src/sky.js is only a stand-in until the
   kernel has loaded in the background, or if it cannot be read. */
function sunPosition(date, latitude, longitude) {
  return ephemerisReady() ? preciseSunPosition(date, latitude, longitude) : approxSunPosition(date, latitude, longitude);
}
function moonPosition(date, latitude, longitude) {
  return ephemerisReady() ? preciseMoonPosition(date, latitude, longitude) : approxMoonPosition(date, latitude, longitude);
}
function moonPhase(date) { return ephemerisReady() ? preciseMoonPhase(date) : approxMoonPhase(date); }
const moonPassCache = new Map();

function moonPass(now, latitude, longitude) {
  if (!ephemerisReady()) return approxMoonPass(now, latitude, longitude);
  const key = `${Math.floor(now.getTime() / 60000)}|${latitude}|${longitude}`;
  if (!moonPassCache.has(key)) {
    if (moonPassCache.size > 8) moonPassCache.clear();
    moonPassCache.set(key, preciseMoonPass(now, latitude, longitude));
  }
  return moonPassCache.get(key);
}

/* v3.0.6 (L, I): the JPL DE442S kernel is inside the app (kernel-part1 and kernel-part2, served as ephemeris/part1 and part2). It is read from the
   app's own files in the background after the first screen (src/moon-engine.js); nothing is fetched from the internet. */
function onEphemerisReady() {
  if (!ephemerisReady()) return;
  if (bootAnimating) { ephemerisHold = true; return; }
  localSchedules.clear();
  rc.segKey=''; rc.ringKey='';
  moonPassCache.clear();

  clearEclipseCache();
  lastSkyKey = '';
  siState.key = '';
  siState.sec = -1;
  clockDateStamp = '';
  render();
  updateSky(true);
  renderReadingSettings();
  checkNotifications();
  updateTrayTooltip();
}

async function loadEphemeris() {
  // The first screen does not wait for this. The race settles as false after 15 s if the file has not
  // been read yet, and the UI stays on the Umm al-Qura date and the approximate sun/moon positions; if
  // the file still finishes later (or finishes sooner), onEphemerisReady() switches to the precise values.
  const load = loadBundledKernel(document.baseURI, window.location.origin).catch(() => false);
  load.then(ok => { if (ok) onEphemerisReady(); });
  return Promise.race([load, new Promise(resolve => setTimeout(() => resolve(false), 15000))]);
}

function startEphemerisAfterPaint() {
  const start = () => {
    const run = () => { loadEphemeris(); };
    // SHA-256 of the 32 MB kernel waits until the browser is idle so the first paint is not blocked.
    if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 1800 });
    else setTimeout(run, 400);
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(start, 0));
  else setTimeout(start, 0);
}

function islamicCalendarDateAt(moment = new Date()) {
  const times = getTimes(startOfDay(moment));
  // The Hijri date of a civil date is the one current in its daytime. The Hijri date changes
  // at sunset, so after Maghrib use the following civil date as the night date.
  return times?.maghrib && moment >= times.maghrib ? addDays(moment, 1) : moment;
}

function currentHijriDate(moment = new Date()) {
  return hijriParts(islamicCalendarDateAt(moment));
}

function occasionFor(date) {
  const hijri = hijriParts(date);
  if (!hijri) return null;
  const events = {
    '1-1': ['Islamic New Year', 'Start of Muharram'],
    '1-9': ['Day before Ashura (Tasu’a)', '9 Muharram'],
    '1-10': ['Day of Ashura', '10 Muharram'],
    '8-15': ['Mid-Sha’ban', '15 Sha’ban'],
    '9-1': ['Start of Ramadan', 'The month of fasting'],
    '9-27': ['Laylat al-Qadr (commonly observed)', 'The Night of Decree; the exact night is not fixed'],
    '10-1': ['Eid al-Fitr', '1 Shawwal'],
    '12-9': ['Day of Arafah', '9 Dhul Hijjah'],
    '12-10': ['Eid al-Adha', '10 Dhul Hijjah']
  };
  const exact = events[`${hijri.month}-${hijri.day}`];
  if (exact) return exact;
  if (hijri.month === 9 && hijri.day >= 21) return ['Last ten nights of Ramadan', 'Seek Laylat al-Qadr in the odd-numbered nights'];
  if (hijri.month === 12 && hijri.day <= 10) return ['First ten days of Dhul Hijjah', 'Among the most significant days of the Islamic year'];
  if (hijri.day >= 13 && hijri.day <= 15) return ['White Days', '13th–15th of the lunar month'];
  return null;
}

function daytimeHijriDateForNight(ishaTime) {
  // The night after sunset belongs to the following daytime Hijri date.
  return hijriParts(addDays(ishaTime, 1));
}

function isRamadanNight(ishaTime) {
  return daytimeHijriDateForNight(ishaTime)?.month === 9;
}

function getVoluntaryEvents(date, times = getTimes(date), nextTimes = getTimes(addDays(date, 1))) {
  if (!times || !nextTimes) return [];
  const nightEnd = nextTimes.fajr;
  const nightDuration = nightEnd.getTime() - times.maghrib.getTime();
  const events = [
    {
      key: 'duha', kind: 'voluntary', earlyEnd: quarterDay(times), start: times.ishraqStart, end: times.zawalStart,
      desc: VOLUNTARY.find(item => item.key === 'duha').desc
    },
    {
      key: 'awwabin', kind: 'voluntary', start: times.maghrib, end: times.isha,
      desc: VOLUNTARY.find(item => item.key === 'awwabin').desc
    },
    {
      key: 'qiyam', kind: 'voluntary', start: times.isha, end: nightEnd,
      desc: VOLUNTARY.find(item => item.key === 'qiyam').desc
    },
    {
      key: 'tahajjud', kind: 'voluntary', start: new Date(nightEnd.getTime() - nightDuration / 3), end: nightEnd,
      desc: VOLUNTARY.find(item => item.key === 'tahajjud').desc
    },
    { key: 'witr', kind: 'voluntary', start: times.isha, end: nightEnd, desc: VOLUNTARY.find(item => item.key === 'witr').desc }
  ];
  if (isRamadanNight(times.isha)) {
    events.push({ key: 'tarawih', kind: 'voluntary', start: times.isha, end: nightEnd, desc: VOLUNTARY.find(item => item.key === 'tarawih').desc });
  }
  const hijri = hijriParts(date);
  if (hijri && ((hijri.month === 10 && hijri.day === 1) || (hijri.month === 12 && hijri.day === 10))) {
    events.push({ key: 'eid_prayer', kind: 'voluntary', start: times.ishraqStart, end: times.zawalStart, eid: hijri.month === 10 ? 'fitr' : 'adha', desc: VOLUNTARY.find(item => item.key === 'eid_prayer').desc });
  }
  // Ja'fari mode: Duha, Awwabin and congregational Tarawih are not part of
  // Ja'fari practice, so they are not scheduled; the night prayer, Witr and Eid stay.
  const excluded = shiaMode() ? SHIA_EXCLUDED_VOLUNTARY : [];
  return events.filter(event => event.end > event.start && !excluded.includes(event.key)).map(event => ({ ...event, date: startOfDay(date) }));
}

const SHIA_EXCLUDED_VOLUNTARY = ['duha', 'awwabin', 'tarawih'];
// Two recording phases, one scheduled event and one daily completion flag.
function quarterDay(times) {
  return morningBoundary(times);
}
function optionalDuha(event, record, now = new Date()) {
  return event?.key === 'duha' && record.voluntary?.duha && record.morning?.ishraq &&
    !record.morning.duha && now >= event.start && now < event.end;
}
function preferredWindow(key, start, end, school, options = {}) {
  if (key === 'duha') {
    const times = getTimes(start);
    if (times) options = { ...options, earlyEnd: quarterDay(times) };
  }
  return basePreferredWindow(key, start, end, school, options);
}
function morningSummary(record) {
  const bn = lang() === 'bn';
  return ['ishraq','duha'].flatMap(key => {
    const entry = record.morning?.[key];
    if (!Number.isFinite(entry?.time)) return [];
    const label = key === 'ishraq' ? (bn ? 'ইশরাক' : 'Ishraq') : (bn ? 'দুহা' : 'Duha');
    const count = entry.count > 0 ? (bn ? ' · ' + localizeDigits(entry.count) + ' রাকাত' : ' · ' + entry.count + ' rak‘ahs') : '';
    return [label + ' · ' + fmt(new Date(entry.time)) + count];
  });
}
function recordedMorningName(record) {
  if (record.morning?.ishraq && !record.morning.duha) return lang() === 'bn' ? 'ইশরাক' : 'Ishraq';
  if (record.morning?.duha && !record.morning.ishraq) return lang() === 'bn' ? 'দুহা' : 'Duha';
  return prayerName('duha');
}

function getFardEvents(date, times = getTimes(date), nextTimes = getTimes(addDays(date, 1))) {
  if (!times || !nextTimes) return [];
  return [
    { key: 'fajr', kind: 'fard', date, start: times.fajr, end: times.sunrise },
    { key: 'dhuhr', kind: 'fard', date, start: times.dhuhr, end: times.asr },
    { key: 'asr', kind: 'fard', date, start: times.asr, end: times.maghrib },
    { key: 'maghrib', kind: 'fard', date, start: times.maghrib, end: times.isha },
    { key: 'isha', kind: 'fard', date, start: times.isha, end: times.midnight && times.midnight > times.isha ? times.midnight : nextTimes.fajr }
  ];
}

function prayerDayEvents(now = new Date()) {
  const today = startOfDay(now);
  const yesterday = addDays(today, -1);
  const tomorrow = addDays(today, 1);
  const todayTimes = getTimes(today);
  const yesterdayTimes = getTimes(yesterday);
  const tomorrowTimes = getTimes(tomorrow);
  if (!todayTimes || !tomorrowTimes) return [];
  let events = [];
  if (now < todayTimes.fajr && yesterdayTimes) {
    events = events.concat(getFardEvents(yesterday, yesterdayTimes, todayTimes));
    events = events.concat(getVoluntaryEvents(yesterday, yesterdayTimes, todayTimes));
  } else {
    events = events.concat(getFardEvents(today, todayTimes, tomorrowTimes));
    events = events.concat(getVoluntaryEvents(today, todayTimes, tomorrowTimes));
  }
  return events.sort((a, b) => a.start - b.start);
}

function getActiveEvents(now = new Date()) {
  return prayerDayEvents(now).filter(event => now >= event.start && now < event.end);
}

/* The window a card should show. While one occurrence is open and not marked complete, that
   occurrence stays (including a window that started yesterday and crosses midnight). After it
   ends, or after Mark Complete, the next start is used. Undo clears the closed flag. */
function cardWindow(kind, key, now = new Date()) {
  const today = startOfDay(now);
  const found = [];
  for (const offset of [-1, 0, 1, 2]) {
    const day = addDays(today, offset);
    const times = getTimes(day);
    const next = getTimes(addDays(day, 1));
    if (!times || !next) continue;
    const list = kind === 'fard' ? getFardEvents(day, times, next) : getVoluntaryEvents(day, times, next);
    const ev = list.find(item => item.key === key);
    if (ev) found.push(ev);
  }
  const open = found.find(ev => now >= ev.start && now < ev.end && !eventClosed(ev));
  const chosen=open||found.find(ev=>ev.start>now)||null;
  return chosen?.key==='duha'?morningView(chosen,now,!!dayRecord(chosen.date,false).morning?.ishraq):chosen;
}

function eventParts(event) {
  if (event.kind !== 'fard' || shiaMode()) return [{ layer: event.kind, key: event.key, position: 'single' }];
  return prayerParts(event.key).map(part => part.layer === 'fard'
    ? { layer: 'fard', key: event.key, position: 'fard' }
    : { layer: part.layer, key: part.slot.key, position: part.slot.position });
}

function eventComplete(event) {
  const record = dayRecord(event.date, false);
  return eventParts(event).every(part => !!record[part.layer]?.[part.key]);
}

/* v2.0.1: ticks and sub-ticks only record what was prayed (and its rak‘ah information). A prayer event card in
   "Prayer events" is closed solely by its own Mark completed button, which stores this flag per event. */
function eventClosed(event) {
  const record = dayRecord(event.date, false);
  return !optionalDuha(event, record) && !!record.closed?.[`${event.kind}:${event.key}`];
}

function findRecordableEvent(kind, key, date) {
  const times = getTimes(date);
  const next = getTimes(addDays(date, 1));
  if (!times || !next) return null;
  const events = kind === 'fard' ? getFardEvents(date, times, next) : [...getVoluntaryEvents(date, times, next), ...getFardEvents(date, times, next)];
  return events.find(event => event.kind === kind && event.key === key) || null;
}

function summaryLines(event) {
  const record = dayRecord(event.date, false);
  const bn = lang() === 'bn';
  const lines = [];
  if (event.key === 'duha' && record.voluntary?.duha && morningSummary(record).length) return morningSummary(record);
  for (const part of eventParts(event)) {
    if (!record[part.layer]?.[part.key]) continue;
    if (part.layer === 'fard' || part.position === 'fard') {
      const n = event.key === 'dhuhr' && event.date.getDay() === 5 ? fridayFardRakahs(record) || FARD_RAKAHS[event.key] : FARD_RAKAHS[event.key];
      const name = event.key === 'dhuhr' && event.date.getDay() === 5
        ? (fridayFardChoice(record) === 'dhuhr' ? (bn ? 'যোহর' : 'Dhuhr') : (fridayFardChoice(record) === 'jumuah' ? (bn ? 'জুমা' : 'Jumu’ah') : (bn ? 'ফরজ' : 'Fard')))
        : (bn ? 'ফরজ' : 'Fard');
      lines.push(bn ? `${name}: ${n ? localizeDigits(n) + ' রাকাত সম্পন্ন।' : 'সম্পন্ন।'}` : `${name}: ${n ? n + " Rak'ahs completed." : 'completed.'}`);
    } else if (part.layer === 'voluntary' || part.position === 'single') {
      const guide = PRAYER_GUIDANCE[event.key];
      const detail = guide ? (bn ? guide.bn : guide.rakahs) : '';
      const performed = Number(record.rakahs?.[event.key] || 0);
      const actual = performed ? (bn ? `${localizeDigits(performed)} রাকাত আদায়` : `${performed} rak'ahs performed`) : detail;
      lines.push(bn ? `নফল: সম্পন্ন।${actual ? ' ' + actual : ''}` : `Voluntary: completed.${actual ? ' ' + actual : ''}`);
    } else {
      const slot = findSlot(part.layer, part.key);
      const label = slot ? slotShortLabel(slot, event.date, bn ? 'bn' : 'en') : part.key;
      const name = part.layer === 'sunnah' ? (bn ? 'সুন্নাত' : 'Sunnah') : (bn ? 'নফল' : 'Nafl');
      lines.push(bn ? `${name}: ${label} সম্পন্ন।` : `${name}: ${label} completed.`);
    }
  }
  return lines;
}

function renderEclipse() {
  const card = $('eclipseCard');
  if (!card) return;
  if (!hasLocation() || !ephemerisReady()) { card.hidden = true; return; }
  const hit = nextEclipse(new Date(), state.lat, state.lon);
  card.hidden = !hit;
  if (!hit) return;
  const bn = lang() === 'bn';
  const name = hit.kind === 'solar' ? (bn ? 'সূর্যগ্রহণ (কুসূফ)' : 'Solar eclipse (Kusuf)') : (bn ? 'চন্দ্রগ্রহণ (খুসূফ)' : 'Lunar eclipse (Khusuf)');
  const pct = Math.round(Math.max(0, Math.min(1, hit.covered || 0)) * 100);
  const when = bn
    ? `শুরু ${fmt(hit.start)} · মধ্য ${fmt(hit.peak)} · শেষ ${fmt(hit.end)} · ${localizeDigits(pct)}% ঢাকা`
    : `Starts ${fmt(hit.start)} · Peak ${fmt(hit.peak)} · Ends ${fmt(hit.end)} · ${pct}% covered`;
  card.innerHTML = `<strong>${escapeHtml(name)}</strong><span>${escapeHtml(when)}</span>`;
}

function getAllFardForDate(date) {
  const times = getTimes(date);
  const nextTimes = getTimes(addDays(date, 1));
  return getFardEvents(date, times, nextTimes);
}




const ORIGINAL_TEXT = new WeakMap();
const LAST_TRANSLATED_TEXT = new WeakMap();
const BN_TEXT = {
  'Mark Complete':'সম্পন্ন করুন','Prayer':'নামাজ','Esc':'এসক','Home':'হোম','Page Up':'পেজ আপ','Page Down':'পেজ ডাউন','End':'এন্ড','Tab':'ট্যাব','Enter / Space':'এন্টার / স্পেস','Begins in':'শুরু হতে বাকি',
  'NEXT PRAYER':'পরবর্তী নামাজ','NEXT EVENT':'এরপর যা আসছে','The countdown to the next event begins at the displayed local time.':'এরপরের সময়ের কাউন্টডাউন দেখানো স্থানীয় সময়ে শুরু হবে।','TODAY\'S PROGRESS':'আজকের অগ্রগতি','AVAILABLE RIGHT NOW':'এখন যা পড়া যায়','Prayer events':'এখনকার নামাজ','Mark a prayer after its time begins':'ওয়াক্ত শুরু হলে নামাজ পড়ে টিক দিন','THE FIVE OBLIGATORY PRAYERS':'পাঁচ ওয়াক্ত ফরজ নামাজ','Daily prayers':'দৈনিক নামাজ','ADDITIONAL WORSHIP':'অতিরিক্ত ইবাদত','Voluntary prayers':'নফল নামাজ','ISLAMIC HISTORY':'ইসলামের ইতিহাস','Hijri calendar':'হিজরি ক্যালেন্ডার','Weekly Prayer History':'সাপ্তাহিক নামাজের ইতিহাস','Weekly Prayer Progress':'সাপ্তাহিক নামাজের অগ্রগতি','Saturday to Friday':'শনিবার থেকে শুক্রবার','REFERENCE':'নির্দেশিকা','YOUR RECORD':'আপনার রেকর্ড','Prayer history':'নামাজের ইতিহাস','PREFERENCES':'পছন্দসমূহ','Settings':'সেটিংস','Your configuration is saved locally on this device.':'আপনার সেটিংস এই ডিভাইসেই সংরক্ষিত হয়।','YOUR LOCATION':'আপনার অবস্থান','Prayer location':'নামাজের অবস্থান','On-device':'ডিভাইসে সংরক্ষিত','Use a Google Maps share link or enter coordinates manually. No login or automatic location detection is used.':'Google Maps শেয়ার লিংক দিন অথবা স্থানাঙ্ক লিখুন। লগইন বা স্বয়ংক্রিয় অবস্থান শনাক্তকরণ ব্যবহৃত হয় না।','Google Maps sharing link':'Google Maps শেয়ার লিংক','Use link':'লিংক ব্যবহার করুন','Save location':'অবস্থান সংরক্ষণ','APPEARANCE':'রং ও ফন্ট','Personalise Prayer Times':'অ্যাপের রং ও ফন্ট','Colour theme':'রঙের থিম','Compact desktop mode':'কমপ্যাক্ট ডেস্কটপ মোড','Language':'ভাষা','TIME ADJUSTMENTS':'সময়ের সমন্বয়','Fine-tune local timings':'স্থানীয় সময় সূক্ষ্মভাবে সমন্বয়','WINDOWS INTEGRATION':'উইন্ডোজ সংযোগ','Desktop behaviour':'ডেস্কটপ আচরণ','YOUR DATA':'আপনার তথ্য','Private by default':'ডিফল্টভাবে ব্যক্তিগত','Export backup':'ব্যাকআপ রপ্তানি','Reset local data':'স্থানীয় তথ্য মুছুন','Back to prayers':'নামাজের পাতায় ফিরুন','Completed':'সম্পন্ন','Obligatory prayer':'ফরজ নামাজ','Voluntary':'নফল','OBLIGATORY':'ফরজ','VOLUNTARY':'নফল','TIME LEFT':'বাকি সময়','No prayer event is currently in its time window.':'এই মুহূর্তে কোনো নামাজের নির্ধারিত সময় চলছে না।','Prayer times are unavailable.':'নামাজের সময় পাওয়া যায়নি।','No additional voluntary prayer period is scheduled for this date.':'এই তারিখে অতিরিক্ত নফল নামাজের সময় নির্ধারিত নেই।','Keep going':'চালিয়ে যান','Good Job!':'চমৎকার!','Great Job!':'অসাধারণ!','Sunrise':'সূর্যোদয়','Zawal exclusion':'জাওয়ালের নিষিদ্ধ সময়','Fard':'ফরজ','Previous day':'আগের দিন','Next day':'পরের দিন','Start Prayer Times when Windows starts':'উইন্ডোজ চালু হলে প্রেয়ার টাইমস চালু করুন','Enable Windows prayer notifications':'উইন্ডোজে নামাজের বিজ্ঞপ্তি চালু করুন','Play a short pentatonic sound when a prayer is marked complete':'নামাজ সম্পন্ন করলে ছোট পেন্টাটনিক সুর বাজান','Start Prayer Times when Windows starts':'উইন্ডোজ চালু হলে অ্যাপ চালু করুন','Calculation profile':'হিসাবের প্রোফাইল','Calculation method':'হিসাবের পদ্ধতি','Asr method':'আসরের পদ্ধতি','Time zone':'সময় অঞ্চল','Device':'ডিভাইস','Zawal exclusion':'জাওয়ালের নিষিদ্ধ সময়','Your location':'আপনার অবস্থান','Latitude':'অক্ষাংশ','Longitude':'দ্রাঘিমাংশ','Place name':'স্থানের নাম','Save location':'অবস্থান সংরক্ষণ','Fine-tune local timings':'স্থানীয় সময় সমন্বয় করুন','Export backup':'ব্যাকআপ রপ্তানি','Reset local data':'স্থানীয় তথ্য মুছুন','Prayer reminders disabled':'নামাজের বিজ্ঞপ্তি বন্ধ','Prayer reminders enabled':'নামাজের বিজ্ঞপ্তি চালু','Location saved':'অবস্থান সংরক্ষিত','Saved location':'সংরক্ষিত অবস্থান','Current:':'বর্তমান:','Begins in':'শুরু হতে বাকি','Time remaining':'বাকি সময়','This prayer period has ended':'এই নামাজের সময় শেষ হয়েছে','Prayer Times':'নামাজের সময়','Fajr':'ফজর','Dhuhr':'যোহর','Asr':'আসর','Maghrib':'মাগরিব','Isha':'ইশা','Sunset':'সূর্যাস্ত','Obligatory':'ফরজ','Prayer times are calculated on this device':'নামাজের সময় এই ডিভাইসেই হিসাব করা হয়','Complete the five obligatory prayers to earn your daily achievement.':'দৈনিক লক্ষ্য পূরণে পাঁচ ওয়াক্ত ফরজ নামাজ আদায় করুন।','Time until the next prayer':'পরবর্তী নামাজের বাকি সময়','Calculated on this device · Prayer records stay on this device':'এই ডিভাইসে হিসাব করা হয় · নামাজের রেকর্ড এই ডিভাইসেই থাকে','Expanded Google Maps links with coordinates work offline. Shortened share links cannot be expanded offline; copy coordinates from Maps or enter them below.':'স্থানাঙ্কসহ Google Maps লিংক অফলাইনে পড়া যায়। সংক্ষিপ্ত লিংক অফলাইনে খোলা যায় না; Maps থেকে স্থানাঙ্ক কপি করে লিখুন।','Currently saved location':'বর্তমানে সংরক্ষিত অবস্থান','University of Islamic Sciences, Karachi · Fajr 18° / Isha 18°':'ইউনিভার্সিটি অব ইসলামিক সায়েন্সেস, করাচি · ফজর ১৮° / ইশা ১৮°','Hanafi · shadow factor 2':'হানাফি · ছায়ার অনুপাত ২','True solar noon · six-minute prohibited interval':'প্রকৃত সৌর মধ্যাহ্ন · ছয় মিনিটের নিষিদ্ধ সময়',"Prayer calculations follow the device's local time zone. Location coordinates do not change Windows time-zone settings.":'নামাজের সময় ডিভাইসের স্থানীয় সময় অঞ্চল অনুযায়ী হিসাব হয়। অবস্থানের স্থানাঙ্ক উইন্ডোজের সময় অঞ্চল পরিবর্তন করে না।','Personalise Prayer Times':'নামাজের সময় অ্যাপ সাজান','English':'ইংরেজি','Bangla':'বাংলা','Optional minute offsets are applied after the calculation. Use these only when you have a trusted local timetable to compare against.':'হিসাবের পরে ঐচ্ছিক মিনিট সমন্বয় প্রয়োগ হয়। নির্ভরযোগ্য স্থানীয় সময়সূচির সঙ্গে মিলিয়ে তবেই ব্যবহার করুন।','When enabled, Prayer Times starts quietly in the system tray. This setting is optional and stays off until you enable it.':'চালু করলে অ্যাপটি সিস্টেম ট্রেতে নীরবে চালু হবে। আপনি নিজে চালু না করা পর্যন্ত সেটিংটি বন্ধ থাকবে।','Windows notification permission is requested only when you enable reminders. Prayer calculations and tracking work without it.':'আপনি স্মরণিকা চালু করলেই শুধু উইন্ডোজের বিজ্ঞপ্তির অনুমতি চাওয়া হবে। অনুমতি ছাড়াও সময় হিসাব ও নামাজ ট্র্যাকিং চলবে.',"Prayer history, preferences, themes and location stay in this application's local profile. Nothing is uploaded or synchronised.":'নামাজের ইতিহাস, পছন্দ, থিম ও অবস্থান অ্যাপের স্থানীয় প্রোফাইলে থাকে। কোনো তথ্য আপলোড বা সিঙ্ক করা হয় না।','Umm al-Qura estimate; local moon-sighting may differ.':'উম্মুল কুরা পদ্ধতির আনুমানিক তারিখ; স্থানীয় চাঁদ দেখার কারণে পার্থক্য হতে পারে।','The dawn prayer, performed after true dawn begins and before sunrise.':'সুবহে সাদিক শুরু হওয়ার পর এবং সূর্যোদয়ের আগে আদায় করা হয়।','The midday prayer, after the sun has passed its zenith and the prohibited solar-noon interval has ended.':'সূর্য মধ্যাকাশ অতিক্রম ও নিষিদ্ধ সময় শেষ হওয়ার পর আদায় করা হয়।','The afternoon prayer. This application uses the Hanafi shadow-factor-two criterion.':'বিকেলের নামাজ। এই অ্যাপে হানাফি ছায়ার অনুপাত দুই অনুসরণ করা হয়।','The sunset prayer, beginning after the sun has set.':'সূর্যাস্তের পর মাগরিবের সময় শুরু হয়.',"The night prayer, beginning when the selected calculation method's twilight criterion is reached.":'নির্বাচিত হিসাব পদ্ধতির গোধূলির মান পূর্ণ হলে ইশার সময় শুরু হয়।','A morning voluntary prayer after sunrise, once the short prohibited interval after sunrise has passed, and before solar noon.':'সূর্যোদয়ের নিষিদ্ধ সময় পার হওয়ার পর থেকে সৌর মধ্যাহ্নের আগে আদায় করা সকালের নফল নামাজ.',"A voluntary prayer commonly performed after Maghrib and before Isha. Its classification and recommended rak'ahs vary among scholarly traditions.":'মাগরিবের পর ও ইশার আগে প্রচলিত নফল নামাজ। এর শ্রেণিবিন্যাস ও রাকাতসংখ্যা নিয়ে আলেমদের মতভেদ রয়েছে।','Voluntary night prayer after Isha and before Fajr.':'ইশার পর থেকে ফজরের আগে পর্যন্ত নফল রাতের নামাজ.','Night prayer performed after sleep; this application highlights the final third of the night as a practical time window.':'ঘুমিয়ে উঠে আদায় করা রাতের নামাজ; অ্যাপে রাতের শেষ এক-তৃতীয়াংশকে বিশেষ সময় হিসেবে দেখানো হয়.',"Night prayer associated with Ramadan, performed after Isha. It is shown only when the device's built-in Islamic date calculation indicates a Ramadan night.":'রমজানের রাতে ইশার পর আদায় করা রাতের নামাজ। ডিভাইসের হিজরি হিসাব রমজান দেখালেই এটি দেখানো হয়।','The special congregational prayer on Eid al-Fitr and Eid al-Adha, within its morning time window.':'ঈদুল ফিতর ও ঈদুল আজহার বিশেষ জামাত; শুধু সকালের নির্ধারিত সময়ে আদায় করা হয়।','The regular Sunnah prayers associated with the five obligatory prayers.':'পাঁচ ওয়াক্ত ফরজ নামাজের সঙ্গে সংশ্লিষ্ট নিয়মিত সুন্নাত নামাজ.','Friday congregational prayer in place of Dhuhr for those upon whom it is obligatory.':'যাদের ওপর ফরজ, তাদের জন্য শুক্রবার যোহরের পরিবর্তে জামাতে আদায় করা নামাজ.'
};
Object.assign(BN_TEXT, {
  'Other voluntary prayers':'অন্যান্য নফল নামাজ','WHEN PRAYER IS PERMITTED':'নামাজ বৈধ থাকলে','+2 rak‘ahs':'+২ রাকাত','Undo prayer':'নামাজ বাতিল','0 nafl rak‘ahs':'০ রাকাত নফল','PREFERRED TIME':'উত্তম সময়','Preferred time begins in:':'উত্তম সময় শুরু হতে:','Preferred time remaining:':'উত্তম সময় বাকি:','Temperature':'তাপমাত্রা','Celsius (°C)':'সেলসিয়াস (°সে)','Fahrenheit (°F)':'ফারেনহাইট (°ফা)','Preferred window is ahead':'উত্তম সময় আসছে','Preferred window is open':'উত্তম সময় চলছে','Preferred window has passed':'উত্তম সময় পার হয়েছে','No separate preferred period':'আলাদা উত্তম সময় নেই','MAIN PRAYER COUNTDOWN':'নামাজের গণনা','No separate preferred period is recorded for this event.':'এই ইভেন্টের জন্য আলাদা উত্তম সময় লিপিবদ্ধ নেই।','ASTROLABE':'আসট্রোলেব','CELESTIAL OBSERVATORY':'আসট্রোলেব','Solar and lunar positions':'সূর্য ও চাঁদের অবস্থান','Alhamdulillah':'আলহামদুলিল্লাহ',
  'Prayer times are calculated on this device':'নামাজের সময় এই ডিভাইসেই হিসাব করা হয়',
  'Complete the five obligatory prayers to earn your daily achievement.':'দৈনিক লক্ষ্য পূরণে পাঁচ ওয়াক্ত ফরজ নামাজ আদায় করুন।',
  'Time until the next prayer':'পরবর্তী নামাজের বাকি সময়','Calculated on this device · Prayer records stay on this device':'এই ডিভাইসে হিসাব করা হয় · নামাজের রেকর্ড এই ডিভাইসেই থাকে',
  'Expanded Google Maps links with coordinates work offline. Shortened share links cannot be expanded offline; copy coordinates from Maps or enter them below.':'স্থানাঙ্কসহ Google Maps লিংক অফলাইনে পড়া যায়। সংক্ষিপ্ত লিংক অফলাইনে খোলা যায় না; Maps থেকে স্থানাঙ্ক কপি করে লিখুন।',
  'Currently saved location':'বর্তমানে সংরক্ষিত অবস্থান',
  'University of Islamic Sciences, Karachi · Fajr 18° / Isha 18°':'ইউনিভার্সিটি অব ইসলামিক সায়েন্সেস, করাচি · ফজর ১৮° / ইশা ১৮°',
  'Prayer times use the saved location’s time zone. Solar estimates use 4° after sunrise, the Sun’s passage across the meridian and 3° before sunset. These angles are conventions. Missing polar rise or set uses 48.5° in the same hemisphere for the timetable.':'সংরক্ষিত স্থানের সময় অঞ্চল অনুযায়ী নামাজের সময়। সূর্যোদয়ের পরে ৪°, মধ্যরেখা অতিক্রম এবং সূর্যাস্তের আগে ৩° ধরে হিসাব করা হয়। কোণ দুটি আনুমানিক। মেরু অঞ্চলে সূর্যোদয় বা সূর্যাস্ত না হলে একই গোলার্ধের ৪৮.৫° অক্ষাংশ ব্যবহৃত হয়।','Solar disc crossing the meridian':'সূর্যের মধ্যরেখা অতিক্রম',
  'Hanafi · shadow factor 2':'হানাফি · ছায়ার অনুপাত ২','True solar noon · six-minute prohibited interval':'প্রকৃত সৌর মধ্যাহ্ন · ছয় মিনিটের নিষিদ্ধ সময়',
  "Prayer calculations follow the device's local time zone. Location coordinates do not change Windows time-zone settings.":'নামাজের সময় ডিভাইসের স্থানীয় সময় অঞ্চল অনুযায়ী হিসাব হয়। অবস্থানের স্থানাঙ্ক উইন্ডোজের সময় অঞ্চল পরিবর্তন করে না।',
  'Personalise Prayer Times':'নামাজের সময় অ্যাপ সাজান','English':'ইংরেজি','Bangla':'বাংলা',
  'Optional minute offsets are applied after the calculation. Use these only when you have a trusted local timetable to compare against.':'হিসাবের পরে ঐচ্ছিক মিনিট সমন্বয় প্রয়োগ হয়। নির্ভরযোগ্য স্থানীয় সময়সূচির সঙ্গে মিলিয়ে তবেই ব্যবহার করুন।',
  'When enabled, Prayer Times starts quietly in the system tray. This setting is optional and stays off until you enable it.':'চালু করলে অ্যাপটি সিস্টেম ট্রেতে নীরবে চালু হবে। আপনি নিজে চালু না করা পর্যন্ত সেটিংটি বন্ধ থাকবে।',
  'Windows notification permission is requested only when you enable reminders. Prayer calculations and tracking work without it.':'আপনি স্মরণিকা চালু করলেই শুধু উইন্ডোজের বিজ্ঞপ্তির অনুমতি চাওয়া হবে। অনুমতি ছাড়াও সময় হিসাব ও নামাজ ট্র্যাকিং চলবে।',
  "Prayer history, preferences, themes and location stay in this application's local profile. Nothing is uploaded or synchronised.":'নামাজের ইতিহাস, পছন্দ, থিম ও অবস্থান অ্যাপের স্থানীয় প্রোফাইলে থাকে। কোনো তথ্য আপলোড বা সিঙ্ক করা হয় না।',
  'Predicted by crescent visibility':'নতুন চাঁদ দেখা যাওয়ার পূর্বাভাস অনুযায়ী',
  'Umm al-Qura estimate; local moon-sighting may differ.':'উম্মুল কুরা পদ্ধতির আনুমানিক তারিখ; স্থানীয় চাঁদ দেখার কারণে পার্থক্য হতে পারে।',
  'The dawn prayer, performed after true dawn begins and before sunrise.':'সুবহে সাদিক শুরু হওয়ার পর এবং সূর্যোদয়ের আগে আদায় করা হয়।',
  'The midday prayer, after the sun has passed its zenith and the prohibited solar-noon interval has ended.':'সূর্য মধ্যাকাশ অতিক্রম ও নিষিদ্ধ সময় শেষ হওয়ার পর আদায় করা হয়।',
  'The afternoon prayer. This application uses the Hanafi shadow-factor-two criterion.':'বিকেলের নামাজ। এই অ্যাপে হানাফি ছায়ার অনুপাত দুই অনুসরণ করা হয়।',
  'The sunset prayer, beginning after the sun has set.':'সূর্যাস্তের পর মাগরিবের সময় শুরু হয়।',
  "The night prayer, beginning when the selected calculation method's twilight criterion is reached.":'নির্বাচিত হিসাব পদ্ধতির গোধূলির মান পূর্ণ হলে ইশার সময় শুরু হয়।',
  'A morning voluntary prayer after sunrise, once the short prohibited interval after sunrise has passed, and before solar noon.':'সূর্যোদয়ের নিষিদ্ধ সময় পার হওয়ার পর থেকে সৌর মধ্যাহ্নের আগে আদায় করা সকালের নফল নামাজ।',
  "A voluntary prayer commonly performed after Maghrib and before Isha. Its classification and recommended rak'ahs vary among scholarly traditions.":'মাগরিবের পর ও ইশার আগে প্রচলিত নফল নামাজ। এর শ্রেণিবিন্যাস ও রাকাতসংখ্যা নিয়ে আলেমদের মতভেদ রয়েছে।',
  'Voluntary night prayer after Isha and before Fajr.':'ইশার পর থেকে ফজরের আগে পর্যন্ত নফল রাতের নামাজ।',
  'Night prayer performed after sleep; this application highlights the final third of the night as a practical time window.':'ঘুমিয়ে উঠে আদায় করা রাতের নামাজ; অ্যাপে রাতের শেষ এক-তৃতীয়াংশকে বিশেষ সময় হিসেবে দেখানো হয়।',
  "Night prayer associated with Ramadan, performed after Isha. It is shown only when the device's built-in Islamic date calculation indicates a Ramadan night.":'রমজানের রাতে ইশার পর আদায় করা রাতের নামাজ। ডিভাইসের হিজরি হিসাব রমজান দেখালেই এটি দেখানো হয়।',
  'The special congregational prayer on Eid al-Fitr and Eid al-Adha, within its morning time window.':'ঈদুল ফিতর ও ঈদুল আজহার বিশেষ জামাত; শুধু সকালের নির্ধারিত সময়ে আদায় করা হয়।',
  'The regular Sunnah prayers associated with the five obligatory prayers.':'পাঁচ ওয়াক্ত ফরজ নামাজের সঙ্গে সংশ্লিষ্ট নিয়মিত সুন্নাত নামাজ।',
  'Friday congregational prayer in place of Dhuhr for those upon whom it is obligatory.':'যাদের ওপর ফরজ, তাদের জন্য শুক্রবার যোহরের পরিবর্তে জামাতে আদায় করা নামাজ।'
});


Object.assign(BN_TEXT, {
  'PRAYER COUNTDOWN':'নামাজের কাউন্টডাউন','Sunrise':'সূর্যোদয়','Zawal exclusion':'জাওয়ালের নিষিদ্ধ সময়','Sunset':'সূর্যাস্ত',
  'Ishraq / Duha':'ইশরাক / দুহা','Awwabin':'আওয়াবিন','Qiyam al-Layl':'কিয়ামুল লাইল','Tahajjud':'তাহাজ্জুদ','Tarawih':'তারাবিহ','Eid prayer':'ঈদের নামাজ','Witr':'বিতর','Jumu’ah':'জুমুআ','Regular Sunnah prayers (Rawatib)':'নিয়মিত সুন্নাতে রাতিবাহ','Tahiyyat al-Masjid':'তাহিয়্যাতুল মসজিদ','Salat al-Istikhara':'সালাতুল ইস্তিখারা','Salat al-Tawbah':'নামাজুত তওবা',
  'No specific historical event is listed for today':'আজকের জন্য নির্দিষ্ট কোনো ঐতিহাসিক ঘটনা তালিকাভুক্ত নেই','Continue regular worship; no special prayer is assigned without reliable evidence.':'নিয়মিত ইবাদতই যথেষ্ট; নির্ভরযোগ্য দলিল ছাড়া বিশেষ নামাজ নির্ধারণ করা হয়নি।',
  'No additional voluntary prayer period is scheduled for this date.':'এই তারিখে অতিরিক্ত নফল নামাজের সময় নির্ধারিত নেই।','events':'ইভেন্ট','event':'ইভেন্ট',
  'Prayer marked complete':'নামাজ পড়া হলো, টিক পড়ল','This prayer event is not currently available.':'এই নামাজের সময় এখন উপলভ্য নয়।',
  'Could not save local data. Check available disk space.':'স্থানীয় তথ্য সংরক্ষণ করা যায়নি। ডিভাইসে পর্যাপ্ত জায়গা আছে কি না দেখুন।',
  'Paste a Google Maps share link first.':'প্রথমে Google Maps শেয়ার লিংক পেস্ট করুন।','Enter a valid Google Maps HTTPS link.':'সঠিক Google Maps HTTPS লিংক দিন অথবা সরাসরি স্থানাঙ্ক লিখুন।',
  'Short-link lookup is available in the installed desktop app. You can always enter coordinates manually.':'সংক্ষিপ্ত লিংক যাচাই শুধু ইনস্টল করা ডেস্কটপ অ্যাপে সম্ভব। চাইলে স্থানাঙ্ক সরাসরি লিখতে পারেন।',
  'Following the Google Maps redirect once. No account sign-in is used.':'Google Maps লিংকটি একবার যাচাই করা হচ্ছে। কোনো অ্যাকাউন্টে সাইন-ইন করা হবে না।',
  'Could not resolve this share link. Open it in Maps, copy the coordinates, or enter them manually.':'এই শেয়ার লিংক থেকে অবস্থান পাওয়া যায়নি। Maps-এ খুলে স্থানাঙ্ক কপি করুন অথবা হাতে লিখুন।',
  'The link did not contain valid coordinates.':'লিংকে বৈধ স্থানাঙ্ক পাওয়া যায়নি।','Location saved locally on this device.':'অবস্থান এই ডিভাইসে সংরক্ষিত হয়েছে।',
  'Enter valid coordinates: latitude −90 to 90, longitude −180 to 180.':'সঠিক স্থানাঙ্ক দিন: অক্ষাংশ −৯০ থেকে ৯০, দ্রাঘিমাংশ −১৮০ থেকে ১৮০।',
  'Location saved':'অবস্থান সংরক্ষিত','Prayer reminders disabled':'নামাজের স্মরণিকা বন্ধ','Prayer reminders enabled':'নামাজের স্মরণিকা চালু',
  'Windows startup disabled':'উইন্ডোজ চালুর সঙ্গে অ্যাপ চালু বন্ধ করা হয়েছে','Could not update Windows startup setting':'উইন্ডোজ স্টার্টআপ সেটিং পরিবর্তন করা যায়নি',
  'Windows notification permission was not granted':'উইন্ডোজ বিজ্ঞপ্তির অনুমতি দেওয়া হয়নি','Could not show a Windows notification':'উইন্ডোজ বিজ্ঞপ্তি দেখানো যায়নি','Send test notification':'পরীক্ষামূলক বিজ্ঞপ্তি পাঠান',"Today's prohibited intervals":'আজকের নিষিদ্ধ সময়','Shows a real Windows notification now, with the reason if Windows refuses it.':'এখনই একটি আসল উইন্ডোজ বিজ্ঞপ্তি দেখায়; উইন্ডোজ না দেখালে কারণসহ জানায়।','Will start with Windows':'উইন্ডোজ চালুর সঙ্গে অ্যাপ চালু হবে',
  'Adjustment must be between −30 and +30 minutes':'সমন্বয় −৩০ থেকে +৩০ মিনিটের মধ্যে হতে হবে','Local data reset':'স্থানীয় তথ্য মুছে ফেলা হয়েছে',
  'Delete all locally stored settings and prayer history? The application will return to its default location.':'স্থানীয়ভাবে সংরক্ষিত সব সেটিংস ও নামাজের ইতিহাস মুছবেন? অ্যাপটি ডিফল্ট অবস্থানে ফিরে যাবে।',
  'Prayer times are unavailable':'নামাজের সময় পাওয়া যায়নি','Begins':'শুরু','Ends':'শেষ','Time remaining':'বাকি সময়','Begins in':'শুরু হতে বাকি','This prayer period has ended':'এই নামাজের সময় শেষ হয়েছে',
  'Hanafi':'হানাফি','Karachi':'করাচি','Device local time':'ডিভাইসের স্থানীয় সময়','Device':'ডিভাইস'
});


Object.assign(BN_TEXT, {
  "TODAY'S PROGRESS":'আজকের অগ্রগতি','METHOD':'হিসাবের পদ্ধতি','6 min':'৬ মিনিট',
  'Obsidian':'অবসিডিয়ান','Midnight':'মিডনাইট','Forest':'ফরেস্ট','Burgundy':'বারগান্ডি','Graphite':'গ্রাফাইট','Porcelain':'পর্সেলিন','Ivory':'আইভরি','Mist Blue':'মিস্ট ব্লু','Sage':'সেজ','Rose':'রোজ','dark':'গাঢ়','light':'হালকা',
  'Islamic New Year':'ইসলামি নববর্ষ','Start of Muharram':'মুহাররমের শুরু','Day before Ashura (Tasu’a)':'আশুরার আগের দিন (তাসুআ)','9 Muharram':'৯ মুহাররম','Day of Ashura':'আশুরার দিন','10 Muharram':'১০ মুহাররম','Observance varies among Muslim communities':'মুসলিম সম্প্রদায়ভেদে পালন ভিন্ন','27 Rajab':'২৭ রজব','Mid-Sha’ban':'মধ্য শাবান','15 Sha’ban':'১৫ শাবান','Start of Ramadan':'রমজানের শুরু','The month of fasting':'সিয়ামের মাস','17 Ramadan':'১৭ রমজান','Laylat al-Qadr (commonly observed)':'লাইলাতুল কদর (প্রচলিত তারিখ)','The Night of Decree; the exact night is not fixed':'শবে কদর; নির্দিষ্ট রাত নিশ্চিত নয়','Eid al-Fitr':'ঈদুল ফিতর','1 Shawwal':'১ শাওয়াল','Six days of Shawwal':'শাওয়ালের ছয় রোজা','Optional fasting; dates may vary by local practice':'নফল রোজা; স্থানীয় আমলভেদে তারিখ ভিন্ন হতে পারে','Day of Arafah':'আরাফার দিন','9 Dhul Hijjah':'৯ জিলহজ','Eid al-Adha':'ঈদুল আজহা','10 Dhul Hijjah':'১০ জিলহজ','Last ten nights of Ramadan':'রমজানের শেষ দশ রাত','Seek Laylat al-Qadr in the odd-numbered nights':'বিজোড় রাতে লাইলাতুল কদর অনুসন্ধান করুন','First ten days of Dhul Hijjah':'জিলহজের প্রথম দশ দিন','Among the most significant days of the Islamic year':'ইসলামি বছরের সর্বাধিক মর্যাদাপূর্ণ দিনগুলোর অন্তর্ভুক্ত',
  'Day before Ashura (Tasu’a) · 9 Muharram':'আশুরার আগের দিন (তাসুআ) · ৯ মুহাররম',
  'Time left':'বাকি সময়','Prayer countdown':'নামাজের কাউন্টডাউন'
});

Object.assign(BN_TEXT, {
  'Obligatory prayers':'ফরজ নামাজ','Daily voluntary prayers':'দৈনিক নফল নামাজ','Situational voluntary prayers':'পরিস্থিতিভিত্তিক নফল নামাজ','Seasonal prayer events':'মৌসুমি নামাজ',

  '© 2026–2027':'© ২০২৬–২০২৭','Salman Reza Amit':'সালমান রেজা অমিত','© 2026–2027 Salman Reza Amit':'© ২০২৬–২০২৭ সালমান রেজা অমিত',
  'Calculated on this device · Prayer records stay on this device':'এই ডিভাইসে হিসাব করা হয় · নামাজের রেকর্ড এই ডিভাইসেই থাকে',
  'Keyboard shortcuts':'কিবোর্ড শর্টকাট','Toggle fullscreen':'পূর্ণপর্দা চালু বা বন্ধ করুন',
  'Exit fullscreen or close this panel':'পূর্ণপর্দা থেকে বের হন অথবা এই প্যানেল বন্ধ করুন',
  'Return to the top of the home page':'মূল পাতার একদম ওপরে যান','Scroll up one screen':'এক পর্দা ওপরে যান',
  'Scroll down one screen':'এক পর্দা নিচে যান','Go to the bottom of the page':'পাতার একদম নিচে যান',
  'Show these shortcuts':'এই শর্টকাটগুলো দেখান',
  'Exit fullscreen, go back, or close this panel':'পূর্ণপর্দা থেকে বের হন, পেছনে যান অথবা এই প্যানেল বন্ধ করুন',
  'Show or hide these shortcuts':'এই শর্টকাটগুলো দেখান বা লুকান',
  'Previous or next item in a focused card':'নির্বাচিত কার্ডে আগের বা পরের বিষয়',
  'Activate the focused button or tick circle':'নির্বাচিত বোতাম বা টিক-বৃত্ত চালু করুন',
  'Move between controls':'নিয়ন্ত্রণগুলোর মধ্যে সরে যান',
  'Close shortcuts':'শর্টকাট বন্ধ করুন','Sunnah':'সুন্নাত','Clock format':'ঘড়ির ধরন','Font':'ফন্ট','24-hour (17:05)':'২৪ ঘণ্টা (১৭:০৫)','12-hour (5:05 PM)':'১২ ঘণ্টা (বিকাল ৫:০৫)','Calculation method':'হিসাব পদ্ধতি','School (Asr method)':'মাযহাব (আসর পদ্ধতি)','High-latitude rule':'উচ্চ অক্ষাংশ নিয়ম','Calculation profile updated':'হিসাব প্রোফাইল হালনাগাদ হয়েছে','Date-specific':'বিশেষ দিনের নামাজ','Tick sound':'টিক শব্দ','Wooden':'কাঠের','Soft':'নরম','Crystal':'স্ফটিক','Nafl':'নফল','Other voluntary':'অন্যান্য নফল ইবাদত','Sunnah marked complete':'সুন্নাত সম্পন্ন হিসেবে চিহ্নিত','Nafl marked complete':'নফল সম্পন্ন হিসেবে চিহ্নিত','All Sunnah prayers complete':'সব সুন্নাত সম্পন্ন','All prayer-linked Nafl complete':'নামাজ-সংশ্লিষ্ট সব নফল সম্পন্ন',
  'Remind me before a prayer begins':'নামাজের সময় শুরুর আগে মনে করিয়ে দিন',
  'Enter any whole number of minutes from 0 to 180 for each obligatory prayer. 0 turns that reminder off.':'প্রতিটি ফরজ নামাজের জন্য ০ থেকে ১৮০-এর মধ্যে যেকোনো পূর্ণ সংখ্যায় মিনিট লিখুন। ০ দিলে সেই স্মরণিকা বন্ধ থাকবে।',
  'Enter whole minutes from 0 to 180':'০ থেকে ১৮০-এর মধ্যে পূর্ণ সংখ্যায় মিনিট লিখুন','Previous item':'আগেরটি','Next item':'পরেরটি',
  'Fullscreen mode is unavailable':'পূর্ণপর্দা মোড উপলভ্য নয়',
  'Play a short tick sound when a prayer is marked complete':'নামাজ সম্পন্ন চিহ্নিত করলে ছোট টিক শব্দ বাজান',
  'Prayer completion progress':'নামাজ সম্পন্নের অগ্রগতি',
  'Date-specific prayers':'তারিখভিত্তিক নামাজ',


  'Set your location with a Google Maps link or coordinates first.':'প্রথমে Google Maps লিংক বা স্থানাঙ্ক দিয়ে আপনার অবস্থান নির্ধারণ করুন।'
});

Object.assign(BN_TEXT, {
  'Remind me before a prayer period ends':'নামাজের সময় শেষ হওয়ার আগে স্মরণ করান',
  'Enter any whole number of minutes from 0 to 180. 0 turns that reminder off.':'০ থেকে ১৮০ পর্যন্ত যেকোনো পূর্ণসংখ্যা লিখুন। ০ মানে সেই রিমাইন্ডার বন্ধ।',
  'Off':'বন্ধ','min before':'মিনিট আগে',
  'Only exact, historically documented revelation dates are shown.':'শুধু নির্দিষ্ট ও ঐতিহাসিকভাবে নথিভুক্ত অবতরণের তারিখ দেখানো হয়।',
  'No exact revelation date is reliably documented for this date':'এই তারিখে ওহি নাজিলের নির্দিষ্ট ও নির্ভরযোগ্য তারিখ নথিভুক্ত নেই',
  'A surah’s general chronology or its association with an event is not treated as proof of the exact day of revelation.':'কোনো সূরার সাধারণ অবতরণ-ক্রম বা ঘটনার সঙ্গে সম্পর্ককে নির্দিষ্ট দিনের প্রমাণ হিসেবে ধরা হয় না।',
  'Mark prayer event complete':'নামাজের ইভেন্ট সম্পন্ন করুন',
  'LOCAL TIME':'স্থানীয় সময়',
  'Open the time and preferred period':'সময় ও উত্তম সময়ের পাতা খুলুন',
  'Open prayer countdown':'নামাজের কাউন্টডাউন খুলুন',
  'Location not set':'অবস্থান নির্ধারণ করুন',
  'Location not configured':'অবস্থান সেট করা হয়নি',
  'Local timetable · Hanafi Asr':'স্থানীয় সময়সূচি · হানাফি আসর',
  'No recorded prayers':'কোনো রেকর্ড নেই',
  'No completed prayer records are stored for this day.':'এই দিনের জন্য কোনো সম্পন্ন সালাত রেকর্ড করা হয়নি।',
  'OBLIGATORY PRAYER':'ফরজ নামাজ',
  'DAILY VOLUNTARY PRAYER':'দৈনিক নফল নামাজ',
  'SITUATIONAL PRAYER':'পরিস্থিতিভিত্তিক সালাত',
  'OTHER VOLUNTARY NAFL':'অন্যান্য নফল',
  'Undo record':'রেকর্ড সংশোধন',
  'Recording only. The prayer time has ended.':'শুধু রেকর্ড। নামাজের সময় শেষ।',
  'TIME LEFT':'বাকি সময়',
  'ENDS IN':'শেষ হতে বাকি',
  'FORBIDDEN TIME':'নিষিদ্ধ সময়',
  'DISLIKED TIME':'মাকরুহ সময়',
  'RECORDED TODAY':'আজ যা রেকর্ড হয়েছে',
  'Completion summaries':'সম্পন্নের সারাংশ',
  'DAILY RECORD':'দৈনিক রেকর্ড',
  'Prayer record':'নামাজের রেকর্ড',
  'No rak‘ahs':'রাকাত প্রযোজ্য নয়',
  'All praise is due to Allah':'সমস্ত প্রশংসা আল্লাহর',
  'Thanks be to Allah':'আল্লাহর শুকরিয়া',
  'What Allah has willed':'আল্লাহ যা চেয়েছেন',
  'Blessed is Allah':'আল্লাহ কত বরকতময়',
  'Glory be to Allah':'আল্লাহ পবিত্র',
  'Allah is the Greatest':'আল্লাহ সবচেয়ে মহান',
  'May Allah reward you with goodness':'আল্লাহ আপনাকে উত্তম প্রতিদান দিন',
  'Shukran Lillah':'শুকরান লিল্লাহ',
  'Mashallah':'মাশাআল্লাহ',
  'Tabarakallah':'তাবারাকাল্লাহ',
  'Subhanallah':'সুবহানাল্লাহ',
  'Allahu Akbar':'আল্লাহু আকবার',
  'Jazakallahu Khayran':'জাযাকাল্লাহু খাইরান',
  'Settings':'সেটিংস',
  'RECOGNITION':'প্রশংসার বাক্য',
  'RECOVERY':'পুনরুদ্ধার',
  'Town and city names: GeoNames (geonames.org), the cities1000 list (places with about 1,000 people or more, plus capitals), licensed under CC BY 4.0. A trimmed copy is stored in the app; the nearest town to the saved coordinates is looked up on this device, never online.':'শহর ও নগরের নাম: GeoNames (geonames.org)-এর cities1000 তালিকা (প্রায় ১,০০০ বা তার বেশি মানুষের শহর, এবং রাজধানীগুলো), CC BY 4.0 লাইসেন্সের আওতায়। তালিকার একটি অনুলিপি অ্যাপে রাখা আছে; সংরক্ষিত স্থানাঙ্কের সবচেয়ে কাছের শহর এই ডিভাইসেই খোঁজা হয়, কখনো অনলাইনে নয়।',
  'Close prayer information':'নামাজের তথ্য বন্ধ করুন',
  'Close shortcuts':'শর্টকাট বন্ধ করুন',
  'Use link':'লিংক ব্যবহার করুন',
  'Choose backup':'ব্যাকআপ বাছাই',
  'Replace':'প্রতিস্থাপন',
  'Merge':'মিলিয়ে নিন',
  'Hold to recover a record':'রেকর্ড ফেরাতে চেপে ধরুন',
  'Record it':'রেকর্ড করুন',
  'Send test notification':'পরীক্ষামূলক বিজ্ঞপ্তি পাঠান',
  'I performed this prayer but forgot to record it.':'আমি এই নামাজ পড়েছি, কিন্তু রেকর্ড করতে ভুলে গেছি।',
  'How long a non-Fard phrase stays':'ফরজ ছাড়া বাক্য কতক্ষণ থাকবে',
  'Fard phrases keep their fixed times. These two numbers are seconds, and they apply only to Sunnah and Nafl phrases.':'ফরজের বাক্যের সময় নির্দিষ্ট। এই দুটি সংখ্যা সেকেন্ড, শুধু সুন্নাত ও নফলের বাক্যের জন্য।',
  'Seconds per Sunnah':'প্রতি সুন্নাতে সেকেন্ড',
  'Seconds per Nafl':'প্রতি নফলে সেকেন্ড',
  'Prayer Completion Recovery':'নামাজের রেকর্ড পুনরুদ্ধার',
  'Only for a prayer you performed and forgot to record. It is not a missed-prayer tool. The Fard prayer just before it must already be recorded. Press and hold for three seconds, then confirm.':'শুধু সেই নামাজের জন্য যা আপনি পড়েছেন কিন্তু রেকর্ড করতে ভুলে গেছেন। এটি ছুটে যাওয়া নামাজের হিসাব নয়। ঠিক আগের ফরজ নামাজটি আগে থেকে রেকর্ড থাকতে হবে। তিন সেকেন্ড চেপে ধরে তারপর নিশ্চিত করুন।',
  'Locked prayer':'লক হওয়া নামাজ',
  'Remind me before a prayer period ends':'নামাজের সময় শেষ হওয়ার আগে স্মরণ করান',
  'Remind me before a prayer begins':'নামাজের সময় শুরুর আগে মনে করিয়ে দিন',
  'Start Prayer Times when Windows starts':'উইন্ডোজ চালু হলে প্রেয়ার টাইমস চালু করুন',
  'Enable Windows prayer notifications':'উইন্ডোজে নামাজের বিজ্ঞপ্তি চালু করুন',
  'Play a short tick sound when a prayer is marked complete':'নামাজ সম্পন্ন চিহ্নিত করলে ছোট টিক শব্দ বাজান',
  'Colour theme':'রঙের থিম',
  'Compact desktop mode':'কমপ্যাক্ট ডেস্কটপ মোড',
  'High-latitude rule':'উচ্চ অক্ষাংশ নিয়ম',
  'School (Asr method)':'মাযহাব (আসর পদ্ধতি)',
  'Google Maps sharing link':'Google Maps শেয়ার লিংক',
  'Expanded Google Maps links containing coordinates are read offline. Shortened share links cannot be expanded offline; copy the coordinates from Maps or enter them below. Location data is stored only on this device.':'স্থানাঙ্কসহ Google Maps লিংক অফলাইনে পড়া যায়। সংক্ষিপ্ত লিংক অফলাইনে খোলা যায় না; Maps থেকে স্থানাঙ্ক কপি করে নিচে লিখুন। অবস্থানের তথ্য শুধু এই ডিভাইসে থাকে।',
  'e.g. 23.8103':'যেমন ২৩.৮১০৩',
  'e.g. 90.4125':'যেমন ৯০.৪১২৫',
  'https://maps.app.goo.gl/…':'https://maps.app.goo.gl/…',
  'Rak‘ahs':'রাকাত',
  'Today':'আজ',
  'Prayer times are unavailable':'নামাজের সময় পাওয়া যায়নি',
  'No prayer event is currently in its time window.':'এই মুহূর্তে কোনো নামাজের নির্ধারিত সময় চলছে না।',
  'The next event is shown just below.':'এরপরেরটা নিচের কার্ডে দেখা যাচ্ছে।',
  'Solar and lunar positions':'সূর্য ও চাঁদের অবস্থান',
  'Astrolabe':'আসট্রোলেব',
  'OBLIGATORY':'ফরজ',
  'VOLUNTARY':'নফল',
  'Good Job!':'সাবাশ!',
  'Great Job!':'খুব ভালো!',
  'Keep going':'এগিয়ে যান',
  'Before sunset':'সূর্যাস্তের আগে',
  'Before sunset (disliked)':'সূর্যাস্তের আগে (মাকরুহ)',
  'Sunrise (disliked)':'সূর্যোদয় (মাকরুহ)',
  'Zawal (disliked)':'জাওয়াল (মাকরুহ)',
  'OPENS IN':'শুরু হতে',
  "RAK'AH COUNT":'রাকাত সংখ্যা',
  "RAK'AH SETS":'রাকাতের সেট',
  'Confirm rakah':'রাকাত নিশ্চিত',
  'Enter count':'সংখ্যা লিখুন',
  'Saved location':'সংরক্ষিত অবস্থান',
  'Fard':'ফরজ',
  'Current':'এখন',
  'No obligatory prayer window is active':'কোনো ফরজ নামাজের সময় চলছে না'
});

/* v2.0.1 */
Object.assign(BN_TEXT, {
  'Mark completed':'সম্পন্ন করুন',
  'Add extra nafl in sets of two rak‘ahs whenever prayer is permitted.':'নামাজ বৈধ থাকলে যেকোনো সময়ে দুই রাকাতের সেটে অতিরিক্ত নফল যোগ করুন।'
});

function roughBangla(text) {
  let out = text;
  if (!/[A-Za-z0-9]/.test(text)) return text;
  const keys = roughBangla.keys ??= Object.keys(BN_TEXT).filter(key => key.length >= 4).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    let from = 0;
    const value = BN_TEXT[key];
    if (!value || value === key) continue;
    while (out.includes(key, from)) {
      const at = out.indexOf(key, from);
      const before = at > 0 ? out[at - 1] : '';
      const after = out[at + key.length] || '';
      if (/[A-Za-z]/.test(before) || /[A-Za-z]/.test(after)) { from = at + 1; continue; }
      out = `${out.slice(0, at)}${value}${out.slice(at + key.length)}`;
      from = at + value.length;
    }
  }
  return out.replace(/[0-9]/g, digit => '০১২৩৪৫৬৭৮৯'[Number(digit)]);
}

/* v2.1.0 interface strings */
Object.assign(BN_TEXT, {
  'Preferred prayer time reminders':'উত্তম সময়ের রিমাইন্ডার',
  'For prayers that have a preferred time inside their window. Times come from your calculation profile; each reminder has its own switch and its own tab. Enter any whole number of minutes from 0 to 180 for each prayer. 0 turns that reminder off.':'যে নামাজের ওয়াক্তের ভেতরে উত্তম সময় আছে, শুধু সেগুলোর জন্য। সময় আপনার হিসাব-পদ্ধতি থেকে আসে; প্রতিটি রিমাইন্ডারের নিজস্ব সুইচ ও নিজস্ব ট্যাব আছে। প্রতিটি নামাজের জন্য ০ থেকে ১৮০ পর্যন্ত যেকোনো পূর্ণসংখ্যায় মিনিট লিখুন। ০ মানে সেই রিমাইন্ডার বন্ধ।',
  'Before preferred time begins':'উত্তম সময় শুরুর আগে',
  'Before preferred time ends':'উত্তম সময় শেষের আগে',
  'Remind me before the preferred time begins':'উত্তম সময় শুরুর আগে আমাকে মনে করিয়ে দিন',
  'Remind me before the preferred time ends':'উত্তম সময় শেষের আগে আমাকে মনে করিয়ে দিন',
  'Fard phrases keep their fixed times. These numbers are seconds, and they apply only to Sunnah, Nafl and voluntary prayers.':'ফরজের বাক্য নির্দিষ্ট সময়ই থাকে। এই সংখ্যাগুলো সেকেন্ড, আর শুধু সুন্নাত, নফল ও ঐচ্ছিক নামাজে প্রযোজ্য।',
  'Recognition seconds per voluntary prayer':'প্রতিটি ঐচ্ছিক নামাজের জন্য স্বীকৃতির সেকেন্ড',
  'How long the reward text for a voluntary prayer stays after you press Mark Complete. Whole seconds from 1 to 120. It does not change Fard recognition.':'সম্পন্ন করুন চাপার পর ঐচ্ছিক নামাজের পুরস্কারের লেখা কত সময় থাকবে। ১ থেকে ১২০ পর্যন্ত পূর্ণ সেকেন্ড। এটি ফরজের স্বীকৃতি বদলায় না।',
  'REWARD TEXT':'পুরস্কারের লেখা',
  'Reward phrases':'পুরস্কারের বাক্য',
  'Show reward text':'পুরস্কারের লেখা দেখান',
  'A BLESSED REMINDER':'একটি বরকতময় স্মরণ',
  'Qur’an reading':'কুরআন পাঠ',
  'Show the reading progress line under the reminder':'স্মরণের নিচে পাঠের অগ্রগতি দেখান',
  'The whole Qur’an is read once each Hijri year: its 2,739 passages in mushaf order, about 7–8 a day, from 1 Muharram to the last day of Dhul Hijjah. A passage counts as read only when you mark it. The reading day changes at midnight in the time zone of your saved location.':'প্রতি হিজরি বছরে পুরো কুরআন একবার পড়া হয়: ২,৭৩৯টি অংশ মুসহাফের ক্রমে, দিনে প্রায় ৭–৮টি, ১ মুহাররম থেকে জিলহজের শেষ দিন পর্যন্ত। আপনি চিহ্ন দিলে তবেই একটি অংশ পড়া হয়েছে বলে গণ্য হয়। পড়ার দিন বদলায় সংরক্ষিত অবস্থানের সময় অঞ্চলের মধ্যরাতে।',
  'When this is on, a short phrase appears after you record a prayer, and the verse of the day appears on the progress disc once all five Fard are done.':'এটি চালু থাকলে নামাজ রেকর্ড করার পর একটি সংক্ষিপ্ত বাক্য দেখা যায়, আর পাঁচ ওয়াক্ত ফরজ হয়ে গেলে আজকের আয়াতটি অগ্রগতির বৃত্তে দেখা যায়।',
  'When this is on, a short phrase appears after you record a prayer. Once all five Fard are done, Qur’an 23:1 appears in its own card and then leaves.':'এটি চালু থাকলে নামাজ রেকর্ড করার পর একটি সংক্ষিপ্ত বাক্য দেখা যায়। পাঁচ ওয়াক্ত ফরজ হয়ে গেলে কুরআন ২৩:১ নিজের কার্ডে আসে, তারপর চলে যায়।',
  'Reward seconds':'পুরস্কার কতক্ষণ থাকবে',
  'How long the reward phrase stays after you record a prayer. Whole seconds from 1 to 120.':'নামাজ রেকর্ড করার পর পুরস্কারের বাক্য কতক্ষণ থাকবে। ১ থেকে ১২০ পর্যন্ত পূর্ণ সেকেন্ড।',
  'All five Fard verse':'পাঁচ ওয়াক্তের আয়াত',
  'How long Qur’an 23:1 stays after the fifth Fard is recorded. Whole seconds from 1 to 120.':'পঞ্চম ফরজ রেকর্ড হওয়ার পর কুরআন ২৩:১ কতক্ষণ থাকবে। ১ থেকে ১২০ পর্যন্ত পূর্ণ সেকেন্ড।',
  'Enter any whole number of minutes from 0 to 180. 0 turns that reminder off. Voluntary prayers appear here when they have their own start time. Sunnah Rawatib does not, because it is prayed with the five prayers.':'০ থেকে ১৮০ পর্যন্ত যেকোনো পূর্ণসংখ্যা লিখুন। ০ মানে সেই রিমাইন্ডার বন্ধ। নিজস্ব শুরুর সময় আছে এমন নফল নামাজ এখানে আসে। সুন্নাতে রাতিবাহ আসে না, কারণ সেটি পাঁচ ওয়াক্তের সঙ্গে পড়া হয়।',
  'Remaining in this prohibited time':'এই নিষিদ্ধ সময়ে বাকি',
  'Time left in this prohibited time':'এই নিষিদ্ধ সময়ে বাকি',
  'Back to prayers':'নামাজে ফিরে যান',
  "QUR'AN":'কুরআন',
  'HADITH':'হাদিস',
  "RAK'AHS":'রাকাত',
  'TODAY':'আজ মোট',
  'rak‘ahs recorded':'রাকাত রেকর্ড',
  'More than 11? Enter the total':'১১ রাকাতের বেশি হলে মোট সংখ্যা লিখুন',
  'More than 12 rak‘ahs? Enter the total':'১২ রাকাতের বেশি হলে সংখ্যা লিখুন',
  'Voluntary none yet':'ঐচ্ছিক এখনও নেই',

  'Astrolabe: drag to rotate, hold Shift for fine adjustment, arrow keys and mouse wheel for small steps, double-click to reset':'আসট্রোলেব: ঘোরাতে টানুন, সূক্ষ্ম সমন্বয়ে Shift ধরে রাখুন, ছোট ধাপের জন্য তীর কী ও মাউস হুইল, রিসেটে ডাবল-ক্লিক করুন',
  'Open the expanded clock page':'বড় ঘড়ির পাতা খুলুন',
  'Astrolabe controls':'আসট্রোলেবের নিয়ন্ত্রণ',
  'Rotate the astrolabe':'আসট্রোলেব ঘোরান',
  'Rotate the astrolabe: off (click to turn on)':'আসট্রোলেব ঘোরান: বন্ধ (চালু করতে ক্লিক করুন)',
  'Rotate the astrolabe: on (click to turn off)':'আসট্রোলেব ঘোরান: চালু (বন্ধ করতে ক্লিক করুন)',
  'Rotate the astrolabe: off (click to reset)':'আসট্রোলেব ঘোরান: বন্ধ (আগের জায়গায় ফেরাতে ক্লিক করুন)',
  'Flip the astrolabe':'আসট্রোলেব উল্টান',
  'Flip the astrolabe (flipped)':'আসট্রোলেব উল্টান (এখন উল্টানো)',
  'Flip the astrolabe (not flipped)':'আসট্রোলেব উল্টান (এখন সোজা)'
});
Object.assign(BN_TEXT, {
  'Tick sound':'টিক শব্দ',
  'Tick style':'টিকের ধরন',
  'A Blessed Reminder':'একটি বরকতময় স্মরণ',
  'ABOUT THE TEXTS':'লেখার উৎস',
  'Sources and licences':'উৎস ও লাইসেন্স','Prayer History':'নামাজের ইতিহাস',
  'LOCATION':'অবস্থান','Location':'অবস্থান','PRAYER CALCULATION':'নামাজের সময় গণনা','Prayer calculation':'নামাজের সময় গণনা','Appearance':'থিম ও রঙ','Theme transitions stay on. Compact desktop mode makes the cards and figures smaller.':'থিমের রূপান্তর সবসময় চালু থাকে। কমপ্যাক্ট ডেস্কটপ মোড কার্ড ও চিত্র ছোট করে।','20 themes':'২০টি থিম','LANGUAGE AND FONTS':'ভাষা ও ফন্ট','Language and fonts':'ভাষা ও ফন্ট','English and Bangla each keep their own font choice.':'ইংরেজি ও বাংলা প্রতিটির নিজস্ব ফন্ট পছন্দ সংরক্ষিত থাকে।','SOUND AND COMPLETION FEEDBACK':'শব্দ ও সম্পন্নতার প্রতিক্রিয়া','Sound and completion feedback':'শব্দ ও সম্পন্নতার প্রতিক্রিয়া','Time adjustments':'সময়ের সমন্বয়','WINDOWS AND REMINDERS':'উইন্ডোজ ও স্মরণিকা','Windows and reminders':'উইন্ডোজ ও স্মরণিকা','REWARD MESSAGES':'পুরস্কার বার্তা','Reward messages':'পুরস্কার বার্তা','PRAYER RECOVERY':'পুনরুদ্ধার','Prayer recovery':'নামাজের রেকর্ড পুনরুদ্ধার','BACKUP AND RESET':'ব্যাকআপ ও রিসেট','Backup and reset':'ব্যাকআপ ও রিসেট','QUR’AN READING':'কুরআন পাঠ','SOURCES AND LICENCES':'উৎস ও লাইসেন্স',
  'Goodword Books • English 2025 by Maulana Wahiduddin Khan and Prof. Farida Khanam. Bengali 2023 reprint by Waliur Rahman, Chandpuri and team. Both translations are copyright free and stored offline. Its passages follow the 556 ruku’ sections and the juz’ boundaries of the Tanzil Quran Metadata (CC BY 3.0, tanzil.net). The English fonts (Inter, Manrope, Outfit, Plus Jakarta Sans, Fraunces, Space Grotesk, Nunito, Source Sans 3, IBM Plex Sans, Lora) and Hind Siliguri, Noto Sans Bengali, Noto Serif Bengali, Anek Bangla and Tiro Bangla are under the SIL Open Font License. Kalpurush, SolaimanLipi and Bornomala are OFL; Siyam Rupali and AdorshoLipi are GNU GPL. Li Ador Noirrit is not bundled because its licence forbids redistribution. The Hijri date and the sun and moon positions are worked out on this device with moon-sighting by Aric Camarata (MIT licence) and NASA JPL’s DE442S ephemeris, which is stored in the app; the time zone of the saved location is looked up offline with tz-lookup (CC0). Beyond the polar circles (latitude above 66.56° N or S), where some days have no sunset, the Hijri date is not predicted from the crescent: the Umm al-Qura calendar is used, without the “Predicted by crescent visibility” label. Full notices are in the LICENSES file.':'গুডওয়ার্ড বুকস • ইংরেজি ২০২৫, মাওলানা ওয়াহিদুদ্দিন খান ও অধ্যাপক ফরিদা খানম। বাংলা ২০২৩ পুনর্মুদ্রণ, ওয়ালিউর রহমান চাঁদপুরী ও সহযোগীবৃন্দ। উভয় অনুবাদ কপিরাইটমুক্ত এবং অফলাইনে সংরক্ষিত। অংশগুলো তাঞ্জিল কুরআন মেটাডেটার ৫৫৬টি রুকু ও পারার সীমা অনুসরণ করে (CC BY 3.0, tanzil.net)। ইংরেজি ফন্টগুলো (Inter, Manrope, Outfit, Plus Jakarta Sans, Fraunces, Space Grotesk, Nunito, Source Sans 3, IBM Plex Sans, Lora) এবং হিন্দ শিলিগুড়ি, নোটো সান্স বাংলা, নোটো সেরিফ বাংলা, অনেক বাংলা ও তিরো বাংলা SIL Open Font License-এর আওতায়। কালপুরুষ, সোলায়মানলিপি ও বর্ণমালা OFL; সিয়াম রূপালি ও আদর্শলিপি GNU GPL। লি আদর নৈঋত যুক্ত করা হয়নি, কারণ এর লাইসেন্স পুনর্বিতরণ নিষেধ করে। হিজরি তারিখ এবং সূর্য ও চাঁদের অবস্থান এই ডিভাইসেই হিসাব করা হয় আরিক কামারাতার moon-sighting (MIT লাইসেন্স) এবং অ্যাপে রাখা নাসা জেপিএলের DE442S এফেমেরিস দিয়ে; সংরক্ষিত অবস্থানের সময় অঞ্চল অফলাইনে খোঁজা হয় tz-lookup (CC0) দিয়ে। মেরুবৃত্তের ভেতরে (অক্ষাংশ ৬৬.৫৬° উত্তর বা দক্ষিণের বেশি), যেখানে কিছু দিনে সূর্য অস্ত যায় না, হিজরি তারিখ নতুন চাঁদ দেখা যাওয়ার পূর্বাভাস থেকে হিসাব করা হয় না: উম্মুল কুরা পঞ্জিকা ব্যবহার করা হয়, “নতুন চাঁদ দেখা যাওয়ার পূর্বাভাস অনুযায়ী” লেবেল ছাড়া। পূর্ণ বিজ্ঞপ্তি LICENSES ফাইলে আছে।',
  'Read more':'আরও পড়ুন',
  'Show less':'সংক্ষেপে দেখুন',
  'Untick Jumu’ah to choose Dhuhr instead':'যোহর বেছে নিতে আগে জুমা আনটিক করুন',
  'Untick Dhuhr to choose Jumu’ah instead':'জুমা বেছে নিতে আগে যোহর আনটিক করুন',
  '2 Jumu’ah':'২ জুমা',
  '4 Dhuhr':'৪ যোহর'
});


Object.assign(BN_TEXT, {
  'Open the expanded clock and weather page':'ঘড়ি ও আবহাওয়ার বিস্তারিত পাতা খুলুন',
  'Open location settings':'অবস্থানের সেটিংস খুলুন',
  'Sky':'আকাশ', 'Weather':'আবহাওয়া',
  'City':'শহর', 'Country':'দেশ', 'e.g. Dhaka':'যেমন ঢাকা', 'e.g. Bangladesh':'যেমন বাংলাদেশ',
  'Use a Google Maps share link, enter a city and country, or enter coordinates manually. No login or automatic location detection is used.':'গুগল ম্যাপসের শেয়ার লিংক, শহর ও দেশের নাম অথবা স্থানাঙ্ক লিখুন। লগইন করতে হয় না এবং স্বয়ংক্রিয়ভাবে অবস্থান শনাক্ত করা হয় না।',
  'City and country are looked up offline from the bundled gazetteer and fill the coordinates and time zone.':'অ্যাপে সংরক্ষিত তালিকা থেকে শহর ও দেশ খুঁজে অফলাইনেই স্থানাঙ্ক ও সময় অঞ্চল পূরণ করা হয়।',
  'When this is on, a short line written from the prayer you just completed appears after you click Mark Complete. The Blessed Reminder is unchanged.':'চালু থাকলে সম্পন্ন করুন চাপার পর সদ্য আদায় করা নামাজ নিয়ে একটি ছোট বার্তা দেখাবে। বরকতময় স্মরণ আগের মতোই থাকবে।',
  'How long the reward line stays after Mark Complete. Whole seconds from 1 to 120.':'সম্পন্ন করুন চাপার পর বার্তাটি কতক্ষণ দেখাবে তা ১ থেকে ১২০ সেকেন্ডের মধ্যে পূর্ণসংখ্যায় লিখুন।',
  'Dawn':'ভোর', 'Morning':'সকাল', 'Noon':'দুপুর', 'Afternoon':'বিকাল', 'Sunset':'সূর্যাস্ত', 'Evening':'সন্ধ্যা', 'Night':'রাত'
});

function translateRenderedText() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (node.parentElement?.closest?.('[data-i18n-lock]')) continue;
    const raw = node.nodeValue;
    const lastTranslated = LAST_TRANSLATED_TEXT.get(node);
    if (!ORIGINAL_TEXT.has(node) || (lastTranslated !== undefined && raw !== lastTranslated)) ORIGINAL_TEXT.set(node, raw);
    const original = ORIGINAL_TEXT.get(node);
    const trimmed = original.trim();
    if (!trimmed) continue;
    if (lang() !== 'bn') { if(raw!==original) node.nodeValue = original; LAST_TRANSLATED_TEXT.set(node, original); continue; }
    let translated = node.parentElement?.dataset?.bn || BN_TEXT[trimmed];
    if (!translated && lang() === 'bn') translated = roughBangla(trimmed);
    if (!translated) translated = trimmed;
    const value=original.replace(trimmed,translated);
    if (value!==raw) node.nodeValue=value;
    LAST_TRANSLATED_TEXT.set(node, node.nodeValue);
  }
  for (const element of document.querySelectorAll('[title], [placeholder]')) {
    for (const attr of ['title','placeholder']) {
      if (!element.hasAttribute(attr)) continue;
      const store = `original${attr[0].toUpperCase()}${attr.slice(1)}`;
      if (!element.dataset[store]) element.dataset[store] = element.getAttribute(attr) || '';
      const original = element.dataset[store];
      element.setAttribute(attr, lang() === 'bn' ? (BN_TEXT[original] || roughBangla(original)) : original);
    }
  }
  for (const element of document.querySelectorAll('[aria-label]')) {
    // These controls are painted directly in the active language. Caching
    // their first caption would restore stale times and the previous language.
    if (['skyPanel','skyPosition','skyMoonFacts','astroStage','portionClose','locationLabel','progressVisual','astroRotateBtn','astroFlipBtn'].includes(element.id)) continue;
    if (!element.dataset.originalAriaLabel) element.dataset.originalAriaLabel = element.getAttribute('aria-label') || '';
    const label = element.dataset.originalAriaLabel;
    if (lang() === 'bn') {
      const adjustment = /^(Fajr|Sunrise|Dhuhr|Asr|Maghrib|Isha) adjustment in minutes$/.exec(label);
      element.setAttribute('aria-label', adjustment ? `${BN_TEXT[adjustment[1]] || adjustment[1]} মিনিটে সমন্বয়` : (BN_TEXT[label] || roughBangla(label)));
    }
    else element.setAttribute('aria-label', label);
  }
}

/* Carousels: every matching item for the date, paged with ‹ › buttons or the
   Left/Right arrow keys while the card is focused. Controls hide for one item. */
const carouselState = new Map();

function renderCarousel(box, id, slides, label) {
  if (!box) return;
  const signature = slides.map(slide => slide.key).join('|');
  const index = reconcileIndex(carouselState.get(id), signature, slides.length);
  carouselState.set(id, { signature, index });
  const controls = showsControls(slides.length);
  box.dataset.carousel = id;
  box.classList.add('carousel-host');
  box.classList.toggle('has-carousel', controls);
  if (controls) {
    box.tabIndex = 0;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-roledescription', lang() === 'bn' ? 'ক্যারোসেল' : 'carousel');
    box.setAttribute('aria-label', label);
    delete box.dataset.originalAriaLabel;
  } else {
    box.removeAttribute('tabindex');
    box.removeAttribute('role');
    box.removeAttribute('aria-roledescription');
    box.removeAttribute('aria-label');
    delete box.dataset.originalAriaLabel;
  }
  const nav = controls ? `<div class="carousel-nav"><button class="carousel-button" type="button" data-carousel-step="-1" aria-label="Previous item">‹</button><span class="carousel-counter" aria-live="polite">${counterLabel(index, slides.length, lang())}</span><button class="carousel-button" type="button" data-carousel-step="1" aria-label="Next item">›</button></div>` : '';
  box.innerHTML = nav + slides.map((slide, n) => `<div class="carousel-slide"${n === index ? '' : ' hidden'} data-slide-index="${n}">${slide.html}</div>`).join('');
}

function showCarouselSlide(host, index) {
  if (!host) return;
  const id = host.dataset.carousel;
  const slides = [...host.querySelectorAll(':scope > .carousel-slide')];
  if (!slides.length) return;
  const target = wrapIndex(index, slides.length);
  slides.forEach((slide, n) => { slide.hidden = n !== target; });
  const entry = carouselState.get(id);
  if (entry) entry.index = target;
  const counter = host.querySelector(':scope > .carousel-nav .carousel-counter');
  if (counter) counter.textContent = counterLabel(target, slides.length, lang());
}

function stepCarousel(host, delta) {
  if (!host) return;
  const id = host.dataset.carousel;
  const count = host.querySelectorAll(':scope > .carousel-slide').length;
  if (!showsControls(count)) return;
  showCarouselSlide(host, stepIndex(carouselState.get(id)?.index || 0, delta, count));
}

function scheduleFoldFit() {
  if (scheduleFoldFit.queued) return;
  scheduleFoldFit.queued = true;
  requestAnimationFrame(() => {
    scheduleFoldFit.queued = false;
    fitAboveFold();
  });
}

/* (v2.2.0) The UI is never scaled down to fit more events on the opening view. Several prayer events at once simply make the
   page longer and it scrolls at the normal size (the old 2.0.1 fit-to-window zoom, down to 70 %, is gone). */
function fitAboveFold() {
  const shell = document.querySelector('.app-shell');
  if (shell) shell.style.zoom = '';
}

let homeSummariesReady = false;
function render() {
  switchAppearance(true);
  setLanguage();
  sealLocks();
  prunePending();
  currentTimes = getTimes(selectedDate);
  liveTimes = getTimes(startOfDay(new Date()));
  const today = startOfDay(new Date());
  const occasion = occasionFor(today);
  const notice = $('occasionBanner');
  notice.hidden = !occasion;
  notice.innerHTML = occasion ? `<strong>${escapeHtml(occasion[0])}</strong><span>${escapeHtml(occasion[1])} · ${hijriByCrescent(today) ? 'Predicted by crescent visibility' : 'Umm al-Qura estimate; local moon-sighting may differ.'}</span>` : ''; // v3.0.6 H
  renderProgress();
  renderLiveEvents();
  renderEclipse();
  renderFard(currentTimes);
  renderVoluntary(selectedDate, currentTimes);
  renderSituational();
  updateCardCountdowns();
  renderNextPrayer();
  if (!homeSummariesReady) {
    homeSummariesReady = true;
    const paintSummaries = () => {  renderWeeklyReview(); renderSettingsSummary(); if (currentPage === 'history') renderHistory(); translateRenderedText(); };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(paintSummaries, { timeout: 1200 });
    else setTimeout(paintSummaries, 60);
  } else {
    
    renderWeeklyReview();
    renderSettingsSummary();
    if (currentPage === 'history') renderHistory();
  }
  translateRenderedText();
  if (currentPage === 'countdown') renderCountdownView();
  if (currentPage === 'time') renderTimeView();
  if (currentPage === 'astro') renderAstroView();
  if (currentPage === 'weekly-day') renderWeeklyDayView();
  if (currentPage === 'prayer') renderPrayerPage();
  if ($('portionDialog')?.open) renderTodaysPortion();
  scheduleFoldFit();
  updateTrayTooltip();
  armBoundary();
}

/* Forbidden-time card (v1.3.3). Shown ONLY while a prohibited interval is in progress: there is no
   advance notice and an interval is never a "Next event" target (see src/forbidden-times.js). */
function forbiddenCardHtml(item) {
  const bn = lang() === 'bn';
  const school = state.profile.school;
  const label = PROHIBITED_LABELS[item.key][bn ? 'bn' : 'en'];
  const nb = value => String(value).replace(/ /g, '\u00a0');
  const until = nb(scheduleOptions().fmt(item.end));
  const range = `${nb(fmt(new Date(item.start)))} – ${until}`;
  // v2.1.1: a calm "pause" state. Same steel finish as the other cards with a thin amber edge; no alert colours, no icon.
  let main, detail = '';
  if (school === 'jafari') {
    main = bn ? `${until} থেকে নফল নামাজ শুরু করা যাবে` : `Voluntary prayers may begin again at ${until}`;
    detail = bn ? 'এই সময়ে নফল শুরু করা মাকরুহ; ফরজ নামাজ আদায় করা যায়।' : 'Starting voluntary prayers is disliked now; an obligatory prayer may be offered.';
  } else if (school !== 'hanafi') {
    main = bn ? `${until} থেকে নফল নামাজ পড়া যাবে` : `Voluntary prayers resume at ${until}`;
    detail = bn ? 'ফরজ নামাজের নিজস্ব ওয়াক্ত হলে সেটি আদায় করা যায়।' : 'An obligatory prayer may be offered in its own time.';
  } else {
    main = bn ? `${until} থেকে নামাজ পড়া যাবে` : `Prayer resumes at ${until}`;
    if (item.key === 'sunset') detail = bn ? 'শুধু আজকের অনাদায়ী আসর এখন আদায় করা যায়।' : "Only today's Asr, if not yet prayed, may be offered now.";
  }
  const lead = `${bn ? 'বিরতি' : 'PAUSE'} · ${bn ? label : label.toUpperCase()}`;
  const eventDate = new Date(item.start);
  const nextKey = item.key === 'zawal' ? 'dhuhr' : item.key === 'sunset' ? 'maghrib' : 'duha';
  const future=getNextEvent(new Date(item.start));
  const nextName = future?transitionName(future,scheduleOptions()):slotName(nextKey,eventDate);
  const nextLine = `${bn ? 'পরবর্তী' : 'Next'}: ${nextName} · ${future?scheduleOptions().fmt(future.start):until}`;
  const span = Math.max(1, item.end - item.start);
  const pct = Math.min(100, Math.max(0, ((Date.now() - item.start) / span) * 100));
  return `<div class="forbidden-card" role="status" data-prohibited="${item.key}"><div class="forbidden-main"><div class="forbidden-type">${escapeHtml(lead)}</div><strong class="forbidden-line">${escapeHtml(main)}</strong><small class="forbidden-range">${escapeHtml(range)}</small>${detail ? `<small class="forbidden-detail">${escapeHtml(detail)}</small>` : ''}</div><div class="forbidden-side"><div class="forbidden-left-box countdown-card"><span class="countdown-card-label">${bn ? 'শেষ হতে বাকি' : 'ENDS IN'}</span><strong class="forbidden-left countdown-card-value" data-live-countdown="true" data-until="${item.end}">${digitsHtml(countdown(item.end - Date.now()))}</strong></div><div class="forbidden-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" data-start="${item.start}" data-end="${item.end}"><i style="width:${pct.toFixed(2)}%"></i></div><small class="forbidden-next">${escapeHtml(nextLine)}</small></div></div>`;
}

/** Prohibited intervals in progress at `now` (from the neighbouring days too, so midnight-spanning edges stay right). */
function activeProhibited(now) {
  const today = startOfDay(now);
  return activeIntervals([-1, 0, 1].flatMap(offset => prohibitedIntervals(getTimes(addDays(today, offset)))), now);
}

function liveHeadingText(active) {
  const bn = lang() === 'bn';
  if (!active.length) return bn ? 'এখনকার নামাজ' : 'Prayer events';
  return state.profile.school === 'jafari' ? (bn ? 'মাকরুহ সময়' : 'Disliked time') : (bn ? 'নিষিদ্ধ সময়' : 'Forbidden time');
}

let liveEventsSig = '';
function liveEventsSignature(now = new Date()) {
  const open = getActiveEvents(now).filter(event => !eventClosed(event));
  const events = open.filter(event => !eventIgnored(event));
  const forbidden = activeProhibited(now);
  const previous = previousPrayerEvents(now);
  const revise = previous.filter(event => !eventIgnored(event));
  const ignored = [...open, ...previous].filter(eventIgnored);
  const phaseOf = event => preferredState(preferredWindow(event.key, event.start, event.end, state.profile.school, { friday: event.key === 'dhuhr' && event.date.getDay() === 5, eid: event.eid || '' }), now);
  const id = event => `${event.earlyEnd && now >= event.earlyEnd ? "late-morning" : ""}:${event.kind}:${event.key}:${dateKey(event.date)}:${event.start.getTime()}:${event.end.getTime()}:${phaseOf(event)}:${event.lateHow || ''}`;
  return [lang(), state.profile.school, events.map(id).join(','), revise.map(id).join(','), ignored.map(id).join(','), otherRecoveryDays(now).join(','), forbidden.map(item => `${item.key}:${item.start}:${item.end}`).join(',')].join('|');
}
function renderLiveEvents() {
  liveEventsSig = liveEventsSignature();
  const box = $('liveEvents');
  const focusedRakah = document.activeElement?.matches?.('[data-rakah-input]') ? { key: document.activeElement.dataset.rakahInput, date: document.activeElement.dataset.recordDate, value: document.activeElement.value } : null;
  const expanded = new Set([...box.querySelectorAll('details[open]')].map(el => el.dataset.group));
  const now = new Date(), bn = lang() === 'bn';
  const open = getActiveEvents(now).filter(event => !eventClosed(event));
  const events = open.filter(event => !eventIgnored(event));
  const forbidden = activeProhibited(now);
  const previous = previousPrayerEvents(now);
  const revise = previous.filter(event => !eventIgnored(event));
  const others = otherRecoveryDays(now);
  const ignored = [...open, ...previous].filter(eventIgnored);
  $('liveHeading').textContent = liveHeadingText(forbidden);
  box.classList.toggle('is-forbidden', forbidden.length > 0);
  box.dataset.count = String(Math.max(1, events.length + forbidden.length));
  box.innerHTML = forbidden.map(forbiddenCardHtml).join('');
  // Active and earlier prayers share one grid and one set of alignment tracks.
  if (events.length+revise.length+others.length) {
    const grid=document.createElement('div');
    grid.className='event-grid';
    grid.dataset.size=String(events.length+revise.length+others.length);
    for(const e of events) grid.append(eventCardElement(e,false));
    for(const e of revise) grid.append(eventCardElement(e,true));
    for(const d of others) grid.append(otherRecoveryCardElement(d));
    box.append(grid);
  }
  if (ignored.length) {
    const rows=ignored.map(e=>ignoredRowHtml(e.kind,e.key,e.date)).join('');
    box.insertAdjacentHTML('beforeend',`<div class="undo-list" data-group="ignored"><span>${bn?'উপেক্ষিত':'Ignored'}</span>${rows}</div>`);
  }
  if (!box.childElementCount) {
    box.innerHTML = `<div class="live-empty"><span class="empty-mark">✦</span><strong>${bn ? 'এখন কোনো নামাজের সময় চলছে না।' : 'No prayer event is currently in its time window.'}</strong></div>`;
  }
  for (const d of box.querySelectorAll('details[data-group]')) if(expanded.has(d.dataset.group)) d.open=true;
  bindEventCards(box);
  if (focusedRakah) {
    const input = box.querySelector(`[data-rakah-input="${focusedRakah.key}"][data-record-date="${focusedRakah.date}"]`);
    if (input) { input.value = focusedRakah.value; input.focus({ preventScroll: true }); }
  }
  translateRenderedText();
}

function prefStatusHtml(key, start, end, options = {}) {
  const pref = preferredWindow(key, start, end, state.profile.school, options);
  const phase = preferredState(pref, Date.now());
  if (!pref || phase === 'none' || phase === 'expired') return '';
  const bn = lang() === 'bn';
  const before = phase === 'upcoming';
  const label = before ? (bn ? 'উত্তম সময় শুরু হতে:' : 'Preferred time begins in:') : (bn ? 'উত্তম সময় বাকি:' : 'Preferred time remaining:');
  const target = (before ? pref.start : pref.end).getTime();
  return `<p class="pref-status${phase === 'active' ? ' is-best' : ''}" data-pref-start="${pref.start.getTime()}" data-pref-end="${pref.end.getTime()}"><span class="pref-status-label">${escapeHtml(label)}</span> <strong class="pref-status-count" data-live-countdown="true" data-until="${target}">${digitsHtml(countdown(target - Date.now()))}</strong></p>`;
}
function paintPrefStatuses(now = new Date()) {
  const tNow = now.getTime();
  const bn = lang() === 'bn';
  document.querySelectorAll('.pref-status[data-pref-start]').forEach(el => {
    const start = Number(el.dataset.prefStart), end = Number(el.dataset.prefEnd);
    const before = tNow < start;
    const active = tNow >= start && tNow < end;
    if (!before && !active) { el.hidden = true; return; }
    el.hidden = false;
    el.classList.toggle('is-best', active);
    const label = el.querySelector('.pref-status-label');
    if (label) label.textContent = before ? (bn ? 'উত্তম সময় শুরু হতে:' : 'Preferred time begins in:') : (bn ? 'উত্তম সময় বাকি:' : 'Preferred time remaining:');
    const strong = el.querySelector('[data-live-countdown]');
    if (strong) strong.dataset.until = String(before ? start : end);
  });
}
/* One prayer event card. `late` = under "Revise previous prayer" (v3.0.4): the time has ended,
   so there is no countdown; the circles and Mark Complete work as on the live card. */
function eventCardElement(event, late) {
  const record = dayRecord(event.date, false);
  event=morningView(event,Date.now(),!!record.morning?.ishraq);
  const waiting=event.phase==='duha' && Date.now()<event.start;
  const done = event.kind === 'fard' ? fardSlotDone(record.fard, event.key, event.date) : !!record[event.kind]?.[event.key] && !optionalDuha(event,record);
  const item = document.createElement('article');
  item.className = `live-event ${event.kind === 'voluntary' ? 'voluntary' : 'obligatory'}${done ? ' is-done' : ''}${late ? ' late-event' : ''}`;
  const kindLabel = event.kind === 'fard' ? 'OBLIGATORY' : 'VOLUNTARY';
  const displayName = slotName(event.key, event.date);
  const isVol = event.kind === 'voluntary';
  const bnLive = lang() === 'bn';
  // v3.0.7 G: "Record previous prayer" (automatic, and recovery) or "Revise previous prayer" (after Undo, v3.0.4)
  const lateHeading = event.lateHow === 'revise'
    ? (bnLive ? 'আগের নামাজ সংশোধন করুন' : 'Revise previous prayer')
    : `${bnLive ? 'আগের নামাজ রেকর্ড করুন' : 'Record previous prayer'}${event.lateHow === 'recovery' ? (bnLive ? ' · পুনরুদ্ধার' : ' · Recovery') : ''}`;
  if (late && event.lateHow === 'recovery') item.classList.add('recovery-event');
  item.innerHTML = `<header class="live-event-head">
      <div class="live-event-identity">
        <div class="live-event-type">${kindLabel}</div>
        <button class="live-name" type="button" data-live-description="${event.kind}:${event.key}"${event.phase ? ` data-live-phase="${event.phase}"` : ''}>${escapeHtml(displayName)}</button>
        <small class="live-time">${escapeHtml(fmt(event.start))} – ${escapeHtml(fmt(event.end))}</small>
      </div>
      ${late ? `<div class="revise-heading" data-revise-heading="true" data-late-how="${event.lateHow || 'revise'}">${lateHeading}</div>` : `<button class="event-countdown countdown-card" type="button" data-event-countdown="true" data-kind="${event.kind}" data-key="${event.key}" data-date="${dateKey(event.date)}" data-start="${event.start.getTime()}" data-end="${event.end.getTime()}"><span class="countdown-card-label">TIME LEFT</span><strong class="countdown-card-value" data-live-countdown="true" data-until="${event.end.getTime()}">${digitsHtml(countdown(event.end.getTime() - Date.now()))}</strong></button>`}
    </header>
    <div class="live-event-evidence">${leadEvidenceHtml(event.phase||event.key, event.date)}</div>
    <section class="live-event-tracking" aria-label="${isVol ? (bnLive ? 'রাকাতের অগ্রগতি' : 'Rak‘ah progress') : (bnLive ? 'নামাজের অগ্রগতি' : 'Prayer progress')}">
      ${isVol ? voluntaryTicksHtml(event) : partsHtml(event.key, event.date, true, { includeFard: true })}
    </section>
    <footer class="live-event-footer">
      ${ignoreButtonHtml(event.kind, event.key, dateKey(event.date))}
      <button class="square-button is-complete mark-event-complete" type="button" data-mark-complete="${event.kind}" data-mark-key="${event.key}" data-mark-date="${dateKey(event.date)}"${late ? ' data-mark-late="1"' : ''} title="Mark Complete" aria-label="Mark Complete">Mark Complete</button>
    </footer>`;
  if(waiting) {
    item.classList.add('upcoming-morning');
    item.querySelector('.live-event-type').textContent=bnLive?'পরবর্তী নফল নামাজ':'NEXT VOLUNTARY PRAYER';
    item.querySelector('.countdown-card-label').textContent=bnLive?'শুরু হতে':'OPENS IN';
    const value=item.querySelector('[data-live-countdown]');
    value.dataset.until=String(+event.start);
    value.innerHTML=digitsHtml(countdown(event.start-Date.now()));
    item.querySelector('.live-event-tracking').textContent='✓ '+morningSummary(record)[0];
    item.querySelector('.live-event-footer').textContent=bnLive?'দুহার সময় হলে এখানে রেকর্ড করতে পারবেন।':'You can record Duha here when its time begins.';
  }
  return item;
}

function bindEventCards(box) {
  box.querySelectorAll('[data-live-kind]').forEach(button => button.addEventListener('click', () => {
    togglePrayer(button.dataset.liveKind, button.dataset.liveKey, button.dataset.liveDate);
  }));
  box.querySelectorAll('[data-mark-complete]').forEach(button => button.addEventListener('click', () => {
    markEventComplete(button.dataset.markComplete, button.dataset.markKey, button.dataset.markDate, { late: button.dataset.markLate === '1' });
  }));
  box.querySelectorAll('[data-live-description]').forEach(button => button.addEventListener('click', () => {
    const phase = button.dataset.livePhase;
    openPrayerPage(phase || button.dataset.liveDescription.split(':')[1], new Date(), !!phase);
  }));
  box.querySelectorAll('[data-event-countdown]').forEach(button => button.addEventListener('click', () => openEventCountdown(button.dataset)));
  bindVoluntaryTicks(box);
  bindIgnoreButtons(box); // v3.0.7 A
  bindOtherRecoveryCards(box); // v3.0.7 G
}

/* v3.0.7 G: "Record previous prayer" is back (it was replaced by Revise-only in v3.0.4). Every card under it, in the
   same grid as the cards available now:
   - recovery: a locked prayer opened by Prayer Completion Recovery in Settings (rule B), until Mark Complete or the
     prayer day ends;
   - revise: a prayer undone on the Prayer record page after its time (v3.0.4 E);
   - record: automatically, an event whose time has ended with something still unrecorded keeps its card until the
     existing record-window lock (v3.0.2/v3.0.3 rule: Fard while the Fard or a Sunnah/Nafl part can still be ticked;
     voluntary while it can still be edited). A closed (Mark Complete) event does not come back on its own. */
function previousPrayerEvents(now = new Date()) {
  const seen = new Set();
  const out = [];
  const push = (event, how) => {
    const id = `${dateKey(event.date)}|${event.kind}|${event.key}`;
    if (seen.has(id)) return;
    seen.add(id);
    out.push(Object.assign(event, { lateHow: how }));
  };
  for (const event of recoveryEvents(now)) push(event, 'recovery');
  for (const event of reviseEvents(now)) push(event, 'revise');
  const today = startOfDay(now);
  for (const day of [addDays(today, -1), today]) {
    const times = getTimes(day);
    const next = getTimes(addDays(day, 1));
    if (!times || !next) continue;
    if (dayIsLocked(dateKey(day), dateKey(progressDate(now)), state.lockWatermark)) continue;
    for (const event of [...getFardEvents(day, times, next), ...getVoluntaryEvents(day, times, next)]) {
      if (now < event.end || eventClosed(event)) continue;
      if (lateRecordable(event, now)) push(event, 'record');
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

function lateRecordable(event, now = new Date()) {
  const record = dayRecord(event.date, false);
  if (event.kind === 'voluntary') return voluntaryCanEdit(event, record); // partly ticked or unticked, until the lock
  const ctx = lockContext(event.date);
  const fardLock = lockInstant(lockItem('fard', event.key), ctx.events, ctx.nextFajr);
  if (!recordingOpen(event.start, event.end, fardLock?.at, now)) return false;
  if (!fardSlotDone(record.fard, event.key, event.date)) return true;
  if (shiaMode()) return false;
  const fardDone = fardSlotDone(record.fard, event.key, event.date);
  return prayerParts(event.key).some(part => {
    if (part.layer === 'fard' || record[part.layer]?.[part.slot.key]) return false;
    const lock = lockInstant(lockItem(part.layer, part.slot.key), ctx.events, ctx.nextFajr);
    return partRecordable({ position: part.slot.position, fardDone, start: event.start, end: event.end, now, lockAt: lock?.at });
  });
}

/* v3.0.7 G: the events opened by a recovery grant (Sunnah/Nafl parts of a Fard, or a voluntary prayer). */
function recoveryEvents(now = new Date()) {
  const out = [];
  for (const id of Object.keys(pendingStore.recovery || {})) {
    const item = parseRecoveryItemId(id);
    if (!item || (item.type !== 'parts' && item.type !== 'voluntary') || !recoveryGrant(item.type, item.key, item.day, now)) continue;
    const event = findRecordableEvent(item.type === 'parts' ? 'fard' : 'voluntary', item.key, dateFromKey(item.day));
    if (event && now >= event.end) out.push(event);
  }
  return out;
}
/* v3.0.7 G: days whose "Other voluntary prayers" were opened by a recovery grant. */
function otherRecoveryDays(now = new Date()) {
  return Object.keys(pendingStore.recovery || {}).map(parseRecoveryItemId)
    .filter(item => item && item.type === 'other' && recoveryGrant('other', 'other', item.day, now))
    .map(item => item.day).sort();
}
function otherRecoveryCardElement(dateText) {
  const bn = lang() === 'bn';
  const date = dateFromKey(dateText);
  const count = otherPendingCount(dateText);
  const card = document.createElement('article');
  card.className = 'live-event voluntary late-event recovery-event other-recovery-card';
  card.dataset.otherRecovery = dateText;
  card.innerHTML = `<div class="revise-heading" data-revise-heading="true" data-late-how="recovery">${bn ? 'আগের নামাজ রেকর্ড করুন · পুনরুদ্ধার' : 'Record previous prayer · Recovery'}</div>
    <header class="live-event-head"><div class="live-event-identity"><div class="live-event-type">${bn ? 'নফল' : 'VOLUNTARY'}</div><strong class="live-name">${bn ? 'অন্যান্য নফল নামাজ' : 'Other voluntary prayers'}</strong><small class="live-time">${escapeHtml(dayName(date))}</small></div></header>
    <section class="live-event-tracking"><div class="other-voluntary-actions"><button class="square-button is-complete other-recovery-add" type="button" data-other-recovery-add="${dateText}">${bn ? '+২ রাকাত' : '+2 rak‘ahs'}</button></div><small class="other-pending" aria-live="polite"${count ? '' : ' hidden'}>${count ? (bn ? `${localizeDigits(count)} রাকাত আদায়` : `${count} rak‘ahs performed`) : ''}</small></section>
    <footer class="live-event-footer"><button class="square-button is-ignore ignore-event" type="button" data-other-recovery-cancel="${dateText}" title="${bn ? 'পুনরুদ্ধার বাতিল করুন' : 'Cancel this recovery'}" aria-label="${bn ? 'উপেক্ষা করুন' : 'Ignore'}">${bn ? 'উপেক্ষা করুন' : 'Ignore'}</button><button class="square-button is-complete mark-event-complete" type="button" data-other-recovery-complete="${dateText}" title="Mark Complete" aria-label="Mark Complete"${count ? '' : ' disabled'}>Mark Complete</button></footer>`;
  return card;
}
function bindOtherRecoveryCards(root) {
  root.querySelectorAll('[data-other-recovery-add]').forEach(button => button.addEventListener('click', () => {
    const day = button.dataset.otherRecoveryAdd;
    if (!recoveryGrant('other', 'other', day)) { render(); return; }
    if (!recoveryRuleHolds()) { showToast(lang() === 'bn' ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`); return; }
    const next = otherPendingCount(day) + 2;
    pendingStore.other[day] = next;
    writeRecoveredOther(day, next); // v3.0.8 item 5: saved straight into the record
    playSelectSound('voluntary', true, next / 2);
    render();
  }));
  root.querySelectorAll('[data-other-recovery-complete]').forEach(button => button.addEventListener('click', () => completeOtherRecovery(button.dataset.otherRecoveryComplete)));
  root.querySelectorAll('[data-other-recovery-cancel]').forEach(button => button.addEventListener('click', () => {
    const day = button.dataset.otherRecoveryCancel;
    const kept = Number(recoveryGrant('other', 'other', day)?.otherAdded) || 0; // v3.0.8 item 5: rak'ahs already saved stay recorded
    playIgnoreSound(); // v3.0.8 item 8
    dropRecoveryGrant('other', 'other', day);
    delete pendingStore.other[day];
    savePending();
    render();
    showToast(kept
      ? (lang() === 'bn' ? 'পুনরুদ্ধার বন্ধ হয়েছে; যোগ করা রাকাত রেকর্ডে থাকল' : 'Recovery closed; the rak‘ahs you added stay recorded')
      : (lang() === 'bn' ? 'পুনরুদ্ধার বাতিল হয়েছে; কিছু রেকর্ড হয়নি' : 'Recovery cancelled; nothing was recorded'));
  }));
}
function completeOtherRecovery(dateText) {
  const date = dateFromKey(dateText);
  const count = otherPendingCount(dateText);
  if (!date || !count || !recoveryGrant('other', 'other', dateText)) { render(); return; }
  if (!recoveryRuleHolds()) { showToast(lang() === 'bn' ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`); return; }
  const before = dayLayers(date);
  if (Number(recoveryGrant('other', 'other', dateText)?.otherAdded) !== count) writeRecoveredOther(dateText, count); // v3.0.8 item 5: normally saved already by "+2"
  const record = dayRecord(date);
  delete pendingStore.other[dateText];
  dropRecoveryGrant('other', 'other', dateText);
  save();
  savePending();
  const after = dayLayers(date);
  playLayerSound('voluntary', true, before, after);
  render();
  showToast('Prayer marked complete');
}

/* v3.0.4 E: "Revise previous prayer". A prayer undone on the Prayer record page after its time has ended
   (pendingStore.reopened) gets its card back here, and only that prayer, until its record window closes
   (e.g. Fajr at Asr start). Nothing else appears on its own when a time ends (F1). */
function reviseEvents(now = new Date()) {
  const out = [];
  let changed = false;
  for (const id of Object.keys(pendingStore.reopened)) {
    const [day, kind, key] = id.split('|');
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || '');
    const event = match && (kind === 'fard' || kind === 'voluntary') ? findRecordableEvent(kind, key, new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))) : null;
    if (!event || eventClosed(event) || dayIsLocked(day, dateKey(progressDate(now)), state.lockWatermark) || !reviseOpen(event, now)) {
      delete pendingStore.reopened[id];
      changed = true;
      continue;
    }
    if (now >= event.end) out.push(event);
  }
  if (changed) savePending();
  return out.sort((a, b) => a.start - b.start);
}

/* The record window of a prayer: Fard (with its Sunnah and Nafl) until its two-period lock; a voluntary prayer while it can be edited. */
function reviseOpen(event, now = new Date()) {
  if (eventRecoveryGranted(event)) return true; // v3.0.7 G
  if (event.kind === 'voluntary') return voluntaryCanEdit(event, dayRecord(event.date, false));
  const ctx = lockContext(event.date);
  const fardLock = lockInstant(lockItem('fard', event.key), ctx.events, ctx.nextFajr);
  return recordingOpen(event.start, event.end, fardLock?.at, now);
}
/* A tick saved after the event's time ended is quietly marked "recorded after its time" in the daily record. */
function noteLate(record, id, event, ticked, now = Date.now()) {
  if (ticked && event && now >= event.end.getTime()) (record.late ||= {})[id] = true;
  else if (!ticked && record.late) {
    delete record.late[id];
    if (!Object.keys(record.late).length) delete record.late;
  }
}



function renderFard(times) {
  const grid = $('prayerGrid');
  grid.innerHTML = '';
  if (!times) return;
  const today = new Date();
  const viewingToday = dateKey(selectedDate) === dateKey(today);
  const now = today;
  for (const prayer of FARD) {
    const card = document.createElement('article');
    const dayEvents = getFardEvents(selectedDate, times, getTimes(addDays(selectedDate, 1)));
    let ev = dayEvents.find(item => item.key === prayer.key) || null;
    if (viewingToday) ev = cardWindow('fard', prayer.key, now) || ev;
    const when = ev?.date || selectedDate;
    const done = fardSlotDone(dayRecord(when, false).fard, prayer.key, when);
    const guidance = prayer.key === 'dhuhr' && when.getDay() === 5 ? PRAYER_GUIDANCE.jumuah : PRAYER_GUIDANCE[prayer.key];
    const isActive = !!(ev && now >= ev.start && now < ev.end && !eventClosed(ev));
    card.className = `prayer-card card-obligatory${done ? ' done' : ''}${isActive ? ' active' : ''}`;
    // v3.0.10 item 5: Home section cards show only the name, the time window and the time remaining.
    const windowText = ev ? `${fmt(ev.start)} – ${fmt(ev.end)}` : fmt(times[prayer.key]);
    const name = isFridayDhuhr(prayer.key, when) ? slotName(prayer.key, when) : text(prayer);
    card.classList.add('is-slim');
    card.tabIndex = 0;
    card.setAttribute('role', 'link');
    card.setAttribute('data-card-info', prayer.key);
    card.innerHTML = `<div class="prayer-card-head"><h3 class="prayer-name-button">${escapeHtml(name)}</h3></div><div class="prayer-time">${escapeHtml(windowText)}</div><div class="prayer-eta" data-eta="${prayer.key}" hidden></div>`;
    const eta = card.querySelector('.prayer-eta');
    if (eta && ev) { eta.dataset.kind = 'fard'; eta.dataset.start = String(ev.start.getTime()); eta.dataset.end = String(ev.end.getTime()); eta.dataset.date = dateKey(when); }
    void guidance;
    grid.append(card);
  }
  grid.querySelectorAll('[data-card-info]').forEach(el => {
    const go = () => toggleCardInfo(el);
    el.addEventListener('click', go);
    el.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go(); } });
  });
  updateCardCountdowns();
}

/* Daily prayers cards: "starts in 3h 54m" / "ends in 25m" / nothing once passed. Hours and minutes only;
   called from render() and the 15 s interval, so the text refreshes every minute without re-rendering the card. */
let cardWindowsRefreshing = false;
function updateCardCountdowns(now = new Date()) {
  if (bootAnimating || cardWindowsRefreshing) return;
  const viewingToday = dateKey(selectedDate) === dateKey(startOfDay(now));
  if (viewingToday) {
    let moved = false;
    document.querySelectorAll('.prayer-eta[data-eta], .prayer-eta[data-compact-eta]').forEach(el => {
      const key = el.dataset.eta || el.dataset.key;
      if (!key) return;
      const kind = el.dataset.kind || (el.dataset.eta ? 'fard' : 'voluntary');
      const event = cardWindow(kind, key, now);
      if (!event) return;
      if (el.dataset.start !== String(event.start.getTime()) || el.dataset.end !== String(event.end.getTime())) moved = true;
    });
    if (moved) {
      cardWindowsRefreshing = true;
      try {
        renderFard(getTimes(selectedDate));
        renderVoluntary(selectedDate, getTimes(selectedDate));
      } finally { cardWindowsRefreshing = false; }
      // Continue with the rebuilt DOM. Never recursively refresh windows.
    }
  }
  document.querySelectorAll('.prayer-eta[data-eta]').forEach(el => {
    const event = viewingToday ? cardWindow('fard', el.dataset.eta, now) : null;
    if (event) {
      el.dataset.start = String(event.start.getTime());
      el.dataset.end = String(event.end.getTime());
      el.dataset.key = event.key;
      el.dataset.kind = 'fard';
      el.dataset.date = dateKey(event.date);
    }
    const start = event ? event.start.getTime() : Number(el.dataset.start);
    const end = event ? event.end.getTime() : Number(el.dataset.end);
    const result = cardCountdown({ now, start, end, lang: lang() });
    if (el.dataset.etaText !== result.text) { el.dataset.etaText = result.text; setDigits(el, result.text); }
    el.hidden = !result.text;
    el.classList.toggle('is-current', result.kind === 'current');
    const pref = Number.isFinite(start) && Number.isFinite(end)
      ? preferredWindow(el.dataset.eta, new Date(start), new Date(end), state.profile.school, { friday: el.dataset.eta === 'dhuhr' && new Date(start).getDay() === 5 })
      : null;
    el.classList.toggle('is-best', !!(pref && now >= pref.start && now < pref.end));
  });
  // Standalone and date-specific voluntary cards use the same quiet, minute-based
  // countdown as the five obligatory cards: no seconds and no separate expansion.
  document.querySelectorAll('.prayer-eta[data-compact-eta]').forEach(el => {
    if (viewingToday && el.dataset.key) {
      const event = cardWindow(el.dataset.kind || 'voluntary', el.dataset.key, now);
      if (event) { el.dataset.start = String(event.start.getTime()); el.dataset.end = String(event.end.getTime()); el.dataset.date = dateKey(event.date); }
    }
    const start = Number(el.dataset.start), end = Number(el.dataset.end);
    const result = cardCountdown({ now, start, end, lang: lang() });
    if (el.dataset.etaText !== result.text) { el.dataset.etaText = result.text; setDigits(el, result.text); }
    el.hidden = !result.text;
    el.classList.toggle('is-current', result.kind === 'current');
    const pref = preferredWindow(el.dataset.key, new Date(start), new Date(end), state.profile.school, { eid: el.dataset.eid || '' });
    el.classList.toggle('is-best', !!(pref && now >= pref.start && now < pref.end));
  });
}

function renderVoluntary(date, times) {
  const list = $('voluntaryList');
  list.innerHTML = '';
  if (!times) { appendOtherVoluntaryCard(list); return; }
  let events = getVoluntaryEvents(date, times, getTimes(addDays(date, 1)));
  if (dateKey(date) === dateKey(new Date())) {
    const now = new Date();
    const byKey = new Map();
    for (const event of events) byKey.set(event.key, cardWindow('voluntary', event.key, now) || event);
    for (const key of ['qiyam', 'witr', 'tahajjud', 'tarawih']) {
      if (byKey.has(key)) continue;
      const open = cardWindow('voluntary', key, now);
      if (open && now >= open.start && now < open.end && !eventClosed(open)) byKey.set(key, open);
    }
    events = [...byKey.values()].filter(event => {
      if (!['eid_prayer', 'tarawih'].includes(event.key)) return true;
      const ctx = lockContext(event.date);
      const lock = lockInstant({ kind: 'voluntary', key: event.key }, ctx.events, ctx.nextFajr);
      return recordingOpen(event.start, event.end, lock?.at, now);
    });
  }
  $('voluntaryCount').textContent = lang() === 'bn' ? `${localizeDigits(events.length)}টি ইভেন্ট` : `${events.length} ${events.length === 1 ? 'event' : 'events'}`;
  if (!events.length) {
    list.innerHTML = '<div class="voluntary-empty">No additional voluntary prayer period is scheduled for this date.</div>';
    appendOtherVoluntaryCard(list);
    return;
  }
  const record = dayRecord(date, false);
  const rowHtml = (event, done) => {
    event=morningView(event,Date.now(),!!dayRecord(event.date,false).morning?.ishraq);
    const kind = DATE_SPECIFIC_VOLUNTARY.includes(event.key) ? 'card-special' : 'card-daily';
    const eid = event.eid ? ` data-eid="${event.eid}"` : '';
    return `<div class="voluntary-summary-main"><h3 class="prayer-name-button">${escapeHtml(slotName(event.key, event.date))}</h3><small>${escapeHtml(fmt(event.start))} – ${escapeHtml(fmt(event.end))}</small></div><div class="prayer-eta voluntary-eta" data-compact-eta="true" data-kind="voluntary" data-key="${event.key}" data-date="${dateKey(event.date)}" data-start="${event.start.getTime()}" data-end="${event.end.getTime()}"${eid} hidden></div>`;
  };
  // Date-specific prayers (Eid, Tarawih) share one carousel card so every one
  // that applies can be paged through; daily voluntary prayers stay as before.
  const dateSpecific = events.filter(event => DATE_SPECIFIC_VOLUNTARY.includes(event.key));
  if (dateSpecific.length) {
    const holder = document.createElement('div');
    holder.className = 'voluntary-carousel';
    list.append(holder);
    renderCarousel(holder, `voluntary-date-specific:${dateKey(date)}`, dateSpecific.map(event => {
      const done = !!dayRecord(event.date, false).voluntary?.[event.key];
      return { key: event.key, html: `<article class="voluntary-item card-special is-slim${done ? ' done' : ''}" data-card-info="${event.key}" tabindex="0" role="link">${rowHtml(event, done)}</article>` };
    }), 'Date-specific prayers');
  }
  for (const event of events.filter(item => !DATE_SPECIFIC_VOLUNTARY.includes(item.key))) {
    const done = !!dayRecord(event.date, false).voluntary?.[event.key];
    const row = document.createElement('article');
    row.className = `voluntary-item card-daily is-slim${done ? ' done' : ''}`;
    row.tabIndex = 0;
    row.setAttribute('role', 'link');
    row.setAttribute('data-card-info', event.key);
    row.innerHTML = rowHtml(event, done);
    list.append(row);
  }
  list.querySelectorAll('.voluntary-item[data-card-info]').forEach(el => {
    const go = event => {
      if (event.target.closest('button, a, input, label, form')) return;
      navigateToPrayerDescription(el.getAttribute('data-card-info'));
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); navigateToPrayerDescription(el.getAttribute('data-card-info')); } });
  });
  appendOtherVoluntaryCard(list);
}

const SITUATIONAL_KEYS = Object.freeze(['tahiyyatul_masjid','istikhara','tawbah','wudu_prayer','kusuf','khusuf','istisqa','janazah','nafl_mutlaq']);
const SITUATIONAL_PLANS = Object.freeze({
  tahiyyatul_masjid: { mode: 'pair' }, istikhara: { mode: 'pair' }, tawbah: { mode: 'pair' }, wudu_prayer: { mode: 'pair' },
  kusuf: { mode: 'sets', max: 12, step: 2 }, khusuf: { mode: 'sets', max: 12, step: 2 }, istisqa: { mode: 'pair' }, janazah: { mode: 'occasion', rakahs: 0 }, nafl_mutlaq: { mode: 'custom', step: 2 }
});
function otherNaflCount(record) {
  return Math.max(0, Math.floor(Number(record?.otherNafl) || 0));
}
/* The sixth Voluntary prayers card (v2.0.1): free +2 rak‘ah nafl for any permitted time. It replaces the old
   horizontal strip, is always the last card of the grid, and is rebuilt with the list on every render. */
function appendOtherVoluntaryCard(list) {
  const card = document.createElement('article');
  card.className = 'voluntary-item card-daily other-voluntary-card';
  card.id = 'otherVoluntaryBar';
  card.classList.add('is-compact');
  card.innerHTML = `<div class="voluntary-summary-main"><h3 class="other-voluntary-title">Other voluntary prayers</h3><small>WHEN PRAYER IS PERMITTED</small></div><div class="other-voluntary-actions"><button class="square-button is-complete" id="otherVoluntaryAdd" type="button">+2 rak‘ahs</button><button class="square-button is-complete mark-event-complete" id="otherVoluntaryComplete" type="button" title="Mark Complete" aria-label="Mark Complete" disabled>Mark Complete</button></div><small class="other-pending" id="otherVoluntaryPending" aria-live="polite" hidden></small>`;
  list.append(card);
  card.querySelector('#otherVoluntaryAdd').addEventListener('click', () => recordOtherNafl(2));
  card.querySelector('#otherVoluntaryComplete').addEventListener('click', () => completeOtherNafl());
}
function renderSituational(date = selectedDate) {
  const bar = $('otherVoluntaryBar');
  if (!bar) return;
  const dateText = dateKey(date);
  const locked = startOfDay(date) > startOfDay(new Date()) || dayIsLocked(dateText, dateKey(progressDate(new Date())), state.lockWatermark);
  const add = $('otherVoluntaryAdd');
  if (add) add.disabled = locked;
  bar.classList.toggle('is-locked', locked);
  // v3.0.4 C4: unsaved "+2 rak‘ahs" taps show here and count only after Mark Complete.
  const count = locked ? 0 : otherPendingCount(dateText);
  const pending = $('otherVoluntaryPending');
  if (pending) {
    pending.hidden = !count;
    pending.textContent = !count ? '' : lang() === 'bn' ? `${localizeDigits(count)} রাকাত আদায়` : `${count} rak‘ahs performed`;
  }
  const complete = $('otherVoluntaryComplete');
  if (complete) complete.disabled = locked || !count;
}
function otherPendingCount(dateText) {
  const count = Math.floor(Number(pendingStore.other[dateText]) || 0);
  return count > 0 ? count - (count % 2) : 0;
}
/* v3.0.4 C4: "+2 rak‘ahs" only adds to the card's unsaved count, with the tick sound. */
function recordOtherNafl(delta) {
  const date = selectedDate;
  const dateText = dateKey(date);
  if (startOfDay(date) > startOfDay(new Date()) || dayIsLocked(dateText, dateKey(progressDate(new Date())), state.lockWatermark)) return;
  const next = otherPendingCount(dateText) + delta;
  if (next < 0 || next % 2) return;
  if (next) pendingStore.other[dateText] = next; else delete pendingStore.other[dateText];
  savePending();
  playSelectSound('voluntary', delta > 0, next / 2);
  render();
  if (delta > 0) {
    const bar = $('otherVoluntaryBar');
    if (!bar) return;
    bar.classList.remove('is-glow');
    void bar.offsetWidth;
    bar.classList.add('is-glow');
    setTimeout(() => bar.classList.remove('is-glow'), 500);
  }
}
/* Mark Complete on the Other voluntary prayers card saves the unsaved count as its own timed entry. */
function completeOtherNafl() {
  const date = selectedDate;
  const dateText = dateKey(date);
  if (startOfDay(date) > startOfDay(new Date()) || dayIsLocked(dateText, dateKey(progressDate(new Date())), state.lockWatermark)) return;
  const count = otherPendingCount(dateText);
  if (!count) return;
  const before = dayLayers(date);
  const record = dayRecord(date);
  const entries = otherEntries(record);
  entries.push({ at: Date.now(), rakahs: count });
  writeOtherEntries(record, entries);
  delete pendingStore.other[dateText];
  save();
  savePending();
  const after = dayLayers(date);
  playLayerSound('voluntary', true, before, after);
  noteRecognition(before, after, { kinds: ['voluntary'], kind: 'voluntary', key: 'other', rakahs: count, recovered: false, other: true, date }); // v4.0.0: the Other card's own reward
  render();
  showToast('Prayer marked complete');
}
/* Other voluntary entries (v3.0.4 C5): record.otherEntries = [{ at, rakahs }], one per Mark Complete.
   record.otherNafl / record.rakahs.other_nafl stay the total, so totals, charts and older code read it as before.
   A total saved before v3.0.4 (no entries) shows as one entry without a time. */
function otherEntries(record) {
  const total = otherNaflCount(record);
  const list = (Array.isArray(record?.otherEntries) ? record.otherEntries : [])
    .filter(entry => entry && Math.floor(Number(entry.rakahs)) > 0)
    .map(entry => ({ at: Number(entry.at) > 0 ? Number(entry.at) : null, rakahs: Math.floor(Number(entry.rakahs)) }));
  let sum = list.reduce((acc, entry) => acc + entry.rakahs, 0);
  while (sum > total && list.length) {
    const last = list[list.length - 1];
    const cut = Math.min(last.rakahs, sum - total);
    last.rakahs -= cut;
    sum -= cut;
    if (!last.rakahs) list.pop();
  }
  if (total > sum) list.unshift({ at: null, rakahs: total - sum });
  return list;
}
function writeOtherEntries(record, entries) {
  const clean = entries.filter(entry => entry.rakahs > 0).map(entry => ({ at: entry.at, rakahs: entry.rakahs }));
  const total = clean.reduce((acc, entry) => acc + entry.rakahs, 0);
  record.otherNafl = total;
  record.rakahs ||= {};
  if (total) record.rakahs.other_nafl = total;
  else delete record.rakahs.other_nafl;
  if (clean.length) record.otherEntries = clean;
  else delete record.otherEntries;
}
/* An entry follows the record window: it locks when the second Fard period after its time begins
   (the lock of the Fard period it was saved in: 10 AM -> Asr, Maghrib -> next Fajr, Isha/night -> next Dhuhr). */
function otherEntryLockAt(at) {
  const time = new Date(at);
  let period = null;
  for (const day of [addDays(startOfDay(time), -1), startOfDay(time)]) {
    for (const event of getFardEvents(day)) if (event.start.getTime() <= at && (!period || event.start > period.start)) period = event;
  }
  if (!period) return null;
  const ctx = lockContext(period.date);
  const lock = lockInstant(lockItem('fard', period.key), ctx.events, ctx.nextFajr);
  return lock?.at ? new Date(lock.at).getTime() : null;
}
function otherEntryLocked(entry, date, now = new Date()) {
  if (startOfDay(date) > startOfDay(now) || dayIsLocked(dateKey(date), dateKey(progressDate(now)), state.lockWatermark)) return true;
  if (entry.at == null) return false;
  const lockAt = otherEntryLockAt(entry.at);
  return lockAt != null && now.getTime() >= lockAt;
}
/* Lowering only: an entry can go down (to 0 = removed), never up. */
function lowerOtherEntry(dateText, index, total) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText || '')) return false;
  const date = new Date(`${dateText}T12:00:00`);
  const record = dayRecord(date, false);
  const entries = otherEntries(record);
  const entry = entries[index];
  if (!entry || otherEntryLocked(entry, date)) return false;
  if (!Number.isInteger(total) || total < 0 || total % 2 || total >= entry.rakahs) return false;
  entry.rakahs = total;
  writeOtherEntries(dayRecord(date), entries);
  save();
  render();
  return true;
}
/* The record card has one Undo. Each press removes the newest other-voluntary entry, then the one before it. */
function newestOtherIndex(entries) {
  let best = -1;
  let bestAt = -1;
  entries.forEach((entry, index) => {
    const at = Number(entry.at) > 0 ? Number(entry.at) : 0;
    if (best < 0 || at > bestAt || (at === bestAt && index > best)) { best = index; bestAt = at; }
  });
  return best;
}
function undoNewestOther(dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText || '')) return false;
  const date = new Date(`${dateText}T12:00:00`);
  const index = newestOtherIndex(otherEntries(dayRecord(date, false)));
  if (index < 0) return false;
  const undone = lowerOtherEntry(dateText, index, 0);
  if (undone) playUndoSound('voluntary');
  return undone;
}
function otherUndoButton(date, entries) {
  const bn = lang() === 'bn';
  const dateText = dateKey(date);
  const index = newestOtherIndex(entries);
  const entry = index >= 0 ? entries[index] : null;
  const locked = !entry || otherEntryLocked(entry, date);
  const tip = locked && entry ? (bn ? 'রেকর্ডের সময় শেষ, এটি আর বদলানো যাবে না' : 'The record window has closed; this entry can no longer change') : '';
  return `<button class="square-button is-undo undo-corner" type="button" data-other-undo="${dateText}"${locked ? ' disabled' : ''}${tip ? ` title="${escapeHtml(tip)}"` : ''}>${bn ? 'নামাজ বাতিল' : 'Undo prayer'}</button>`;
}
function otherEntryHtml(entry, index, date) {
  const bn = lang() === 'bn';
  const locked = otherEntryLocked(entry, date);
  const when = entry.at ? fmt(new Date(entry.at)) : (bn ? 'আগে সংরক্ষিত' : 'Saved earlier');
  const amount = bn ? `${localizeDigits(entry.rakahs)} রাকাত` : `${entry.rakahs} rak‘ahs`;
  const lockTip = locked ? (bn ? 'রেকর্ডের সময় শেষ, এটি আর বদলানো যাবে না' : 'The record window has closed; this entry can no longer change') : '';
  return `<div class="other-entry" data-other-entry="${index}"><p class="other-entry-line">${escapeHtml(when)} · ${escapeHtml(amount)}${locked ? lockMarkHtml(lockTip) : ''}</p></div>`;
}
function bindOtherEntries(root) {
  root.querySelectorAll('[data-other-undo]').forEach(button => button.addEventListener('click', () => undoNewestOther(button.dataset.otherUndo)));
}

/* v2.1.0 voluntary events: only Mark Complete and up to six two-rak‘ah ticks. More than 12 rak‘ahs are typed into one
   validated box instead of generating more ticks. State lives in the existing record.rakahSets / record.rakahs fields. */
function voluntaryCanEdit(event, record) {
  if(event.key==='duha'&&record.morning?.ishraq&&Date.now()<event.earlyEnd)return false;
  const ctx = lockContext(event.date);
  const lock = lockInstant({ kind: 'voluntary', key: event.key }, ctx.events, ctx.nextFajr);
  // v3.0.7 G: a voluntary prayer opened by recovery can be ticked on its card until Mark Complete
  return (!record.closed?.[`voluntary:${event.key}`] || optionalDuha(event, record)) && (recordingOpen(event.start, event.end, lock?.at, new Date()) || eventRecoveryGranted(event));
}

function extraErrorText(error, check = {}) {
  return extraErrorMessage(error, lang(), { key: check.key, count: check.count });
}

/* v3.0.5: the night of a prayer day: Qiyam start (Isha), Tahajjud start and Fajr, in ms. */
function nightTimes(day) {
  const events = getVoluntaryEvents(startOfDay(day));
  const qiyam = events.find(event => event.key === 'qiyam');
  const tahajjud = events.find(event => event.key === 'tahajjud');
  if (!qiyam || !tahajjud) return null;
  return { qiyamStart: qiyam.start.getTime(), tahajjudStart: tahajjud.start.getTime(), fajr: tahajjud.end.getTime() };
}
/* v3.0.5: do the Qiyam card's rak‘ahs count as Tahajjud? Recorded: from the record (qiyamPart or its saved
   time). Only selected: as Mark Complete would record them now. */
function qiyamInTahajjud(day, record = dayRecord(day, false)) {
  const night = nightTimes(day);
  if (!night) return false;
  if (record.voluntary?.qiyam) return qiyamRecordInTahajjud(record, night);
  return inTahajjudTime(Date.now(), night.tahajjudStart, night.fajr);
}
/* v4.6.3: Tahajjud and Witr are kinds of Qiyam al-Layl, so either one completes the Qiyam umbrella.
   Performing Qiyam does not complete Tahajjud. Tahajjud is recorded only on the Tahajjud card. */
function voluntaryEventDone(record, key) {
  if (record.voluntary?.[key]) return true;
  if (key === 'qiyam') return !!(record.voluntary?.tahajjud || record.voluntary?.witr);
  return false;
}

/* "Qiyam al-Layl 9 rak‘ahs: Tahajjud 4, Witr 3, other 2". Qiyam's own rak‘ahs stay "other", never Tahajjud. */
function qiyamBreakdownText(record, day) {
  const b = qiyamBreakdown(record.rakahs, { qiyamInTahajjud: !!day && qiyamInTahajjud(day) });
  if (!b.total) return lang()==='bn' ? '০ রাকাত' : '0 rak‘ahs';
  if (lang() === 'bn') {
    const n = localizeDigits;
    return `কিয়ামুল লাইল ${n(b.total)} রাকাত: তাহাজ্জুদ ${n(b.tahajjud)}, বিতর ${n(b.witr)}, অন্যান্য ${n(b.other)}`;
  }
  return `Qiyam al-Layl ${b.total} rak‘ah${b.total === 1 ? '' : 's'}: Tahajjud ${b.tahajjud}, Witr ${b.witr}, other ${b.other}`;
}

function voluntaryTicksHtml(event) {
  const key = event.key;
  const bn = lang() === 'bn';
  const record = selectionView(event.date); // v3.0.4: recorded + selected
  const plan = key==='duha'?tickPlan(key).slice(0,2):tickPlan(key);
  const ticks = normalizeTicks(key, record.rakahSets?.[key]);
  const total = Number(record.rakahs?.[key] || 0);
  const canEdit = voluntaryCanEdit(event, dayRecord(event.date, false));
  const dateText = dateKey(event.date);
  const witr = isWitr(key);
  const running = tickLabels(key);
  const buttons = plan.map((rakahs, index) => {
    const upTo = running[index];
    const label = witr
      ? (bn ? `${localizeDigits(rakahs)} রাকাত` : `${rakahs} rak‘ah${rakahs === 1 ? '' : 's'}`)
      : (bn ? `সেট ${localizeDigits(index + 1)}: মোট ${localizeDigits(upTo)} রাকাত` : `Set ${index + 1}: ${upTo} rak‘ahs in total`);
    const locked = canEdit && !tickAllowed(ticks, index);
    return `<button type="button" class="part-tick voluntary${ticks[index] ? ' done' : ''}${locked ? ' is-locked' : ''}" data-vol-tick="${key}" data-vol-index="${index}" data-vol-date="${dateText}" aria-pressed="${ticks[index]}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"${canEdit && !locked ? '' : ' disabled'}${locked ? ' aria-disabled="true" data-locked="true"' : ''}><i aria-hidden="true">${ticks[index] ? '✓' : ''}</i><span>${bn ? localizeDigits(upTo) : upTo}</span></button>`;
  }).join('<span class="part-link" aria-hidden="true"></span>');
  const count = key === 'qiyam'
    ? `<small class="vol-count qiyam-breakdown" data-vol-count="${key}">${escapeHtml(qiyamBreakdownText(record, event.date))}</small>`
    : `<small class="vol-count" data-vol-count="${key}">${bn ? `${localizeDigits(total)} রাকাত` : `${total} rak‘ah${total === 1 ? '' : 's'}`}</small>`;
  let extra = '';
  if (allowsExtraInput(key) && (key!=='duha'||Date.now()>=event.earlyEnd)) {
    const draft = rakahDrafts.get(`${dateText}:${key}`);
    const tickCap = key==='duha'?4:witr ? 11 : TICK_LIMIT;
    const shown = draft === undefined ? (total > tickCap ? String(total) : '') : draft;
    const label = witr
      ? (bn ? '১১ রাকাতের বেশি হলে মোট সংখ্যা লিখুন' : 'More than 11? Enter the total')
      : key==='duha' ? (bn?'৪ রাকাতের বেশি হলে মোট সংখ্যা লিখুন':'More than 4? Enter the total')
      : (bn ? '১২ রাকাতের বেশি হলে সংখ্যা লিখুন' : 'More than 12 rak‘ahs? Enter the total');
    const placeholder = key==='duha'?(bn?'যেমন ৬, ৮':'e.g. 6, 8'):witr ? (bn ? 'যেমন ১৩, ১৫' : 'e.g. 13, 15') : (bn ? 'যেমন ১৪, ২০' : 'e.g. 14, 20');
    const custom = bn ? 'অন্য সংখ্যা' : 'Custom total';
    extra = `<details class="custom-total" data-group="total-${key}-${dateText}"${shown ? ' open' : ''}><summary>${custom}</summary><form class="vol-extra" data-vol-extra="${key}" data-record-date="${dateText}" novalidate><label for="volExtra-${key}">${label}</label><span class="vol-extra-field"><input id="volExtra-${key}" type="text" inputmode="numeric" autocomplete="off" data-rakah-input="${key}" data-record-date="${dateText}" value="${escapeHtml(shown)}" placeholder="${placeholder}" aria-describedby="volExtraMsg-${key}"${canEdit ? '' : ' disabled'}><button class="secondary-button vol-extra-set" type="submit"${canEdit ? '' : ' disabled'}>${bn ? 'নিশ্চিত করুন' : 'Set total'}</button></span><small class="vol-extra-msg" id="volExtraMsg-${key}" role="alert"></small></form></details>`;
  }
  const morning = optionalDuha(event, record)
    ? '<small class="vol-count">' + escapeHtml(morningSummary(record)[0] || '') + (bn ? ' ✓ · অতিরিক্ত দুহা ঐচ্ছিক' : ' ✓ · Additional Duha is optional') + '</small>'
    : event.earlyEnd && Date.now() < event.earlyEnd && event.start < event.earlyEnd
      ? '<small class="vol-count">' + (bn ? 'ইশরাক শেষ ' : 'Ishraq ends at ') + fmt(event.earlyEnd) + '</small>' : '';
  const group = witr ? (bn ? 'বিতরের মোট রাকাত' : 'Witr totals') : (bn ? 'দুই রাকাতের সেট' : 'Sets of two rak‘ahs');
  return `<div class="vol-block"><div class="prayer-parts vol-ticks${canEdit ? '' : ' is-closed'}" role="group" aria-label="${group}">${buttons}</div>${count}${morning}${extra}</div>`;
}

function bindVoluntaryTicks(root) {
  root.querySelectorAll('[data-vol-tick]').forEach(button => button.addEventListener('click', () => toggleVoluntaryTick(button.dataset.volTick, button.dataset.volDate, Number(button.dataset.volIndex))));
  root.querySelectorAll('[data-rakah-input]').forEach(input => input.addEventListener('input', () => {
    rakahDrafts.set(`${input.dataset.recordDate}:${input.dataset.rakahInput}`, input.value);
    const msg = input.closest('form')?.querySelector('.vol-extra-msg');
    if (msg) msg.textContent = '';
    input.removeAttribute('aria-invalid');
  }));
  root.querySelectorAll('[data-vol-extra]').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault();
    confirmExtraRakahs(form.dataset.volExtra, form.dataset.recordDate, form.querySelector('input')?.value, form);
  }));
}

function toggleVoluntaryTick(key, dateText, index) {
  const date = new Date(`${dateText}T12:00:00`);
  const event = findRecordableEvent('voluntary', key, date);
  if (!event) return;
  if (!voluntaryCanEdit(event, dayRecord(event.date, false))) { showToast('This prayer event is not currently available.'); render(); return; }
  // v3.0.4 C: a tick only selects; the record changes on Mark Complete.
  const view = selectionView(event.date);
  const current = normalizeTicks(key, view.rakahSets?.[key]);
  if (key==='duha'&&Number(view.rakahs?.duha)>4)current.fill(false,2);
  if (!tickAllowed(current, index)) return;
  const result = toggleTick(key, current, index, view.rakahs?.[key]);
  if (recoveredVoluntaryOpen(event)) { // v3.0.8 item 5: saved straight into the record
    if (!recoveryRuleHolds()) { showToast(lang() === 'bn' ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`); return; }
    writeRecoveredVoluntary(event, result.ticks, result.total);
    rakahDrafts.delete(`${dateText}:${key}`);
    playSelectSound('voluntary', !!result.ticks[index], result.ticks.filter(Boolean).length);
    render();
    return;
  }
  const pend = pendingDay(event.date);
  if (key==='duha') pend.morningPhase=phaseKey(event,Date.now());
  pend.rakahSets ||= {};
  pend.rakahs ||= {};
  pend.rakahSets[key] = result.ticks;
  rakahDrafts.delete(`${dateText}:${key}`);
  // a typed total above 12 is replaced by what the ticks now say
  if (result.total) pend.rakahs[key] = result.total; else delete pend.rakahs[key];
  savePending();
  playSelectSound('voluntary', !!result.ticks[index], result.ticks.filter(Boolean).length);
  render();
}

function confirmExtraRakahs(key, dateText, raw, form) {
  const date = new Date(`${dateText}T12:00:00`);
  const event = findRecordableEvent('voluntary', key, date);
  const input = form?.querySelector('input');
  const msg = form?.querySelector('.vol-extra-msg');
  const check = validateExtraRakahs(key, raw);
  if (!check.ok) {
    if (msg) msg.textContent = extraErrorText(check.error, { key, count: check.count });
    if (input) input.setAttribute('aria-invalid', 'true');
    return false;
  }
  if (!event) return false;
  if (!voluntaryCanEdit(event, dayRecord(event.date, false))) { showToast('This prayer event is not currently available.'); render(); return false; }
  // v3.0.4 C: the typed total is a selection too; Mark Complete records it.
  const result = key==='duha'?{ticks:ticksForTotal(key,check.count), total:check.count}:applyExtra(key, check.count);
  if (recoveredVoluntaryOpen(event)) { // v3.0.8 item 5
    if (!recoveryRuleHolds()) { showToast(lang() === 'bn' ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`); return false; }
    writeRecoveredVoluntary(event, result.ticks, result.total);
    rakahDrafts.delete(`${dateText}:${key}`);
    playSelectSound('voluntary', true, result.ticks.filter(Boolean).length);
    render();
    return true;
  }
  const pend = pendingDay(event.date);
  if (key==='duha') pend.morningPhase=phaseKey(event,Date.now());
  pend.rakahSets ||= {}; pend.rakahs ||= {};
  pend.rakahSets[key] = result.ticks;
  pend.rakahs[key] = result.total;
  rakahDrafts.delete(`${dateText}:${key}`);
  savePending();
  playSelectSound('voluntary', true, result.ticks.filter(Boolean).length);
  render();
  return true;
}


function toggleCardInfo(button) {
  const key = button?.dataset?.cardInfo;
  if (key) navigateToPrayerDescription(key);
}

const DATE_SPECIFIC_VOLUNTARY = ['eid_prayer', 'tarawih'];

/* Before Fajr, the active prayer day is still the previous civil date
   (Isha, Witr, Qiyam and Tahajjud belong to it), so Today's progress follows it. */
function progressDate(now = new Date()) {
  const today = startOfDay(now);
  const times = getTimes(today);
  return times?.fajr && now < times.fajr ? addDays(today, -1) : today;
}

/* Layered state for one prayer day, in prayer-time order on every ring:
   white Fard, green Sunnah, black Nafl, striped standalone voluntary and
   (on days that have them) saffron date-specific prayers. */
function dayLayers(day) {
  const record = dayRecord(day, false);
  const fardFlags = FARD.map(prayer => fardSlotDone(record.fard, prayer.key, day));
  const fardDone = fardFlags.filter(Boolean).length;
  const events = getVoluntaryEvents(day);
  const { standalone, seasonal } = splitVoluntary(events);
  const voluntaryFlags = standalone.map(event => voluntaryEventDone(record, event.key, day));
  const seasonalFlags = seasonal.map(event => voluntaryEventDone(record, event.key, day));
  const doneFlags = events.map(event => voluntaryEventDone(record, event.key, day));
  const voluntaryDone = doneFlags.filter(Boolean).length;
  // The green/black rings follow the Hanafi rawatib; in Ja'fari mode they are not drawn or required.
  const empty = { flags: [], done: 0, total: 0, complete: false };
  const sunnah = shiaMode() ? empty : layerState(record, 'sunnah');
  const nafl = shiaMode() ? empty : layerState(record, 'nafl');
  // v5.8.0 rosette: one petal each for Ishraq, Duha and Awwabin; the Qiyam al-Layl petal has Witr, Tahajjud and the parent Qiyam band
  // (qiyamBreakdown). Older records keep their meaning: a legacy combined "duha" tick stays on the Duha petal.
  const hasEvent = key => events.some(event => event.key === key);
  const qb = qiyamBreakdown(record.rakahs, { qiyamInTahajjud: qiyamInTahajjud(day) });
  const vol = {
    duha: hasEvent('duha') && (voluntaryEventDone(record, 'duha', day) || voluntaryEventDone(record, 'ishraq', day)),
    awwabin: hasEvent('awwabin') && voluntaryEventDone(record, 'awwabin', day),
    witr: !!record.voluntary?.witr || qb.witr > 0,
    tahajjud: !!record.voluntary?.tahajjud || qb.tahajjud > 0,
    qiyam: !!record.voluntary?.qiyam || qb.other > 0 // the parent band: Qiyam's own rak‘ahs, not Witr or Tahajjud
  };
  const flags = { fard: fardFlags, sunnah: sunnah.flags, nafl: nafl.flags, voluntary: voluntaryFlags, seasonal: seasonalFlags, vol };
  const count = list => ({ done: list.filter(Boolean).length, total: list.length });
  const summary = progressSummary({ fard: count(fardFlags), sunnah: count(sunnah.flags), nafl: count(nafl.flags), voluntary: count(voluntaryFlags), seasonal: count(seasonalFlags) });
  return { record, fardDone, events, standalone, seasonal, seasonalKeys: seasonal.map(event => event.key), doneFlags, voluntaryDone, totalVoluntary: events.length, sunnah, nafl, flags, summary };
}

/** Which progress layer a tick belongs to (for colours and sounds). */
function layerOf(kind, key) {
  if (kind === 'fard') return 'fard';
  if (kind === 'voluntary') return isSeasonal(key) ? 'seasonal' : 'voluntary';
  return kind === 'sunnah' || kind === 'nafl' ? kind : 'voluntary';
}

// Last rendered figure state, so only a newly ticked segment sweeps and only
// a ring that has just closed glows in.
let lastFigure = { day: '', flags: null, reward: false };

/* Calculation profile selects (method, school, high-latitude rule), bilingual. */
function renderProfileSettings() {
  const bn = lang() === 'bn';
  const fill = (id, table, value) => {
    const select = $(id);
    if (!select) return;
    select.innerHTML = Object.entries(table).map(([key, item]) => `<option value="${key}">${escapeHtml(bn ? item.bn : item.en)}</option>`).join('');
    select.value = value;
  };
  fill('methodSelect', CALCULATION_METHODS, state.profile.method);
  fill('schoolSelect', SCHOOLS, state.profile.school);
  fill('highLatSelect', HIGH_LATITUDE_RULES, state.profile.highLatitude);
  const method = CALCULATION_METHODS[state.profile.method];
  const summary = $('profileSummary');
  if (summary) summary.textContent = `${bn ? (state.profile.method === 'karachi' ? 'করাচি' : method.bn.split(' (')[0]) : (state.profile.method === 'karachi' ? 'Karachi' : method.en.split(' (')[0])} · ${schoolShort()}`;
  const note = $('profileNote');
  if (note) {
    note.textContent = shiaMode()
      ? (bn ? 'জাফরি মোড: মাগরিব পূর্ব আকাশের লালিমা মিলিয়ে যাওয়ার পর (কোণভিত্তিক), আসর এক গুণ ছায়ায়, এশার শেষ মধ্যরাতে (সূর্যাস্ত ও ফজরের মাঝামাঝি)। যোহর-আসর এবং মাগরিব-এশা একসাথে আদায় করা যায়। হানাফি সুন্নাত/বিতর নির্দেশনা এ মোডে লুকানো থাকে।'
        : 'Ja‘fari mode: Maghrib after the eastern redness disappears (angle-based), Asr at shadow factor 1, Isha ends at midnight (halfway between sunset and Fajr). Dhuhr with Asr and Maghrib with Isha may be combined. Hanafi Sunnah/Witr guidance is hidden in this mode.')
      : (bn ? 'ম্যানুয়াল মিনিট সমন্বয় নির্বাচিত পদ্ধতির ওপর প্রয়োগ হয়। পরিবর্তন সঙ্গে সঙ্গে হিসাব হয় এবং এই ডিভাইসে সংরক্ষিত থাকে; ইতিহাস অপরিবর্তিত থাকে।'
        : 'Manual minute adjustments apply on top of the selected method. Changes recompute immediately and are saved on this device; history is not affected.');
  }
}

/* Day-aware status line under Today's Progress (see src/day-status.js). */
function progressStatus(day, fardDone, now = new Date()) {
  const times = getTimes(day);
  return dayStatus({
    lang: lang(),
    shia: shiaMode(),
    weekday: day.getDay(),
    dayHijri: hijriParts(day),
    nightHijri: currentHijriDate(now),
    fardDone,
    maghribTime: times?.maghrib ? fmt(times.maghrib) : null,
    ishaTime: times?.isha ? fmt(times.isha) : null,
    afterMaghrib: !!(times?.maghrib && now >= times.maghrib),
    hasTimes: !!times
  });
}

/* Conversational line for the card (src/progress-lines.js), kept stable between
   events: the chosen line is remembered per situation, and recent lines are
   remembered (capped) so wording stays fresh for weeks. */
const LINE_MEMORY_KEY = 'prayer-times-line-memory';
/* Today's Progress line on reopen (v1.3.3). While the window stays visible the line changes only on events.
   Each time it is shown again after being hidden to the tray, ONE new line is chosen (never the one on screen).
   Tauri 2 signals this two ways, and both are handled: the Rust side emits `main-window-shown` / `main-window-hidden`
   (window.hide() on close-to-tray does not reliably raise visibilitychange in WebView2), and the page's own
   visibilitychange / focus events cover minimise and restore. A reopen raises several signals; one wins. */
let pendingLineRefresh = 0;
let lineRefreshCount = 0;
let windowWasHidden = false;
let lastHeadingRefresh = 0;
let bootLineRefresh = true; // a cold start (the app was turned off) is one reopen
function onWindowReopened(source) {
  // Consume a real hide transition once, however quickly the window returns.
  if (!windowWasHidden || (source==='focus' && document.hidden)) return;
  windowWasHidden = false;
  pendingLineRefresh = ++lineRefreshCount;
  lastHeadingRefresh = lineRefreshCount;
  rerollRewardLine();
  renderProgress();
  pendingLineRefresh = 0;
  // A simultaneous theme change may redraw the card. Reuse the new line.
  switchAppearance(true);
}

function readLineMemory() {
  try { const m = JSON.parse(localStorage.getItem(LINE_MEMORY_KEY) || '{}'); return { recent: Array.isArray(m.recent) ? m.recent.slice(-400) : [], wording: Array.isArray(m.wording)?m.wording.slice(-400):[], current: m.current || null, sugg: m.sugg || {}, lastOpen: typeof m.lastOpen === 'string' ? m.lastOpen : '' }; }
  catch { return { recent: [], current: null, sugg: {}, lastOpen: '' }; }
}
function writeLineMemory(memory) {
  try {
    const value=JSON.stringify({...memory,recent:memory.recent.slice(-400)});
    if (localStorage.getItem(LINE_MEMORY_KEY)!==value) localStorage.setItem(LINE_MEMORY_KEY,value);
  } catch { /* storage full: keep working without memory */ }
}
/* v4.1.0: the v3.0.8 caller of the v3.0.8 grammar engine, restored as it was (plus memory.lastOpen). */
function intervalLines(pause,end,next,at,bn) {
  const label=PROHIBITED_LABELS[pause.key][bn?'bn':'en'];
  const phase={
    sunrise:['The sun is rising','সূর্য উঠছে'],
    zawal:['The sun is crossing the meridian','সূর্য মধ্যরেখা পার হচ্ছে'],
    sunset:['The sun is setting','সূর্য অস্ত যাচ্ছে']
  }[pause.key][bn?1:0];
  const together=at===end;
  const follows=bn?`এরপর ${next}${together?'':' · '+at}।`:`Next is ${next}${together?'':' at '+at}.`;
  return bn ? [
    `${label} শেষ হবে ${end}।`, `${phase}। বিরতি শেষ হবে ${end}।`,
    `${end} পর্যন্ত বিরতি। ${follows}`, `এখন ${label}। এই সময় শেষ হবে ${end}।`,
    `${phase}। ${end} পর্যন্ত বিরতি। ${follows}`, `${end} পর্যন্ত ${label} চলবে।`,
    `${label} শেষ হবে ${end}। ${follows}`, `বিরতি শেষের সময় ${end}।`
  ] : [
    `${label} ends at ${end}.`, `${phase}. This pause ends at ${end}.`,
    `The pause lasts until ${end}. ${follows}`, `It’s ${label} now. The interval ends at ${end}.`,
    `${phase}. The interval ends at ${end}. ${follows}`, `${label} continues until ${end}.`,
    `${label} ends at ${end}. ${follows}`, `This pause ends at ${end}.`
  ];
}
function conversationalLine(day, now = new Date()) {
  const times = getTimes(day);
  if (!times) return null;
  const record = dayRecord(day, false);
  const fard = getAllFardForDate(day).map(e => {
    const partsAll = prayerParts(e.key).filter(part => !shiaMode() || part.layer === 'fard');
    const ticked = part => (part.layer === 'fard' ? fardSlotDone(record.fard, e.key, day) : !!record[part.layer]?.[part.slot.key]);
    const rak = part => (part.layer === 'fard'
      ? (e.key === 'dhuhr' && day.getDay() === 5 ? fridayFardRakahs(record) || FARD_RAKAHS[e.key] : FARD_RAKAHS[e.key])
      : parseInt(part.slot.en, 10) || 0);
    const at = record.at?.[`fard:${e.key}`];
    const fridayChoice = e.key === 'dhuhr' && day.getDay() === 5 ? fridayFardChoice(record) : null;
    return {
      key: e.key, start: e.start.getTime(), end: e.end.getTime(), done: fardSlotDone(record.fard, e.key, day),
      tickedAt: Array.isArray(at) && Number.isFinite(at[0]) ? e.start.getTime() + at[0] * 60000 : null,
      parts: partsAll.filter(ticked).map(rak).filter(Boolean),
      full: partsAll.length > 0 && partsAll.every(ticked),
      fridayChoice
    };
  });
  const today = dateKey(day);
  const habits = analyzeHabits(state.history, today);
  const memory = readLineMemory();
  // a Sunnah/Nafl suggestion: rare, with a short heads-up shortly before it opens and again while it is open (see src/habits.js)
  const candidates = shiaMode() ? [] : getVoluntaryEvents(day)
    .filter(e => ['duha', 'awwabin'].includes(e.key) && now.getTime() >= e.start.getTime() - VOLUNTARY_HEADS_UP_MINUTES * 60000 && now < e.end)
    .map(e => ({ kind: 'voluntary', key: e.key, phase: now >= e.start ? 'open' : 'soon', name: { en: e.key === 'duha' ? morningName(morningView(e,now).phase,'en') : 'Awwabin', bn: e.key === 'duha' ? morningName(morningView(e,now).phase,'bn') : 'আওয়াবিন' } }));
  const picked = shiaMode() ? null : pickSuggestion({ candidates, history: state.history, todayKey: today, memory: memory.sugg, shia: false });
  const voluntary = getVoluntaryEvents(day).map(e => {
    const at = record.at?.[`voluntary:${e.key}`];
    const rakahs = Number(record.rakahs?.[e.key] || 0);
    const tickedAt = Array.isArray(at) && Number.isFinite(at[2]) ? at[2]
      : (Array.isArray(at) && Number.isFinite(at[0]) ? e.start.getTime() + at[0] * 60000 : null);
    return {
      key: e.key, start: e.start.getTime(), end: e.end.getTime(), done: !!record.voluntary?.[e.key],
      tickedAt,
      rakahs, parts: rakahs ? [rakahs] : []
    };
  }).filter(v => v.done);
  if (bootLineRefresh) { bootLineRefresh = false; if (!pendingLineRefresh) pendingLineRefresh = 1; }
  const pause = activeProhibited(now)[0];
  const context = pause ? 'pause-'+pause.key : currentDaypart();
  const result = !pause && progressLine({
    lang: lang(), dateKey: today, now: now.getTime(), friday: day.getDay() === 5,
    fmt: ms => fmt(new Date(ms)), fard, voluntary, habits, memory: { ...memory, recent: recentIdsWithin(memory.recent, now.getTime()) }, refresh: pendingLineRefresh, suggestion: picked ? { name: picked.name, phase: picked.phase } : null,
    banIds: recentIdsWithin(memory.recent, now.getTime())
  });
  const refreshed = pendingLineRefresh;
  pendingLineRefresh = 0;
  if (!result) {
    // No ticks yet, or a prohibited period. Give a time, never an
    // instruction to pray during the pause or an assumption about missed prayers.
    const current = !pause && fard.find(e=>e.start<=now && now<e.end && !e.done);
    const event = current || getNextEvent(now);
    if (!event) return null;
    const bn=lang()==='bn', name=event.phase?morningName(event.phase,lang()):slotName(event.key,event.date||day);
    const at=fmt(new Date(current ? event.end : event.start));
    const end=pause && scheduleOptions().fmt(pause.end);
    const list=pause ? intervalLines(pause,end,name,at,bn)
      : current ? (bn
      ? [`${name}ের সময় আছে ${at} পর্যন্ত।`,`এখন ${name}ের ওয়াক্ত।`,`${at} পর্যন্ত ${name}ের ওয়াক্ত।`,`${name}ের সময় শেষ হবে ${at}।`]
      : [`${name} is open until ${at}.`,`It’s time for ${name}.`,`The current prayer is ${name}.`,`${name} ends at ${at}.`,`You have until ${at} for ${name}.`])
      : (bn ? [`পরের নামাজ ${name}।`,`${name} শুরু হবে ${at}।`,`${at} থেকে ${name}ের ওয়াক্ত।`,`এরপর ${name} · ${at}।`]
      : [`${name} begins at ${at}.`,`Up next is ${name}.`,`The next prayer starts at ${at}.`,`Next is ${name} at ${at}.`,`At ${at}, the ${name} window opens.`]);
    const sig=[today,context,event.key,!!current,at,end,lang()].join('|');
    const i=memory.current?.sig===sig?((Number(memory.current.index)||0)+(refreshed?1:0))%list.length
      :pause ? (Number(today.slice(-2))-1)%list.length : 0;
    const text=list[i].replace(/ইশাের/g,'ইশার').replace(/দুহাের/g,'দুহার');
    memory.current={sig,id:'context.'+i,index:i};
    writeLineMemory(memory);
    return {state:context,text,sig};
  }
  if (result.open && (!memory.current || memory.current.sig !== result.sig || memory.current.id !== result.id)) memory.lastOpen = result.open; // v4.1.0: the next line opens differently
  if (!memory.current || memory.current.sig !== result.sig || memory.current.id !== result.id) {
    memory.recent.push({ id: result.id, at: now.getTime() });
    memory.current = { sig:result.sig, id:result.id, base:result.base };
    memory.wording=[...(memory.wording||[]),normalizeLine(result.base)].slice(-400);
  }
  if (picked && result.suggested && memory.sugg.day !== today) memory.sugg = { day: today, key: picked.key };
  writeLineMemory(memory);
  return result;
}

let recognitionShow = null;
function kindsJustRecorded(before, after) {
  const kinds = [];
  for (const layer of ['fard', 'sunnah', 'nafl', 'voluntary', 'seasonal']) {
    const was = before?.summary?.layers?.[layer]?.done || 0;
    const nowDone = after?.summary?.layers?.[layer]?.done || 0;
    if (nowDone > was) kinds.push(layer === 'seasonal' ? 'voluntary' : layer);
  }
  return kinds;
}
/* v4.0.0: which special days the existing calendar logic says a date is (Jumu‘ah, Ramadan's Tarawih, Eid). */
function calendarGates(date) {
  let events = [];
  try { events = getVoluntaryEvents(date) || []; } catch { events = []; }
  const eidEvent = events.find(e => e.key === 'eid_prayer');
  return { friday: date.getDay() === 5, ramadan: events.some(e => e.key === 'tarawih'), eid: !!eidEvent, eidKind: eidEvent?.eid || null };
}
function shortDateText(date) {
  return civilFormat(lang() === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long' }).format(date);
}
const REWARD_MEMORY_KEY = 'prayer-times-reward-memory';
/* v4.1.0 reward memory: how often each pool spoke today (resets with the date), the ids shown lately (kept for
   weeks, so wording stays fresh), and the last virtue / opener so two rewards in a row never look alike. */
function readRewardMemory(day) {
  let m = {};
  try { m = JSON.parse(localStorage.getItem(REWARD_MEMORY_KEY) || '{}') || {}; } catch { m = {}; }
  return {
    date: day, n: m.date === day && m.n && typeof m.n === 'object' ? m.n : {},
    wording:Array.isArray(m.wording)?m.wording.slice(-400):[],
    recent: Array.isArray(m.recent) ? m.recent.filter(id => typeof id === 'string').slice(-400) : [],
    lastVirtue: m.lastVirtue && typeof m.lastVirtue === 'object' ? m.lastVirtue : {}, lastFam: Number.isInteger(m.lastFam) ? m.lastFam : null, lastLang: m.lastLang || ''
  };
}
/**
 * v4.1.0: the reward names exactly the event marked complete, with a vetted virtue of that prayer (src/reward-grammar.js).
 * `event` = { kinds, kind, key, rakahs, recovered, other, date, fridayChoice } from markEventComplete / completeOtherNafl.
 * The choice comes from the date, the pool and how often it spoke today (no clock seed).
 */
function noteRecognition(before, after, event = {}) {
  lastRecordAt = Date.now(); // Blessed Reminder can follow a recorded prayer
  if (state.showRewardText === false) return;
  const kinds = event.kinds && event.kinds.length ? event.kinds : kindsJustRecorded(before, after);
  const layer = highestKind(kinds);
  if (!event.key) return;
  const date = event.date instanceof Date ? event.date : new Date();
  const day = dateKey(date);
  const gates = calendarGates(date);
  const allFive = event.kind === 'fard' && !!(after?.summary?.fardDisc && !before?.summary?.fardDisc);
  let streak = 0;
  try { streak = Number(analyzeHabits(state.history, day)?.streak) || 0; } catch { streak = 0; }
  const ev = {
    dateKey: day, kind: event.kind, key: event.key, rakahs: Number(event.rakahs) || 0, recovered: !!event.recovered, other: !!event.other,
    allFive, friday: gates.friday, ramadan: gates.ramadan, eid: gates.eid, eidKind: gates.eidKind, fridayChoice: event.fridayChoice || null, streak
  };
  const L = lang();
  const pool = rewardLine({ ...ev, lang: L, pin: { seed: 'probe' } })?.pool;
  if (!pool) return;
  const memory = readRewardMemory(day);
  const lineMemory = readLineMemory();
  const pick = rewardLine({ ...ev, lang: L, count: memory.n[pool] || 0, recent: memory.recent, wording:memory.wording, lastVirtue: memory.lastVirtue[pool], lastFam: memory.lastFam, lastLang: memory.lastLang, lastOpen: lineMemory.lastOpen });
  if (!pick) return;
  rememberReward(pick,memory,lineMemory,L);
  // pinned: the same prayer and virtue are shown if the language is switched while the line is up
  ev.pin = pick.pin;
  const seconds = rewardSeconds(state.recognitionPace);
  recognitionShow = { key: layer || pick.cat, ev, id: pick.id, cat: pick.cat, until: Date.now() + seconds * 1000 };
  scheduleRewardClear(seconds);
}
/* A minimise, a close to the tray, or the app coming back picks another sentence from the same dictionary.
   The salt changes the wording; leaving the pin off keeps the date-and-count seed tests deterministic. */
function rememberReward(pick,memory,lineMemory,L) {
  const pool=pick.pool;
  memory.n[pool] = (memory.n[pool] || 0) + 1;
  memory.recent = [...memory.recent, pick.id].slice(-400);
  memory.wording = [...memory.wording,pick.text].slice(-400);
  memory.lastVirtue[pool] = pick.virtue;
  memory.lastFam = pick.fam;
  memory.lastLang = L;
  try { localStorage.setItem(REWARD_MEMORY_KEY, JSON.stringify(memory)); } catch { /* storage full */ }
  // the progress line that follows never opens the way the reward does
  lineMemory.lastOpen = pick.open;
  writeLineMemory(lineMemory);
}
function rerollRewardLine() {
  if (!recognitionShow?.ev || Date.now() > recognitionShow.until) return;
  const { pin, ...rest } = recognitionShow.ev;
  void pin;
  const pool = recognitionShow.cat;
  const memory = readRewardMemory(rest.dateKey || dateKey(new Date()));
  const lineMemory = readLineMemory();
  const pick = rewardLine({
    ...rest,
    lang: lang(),
    count: memory.n[pool] || 0,
    recent: memory.recent,
    lastVirtue: memory.lastVirtue[pool],
    lastFam: memory.lastFam,
    lastLang: memory.lastLang,
    lastOpen: lineMemory.lastOpen,
    wording:memory.wording, excludeId:recognitionShow.id, excludeText:rewardFitCache.line?.text,
    salt: lineRefreshCount
  });
  if (!pick) return;
  rememberReward(pick,memory,lineMemory,lang());
  recognitionShow = { ...recognitionShow, id: pick.id, cat: pick.cat, ev: { ...rest, pin: pick.pin } };
  rewardFitCache = { key: '', line: null, tight: false };
}
/* A reward is never left on screen after its time is up: repaint just after it expires. */
const REWARD_FADE_MS = 450; // v4.1.0: the accent line fades out, then its space closes smoothly
function scheduleRewardClear(seconds) {
  window.setTimeout(() => renderProgress(), seconds * 1000 + 20);
  window.setTimeout(() => renderProgress(), seconds * 1000 + REWARD_FADE_MS + 120);
}
function leavingRecognition() {
  if (state.showRewardText === false || !recognitionShow) return null;
  const now = Date.now();
  if (now <= recognitionShow.until || now > recognitionShow.until + REWARD_FADE_MS) return null;
  return fittedReward();
}
function activeRecognition() {
  if (state.showRewardText === false) return null;
  if (!recognitionShow || Date.now() > recognitionShow.until) return null;
  return fittedReward();
}
/* v4.1.0: the reward accent line wraps to two lines at most and is never cut. The line is measured in the
   space it will take (window width, font, language); when the full line would need a third line it is
   written shorter (same prayer, same virtue when it can), and only if nothing fits does the type step down. */
let rewardFitCache = { key: '', line: null, tight: false };
let rewardRecheck = { sig: '', n: 0 };
function rewardLinesNeeded(text, tight) {
  const box = $('voluntaryReward');
  const host = box?.parentElement;
  if (!host || !host.clientWidth) return 1;
  const cs = getComputedStyle(host);
  const width = host.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
  const probe = document.createElement('div');
  probe.className = `reward-line reward-line-probe${tight ? ' is-tight' : ''}`;
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:${Math.max(0, width)}px;max-height:none;animation:none;`;
  probe.innerHTML = '<span class="reward-line-bar"></span><svg class="reward-line-icon" viewBox="0 0 16 16"></svg><p class="recog-mean reward-line-text"></p>';
  const para = probe.querySelector('p');
  para.textContent = text;
  para.style.cssText = 'display:block;-webkit-line-clamp:unset;overflow:visible;';
  host.appendChild(probe);
  const lh = parseFloat(getComputedStyle(para).lineHeight) || 20;
  const lines = Math.ceil(para.getBoundingClientRect().height / lh - 0.15); // a partial line still needs its own line (rounding let 2.4 lines pass as 2)
  probe.remove();
  return lines;
}
function fittedReward() {
  if (!recognitionShow) return null;
  const host = $('voluntaryReward')?.parentElement;
  const key = `${recognitionShow.id}|${lang()}|${host ? host.clientWidth : 0}|${state.font || ''}|${getComputedStyle(document.documentElement).fontSize}`;
  if (rewardFitCache.key === key) return rewardFitCache.line;
  let best = phraseLines(recognitionShow, lang());
  let tight = false;
  if (best && rewardLinesNeeded(best.text, false) > 2) {
    let found = null;
    for (const t of [false, true]) {
      for (let cap = best.text.length - 4; cap >= 36 && !found; cap -= 4) {
        const line = phraseLines(recognitionShow, lang(), { maxLen: cap });
        if (line && rewardLinesNeeded(line.text, t) <= 2) found = line;
      }
      if (found) { tight = t; break; }
    }
    if (found) best = found;
    else tight = true;
  }
  rewardFitCache = { key, line: best, tight };
  return best;
}
function voluntaryRakahTotal(day) {
  const record = dayRecord(day, false);
  let total = 0;
  for (const value of Object.values(record.rakahs || {})) total += Number(value) || 0;
  return total;
}

/* ---- A Blessed Reminder: passages of the lunar-year plan (v3.0.6 D) ---- */
let lastRecordAt = 0;
let blessedFardDone = null;
let blessedView = { index: -1, expanded: false, full: false };
let blessedMomentPick = null; // { key, moment, index }: the themed passage a moment brought up, until it is read
let blessedShown = null;      // { key, index }: the passage on the card, kept while it is unread
let blessedJustRead = null;   // { index, until }: "Read ✓" stays on the button for a moment
/* G: the reading day changes at midnight in the time zone of the saved location (offline lookup with
   tz-lookup; the device time zone only if the location has none). The day's Hijri date is the one
   current during that civil day's daytime, so a Maghrib change does not move the portion. */
function locationTimeZone() {
  if (!hasLocation()) return null;
  try { return tzlookup(Number(state.lat), Number(state.lon)) || null; } catch { return null; }
}
function readingCivilDate(now = new Date()) {
  const zone = locationTimeZone();
  if (zone) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
      const get = type => Number(parts.find(part => part.type === type)?.value);
      if (get('year') && get('month') && get('day')) return new Date(get('year'), get('month') - 1, get('day'), 12);
    } catch { /* unknown zone in this WebView: device date */ }
  }
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
}
function readingContext(now = new Date()) {
  const R = readingLoaded();
  if (!R) return null;
  const civil = readingCivilDate(now);
  const hijri = hijriParts(civil);
  if (!hijri) return null;
  const days = hijriYearDays(hijri.year);
  const dayOfYear = Math.min(days, hijriDayOfYear(hijri));
  const portion = todaysPortion(R.passages, R.quran, { hijri, dayOfYear, days });
  const store = readStore();
  const indices = portion.items.map(item => item.index);
  const read = readCount(store, hijri.year, indices);
  return { R, civil, hijri, days, dayOfYear, portion, store, key: `${hijri.year}-${dayOfYear}`, read, total: indices.length, juz: planJuz(R.passages, portion.range) };
}
function blessedMoment(now, fardDone) {
  const times = getTimes(startOfDay(now));
  const justTicked = Date.now() - lastRecordAt < 60000;
  const allFardJustDone = fardDone === 5 && blessedFardDone !== null && blessedFardDone < 5;
  blessedFardDone = fardDone;
  const jumuahWindow = now.getDay() === 5 && !!times && now >= times.dhuhr && now < times.asr;
  const fajrFirst30 = !!times && now >= times.fajr && now.getTime() < times.fajr.getTime() + 30 * 60000;
  return momentTheme({ justTicked, allFardJustDone, jumuahWindow, fajrFirst30 });
}
/* A: the card shows the first unread passage of today's portion (a featured passage first). A moment
   (gratitude, Jumu'ah, dawn) may bring up an unread passage of today's portion with that theme, the
   tagged verses first, as before; it stays until it is read. Only "Mark as read" marks a passage. */
function chooseBlessedForNow(fardDone) {
  const now = new Date();
  const moment = blessedMoment(now, fardDone);
  const ctx = readingContext(now);
  if (!ctx) return null;
  const { R, portion, store, hijri, key } = ctx;
  const unread = portion.items.map(item => item.index).filter(i => !isRead(store, hijri.year, i));
  if (blessedJustRead && Date.now() < blessedJustRead.until) return { ...ctx, index: blessedJustRead.index, justRead: true, allRead: unread.length === 0 };
  blessedJustRead = null;
  if (!unread.length) {
    const last = blessedShown && blessedShown.key === key ? blessedShown.index : portion.items[portion.items.length - 1]?.index;
    return { ...ctx, index: last ?? null, allRead: true };
  }
  if (blessedMomentPick && (blessedMomentPick.key !== key || !unread.includes(blessedMomentPick.index))) blessedMomentPick = null;
  if (moment && (!blessedMomentPick || blessedMomentPick.moment !== moment)) {
    const P = R.passages;
    const themed = unread.find(i => hasTagged(P, i, moment)) ?? unread.find(i => hasTheme(P, i, moment));
    if (themed != null) blessedMomentPick = { key, moment, index: themed };
  }
  const index = blessedMomentPick ? blessedMomentPick.index : unread[0];
  blessedShown = { key, index };
  return { ...ctx, index, allRead: false, mode: blessedMomentPick ? 'moment' : 'order' };
}
function markButtonHtml(index, read) {
  const L = lang();
  return `<button class="blessed-more blessed-mark${read ? ' is-read' : ''}" type="button" data-blessed-mark="${index}" data-read="${read ? '1' : '0'}">${escapeHtml((read ? PLAN_TEXT.undoRead : PLAN_TEXT.markRead)[L])}</button>`;
}
function passageHtml(view, where, extra = {}) {
  const L = lang();
  const more = view.truncated || view.expanded
    ? `<button class="blessed-more" type="button" data-blessed-toggle="1">${escapeHtml((view.expanded ? READ_LESS : READ_MORE)[L])}</button>` : '';
  const full = view.sectionIsPassage && !view.full ? '' : `<button class="blessed-more blessed-full" type="button" data-blessed-full="1">${escapeHtml((view.full ? READ_LESS : FULL_SECTION)[L])}</button>`;
  const portion = where === 'note' ? `<button class="blessed-more blessed-portion" type="button" data-blessed-portion="1">${escapeHtml(TODAYS_PORTION[L])}</button>` : '';
  let mark = '';
  if (where === 'note') {
    if (extra.justRead) mark = `<button class="blessed-more blessed-mark is-read" type="button" disabled data-blessed-done="1">${escapeHtml(PLAN_TEXT.readDone[L])}</button>`;
    else if (extra.allRead) mark = `<span class="blessed-all-read" data-blessed-all-read="1">${escapeHtml(PLAN_TEXT.allRead[L])}</span>`;
    else mark = `<button class="blessed-more blessed-mark" type="button" data-blessed-mark="${view.index}" data-read="0">${escapeHtml(PLAN_TEXT.markRead[L])}</button>`;
  }
  const note = extra.featured ? `<p class="blessed-featured" data-featured="${escapeHtml(extra.featured.id)}">${escapeHtml(extra.featured.note[L])}</p>` : '';
  const verses = view.verses.map(v => `<span class="blessed-verse"><sup class="blessed-num">${escapeHtml(L === 'bn' ? localizeDigits(v.ayah) : v.ayah)}</sup> ${escapeHtml(v.text)}</span>`).join(' ');
  return `${note}<p class="blessed-subject">${escapeHtml(view.subject)}</p><p class="blessed-tr" data-i18n-lock="1" lang="${L}">${verses}</p><p class="blessed-ref">${escapeHtml(view.full ? view.sectionRef : view.ref)}</p><div class="blessed-actions">${more}${full}${portion}${mark}</div>`;
}
function bindPassageButtons(root, view, rerender) {
  root.querySelector('[data-blessed-toggle]')?.addEventListener('click', () => {
    const same = blessedView.index === view.index;
    blessedView = { index: view.index, expanded: !(same && blessedView.expanded), full: false };
    rerender();
  });
  root.querySelector('[data-blessed-full]')?.addEventListener('click', () => {
    const same = blessedView.index === view.index;
    blessedView = { index: view.index, expanded: false, full: !(same && blessedView.full) };
    rerender();
  });
}
/* A/B: mark or unmark one passage for the Hijri year of today's reading day. */
function setPassageRead(index, read) {
  const ctx = readingContext(new Date());
  if (!ctx) return false;
  const done = setRead(undefined, ctx.hijri.year, index, read);
  if (done) renderReadingSettings(); // F: the Settings year line follows each mark at once (not only after a reload)
  return done;
}
/* Today's portion: the day's passages (a featured passage first, with its note). Each passage has its own
   Mark as read / Undo read; opening one only shows it. "X passages behind this year" opens the earlier
   unread passages of the plan, oldest first, with the same buttons (F). */
let portionOpen = -1;
let portionMode = 'today'; // 'today' | 'behind'
let behindIndices = [];
function openTodaysPortion() {
  const dialog = $('portionDialog');
  if (!dialog) return;
  portionOpen = -1;
  portionMode = 'today';
  renderTodaysPortion();
  if (!dialog.open) { if (dialog.showModal) dialog.showModal(); else dialog.hidden = false; }
}
function renderTodaysPortion() {
  const ctx = readingContext(new Date());
  const list = $('portionList');
  if (!ctx || !list) return;
  const { R, portion, store, hijri } = ctx;
  const L = lang();
  const bn = L === 'bn';
  $('portionClose')?.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  const behindNow = behindList(R.passages, store, { year: hijri.year, dayOfYear: ctx.dayOfYear, days: ctx.days });
  const nav = $('portionNav');
  let entries;
  if (portionMode === 'behind') {
    $('portionTitle').textContent = PLAN_TEXT.behindTitle[L];
    $('portionSummary').textContent = behindLine(behindNow.length, L);
    entries = behindIndices.map(index => ({ index, featured: null }));
    if (nav) { nav.hidden = false; nav.innerHTML = `<button class="blessed-more" type="button" data-portion-back="1">${escapeHtml(PLAN_TEXT.behindBack[L])}</button>`; }
  } else {
    $('portionTitle').textContent = TODAYS_PORTION[L];
    $('portionSummary').textContent = planProgressLine({ juz: ctx.juz, read: ctx.read, total: ctx.total }, L);
    entries = portion.items;
    if (nav) {
      nav.hidden = behindNow.length === 0;
      nav.innerHTML = behindNow.length ? `<button class="blessed-more blessed-behind" type="button" data-portion-behind="1">${escapeHtml(behindLine(behindNow.length, L))}</button>` : '';
    }
  }
  const items = [];
  for (const { index: i, featured } of entries) {
    const read = isRead(store, hijri.year, i);
    const opened = portionOpen === i;
    const view = presentPassage(R, i, L, { expanded: opened && blessedView.index === i && blessedView.expanded, full: opened && blessedView.index === i && blessedView.full });
    const note = featured ? `<span class="portion-featured" data-featured="${escapeHtml(featured.id)}">${escapeHtml(featured.note[L])}</span>` : '';
    const head = `<button class="portion-head" type="button" data-portion-open="${i}" aria-expanded="${opened}"><span class="portion-ref">${escapeHtml(view.ref)}</span><span class="portion-subject">${escapeHtml(view.subject)}</span>${read ? '' : `<span class="portion-unread">${bn ? 'অপঠিত' : 'Unread'}</span>`}</button>`;
    items.push(`<li class="portion-item${read ? ' is-read' : ' is-unread'}${opened ? ' is-open' : ''}${featured ? ' is-featured' : ''}" data-portion="${i}">${note}${head}<div class="portion-mark">${markButtonHtml(i, read)}</div>${opened ? `<div class="portion-body">${passageHtml(view, 'portion')}</div>` : ''}</li>`);
  }
  list.innerHTML = items.join('');
  const rerender = () => { const keep = list.scrollTop; renderTodaysPortion(); list.scrollTop = keep; if (currentPage === 'home') renderProgress(); };
  list.querySelectorAll('[data-portion-open]').forEach(button => button.addEventListener('click', () => {
    const i = Number(button.dataset.portionOpen);
    portionOpen = portionOpen === i ? -1 : i;
    rerender();
  }));
  list.querySelectorAll('[data-blessed-mark]').forEach(button => button.addEventListener('click', () => {
    setPassageRead(Number(button.dataset.blessedMark), button.dataset.read !== '1');
    rerender();
  }));
  nav?.querySelector('[data-portion-behind]')?.addEventListener('click', () => { behindIndices = behindNow; portionMode = 'behind'; portionOpen = -1; list.scrollTop = 0; renderTodaysPortion(); });
  nav?.querySelector('[data-portion-back]')?.addEventListener('click', () => { portionMode = 'today'; portionOpen = -1; list.scrollTop = 0; renderTodaysPortion(); });
  const body = list.querySelector('.portion-item.is-open');
  if (body) bindPassageButtons(body, presentPassage(R, portionOpen, L), () => { const keep = list.scrollTop; renderTodaysPortion(); list.scrollTop = keep; });
}
function renderReadingSettings() {
  const R = readingLoaded();
  const line = $('blessedMonthLine');
  if (line && R) {
    const ctx = readingContext(new Date());
    if (ctx) {
      const L = lang();
      const years = [...new Set([ctx.hijri.year, ...storedYears(ctx.store).filter(y => y < ctx.hijri.year)])];
      line.innerHTML = years.map(y => `<span class="blessed-year-line">${escapeHtml(yearLine(y, yearReadCount(ctx.store, y), L))}</span>`).join('<br>');
    }
  }
  if ($('blessedProgressToggle')) $('blessedProgressToggle').checked = state.blessedProgress !== false;
}

function renderProgress() {
  const day = progressDate(new Date());
  const { fardDone, standalone, seasonal, sunnah, nafl, flags, summary } = dayLayers(day);
  const key = dateKey(day);
  const previous = lastFigure.day === key ? lastFigure.flags : null;
  const changes = previous ? figureChanges(previous, flags) : { sweep: new Set(), closing: new Set() };
  const showText = state.showRewardText !== false;
  const rewardFade = summary.fardDisc && !!previous && !lastFigure.fardDisc;
  const figure = $('progressFigure');
  // v3.0.7 F: rebuilt only when the day or a ring's ticks change (it used to be rebuilt on every render, which made it jitter).
  const figKey = figureKey(key, flags, { showVerse: false, lang: lang() });
  if (figure.dataset.figKey !== figKey || !figure.firstElementChild) {
    figure.innerHTML = figureSvg(flags, { sweep: changes.sweep, closing: changes.closing, rewardFade, showVerse: false, lang: lang(), seasonalKeys: seasonal.map(event => event.key) });
    figure.dataset.figKey = figKey;
  }
  initPlateTips(figure);
  lastFigure = { day: key, flags, reward: summary.reward, fardDisc: summary.fardDisc };
  const core = $('progressCore');
  // The 5 is the count of Fard. When all five are done the Fard ring behind it closes into a blue disc and the digits stay white.
  const recognition = activeRecognition();
  const nCount = value => lang() === 'bn' ? localizeDigits(String(value)) : String(value);
  core.dataset.i18nLock = '1';
  const coreHtml = `<span class="core-done">${nCount(fardDone)}</span><span class="core-slash">/</span><span class="core-of">${nCount(5)}</span>`;
  if (core.getAttribute('data-core') !== coreHtml) {
    core.innerHTML = coreHtml;
    core.setAttribute('data-core', coreHtml);
  }
  core.classList.remove('is-recognition');
  core.hidden = false;
  const visual = $('progressVisual');
  visual.classList.toggle('all-done', summary.good);
  visual.classList.toggle('great-done', summary.great);
  visual.classList.toggle('disc-done', summary.fardDisc);
  visual.classList.toggle('has-seasonal', summary.hasSeasonal);
  visual.classList.toggle('is-phrase', !!recognition);
  const legendEl = document.querySelector('.progress-legend');
  if (legendEl) {
    const bnL = lang() === 'bn';
    const dL = v => (bnL ? localizeDigits(String(v)) : String(v));
    const Lc = summary.layers;
    const volDone = Lc.voluntary.done, volTot = Lc.voluntary.total || 5;
    const items = [
      '<span><i class="legend-dot fard" aria-hidden="true"></i> <b>' + dL(Lc.fard.done) + '/' + dL(Lc.fard.total || 5) + '</b> ' + (bnL ? 'ফরজ' : 'Fard') + '</span>',
      '<span><i class="legend-dot sunnah" aria-hidden="true"></i> <b>' + dL(Lc.sunnah.done) + '/' + dL(Lc.sunnah.total) + '</b> ' + (bnL ? 'সুন্নাত' : 'Sunnah') + '</span>',
      '<span><i class="legend-dot nafl" aria-hidden="true"></i> <b>' + dL(Lc.nafl.done) + '/' + dL(Lc.nafl.total) + '</b> ' + (bnL ? 'নফল' : 'Nafl') + '</span>',
      '<span><i class="legend-dot voluntary" aria-hidden="true"></i> <b>' + dL(volDone) + '/' + dL(volTot) + '</b> ' + (bnL ? 'ঐচ্ছিক' : 'Voluntary') + '</span>',
      '<span id="legendSeasonal"' + (summary.hasSeasonal ? '' : ' hidden') + '><i class="legend-dot seasonal" aria-hidden="true"></i> <b>' + dL(Lc.seasonal.done) + '/' + dL(Lc.seasonal.total) + '</b> ' + (bnL ? 'বিশেষ দিন' : 'Seasonal') + '</span>'
    ];
    legendEl.dataset.i18nLock = '1';
    const markup=items.join('');
    if (legendEl.dataset.rows !== markup) { legendEl.innerHTML=markup; legendEl.dataset.rows=markup; }
  }
  const bn = lang() === 'bn';
  const status = progressStatus(day, fardDone);
  const titleRefresh = lastHeadingRefresh;
  const line = conversationalLine(day);
  // The eyebrow already says Today's progress. The title is the time of day.
  // The line under it is the whole dictionary sentence, and a fresh one is chosen
  // each time the window is shown again.
  const plainTitle = timeAware(new Date(), bn).word;
  const titleCtx = { lang: lang(), dateKey: key, refresh: titleRefresh };
  const progressTitle = $('progressTitle');
  progressTitle.dataset.i18nLock = '1';
  progressTitle.textContent = summary.great ? praiseTitle('great', titleCtx) : summary.good ? praiseTitle('good', titleCtx) : status ? status.title : plainTitle;
  const statusEl = $('progressStatus');
  // Once Good/Great Job takes the title, a date headline moves into the line.
  const dateNote = status ? (summary.good ? status.title+' · ' : '')+status.detail : '';
  const statusText = [line?.text,dateNote].filter(Boolean).join(' ');
  statusEl.dataset.tier = status ? String(status.tier) : 'line';
  statusEl.dataset.key = status ? status.key : (line?.state || 'none');
  setProgressSentence(statusEl, statusText);
  statusEl.hidden = !statusEl.textContent;
  const n = value => bn ? localizeDigits(value) : value;
  const L = summary.layers;
  const seasonalText = summary.hasSeasonal
    ? (bn ? ` · বিশেষ দিনের নামাজ ${n(L.seasonal.done)}/${n(L.seasonal.total)}` : ` · date-specific ${L.seasonal.done}/${L.seasonal.total}`)
    : '';
  const volRak = voluntaryRakahTotal(day);
  const volText = volRak
    ? (bn ? `ঐচ্ছিক ${n(volRak)} রাকাত` : `Voluntary ${volRak} rak‘ahs`)
    : (bn ? 'ঐচ্ছিক এখনও নেই' : 'Voluntary none yet');
  const caption = summary.great
    ? (bn ? 'আজকের ফরজ, সুন্নাত, নফল ও সব নফল ইবাদত সম্পন্ন হয়েছে।' : 'All Fard, Sunnah, Nafl and every voluntary prayer for today are complete.')
    : bn
      ? `ফরজ ${n(fardDone)}/৫ · সুন্নাত ${n(sunnah.done)}/${n(sunnah.total)} · নফল ${n(nafl.done)}/${n(nafl.total)} · ${volText}${seasonalText}`
      : `Fard ${fardDone}/5 · Sunnah ${sunnah.done}/${sunnah.total} · Nafl ${nafl.done}/${nafl.total} · ${volText}${seasonalText}`;
  const captionEl = $('progressCaption');
  const extraNafl = otherNaflCount(dayRecord(day, false));
  const extraText = extraNafl
    ? (bn ? ` · অন্যান্য নফল ${n(extraNafl)} রাকাত` : ` · other nafl ${extraNafl} rak‘ahs`)
    : '';
  setProgressSentence(captionEl, `${caption}${extraText}`);
  const aria = bn
    ? `${captionEl.textContent}`
    : `${captionEl.textContent}`;
  visual.dataset.originalAriaLabel = aria;
  visual.setAttribute('aria-label', aria);
  void standalone; void seasonal;
  const reflectionChoice = chooseBlessedForNow(fardDone);
  const reflection = reflectionChoice && reflectionChoice.index != null && readingLoaded()
    ? presentPassage(readingLoaded(), reflectionChoice.index, lang(), { expanded: blessedView.index === reflectionChoice.index && blessedView.expanded, full: blessedView.index === reflectionChoice.index && blessedView.full })
    : null;
  const rewardBox = $('voluntaryReward');
  let showingReward = false;
  if (rewardBox) {
    // v4.1.0: one accent line under the progress line (thin bar, small crescent, theme accent; no box). It fades in
    // after Mark Complete, stays for the Reward seconds, fades out, then its space closes smoothly.
    const leaving = recognition ? null : leavingRecognition();
    const phrase = recognition || leaving;
    const text = phrase ? (phrase.text || phrase.meaning || '') : '';
    const kind = currentDaypart();
    const sig = text ? `${recognitionShow?.id || ''}|${lang()}|${text}|${kind}|${state.theme}` : '';
    if (rewardBox.dataset.sig !== sig) {
      rewardBox.innerHTML = text ? `<span class="reward-line-bar" aria-hidden="true"></span><svg class="reward-line-icon" viewBox="0 0 32 32" aria-hidden="true" role="img"><title>${escapeHtml(daypartLabel(kind,lang()))}</title>${daypartIconMarkup(kind,plateT?.dark,'reward')}</svg><p class="recog-mean reward-line-text">${escapeHtml(text)}</p>` : '';
      rewardBox.dataset.sig = sig;
    }
    // v4.1.0: the space is reserved — while the line shows (and the Blessed Reminder steps aside, as before) the
    // progress card keeps the height it had, so nothing below it jumps; the hold is released once the line is gone.
    const panel = rewardBox.closest('.progress-panel');
    if (panel) {
      if (text && !panel.dataset.rewardHold) { panel.style.minHeight = `${panel.offsetHeight}px`; panel.dataset.rewardHold = String(window.innerWidth); }
      else if (!text && panel.dataset.rewardHold) { panel.style.minHeight = ''; delete panel.dataset.rewardHold; }
      else if (text && panel.dataset.rewardHold !== String(window.innerWidth)) { panel.style.minHeight = ''; panel.dataset.rewardHold = String(window.innerWidth); }
    }
    rewardBox.hidden = !text;
    rewardBox.classList.toggle('is-leaving', !!leaving);
    rewardBox.classList.toggle('is-tight', !!(text && rewardFitCache.tight));
    // v4.1.0: check the real line after layout; if it is still cut (e.g. a font finished loading after the fit was measured),
    // measure again (at most twice per line)
    if (text) requestAnimationFrame(() => {
      const para = rewardBox.querySelector('.reward-line-text');
      if (rewardRecheck.sig !== sig) rewardRecheck = { sig, n: 0 };
      if (para && !rewardBox.hidden && para.scrollHeight > para.clientHeight + 1 && rewardRecheck.n < 2) { rewardRecheck.n++; rewardFitCache.key = ''; renderProgress(); }
    });
    rewardBox.dataset.kind = phrase && recognitionShow ? recognitionShow.key : '';
    showingReward = !!text;
  }
  const dailyNote = $('dailyNote');
  if (dailyNote) {
    dailyNote.hidden = showingReward;
    if (!reflection) {
      dailyNote.innerHTML = '';
    } else {
      const L = bn ? 'bn' : 'en';
      const featured = reflectionChoice.portion.items.find(item => item.index === reflectionChoice.index)?.featured || null;
      const html = `<div class="eyebrow">${escapeHtml(BLESSED_TITLE[L])}</div>${passageHtml(reflection, 'note', { featured, allRead: reflectionChoice.allRead, justRead: reflectionChoice.justRead })}${state.blessedProgress === false ? '' : `<p class="blessed-progress" data-blessed-progress="1">${escapeHtml(planProgressLine({ juz: reflectionChoice.juz, read: reflectionChoice.read, total: reflectionChoice.total }, L))}</p>`}`;
      if (dailyNote._markup===html && dailyNote.firstChild) return;
      dailyNote._markup=html;
      dailyNote.innerHTML=html;
      bindPassageButtons(dailyNote, reflection, () => renderProgress());
      dailyNote.querySelector('[data-blessed-portion]')?.addEventListener('click', openTodaysPortion);
      dailyNote.querySelector('[data-blessed-mark]')?.addEventListener('click', event => {
        const index = Number(event.currentTarget.dataset.blessedMark);
        if (!setPassageRead(index, true)) return;
        blessedJustRead = { index, until: Date.now() + 1200 };
        if (blessedMomentPick && blessedMomentPick.index === index) blessedMomentPick = null;
        renderProgress();
        window.setTimeout(() => { if (currentPage === 'home') renderProgress(); }, 1250);
      });
    }
  }
  translateRenderedText();
}

/* A prayer's parts in performance order (e.g. Dhuhr: 4 Sunnah before, Fard,
   2 Sunnah after, 2 Nafl): blue Fard, green Sunnah, yellow Nafl. Clickable only while that
   prayer's window is open, like the main tick; correctable by unticking. */
/* v3.0.5: tick chronology. The prayer's circles in card order (recorded + selected); an empty circle with a
   ticked circle after it is locked until the later ones are unticked. Returns a Map "layer:key" -> locked. */
function partOrderLocks(prayerKey, date, record = selectionView(date)) {
  const ordered = prayerParts(prayerKey).filter(part => !shiaMode() || part.layer === 'fard');
  const friday = prayerKey === 'dhuhr' && date.getDay() === 5;
  const flags = ordered.map(part => part.layer === 'fard'
    ? (friday ? !!fridayFardChoice(record) : !!record.fard?.[prayerKey])
    : !!record[part.layer]?.[part.slot.key]);
  const locks = orderLocks(flags);
  return new Map(ordered.map((part, i) => [part.layer === 'fard' ? 'fard' : `${part.layer}:${part.slot.key}`, locks[i]]));
}

function partsHtml(prayerKey, date, enabled, { includeFard = true } = {}) {
  const record = selectionView(date); // v3.0.4: recorded + selected
  const saved = dayRecord(date, false);
  const bn = lang() === 'bn';
  const L = bn ? 'bn' : 'en';
  const recovering = !!recoveryGrant('parts', prayerKey, dateKey(date)); // v3.0.7 G: a recovered prayer's parts tick in any order
  const order = recovering ? new Map() : partOrderLocks(prayerKey, date, record);
  const orderAttr = ' disabled aria-disabled="true" data-locked="true" data-order-locked="true"';
  // Ja'fari mode shows only the Fard (the Sunnah/Nafl here follow Hanafi rawatib).
  const parts = prayerParts(prayerKey).filter(part => (includeFard || part.layer !== 'fard') && (!shiaMode() || part.layer === 'fard'));
  const items = parts.map(part => {
    if (part.layer === 'fard') {
      if (prayerKey === 'dhuhr' && date.getDay() === 5) {
        const choice = fridayFardChoice(record);
        const shown = choice === 'dhuhr' ? 'dhuhr' : choice ? 'jumuah' : null;
        const timeLock = shownFridayFard(saved) ? lockTipFor('fard', prayerKey, date) : '';
        return FRIDAY_FARD_OPTIONS.map(opt => {
          const done = shown === opt.key;
          const exclusive = !!(shown && shown !== opt.key);
          const ordered = !shown && order.get('fard');
          const locked = !!(timeLock && done) || exclusive || ordered;
          const label = fridayFardOptionLabel(opt.key, L);
          const tip = exclusive
            ? (bn ? (shown === 'jumuah' ? 'যোহর বেছে নিতে আগে জুমা আনটিক করুন' : 'জুমা বেছে নিতে আগে যোহর আনটিক করুন')
              : (shown === 'jumuah' ? 'Untick Jumu’ah to choose Dhuhr instead' : 'Untick Dhuhr to choose Jumu’ah instead'))
            : (timeLock || label);
          const aria = exclusive ? tip : (bn ? `${label} সম্পন্ন হিসেবে চিহ্নিত করুন` : `Mark ${label} complete`);
          return `<button type="button" class="part-tick fard${done ? ' done' : ''}${locked ? ' is-locked' : ''}${exclusive ? ' is-exclusive' : ''}" data-sub-layer="fard" data-sub-key="${opt.key}" data-sub-prayer="${prayerKey}" data-sub-date="${dateKey(date)}" aria-pressed="${done}"${ordered && enabled ? orderAttr : locked ? ` aria-disabled="true" data-locked="true"` : ''} aria-label="${escapeHtml(aria)}" title="${escapeHtml(tip)}"${enabled ? '' : ' disabled'}><i aria-hidden="true">${done ? '✓' : ''}</i><span>${escapeHtml(keepCountWithWord(label))}</span>${timeLock && done ? lockMarkHtml(timeLock, true) : ''}</button>`;
        }).join('<span class="part-link" aria-hidden="true"></span>');
      }
      const done = !!record.fard?.[prayerKey];
      const lk = saved.fard?.[prayerKey] ? lockTipFor('fard', prayerKey, date) : '';
      const ordered = !done && order.get('fard');
      const label = fardPartLabel(prayerKey, date, L);
      const aria = bn ? `${slotName(prayerKey, date)} ফরজ সম্পন্ন হিসেবে চিহ্নিত করুন` : `Mark ${slotName(prayerKey, date)} Fard complete`;
      return `<button type="button" class="part-tick fard${done ? ' done' : ''}${lk ? ' is-locked' : ''}${ordered && enabled ? ' is-locked' : ''}" data-sub-layer="fard" data-sub-key="${prayerKey}" data-sub-prayer="${prayerKey}" data-sub-date="${dateKey(date)}" aria-pressed="${done}"${ordered && enabled ? orderAttr : lk ? ` aria-disabled="true" data-locked="true"` : ''} aria-label="${escapeHtml(aria)}" title="${escapeHtml(label)}"${enabled ? '' : ' disabled'}><i aria-hidden="true">${done ? '✓' : ''}</i><span>${escapeHtml(keepCountWithWord(label))}</span>${lk ? lockMarkHtml(lk, true) : ''}</button>`;
    }
    const { layer, slot } = part;
    const done = !!record[layer]?.[slot.key];
    const takeBack = recovering && Array.isArray(recoveryGrant('parts', prayerKey, dateKey(date))?.added) && recoveryGrant('parts', prayerKey, dateKey(date)).added.includes(`${layer}:${slot.key}`); // v3.0.8 item 5
    const lk = saved[layer]?.[slot.key] && !takeBack ? lockTipFor(layer, slot.key, date) : '';
    const ordered = !done && order.get(`${layer}:${slot.key}`);
    const label = slotShortLabel(slot, date, L);
    const full = slotLabel(slot, date, L);
    const kind = layer === 'sunnah' ? (bn ? 'সুন্নাত' : 'Sunnah') : (bn ? 'নফল' : 'Nafl');
    return `<button type="button" class="part-tick ${layer}${done ? ' done' : ''}${lk ? ' is-locked' : ''}${ordered && enabled ? ' is-locked' : ''}" data-sub-layer="${layer}" data-sub-key="${slot.key}" data-sub-prayer="${prayerKey}" data-sub-date="${dateKey(date)}" aria-pressed="${done}"${ordered && enabled ? orderAttr : lk ? ` aria-disabled="true" data-locked="true"` : ''} aria-label="${escapeHtml(`${slotName(prayerKey, date)} · ${kind}: ${full}`)}" title="${escapeHtml(`${kind}: ${full}`)}"${enabled ? '' : ' disabled'}><i aria-hidden="true">${done ? '✓' : ''}</i><span>${escapeHtml(keepCountWithWord(label))}</span>${lk ? lockMarkHtml(lk, true) : ''}</button>`;
  });
  if (!items.length) return '';
  return `<div class="prayer-parts${enabled ? '' : ' is-closed'}" role="group" aria-label="${bn ? 'সুন্নাত, ফরজ ও নফল' : 'Sunnah, Fard and Nafl'}">${items.join('<span class="part-link" aria-hidden="true"></span>')}</div>`;
}

/* Note on a Daily prayers card, by school (src/prayer-card-notes.js). The Sunnah/Nafl
   sub-ticks stay available on the "available right now" card of the open prayer,
   which is the only time they can be ticked anyway. */
function prayerNoteHtml(prayerKey) {
  const note = cardNote(prayerKey, lang(), shiaMode() ? 'jafari' : state.profile.school);
  if (!note) return '';
  return `<p class="prayer-note">${escapeHtml(note.text)} <span class="prayer-note-ref">${escapeHtml(note.ref)}</span></p>`;
}

/** Sound cues for a tick/untick on one layer of a prayer day. */
function playLayerSound(layer, ticked, before, after) {
  if (!state.sound || state.tickSound === false) return;
  const step = Math.max(1, after.summary.layers[layer]?.done || 1);
  const cues = soundCues({
    layer,
    ticked,
    step,
    ringClosed: ticked && !!after.summary.complete[layer] && !before.summary.complete[layer],
    dayComplete: ticked && after.summary.reward && !before.summary.reward
  });
  playCues(cues, state.tickStyle, window);
}

function applyFridayFard(record, choice) {
  record.fard ||= {};
  if (choice === 'jumuah') {
    record.fard.jumuah = true;
    delete record.fard.dhuhr;
    record.fridayFard = 'jumuah';
  } else if (choice === 'dhuhr') {
    record.fard.dhuhr = true;
    delete record.fard.jumuah;
    record.fridayFard = 'dhuhr';
  } else {
    delete record.fard.dhuhr;
    delete record.fard.jumuah;
    delete record.fridayFard;
  }
}

function shownFridayFard(record) {
  const choice = fridayFardChoice(record);
  return choice === 'dhuhr' ? 'dhuhr' : choice ? 'jumuah' : null;
}

function toggleFridayOrFard(key, prayerKey, dateText) {
  if (prayerKey === 'dhuhr') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText || '');
    if (match) {
      const eventDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      if (eventDate.getDay() === 5 && (key === 'jumuah' || key === 'dhuhr')) return toggleFridayFard(key, dateText);
    }
  }
  return togglePrayer('fard', prayerKey, dateText);
}

function toggleFridayFard(choice, dateText) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText || '');
  if (!match) return;
  const eventDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // v3.0.4 C: a recorded choice changes only from the Prayer record page (Undo).
  if (shownFridayFard(dayRecord(eventDate, false))) return;
  const shown = pendingDay(eventDate, false).fridayFard || null;
  if (shown && shown !== choice) return; // mutually exclusive: no sound
  const event = findRecordableEvent('fard', 'dhuhr', eventDate);
  const lock = event ? lockInstant(lockItem('fard', 'dhuhr'), lockContext(eventDate).events, lockContext(eventDate).nextFajr) : null;
  if (!event || !recordingOpen(event.start, event.end, lock && lock.at, new Date())) {
    showToast('This prayer event is not currently available.');
    render();
    return;
  }
  if (!shown && partOrderLocks('dhuhr', eventDate).get('fard')) return; // v3.0.5: a later circle is ticked
  const pend = pendingDay(eventDate);
  if (shown === choice) delete pend.fridayFard; else pend.fridayFard = choice;
  savePending();
  playSelectSound('fard', shown !== choice);
  render();
}

function toggleSubPrayer(layer, key, prayerKey, dateText) {
  if (layer === 'fard') return toggleFridayOrFard(key, prayerKey, dateText);
  const slot = findSlot(layer, key);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText || '');
  if (!slot || slot.prayer !== prayerKey || !match) return;
  const eventDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const saved = dayRecord(eventDate, false);
  const parent = findRecordableEvent('fard', prayerKey, eventDate);
  // v3.0.8 item 5: a recovered part is saved straight into the record
  if (parent && new Date() >= parent.end && recoveryGrant('parts', prayerKey, dateKey(eventDate)) && fardSlotDone(saved.fard, prayerKey, eventDate)
    && recoveredPartToggle(eventDate, prayerKey, layer, key, parent)) return;
  if (saved[layer]?.[key]) return; // v3.0.4 C: recorded parts change only from the Prayer record page
  // Sunnah before: until the Fard is recorded. Sunnah/Nafl after: once the Fard is selected or recorded.
  // On Friday, Jumu‘ah is that Fard. It is stored as fard.jumuah, not fard.dhuhr.
  const fardDone = slot.position === 'before'
    ? fardSlotDone(saved.fard, prayerKey, eventDate)
    : fardSlotDone(selectionView(eventDate).fard, prayerKey, eventDate);
  const partLock = parent ? lockInstant(lockItem(layer, key), lockContext(eventDate).events, lockContext(eventDate).nextFajr) : null;
  // v3.0.5: an empty circle with a later circle ticked stays locked; a selected circle can always be unticked
  // while its window is open (so unticking the Fard never strands a ticked Sunnah/Nafl after it).
  const unticking = !!pendingDay(eventDate, false)[layer]?.[key];
  const recovering = !!recoveryGrant('parts', prayerKey, dateKey(eventDate)) && !!saved.fard && fardSlotDone(saved.fard, prayerKey, eventDate); // v3.0.7 G
  if (!recovering && !unticking && partOrderLocks(prayerKey, eventDate).get(`${layer}:${key}`)) return;
  const open = recovering ? !!parent : unticking
    ? !!parent && partRecordable({ position: 'after', fardDone: true, start: parent.start, end: parent.end, now: new Date(), lockAt: partLock && partLock.at })
    : !!parent && partRecordable({ position: slot.position, fardDone, start: parent.start, end: parent.end, now: new Date(), lockAt: partLock && partLock.at });
  if (!parent || !open) {
    showToast('This prayer event is not currently available.');
    render();
    return;
  }
  const pend = pendingDay(eventDate);
  const target = pend[layer] || (pend[layer] = {});
  const on = !target[key];
  if (on) target[key] = true; else delete target[key];
  savePending();
  playSelectSound(layer, on, Object.keys(target).length);
  render();
}

function completionCount(record) {
  return ['fard', 'voluntary', 'sunnah', 'nafl', 'situational'].reduce((sum, layer) => sum + Object.keys(record[layer] || {}).length, 0);
}


function openWeeklyDay(dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText || '')) return;
  leaveClockPage(false);
  homeScrollTop = window.scrollY || 0;
  weeklyDetailDate = dateText;
  currentPage = 'weekly-day';
  $('homeView').hidden = true;
  $('countdownView').hidden = true;
  $('timeView').hidden = true;
  $('astroView').hidden = true;
  $('settingsView').hidden = true;
  $('weeklyDayView').hidden = false;
  $('prayerView').hidden = true;
  $('settingsToggle').hidden = false;
  paintNavButton();
  renderWeeklyDayView();
  window.scrollTo(0, 0);
}

function weeklyUndoButton(layer, key, date) {
  const locked = layer === 'prayer' ? prayerUndoLocked(key, date) : lockState(layer, key, date).locked;
  const tipLayer = layer === 'prayer' ? 'fard' : layer;
  const tip = locked ? lockTipFor(tipLayer, key, date) : '';
  return `<button class="square-button is-undo undo-corner" type="button" data-week-undo="${layer}" data-week-key="${escapeHtml(key)}" data-week-date="${dateKey(date)}"${locked ? ' disabled' : ''}${tip ? ` title="${escapeHtml(tip)}"` : ''}>${lang() === 'bn' ? 'নামাজ বাতিল' : 'Undo prayer'}</button>`;
}
/* v3.0.4 D1: the recorded parts of one Fard prayer ([layer, key] pairs: its Fard and every Sunnah/Nafl). */
function prayerRecordIds(prayerKey, date, record = dayRecord(date, false)) {
  const ids = [];
  if (fardSlotDone(record.fard, prayerKey, date)) ids.push(['fard', prayerKey]);
  for (const part of prayerParts(prayerKey)) if (part.layer !== 'fard' && record[part.layer]?.[part.slot.key]) ids.push([part.layer, part.slot.key]);
  return ids;
}
function prayerUndoLocked(prayerKey, date) {
  return prayerRecordIds(prayerKey, date).some(([layer, key]) => lockState(layer, key, date).locked);
}
/* v3.0.4 E: after an Undo, a prayer whose time has ended comes back under "Revise previous prayer"
   (until its record window closes); one whose time is still open simply returns to its normal card. */
function reopenAfterUndo(kind, key, date) {
  clearPendingEvent(kind, key, date);
  const event = findRecordableEvent(kind, key, date);
  if (event && new Date() >= event.end && reviseOpen(event)) pendingStore.reopened[`${dateKey(date)}|${kind}|${key}`] = true;
  savePending();
}

function undoWeeklyRecord(layer, key, dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText || '')) return;
  const date = new Date(`${dateText}T12:00:00`);
  const eventDate = startOfDay(date);
  if (layer === 'prayer') {
    // v3.0.4 D1: one Undo removes the whole prayer (its Sunnah, Fard and Nafl).
    if (prayerUndoLocked(key, date)) return;
    const record = dayRecord(date);
    for (const [partLayer, partKey] of prayerRecordIds(key, date, record)) {
      const id = `${partLayer}:${partKey}`;
      if (partLayer === 'fard' && key === 'dhuhr' && date.getDay() === 5) applyFridayFard(record, null); // either Friday choice comes back
      else if (record[partLayer]) delete record[partLayer][partKey];
      if (record.late) delete record.late[id];
      if (record.at) delete record.at[id];
      if (record.locked) delete record.locked[lockKey(partLayer, partKey)];
    }
    if (record.late && !Object.keys(record.late).length) delete record.late;
    if (record.closed) delete record.closed[`fard:${key}`];
    save();
    reopenAfterUndo('fard', key, eventDate);
    playUndoSound('fard');
    render();
    return;
  }
  if (lockState(layer, key, date).locked) return;
  const record = dayRecord(date);
  if (layer === 'situational') {
    if (record.situational) delete record.situational[key];
    if (record.situationalOccurrences) delete record.situationalOccurrences[key];
  } else if (record[layer]) delete record[layer][key];
  if (record.closed) delete record.closed[`${layer}:${key}`];
  if (record.rakahSets) delete record.rakahSets[key];
  if (record.late) { delete record.late[`${layer}:${key}`]; if (!Object.keys(record.late).length) delete record.late; }
  if (record.rakahs) delete record.rakahs[key];
  if (layer === 'voluntary' && key === 'duha') delete record.morning;
  if (layer === 'voluntary' && key === 'qiyam') delete record.qiyamPart; // v3.0.5
  if (record.at) delete record.at[`${layer}:${key}`];
  if (record.locked) delete record.locked[lockKey(layer, key)];
  save();
  if (layer === 'voluntary') reopenAfterUndo('voluntary', key, eventDate);
  playUndoSound(layerOf(layer, key));
  render();
}

function recordedRakahTotal(date) {
  const record = dayRecord(date, false);
  let total = 0;
  for (const prayer of FARD) {
    if (fardSlotDone(record.fard, prayer.key, date)) total += prayer.key === 'dhuhr' && date.getDay() === 5 ? (fridayFardRakahs(record) || 2) : (FARD_RAKAHS[prayer.key] || 0);
    for (const part of prayerParts(prayer.key)) {
      if (part.layer === 'fard' || !record[part.layer]?.[part.slot.key]) continue;
      const n = parseInt(part.slot.en, 10);
      if (n) total += n;
    }
  }
  for (const value of Object.values(record.rakahs || {})) total += Number(value) || 0;
  return total;
}

/* v3.0.2: a quiet note on a record saved after its time ended (v3.0.4: under Revise previous prayer). */
function lateNoteHtml(record, id) {
  if (!record.late?.[id]) return '';
  return ` <span class="late-note" data-late="${escapeHtml(id)}">· ${lang() === 'bn' ? 'সময়ের পরে রেকর্ড' : 'recorded after its time'}</span>`;
}

function renderWeeklyDayView() {
  const root = $('weeklyDayCards');
  if (!root || !weeklyDetailDate) return;
  const date = new Date(`${weeklyDetailDate}T12:00:00`);
  const record = dayRecord(date, false);
  const bn = lang() === 'bn';
  $('weeklyDayTitle').textContent = dayName(date);
  const cards = [];
  const recordedAt=id=>{
    const min=record.at?.[id]?.[1];
    if(!Number.isInteger(min)||min<0||min>=1440)return '';
    const d=new Date(date);d.setHours(Math.floor(min/60),min%60,0,0);
    return ' · '+(bn?'রেকর্ড':'Recorded')+' '+fmt(d);
  };
  // v3.0.4 D1: one card per Fard prayer with its Sunnah, Fard and Nafl, and one Undo for the whole prayer.
  for (const prayer of FARD) {
    const ids = prayerRecordIds(prayer.key, date, record);
    if (!ids.length) continue;
    const title = prayer.key === 'dhuhr' && date.getDay() === 5 && fridayFardChoice(record) === 'dhuhr' ? prayerName('dhuhr')
      : prayer.key === 'dhuhr' && date.getDay() === 5 ? prayerName('jumuah') : slotName(prayer.key, date);
    const prayerTime = getTimes(date)?.[prayer.key];
    const timeText = recordedAt('fard:'+prayer.key) || (prayerTime ? ` · ${escapeHtml(fmt(prayerTime))}` : '');
    const rows = prayerParts(prayer.key).map(part => {
      if (part.layer === 'fard') {
        if (!fardSlotDone(record.fard, prayer.key, date)) return '';
        return `<p class="weekly-part-line" data-part="fard:${prayer.key}">${bn?`${escapeHtml(fardPartLabel(prayer.key, date, 'bn'))} সম্পন্ন`:`${escapeHtml(fardPartLabel(prayer.key, date, 'en'))} completed`}${timeText}${lateNoteHtml(record, `fard:${prayer.key}`)}</p>`;
      }
      if (!record[part.layer]?.[part.slot.key]) return '';
      return `<p class="weekly-part-line" data-part="${part.layer}:${part.slot.key}">${escapeHtml(slotLabel(part.slot, date, bn?'bn':'en'))} · ${bn?'সম্পন্ন':'Completed'}${lateNoteHtml(record, `${part.layer}:${part.slot.key}`)}</p>`;
    }).join('');
    // The Sunnah evidence (rawatib) that the separate Sunnah cards carried before v3.0.4 is kept, once per prayer.
    const sunnahRef = prayerParts(prayer.key).filter(part => part.layer === 'sunnah' && record.sunnah?.[part.slot.key]).slice(0, 1)
      .map(part => referenceCardHtml(part.slot.key, title, 'weekly-part', { date, evidenceKey: part.layer === 'sunnah' ? 'rawatib' : prayer.key })).join('');
    cards.push(`<article class="page-card panel weekly-record-card weekly-prayer-card" data-week-prayer="${prayer.key}"><div class="eyebrow">${bn?'ফরজ':'OBLIGATORY PRAYER'}</div><h2>${escapeHtml(title)}</h2>${referenceCardHtml(prayer.key, title, 'weekly-fard', { date })}${sunnahRef}<div class="weekly-status">${rows}</div>${weeklyUndoButton('prayer', prayer.key, date)}</article>`); // v3.0.8 item 3: status lines at the bottom
  }
  const scheduledVoluntary = new Map(getVoluntaryEvents(date).map(event => [event.key, event]));
  // v3.0.5: the Qiyam al-Layl split is shown once, on the Qiyam card (or the first Tahajjud/Witr card without one).
  const nightKey = ['qiyam', 'tahajjud', 'witr'].find(key => record.voluntary?.qiyam ? key === 'qiyam' : record.voluntary?.[key]);
  for (const [key, value] of Object.entries(record.voluntary || {})) if (value) {
    const event = scheduledVoluntary.get(key);
    const count = Number(record.rakahs?.[key] || 0);
    const when = recordedAt('voluntary:'+key) || (event ? ` · ${escapeHtml(fmt(event.start))}–${escapeHtml(fmt(event.end))}` : '');
    const split = key === 'duha' ? morningSummary(record).map(line => '<p>' + escapeHtml(line) + '</p>').join('') : key === nightKey ? `<p class="qiyam-breakdown" data-record-split="${key}">${escapeHtml(qiyamBreakdownText(record, date))}</p>` : '';
    cards.push(`<article class="page-card panel weekly-record-card"><div class="eyebrow">${bn?'দৈনিক নফল':'DAILY VOLUNTARY PRAYER'}</div><h2>${escapeHtml(key === 'duha' ? recordedMorningName(record) : prayerName(key))}</h2>${referenceCardHtml(key, prayerName(key), 'weekly-voluntary', { date })}<div class="weekly-status"><p>${count ? (bn?`${localizeDigits(count)} রাকাত আদায়`:`${count} rak‘ahs performed`) : (bn?'সম্পন্ন':'Completed')}${when}${lateNoteHtml(record, `voluntary:${key}`)}</p>${split}</div>${weeklyUndoButton('voluntary', key, date)}</article>`);
  }
  for (const key of SITUATIONAL_KEYS) if (record.situational?.[key]) { const count = Number(record.rakahs?.[key] || 0); const occasions = Number(record.situationalOccurrences?.[key] ?? 1); cards.push(`<article class="page-card panel weekly-record-card"><div class="eyebrow">${bn?'পরিস্থিতিভিত্তিক সালাত':'SITUATIONAL PRAYER'}</div><h2>${escapeHtml(prayerName(key))}</h2>${referenceCardHtml(key, prayerName(key), 'weekly-situational', { date })}<div class="weekly-status"><p>${count ? `${bn ? localizeDigits(count) : count} ${bn?'রাকাত':'rak‘ahs'}` : (bn?'রাকাত প্রযোজ্য নয়':'No rak‘ahs')} · ${bn ? `${localizeDigits(occasions)} বার` : `${occasions} ${occasions === 1 ? 'occasion' : 'occasions'}`}</p></div>${weeklyUndoButton('situational', key, date)}</article>`); }
  const extraNafl = otherNaflCount(record);
  const entries = otherEntries(record);
  if (entries.length) cards.push(`<article class="page-card panel weekly-record-card other-record-card"><div class="eyebrow">${bn?'অন্যান্য নফল':'OTHER VOLUNTARY NAFL'}</div><h2>${bn?'অন্যান্য নফল নামাজ':'Other voluntary prayers'}</h2>${entries.map((entry, index) => otherEntryHtml(entry, index, date)).join('')}<div class="weekly-status"><p>${bn ? `${localizeDigits(extraNafl)} রাকাত নফল` : `${extraNafl} nafl rak‘ahs`}${lateNoteHtml(record, 'voluntary:other_nafl')}</p></div>${otherUndoButton(date, entries)}</article>`);
  const totalRak = recordedRakahTotal(date);
  const totalCard = `<article class="rakah-total-card"><span class="rakah-total-kicker">${dateKey(date) === dateKey(new Date()) ? (bn ? 'আজ মোট' : 'TODAY') : (bn ? 'এই দিনে মোট' : 'THIS DAY')}</span><strong class="rakah-total-num">${bn ? localizeDigits(totalRak) : totalRak}</strong><span class="rakah-total-label">${bn ? 'রাকাত রেকর্ড' : 'rak‘ahs recorded'}</span></article>`;
  root.innerHTML = `${totalCard}${cards.length ? cards.join('') : `<article class="page-card panel"><h2>${bn?'কোনো রেকর্ড নেই':'No recorded prayers'}</h2><p class="muted">${bn?'এই দিনের জন্য কোনো সম্পন্ন সালাত রেকর্ড করা হয়নি।':'No completed prayer records are stored for this day.'}</p></article>`}`;
  bindOtherEntries(root);
  root.querySelectorAll('[data-week-undo]').forEach(button => button.addEventListener('click', () => undoWeeklyRecord(button.dataset.weekUndo, button.dataset.weekKey, button.dataset.weekDate)));
}

/* Reference card for one prayer: the Qur'an verse or hadith is the focus (quote
   treatment with its reference line); rak'ahs and guidance sit below, quieter.
   The evidence set follows the school (src/prayer-evidence.js).
   referenceCardHtml outputs Qur'an first, then the school-specific hadith, then rak'ah guidance.
   On screen only the Qur'an is shown when a verse exists. Hadith is shown only when that prayer has no Qur'an. */
function shownEvidenceItems(key, date, forcedKey) {
  const bn = lang() === 'bn';
  const school = shiaMode() ? 'jafari' : state.profile.school;
  const evidenceKey = forcedKey || (key === 'dhuhr' && date?.getDay?.() === 5 ? 'jumuah' : key);
  const evidence = evidenceFor(evidenceKey, school, bn ? 'bn' : 'en');
  const items = evidence?.items || [];
  const quran = items.filter(item => item.kind === 'quran');
  return { evidence, items: quran.length ? quran : items.filter(item => item.kind === 'hadith') };
}

function leadEvidenceHtml(key, date, full=false) {
  const item = shownEvidenceItems(key, date).items[0];
  if (!item) return '';
  const words=item.text.split(' ');
  const preview=!full && words.length>23 ? words.slice(0,22).join(' ')+'…' : item.text;
  return `<p class="lead-evidence" data-i18n-lock="1" data-kind="${item.kind}"><q>${escapeHtml(preview)}</q> <cite>${escapeHtml(item.ref)}</cite></p>`;
}

function referenceCardHtml(key, titleText, suffix = '') {
  const options = arguments[3] || {};
  const bn = lang() === 'bn';
  const date = options.date instanceof Date ? options.date : selectedDate;
  const guidanceKey = options.guidanceKey || key;
  const evidenceKey = options.evidenceKey || (key === 'dhuhr' && date.getDay() === 5 ? 'jumuah' : key);
  const jumuah = evidenceKey === 'jumuah' || (guidanceKey === 'dhuhr' && date.getDay() === 5);
  const guidance = jumuah && guidanceKey === 'dhuhr' ? PRAYER_GUIDANCE.jumuah : PRAYER_GUIDANCE[guidanceKey];
  const { evidence, items:leading } = shownEvidenceItems(evidenceKey, date, evidenceKey);
  const items=['ishraq','duha'].includes(evidenceKey)?evidence?.items||[]:leading;
  if (!guidance && !evidence) return '';
  const quotes = items.map((item, n) => `<figure class="ref-quote${n ? ' ref-quote-minor' : ''}" data-kind="${item.kind}"><blockquote data-i18n-lock="1">${escapeHtml(item.text)}</blockquote><figcaption>${escapeHtml(item.ref)}</figcaption></figure>`).join('');
  const note = evidence?.note ? `<p class="ref-note">${escapeHtml(evidence.note)}</p>` : '';
  const guideText = guidance ? (bn ? guidance.guideBn : guidance.guide) : '';
  const showGuide = !!guidance && (!shiaMode() || !/Hanafi|mu’akkadah|হানাফি|মুয়াক্কাদা/.test(`${guidance.guide || ''} ${guidance.rakahs || ''}`));
  const rakahLine = guidance && !(shiaMode() && !showGuide) ? `<p class="ref-rakahs"><strong>${bn ? 'রাকাত' : 'Rak‘ahs'}:</strong> ${escapeHtml(bn ? guidance.bn : guidance.rakahs)}</p>` : '';
  const guide = showGuide && guideText ? `<p class="ref-guide">${escapeHtml(guideText)}</p>` : '';
  const below = rakahLine || guide ? `<div class="ref-practical">${rakahLine}${guide}</div>` : '';
  const titleHtml = `<h4 class="ref-title">${escapeHtml(titleText)}</h4>`;
  return `<article class="ref-card" id="description-${key}${suffix ? `-${suffix}` : ''}">${quotes}${titleHtml}${note}${below}</article>`;
}

let recordMode='week', recordCursor=null, recordPage=0;
function renderRecordPeriod(root,date,bn) {
  const key=dateKey(date), fmtN=n=>bn?localizeDigits(String(n)):String(n);
  const prefix=key.slice(0,({day:10,month:7,year:4,all:0})[recordMode]);
  const dates=Object.keys(state.history).filter(k=>k.startsWith(prefix)).sort().reverse();
  const entries=[];
  let total=0;
  for(const k of dates){
    const r=inspectRecord(state.history,k);
    const date=new Date(k+'T12:00:00');
    const fard=FARD.filter(p=>fardSlotDone(r.fard||{},p.key,date)).length;
    const any=fard || ['voluntary','nafl','sunnah','situational'].some(layer=>Object.values(r[layer]||{}).some(Boolean)) || otherNaflCount(r);
    if(!any)continue;
    total+=fard;
    entries.push([k,fard]);
  }
  const pages=Math.max(1,Math.ceil(entries.length/28));
  recordPage=Math.min(recordPage,pages-1);
  const rows=entries.slice(recordPage*28,recordPage*28+28).map(([k,fard])=>{
    const d=new Date(k+'T12:00:00'),layers=dayLayers(d);
    return `<button type="button" class="week-day" data-week-date="${k}"><strong>${fmtN(k)}</strong><span class="week-figure">${figureSvg(layers.flags,{mini:true,lang:lang(),seasonalKeys:layers.seasonalKeys})}</span><small>${fmtN(fard)} / ${fmtN(5)} ${bn?'ফরজ':'Fard'}</small></button>`;
  });
  root.innerHTML=`<div class="record-stats"><strong>${prefix?fmtN(prefix):bn?'সব সময়':'All time'}</strong><span>${bn?'রেকর্ড করা দিন':'Days recorded'} · ${fmtN(entries.length)}</span><span>${bn?'ফরজ':'Fard'} · ${fmtN(total)}</span></div>
    <div class="record-grid">${rows.join('')}</div>${pages>1?`<div class="record-paging"><button data-step="-1" ${recordPage===0?'disabled':''}>${bn?'নতুন':'Newer'}</button>${fmtN(recordPage+1)} / ${fmtN(pages)}<button data-step="1" ${recordPage===pages-1?'disabled':''}>${bn?'পুরোনো':'Older'}</button></div>`:''}`;
  for(const b of root.querySelectorAll('[data-week-date]'))b.onclick=()=>openWeeklyDay(b.dataset.weekDate);
  for(const b of root.querySelectorAll('[data-step]'))b.onclick=()=>{recordPage+=Number(b.dataset.step);renderWeeklyReview();root.scrollIntoView();};
}
function weeklyAnchor(now = new Date()) {
  return weekStart(now);
}

/* Weekly Prayer Progress: Saturday to Friday, full days, 5 Fard cells per day
   (35 per week) and a Nafl ring per day. Friday is highlighted and its
   midday cell reads Dhuhr/Jumu’ah. */
/* ---------- v8.1.0 H: compact Home Prayer Record ----------
   Heading left, one Prayer History button right, current week's statistics, and seven equal daily
   cards (Saturday to Friday) with the original progress rings. No period controls on the home page. */
function weekDayCardHtml({ date, layers, fardCount, naflCount, naflTotal, now, bn, L, selectedKey, interactive = true }) {
  const num = value => (bn ? localizeDigits(value) : String(value));
  const today = startOfDay(now);
  const isToday = dateKey(date) === dateKey(now);
  const future = date > today;
  const friday = date.getDay() === FRIDAY;
  const isSelected = selectedKey && dateKey(date) === selectedKey;
  const dayLocked = dayIsLocked(dateKey(date), dateKey(progressDate(now)), state.lockWatermark);
  const fardLabel = bn ? `${num(fardCount)}/৫ ফরজ` : `${fardCount}/5 Fard`;
  const naflLabel = bn ? `সুন্নাত ${num(layers.sunnah.done)}/${num(layers.sunnah.total)}, নফল ${num(layers.nafl.done)}/${num(layers.nafl.total)}, নফল ইবাদত ${num(naflCount)}/${num(naflTotal)}`
    : `Sunnah ${layers.sunnah.done}/${layers.sunnah.total}, Nafl ${layers.nafl.done}/${layers.nafl.total}, voluntary ${naflCount}/${naflTotal}`;
  const title = `${dayName(date)}${friday ? ` · ${FRIDAY_DHUHR_LABEL[L]}` : ''}\n${fardLabel} · ${naflLabel}`;
  return `<button type="button" class="week-day${dayLocked ? ' is-locked' : ''}${isToday ? ' today' : ''}${friday ? ' friday' : ''}${future ? ' future' : ''}${fardCount === 5 ? ' day-complete' : ''}${isSelected ? ' is-selected' : ''}" data-week-date="${dateKey(date)}" title="${escapeHtml(title)}" aria-label="${escapeHtml(`${dayName(date)}: ${fardLabel}, ${naflLabel}`)}"${future || !interactive ? ' disabled' : ''}>`
    + `<strong>${WEEK_DAY_LABELS[L][(date.getDay() + 1) % 7]}</strong>`
    + `<span class="week-date">${escapeHtml(civilFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short' }).format(date))}</span>`
    + `<span class="week-figure" aria-hidden="true">${figureSvg(layers.flags, { mini: true, lang: lang(), seasonalKeys: layers.seasonalKeys })}</span>`
    + `<small>${future ? '—' : `${num(fardCount)}/${num(5)} · ${num(naflCount)}/${num(naflTotal)}`}</small>`
    + `${friday ? `<em class="week-jumuah">${escapeHtml(FRIDAY_DHUHR_LABEL[L]).replace('/', '/<wbr>')}</em>` : ''}</button>`;
}
function weekDayList(anchor, now, bn, selectedKey = null, interactive = true) {
  const dates = sevenCycleDates(anchor);
  const fard = weeklyFardTally(dates, date => dayRecord(date, false));
  return fard.days.map(({ date, count }) => {
    const record = dayRecord(date, false);
    const events = getVoluntaryEvents(date);
    const naflCount = events.filter(event => voluntaryEventDone(record, event.key, date)).length;
    const layers = dayLayers(date);
    return weekDayCardHtml({ date, layers, fardCount: count, naflCount, naflTotal: events.length, now, bn, L: bn ? 'bn' : 'en', selectedKey, interactive });
  }).join('');
}
function renderWeeklyReview() {
  const root = $('weeklyReview');
  if (!root) return;
  const now = new Date();
  const anchor = weeklyAnchor(now);
  const bn = lang() === 'bn';
  const num = value => (bn ? localizeDigits(value) : String(value));
  $('recordTitle').textContent = bn ? 'নামাজের রেকর্ড' : 'Prayer Record';
  const btn = $('openPrayerHistory');
  if (btn) btn.setAttribute('aria-label', bn ? 'নামাজের ইতিহাস ক্যালেন্ডার খুলুন' : 'Open Prayer History calendar');
  const btnText = btn?.querySelector('span');
  if (btnText) btnText.textContent = bn ? 'নামাজের ইতিহাস' : 'Prayer History';
  const dates = sevenCycleDates(anchor);
  const fard = weeklyFardTally(dates, date => dayRecord(date, false));
  let naflTotal = 0, naflPossible = 0, sunnahTotal = 0, sunnahPossible = 0, linkedTotal = 0, linkedPossible = 0;
  for (const date of dates) {
    const record = dayRecord(date, false);
    const events = getVoluntaryEvents(date);
    naflTotal += events.filter(event => voluntaryEventDone(record, event.key, date)).length; naflPossible += events.length;
    const layers = dayLayers(date);
    sunnahTotal += layers.sunnah.done; sunnahPossible += layers.sunnah.total;
    linkedTotal += layers.nafl.done; linkedPossible += layers.nafl.total;
  }
  const fardPct = fard.possible ? Math.round(fard.done / fard.possible * 100) : 0;
  const naflPct = naflPossible ? Math.round(naflTotal / naflPossible * 100) : 0;
  const range = `${civilFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short' }).format(dates[0])} – ${civilFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short' }).format(dates[6])}`;
  const stat = (en, b, value, pct) => `<div><span>${bn ? b : en}</span><strong>${value}${pct != null ? ` <small>· ${num(pct)}%</small>` : ''}</strong></div>`;
  root.innerHTML = `<div class="week-summary">`
    + stat('WEEKLY FARD', 'সাপ্তাহিক ফরজ', `${num(fard.done)}/${num(fard.possible)}`, fardPct)
    + stat('WEEKLY SUNNAH', 'সাপ্তাহিক সুন্নাত', `${num(sunnahTotal)}/${num(sunnahPossible)}`)
    + stat('WEEKLY NAFL', 'সাপ্তাহিক নফল', `${num(linkedTotal)}/${num(linkedPossible)}`)
    + stat('VOLUNTARY EVENTS', 'নফল ইবাদত', `${num(naflTotal)}/${num(naflPossible)}`, naflPct)
    + `<div class="week-range"><span>${bn ? 'এই সপ্তাহ' : 'THIS WEEK'}</span><strong>${escapeHtml(range)}</strong></div></div>`
    + `<div class="week-constellation">${weekDayList(anchor, now, bn)}</div>`;
  root.querySelectorAll('[data-week-date]').forEach(button => button.addEventListener('click', () => openWeeklyDay(button.dataset.weekDate)));
}

/* ---------- v8.1.0 I: dedicated Prayer History calendar ----------
   Day / Week / Month / Year / All records over the same records store (src/record-store.js).
   Summaries are calculated on demand; no second copy of history is stored. */
const HISTORY_VIEWS = [['day', 'Day', 'দিন'], ['week', 'Week', 'সপ্তাহ'], ['month', 'Month', 'মাস'], ['year', 'Year', 'বছর'], ['all', 'All records', 'সব রেকর্ড']];
const HISTORY_FILTERS = [['fard', 'Fard', 'ফরজ'], ['sunnah', 'Sunnah', 'সুন্নাত'], ['nafl', 'Nafl', 'নফল'], ['voluntary', 'Voluntary', 'নফল ইবাদত']];
const historyFilters = { fard: true, sunnah: true, nafl: true, voluntary: true };
let historyMode = 'month', historyCursor = null, historyPage = 0;
const HIST_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HIST_MONTHS_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const HIST_DOW = { en: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], bn: ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র'] };
const histNum = (value, bn) => (bn ? localizeDigits(value) : String(value));
const histMonthLabel = (date, bn) => (bn ? HIST_MONTHS_BN : HIST_MONTHS)[date.getMonth()];
function histRecordedAt(date, id) {
  const min = dayRecord(date, false).at?.[id]?.[1];
  if (!Number.isInteger(min) || min < 0 || min >= 1440) return '';
  const d = new Date(date); d.setHours(Math.floor(min / 60), min % 60, 0, 0);
  return fmt(d);
}
function histHasAny(record, date) {
  return FARD.some(prayer => fardSlotDone(record.fard || {}, prayer.key, date)) ||
    ['voluntary', 'sunnah', 'nafl', 'situational'].some(layer => Object.values(record[layer] || {}).some(Boolean)) || otherNaflCount(record) > 0;
}
function histDayOverview(date) {
  const record = dayRecord(date, false);
  const layers = dayLayers(date);
  return { record, layers };
}
function histFardDone(record, date) {
  return FARD.filter(prayer => fardSlotDone(record.fard || {}, prayer.key, date)).length;
}
function histTimeAt(date, id, bn) {
  const t = histRecordedAt(date, id);
  return t ? `${bn ? 'রেকর্ড' : 'Recorded'} ${t}` : '';
}
function historyDayItems(date, bn) {
  const record = dayRecord(date, false);
  const layers = dayLayers(date);
  const items = [];
  const lateNote = id => (record.late?.[id] ? (bn ? 'সময়ের পরে রেকর্ড' : 'recorded after its time') : '');
  for (const prayer of FARD) {
    const title = prayer.key === 'dhuhr' && date.getDay() === 5 && fridayFardChoice(record) === 'dhuhr' ? prayerName('dhuhr')
      : prayer.key === 'dhuhr' && date.getDay() === 5 ? prayerName('jumuah') : slotName(prayer.key, date);
    const done = fardSlotDone(record.fard || {}, prayer.key, date);
    const time = getTimes(date)?.[prayer.key];
    const sub = [];
    if (done) {
      sub.push(bn ? 'সম্পন্ন' : 'Completed');
      const at = histTimeAt(date, 'fard:' + prayer.key, bn); if (at) sub.push(at);
      const late = lateNote('fard:' + prayer.key); if (late) sub.push(late);
    } else {
      sub.push(bn ? 'রেকর্ড হয়নি' : 'Not recorded');
      if (time) sub.push(`${bn ? 'সময়' : 'Time'} ${fmt(time)}`);
    }
    items.push({ layer: 'fard', key: prayer.key, done, title, sub: sub.join(' · ') });
    for (const part of prayerParts(prayer.key)) {
      if (part.layer === 'fard') continue;
      if (!record[part.layer]?.[part.slot.key]) continue;
      const label = slotLabel(part.slot, date, bn ? 'bn' : 'en');
      const at = histTimeAt(date, `${part.layer}:${part.slot.key}`, bn);
      const late = lateNote(`${part.layer}:${part.slot.key}`);
      items.push({ layer: part.layer, key: part.slot.key, done: true, title: `${title} · ${label}`, sub: [bn ? (part.layer === 'sunnah' ? 'সুন্নাত সম্পন্ন' : 'নফল সম্পন্ন') : (part.layer === 'sunnah' ? 'Sunnah completed' : 'Nafl completed'), at, late].filter(Boolean).join(' · ') });
    }
  }
  const scheduled = new Map(getVoluntaryEvents(date).map(event => [event.key, event]));
  for (const [key, value] of Object.entries(record.voluntary || {})) {
    if (!value) continue;
    const event = scheduled.get(key);
    const count = Number(record.rakahs?.[key] || 0);
    const sub = [count ? (bn ? `${localizeDigits(count)} রাকাত` : `${count} rak‘ahs`) : (bn ? 'সম্পন্ন' : 'Completed')];
    if (key === 'duha') { const lines = morningSummary(record); if (lines.length) sub.push(lines.join(' · ')); }
    if (key === 'qiyam') sub.push(qiyamBreakdownText(record, date));
    const at = histTimeAt(date, 'voluntary:' + key, bn) || (event ? `${bn ? 'সময়' : 'Time'} ${fmt(event.start)}` : '');
    if (at) sub.push(at);
    const late = lateNote('voluntary:' + key); if (late) sub.push(late);
    items.push({ layer: 'voluntary', key, done: true, title: key === 'duha' ? recordedMorningName(record) : prayerName(key), sub: sub.join(' · ') });
  }
  for (const key of SITUATIONAL_KEYS) {
    if (!record.situational?.[key]) continue;
    const count = Number(record.rakahs?.[key] || 0), occasions = Number(record.situationalOccurrences?.[key] ?? 1);
    items.push({ layer: 'voluntary', key, done: true, title: prayerName(key), sub: `${count ? `${histNum(count, bn)} ${bn ? 'রাকাত' : 'rak‘ahs'}` : (bn ? 'রাকাত প্রযোজ্য নয়' : 'No rak‘ahs')} · ${bn ? `${histNum(occasions, bn)} বার` : `${occasions} ${occasions === 1 ? 'occasion' : 'occasions'}`}` });
  }
  const entries = otherEntries(record);
  if (entries.length || otherNaflCount(record)) {
    const total = otherNaflCount(record);
    entries.forEach(entry => items.push({ layer: 'voluntary', key: 'other_nafl', done: true, title: bn ? 'অন্যান্য নফল নামাজ' : 'Other voluntary prayers', sub: `${entry.at ? fmt(new Date(entry.at)) : (bn ? 'আগে সংরক্ষিত' : 'Saved earlier')} · ${bn ? `${localizeDigits(entry.rakahs)} রাকাত` : `${entry.rakahs} rak‘ahs`}` }));
    if (!entries.length) items.push({ layer: 'voluntary', key: 'other_nafl', done: true, title: bn ? 'অন্যান্য নফল নামাজ' : 'Other voluntary prayers', sub: bn ? `${localizeDigits(total)} রাকাত` : `${total} rak‘ahs` });
  }
  return { record, layers, items };
}
function historyStats(dates, now, bn) {
  const today = startOfDay(now);
  let fard = 0, fardPossible = 0, sunnah = 0, sunnahPossible = 0, nafl = 0, naflPossible = 0, vol = 0, volPossible = 0, days = 0, recordedDays = 0;
  for (const date of dates) {
    if (date > today) continue;
    days++;
    const { record, layers } = histDayOverview(date);
    fard += histFardDone(record, date); fardPossible += 5;
    if (layers.sunnah) { sunnah += layers.sunnah.done; sunnahPossible += layers.sunnah.total; }
    if (layers.nafl) { nafl += layers.nafl.done; naflPossible += layers.nafl.total; }
    vol += layers.voluntaryDone; volPossible += layers.totalVoluntary;
    if (histHasAny(record, date)) recordedDays++;
  }
  return { fard, fardPossible, sunnah, sunnahPossible, nafl, naflPossible, vol, volPossible, days, recordedDays };
}
function historyStatsHtml(stats, bn) {
  const item = (key, en, b, done, possible) => `<div class="hist-stat${historyFilters[key] ? '' : ' is-off'}" data-hist-stat="${key}"><span>${bn ? b : en}</span><strong>${histNum(done, bn)}/${histNum(possible, bn)}</strong></div>`;
  return item('fard', 'FARD', 'ফরজ', stats.fard, stats.fardPossible)
    + item('sunnah', 'SUNNAH', 'সুন্নাত', stats.sunnah, stats.sunnahPossible)
    + item('nafl', 'NAFL', 'নফল', stats.nafl, stats.naflPossible)
    + item('voluntary', 'VOLUNTARY', 'নফল ইবাদত', stats.vol, stats.volPossible)
    + `<div class="hist-stat"><span>${bn ? 'রেকর্ডকৃত দিন' : 'DAYS RECORDED'}</span><strong>${histNum(stats.recordedDays, bn)}/${histNum(stats.days, bn)}</strong></div>`;
}
function histHijriShort(date, bn) {
  const h = hijriParts(date);
  return h ? `${histNum(h.day, bn)} ${hijriMonthName(h.month, bn)}` : '';
}
function histHijriFull(date, bn) {
  const h = hijriParts(date);
  return h ? hijriDateText(h, bn) : '';
}
function histHijriMonthYear(date, bn) {
  const h = hijriParts(date);
  return h ? `${hijriMonthName(h.month, bn)} ${histNum(h.year, bn)} ${bn ? 'হিজরি' : 'AH'}` : '';
}
function histPeriodDates(mode, cursor, now) {
  const today = startOfDay(now);
  if (mode === 'day') return [startOfDay(cursor)];
  if (mode === 'week') return sevenCycleDates(weekStart(cursor));
  if (mode === 'month') {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1), out = [];
    for (let d = new Date(first); d.getMonth() === first.getMonth(); d = addDays(d, 1)) out.push(d);
    return out;
  }
  if (mode === 'year') {
    const out = [];
    for (let m = 0; m < 12; m++) { const first = new Date(cursor.getFullYear(), m, 1); for (let d = new Date(first); d.getMonth() === m; d = addDays(d, 1)) out.push(d); }
    return out;
  }
  void today;
  return [];
}
function histAllDates(now) {
  const today = startOfDay(now);
  return Object.keys(state.history || {}).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).map(k => new Date(k + 'T12:00:00')).filter(d => d <= today).sort((a, b) => a - b);
}
function historyDayCellHtml(date, now, bn, selectedKey, withRing) {
  const today = startOfDay(now);
  const key = dateKey(date);
  const future = date > today;
  const isToday = key === dateKey(now);
  const isSelected = key === selectedKey;
  const layers = dayLayers(date);
  const fardDone = histFardDone(layers.record, date);
  const any = fardDone || layers.sunnah?.done || layers.nafl?.done || layers.voluntaryDone || histHasAny(layers.record, date);
  const complete = layers.flags.fard.every(Boolean);
  const h = hijriParts(date);
  const classes = ['hist-cell', isToday ? 'today' : '', isSelected ? 'is-selected' : '', future ? 'future' : '', complete ? 'is-complete' : any ? 'is-partial' : 'is-empty'].filter(Boolean).join(' ');
  const label = `${dayName(date)} · ${histHijriShort(date, bn)} · ${bn ? `${histNum(fardDone, bn)}/৫ ফরজ` : `${fardDone}/5 Fard`}`;
  return `<button type="button" class="${classes}" data-hist-day="${key}" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}"${future ? ' disabled' : ''}>`
    + `<span class="hist-cell-top"><strong>${histNum(date.getDate(), bn)}</strong><span class="hist-cell-hijri">${h ? histNum(h.day, bn) : ''}</span></span>`
    + (withRing ? `<span class="hist-cell-ring" aria-hidden="true">${future ? '' : figureSvg(layers.flags, { mini: true, lang: lang(), seasonalKeys: layers.seasonalKeys })}</span>` : `<span class="hist-cell-bar" aria-hidden="true"><i style="width:${Math.round(fardDone / 5 * 100)}%"></i></span>`)
    + `</button>`;
}
function historyDayView(cursor, now, bn) {
  const date = startOfDay(cursor);
  const key = dateKey(date);
  const today = startOfDay(now);
  const future = date > today;
  const { record, layers, items } = historyDayItems(date, bn);
  const shown = items.filter(item => historyFilters[item.layer]);
  const fardDone = histFardDone(record, date);
  const num = value => histNum(value, bn);
  const late = shown.length ? `<ul class="hist-items">${shown.map(item => `<li class="hist-item layer-${item.layer}${item.done ? '' : ' is-missing'}"><i aria-hidden="true"></i><div><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.sub)}</span></div></li>`).join('')}</ul>`
    : `<p class="muted hist-empty">${bn ? 'নির্বাচিত ফিল্টারে এই দিনের কোনো রেকর্ড নেই।' : 'No records for the selected filters on this day.'}</p>`;
  const ring = figureSvg(layers.flags, { lang: lang(), seasonalKeys: layers.seasonalKeys });
  return `<div class="hist-day-head"><div><h2>${escapeHtml(dayName(date))}</h2><p class="hist-hijri">${escapeHtml(histHijriFull(date, bn))}</p></div><button class="secondary-button" type="button" id="histOpenFull" data-hist-day="${key}">${bn ? 'পূর্ণ দিনের রেকর্ড খুলুন' : 'Open full day record'}</button></div>`
    + `${future ? `<p class="muted hist-empty">${bn ? 'ভবিষ্যতের তারিখে কোনো নামাজ রেকর্ড থাকে না।' : 'Future dates have no prayer records.'}</p>` : ''}`
    + `<div class="hist-day-grid"><div class="hist-day-ring"><span class="hist-ring-figure" aria-hidden="true">${ring}</span><div class="hist-ring-legend">`
    + `${historyFilters.fard ? `<span data-layer="fard">${bn ? 'ফরজ' : 'Fard'} <b>${num(fardDone)}/৫</b></span>` : ''}`
    + `${historyFilters.sunnah && layers.sunnah.total ? `<span data-layer="sunnah">${bn ? 'সুন্নাত' : 'Sunnah'} <b>${num(layers.sunnah.done)}/${num(layers.sunnah.total)}</b></span>` : ''}`
    + `${historyFilters.nafl && layers.nafl.total ? `<span data-layer="nafl">${bn ? 'নফল' : 'Nafl'} <b>${num(layers.nafl.done)}/${num(layers.nafl.total)}</b></span>` : ''}`
    + `${historyFilters.voluntary && layers.totalVoluntary ? `<span data-layer="voluntary">${bn ? 'নফল ইবাদত' : 'Voluntary'} <b>${num(layers.voluntaryDone)}/${num(layers.totalVoluntary)}</b></span>` : ''}`
    + `</div></div><div class="hist-day-details">${late}</div></div>`;
}
function historyWeekView(cursor, now, bn) {
  const dates = sevenCycleDates(weekStart(cursor));
  const from = dates[0], to = dates[6];
  const rng = `${histNum(from.getDate(), bn)} ${histMonthLabel(from, bn)} – ${histNum(to.getDate(), bn)} ${histMonthLabel(to, bn)} ${histNum(to.getFullYear(), bn)}`;
  const stats = historyStats(dates, now, bn);
  const selectedKey = dateKey(startOfDay(cursor));
  return `<div class="hist-week-range">${escapeHtml(rng)}</div><div class="week-constellation hist-week-grid">${weekDayList(weekStart(cursor), now, bn, selectedKey, true)}</div>`
    + `<p class="hist-hint">${bn ? 'কোনো দিনে ক্লিক করলে সেই দিনের বিস্তারিত রেকর্ড খোলে।' : 'Select a day to open its detailed record.'} · ${bn ? 'ফরজ' : 'Fard'} ${histNum(stats.fard, bn)}/${histNum(stats.fardPossible, bn)}</p>`;
}
function historyMonthView(cursor, now, bn) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const days = histPeriodDates('month', first, now);
  const today = startOfDay(now);
  const selectedKey = dateKey(startOfDay(cursor));
  const lead = (first.getDay() + 1) % 7; // Saturday-first week
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<span class="hist-cell is-blank" aria-hidden="true"></span>');
  for (const date of days) cells.push(historyDayCellHtml(date, now, bn, selectedKey, true));
  const tail = (7 - ((lead + days.length) % 7)) % 7;
  for (let i = 0; i < tail; i++) cells.push('<span class="hist-cell is-blank" aria-hidden="true"></span>');
  const hFirst = hijriParts(days[0]), hLast = hijriParts(days[days.length - 1]);
  const hijriRange = hFirst && hLast ? (hFirst.month === hLast.month && hFirst.year === hLast.year ? `${hijriMonthName(hFirst.month, bn)} ${histNum(hFirst.year, bn)} ${bn ? 'হিজরি' : 'AH'}` : `${hijriMonthName(hFirst.month, bn)} – ${hijriMonthName(hLast.month, bn)} ${histNum(hLast.year, bn)} ${bn ? 'হিজরি' : 'AH'}`) : '';
  const head = HIST_DOW[bn ? 'bn' : 'en'].map(d => `<span>${d}</span>`).join('');
  void today;
  return `<div class="hist-period-sub">${escapeHtml(hijriRange)}</div><div class="hist-calendar" role="grid" aria-label="${escapeHtml(`${histMonthLabel(first, bn)} ${histNum(first.getFullYear(), bn)}`)}"><div class="hist-cal-head" role="row">${head}</div><div class="hist-cal-grid" role="rowgroup">${cells.join('')}</div></div>`
    + `<div class="hist-legend"><span class="hist-key is-complete"><i></i>${bn ? 'পাঁচ ওয়াক্ত পূর্ণ' : 'All five Fard'}</span><span class="hist-key is-partial"><i></i>${bn ? 'আংশিক' : 'Partial'}</span><span class="hist-key is-empty"><i></i>${bn ? 'রেকর্ড নেই' : 'No record'}</span><span class="hist-key today"><i></i>${bn ? 'আজ' : 'Today'}</span><span class="hist-key future"><i></i>${bn ? 'ভবিষ্যৎ' : 'Future'}</span></div>`;
}
function historyYearView(cursor, now, bn) {
  const year = cursor.getFullYear();
  const today = startOfDay(now);
  const selectedKey = dateKey(startOfDay(cursor));
  const months = [];
  for (let m = 0; m < 12; m++) {
    const first = new Date(year, m, 1);
    const days = histPeriodDates('month', first, now);
    const futureMonth = first > today;
    const stats = historyStats(days, now, bn);
    const lead = (first.getDay() + 1) % 7;
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="hist-mini-cell is-blank" aria-hidden="true"></span>');
    for (const date of days) {
      const key = dateKey(date), future = date > today, layers = dayLayers(date);
      const fardDone = histFardDone(layers.record, date);
      const any = histHasAny(layers.record, date);
      const cls = ['hist-mini-cell', key === dateKey(now) ? 'today' : '', key === selectedKey ? 'is-selected' : '', future ? 'future' : '', fardDone === 5 ? 'is-complete' : any ? 'is-partial' : ''].filter(Boolean).join(' ');
      const h = hijriParts(date);
      const label = `${dayName(date)} · ${h ? histNum(h.day, bn) + ' ' + hijriMonthName(h.month, bn) : ''} · ${histNum(fardDone, bn)}/৫ ${bn ? 'ফরজ' : 'Fard'}`;
      cells.push(`<button type="button" class="${cls}" data-hist-day="${key}" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}"${future ? ' disabled' : ''}>${histNum(date.getDate(), bn)}</button>`);
    }
    months.push(`<section class="hist-month${m === cursor.getMonth() ? ' is-current' : ''}${futureMonth ? ' is-future' : ''}"><header><button type="button" class="hist-month-open" data-hist-month="${m}"${futureMonth ? ' disabled' : ''}>${histMonthLabel(first, bn)}</button><span>${bn ? `${histNum(stats.recordedDays, bn)} দিন` : `${stats.recordedDays} days`} · ${bn ? 'ফরজ' : 'Fard'} ${histNum(stats.fard, bn)}/${histNum(stats.fardPossible, bn)}</span></header><div class="hist-mini-grid">${cells.join('')}</div></section>`);
  }
  return `<div class="hist-year-grid">${months.join('')}</div>`;
}
function historyAllView(now, bn) {
  const all = histAllDates(now).reverse();
  const dates = histPeriodDates('all', now, now);
  void dates;
  const entries = all.map(date => {
    const record = dayRecord(date, false), layers = dayLayers(date);
    return { date, fardDone: histFardDone(record, date), any: histHasAny(record, date), layers };
  }).filter(entry => entry.any);
  const perPage = 28, pages = Math.max(1, Math.ceil(entries.length / perPage));
  historyPage = Math.min(Math.max(0, historyPage), pages - 1);
  const rows = entries.slice(historyPage * perPage, historyPage * perPage + perPage).map(entry => {
    const { date, fardDone, layers } = entry;
    const h = hijriParts(date);
    const hijri = h ? hijriDateText(h, bn) : '';
    return `<button type="button" class="hist-all-row" data-hist-day="${dateKey(date)}" aria-label="${escapeHtml(`${dayName(date)}: ${fardDone}/5`)}"><span class="hist-all-date"><strong>${escapeHtml(dayName(date))}</strong><small>${escapeHtml(hijri)}</small></span><span class="hist-all-ring" aria-hidden="true">${figureSvg(layers.flags, { mini: true, lang: lang(), seasonalKeys: layers.seasonalKeys })}</span><span class="hist-all-count">${bn ? `ফরজ ${histNum(fardDone, bn)}/৫` : `Fard ${fardDone}/5`}</span></button>`;
  }).join('');
  const pager = pages > 1 ? `<div class="record-paging hist-paging"><button type="button" data-hist-step="-1"${historyPage === 0 ? ' disabled' : ''}>${bn ? 'নতুন' : 'Newer'}</button><span>${histNum(historyPage + 1, bn)} / ${histNum(pages, bn)}</span><button type="button" data-hist-step="1"${historyPage === pages - 1 ? ' disabled' : ''}>${bn ? 'পুরোনো' : 'Older'}</button></div>` : '';
  return entries.length ? `<div class="hist-all-head"><span>${bn ? 'সর্বমোট রেকর্ডকৃত দিন' : 'Recorded days'}: <b>${histNum(entries.length, bn)}</b></span></div><div class="hist-all-list">${rows}</div>${pager}`
    : `<p class="muted hist-empty">${bn ? 'এখনো কোনো নামাজের রেকর্ড নেই।' : 'No prayer records yet.'}</p>`;
}
function renderHistory() {
  const root = $('historyBody');
  if (!root || !$('historyView')) return;
  const now = new Date();
  const bn = lang() === 'bn';
  const today = startOfDay(now);
  if (!historyCursor) historyCursor = new Date(today);
  let cursor = startOfDay(historyCursor);
  if (historyMode === 'month' || historyMode === 'year') cursor = new Date(cursor.getFullYear(), cursor.getMonth(), Math.min(cursor.getDate(), 28));
  let period = '', sub = '', dates = [], atCurrent = false;
  const L = bn ? 'bn' : 'en';
  if (historyMode === 'day') {
    period = dayName(cursor); sub = histHijriFull(cursor, bn); dates = [cursor];
    atCurrent = dateKey(cursor) >= dateKey(today);
  } else if (historyMode === 'week') {
    dates = sevenCycleDates(weekStart(cursor));
    period = `${histNum(dates[0].getDate(), bn)} ${histMonthLabel(dates[0], bn)} – ${histNum(dates[6].getDate(), bn)} ${histMonthLabel(dates[6], bn)} ${histNum(dates[6].getFullYear(), bn)}`;
    const hs = hijriParts(dates[0]), he = hijriParts(dates[6]);
    sub = hs && he ? (hs.month === he.month ? `${hijriMonthName(hs.month, bn)} ${histNum(he.year, bn)}` : `${hijriMonthName(hs.month, bn)} – ${hijriMonthName(he.month, bn)} ${histNum(he.year, bn)}`) + ` ${bn ? 'হিজরি' : 'AH'}` : '';
    atCurrent = dateKey(weekStart(cursor)) >= dateKey(weekStart(now));
  } else if (historyMode === 'month') {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    dates = histPeriodDates('month', first, now);
    period = `${histMonthLabel(first, bn)} ${histNum(first.getFullYear(), bn)}`;
    sub = histHijriMonthRange(dates, bn);
    atCurrent = first.getFullYear() === now.getFullYear() && first.getMonth() === now.getMonth() ? true : first > now;
  } else if (historyMode === 'year') {
    const first = new Date(cursor.getFullYear(), 0, 1);
    dates = histPeriodDates('year', first, now);
    period = histNum(first.getFullYear(), bn);
    const h1 = hijriParts(dates[0]), h2 = hijriParts(dates[dates.length - 1]);
    sub = h1 && h2 ? `${hijriMonthName(h1.month, bn)} ${histNum(h1.year, bn)} – ${hijriMonthName(h2.month, bn)} ${histNum(h2.year, bn)} ${bn ? 'হিজরি' : 'AH'}` : '';
    atCurrent = first.getFullYear() >= now.getFullYear();
  } else {
    dates = histAllDates(now);
    period = bn ? 'সব রেকর্ড' : 'All records';
    sub = bn ? 'প্রথম রেকর্ড থেকে আজ পর্যন্ত' : 'From the first record to today';
    atCurrent = true;
  }
  $('historyTitle').textContent = bn ? 'নামাজের ইতিহাস' : 'Prayer History';
  const eyebrow = $('historyEyebrow'); if (eyebrow) eyebrow.textContent = bn ? 'নামাজের রেকর্ড' : 'PRAYER RECORD';
  const subEl = $('historySubtitle'); if (subEl) subEl.textContent = bn ? 'দিন, সপ্তাহ, মাস, বছর ও সব রেকর্ড — তারিখ, হিজরি ও সম্পন্নতার সূচকসহ।' : 'Day, week, month, year and all records — with dates, Hijri dates and completion indicators.';
  const tabs = $('historyViews');
  if (tabs) tabs.innerHTML = HISTORY_VIEWS.map(([key, en, b]) => `<button type="button" role="tab" class="hist-tab${historyMode === key ? ' is-active' : ''}" data-hist-view="${key}" aria-selected="${historyMode === key}">${bn ? b : en}</button>`).join('');
  const filters = $('historyFilters');
  if (filters) filters.innerHTML = HISTORY_FILTERS.map(([key, en, b]) => `<button type="button" class="hist-filter is-${key}${historyFilters[key] ? ' is-on' : ''}" data-hist-filter="${key}" aria-pressed="${historyFilters[key]}"><i aria-hidden="true"></i>${bn ? b : en}</button>`).join('');
  const filtersWrap = $('historyFiltersWrap'); if (filtersWrap) filtersWrap.hidden = historyMode === 'all' && false;
  const periodEl = $('historyPeriod');
  if (periodEl) periodEl.innerHTML = `<strong>${escapeHtml(period)}</strong>${sub ? `<span>${escapeHtml(sub)}</span>` : ''}`;
  const prev = $('historyPrev'), next = $('historyNext'), todayBtn = $('historyToday'), pick = $('historyPick');
  if (prev) { prev.hidden = historyMode === 'all'; prev.disabled = historyMode === 'all'; }
  if (next) { next.hidden = historyMode === 'all'; next.disabled = historyMode === 'all' || atCurrent; }
  if (todayBtn) { todayBtn.hidden = historyMode === 'all'; todayBtn.textContent = bn ? 'আজ' : 'Today'; }
  if (pick) { pick.max = dateKey(now); pick.value = dateKey(cursor); pick.setAttribute('aria-label', bn ? 'তারিখ নির্বাচন করুন' : 'Choose a date'); }
  const pickLabel = $('historyPickLabel'); if (pickLabel) pickLabel.textContent = bn ? 'তারিখ' : 'Date';
  const stats = historyStats(dates, now, bn);
  const statsEl = $('historyStats');
  if (statsEl) statsEl.innerHTML = historyStatsHtml(stats, bn);
  let body = '';
  if (historyMode === 'day') body = historyDayView(cursor, now, bn);
  else if (historyMode === 'week') body = historyWeekView(cursor, now, bn);
  else if (historyMode === 'month') body = historyMonthView(cursor, now, bn);
  else if (historyMode === 'year') body = historyYearView(cursor, now, bn);
  else body = historyAllView(now, bn);
  root.innerHTML = body;
  // Wiring
  tabs?.querySelectorAll('[data-hist-view]').forEach(button => button.addEventListener('click', () => { historyMode = button.dataset.histView; historyPage = 0; renderHistory(); }));
  filters?.querySelectorAll('[data-hist-filter]').forEach(button => button.addEventListener('click', () => { const key = button.dataset.histFilter; historyFilters[key] = !historyFilters[key]; renderHistory(); }));
  $('historyPrev').onclick = () => histMove(-1);
  $('historyNext').onclick = () => histMove(1);
  $('historyToday').onclick = () => { historyCursor = startOfDay(new Date()); historyPage = 0; renderHistory(); };
  $('historyPick').onchange = event => { const value = event.target.value; if (/^\d{4}-\d{2}-\d{2}$/.test(value)) { historyCursor = new Date(value + 'T12:00:00'); historyPage = 0; renderHistory(); } };
  root.querySelectorAll('[data-hist-day]').forEach(el => el.addEventListener('click', event => {
    event.stopPropagation();
    const key = el.dataset.histDay;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key || '')) return;
    if (el.id === 'histOpenFull') { openWeeklyDay(key); return; }
    historyCursor = new Date(key + 'T12:00:00');
    historyMode = 'day'; historyPage = 0; renderHistory(); window.scrollTo({ top: 0, behavior: 'instant' });
  }));
  root.querySelectorAll('[data-hist-month]').forEach(el => el.addEventListener('click', () => { historyCursor = new Date(cursor.getFullYear(), Number(el.dataset.histMonth), 1); historyMode = 'month'; renderHistory(); }));
  root.querySelectorAll('[data-hist-step]').forEach(el => el.addEventListener('click', () => { historyPage += Number(el.dataset.histStep); renderHistory(); }));
}
function histHijriMonthRange(days, bn) {
  const a = hijriParts(days[0]), b = hijriParts(days[days.length - 1]);
  if (!a || !b) return '';
  return a.month === b.month && a.year === b.year ? `${hijriMonthName(a.month, bn)} ${histNum(a.year, bn)} ${bn ? 'হিজরি' : 'AH'}` : `${hijriMonthName(a.month, bn)} – ${hijriMonthName(b.month, bn)} ${histNum(b.year, bn)} ${bn ? 'হিজরি' : 'AH'}`;
}
function histMove(step) {
  const now = new Date();
  const c = startOfDay(historyCursor || now);
  if (historyMode === 'day') historyCursor = addDays(c, step);
  else if (historyMode === 'week') historyCursor = addDays(weekStart(c), step * 7);
  else if (historyMode === 'month') historyCursor = new Date(c.getFullYear(), c.getMonth() + step, 1);
  else if (historyMode === 'year') historyCursor = new Date(c.getFullYear() + step, 0, 1);
  historyPage = 0;
  renderHistory();
}
function openHistory(mode = 'month', date = null) {
  if (currentPage === 'home') homeScrollTop = window.scrollY || 0;
  leaveClockPage(false);
  if (mode) historyMode = mode;
  if (date) historyCursor = startOfDay(date);
  currentPage = 'history';
  for (const id of ['homeView', 'countdownView', 'timeView', 'astroView', 'weeklyDayView', 'prayerView', 'settingsView']) { const el = $(id); if (el) el.hidden = true; }
  $('historyView').hidden = false;
  $('settingsToggle').hidden = false;
  historyPage = 0;
  paintNavButton();
  renderHistory();
  window.scrollTo(0, 0);
}
function bindHistory() {
  $('openPrayerHistory')?.addEventListener('click', () => openHistory('month'));
  $('historyBack')?.addEventListener('click', openHome);
}

/* Settings > Calculation profile keeps today's prohibited intervals (moved from the old home-page timetable). */
function renderSettingsIntervals() {
  const box = $('settingsIntervals');
  if (!box) return;
  const times = hasLocation() ? getTimes(startOfDay(new Date())) : null;
  if (!times) { box.textContent = '—'; return; }
  const bn = lang() === 'bn';
  const suffix = shiaMode() ? (bn ? ' (মাকরুহ)' : ' (disliked)') : '';
  const names = Object.fromEntries(Object.entries(PROHIBITED_LABELS).map(([key, labels]) => [key, labels[lang()] + suffix]));
  const lines = prohibitedIntervals(times).map(item => `${names[item.key]}: ${fmt(item.start)} – ${fmt(item.end)}`);
  if (shiaMode() && times.midnight) lines.push(`${bn ? 'মধ্যরাত (ইশার শেষ)' : 'Midnight (end of Isha)'}: ${fmt(times.midnight)}`);
  if(times.estimated) lines.push(bn?'স্থানীয় সৌরসীমা অনুপস্থিত। সময় আনুমানিক।':'Estimated times · local solar thresholds unavailable.');
  box.textContent = lines.join('\n');
}

/* The hero counts down to the next EVENT of any kind: an obligatory or voluntary
   prayer, the start or end of a prohibited (Ja'fari: disliked) interval, or the
   Ja'fari midnight, from one ordered timeline (src/day-timeline.js). */
function dayTimelineFor(now) {
  const today = startOfDay(now);
  const days = [];
  for (const offset of [-1, 0, 1]) {
    const date = addDays(today, offset);
    const times = getTimes(date);
    const nextTimes = getTimes(addDays(date, 1));
    if (!times || !nextTimes) continue;
    days.push({
      fard: getFardEvents(date, times, nextTimes),
      voluntary: getVoluntaryEvents(date, times, nextTimes),
      prohibited: prohibitedIntervals(times),
      midnight: shiaMode() ? times.midnight : null
    });
  }
  return buildTimeline(days);
}

// Use the start AND end of the selected occurrence. Overlapping voluntary
// events and pauses mean the next prayer start is not the current end.
function nextScheduledPrayer(now) {
  const item=getNextEvent(now);
  if (!item) return null;
  const raw=findRecordableEvent(item.kind,item.key,item.date);
  if (!raw) return item;
  return item.phase ? splitMorning(raw).find(e=>e.phase===item.phase) || item : raw;
}

function getNextEvent(now = new Date()) {
  // Next event = the soonest PRAYER event (obligatory or voluntary). Prohibited intervals and midnight are never targets.
  const timeline = dayTimelineFor(now);
  const next = nextPrayerEventAfter(timeline, now);
  if (!next) return null;
  const following = nextPrayerEventAfter(timeline, next.at);
  const start = new Date(next.at);
  const date = next.date || startOfDay(start);
  return { ...next, start, end: new Date(following ? following.at : next.at + 60000), date };
}

function renderNextPrayer() {
  const now=new Date();
  const entry=hasLocation()?upcomingTransition(now):null;
  const marker=entry?.kind.startsWith('prohibited') || entry?.kind==='midnight';
  const next=marker?{...entry,start:new Date(entry.at),marker:true}:getNextEvent(now);
  nextPrayer = next;
  const card = document.querySelector('.next-card');
  if (!next) {
    $('nextName').textContent = '—';
    $('nextCountValue').textContent = '—';
    $('nextMeta').textContent = 'Prayer times are unavailable';
    const emptyEvidence = $('nextEvidence');
    if (emptyEvidence) emptyEvidence.innerHTML = '';
    card?.classList.remove('is-interval');
    return;
  }
  const label=next.phase ? {name:morningName(next.phase,lang()),verb:lang()==='bn'?'শুরু':'Begins at'}
    : eventLabel(next, { lang: lang(), shia: shiaMode(), prayerName: key => slotName(key, next.date) });
  if(marker)label.name=transitionName(entry,scheduleOptions());
  next.title = label.name;
  card?.classList.remove('is-interval');
  $('nextEyebrow').textContent = 'NEXT EVENT';
  card?.classList.toggle('is-interval',!!marker);
  $('nextCountLabel').textContent = lang() === 'bn' ? 'শুরু হতে' : 'STARTS IN';
  $('nextName').textContent = label.name;
  $('nextName').dataset.kind = next.kind;
  const evidence = $('nextEvidence');
  if (evidence && marker) {
    const interval=prohibitedIntervals(getTimes(next.start)).find(i=>i.key===entry.key);
    evidence.textContent=interval?(lang()==='bn'?'স্থানীয় সময় · ':'Local window · ')+fmt(interval.start)+' – '+fmt(interval.end):label.name;
  } else if (evidence) evidence.innerHTML = next.key ? leadEvidenceHtml(next.phase || next.key, next.date,true) : '';
  $('nextMeta').textContent = `${label.verb} ${fmt(next.start)}`;
  const activeFard = getActiveEvents().find(event => event.kind === 'fard');
  const school = schoolShort();
  $('currentMeta').textContent = activeFard
    ? (lang() === 'bn' ? `এখন: ${prayerName(activeFard.key)} · ${school}` : `Current: ${prayerName(activeFard.key)} · ${school}`)
    : (lang() === 'bn' ? `কোনো ফরজ নামাজের সময় চলছে না · ${school}` : `No obligatory prayer window is active · ${school}`);
  updateTopCountdown();
}

function updateTopCountdown() {
  if (!nextPrayer) return;
  setDigits($('nextCountValue'), countdown(nextPrayer.start.getTime() - Date.now()));
}

function openNextCountdown() {
  if (!nextPrayer) return;
  if(nextPrayer.marker)return openTimeView();
  let real = findRecordableEvent(nextPrayer.kind, nextPrayer.key, nextPrayer.date);
  if(nextPrayer.phase&&real)real=splitMorning(real).find(v=>v.phase===nextPrayer.phase);
  countdownState = {
    key: nextPrayer.key, phase:nextPrayer.phase,
    kind: nextPrayer.kind,
    title: nextPrayer.title,
    start: real?.start || nextPrayer.start,
    end: real?.end || nextPrayer.end,
    date: dateKey(nextPrayer.date),
    eid: nextPrayer.eid || '',
    friday: nextPrayer.key === 'dhuhr' && nextPrayer.date?.getDay?.() === 5,
    description: 'The countdown to the next event begins at the displayed local time.'
  };
  openCountdownView();
}

function openEventCountdown(dataset) {
  const start = Number(dataset.start);
  const end = Number(dataset.end);
  const key = dataset.key || dataset.eta;
  if (!key || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;
  const kind = dataset.kind || (FARD.some(item => item.key === key) ? 'fard' : 'voluntary');
  countdownState = {
    key,
    kind,
    title: slotName(key, new Date(start)),
    start: new Date(start),
    end: new Date(end),
    date: dataset.date || dateKey(new Date(start)),
    eid: dataset.eid || '',
    friday: key === 'dhuhr' && new Date(start).getDay() === 5,
    description: 'Time remaining in this available prayer period.'
  };
  openCountdownView();
}

function openCountdownView() {
  if (!countdownState) return;
  leaveClockPage(false);
  homeScrollTop = window.scrollY || 0;
  currentPage = 'countdown';
  $('homeView').hidden = true;
  $('settingsView').hidden = true;
  $('timeView').hidden = true;
  $('astroView').hidden = true;
  $('weeklyDayView').hidden = true;
  if ($('historyView')) $('historyView').hidden = true;
  $('prayerView').hidden = true;
  $('countdownView').hidden = false;
  $('settingsToggle').hidden = false;
  paintNavButton();
  $('countdownTitle').textContent = countdownState.title;
  $('countdownEyebrow').textContent = 'PRAYER COUNTDOWN';
  $('countdownDescription').textContent = countdownState.description;
  renderCountdownView();
  window.scrollTo(0, 0);
}

function countdownEventDate() {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(countdownState?.date || '');
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : startOfDay(countdownState.start);
}

function renderCountdownDetails() {
  if (countdownState?.key === 'duha') {
    const date=countdownEventDate();
    const ev=findRecordableEvent('voluntary','duha',date);
    const view=morningView(ev,Math.max(+countdownState.start,Date.now()),!!dayRecord(date,false).morning?.ishraq || countdownState.phase==='duha');
    if(view){
      countdownState.start=view.start;countdownState.end=view.end;
      countdownState.phase=view.phase;countdownState.title=morningName(view.phase,lang());
    }
    $('countdownTitle').textContent = countdownState.title;
  }
  const rootR = $('eventRakahCard');
  const rootC = $('eventCompletionCard');
  const rootT = $('eventTimingCard');
  if (!rootR || !rootC || !rootT || !countdownState) return;
  const bn = lang() === 'bn';
  const key = countdownState.key;
  const date = countdownEventDate();
  // The prayer information card follows the selected madhab and historical event date.
  // referenceCardHtml outputs Qur'an first, then the school-specific hadith, then rak'ah guidance.
  rootR.innerHTML = referenceCardHtml(countdownState.phase||key, countdownState.title, 'countdown', { date }) || `<h2>${escapeHtml(countdownState.title)}</h2><p class="muted">${bn ? 'এই ইভেন্টের জন্য আলাদা দলিল সংরক্ষিত নেই।' : 'No separate evidence is stored for this event.'}</p>`;
  const recordEvent = findRecordableEvent(countdownState.kind, key, date);
  const lock = recordEvent ? lockInstant(lockItem(countdownState.kind === 'fard' ? 'fard' : countdownState.kind, key), lockContext(date).events, lockContext(date).nextFajr) : null;
  const open = !!recordEvent && (key!=='duha'||Date.now()>=countdownState.start) && recordingOpen(recordEvent.start, recordEvent.end, lock && lock.at, new Date());
  const parts = countdownState.kind === 'fard' ? partsHtml(key, date, open, { includeFard: true }) : '';
  const record = dayRecord(date, false);
  const done = countdownState.kind === 'fard' ? fardSlotDone(record.fard, key, date) : !!record[countdownState.kind]?.[key];
  // v3.0.4 K: once Mark Complete has recorded this event, the middle card (evidence, rak‘ahs, circles and
  // Mark Complete) leaves; the countdown and Event timing close the gap. Undo (closed flag cleared) brings it back.
  const recorded = !!record.closed?.[`${countdownState.kind}:${key}`] &&
    !(optionalDuha(recordEvent, record) && +countdownState.start>=+recordEvent.earlyEnd);
  const prayerCard = $('eventPrayerCard');
  if (prayerCard) prayerCard.hidden = recorded;
  rootC.closest('.page-cards')?.classList.toggle('is-recorded', recorded);
  const now = new Date();
  const inWindow = !!recordEvent && now >= recordEvent.start && now < recordEvent.end
    && (key!=='duha' || now>=countdownState.start && now<countdownState.end);
  const ticks = countdownState.kind === 'fard' ? parts : (recordEvent && open ? voluntaryTicksHtml(recordEvent) : '');
  const mark = `<button class="square-button is-complete mark-event-complete" type="button" data-mark-complete="${countdownState.kind}" data-mark-key="${key}" data-mark-date="${dateKey(date)}" title="Mark Complete" aria-label="Mark Complete"${inWindow ? '' : ' disabled'}>Mark Complete</button>`;
  // v3.0.7 A: Ignore (left of Mark Complete) hides this event's card here and on the home page; Undo brings it back.
  const ignoredHere = !!recordEvent && eventIgnored(recordEvent);
  const ignore = recordEvent && (ticks || inWindow) ? ignoreButtonHtml(recordEvent.kind, key, dateKey(date)) : '';
  const body = ignoredHere
    ? ignoredRowHtml(recordEvent.kind, key, date)
    : (ticks || inWindow)
    ? `<div class="completion-row">${ticks || ''}<div class="completion-actions">${ignore}${mark}</div></div>` // v3.0.8 item 2: circles in one row, Ignore + Mark Complete below on the right
    : `<p class="muted">${bn ? 'এই মুহূর্তে রেকর্ড করা যাচ্ছে না।' : 'Recording is not open for this event right now.'}</p>`;
  const lines = summaryLines({ ...countdownState, date, kind: countdownState.kind });
  rootC.innerHTML = `<div class="eyebrow">${bn ? 'রেকর্ড' : 'COMPLETION'}</div><h2>${bn ? 'সম্পন্নের তথ্য' : 'Completion & recording'}</h2>${body}${lines.length ? `<ul class="summary-lines">${lines.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>` : `<p class="muted">${bn ? 'এখনো কোনো অংশ রেকর্ড হয়নি।' : 'No part is recorded yet. Sunnah and Nafl are not assumed.'}</p>`}`;
  rootT.innerHTML = `<div class="eyebrow">${bn ? 'সময়' : 'EVENT TIMING'}</div><h2>${escapeHtml(fmt(countdownState.start))} – ${escapeHtml(fmt(countdownState.end))}</h2><p>${escapeHtml(dayName(countdownState.start))}</p><p class="muted">${escapeHtml(open && recordEvent && new Date() >= recordEvent.end ? (bn ? 'শুধু রেকর্ড। নামাজের সময় শেষ।' : 'Recording only. The prayer time has ended.') : (bn ? 'গণনা নির্বাচিত পদ্ধতি ও মাজহাব অনুসরণ করে।' : 'Times follow the selected calculation profile and madhab.'))}</p>`;
  const actions=rootC.querySelector('.completion-actions');
  if(actions){
    const footer=document.createElement('div');
    footer.className='event-record-footer';
    footer.append(rootC.lastElementChild,actions);
    rootC.append(footer);
  }
  bindVoluntaryTicks(rootC);
  bindIgnoreButtons(rootC); // v3.0.7 A
  rootC.querySelectorAll('[data-mark-complete]').forEach(button => button.addEventListener('click', () => {
    markEventComplete(button.dataset.markComplete, button.dataset.markKey, button.dataset.markDate, { late: button.dataset.markLate === '1' });
  }));
}

function updateCountdownViewLive(now = new Date()) {
  if (!countdownState || currentPage !== 'countdown') return;
  if (countdownState.key === 'duha' && now>=countdownState.start && countdownState.title !== slotName('duha',countdownState.start)) {
    renderCountdownDetails();
    translateRenderedText();
  }
  const timestamp = now instanceof Date ? now.getTime() : Number(now);
  let labelText;
  let remaining;
  if (timestamp < countdownState.start.getTime()) {
    labelText = 'Begins in';
    remaining = countdownState.start.getTime() - timestamp;
  } else if (timestamp < countdownState.end.getTime()) {
    labelText = 'Time remaining';
    remaining = countdownState.end.getTime() - timestamp;
  } else {
    labelText = 'This prayer period has ended';
    remaining = null;
  }
  setDigits($('countdownLarge'), remaining == null ? '—' : countdown(remaining));
  $('countdownDescription').textContent = lang() === 'bn' ? (BN_TEXT[labelText] || labelText) : labelText;
  $('countdownStart').textContent = lang() === 'bn'
    ? `শুরু ${fmt(countdownState.start)} · শেষ ${fmt(countdownState.end)} · ${dayName(countdownState.start)}`
    : `Begins ${fmt(countdownState.start)} · Ends ${fmt(countdownState.end)} · ${dayName(countdownState.start)}`;
  const best = $('bestBlock');
  const pref = preferredWindow(countdownState.key, countdownState.start, countdownState.end, state.profile.school, { friday: countdownState.friday, eid: countdownState.eid });
  const phase = preferredState(pref, timestamp);
  // (v2.2.0) with no preferred-time card the information card is centred under the countdown panel
  if (best) best.parentElement.classList.toggle('no-best', phase === 'none' || phase === 'expired');
  const hero = $('eventHero');
  if (hero) hero.classList.toggle('is-best', phase === 'active');
  $('countdownLarge').classList.toggle('is-gold', phase === 'active');
  if (best) {
    if (phase === 'none' || phase === 'expired') {
      best.hidden = true;
    } else {
      best.hidden = false;
      const before = phase === 'upcoming';
      const target = before ? pref.start.getTime() : pref.end.getTime();
      const label = $('bestLabel');
      const note = $('bestNote');
      if (label) label.textContent = before ? (lang() === 'bn' ? 'উত্তম সময় শুরু হতে:' : 'Preferred time begins in:') : (lang() === 'bn' ? 'উত্তম সময় বাকি:' : 'Preferred time remaining:');
      if (note) note.textContent = lang() === 'bn' ? pref.bn : pref.en;
      setDigits($('bestCountdown'), countdown(target - timestamp));
    }
  }
}

function renderCountdownView() {
  if (!countdownState || currentPage !== 'countdown') return;
  updateCountdownViewLive(new Date());
  renderCountdownDetails();
  translateRenderedText();
}

function navigateToPrayerDescription(key) {
  openPrayerPage(key);
}

function renderPrayerPage() {
  const root = $('prayerViewBody');
  const morning=prayerPageKey==='duha'||prayerPageKey==='ishraq';
  const key=morning&&!fixedPhase?infoPhase(infoDay):prayerPageKey;
  if (!root || !key) return;
  const bn = lang() === 'bn';
  const date = infoDay || selectedDate || new Date();
  const evidenceKey = key === 'dhuhr' && date.getDay() === 5 ? 'jumuah' : key;
  const school = shiaMode() ? 'jafari' : state.profile.school;
  const evidence = evidenceFor(evidenceKey, school, bn ? 'bn' : 'en');
  const guidance = (evidenceKey === 'jumuah' ? PRAYER_GUIDANCE.jumuah : PRAYER_GUIDANCE[key]) || null;
  const title = morning ? morningName(key,lang()) : slotName(key,date);
  root.dataset.phase=key;
  const titleEl = $('prayerViewTitle');
  if (titleEl) titleEl.textContent = title;
  const items = (evidence?.items || []).slice(0, 4);
  const quotes = items.map(item => `<article class="page-card panel prayer-source-card" data-kind="${item.kind}"><div class="eyebrow">${item.kind === 'quran' ? (bn ? 'কুরআন' : "QUR'AN") : (bn ? 'হাদিস' : 'HADITH')}</div><blockquote class="prayer-source-quote">${escapeHtml(item.text)}</blockquote><p class="prayer-source-ref">${escapeHtml(item.ref)}</p></article>`).join('');
  const note = evidence?.note ? `<article class="page-card panel"><p class="muted">${escapeHtml(evidence.note)}</p></article>` : '';
  const showGuide = guidance && (!shiaMode() || !/Hanafi|mu’akkadah|হানাফি|মুয়াক্কাদা/.test(`${guidance.guide || ''} ${guidance.rakahs || ''}`));
  const practical = showGuide ? `<article class="page-card panel"><div class="eyebrow">${bn ? 'রাকাত' : "RAK'AHS"}</div><h2>${escapeHtml(bn ? guidance.bn : guidance.rakahs)}</h2><p>${escapeHtml(bn ? guidance.guideBn : guidance.guide)}</p></article>` : '';
  const times=morning && hasLocation()?getTimes(date):null;
  const bounds=!times?null:key==='ishraq'?[times.ishraqStart,quarterDay(times)]:[quarterDay(times),times.zawalStart];
  const windowText=bounds?`<p class="phase-times">${bn?'স্থানীয় আনুমানিক সময়':'Estimated local window'} · ${fmt(bounds[0])} – ${fmt(bounds[1])}</p>`:'';
  root.innerHTML = quotes || note || practical
    ? `${quotes}${note}${practical}${windowText}`
    : `<article class="page-card panel"><p class="muted">${bn ? 'এই নামাজের জন্য যাচাই করা আলাদা বর্ণনা রাখা নেই।' : 'No separate verified passage is stored for this prayer.'}</p></article>`;
  translateRenderedText();
}

function openPrayerPage(key, date=selectedDate, fixed=false) {
  infoDay=date || new Date();
  fixedPhase=fixed;
  if (!key) return;
  if (currentPage === 'home') homeScrollTop = window.scrollY || 0;
  prayerPageKey = key;
  leaveClockPage(false);
  currentPage = 'prayer';
  $('homeView').hidden = true;
  $('countdownView').hidden = true;
  $('settingsView').hidden = true;
  $('timeView').hidden = true;
  $('astroView').hidden = true;
  $('weeklyDayView').hidden = true;
  if ($('historyView')) $('historyView').hidden = true;
  $('prayerView').hidden = false;
  $('settingsToggle').hidden = false;
  paintNavButton();
  renderPrayerPage();
  window.scrollTo(0, 0);
}

/* v3.0.7 G: what Prayer Completion Recovery can bring back (only once rule B holds), newest first:
   - a locked, unrecorded Fard (recorded directly, as before);
   - the missing Sunnah/Nafl parts of a recorded Fard whose record window has closed;
   - a voluntary prayer whose record window has closed and that is not recorded;
   - "Other voluntary prayers" of a sealed day (the last eight days). */
function recoveryItems(now, { events = fardLookback(now), isRecorded, isLocked }) {
  const bn = lang() === 'bn';
  const items = [];
  for (const event of recoverableFards(events, now, { isRecorded, isLocked })) {
    items.push({ id: recoveryItemId('fard', event.key, dateKey(event.date)), at: event.start.getTime(), label: `${slotName(event.key, event.date)} · ${dateKey(event.date)}` });
  }
  if (!shiaMode()) {
    for (const event of events) {
      if (now < event.end) continue;
      const record = dayRecord(event.date, false);
      if (!fardSlotDone(record.fard, event.key, event.date)) continue;
      if (!prayerParts(event.key).some(part => part.layer !== 'fard' && !record[part.layer]?.[part.slot.key])) continue;
      // v3.0.8 item 5: also before the Fard's own lock, once its card can no longer take the missing Sunnah/Nafl
      // (closed by Mark Complete, or the parts' own record window has ended); never while its card still offers them
      if (!isLocked(event) && !eventClosed(event) && lateRecordable(event, now)) continue;
      items.push({ id: recoveryItemId('parts', event.key, dateKey(event.date)), at: event.start.getTime(), label: `${slotName(event.key, event.date)} · ${bn ? 'সুন্নাত ও নফল' : 'Sunnah and Nafl'} · ${dateKey(event.date)}` });
    }
  }
  const current = dateKey(progressDate(now));
  for (let offset = -8; offset <= 0; offset++) {
    const day = addDays(startOfDay(now), offset);
    const times = getTimes(day);
    const next = getTimes(addDays(day, 1));
    if (times && next) {
      const ctx = lockContext(day);
      const record = dayRecord(day, false);
      for (const event of getVoluntaryEvents(day, times, next)) {
        if (now < event.end || voluntaryEventDone(record, event.key, day)) continue;
        const lock = lockInstant({ kind: 'voluntary', key: event.key }, ctx.events, ctx.nextFajr);
        if (recordingOpen(event.start, event.end, lock?.at, now)) continue;
        items.push({ id: recoveryItemId('voluntary', event.key, dateKey(day)), at: event.start.getTime(), label: `${slotName(event.key, event.date)} · ${dateKey(day)}` });
      }
    }
    if (offset < 0 && dayIsLocked(dateKey(day), current, state.lockWatermark)) {
      items.push({ id: recoveryItemId('other', 'other', dateKey(day)), at: day.getTime() + 86399000, label: `${bn ? 'অন্যান্য নফল নামাজ' : 'Other voluntary prayers'} · ${dateKey(day)}` });
    }
  }
  return items.sort((a, b) => b.at - a.at);
}

/* v3.0.7 G: after the hold, the rule check and the confirmation, the picked item opens on its normal card under
   "Record previous prayer" on the home page (circles / rak'ah picker, then Mark Complete). */
function openRecoveryCard(picked) {
  const bn = lang() === 'bn';
  const now = new Date();
  if (!recoveryRuleHolds(now)) {
    $('recoveryStatus').textContent = bn ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`;
    return;
  }
  const isRecorded = event => !!dayRecord(event.date, false).fard?.[event.key];
  const isLocked = event => {
    const lockAt = lockInstant({ kind: 'fard', key: event.key }, lockContext(event.date).events, lockContext(event.date).nextFajr)?.at;
    if (recordingOpen(event.start, event.end, lockAt, now)) return false;
    return lockState('fard', event.key, event.date, now).locked || (!!lockAt && now.getTime() >= lockAt);
  };
  const id = recoveryItemId(picked.type, picked.key, picked.day);
  if (!recoveryItems(now, { isRecorded, isLocked }).some(item => item.id === id)) {
    $('recoveryStatus').textContent = bn ? 'রেকর্ডের নিয়ম এড়িয়ে যাওয়া যাবে না। খোলা জানালায় সাধারণ টিক ব্যবহার করুন।' : 'Recovery cannot bypass the recording rules. Use the normal tick while the window is open.';
    return;
  }
  pendingStore.recovery ||= {};
  pendingStore.recovery[id] = { until: dateKey(progressDate(now)) };
  if (picked.type !== 'other') {
    // a card the reader ignored earlier is shown again, since they asked for it
    const record = dayRecord(dateFromKey(picked.day), false);
    const ignoredId = `${picked.type === 'parts' ? 'fard' : 'voluntary'}:${picked.key}`;
    if (record.ignored?.[ignoredId]) { delete record.ignored[ignoredId]; if (!Object.keys(record.ignored).length) delete record.ignored; save(); }
  }
  savePending();
  $('recoveryPanel').hidden = true;
  $('recoveryConfirm').checked = false;
  $('recoveryStatus').textContent = bn
    ? 'হোম পাতায় “আগের নামাজ রেকর্ড করুন”-এর নিচে খোলা হয়েছে। প্রতিটি টিক সঙ্গে সঙ্গে রেকর্ডে যোগ হয় (“সময়ের পরে রেকর্ড”); শেষে মার্ক কমপ্লিট চাপলে কার্ডটি বন্ধ হবে।'
    : 'Opened under “Record previous prayer” on the home page. Each tick is saved to the record at once, marked “recorded after its time”; Mark Complete closes the card.';
  showToast(bn ? 'আগের নামাজ রেকর্ড করুন-এর নিচে খোলা হয়েছে' : 'Opened under Record previous prayer');
  openHome();
  const card = document.querySelector('.live-event.recovery-event');
  if(card?.closest('details')) card.closest('details').open=true;
  card?.scrollIntoView?.({ block: 'center' });
}

function fardLookback(now = new Date()) {
  const events = [];
  for (let offset = -8; offset <= 1; offset++) {
    const date = addDays(startOfDay(now), offset);
    const times = getTimes(date);
    const next = getTimes(addDays(date, 1));
    if (!times || !next) continue;
    for (const event of getFardEvents(date, times, next)) events.push({ ...event, dateKey: dateKey(date) });
  }
  return events;
}

/* v2.1.0 expanded clock page. The astrolabe card moves into the top bar and the analog clock grows into the centre of the
   page; both are the same live elements (never copies), so rotation, hands and updates simply carry on. The move is a FLIP
   transition: each square instrument glides from where it was to where it lands. */
function flipMove(nodes, mutate) {
  const first = nodes.map(node => node.getBoundingClientRect());
  mutate();
  if (prefersReducedMotion() || typeof nodes[0]?.animate !== 'function') return;
  nodes.forEach((node, index) => {
    const from = first[index], to = node.getBoundingClientRect();
    if (!to.width) return;
    // v3.0.4 L: an instrument that was not laid out where it started (zero-size rect) still glides in at its destination.
    if (!from.width || !from.height) {
      node.animate([
        { transformOrigin: 'center', transform: 'translateY(-24px) scale(.82)', opacity: 0 },
        { transformOrigin: 'center', transform: 'none', opacity: 1 }
      ], { duration: 620, easing: 'cubic-bezier(.22,.72,.2,1)' });
      return;
    }
    const sx = from.width / to.width, sy = from.height / to.height;
    node.animate([
      { transformOrigin: 'top left', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy})` },
      { transformOrigin: 'top left', transform: 'none' }
    ], { duration: 620, easing: 'cubic-bezier(.22,.72,.2,1)' });
  });
}

function fadeIn(node) {
  if (!node || prefersReducedMotion() || typeof node.animate !== 'function') return;
  node.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'ease-out', delay: 140, fill: 'backwards' });
}

function moveInstrumentsToClockPage() {
  if (document.body.classList.contains('clock-expanded')) return;
  document.body.classList.add('clock-expanded');
  $('topbarAstro').append($('skyPanel'));
  $('clockBigSlot').append($('analogClockButton'));
  $('clockBigSlot').append(document.querySelector('.clock-readout'));
  $('liveClock').tabIndex = -1;
  $('clockWeatherSlot')?.append($('weatherPane')); // v4.1.0: the weather half expands with the clock
  renderWeather(true);
}

function leaveClockPage(animate = false) {
  if (!document.body.classList.contains('clock-expanded') && !document.body.classList.contains('astro-expanded')) return;
  const restore = () => {
    releaseAstroRotate();
    document.body.classList.remove('clock-expanded', 'astro-expanded');
    const row = $('instrumentRow');
    row.prepend($('skyPanel'));
    const card = $('clockCard');
    card.prepend($('analogClockButton'), $('solarStrip'));
    card.append(document.querySelector('.clock-readout'));
    $('liveClock').tabIndex = -1; // v4.1.0: the ring clock shows the time; the readout stays for screen readers
    if ($('weatherPane') && $('weatherPane').parentElement !== card) { card.append($('weatherPane')); renderWeather(true); }
    renderSkyPlate(new Date(), true);
  };
  if (animate) flipMove([$('astroStage'), $('analogClockButton'), $('weatherPane')], restore); else restore();
}

/* v3.0.4 L: before the glide, bring the instruments into view (top of the page) so they glide from where the reader
   sees them, from any page and any scroll position. */
function leaveOtherPageForInstruments() {
  if ((window.scrollY || 0) > 0) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

function openTimeView() {
  if (currentPage === 'time') return;
  if (!hasLocation()) { openSettings(); return; }
  releaseAstroRotate();
  if (currentPage === 'home') homeScrollTop = window.scrollY || 0;
  leaveOtherPageForInstruments();
  currentPage = 'time';
  $('homeView').hidden = true;
  $('countdownView').hidden = true;
  $('settingsView').hidden = true;
  $('weeklyDayView').hidden = true;
  if ($('historyView')) $('historyView').hidden = true;
  $('prayerView').hidden = true;
  $('settingsToggle').hidden = false;
  paintNavButton();
  $('timeView').hidden = false;
  $('astroView').hidden = true;
  const shell = document.querySelector('.app-shell');
  if (shell) shell.style.zoom = '';
  flipMove([$('astroStage'), $('analogClockButton'), $('weatherPane')], () => {
    if (document.body.classList.contains('astro-expanded')) leaveClockPage(false);
    moveInstrumentsToClockPage();
    renderTimeView();
  });
  fadeIn($('clockHero'));
  fadeIn($('timeCards'));
  window.scrollTo(0, 0);
}

/* ---- v2.1.1 expanded astrolabe page ------------------------------------------------------------------------------
   A plain click on the astrolabe opens it large in the centre of its own page, the way the clock does. The live clock moves
   into the top bar; every figure the small instrument used to print (sun, moon, pause windows, prayers, coordinates) is
   shown once, in cards around it. Same live elements, never copies. */
const COMPASS = [['N', 'উত্তর'], ['NE', 'উত্তর-পূর্ব'], ['E', 'পূর্ব'], ['SE', 'দক্ষিণ-পূর্ব'], ['S', 'দক্ষিণ'], ['SW', 'দক্ষিণ-পশ্চিম'], ['W', 'পশ্চিম'], ['NW', 'উত্তর-পশ্চিম']];
const compassName = (azimuth, bn) => COMPASS[Math.round((((azimuth % 360) + 360) % 360) / 45) % 8][bn ? 1 : 0];

function moveInstrumentsToAstroPage() {
  if (document.body.classList.contains('astro-expanded')) return;
  document.body.classList.add('astro-expanded');
  $('astroBigSlot').append($('skyPanel'));
  const slot = $('topbarClock');
  slot.append($('analogClockButton'), $('solarStrip'));
  if ($('weatherPane')) slot.append($('weatherPane'));
  renderWeather(true);
  rc.view = null;
  paintAnalogClock(new Date(), true);
  renderSkyPlate(new Date(), true);
}

function openAstroView() {
  if (currentPage === 'astro') return;
  if (!hasLocation()) { openSettings(); return; }
  releaseAstroRotate();
  // v3.0.4 L: opens from every page (it used to return early unless the page was home or the clock page).
  if (currentPage === 'home') homeScrollTop = window.scrollY || 0;
  leaveOtherPageForInstruments();
  currentPage = 'astro';
  $('homeView').hidden = true;
  $('countdownView').hidden = true;
  $('settingsView').hidden = true;
  $('weeklyDayView').hidden = true;
  if ($('historyView')) $('historyView').hidden = true;
  $('timeView').hidden = true;
  $('prayerView').hidden = true;
  $('settingsToggle').hidden = false;
  paintNavButton();
  $('astroView').hidden = false;
  const shell = document.querySelector('.app-shell');
  if (shell) shell.style.zoom = '';
  flipMove([$('astroStage'), $('analogClockButton'), $('weatherPane')], () => {
    if (document.body.classList.contains('clock-expanded')) leaveClockPage(false);
    moveInstrumentsToAstroPage();
    renderAstroView();
  });
  fadeIn($('astroHeroLeft'));
  fadeIn($('astroHeroRight'));
  fadeIn($('astroCards'));
  window.scrollTo(0, 0);
}

function fitExpandedDial() {
  const hero = currentPage === 'astro' ? $('astroHero') : currentPage === 'time' ? $('clockHero') : null;
  if (!hero || !hero.offsetWidth) return;
  const css = getComputedStyle(hero);
  const top = hero.getBoundingClientRect().top + window.scrollY;
  const space = Math.floor(document.documentElement.clientHeight - top -
    parseFloat(css.paddingTop) - parseFloat(css.paddingBottom) - 10);
  const size = Math.max(112, space) + 'px';
  const shell = document.querySelector('.app-shell');
  if (shell.style.getPropertyValue('--dial-space') !== size) shell.style.setProperty('--dial-space', size);
}
// Measure in normal layout before the glide samples its destination. An
// animation frame can arrive late during a font change or window restore.
function syncExpandedLayout() {
  if (currentPage !== 'time' && currentPage !== 'astro') return;
  fitExpandedDial();
  matchExpandedSides();
}
if (typeof ResizeObserver === 'function') {
  const watchDial = new ResizeObserver(syncExpandedLayout);
  for (const el of [document.querySelector('.topbar'),$('timeBack'),$('astroBack')]) if (el) watchDial.observe(el);
}
window.addEventListener('resize',syncExpandedLayout);
window.addEventListener('pageshow',syncExpandedLayout);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncExpandedLayout(); });

function matchExpandedSides() {
  if (currentPage !== 'astro') return;
  const panel = $('astroHero'), reference = $('timeView');
  if (!panel || !reference?.hidden) return;
  reference.style.setProperty('--measure-width', panel.getBoundingClientRect().width + 'px');
  reference.classList.add('measure-pair');
  try {
    const height = Math.max(...['clockHeroLeft','clockHeroRight'].map(id => $(id).getBoundingClientRect().height));
    panel.style.setProperty('--side-height', height + 'px');
  } finally {
    reference.classList.remove('measure-pair');
    reference.style.removeProperty('--measure-width');
  }
}
let astroViewKey = '';
// Keep each action bound to the exact occurrence displayed, even when
// tonight's Isha and tomorrow's Fajr have different record dates.
function instrumentEventButton(event, bn, id = '', target = false) {
  const label = target ? (bn ? occurrenceName(event)+' দেখুন' : 'Open '+occurrenceName(event)) : bn ? 'পুরো পৃষ্ঠা খুলুন' : 'Open the full event page';
  const title = label + ' · ' + occurrenceName(event);
  return `<button type="button" class="secondary-button instrument-event" ${id ? `id="${id}"` : ''}
    aria-label="${escapeHtml(title)}" data-kind="${event.kind}" data-key="${event.key}"
    data-date="${dateKey(event.date)}" data-start="${+event.start}" data-end="${+event.end}"
    data-eid="${escapeHtml(event.eid || '')}">${label}</button>`;
}

function instrumentPrayer(event, upcoming, bn, now) {
  const edge=upcoming && upcomingTransition(now);
  const pause=upcoming?null:activeProhibited(now)[0];
  if (pause || (edge && edge.at < +(event?.start||Infinity) && (edge.kind.startsWith('prohibited') || edge.kind==='midnight'))) {
    const label=pause ? transitionName({...pause,kind:'prohibited'},scheduleOptions()) : transitionName(edge,scheduleOptions());
    const t=pause?+pause.end:edge.at;
    const action=upcoming && event ? instrumentEventButton(event,bn,'',true) : '';
    return `<section class="astro-prayer-block ${upcoming?'instrument-next':'instrument-now'}">
      <div class="eyebrow">${upcoming?(bn?'পরবর্তী':'NEXT'):(bn?'এখন':'NOW')}</div>
      <h3 class="astro-prayer-name">${escapeHtml(label)}</h3>
      <div class="instrument-detail"><span>${pause?(bn?'শেষ ':'Ends '):(bn?'সময় ':'At ')}${fmt(new Date(t))}</span>
        <span>${bn?'বাকি':'Time left'} <strong data-live-countdown="true" data-until="${t}">${digitsHtml(countdown(t-now))}</strong></span></div>
      <div class="time-record-actions">${action}</div></section>`;
  }
  const heading = upcoming ? (bn ? 'পরবর্তী' : 'NEXT') : (bn ? 'এখন' : 'NOW');
  const empty = upcoming ? (bn ? 'সময় পাওয়া যায়নি' : 'Time unavailable') : (bn ? 'ওয়াক্তের মাঝখানে' : 'Between prayers');
  const name = event ? occurrenceName(event) : empty;
  const until = event && +(upcoming ? event.start : event.end);
  const range = !event ? '' : upcoming
    ? (dateKey(event.start) !== dateKey(now) ? (bn ? 'আগামীকাল ' : 'Tomorrow ') : (bn ? 'শুরু ' : 'Begins ')) + fmt(event.start)
    : fmt(event.start) + ' – ' + fmt(event.end);
  const counter = upcoming ? (bn ? 'শুরু হতে' : 'Starts in') : (bn ? 'বাকি' : 'Time left');
  return `<section class="astro-prayer-block ${upcoming ? 'instrument-next' : 'instrument-now'}">
    <div class="eyebrow">${heading}</div><h3 class="astro-prayer-name">${escapeHtml(name)}</h3>
    <div class="instrument-detail">${event ? `<span>${escapeHtml(range)}</span>
    <span>${counter} <strong class="astro-live" data-live-countdown="true" data-until="${until}">${digitsHtml(countdown(until - now.getTime()))}</strong></span>` : ''}</div>
    <div class="time-record-actions">${event ? instrumentEventButton(event,bn) : ''}</div></section>`;
}

function renderAstroView() {
  const left = $('astroHeroLeft'), right = $('astroHeroRight'), below = $('astroCards');
  if (!left || !right || !below || !hasLocation()) return;
  const now = new Date();
  const bn = lang() === 'bn';
  const n = value => (bn ? localizeDigits(value) : String(value));
  const times = getTimes(startOfDay(now));
  const okTimes = !!times && Number.isFinite(times.sunrise?.getTime()) && Number.isFinite(times.sunset?.getTime());
  const sun = sunPosition(now, state.lat, state.lon);
  const moon = moonPosition(now, state.lat, state.lon);
  const phase = moonPhase(now);
  const pass = moonPass(now, state.lat, state.lon);
  const riseSet = sunRiseSet(now);
  const diameters = liveSkyDiameters(now);
  const age = (phase.elongation / 360) * 29.530588;
  const row = (k, v, cls = '') => `<li${cls ? ` class="${cls}"` : ''}><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></li>`;
  const card = (eyebrow, body, cls = '') => `<article class="page-card panel astro-info${cls ? ` ${cls}` : ''}"><div class="eyebrow">${escapeHtml(eyebrow)}</div>${body}</article>`;
  const signed = value => {
    const x = Number(value);
    const text = `${x < 0 ? '\u2212' : '+'}${Math.abs(x).toFixed(1)}`;
    return `${bn ? localizeDigits(text) : text}°`;
  };
  const shown = (value, dp = 1) => {
    const x = Number(value);
    const text = `${x < 0 ? '\u2212' : ''}${Math.abs(x).toFixed(dp)}`;
    return `${bn ? localizeDigits(text) : text}°`;
  };
  const plain = shown;
  const arcmin = value => `${n((Number(value) * 60).toFixed(1))}′`;
  const km = value => `${n(Math.round(Number(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','))} ${bn ? 'কিমি' : 'km'}`;
  // Keep corresponding observations on the same rows even on days without a rise or set.
  const rise = riseSet?.sunrise, set = riseSet?.sunset;
  const at = d => Number.isFinite(d?.getTime()) ? fmt(d) : '—';
  const common = body => [
    row(bn ? 'উচ্চতা' : 'Altitude', plain(body.altitude)),
    row(bn ? 'দিগংশ' : 'Azimuth', plain(body.azimuth) + ' ' + compassName(body.azimuth, bn)),
    row(bn ? 'বিষুবলম্ব' : 'Declination', signed(body.declination)),
    row(bn ? 'ঘণ্টা কোণ' : 'Hour angle', plain(body.hourAngle))
  ];
  const sizeRow = d => row(bn ? 'আপাত ব্যাস' : 'Apparent size', d ? arcmin(d) : '—');
  const distanceRow = d => row(bn ? 'দূরত্ব' : 'Distance', Number.isFinite(d) ? km(d) : '—');
  const ra = (localSiderealDegrees(now, state.lon) - sun.hourAngle + 720) % 360;
  const sunRows = [
    ...common(sun),
    row(bn ? 'বিষুবাংশ' : 'Right ascension', shown(ra, 2)),
    row(bn ? 'দিনের দৈর্ঘ্য' : 'Day length', set > rise && rise ? siDuration(set - rise) : '—'),
    row(bn ? 'সৌর মধ্যাহ্ন' : 'Solar noon', at(times?.solarNoon)),
    sizeRow(diameters?.sun), distanceRow(sun.distance),
    row(bn ? 'সূর্যোদয়' : 'Sunrise', at(rise)),
    row(bn ? 'সূর্যাস্ত' : 'Sunset', at(set)),
    row(bn ? 'আকাশের অবস্থা' : 'Sky phase', SKY_STATE_WORDS[skyStateOf(sun.altitude)][bn ? 1 : 0])
  ].join('');
  const phaseText = PHASE_NAMES[phaseName(phase)][bn ? 1 : 0];
  const moonRows = [
    ...common(moon),
    row(bn ? 'দশা' : 'Phase', phaseText),
    row(bn ? 'আলোকিত অংশ' : 'Illumination', n(Math.round(phase.illumination * 100)) + '%'),
    row(bn ? 'বয়স' : 'Age', n(age.toFixed(1)) + (bn ? ' দিন' : ' days')),
    sizeRow(diameters?.moon), distanceRow(moon.distance),
    row(bn ? 'চাঁদ ওঠে' : 'Moonrise', at(pass?.rise)),
    row(bn ? 'চাঁদ ডোবে' : 'Moonset', at(pass?.set)),
    row(bn ? 'পরবর্তী দশা' : 'Next phase', nextPhaseName(phase,bn))
  ].join('');
  // v5.8.0: Sun table | plate | Moon table
  left.innerHTML = card(bn ? 'সূর্য' : 'Sun', `<ul class="fact-list">${sunRows}</ul>`, 'xp-table');
  right.innerHTML = card(bn ? 'চাঁদ' : 'Moon', `<ul class="fact-list">${moonRows}</ul>`, 'xp-table');
  // Below: coordinates and the instrument controls
  const lat = Math.abs(state.lat).toFixed(4), lon = Math.abs(state.lon).toFixed(4);
  const lst = ((localSiderealDegrees(now, state.lon) % 360) + 360) % 360 / 15;
  const lstText = `${pad(Math.floor(lst))}:${pad(Math.floor((lst % 1) * 60))}`;
  const sky=plateState.S;
  const tw=sky?.day?.twilight;
  const clockAt=ms=>Number.isFinite(ms)?fmt(new Date(ms)):'—';
  const twilight=[[-6,'Civil','সাধারণ'],[-12,'Nautical','নৌ'],[-18,'Astronomical','জ্যোতির্বৈজ্ঞানিক']];
  below.innerHTML = '';
  renderAstroSkyPanel(now);
  // The clock schedule is the variable-height member of the pair.
  renderTimeView();
  syncExpandedLayout();
  astroViewKey = `${Math.floor(now.getTime() / 60000)}|${lang()}`;
  translateRenderedText();
}

function updateAstroViewLive() {
  if (currentPage !== 'astro') return;
  const key = `${Math.floor(Date.now() / 60000)}|${lang()}`;
  if (key !== astroViewKey || (!$('changePole') || ($('astroSkyPanel').hidden && plateState.S))) renderAstroView();
}

function focusPrayer(now = new Date()) {
  const next = nextScheduledPrayer(now);
  const open = getActiveEvents(now);
  const raw = open.find(event => event.kind === 'fard') || open[0] || null;
  // One authoritative morning state: Ishraq until it is recorded or its half ends, then Duha.
  // After Ishraq is recorded early, Duha is not open yet, so there is no active voluntary window.
  const earlyDone = !!(raw?.key === 'duha' && dayRecord(raw.date, false).morning?.ishraq);
  let active = morningView(raw, now, earlyDone);
  if (active && now < active.start) active = null;
  const focus = active || next || null;
  const pref = focus?.start instanceof Date && focus?.end instanceof Date
    ? preferredWindow(focus.key, focus.start, focus.end, state.profile.school, { earlyEnd: focus.earlyEnd, friday: focus.key === 'dhuhr' && focus.date?.getDay() === 5, eid: focus.eid || '' })
    : null;
  return { now, next, active, focus, pref, phase: preferredState(pref, now) };
}

function preferredCopy(pref, phase, bn, now = new Date()) {
  void now;
  if (!pref || phase === 'none') return null;
  const note = bn ? pref.bn : pref.en;
  if (phase === 'upcoming') return { title: bn ? 'উত্তম অংশ এখনো খোলেনি।' : 'The preferred part of this waqt has not opened yet.', gold: false, note };
  if (phase === 'active') return { title: bn ? 'এই ওয়াক্তের উত্তম অংশ এখন খোলা।' : 'The preferred part of this waqt is open.', gold: true, note };
  if (phase === 'expired') return { title: bn ? 'উত্তম অংশ পার হয়েছে। ওয়াক্ত এখনো খোলা।' : 'The preferred part has passed. The window is still open.', gold: false, note };
  return null;
}
function paintPreferred(now = new Date()) {
  const card = $('timePreferred');
  if (!card) return;
  const { active, pref, phase } = focusPrayer(now);
  const copy = active ? preferredCopy(pref, phase, lang() === 'bn', now) : null;
  card.hidden = !copy;
  card.classList.toggle('is-best', !!copy?.gold);
  if (!copy) return;
  const title = $('timePreferredTitle');
  const count = $('timePreferredCount');
  if (title) title.textContent = copy.title;
  if (count) { count.textContent = ''; count.hidden = true; count.classList.toggle('is-range', /–/.test(String(copy.count))); }
  const note = $('timePreferredNote');
  if (note) note.textContent = copy.note || '';
}

/* Where the day is, in a short word and one sentence. After Isha this follows the
   night (early, late, almost midnight), not the fact that the sun once set. */
function hourAware(now, bn) {
  const h = now.getHours();
  const m = now.getMinutes();
  const say = (enWord, bnWord, enLine, bnLine) => ({ word: bn ? bnWord : enWord, line: bn ? bnLine : enLine });
  if (h < 4) return say('Past midnight', 'মধ্যরাত পেরিয়েছে', 'Midnight has passed. The night is still quiet.', 'মধ্যরাত পেরিয়েছে। রাত এখনো শান্ত।');
  if (h < 5 || (h === 5 && m < 20)) return say('Near dawn', 'ভোরের কাছে', 'Dawn is close.', 'ভোর কাছে।');
  if (h < 9) return say('Morning', 'সকাল', 'The morning is open.', 'সকাল খোলা।');
  if (h < 11) return say('Late morning', 'শেষ সকাল', 'The morning is nearly over.', 'সকাল প্রায় শেষ।');
  if (h < 14) return say('Midday', 'দুপুর', 'It is the middle of the day.', 'এখন দিনের মাঝামাঝি।');
  if (h < 16) return say('Afternoon', 'বিকেল', 'The afternoon is underway.', 'বিকেল চলছে।');
  if (h < 18) return say('Late afternoon', 'বিকেলের শেষ', 'The day is closing.', 'দিন শেষের দিকে।');
  if (h < 20) return say('Evening', 'সন্ধ্যা', 'It is evening.', 'এখন সন্ধ্যা।');
  if (h < 22) return say('Night', 'রাত', 'The night is underway.', 'রাত চলছে।');
  if (h === 23 && m >= 15) return say('Almost midnight', 'প্রায় মধ্যরাত', 'It is almost midnight.', 'মধ্যরাত প্রায় এসে গেছে।');
  return say('Late night', 'গভীর রাত', 'It is late. The night is quiet.', 'রাত গভীর। চারদিক শান্ত।');
}
function timeAware(now = new Date(), bn = false) {
  const say = (enWord, bnWord, enLine, bnLine) => ({ word: bn ? bnWord : enWord, line: bn ? bnLine : enLine });
  const day = startOfDay(now);
  const times = getTimes(day);
  const tomorrow = getTimes(addDays(day, 1));
  const yesterday = getTimes(addDays(day, -1));
  const { fajr, sunrise, dhuhr, asr, maghrib, isha } = times || {};
  const nextFajr = tomorrow?.fajr;
  if (!(fajr && sunrise && dhuhr && asr && maghrib && isha && nextFajr)) return hourAware(now, bn);
  const minsUntil = date => (date.getTime() - now.getTime()) / 60000;
  if (now < fajr) {
    const nightStart = yesterday?.maghrib || addMinutes(fajr, -8 * 60);
    const span = fajr.getTime() - nightStart.getTime();
    const along = span > 0 ? (now.getTime() - nightStart.getTime()) / span : 1;
    if (minsUntil(fajr) <= 40) return say('Near dawn', 'ভোরের কাছে', 'Dawn is close. The sun has not risen.', 'ভোর কাছে। সূর্য এখনো ওঠেনি।');
    if (along >= 2 / 3) return say('Last of the night', 'রাতের শেষ', 'This is the last part of the night.', 'এখন রাতের শেষ ভাগ।');
    if (now.getHours() === 0 && now.getMinutes() < 20) return say('Midnight', 'মধ্যরাত', 'It is midnight.', 'এখন মধ্যরাত।');
    return say('Past midnight', 'মধ্যরাত পেরিয়েছে', 'Midnight has passed. The night is still quiet.', 'মধ্যরাত পেরিয়েছে। রাত এখনো শান্ত।');
  }
  if (now < sunrise) return say('Dawn', 'ভোর', 'It is dawn. The sun has not risen.', 'ভোর হয়েছে। সূর্য এখনো ওঠেনি।');
  if (now < dhuhr && minsUntil(dhuhr) <= 50) return say('Late morning', 'শেষ সকাল', 'The morning is nearly over.', 'সকাল প্রায় শেষ।');
  if (now < dhuhr) return say('Morning', 'সকাল', 'The morning is open.', 'সকাল খোলা।');
  if (now < asr) return say('Midday', 'দুপুর', 'It is the middle of the day.', 'এখন দিনের মাঝামাঝি।');
  if (now < maghrib && minsUntil(maghrib) <= 40) return say('Late afternoon', 'বিকেলের শেষ', 'The day is closing.', 'দিন শেষের দিকে।');
  if (now < maghrib) return say('Afternoon', 'বিকেল', 'The afternoon is underway.', 'বিকেল চলছে।');
  if (now < isha && (now.getTime() - maghrib.getTime()) / 60000 <= 25) return say('Sunset', 'সূর্যাস্ত', 'The sun has just set. Twilight is still in the sky.', 'সূর্য এইমাত্র ডুবেছে। গোধূলি এখনো আকাশে।');
  if (now < isha) return say('Evening', 'সন্ধ্যা', 'It is evening, between Maghrib and Isha.', 'সন্ধ্যা, মাগরিব ও ইশার মাঝে।');
  const midnight = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  const toMidnight = minsUntil(midnight);
  const sinceIsha = (now.getTime() - isha.getTime()) / 60000;
  if (toMidnight <= 45) return say('Almost midnight', 'প্রায় মধ্যরাত', 'It is almost midnight.', 'মধ্যরাত প্রায় এসে গেছে।');
  if (sinceIsha <= 80) return say('Early night', 'রাতের শুরু', 'The night has just begun.', 'রাত এইমাত্র শুরু হয়েছে।');
  if (now.getHours() >= 22 || toMidnight <= 100) return say('Late night', 'গভীর রাত', 'It is late. The night is quiet.', 'রাত গভীর। চারদিক শান্ত।');
  return say('Night', 'রাত', 'The night is underway.', 'রাত চলছে।');
}

/* Voluntary worship that is actually open now. One or two sentences, never a timetable. */
function openWorshipLine(now, bn) {
  const keys = new Set(prayerDayEvents(now).filter(event => event.kind === 'voluntary' && now >= event.start && now < event.end).map(event => event.key));
  const bits = [];
  if(keys.has('duha')){
    const ev = prayerDayEvents(now).find(event => event.key === 'duha' && now >= event.start && now < event.end);
    const done = !!dayRecord(ev?.date || startOfDay(now), false).morning?.ishraq;
    const phase = done ? 'duha' : (now < quarterDay(getTimes(now)) ? 'ishraq' : 'duha');
    // After Ishraq is recorded early the morning waits for Duha; do not call it open yet.
    if (ev && (phase === 'ishraq' || now >= ev.earlyEnd)) {
      const name = morningName(phase, lang());
      bits.push(bn ? 'এখন ' + name + 'র সময়।' : 'It’s time for ' + name + '.');
    }
  }
  if (keys.has('awwabin')) bits.push(bn ? 'মাগরিব ও ইশার মাঝের সময় আওয়াবিনের।' : 'The time between Maghrib and Isha is for Awwabin.');
  if (keys.has('tahajjud')) bits.push(bn ? 'রাতের শেষ তৃতীয়াংশ শুরু হয়েছে, তাই এখন তাহাজ্জুদের সময়।' : 'The last third of the night has begun, so this is the time for Tahajjud.');
  else if (keys.has('qiyam')) bits.push(bn ? 'ইশার পর রাত কিয়ামুল লাইলের জন্য খোলা।' : 'After Isha, the night is open for Qiyam al-Layl.');
  if (keys.has('tarawih')) bits.push(bn ? 'এটি রমজানের রাত, তারাবিহ খোলা।' : 'This is a Ramadan night, so Tarawih is open.');
  return bits.slice(0, 2).join(' ');
}

/* A pause, in words, only when it is happening or it is the next thing that changes the waqt. */
function pauseSentence(now, bn, paused) {
  if (paused?.key === 'zawal') return bn ? 'সূর্য মধ্যবিন্দুতে, তাই এই বিরতিতে নামাজ বন্ধ।' : 'The sun is at its peak, so prayer is paused until it moves on.';
  if (paused?.key === 'sunrise') return bn ? 'সূর্য উঠছে, তাই এই কয়েক মিনিট নামাজ বন্ধ।' : 'The sun is rising, so prayer pauses for these few minutes.';
  if (paused?.key === 'sunset') return bn ? 'সূর্য ডুবছে, তাই নফল নামাজ এই শেষ মিনিটগুলোতে বন্ধ।' : 'The sun is setting, so voluntary prayer pauses in these last minutes.';
  const times = getTimes(startOfDay(now));
  if (!times) return '';
  if (times.zawalEnd && now >= times.zawalEnd && now < addMinutes(times.zawalEnd, 45)) return bn ? 'জাওয়াল পার হয়েছে।' : 'Zawal has passed.';
  if (times.zawalStart && now < times.zawalStart && now >= times.ishraqStart) return bn ? 'যোহরের আগে সূর্য মধ্যবিন্দুতে পৌঁছালে নামাজ একটু থেমে যাবে।' : 'Before Dhuhr the sun reaches its peak, and prayer pauses for that short while.';
  if (times.asr && times.maghrib && now >= times.asr && now < times.maghrib && now >= addMinutes(times.maghrib, -45)) return bn ? 'সূর্য ডোবার আগে নফল নামাজ থেমে যায়।' : 'Voluntary prayer pauses as the sun sets.';
  return '';
}

function gapLead(now, bn, paused) {
  if (paused?.key === 'zawal') return bn ? 'সূর্য মধ্যবিন্দুতে। যোহর এই বিরতির পর শুরু হয়।' : 'The sun is at its peak. Dhuhr begins once this pause ends.';
  if (paused?.key === 'sunrise') return bn ? 'সূর্য উঠছে। এই ছোট বিরতির পর সকালের নফল শুরু হয়।' : 'The sun is rising. The morning voluntary prayers begin after this short pause.';
  if (paused?.key === 'sunset') return bn ? 'সূর্য ডুবছে। মাগরিব সূর্যাস্তের পর।' : 'The sun is setting. Maghrib begins after sunset.';
  const times = getTimes(startOfDay(now));
  if (!times) return bn ? 'এই মুহূর্তে কোনো ফরজ ওয়াক্ত চলছে না।' : 'No obligatory waqt is open right now.';
  if (now < times.fajr) return bn ? 'রাতের শেষ ভাগ। ফজর এখনো শুরু হয়নি।' : 'The last part of the night. Fajr has not begun.';
  if (now < times.sunrise) return bn ? 'ফজর শেষ। এখন সূর্যোদয়ের আগের সময়।' : 'Fajr has ended. This is the time before the sun rises.';
  if (now < (times.zawalStart || times.dhuhr)) return bn ? 'সকাল খোলা। সূর্য উঠেছে, যোহর এখনো হয়নি।' : 'The morning is open. The sun is up, and Dhuhr has not begun.';
  return bn ? 'এই মুহূর্তে কোনো ফরজ ওয়াক্ত চলছে না।' : 'No obligatory waqt is open right now.';
}

/* Parts of the open waqt that are not recorded yet. The completion card lists only what is. */
function stillOpenLine(event, bn) {
  if (!event?.start) return '';
  const record = dayRecord(event.date, false);
  const missing = [];
  if (event.kind !== 'fard' || shiaMode()) {
    const layer = event.kind === 'fard' ? 'fard' : 'voluntary';
    if (!record[layer]?.[event.key]) missing.push(bn ? 'এই নামাজ' : 'This prayer');
  } else {
    for (const part of eventParts(event)) {
      if (record[part.layer]?.[part.key]) continue;
      if (part.layer === 'fard') missing.push(event.key === 'dhuhr' && event.date.getDay() === 5 ? (bn ? 'ফরজ (জুমা বা যোহর)' : 'Fard (Jumu‘ah or Dhuhr)') : (bn ? 'ফরজ' : 'Fard'));
      else {
        const slot = findSlot(part.layer, part.key);
        missing.push(slot ? slotShortLabel(slot, event.date, bn ? 'bn' : 'en') : part.key);
      }
    }
  }
  if (!missing.length) return bn ? 'এই ওয়াক্তের সব অংশ রেকর্ড হয়েছে।' : 'Every part of this waqt is recorded.';
  const total = (event.kind !== 'fard' || shiaMode()) ? 1 : eventParts(event).length;
  if (missing.length === total) return '';
  return bn ? `এখনো রেকর্ড হয়নি: ${missing.join(' · ')}।` : `Still to record: ${missing.join(' · ')}.`;
}

function renderTimeView() {
  const root = $('timeCards');
  if (!root) return;
  const now = new Date();
  const bn = lang() === 'bn';
  const n = value => (bn ? localizeDigits(value) : String(value));
  const times = getTimes(startOfDay(now));
  const { next, active, phase } = focusPrayer(now);
  const paused = activeProhibited(now)[0] || null;
  const activeFard = getActiveEvents(now).find(event => event.kind === 'fard') || null;
  const nextName = next ? occurrenceName(next) : '';
  const pauseName = paused ? PROHIBITED_LABELS[paused.key][bn ? 'bn' : 'en'] : '';
  const guide = active?.phase ? PRAYER_GUIDANCE[active.phase] : active ? (active.key === 'dhuhr' && active.date.getDay() === 5 ? PRAYER_GUIDANCE.jumuah : PRAYER_GUIDANCE[active.key]) : null;
  // Left: what this part of the day is. The only countdown stays on the right.
  const left = [];
  left.push(`<div class="eyebrow">${bn ? 'নামাজের নির্দেশনা' : 'Prayer guide'}</div>`);
  const activeName = active?.key === 'duha' ? morningName(active.phase,lang()) : active && slotName(active.key,active.date);
  const statusName = paused ? pauseName : active ? activeName : (paused ? pauseName : (bn ? 'ওয়াক্তের মাঝখানে' : 'Between prayers'));
  const lead = active
    ? (guide ? (bn ? guide.historyBn : guide.history) : '')
    : gapLead(now, bn, paused);
  left.push(`<h2 class="clock-status-name">${escapeHtml(statusName)}</h2>`);
  const factCard = inner => `<article class="clock-fact-card">${inner}</article>`;
  const cards = [];
  if (lead) cards.push(factCard(`<p class="clock-status-lead">${escapeHtml(lead)}</p>`));
  if (paused && active) cards.push(factCard(`<p>${escapeHtml(bn ? 'ওয়াক্ত চলছে, কিন্তু এই বিরতিতে নামাজ বন্ধ।' : 'The waqt is still open, but prayer is paused for this interval.')}</p>`));
  cards.push(`<article class="clock-fact-card clock-preferred preferred-period${phase === 'active' && active ? ' is-best' : ''}" id="timePreferred" hidden><p class="pref-status-label" id="timePreferredTitle"></p><div class="clock-preferred-count" id="timePreferredCount" hidden></div><p id="timePreferredNote"></p></article>`);
  cards.push(factCard(`<p class="clock-status-when">${escapeHtml(timeAware(now, bn).line)}</p>`));
  const worship = openWorshipLine(now, bn);
  if (worship) cards.push(factCard(`<p>${escapeHtml(worship)}</p>`));
  const pauseLine = pauseSentence(now, bn, paused);
  if (pauseLine) cards.push(factCard(`<p>${escapeHtml(pauseLine)}</p>`));
  if (active?.key === 'dhuhr' && active.date.getDay() === 5) cards.push(factCard(`<p>${escapeHtml(bn ? 'যাঁরা জামাতে যান, তাঁদের জন্য জুমুআ যোহরের জায়গা নেয়। খুতবার সময় মসজিদ ঠিক করে, অ্যাপ অনুমান করে না।' : 'Jumu‘ah replaces Dhuhr for those who attend. The mosque sets the khutbah; this app does not guess it.')}</p>`));
  if (guide) cards.push(factCard(`<p class="clock-status-rakahs">${escapeHtml(bn ? guide.bn : guide.rakahs)}</p><p class="muted clock-status-guide">${escapeHtml(bn ? guide.guideBn : guide.guide)}</p>`));
  const openLine = active ? stillOpenLine(active, bn) : '';
  if (openLine) cards.push(factCard(`<p class="clock-status-open">${escapeHtml(openLine)}</p>`));
  left.push(`<div class="clock-status-facts">${cards.join('')}</div>`);
  $('clockHeroLeft').innerHTML = left.join('');
  // Right: the countdown that matters and the day's timings
  const until = paused ? paused.end : (active ? active.end.getTime() : (next ? next.start.getTime() : NaN));
  const label = paused
    ? (bn ? 'এই নিষিদ্ধ সময়ে বাকি' : 'Remaining in this prohibited time')
    : active ? (bn ? 'এই ওয়াক্ত শেষ হতে বাকি' : 'Remaining in this prayer') : (bn ? 'পরবর্তী নামাজ শুরু হতে' : 'Until the next prayer');
  const countName = paused ? pauseName : (active ? activeName : nextName);
  const timing = [];
  const transition=upcomingTransition(now);
  if (times) {
    const day = startOfDay(now);
    const rows = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter(k => times[k])
      .map(key => ({key, kind: 'fard', start: times[key]}));
    rows.push(...prohibitedIntervals(times).map(item => ({...item, kind: 'pause'})));
    rows.push(...getVoluntaryEvents(day, times).flatMap(splitMorning));
    // Stable order keeps voluntary windows beneath the prayer that opens them.
    for (const e of rows.sort((a, b) => a.start - b.start)) {
      const title = e.kind === 'pause' ? PROHIBITED_LABELS[e.key][lang()] : e.phase ? morningName(e.phase,lang()) : slotName(e.key, day);
      const range = fmt(e.start) + (e.end ? '–' + fmt(e.end) : '');
      const current = e.end ? now >= e.start && now < e.end : activeFard?.key === e.key && dateKey(activeFard.date) === dateKey(day);
      const upcoming = transition?.at===+e.start && transition.key===e.key;
      const prefix = upcoming ? (bn ? 'পরবর্তী · ' : 'Next · ') : '';
      const cls = 'time-' + e.kind + (current ? ' is-now' : upcoming ? ' is-next' : '');
      timing.push(`<li class="${cls}" data-event="${e.key}"><span>${prefix}${escapeHtml(title)}</span><strong>${escapeHtml(range)}</strong></li>`);
    }
  }
  $('clockHeroRight').innerHTML = `<div class="eyebrow">${bn ? 'সময়সূচি ও কাউন্টডাউন' : 'Schedule & countdown'}</div><p class="clock-count-label">${escapeHtml(label)}</p><div class="clock-count-big${phase === 'active' && !paused ? ' is-gold' : ''}" id="timeMainCount" data-until="${Number.isFinite(until) ? until : ''}">${Number.isFinite(until) ? digitsHtml(countdown(until - now.getTime())) : '—'}</div><p class="clock-count-name">${escapeHtml(countName)}</p><ul class="fact-list clock-timings">${timing.join('')}</ul>`;
  $('clockHeroRight').dataset.day = dateKey(now);
  $('clockHeroCount').innerHTML = '';
  if (currentPage === 'astro') { paintPreferred(now); return; }
  // Below: completion and the sky. Rak‘ahs now live in Current Status, so they are not said twice.
  const sun = hasLocation() ? sunPosition(now, state.lat, state.lon) : null;
  const moon = hasLocation() ? moonPosition(now, state.lat, state.lon) : null;
  const pass = hasLocation() ? moonPass(now, state.lat, state.lon) : null;
  const sky = [];
  if (times?.solarNoon) sky.push(`<li><span>${bn ? 'সৌর মধ্যাহ্ন' : 'Solar noon'}</span><strong>${escapeHtml(fmt(times.solarNoon))}</strong></li>`);
  if (sun) sky.push(`<li><span>${bn ? 'সূর্য' : 'Sun'}</span><strong>${escapeHtml(bn ? localizeDigits(Math.round(sun.altitude)) + '° / ' + localizeDigits(Math.round(sun.azimuth)) + '°' : Math.round(sun.altitude) + '° alt · ' + Math.round(sun.azimuth) + '° az')}</strong></li>`);
  if (moon) sky.push(`<li><span>${bn ? 'চাঁদ' : 'Moon'}</span><strong>${escapeHtml(bn ? localizeDigits(Math.round(moon.altitude)) + '° / ' + localizeDigits(Math.round(moon.azimuth)) + '°' : Math.round(moon.altitude) + '° alt · ' + Math.round(moon.azimuth) + '° az')}</strong></li>`);
  if (pass?.rise) sky.push(`<li><span>${bn ? 'চাঁদ ওঠে' : 'Moonrise'}</span><strong>${escapeHtml(fmt(pass.rise))}</strong></li>`);
  if (pass?.set) sky.push(`<li><span>${bn ? 'চাঁদ ডোবে' : 'Moonset'}</span><strong>${escapeHtml(fmt(pass.set))}</strong></li>`);
  const completion = paused ? instrumentPrayer(null,false,bn,now) : active ? (() => {
    const lines = summaryLines(active);
    const actions = eventIgnored(active) ? ignoredRowHtml(active.kind, active.key, active.date)
      : `${!eventClosed(active) ? ignoreButtonHtml(active.kind, active.key, dateKey(active.date)) : ''}${instrumentEventButton(active,bn,'timeOpenEvent')}`;
    return `<section class="astro-prayer-block instrument-completion">
      <div class="eyebrow">${bn ? 'রেকর্ড' : 'COMPLETION'}</div>
      <h3 class="astro-prayer-name">${escapeHtml(occurrenceName(active))}</h3>
      <div class="instrument-detail">${lines.length ? `<ul class="summary-lines">${lines.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`
        : `<span>${bn ? 'এখনো কিছু রেকর্ড হয়নি।' : 'Nothing is recorded for this event yet.'}</span>`}</div>
      <div class="time-record-actions">${actions}</div></section>`;
  })() : instrumentPrayer(null,false,bn,now);
  const recordCard = `<article class="page-card panel instrument-record"><div class="astro-prayer-pair">${completion}${instrumentPrayer(next,true,bn,now)}</div></article>`;
  root.innerHTML = `${recordCard}<article class="page-card panel"><div class="eyebrow">${bn ? 'জ্যোতির্বিজ্ঞান' : 'SKY NOW'}</div><ul class="fact-list">${sky.join('')}</ul></article>`;
  syncExpandedLayout();
  bindIgnoreButtons(root); // v3.0.7 A
  paintPreferred(now);
  void n;
}

function openSettings() {
  leaveClockPage(false);
  homeScrollTop = window.scrollY || 0;
  currentPage = 'settings';
  $('homeView').hidden = true;
  $('countdownView').hidden = true;
  $('timeView').hidden = true;
  $('astroView').hidden = true;
  $('weeklyDayView').hidden = true;
  if ($('historyView')) $('historyView').hidden = true;
  $('prayerView').hidden = true;
  $('settingsView').hidden = false;
  paintNavButton();
  syncSettingsControls();
  translateRenderedText();
  window.scrollTo(0, 0);
}

function openHome() {
  if (!hasLocation()) {
    showToast('Set your location with a Google Maps link or coordinates first.');
    openSettings();
    return;
  }
  const previous = currentPage;
  currentPage = 'home';
  leaveClockPage(previous === 'time' || previous === 'astro');
  $('settingsView').hidden = true;
  $('countdownView').hidden = true;
  $('timeView').hidden = true;
  $('astroView').hidden = true;
  $('weeklyDayView').hidden = true;
  if ($('historyView')) $('historyView').hidden = true;
  $('prayerView').hidden = true;
  $('homeView').hidden = false;
  paintNavButton();
  countdownState = null;
  render();
  if (previous !== 'home') window.setTimeout(() => window.scrollTo(0, homeScrollTop), 0);
}

function renderEventReminderSettings() {
  const root = $('eventReminderSettings');
  if (!root) return;
  const bn = lang() === 'bn';
  // Same control as "Remind me before a prayer begins": any whole number 0–180 (0 = off).
  root.innerHTML = preBeginItems().map(item => {
    const label = bn ? (item.bn || item.en) : item.en;
    const value = Number(state.reminders[item.key] || 0);
    return `<div class="event-reminder-row"><label for="reminder-${item.key}">${escapeHtml(label)}</label><span class="pre-reminder-field"><input id="reminder-${item.key}" class="pre-reminder-input" type="number" inputmode="numeric" min="0" max="${PRE_REMINDER_MAX}" step="1" value="${value}" data-reminder-key="${item.key}" aria-label="${escapeHtml(bn ? `${label}-এর সময় শেষ হওয়ার কত মিনিট আগে স্মরণ করাবে` : `Minutes before the ${label} period ends`)}"><small>${bn ? 'মিনিট আগে' : 'min before'}</small></span></div>`;
  }).join('');
  root.querySelectorAll('[data-reminder-key]').forEach(input => input.addEventListener('change', event => {
    const key = event.target.dataset.reminderKey;
    const minutes = parseReminderMinutes(event.target.value);
    if (minutes === null) {
      event.target.value = Number(state.reminders[key] || 0);
      showToast('Enter whole minutes from 0 to 180');
      return;
    }
    if (minutes) state.reminders[key] = minutes; else delete state.reminders[key];
    event.target.value = minutes;
    save();
  }));
}

/* Minutes before a scheduled prayer begins: any whole number 0–180 (0 = off).
   The five prayers, and voluntary prayers that have their own start (not Rawatib). */
function preBeginItems() {
  const hijriNow = currentHijriDate(new Date());
  const excluded = shiaMode() ? [...SHIA_EXCLUDED_VOLUNTARY,'ishraq'] : [];
  return [...FARD, ...REMINDER_VOLUNTARY].filter(item => !excluded.includes(item.key))
    .filter(item => reminderRowVisible(item.key, hijriNow));
}
function renderPreReminderSettings() {
  const root = $('preReminderSettings');
  if (!root) return;
  const bn = lang() === 'bn';
  root.innerHTML = preBeginItems().map(item => {
    const label = bn ? (item.bn || item.en) : item.en;
    const value = Number(state.preReminders[item.key] || 0);
    return `<div class="event-reminder-row"><label for="pre-reminder-${item.key}">${escapeHtml(label)}</label><span class="pre-reminder-field"><input id="pre-reminder-${item.key}" class="pre-reminder-input" type="number" inputmode="numeric" min="0" max="${PRE_REMINDER_MAX}" step="1" value="${value}" data-pre-reminder-key="${item.key}" aria-label="${escapeHtml(bn ? `${label}-এর কত মিনিট আগে স্মরণ করাবে` : `Minutes before ${label} begins`)}"><small>${bn ? 'মিনিট আগে' : 'min before'}</small></span></div>`;
  }).join('');
  root.querySelectorAll('[data-pre-reminder-key]').forEach(input => input.addEventListener('change', event => {
    const key = event.target.dataset.preReminderKey;
    const minutes = parseReminderMinutes(event.target.value);
    if (minutes === null) {
      event.target.value = Number(state.preReminders[key] || 0);
      showToast('Enter whole minutes from 0 to 180');
      return;
    }
    if (minutes) state.preReminders[key] = minutes; else delete state.preReminders[key];
    event.target.value = minutes;
    save();
  }));
}

/* Preferred-time reminders (src/preferred-reminders.js). Two tabs, each with its own switch and a lead time per prayer that
   really has a preferred period on today's schedule (Ja'fari mode and the date decide which rows exist). */
let prefTab = 'begin';
function prefScheduleEvents(now = new Date()) {
  const today = startOfDay(now);
  const out = [];
  for (const date of [addDays(today, -1), today, addDays(today, 1)]) {
    const times = getTimes(date);
    const nextTimes = getTimes(addDays(date, 1));
    if (!times || !nextTimes) continue;
    out.push(...getFardEvents(date, times, nextTimes), ...getVoluntaryEvents(date, times, nextTimes));
  }
  return out;
}

function renderPrefReminderSettings() {
  const bn = lang() === 'bn';
  const todayEvents = prefScheduleEvents().filter(event => dateKey(event.date) === dateKey(new Date()));
  const keys = supportedKeys(todayEvents, state.profile.school);
  const school = state.profile.school;
  for (const kind of ['begin', 'end']) {
    const Kind = kind === 'begin' ? 'Begin' : 'End';
    const enable = $(`prefEnable${Kind}`);
    if (enable) enable.checked = !!state.prefReminders[kind].enabled;
    const rows = $(`prefRows${Kind}`);
    if (!rows) continue;
    rows.classList.toggle('is-off', !state.prefReminders[kind].enabled);
    rows.innerHTML = keys.length ? keys.map(key => {
      const event = todayEvents.find(item => item.key === key);
      const pref = event ? preferredWindow(key, event.start, event.end, school, { friday: key === 'dhuhr' && event.date.getDay() === 5, eid: event.eid || '' }) : null;
      const label = prayerName(key);
      const stored = state.prefReminders[kind].minutes;
      // Same control as the other timing sections: 0–180 whole minutes, 0 = off.
      const value = Object.prototype.hasOwnProperty.call(stored, key) ? Number(stored[key]) || 0 : 0;
      const when = pref ? `${fmt(pref.start)} – ${fmt(pref.end)}` : '';
      return `<div class="event-reminder-row pref-row"><label for="pref-${kind}-${key}"><span class="pref-name">${escapeHtml(label)}</span><small class="pref-window">${bn ? 'উত্তম সময়' : 'Preferred'} ${escapeHtml(when)}</small></label><span class="pre-reminder-field"><input id="pref-${kind}-${key}" class="pre-reminder-input" type="number" inputmode="numeric" min="0" max="180" step="1" value="${value}" data-pref-kind="${kind}" data-pref-key="${key}"${state.prefReminders[kind].enabled ? '' : ' disabled'} aria-label="${escapeHtml(bn ? `${label}: ${kind === 'begin' ? 'উত্তম সময় শুরুর কত মিনিট আগে' : 'উত্তম সময় শেষের কত মিনিট আগে'}` : `${label}: minutes before the preferred time ${kind === 'begin' ? 'begins' : 'ends'}`)}"><small>${bn ? 'মিনিট আগে' : 'min before'}</small></span></div>`;
    }).join('') : `<p class="form-note">${bn ? 'আজ কোনো নামাজের উত্তম সময় নেই।' : 'No prayer has a preferred period today.'}</p>`;
    rows.querySelectorAll('[data-pref-key]').forEach(input => input.addEventListener('change', event => {
      const k = event.target.dataset.prefKind, key = event.target.dataset.prefKey;
      const minutes = parseReminderMinutes(event.target.value);
      if (minutes === null) {
        const prev = state.prefReminders[k].minutes;
        event.target.value = Object.prototype.hasOwnProperty.call(prev, key) ? String(prev[key]) : '0';
        showToast(bn ? 'এখানে ০ থেকে ১৮০ পর্যন্ত পূর্ণসংখ্যা লিখুন' : 'Enter whole minutes from 0 to 180');
        return;
      }
      if (minutes) state.prefReminders[k].minutes[key] = minutes; else delete state.prefReminders[k].minutes[key];
      event.target.value = String(minutes);
      save();
    }));
  }
  setPrefTab(prefTab);
}

function setPrefTab(kind) {
  prefTab = kind === 'end' ? 'end' : 'begin';
  document.querySelectorAll('[data-pref-tab]').forEach(tab => {
    const on = tab.dataset.prefTab === prefTab;
    tab.classList.toggle('is-active', on);
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
  });
  $('prefPanelBegin').hidden = prefTab !== 'begin';
  $('prefPanelEnd').hidden = prefTab !== 'end';
}

function initPrefReminderSettings() {
  if (!$('prefReminders') || $('prefReminders').dataset.ready) return;
  $('prefReminders').dataset.ready = '1';
  document.querySelectorAll('[data-pref-tab]').forEach(tab => {
    tab.addEventListener('click', () => setPrefTab(tab.dataset.prefTab));
    tab.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      setPrefTab(prefTab === 'begin' ? 'end' : 'begin');
      $(prefTab === 'begin' ? 'prefTabBegin' : 'prefTabEnd').focus();
    });
  });
  document.querySelectorAll('[data-pref-enable]').forEach(box => box.addEventListener('change', event => {
    state.prefReminders[event.target.dataset.prefEnable].enabled = event.target.checked;
    save();
    renderPrefReminderSettings();
  }));
}

function syncSettingsControls() {
  fillThemeSelect();
  $('themeSelect').value = state.manualTheme;
  $('languageSelect').value = state.language;
  $('soundToggle').checked = state.sound;
  const tickSound = $('tickSoundToggle');
  if (tickSound) tickSound.checked = state.tickSound !== false;
  $('tickStyleSelect').value = state.tickStyle;
  $('clockFormatSelect').value = state.clock;
  if ($('tempUnitSelect')) $('tempUnitSelect').value = state.tempUnit === 'f' ? 'f' : 'c';
  renderUiFontSelect();
  appearanceControls();
  renderProfileSettings();
  $('compactToggle').checked = state.compact;
  $('notificationsToggle').checked = state.notifications;
  renderEventReminderSettings();
  renderPreReminderSettings();
  renderPrefReminderSettings();
  renderHijriAdjust();
  if ($('blessedProgressToggle')) $('blessedProgressToggle').checked = state.blessedProgress !== false;
  $('latitude').value = hasLocation() ? state.lat : '';
  $('longitude').value = hasLocation() ? state.lon : '';
  if ($('cityName') && !$('cityName').value && currentTown) $('cityName').value = currentTown.name || '';
  if ($('countryName') && !$('countryName').value && currentTown) $('countryName').value = (COUNTRY_NAMES && COUNTRY_NAMES[currentTown.cc]) || currentTown.cc || '';
  $('startupToggle').checked = !!state.startup;
  if ($('showRewardText')) $('showRewardText').checked = state.showRewardText !== false;
  if ($('voluntarySeconds')) $('voluntarySeconds').value = state.recognitionPace.voluntary;
  $('savedLocationText').textContent = hasLocation() ? 'Saved location' : 'Location not configured';
  $('savedCoordinates').textContent = hasLocation() ? `${state.lat.toFixed(6)}, ${state.lon.toFixed(6)}` : '—';
  for (const [key, value] of Object.entries(state.adjustments)) {
    const input = $(`adjust-${key}`);
    if (input) input.value = value;
  }
}

function renderSettingsSummary() {
  renderSettingsIntervals();
  renderReadingSettings();
  renderHijriAdjust();
  if ($('savedLocationText')) {
    $('savedLocationText').textContent = hasLocation() ? 'Saved location' : 'Location not configured';
    $('savedCoordinates').textContent = hasLocation() ? `${state.lat.toFixed(6)}, ${state.lon.toFixed(6)}` : '—';
  }
}

function useMapLink() {
  const text = $('mapsLink').value.trim();
  if (!text) {
    setTranslatedText('mapLinkNote', 'Paste a Google Maps share link first.');
    return;
  }
  if (!isGoogleMapsUrl(text)) {
    setTranslatedText('mapLinkNote', 'Enter a valid Google Maps HTTPS link.');
    return;
  }
  const coords = parseCoordinates(text);
  if (!coords) {
    setTranslatedText('mapLinkNote', 'This Maps link does not contain readable coordinates. Shortened links cannot be expanded offline; copy the latitude and longitude from Maps and enter them below.');
    return;
  }
  $('latitude').value = coords.lat;
  $('longitude').value = coords.lon;
  setTranslatedText('mapLinkNote', `Coordinates found: ${coords.lat.toFixed(6)}, ${coords.lon.toFixed(6)}. Select Save location to store them on this device.`);
}

function applyPlaceHit(hit) {
  if (!hit) return;
  $('latitude').value = hit.lat;
  $('longitude').value = hit.lon;
  if ($('cityName')) $('cityName').value = hit.name || '';
  if ($('countryName')) $('countryName').value = (COUNTRY_NAMES && COUNTRY_NAMES[hit.cc]) || hit.cc || '';
  if ($('placeSearchNote')) setTranslatedText('placeSearchNote', `Coordinates filled: ${hit.lat.toFixed(5)}, ${hit.lon.toFixed(5)}. Select Save location to store them.`);
}

async function searchCityCountry() {
  const city = $('cityName')?.value.trim() || '';
  const country = $('countryName')?.value.trim() || '';
  const box = $('placeSearchResults');
  if (!city) {
    if (box) { box.hidden = true; box.innerHTML = ''; }
    if ($('placeSearchNote')) setTranslatedText('placeSearchNote', 'Enter a city name to search the offline list.');
    return;
  }
  const towns = await ensureTowns(); // v4.0.0: same helper as the town line
  const hits = searchPlace(city, country, towns, { limit: 8 });
  if (!hits.length) {
    if (box) { box.hidden = true; box.innerHTML = ''; }
    if ($('placeSearchNote')) setTranslatedText('placeSearchNote', 'No matching city was found in the offline list. Try a different spelling or add the country.');
    return;
  }
  if (hits.length === 1) {
    applyPlaceHit(hits[0]);
    if (box) { box.hidden = true; box.innerHTML = ''; }
    return;
  }
  if (box) {
    box.hidden = false;
    box.innerHTML = hits.map((hit, i) => `<button type="button" class="place-hit" data-place-hit="${i}">${escapeHtml(hit.name)}${hit.cc ? `, ${escapeHtml((COUNTRY_NAMES && COUNTRY_NAMES[hit.cc]) || hit.cc)}` : ''} <small>${hit.lat.toFixed(3)}, ${hit.lon.toFixed(3)}</small></button>`).join('');
    box.querySelectorAll('[data-place-hit]').forEach(btn => btn.addEventListener('click', () => {
      applyPlaceHit(hits[Number(btn.dataset.placeHit)]);
      box.hidden = true;
    }));
  }
  if ($('placeSearchNote')) setTranslatedText('placeSearchNote', `${hits.length} places found. Choose one, then Save location.`);
}

async function saveLocation() {
  const city = $('cityName')?.value.trim() || '';
  const country = $('countryName')?.value.trim() || '';
  if (city && (!($('latitude').value.trim()) || !($('longitude').value.trim()))) {
    const hits = searchPlace(city, country, await ensureTowns(), { limit: 1 });
    if (hits[0]) applyPlaceHit(hits[0]);
  }
  const latText = $('latitude').value.trim();
  const lonText = $('longitude').value.trim();
  const lat = Number(latText);
  const lon = Number(lonText);
  if (!latText || !lonText || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    setTranslatedText('locationStatus', 'Enter valid coordinates: latitude −90 to 90, longitude −180 to 180.');
    return;
  }
  state.lat = lat;
  state.lon = lon;
  setCivilZone(locationTimeZone());
  selectedDate=startOfDay(new Date());
  state.place = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  currentTown = null; // v3.0.7 C: looked up again for the new coordinates
  townKey = '';
  save();
  refreshTown(true);
  weatherOnLocationChange(); // v4.1.0: the weather follows the new place at once
  setTranslatedText('locationStatus', 'Location saved locally on this device.');
  translateRenderedText();
  showToast('Location saved');
  openHome();
}

/* ---- Locking of marked events (src/tick-lock.js) ------------------------- */
function lockContext(date) {
  const times = getTimes(date);
  const nextTimes = getTimes(addDays(date, 1));
  const afterTimes = getTimes(addDays(date, 2));
  if (!times || !nextTimes) return { events: [], nextFajr: null };
  const events = [...getFardEvents(date, times, nextTimes), ...getVoluntaryEvents(date, times, nextTimes)];
  if (afterTimes) events.push(...getFardEvents(addDays(date, 1), nextTimes, afterTimes));
  return { events, nextFajr: nextTimes.fajr };
}

function lockItem(layer, key) {
  const slot = layer === 'sunnah' || layer === 'nafl' ? findSlot(layer, key) : null;
  return { kind: layer, key, prayer: slot ? slot.prayer : undefined };
}

/** Is this ticked item locked now, and which event's start locked it. */
function lockState(layer, key, date, now = new Date()) {
  const dayStr = dateKey(date);
  const ctx = lockContext(startOfDay(date));
  const lock = lockInstant(lockItem(layer, key), ctx.events, ctx.nextFajr);
  const sealed = !!dayRecord(date, false).locked?.[lockKey(layer, key)];
  const locked = sealed || dayIsLocked(dayStr, dateKey(progressDate(now)), state.lockWatermark) || (!!lock && now.getTime() >= lock.at);
  return { locked, by: lock ? lock.by : null };
}

/** "Locked after Dhuhr began" in the current language, or '' when not locked. */
function lockTipFor(layer, key, date, now = new Date()) {
  const { locked, by } = lockState(layer, key, date, now);
  if (!locked) return '';
  const byDate = by === 'fajr' ? addDays(startOfDay(date), 1) : startOfDay(date);
  return lockTip(by ? slotName(by, byDate) : null, lang());
}

/** Small lock icon with a tooltip. Inside a button it is decoration only (the button itself is focusable and carries the text). */
/* v3.0.8 item 9 (polish): a rak‘ah count stays on the same line as its word ("2 Jumu’ah", "৪ রাকাত") in narrow circles. */
export function keepCountWithWord(label) { return String(label ?? '').replace(/([0-9\u09E6-\u09EF]+) (?=\S)/g, '$1\u00a0'); }
function lockMarkHtml(tip, inButton = false) {
  return inButton
    ? `<span class="lock-mark" aria-hidden="true" data-lock-tip="${escapeHtml(tip)}"></span>`
    : `<span class="lock-mark" role="img" tabindex="0" aria-label="${escapeHtml(tip)}" data-lock-tip="${escapeHtml(tip)}"></span>`;
}

/** Remember locks as they happen (so a clock set back never re-opens them) and advance the date watermark. */
function sealLocks(now = new Date()) {
  const day = progressDate(now);
  const times = getTimes(day);
  const dhuhrStarted = !!(times?.dhuhr && now >= times.dhuhr);
  let changed = false;
  const watermark = nextWatermark(state.lockWatermark, dateKey(day), addDaysKey, dhuhrStarted);
  if (watermark !== state.lockWatermark) { state.lockWatermark = watermark; changed = true; }
  for (const target of [addDays(day, -1), day]) {
    const record = state.history[dateKey(target)];
    if (!record) continue;
    const ctx = lockContext(target);
    changed = sealRecord(record, (layer, key) => ({ item: lockItem(layer, key), events: ctx.events, nextFajr: ctx.nextFajr }), now) || changed;
  }
  if (changed) save();
}

function togglePrayer(kind, key, dateText) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText || '');
  if (!match) return;
  const eventDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // v3.0.4 C: a recorded tick changes only from the Prayer record page (no toast, no sound).
  if (dayRecord(eventDate, false)[kind]?.[key]) return;
  const event = findRecordableEvent(kind, key, eventDate);
  const lock = event ? lockInstant(lockItem(kind, key), lockContext(eventDate).events, lockContext(eventDate).nextFajr) : null;
  if (!event || !recordingOpen(event.start, event.end, lock && lock.at, new Date())) {
    showToast('This prayer event is not currently available.');
    renderLiveEvents();
    return;
  }
  // A tick only selects: the tick sound plays, nothing counts until Mark Complete.
  const pend = pendingDay(eventDate);
  const target = pend[kind] || (pend[kind] = {});
  const on = !target[key];
  if (on && kind === 'fard' && partOrderLocks(key, eventDate).get('fard')) return; // v3.0.5: a later circle is ticked
  if (on) target[key] = true; else delete target[key];
  savePending();
  playSelectSound(layerOf(kind, key), on);
  render();
}

function markEventComplete(kind, key, dateText, { late = false } = {}) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText || '');
  if (!match) return;
  const eventDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const event = findRecordableEvent(kind, key, eventDate);
  const now = new Date();
  // v3.0.4 E: under "Revise previous prayer" the same completion flow runs after the time has ended,
  // until the existing record-window lock; what it records is marked "recorded after its time".
  const granted = late && event && now >= event.end && eventRecoveryGranted(event); // v3.0.7 G: opened by recovery (rule B)
  if (granted && !recoveryRuleHolds(now)) { showToast(lang() === 'bn' ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`); return; }
  const lateOk = granted || (late && event && now >= event.end && !eventClosed(event)
    && !dayIsLocked(dateKey(event.date), dateKey(progressDate(now)), state.lockWatermark) && reviseOpen(event, now));
  if (!event || (!lateOk && (now < event.start || now >= event.end))) {
    showToast('This prayer event is not currently available.');
    renderLiveEvents();
    return;
  }
  if(key==='duha' && (eventClosed(event)&&!granted || now<event.earlyEnd&&dayRecord(event.date,false).morning?.ishraq))return;
  const pend = pendingDay(eventDate, false);
  const morningPhase=key==='duha'?phaseKey(event,now):null;
  if(morningPhase && !granted && (pend.morningPhase!==morningPhase || !validMorningCount(morningPhase,pend.rakahs?.duha))){
    showToast(lang()==='bn'?'আগে কত রাকাত পড়েছেন তা বেছে নিন।':'Select the number of rak‘ahs you prayed first.');
    return;
  }
  const before = dayLayers(eventDate);
  const record = dayRecord(eventDate);
  // Mark Complete records the event's main tick (if it is not recorded yet) and, v3.0.4 C, everything
  // selected on the card; then it closes the card. Circles left empty stay empty.
  const layer = layerOf(kind, key);
  const bucket = record[layer] || (record[layer] = {});
  const friday = kind === 'fard' && key === 'dhuhr' && eventDate.getDay() === 5;
  let newlyTicked = false;
  if (friday) {
    if (!shownFridayFard(record)) {
      if (pend.fridayFard === 'dhuhr') applyFridayFard(record, 'dhuhr'); else applyFridayFard(record, 'jumuah'); // the selected choice; Jumu’ah when none
      newlyTicked = true;
    }
  } else if (!bucket[key]) {
    bucket[key] = true;
    newlyTicked = true;
  }
  if (lateOk && newlyTicked) noteLate(record, `${kind}:${key}`, event, true);
  if (friday) {
    if (!(granted && !newlyTicked && record.at?.['fard:dhuhr'])) (record.at || (record.at = {}))['fard:dhuhr'] = [Math.max(0, Math.round((Date.now() - event.start.getTime()) / 60000)), now.getHours() * 60 + now.getMinutes()];
  } else if (record[layer]?.[key] && !(granted && !newlyTicked && record.at?.[`${layer}:${key}`])) { // v3.0.7 G: a recovery keeps the Fard's own time
    (record.at || (record.at = {}))[`${layer}:${key}`] = [Math.max(0, Math.round((Date.now() - event.start.getTime()) / 60000)), now.getHours() * 60 + now.getMinutes()];
  }
  if (kind === 'fard') {
    for (const part of prayerParts(key)) {
      if (part.layer === 'fard' || !pend[part.layer]?.[part.slot.key]) continue;
      const target = record[part.layer] || (record[part.layer] = {});
      if (target[part.slot.key]) continue;
      target[part.slot.key] = true;
      noteLate(record, `${part.layer}:${part.slot.key}`, event, true);
    }
  } else if (pend.rakahSets?.[key] && Number(pend.rakahs?.[key]) > 0) {
    record.rakahSets ||= {};
    record.rakahs ||= {};
    record.rakahSets[key] = pend.rakahSets[key];
    record.rakahs[key] = Number(pend.rakahs[key]);
  }
  if (kind === 'voluntary' && key === 'duha' && !lateOk) {
    const phase = morningPhase;
    const count = pend.rakahs.duha;
    (record.morning ||= {})[phase] = { time: +now, count };
    const total = (record.morning.ishraq?.count || 0) + (record.morning.duha?.count || 0);
    if (total) {
      (record.rakahs ||= {}).duha = total;
      (record.rakahSets ||= {}).duha = ticksForTotal('duha', total);
    }
  }
  if (kind === 'voluntary' && key === 'qiyam' && newlyTicked) {
    // v4.6.3: Qiyam al-Layl stays Qiyam. It is not rewritten as Tahajjud because of the hour.
    record.qiyamPart = 'other';
  }
  (record.closed ||= {})[`${kind}:${key}`] = true;
  clearPendingEvent(kind, key, eventDate);
  save();
  savePending();
  const after = dayLayers(eventDate);
  const rakahs = kind === 'fard'
    ? (friday ? fridayFardRakahs(record) || FARD_RAKAHS[key] : FARD_RAKAHS[key])
    : Number(record.rakahs?.[key] || 0);
  if (key === 'duha' && !newlyTicked) {
    render();
    showToast(lang() === 'bn' ? 'অতিরিক্ত দুহা রেকর্ড হয়েছে' : 'Additional Duha recorded');
    return;
  }
  playLayerSound(layerOf(kind, key), true, before, after);
  noteRecognition(before, after, {
    kinds: [kind === 'voluntary' ? 'voluntary' : layerOf(kind, key)], kind, key, rakahs, other: false, date: eventDate,
    recovered: !!(lateOk && now >= event.end), fridayChoice: friday ? fridayFardChoice(record) : null
  }); // v4.0.0: the reward names exactly this event
  render();
  const { summary } = after;
  if (summary.great) showToast(praiseTitle('great', { lang: lang(), dateKey: dateKey(eventDate), refresh: lineRefreshCount }));
  else if (summary.good) showToast(praiseTitle('good', { lang: lang(), dateKey: dateKey(eventDate), refresh: lineRefreshCount }));
  else showToast('Prayer marked complete');
}

/* Gregorian and Hijri date inside the Local time card. The two Intl formatters are built once per
   language and the text is only rewritten when the day (or language) changes, so the 1 s tick stays cheap. */
let clockDateStamp = '';
function paintClockDate(now, force = false) {
  const hijriDay = islamicCalendarDateAt(now);
  const stamp = `${lang()}|${dateKey(now)}|${dateKey(hijriDay)}|${hijriShift()}|${ephemerisReady()}|${state.lat}|${state.lon}`;
  if (!force && stamp === clockDateStamp) return;
  clockDateStamp = stamp;
  $('dateLabel').textContent = dayName(now);
  const bn = lang() === 'bn';
  const parts = hijriParts(hijriDay);
  const hijri = parts ? hijriDateText(parts, bn) : '—';
  $('hijriDateLabel').textContent = bn ? hijri.replace(/\s*যুগ$/, ' হিজরি') : hijri;
  const source = $('hijriSourceLabel');
  if (source) {
    const crescent = hijriByCrescent(hijriDay);
    source.hidden = !crescent;
    source.textContent = crescent ? HIJRI_SOURCE_LABEL[bn ? 'bn' : 'en'] : '';
  }
  paintClockTicks();
}

function updateClock() {
  if (bootAnimating) return;
  switchAppearance();
  const now = new Date();
  setDigits($('liveClock'), formatClock(new Date(), { lang: lang(), clock: state.clock, seconds: true })); // v3.0.7 I
  paintClockDate(now);
  paintAnalogClock(now);
  updateSky();
}

/* Smooth sweep: the analog hands turn every animation frame, so the second hand glides. v3.0.7 H: each hand is its own
   overlaid SVG layer (#clockHourLayer, #clockMinuteLayer, #clockSecondLayer) turned with a CSS transform (will-change), so
   the dial below is not repainted on every frame. Same artwork, same place, same look. */
let analogSweep = 0;
function ensureAnalogSweep() {
  if (analogSweep) return;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  const step = () => {
    analogSweep = requestAnimationFrame(step);
    if (document.hidden || bootMotion) return;
    paintAnalogClock(new Date());
  };
  analogSweep = requestAnimationFrame(step);
}

/* ---- v4.1.0 weather card (src/weather.js, Open-Meteo, no key) -------------------------------------------------------
   Half of the clock card. Fresh readings every 15 minutes, and at once on coming back online, waking the computer,
   switching back to the app or changing the location. The next 7 days are saved; offline (or when a refresh fails)
   the card shows the saved forecast for this hour, tagged Forecast with the time it was saved. With nothing saved it
   says so — no invented numbers. "Updated N min ago" and the hourly row move on by themselves. */
const weather = { cache: null, loading: false, failed: false, lastTick: Date.now(), timer: 0, renderKey: '' };
function loadWeatherCache() {
  try { const c = JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY) || 'null'); return c && c.v === 1 && Array.isArray(c.hourly) ? c : null; } catch { return null; }
}
function weatherCacheHere() {
  weather.cache ||= loadWeatherCache();
  return hasLocation() && cacheMatches(weather.cache, state.lat, state.lon) ? weather.cache : null;
}
function isOnline() { return typeof navigator === 'undefined' || navigator.onLine !== false; }
async function fetchWeather(reason = 'interval') {
  if (!hasLocation() || weather.loading) return;
  if (!isOnline()) { weather.failed = true; renderWeather(true); return; }
  const url = weatherUrl(state.lat, state.lon);
  const airUrl = airQualityUrl(state.lat, state.lon);
  if (!url) return;
  weather.loading = true;
  renderWeather(true);
  const lat = state.lat, lon = state.lon;
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const stop = ctrl ? setTimeout(() => ctrl.abort(), 15000) : 0;
  try {
    const res = await fetch(url, { signal: ctrl?.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const cache = normalizeWeather(await res.json(), { lat, lon, fetchedAt: Date.now() });
    if (!cache) throw new Error('unusable response');
    cache.air = null;
    if (airUrl) {
      try {
        const airRes = await fetch(airUrl, { signal: ctrl?.signal, cache: 'no-store' });
        if (airRes.ok) cache.air = normalizeAir(await airRes.json());
      } catch { cache.air = null; }
    }
    if (!cache.air && cacheMatches(weather.cache, lat, lon)) cache.air = weather.cache.air || null;
    if (lat === state.lat && lon === state.lon) {
      weather.cache = cache;
      weather.failed = false;
      try { localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(cache)); } catch { /* storage full: the card still shows it */ }
    }
  } catch {
    weather.failed = true;
  } finally {
    clearTimeout(stop);
    weather.loading = false;
    void reason;
    renderWeather(true);
  }
}
function weatherDue() {
  const c = weatherCacheHere();
  return !c || Date.now() - c.fetchedAt >= REFRESH_MS;
}
function initWeather() {
  weather.cache = loadWeatherCache();
  renderWeather(true);
  if (weatherDue()) fetchWeather('start');
  // one minute tick: refresh when due, notice a wake (the tick paused for a while), move "N min ago" and the hours on
  weather.timer = window.setInterval(() => {
    const now = Date.now();
    const slept = now - weather.lastTick > 150000;
    weather.lastTick = now;
    if (slept || weatherDue()) fetchWeather(slept ? 'wake' : 'interval');
    else renderWeather();
  }, 60000);
  window.addEventListener('online', () => fetchWeather('online'));
  window.addEventListener('offline', () => renderWeather(true));
  window.addEventListener('focus', () => { const c = weatherCacheHere(); if (!c || Date.now() - c.fetchedAt > 120000) fetchWeather('focus'); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { const c = weatherCacheHere(); if (!c || Date.now() - c.fetchedAt > 120000) fetchWeather('visible'); } });
}
function weatherOnLocationChange() { weather.failed = false; renderWeather(true); fetchWeather('location'); }
function weatherPlaceDate(ms) {
  return weatherWall(weatherCacheHere(),ms);
}
function wxHour(ms) {
  const d = weatherPlaceDate(ms);
  const hh = d.getUTCHours();
  const mm = d.getUTCMinutes();
  if (state.clock === '12h') {
    const suffix = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 || 12;
    const text = mm ? `${h12}:${String(mm).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`;
    return lang() === 'bn' ? bnDayPeriodWord(hh) + ' ' + localizeDigits(text.split(' ')[0]) : text;
  }
  const h = String(hh).padStart(2,'0')+(mm ? ':'+String(mm).padStart(2,'0') : '');
  return lang() === 'bn' ? localizeDigits(h) : h;
}
function wxDayName(ms, bn) {
  const d = weatherPlaceDate(ms);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12));
  return civilFormat(bn ? 'bn-BD' : 'en-GB', { weekday: 'short', timeZone: 'UTC' }).format(utc);
}
function sunRiseSet(moment = new Date()) {
  // Reference-latitude prayer times are not physical crossings at a polar site.
  const times=getTimes(startOfDay(moment));
  return times && {sunrise:times.solarRise, sunset:times.solarSet};
}
/* ---- v5.8.0 symmetrical expanded pages: one panel system for the weather panel (clock page) and the sky panel
   (astrolabe page). Same blocks, same row counts, same tile heights, so both pages come out the same size. */
const xpTile = (label, valueHtml, o = {}) => '<div class="xp-tile' + (o.cls ? ' ' + o.cls : '') + '"' + (o.tip ? ' data-tip="' + escapeHtml(o.tip) + '"' : '') + (o.thr ? ' data-thr="' + o.thr + '"' : '') + '><div class="xp-tl">' + escapeHtml(label) + '</div><div class="xp-tv">' + valueHtml + '</div></div>';
const xpVal = (text, unit = '') => escapeHtml(text) + (unit ? '<small>' + escapeHtml(unit) + '</small>' : '');
function xpPanel(p) {
  const groups = p.groups.map(g => '<div class="xp-grp xp-span-' + g.span + '"><div class="xp-gl">' + escapeHtml(g.title) + '</div><div class="xp-gg xp-cols-' + g.span + '">' + g.tiles.join('') + '</div></div>').join('');
  return '<div class="xp-eyebrow">' + p.title + '</div><div class="xp-blkA">' + p.hero + '<div class="xp-ga">' + p.gridA.join('') + '</div></div><div class="xp-blkB">' + groups + '</div>' +
    '<div class="xp-eyebrow">' + p.hoursTitle + '</div><div class="xp-hrs">' + p.hours.join('') + '</div><div class="xp-eyebrow">' + p.weekTitle + '</div><div class="xp-wk">' + p.week.join('') + '</div>';
}
const xpCell = (time, icon, value, right, tip) => '<div class="xp-cell"' + (tip ? ' data-tip="' + escapeHtml(tip) + '"' : '') + '><span class="xp-ct">' + escapeHtml(time) + '</span>' + (icon ? '<span class="xp-ci">' + icon + '</span>' : '') + '<b>' + value + '</b><span class="xp-cr">' + escapeHtml(right) + '</span></div>';
const xpCard = (head, right, sub, rows, cls = '') => '<div class="xp-wc' + (cls ? ' ' + cls : '') + '"><div class="xp-wh"><b>' + escapeHtml(head) + '</b>' + (right ? '<span>' + right + '</span>' : '') + '</div>' + (sub ? '<div class="xp-wsub">' + escapeHtml(sub) + '</div>' : '') + rows.join('') + '</div>';
const xpRow = (k, v) => '<div class="xp-wr"><span>' + k + '</span><b>' + escapeHtml(v) + '</b></div>';
const xpLine = text => '<div class="xp-wl">' + escapeHtml(text) + '</div>';
function xpDate(date, bn, withYear = true) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) return '—';
  const o = { weekday: 'short', day: 'numeric', month: 'short' };
  if (withYear) o.year = 'numeric';
  try { return civilFormat(bn ? 'bn-BD' : 'en-GB', o).format(date).replace(/,/g, ''); } catch { return date.toDateString(); }
}
const HIJRI_MONTH_NAMES = [['Muharram', 'মুহাররম'], ['Safar', 'সফর'], ['Rabi‘ al-Awwal', 'রবিউল আউয়াল'], ['Rabi‘ al-Thani', 'রবিউস সানি'], ['Jumada al-Ula', 'জমাদিউল আউয়াল'], ['Jumada al-Akhirah', 'জমাদিউস সানি'], ['Rajab', 'রজব'], ['Sha‘ban', 'শাবান'], ['Ramadan', 'রমজান'], ['Shawwal', 'শাওয়াল'], ['Dhu al-Qa‘dah', 'জিলকদ'], ['Dhu al-Hijjah', 'জিলহজ']];
const hijriMonthName = (m, bn) => (HIJRI_MONTH_NAMES[(m - 1 + 12) % 12] || ['', ''])[bn ? 1 : 0];
const ODEH_WORDS = { A: ['Odeh zone A · visible to the naked eye', 'ওদেহ অঞ্চল A · খালি চোখে দৃশ্যমান'], B: ['Odeh zone B · optics; naked eye in excellent sky', 'ওদেহ অঞ্চল B · যন্ত্রে; চমৎকার আকাশে খালি চোখে'], C: ['Odeh zone C · optical aid only', 'ওদেহ অঞ্চল C · শুধু যন্ত্রে'], D: ['Odeh zone D · not visible even with optics', 'ওদেহ অঞ্চল D · যন্ত্রেও দেখা যায় না'] };
const dateOfDayNumber = n => { const v = ymdOfDayNumber(n); return new Date(v.y, v.m - 1, v.d, 12); };
const KAABA = { lat: 21.4225, lon: 39.8262 };
function qiblaBearing(lat, lon) {
  const R = Math.PI / 180, kl = KAABA.lat * R, kL = KAABA.lon * R, la = lat * R, lo = lon * R;
  return (Math.atan2(Math.sin(kL - lo), Math.cos(la) * Math.tan(kl) - Math.sin(la) * Math.cos(kL - lo)) / R + 360) % 360;
}
const cot = deg => 1 / Math.tan(deg * Math.PI / 180);
/** prayer thresholds as sun altitudes for the day of now (user's method and madhab); also used for the plate circles */
function skyThresholds(now = new Date()) {
  if (!hasLocation()) return [];
  const day = startOfDay(now), t = getTimes(day);
  if (!t) return [];
  const p = sanitizeProfile(state.profile), m = CALCULATION_METHODS[p.method] || {};
  const alt = d => (d instanceof Date && Number.isFinite(d.getTime()) ? sunPosition(d, state.lat, state.lon).altitude : NaN);
  const noon = t.solarNoon || t.dhuhr;
  const noonAlt = alt(noon), dec = noon ? sunPosition(noon, state.lat, state.lon).declination : 0;
  const zd = Math.abs(state.lat - dec);
  const asrAlt = f => Math.atan(1 / (f + Math.tan(zd * Math.PI / 180))) * 180 / Math.PI;
  const own = p.school === 'hanafi' ? 2 : 1;
  const ishraqAt = t.sunrise ? t.ishraqStart : null;
  const list = [
    { key: 'fajr', at: t.fajr, alt: Number.isFinite(m.fajr) ? -m.fajr : alt(t.fajr) },
    { key: 'sunrise', at: t.sunrise, alt: -0.833 },
    { key: 'ishraq', at: ishraqAt, alt: alt(ishraqAt) },
    { key: 'zawal', at: noon, alt: noonAlt },
    { key: 'asr', at: t.asr, alt: asrAlt(own), factor: own },
    { key: 'asrref', at: null, alt: asrAlt(own === 2 ? 1 : 2), factor: own === 2 ? 1 : 2 },
    { key: 'maghrib', at: t.maghrib, alt: Number.isFinite(m.maghribAngle) ? -m.maghribAngle : -0.833 },
    { key: 'isha', at: t.isha, alt: Number.isFinite(m.isha) ? -m.isha : alt(t.isha) }
  ];
  return list.filter(x => Number.isFinite(x.alt));
}
/* Coming-up facts, computed once per local day and place (the eclipse search runs after the page is shown). */
const comingCache = { key: '', data: null, eclipse: undefined, eclipseKey: '' };
function findNextMoonPhase(now, target) {
  if (!ephemerisReady()) return null;
  const el = ms => preciseMoonPhase(new Date(ms)).elongation;
  let t = now.getTime(), prev = el(t);
  for (let i = 0; i < 32 * 24; i++) {
    const t2 = t + 3600000, e = el(t2);
    const hit = target === 'new' ? (prev > 300 && e < 60) : (prev < 180 && e >= 180);
    if (hit) {
      let lo = t, hi = t2;
      for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2, em = el(mid); const past = target === 'new' ? em < 60 : em >= 180; if (past) hi = mid; else lo = mid; }
      return new Date((lo + hi) / 2);
    }
    t = t2; prev = e;
  }
  return null;
}
function kaabaOverheadDays(now, count = 2) {
  const out = [];
  const decAt = ms => sunPosition(new Date(ms), KAABA.lat, KAABA.lon).declination - KAABA.lat;
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 9, 20);
  let prev = decAt(base);
  for (let d = 1; d < 420 && out.length < count; d++) {
    const ms = base + d * 86400000, cur = decAt(ms);
    if (Math.sign(cur) !== Math.sign(prev)) {
      const day = Math.abs(cur) < Math.abs(prev) ? ms : ms - 86400000;
      // the instant of transit at Makkah: highest altitude near local noon
      let lo = day - 2 * 3600000, hi = day + 2 * 3600000;
      const altAt = x => sunPosition(new Date(x), KAABA.lat, KAABA.lon).altitude;
      for (let k = 0; k < 40; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (altAt(a) < altAt(b)) lo = a; else hi = b; }
      const at = new Date(Math.round((lo + hi) / 2 / 60000) * 60000);
      if (at > now) out.push({ at, alt: altAt(at.getTime()) });
    }
    prev = cur;
  }
  return out;
}
function comingUp(now) {
  const key = dateKey(now) + '|' + state.lat + '|' + state.lon + '|' + ephemerisReady();
  if (comingCache.key === key && comingCache.data) return comingCache.data;
  const data = { hijri: null, crescent: null, ramadan: null, white: null, kaaba: [], newMoon: null, fullMoon: null, eid: null };
  try {
    if (ephemerisReady()) {
      const n0 = dayNumberOfLocalDate(now);
      const h = crescentHijriOfDay(n0, state.lat, state.lon);
      if (h) {
        data.hijri = h;
        const k = lunationOf(h.year, h.month);
        const start = monthStartEvening(k, state.lat, state.lon);
        const evening = kk => monthStartEvening(kk, state.lat, state.lon);
        // the evening of the 29th of this month (or of the next month once it has passed)
        let kk = k, s0 = start;
        if (s0 != null && n0 > s0 + 29) { kk = k + 1; s0 = monthStartEvening(kk, state.lat, state.lon); }
        if (s0 != null) {
          const eve = s0 + 29, cr = eveningCrescent(eve, state.lat, state.lon);
          const nextStart = evening(kk + 1);
          data.crescent = { day: eve, cr, month: hijriOfLunation(kk + 1), firstDay: nextStart != null ? nextStart + 1 : null };
        }
        const findMonth = month => { for (let j = 0; j < 14; j++) { const hh = hijriOfLunation(k + j); if (hh.month !== month) continue; const e = monthStartEvening(k + j, state.lat, state.lon); if (e != null && e + 1 >= n0) return { k: k + j, hh, e }; } return null; };
        const ram = findMonth(9);
        if (ram) data.ramadan = { ...ram, cr: eveningCrescent(ram.e, state.lat, state.lon) };
        const eid = findMonth(10);
        if (eid) data.eid = { ...eid, cr: eveningCrescent(eid.e, state.lat, state.lon) };
        // white days 13-15 of this month, or the next one when they have passed
        for (let j = 0; j < 2; j++) { const e = monthStartEvening(k + j, state.lat, state.lon); if (e == null) continue; const first = e + 13; if (first + 2 >= n0) { data.white = { from: first, to: first + 2, month: hijriOfLunation(k + j) }; break; } }
      }
      data.newMoon = findNextMoonPhase(now, 'new');
      data.fullMoon = findNextMoonPhase(now, 'full');
    }
    data.kaaba = kaabaOverheadDays(now, 2);
  } catch (error) { console.warn('Sky panel', error); }
  comingCache.key = key; comingCache.data = data;
  return data;
}
function scheduleEclipseSearch(now) {
  const key = dateKey(now) + '|' + state.lat + '|' + state.lon;
  if (comingCache.eclipseKey === key || !ephemerisReady()) return;
  comingCache.eclipseKey = key; comingCache.eclipse = undefined;
  // 36 windows of 20 days (about two years), one window per timer tick so the page never stalls
  let from = new Date(now), i = 0;
  const step = () => {
    if (comingCache.eclipseKey !== key) return;
    let hit = null;
    try { hit = nextEclipse(from, state.lat, state.lon); } catch { hit = null; }
    i++;
    if (!hit && i < 36) { from = new Date(from.getTime() + 20 * 86400000); setTimeout(step, 15); return; }
    comingCache.eclipse = hit;
    if (currentPage === 'astro') renderAstroSkyPanel(new Date());
  };
  setTimeout(step, 60);
}
const SKY_STATE_WORDS = { day: ['Day', 'দিন'], civil: ['Civil twilight', 'বেসামরিক গোধূলি'], nautical: ['Nautical twilight', 'নৌ গোধূলি'], astronomical: ['Astronomical twilight', 'জ্যোতির্বৈজ্ঞানিক গোধূলি'], night: ['Night', 'রাত'] };
const skyStateOf = alt => (alt > -0.833 ? 'day' : alt > -6 ? 'civil' : alt > -12 ? 'nautical' : alt > -18 ? 'astronomical' : 'night');
const THR_NAMES = { fajr: ['Fajr', 'ফজর'], sunrise: ['Sunrise', 'সূর্যোদয়'], ishraq: ['Ishraq', 'ইশরাক'], zawal: ['Zawāl', 'জাওয়াল'], asr: ['Asr', 'আসর'], asrref: ['Asr', 'আসর'], maghrib: ['Maghrib', 'মাগরিব'], isha: ['Isha', 'ইশা'] };
/* ---------- v8.1.0 expanded astrolabe: the three lower cards ----------
   The upper Sun–Astrolabe–Moon hero is unchanged. Below it:
   1. The Celestial Sky — one full-width card, six categories in a responsive 3 × 2 grid.
   2. Tonight's Sky — observation planning for the coming night.
   3. Upcoming Celestial Events — chronological phases, showers, encounters and local eclipses.
   Every value is computed from DE442S / BSC5 / IAU boundaries / IMO shower list (src/celestial-guide.js). */
const guideState = { key: '', data: null, pending: '', eclipseKey: '', solar: undefined, lunar: undefined };
const GUIDE_BUCKET_MS = 10 * 60000;
const CG_PHASE = { day: ['Day', 'দিন'], civil: ['Civil twilight', 'বেসামরিক গোধূলি'], nautical: ['Nautical twilight', 'নৌ গোধূলি'], astronomical: ['Astronomical twilight', 'জ্যোতির্জ্ঞানিক গোধূলি'], night: ['Astronomical night', 'জ্যোতির্জ্ঞানিক রাত'] };
const CG_MOON = { none: ['None', 'নেই'], low: ['Low', 'কম'], moderate: ['Moderate', 'মাঝারি'], high: ['High', 'বেশি'] };
const CG_QUALITY = { good: ['Good', 'ভালো'], fair: ['Fair', 'মোটামুটি'], poor: ['Poor', 'দুর্বল'], low: ['Low', 'নিচু'], none: ['No dark window', 'অন্ধকার সময় নেই'] };
const CG_DIGITS = '০১২৩৪৫৬৭৮৯';
function cgDigits(text, bn) { return bn ? String(text).replace(/[0-9]/g, d => CG_DIGITS[d]) : String(text); }
function cgSigned(v, dp, bn) { const x = Number(v); if (!Number.isFinite(x)) return '—'; return cgDigits(`${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(dp)}`, bn) + '°'; }
function cgDeg(v, dp, bn) { const x = Number(v); if (!Number.isFinite(x)) return '—'; return cgDigits(`${x < 0 ? '−' : ''}${Math.abs(x).toFixed(dp)}`, bn) + '°'; }
function cgAbs(v, dp, bn) { const x = Number(v); if (!Number.isFinite(x)) return '—'; return cgDigits(Math.abs(x).toFixed(dp), bn); }
function cgMag(v, bn) { const x = Number(v); if (!Number.isFinite(x)) return '—'; return cgDigits(`${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(1)}`, bn) + (bn ? ' মান' : ' mag'); }
function cgCount(n, bn) { return cgDigits(Math.round(Number(n) || 0).toLocaleString('en-US'), bn); }
function cgHours(ms, bn) { const m = Math.round(Math.max(0, ms) / 60000), h = Math.floor(m / 60), mm = m % 60; return cgDigits(bn ? `${h} ঘ ${String(mm).padStart(2, '0')} মি` : `${h} h ${String(mm).padStart(2, '0')} m`, bn); }
function cgDate(ms, bn, withYear = true) {
  if (!Number.isFinite(ms)) return '—';
  const o = { day: 'numeric', month: 'short' }; if (withYear) o.year = 'numeric';
  try { return civilFormat(bn ? 'bn-BD' : 'en-GB', o).format(new Date(ms)).replace(/,/g, ''); } catch { return new Date(ms).toDateString(); }
}
function cgTime(ms) { if (!Number.isFinite(ms)) return '—'; const d = new Date(ms); d.setSeconds(0, 0); return fmt(d); }
function cgInDays(ms, now, bn) { const d = Math.ceil((ms - now) / 86400000); if (d <= 0) return bn ? 'আজ' : 'Today'; if (d === 1) return bn ? 'আগামীকাল' : 'Tomorrow'; return bn ? `${cgDigits(d, bn)} দিন পরে` : `in ${d} days`; }
function cgRow(k, v) { return `<div class="sky-cat-row"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`; }
function cgCon(abbr, bn) { const c = abbr && SKY_NAMES.constellations?.[abbr]; if (!c) return '—'; if (bn) return c.bn; return c.en === abbr ? abbr : `${c.en} (${abbr})`; }
function cgBody(id, bn) { const b = SKY_NAMES.bodies?.[id]; return b ? (bn ? b.bn : b.en) : id; }
function cgStar(s, bn) { if (!s) return '—'; const nm = SKY_NAMES.stars?.[s.hr]; if (nm) return bn ? nm.bn : nm.en; return s.desig ? s.desig : (bn ? 'এইচআর ' : 'HR ') + cgDigits(s.hr, bn); }
function cgCategory(key, title, rows) { return `<section class="sky-cat" data-cat="${key}"><h3>${escapeHtml(title)}</h3>${rows.join('')}</section>`; }
function cgMwVerdict(tonight, bn) {
  const w = tonight.mwBest;
  if (!w) return bn ? 'আজ রাতে দেখা যায় না' : 'Not visible tonight';
  const hours = (w.end - w.start) / 3600000;
  const level = hours >= 2 && (tonight.moonLevel === 'none' || tonight.moonLevel === 'low') ? ['Good', 'ভালো'] : hours >= 1 ? ['Fair', 'মোটামুটি'] : ['Brief', 'সংক্ষিপ্ত'];
  return level[bn ? 1 : 0];
}
function bindChangePole() {
  const btn = $('changePole');
  if (!btn) return;
  btn.onclick = () => {
    platePole = -(platePole || Math.sign(state.lat) || 1);
    renderSkyPlate(new Date(), true);
    renderAstroView();
    setTimeout(() => $('changePole')?.focus({ preventScroll: true }), 0);
  };
}
function buildCelestialGuide(now) {
  const S = plateState.S;
  if (!S || !kernelReady() || !ephemerisReady()) return null;
  const ms = now.getTime(), lat = state.lat, lon = state.lon;
  try {
    return {
      ms,
      cs: celestialSky(S, ms, lat, lon, plateData.cen, CONSTELLATION_LINES),
      tonight: tonightPlan(S, ms, lat, lon),
      phases: nextMoonPhases(ms),
      showers: nextMeteorShowers(ms, lat, lon, 3),
      conjunctions: nextConjunctions(ms, lat, lon, 3),
      oppositions: nextOppositions(ms)
    };
  } catch (error) { console.warn('Celestial guide', error); return null; }
}
function cgUpcoming(data, bn, nowMs) {
  const rows = [];
  for (const p of data.phases) if (p.at) rows.push({ at: p.at, tag: bn ? 'চন্দ্রকলা' : 'Moon phase', title: bn ? p.bn : p.en, note: cgInDays(p.at, nowMs, bn) });
  for (const s of data.showers) if (s.at) rows.push({ at: s.at, tag: bn ? 'উল্কাবৃষ্টি' : 'Meteor shower', title: bn ? s.bn : s.en, note: s.dark === false ? (bn ? 'শীর্ষে অন্ধকার সময় নেই' : 'No dark window at the peak') : `${bn ? 'রেডিয়েন্ট' : 'Radiant'} ${cgDeg(s.maxAlt, 0, bn)} · ${CG_QUALITY[s.quality][bn ? 1 : 0]}` });
  for (const c of data.conjunctions) rows.push({ at: c.at, tag: bn ? 'নিকট মিলন' : 'Close encounter', title: bn ? c.nameBn : c.nameEn, note: `${cgDigits(c.sep.toFixed(1), bn)}°` });
  const eclipse = (hit, kind) => {
    if (!hit) return;
    const pct = cgDigits(Math.round(Math.max(0, Math.min(1, hit.covered || 0)) * 100), bn);
    rows.push({ at: +hit.peak, tag: kind === 'solar' ? (bn ? 'সূর্যগ্রহণ' : 'Solar eclipse') : (bn ? 'চন্দ্রগ্রহণ' : 'Lunar eclipse'), title: kind === 'solar' ? (bn ? `সূর্যগ্রহণ · ${pct}% আচ্ছাদিত` : `Solar eclipse · ${pct}% covered`) : (bn ? `চন্দ্রগ্রহণ · ${pct}% আচ্ছাদিত` : `Lunar eclipse · ${pct}% covered`), note: `${cgDate(+hit.peak, bn)} · ${cgTime(+hit.peak)}` });
  };
  eclipse(guideState.solar, 'solar'); eclipse(guideState.lunar, 'lunar');
  rows.sort((a, b) => a.at - b.at);
  const list = rows.slice(0, 16).map(r => `<li class="upc-row"><div class="upc-when"><strong>${escapeHtml(cgDate(r.at, bn, new Date(r.at).getFullYear() !== new Date(nowMs).getFullYear()))}</strong><span>${escapeHtml(cgTime(r.at))}</span></div><div class="upc-what"><strong>${escapeHtml(r.title)}</strong><span>${escapeHtml(r.tag)} · ${escapeHtml(r.note)}</span></div></li>`).join('');
  const notes = [];
  if (guideState.solar === undefined || guideState.lunar === undefined) notes.push(bn ? 'স্থানীয়ভাবে দৃশ্যমান গ্রহণ খোঁজা হচ্ছে…' : 'Searching for locally visible eclipses…');
  else {
    if (guideState.solar === null) notes.push(bn ? 'আগামী দুই বছরে স্থানীয়ভাবে দৃশ্যমান সূর্যগ্রহণ নেই।' : 'No locally visible solar eclipse in the next 2 years.');
    if (guideState.lunar === null) notes.push(bn ? 'আগামী দুই বছরে স্থানীয়ভাবে দৃশ্যমান চন্দ্রগ্রহণ নেই।' : 'No locally visible lunar eclipse in the next 2 years.');
  }
  return `<ol class="upc-list">${list}</ol>${notes.map(n => `<p class="upc-note">${escapeHtml(n)}</p>`).join('')}`;
}
function paintCelestialGuide(data, now, bn) {
  const host = $('astroSkyPanel'), cards = $('astroCards');
  if (!host || !cards) return;
  const nowMs = now.getTime();
  const head = (eyebrow, title, extra = '') => `<div class="guide-card-head"><div><div class="eyebrow">${escapeHtml(eyebrow)}</div><h2>${escapeHtml(title)}</h2></div>${extra}</div>`;
  if (!data) {
    host.innerHTML = `<article class="page-card panel guide-card" data-i18n-lock>${head(bn ? 'গণনা চলছে' : 'LIVE COMPUTATION', bn ? 'মহাজাগতিক আকাশ' : 'The Celestial Sky')}<p class="muted" role="status">${bn ? 'আপনার অবস্থানের জন্য আকাশ গণনা করা হচ্ছে…' : 'Computing the sky for your location…'}</p></article>`;
    cards.innerHTML = '';
    return;
  }
  const { cs, tonight, conjunctions, oppositions } = data;
  const T = (en, b) => (bn ? b : en);
  // 1. The Celestial Sky — six categories, 3 × 2 on wide screens.
  const sun = cs.sun, sunRows = [
    cgRow(T('Current constellation', 'বর্তমান তারামণ্ডল'), cgCon(sun.constellation, bn)),
    cgRow(T('Next equinox / solstice', 'পরবর্তী বিষুব / অয়নান্ত'), sun.season ? `${bn ? sun.season.bn : sun.season.en} · ${cgDate(sun.season.at, bn)}` : '—'),
    cgRow(T('Time until seasonal event', 'ঋতু-ঘটনা পর্যন্ত সময়'), sun.season ? cgInDays(sun.season.at, nowMs, bn) : '—'),
    cgRow(T('Seasonal movement', 'ঋতুগত অবস্থান'), sun.trend.season[bn ? 'bn' : 'en']),
    cgRow(T('Declination trend', 'বিষুবলম্বের প্রবণতা'), `${cgSigned(sun.trend.declination, 2, bn)} · ${sun.trend.rising ? T('rising', 'বাড়ছে') : T('falling', 'কমছে')} ${cgAbs(sun.trend.ratePerDay, 2, bn)}°/${T('day', 'দিন')}`)
  ];
  const moon = cs.moon, mt = moon.trend;
  const moonMove = mt ? `${mt.waxing == null ? '' : mt.waxing ? T('Waxing', 'শুক্লপক্ষীয়') : T('Waning', 'কৃষ্ণপক্ষীয়')}${mt.illum != null ? ` · ${cgDigits(Math.round(mt.illum * 100), bn)}% ${T('lit', 'আলোকিত')}` : ''} · ${mt.approaching ? T('approaching Earth', 'পৃথিবীর কাছে আসছে') : T('receding from Earth', 'পৃথিবী থেকে সরে যাচ্ছে')} (${cgAbs(mt.kmPerDay / 1000, 1, bn)} ${T('thousand km/day', 'হাজার কিমি/দিন')})` : '—';
  const moonRows = [
    cgRow(T('Current constellation', 'বর্তমান তারামণ্ডল'), cgCon(moon.constellation, bn)),
    cgRow(T('Next perigee', 'পরবর্তী অনুভূ'), moon.perigee ? `${cgDate(moon.perigee.at, bn)} · ${cgCount(moon.perigee.km, bn)} ${T('km', 'কিমি')}` : '—'),
    cgRow(T('Next apogee', 'পরবর্তী অপভূ'), moon.apogee ? `${cgDate(moon.apogee.at, bn)} · ${cgCount(moon.apogee.km, bn)} ${T('km', 'কিমি')}` : '—'),
    cgRow(T('Next conjunction', 'পরবর্তী সংযোগ'), moon.nextNew ? `${cgDate(moon.nextNew, bn)} · ${cgTime(moon.nextNew)}` : '—'),
    cgRow(T('Orbital movement', 'কক্ষীয় গতি'), moonMove)
  ];
  const pl = cs.planets;
  const planetRows = [
    cgRow(T('Planets above the horizon', 'দিগন্তের ওপরে গ্রহ'), `${cgDigits(pl.above.length, bn)} / ${cgDigits(5, bn)}${pl.above.length ? ' · ' + pl.above.map(p => cgBody(p.id, bn)).join(', ') : ''}`),
    cgRow(T('Estimated observable planets', 'দেখা যেতে পারে এমন গ্রহ'), `${cgDigits(pl.observable.length, bn)}${pl.observable.length ? ' · ' + pl.observable.map(p => cgBody(p.id, bn)).join(', ') : ''}`),
    cgRow(T('Brightest observable planet', 'উজ্জ্বলতম দৃশ্যমান গ্রহ'), pl.brightest ? `${cgBody(pl.brightest.id, bn)} (${cgMag(pl.brightest.mag, bn)})` : '—'),
    cgRow(T('Next conjunction', 'পরবর্তী সংযোগ'), conjunctions[0] ? `${bn ? conjunctions[0].nameBn : conjunctions[0].nameEn} · ${cgDate(conjunctions[0].at, bn)}` : '—'),
    cgRow(T('Next opposition', 'পরবর্তী প্রতিযোগ'), oppositions[0] ? `${cgBody(oppositions[0].id, bn)} · ${cgDate(oppositions[0].at, bn)}` : '—')
  ];
  const st = cs.stars;
  const starRows = [
    cgRow(T('Stars above the horizon', 'দিগন্তের ওপরে তারা'), cgCount(st.above, bn)),
    cgRow(T('Estimated observable stars', 'দেখা যেতে পারে এমন তারা'), cgCount(st.observable, bn)),
    cgRow(T('Brightest observable star', 'উজ্জ্বলতম দৃশ্যমান তারা'), st.brightest ? `${cgStar(st.brightest, bn)} (${cgMag(st.brightest.v, bn)})` : '—'),
    cgRow(T('Limiting magnitude', 'সীমান্ত উজ্জ্বলতা মান'), cgMag(st.limiting, bn)),
    cgRow(T('Star closest to the zenith', 'খমধ্যের নিকটতম তারা'), st.zenith ? `${cgStar(st.zenith, bn)} · ${cgDeg(st.zenith.alt, 1, bn)}` : '—')
  ];
  const co = cs.constellations;
  const conRows = [
    cgRow(T('Constellations above the horizon', 'দিগন্তের ওপরে তারামণ্ডল'), `${cgDigits(co.above.length, bn)} / ${cgDigits(88, bn)}`),
    cgRow(T('Fully risen constellations', 'সম্পূর্ণ উদিত তারামণ্ডল'), `${cgDigits(co.fullyRisen.length, bn)} / ${cgDigits(88, bn)}`),
    cgRow(T('Zenith constellation', 'খমধ্য তারামণ্ডল'), cgCon(co.zenithAbbr, bn)),
    cgRow(T('Next rising constellation', 'পরবর্তী উদীয়মান তারামণ্ডল'), co.nextRise ? `${cgCon(co.nextRise.abbr, bn)} · ${cgTime(co.nextRise.at)}` : '—'),
    cgRow(T('Prominent constellation', 'প্রধান তারামণ্ডল'), co.prominent ? cgCon(co.prominent.abbr, bn) : '—')
  ];
  const mw = cs.milkyWay;
  const mwRows = [
    cgRow(T('Galactic centre altitude', 'ছায়াপথ-কেন্দ্রের উচ্চতা'), cgSigned(mw.alt, 1, bn)),
    cgRow(T('Galactic centre direction', 'ছায়াপথ-কেন্দ্রের দিক'), `${compassOf(mw.az, bn)} · ${cgDigits(Math.round(mw.az), bn)}°`),
    cgRow(T('Galactic centre transit', 'ছায়াপথ-কেন্দ্রের মধ্যগমন'), cgTime(mw.transit)),
    cgRow(T('Best viewing interval', 'দর্শনের সেরা সময়'), tonight.mwBest ? `${cgTime(tonight.mwBest.start)} – ${cgTime(tonight.mwBest.end)}` : T('No window tonight', 'আজ রাতে সময় নেই')),
    cgRow(T('Estimated visibility', 'আনুমানিক দৃশ্যমানতা'), cgMwVerdict(tonight, bn))
  ];
  const cats = [
    cgCategory('sun', T('Sun', 'সূর্য'), sunRows),
    cgCategory('moon', T('Moon', 'চাঁদ'), moonRows),
    cgCategory('planets', T('Planets', 'গ্রহ'), planetRows),
    cgCategory('stars', T('Stars', 'তারা'), starRows),
    cgCategory('constellations', T('Constellations', 'তারামণ্ডল'), conRows),
    cgCategory('milkyway', T('Milky Way', 'আকাশগঙ্গা'), mwRows)
  ].join('');
  const credit = bn
    ? 'তারা: ইয়েল ব্রাইট স্টার ক্যাটালগ, ৫ম সংস্করণ (বিএসসি৫, হফলিট ও ওয়ারেন ১৯৯১), পাবলিক ডোমেইন। সূর্য, চাঁদ, গ্রহ ও চন্দ্রকলা: নাসা জেপিএল ডিই৪৪২এস (এমআইটি)। তারামণ্ডল: আইএইউ সীমানা, রোমান (১৯৮৭), সিডিএস ভিআই/৪২। উল্কাবৃষ্টির শীর্ষ: আইএমও উল্কা বৃষ্টি পঞ্জিকার কার্যকরী তালিকা।'
    : 'Stars: Yale Bright Star Catalogue, 5th ed. (BSC5, Hoffleit & Warren 1991), public domain. Sun, Moon, planets and lunar phases: NASA JPL DE442S (MIT). Constellations: IAU boundaries, Roman (1987), CDS VI/42. Meteor shower peaks: IMO Meteor Shower Calendar working list.';
  const poleBtn = `<button class="secondary-button" id="changePole" type="button">${(platePole || Math.sign(state.lat) || 1) > 0 ? T('Show south polar chart', 'দক্ষিণ মেরুর মানচিত্র দেখুন') : T('Show north polar chart', 'উত্তর মেরুর মানচিত্র দেখুন')}</button>`;
  host.innerHTML = `<article class="page-card panel guide-card sky-guide" data-i18n-lock>${head(T('EXPANDED ASTROLABE', 'বিস্তৃত অ্যাস্ট্রোল্যাব'), T('The Celestial Sky', 'মহাজাগতিক আকাশ'), `<div class="guide-actions">${poleBtn}</div>`)}<div class="observing sky-cats">${cats}</div><p class="xp-credit">${escapeHtml(credit)}</p></article>`;

  // 2. Tonight's Sky
  const tr = tonight.transition;
  const nice = tonight.darkness;
  const tonightRows = [
    cgRow(T('Astronomical darkness', 'জ্যোতির্জ্ঞানিক অন্ধকার'), nice ? `${cgTime(nice.start)} – ${cgTime(nice.end)}` : T('None tonight', 'আজ রাতে নেই')),
    cgRow(T('Darkness duration', 'অন্ধকারের দৈর্ঘ্য'), nice ? cgHours(tonight.darknessMs, bn) : '—'),
    cgRow(T('Moonless darkness', 'চাঁদহীন অন্ধকার'), tonight.moonlessMs > 0 ? cgHours(tonight.moonlessMs, bn) : T('None', 'নেই')),
    cgRow(T('Best stargazing interval', 'তারাক্ষেত্রে দেখার সেরা সময়'), tonight.best ? `${cgTime(tonight.best.start)} – ${cgTime(tonight.best.end)}` : '—'),
    cgRow(T('Milky Way observation interval', 'আকাশগঙ্গা দেখার সময়'), tonight.mwBest ? `${cgTime(tonight.mwBest.start)} – ${cgTime(tonight.mwBest.end)}` : '—'),
    cgRow(T('Peak observable star count', 'সর্বোচ্চ দৃশ্যমান তারার সংখ্যা'), tonight.peakStars == null ? '—' : cgCount(tonight.peakStars, bn)),
    cgRow(T('Moonlight interference', 'চাঁদের আলোর বাধা'), `${CG_MOON[tonight.moonLevel][bn ? 1 : 0]} · ${cgDigits(Math.round(tonight.moonIllum * 100), bn)}% ${T('moon', 'চাঁদ')}`),
    cgRow(T('Next sky transition', 'আকাশের পরবর্তী পরিবর্তন'), tr ? `${CG_PHASE[tr.to][bn ? 1 : 0]} · ${cgTime(tr.at)}` : '—')
  ];
  // 3. Upcoming Celestial Events
  cards.innerHTML = `<article class="page-card panel guide-card tonight-card" data-i18n-lock>${head(T('OBSERVING', 'পর্যবেক্ষণ'), T("Tonight's Sky", 'আজ রাতের আকাশ'))}<div class="sky-cat-row-list">${tonightRows.join('')}</div></article>`
    + `<article class="page-card panel guide-card upcoming-card" data-i18n-lock>${head(T('CALENDAR', 'পঞ্জিকা'), T('Upcoming Celestial Events', 'আসন্ন মহাজাগতিক ঘটনা'))}${cgUpcoming(data, bn, nowMs)}</article>`;
}
function scheduleEclipseBoard(now) {
  if (!ephemerisReady()) return;
  const key = dateKey(now) + '|' + state.lat + '|' + state.lon;
  if (guideState.eclipseKey === key) return;
  guideState.eclipseKey = key; guideState.solar = undefined; guideState.lunar = undefined;
  const search = (kind, next) => {
    let from = new Date(now), i = 0;
    const step = () => {
      if (guideState.eclipseKey !== key) return;
      let hit = null;
      try { hit = nextEclipse(from, state.lat, state.lon, { kind }); } catch { hit = null; }
      i++;
      if (!hit && i < 36) { from = new Date(from.getTime() + 20 * 86400000); setTimeout(step, 15); return; }
      if (guideState.eclipseKey !== key) return;
      guideState[kind] = hit || null;
      next();
    };
    setTimeout(step, 40);
  };
  search('solar', () => search('lunar', () => { if (currentPage === 'astro') renderAstroSkyPanel(new Date()); }));
}
function renderAstroSkyPanel(now = new Date()) {
  const host = $('astroSkyPanel'), cards = $('astroCards'), sky = plateState.S, bn = lang() === 'bn';
  if (!host || !cards) return;
  host.hidden = !sky;
  if (!sky) { cards.innerHTML = ''; return; }
  const key = `${dateKey(now)}|${Math.floor(now.getTime() / GUIDE_BUCKET_MS)}|${state.lat}|${state.lon}`;
  if (guideState.key === key && guideState.data) {
    paintCelestialGuide(guideState.data, now, bn);
    bindChangePole();
  } else {
    paintCelestialGuide(guideState.data, now, bn);
    if (guideState.data) bindChangePole();
    if (guideState.pending !== key) {
      guideState.pending = key;
      // Deferred once per bucket: the cards stay responsive and keep the previous values until the new ones are ready.
      setTimeout(() => {
        if (guideState.pending !== key || currentPage !== 'astro') return;
        const data = buildCelestialGuide(new Date());
        if (!data) return;
        guideState.key = key; guideState.data = data; guideState.pending = '';
        if (currentPage === 'astro') { paintCelestialGuide(data, now, lang() === 'bn'); bindChangePole(); syncExpandedLayout(); }
      }, 30);
    }
  }
  scheduleEclipseBoard(now);
}
function renderWeather(force = false) {
  const pane = $('weatherPane');
  if (!pane) return;
  const big = !!pane.closest('#clockWeatherSlot');
  const beside = !!pane.closest('#topbarClock');
  const bn = lang() === 'bn';
  const L = bn ? 'bn' : 'en';
  const unit = state.tempUnit === 'f' ? 'f' : 'c';
  const cache = weatherCacheHere();
  const now = Date.now();
  const view = weatherNow(cache, now, { online: isOnline() && !weather.failed, hoursAhead: big ? 0 : 12 });
  const key = `${big}|${beside}|${unit}|${L}|${view.mode}|${view.ageMin}|${view.hour?.t}|${cache?.fetchedAt}|${weather.loading}|${weather.failed}|${isOnline()}|${state.clock}|${plateSecondLine()}|${view.air?.us ?? ''}|${view.now?.windDir ?? ''}|${view.now?.dew ?? ''}|${view.now?.gust ?? ''}|${view.now?.precip ?? ''}`;
  if (!force && key === weather.renderKey) return;
  weather.renderKey = key;
  pane.dataset.mode = view.mode;
  pane.classList.toggle('is-expanded', big);
  const tagText = view.mode === 'live' ? (bn ? 'লাইভ' : 'LIVE') : view.mode === 'forecast' ? (bn ? 'পূর্বাভাস' : 'FORECAST') : (bn ? 'আবহাওয়া' : 'WEATHER');
  const tag = `<span class="wx-tag wx-tag-${view.mode}">${view.mode === 'live' ? '<span class="wx-live-dot" aria-hidden="true"></span>' : ''}${tagText}</span>`;
  const place = plateSecondLine();
  if (view.mode === 'none') {
    let note;
    if (!hasLocation()) note = bn ? 'আবহাওয়া দেখাতে প্রথমে অবস্থান ঠিক করুন।' : 'Set your location to see the weather.';
    else if (weather.loading) note = bn ? 'আবহাওয়া আনা হচ্ছে…' : 'Loading the weather…';
    else if (view.reason === 'expired') note = bn ? 'সংরক্ষিত পূর্বাভাসের মেয়াদ শেষ। ইন্টারনেটে যুক্ত হলে নতুন তথ্য আসবে।' : 'The saved forecast has run out. New readings will load when you are online.';
    else note = bn ? 'এখনো কোনো পূর্বাভাস সংরক্ষিত নেই। একবার ইন্টারনেটে যুক্ত হলে পরের ৭ দিনের পূর্বাভাস অফলাইনের জন্য রাখা হবে।' : 'No forecast saved yet. Connect to the internet once and the next 7 days are kept for offline use.';
    const off = !isOnline() ? `<p class="wx-offline">${bn ? 'আপনি এখন অফলাইনে।' : 'You are offline.'}</p>` : '';
    pane.innerHTML = `<div class="wx-head">${tag}</div><p class="wx-empty">${escapeHtml(note)}</p>${off}`;
    return;
  }
  const n = view.now;
  const pct = v => (v == null ? '—' : `${fmtNum(v, L)}%`);
  const updated = view.mode === 'live'
    ? updatedText(view.ageMin, L)
    : (bn ? `শেষ হালনাগাদ ${fmt(new Date(view.updatedAt))}, ${updatedText(view.ageMin, L).replace(' হালনাগাদ', '')}` : `Last updated ${fmt(new Date(view.updatedAt))}, ${updatedText(view.ageMin, L).replace('Updated ', '')}`);
  const cond = weatherText(n.code, L, n.day);
  const icon = weatherIcon(weatherKind(n.code), n.day);
  const tile = (label, value, cls = '', html = false) => `<div class="wx-tile${cls}"><span class="wx-tile-label">${escapeHtml(label)}</span><strong class="wx-tile-value">${html ? value : escapeHtml(value)}</strong></div>`;
  const t = v => tempHtml(v, L, unit);
  const hiLo = view.today ? `${t(view.today.max)} <span class="wx-sep">/</span> ${t(view.today.min)}` : '—';
  const windDir = windDirText(n.windDir, L);
  const windShown = n.wind == null ? '—' : `${fmtNum(n.wind, L)} ${bn ? 'কিমি/ঘ' : 'km/h'}${windDir ? ` · ${windDir}` : ''}`;
  const windHtml = `${windArrowHtml(n.windDir)}<span>${escapeHtml(windShown)}</span>`;
  const gust = n.gust == null ? '—' : fmtNum(n.gust,L) + (bn ? ' কিমি/ঘ' : ' km/h');
  const rainfall = n.precip == null ? '—' : fmtNum(n.precip,L,1) + (bn ? ' মিমি' : ' mm');
  const visibility = n.vis == null ? '—' : fmtNum(n.vis/1000,L,1) + (bn ? ' কিমি' : ' km');
  const temperature = bn ? 'তাপমাত্রা' : 'Temperature';
  const cells = [];
  const pushTile = (label, value, cls = '', html = false) => cells.push(tile(label, value, cls, html));
  pushTile(bn ? 'অনুভূত' : 'Feels like', t(n.feels), '', true);
  pushTile(bn ? 'আর্দ্রতা' : 'Humidity', pct(n.rh));
  pushTile(bn ? 'বাতাস' : 'Wind', windHtml, ' wx-wind-tile', true);
  pushTile(bn ? 'দমকা বাতাস' : 'Wind gust', gust);
  pushTile(bn ? 'বৃষ্টির সম্ভাবনা' : 'Rain chance',pct(n.pop));
  pushTile(bn ? 'বৃষ্টিপাত' : 'Rainfall',rainfall);
  pushTile(bn ? 'দৃশ্যমানতা' : 'Visibility',visibility);
  pushTile(bn ? 'মেঘের আচ্ছাদন' : 'Cloud cover',pct(n.cloud));
  pushTile(bn ? 'শিশিরাঙ্ক' : 'Dew point', t(n.dew), '', true);
  pushTile(bn ? 'সর্বোচ্চ / সর্বনিম্ন' : 'High / Low', hiLo, '', true);
  const balance = list => {
    const rows = list.slice();
    if (rows.length % 2 === 1) rows[rows.length - 1] = rows[rows.length - 1].replace('class="wx-tile', 'class="wx-tile wx-tile-wide');

    return rows.join('');
  };
  const pairTiles = balance(cells);

  const aqiCard = view.air?.us == null ? '' : `<div class="wx-summary wx-aqi-card wx-aqi wx-aqi-${aqiBand(view.air.us)}"><span class="wx-tile-label">${escapeHtml(bn ? 'বায়ুর মান' : 'Air quality')}</span><strong class="wx-tile-value">${escapeHtml(`${fmtNum(view.air.us, L)} · ${aqiText(view.air.us, L)}`)}</strong></div>`;
  const head = `<div class="wx-head">${tag}<span class="wx-updated">${escapeHtml(updated)}</span></div>`;
  const main = `${place ? `<div class="wx-place">${escapeHtml(place)}</div>` : ''}<div class="wx-main"><span class="wx-caption">${temperature}</span><span class="wx-temp">${t(n.temp)}</span><span class="wx-cond">${icon}<span class="wx-cond-text">${escapeHtml(cond)}</span></span></div>`;
  const summary = `<div class="wx-summary">${head}${main}</div>`;
  const solar = sunRiseSet(new Date(now));
  if (!big) {
    const hours = view.hours.map(h => {
      const description = wxHour(h.t) + ' · ' + temperature + ' ' + fmtTemp(h.temp,L,unit) + ' · ' + weatherText(h.code,L,h.day);
      return `<li class="wx-hour" title="${escapeHtml(description)}" aria-label="${escapeHtml(description)}">
        <span class="wx-hour-at">${escapeHtml(wxHour(h.t))}</span><span class="wx-hour-icon">${weatherIcon(weatherKind(h.code), h.day)}</span><strong>${t(h.temp)}</strong></li>`;
    }).join('');
    const location = bn ? 'অবস্থান' : 'Location';
    const lead = beside ? `<div class="wx-kicker">${tag}<span class="wx-updated">${escapeHtml(updated)}</span></div>
      <div class="wx-lead">
        <div class="wx-box">${location} · ${escapeHtml(place || '—')}</div>
        <div class="wx-box wx-box-temp">${temperature} <strong>${t(n.temp)}</strong></div>
        <div class="wx-box"><span class="wx-cond">${icon}<span class="wx-cond-text">${escapeHtml(cond)}</span></span></div>
        <div class="wx-box">${bn ? 'বায়ুর মান' : 'Air quality'} · ${view.air?.us == null ? '—' : fmtNum(view.air.us,L) + ' · ' + aqiText(view.air.us,L)}</div>
      </div>` : summary + aqiCard;
    const forecast = hours ? `<ol class="${beside?'wx-forecast':'wx-hours'}" aria-label="${bn?'ঘণ্টাভিত্তিক আবহাওয়ার পূর্বাভাস':'Hourly weather forecast'}">${hours}</ol>` : '';
    pane.innerHTML = `<div class="wx-readings"><h2 class="wx-title">${bn?'আবহাওয়া':'WEATHER'}</h2>
      ${lead}<div class="wx-tiles">${pairTiles}</div>${forecast}</div>`;
    return;
  }
  // expanded (v5.8.0): the shared panel system — hero + 10 current tiles, Sky · Rain · Air groups, 24 hours, 7 days.
  // Every Open-Meteo field the app fetches appears somewhere; the 24-hour cells carry the rest on hover.
  const today = view.today;
  const km = v => (v == null ? '—' : fmtNum(v / 1000, L, v < 10000 ? 1 : 0) + ' ' + (bn ? 'কিমি' : 'km'));
  const ug = v => (v == null ? '—' : fmtNum(v, L, 1));
  const mm = v => (v == null ? '—' : fmtNum(v, L, 1) + ' ' + (bn ? 'মিমি' : 'mm'));
  const kmh = v => (v == null ? '—' : fmtNum(v, L) + ' ' + (bn ? 'কিমি/ঘ' : 'km/h'));
  const tt = v => (v == null ? '—' : t(v).replace(/<[^>]+>/g, ''));
  const air = view.air;
  const X = (en, b) => (bn ? b : en);
  const hero = '<div class="xp-hero"><div class="xp-live">' + tag + '</div><span class="wx-caption">' + temperature + '</span><div class="xp-big">' + t(n.temp) + '</div><div class="xp-cond">' + icon + '<span>' + escapeHtml(cond) + '</span></div>' + (place ? '<div class="xp-place">' + escapeHtml(place) + '</div>' : '') + '<div class="xp-upd">' + escapeHtml(updated) + '</div></div>';
  const aqiCls = air?.us == null ? '' : 'xp-aqi xp-aqi-' + aqiBand(air.us);
  const gridA = [
    xpTile(X('Feels like', 'অনুভূত'), t(n.feels)),
    xpTile(X('Humidity', 'আর্দ্রতা'), xpVal(pct(n.rh))),
    xpTile(X('Dew point', 'শিশির বিন্দু'), n.dew == null ? '—' : t(n.dew)),
    xpTile(X('Cloud cover', 'মেঘের আচ্ছাদন'), xpVal(pct(n.cloud))),
    xpTile(X('Air quality', 'বায়ুর মান'), air?.us == null ? '—' : xpVal(fmtNum(air.us, L) + ' · ' + aqiText(air.us, L)), { cls: aqiCls }),
    xpTile(X('Wind', 'বাতাস'), windArrowHtml(n.windDir) + '<span>' + escapeHtml(windShown) + '</span>', { cls: 'xp-wind' }),
    xpTile(X('Wind gust', 'দমকা বাতাস'), xpVal(kmh(n.gust))),
    xpTile(X('Rain now', 'এখন বৃষ্টি'), xpVal(mm(n.precip))),
    xpTile(X('Pressure', 'বায়ুচাপ'), n.pressure == null ? '—' : xpVal(fmtNum(n.pressure, L), ' ' + X('hPa', 'হেক্টোপাস্কাল'))),
    xpTile(X('High / Low', 'সর্বোচ্চ / সর্বনিম্ন'), hiLo)
  ];
  const groups = [
    { title: X('SKY', 'আকাশ'), span: 5, tiles: [
      xpTile(X('Sunrise', 'সূর্যোদয়'), xpVal(solar?.sunrise ? fmt(solar.sunrise) : '—')),
      xpTile(X('Sunset', 'সূর্যাস্ত'), xpVal(solar?.sunset ? fmt(solar.sunset) : '—')),
      xpTile(X('UV now', 'এখন ইউভি'), xpVal(n.uv == null ? '—' : fmtNum(n.uv, L, 1))),
      xpTile(X('UV max', 'সর্বোচ্চ ইউভি'), xpVal(today?.uv == null ? '—' : fmtNum(today.uv, L, 1))),
      xpTile(X('Visibility', 'দৃশ্যমানতা'), xpVal(km(n.vis)))
    ] },
    { title: X('RAIN', 'বৃষ্টি'), span: 3, tiles: [
      xpTile(X('Rain now', 'এখন বৃষ্টি'), xpVal(mm(n.precip))),
      xpTile(X('Rain today', 'আজ বৃষ্টি'), xpVal(mm(today?.precip))),
      xpTile(X('Chance today', 'আজ সম্ভাবনা'), xpVal(pct(today?.pop)))
    ] },
    { title: X('AIR · µg/m³ for pollutants', 'বায়ু · দূষকের একক µg/m³'), span: 8, tiles: [
      xpTile(X('US AQI', 'মার্কিন সূচক'), xpVal(air?.us == null ? '—' : fmtNum(air.us, L)), { cls: aqiCls }),
      xpTile(X('European AQI', 'ইউরোপীয় সূচক'), xpVal(air?.eu == null ? '—' : fmtNum(air.eu, L))),
      xpTile(X('PM2.5','পিএম ২.৫'), xpVal(ug(air?.pm25))),
      xpTile(X('PM10','পিএম ১০'), xpVal(ug(air?.pm10))),
      xpTile(X('O₃ ozone', 'ওজোন'), xpVal(ug(air?.o3))),
      xpTile(X('NO₂', 'নাইট্রোজেন ডাইঅক্সাইড'), xpVal(ug(air?.no2))),
      xpTile(X('SO₂', 'সালফার ডাইঅক্সাইড'), xpVal(ug(air?.so2))),
      xpTile(X('CO', 'কার্বন মনোক্সাইড'), xpVal(ug(air?.co)))
    ] }
  ];
  const hours = next24(cache, now).slice(0, 24).map(h => {
    const tip = [wxHour(h.t) + ' · ' + weatherText(h.code, L, h.day),
      X('Feels like ', 'অনুভূত ') + tt(h.feels), X('Humidity ', 'আর্দ্রতা ') + pct(h.rh),
      X('Wind ', 'বাতাস ') + kmh(h.wind) + (windDirText(h.windDir, L) ? ' · ' + windDirText(h.windDir, L) : ''), X('Gust ', 'দমকা ') + kmh(h.gust),
      X('Cloud ', 'মেঘ ') + pct(h.cloud), X('UV ', 'ইউভি ') + (h.uv == null ? '—' : fmtNum(h.uv, L, 1)), X('Visibility ', 'দৃশ্যমানতা ') + km(h.vis),
      X('Pressure ', 'বায়ুচাপ ') + (h.pressure == null ? '—' : fmtNum(h.pressure, L) + X(' hPa', ' হেক্টোপাস্কাল')), X('Dew point ', 'শিশির বিন্দু ') + tt(h.dew),
      X('Precipitation ', 'বৃষ্টিপাত ') + mm(h.precip)].join('\n');
    return xpCell(wxHour(h.t), weatherIcon(weatherKind(h.code), h.day), t(h.temp), pct(h.pop), tip);
  });
  const week = view.days.slice(0, 7).map((d, i) => xpCard(i === 0 ? X('Today', 'আজ') : wxDayName(d.t + 12*3600000, bn), weatherIcon(weatherKind(d.code), true), weatherText(d.code, L, true), [
    '<div class="xp-wt">' + t(d.max) + ' <span class="wx-sep">/</span> ' + t(d.min) + '</div>',
    xpRow(X('Rain', 'বৃষ্টি'), mm(d.precip) + ' · ' + pct(d.pop)),
    xpRow(X('UV max', 'সর্বোচ্চ ইউভি'), d.uv == null ? '—' : fmtNum(d.uv, L, 1)),
    xpRow(X('Sun', 'সূর্য'), (Number.isFinite(d.sunrise) ? wxHour(d.sunrise) : '—') + '–' + (Number.isFinite(d.sunset) ? wxHour(d.sunset) : '—'))
  ]));
  pane.innerHTML = '<div class="xp-low">' + xpPanel({
    title: escapeHtml(X('WEATHER · OPEN-METEO', 'আবহাওয়া · ওপেন-মিটিও')), hero, gridA, groups,
    hoursTitle: escapeHtml(X('NEXT 24 HOURS', 'পরবর্তী ২৪ ঘণ্টা')) + '<i>' + escapeHtml(X(' · hover an hour for the full reading', ' · পুরো তথ্যের জন্য ঘণ্টার ওপর রাখুন')) + '</i>', hours,
    weekTitle: escapeHtml(X('7 DAYS', '৭ দিন')), week
  }) + '</div>';
  initPlateTips(pane);
}

/* v4.1.0 ring clock (src/ring-clock.js): three live rings with glowing tips, marks at 12/3/6/9, the time, seconds and
   both dates in the centre, and the rolling 12-hour prayer ring. Every frame only moves three arcs and three dots; the
   centre text changes once a second; the prayer ring is rebuilt once a minute (or on a language, theme, size or font
   change). Colours are the theme's (--rc-* from clockPalette, readable in every theme). */
const rc = { built: false, view: null, centreKey: '', ringKey: '', faceKey: '', handKey: '', lastSecond: -1, measure: null, cache: new Map(), segKey: '', segs: [] };
function rcMode() {
  const btn = $('analogClockButton');
  if (!btn) return 'card';
  if (btn.closest('#topbarClock')) return 'topbar';
  if (btn.closest('#clockBigSlot')) return 'big';
  return 'card';
}
/* v5.8.0 Tiered-steps clock (src/ring-clock.js). One fixed viewBox centred on the ring; the SVG keeps its aspect, so the
   ring centre is the centre of the button in every slot (home card, expanded page, header mini). */
// Reuse the same strip in the home card and the expanded astrolabe header.
let periodCache;
function paintSolarStrip(now, force) {
  const el = $('solarStrip');
  if (!hasLocation()) { el.hidden = true; return; }
  const key = [dateKey(now), state.lat,state.lon,lang()].join('|');
  if (force || periodCache?.key !== key || !periodCache?.p || now >= periodCache.p.end || now < periodCache.p.start) {
    const times = new Map();
    const p = solarPeriod(now, offset => {
      if (!times.has(offset)) times.set(offset,getTimes(addDays(startOfDay(now),offset)));
      return times.get(offset);
    });
    periodCache = {key,p};
  }
  const p = periodCache.p;
  el.hidden = !p;
  if (!p) return;
  p.left = 100*(p.end-now)/p.length;
  const stamp = key + '|' + (+p.start) + '|' + p.left.toFixed(1);
  if (el.dataset.stamp === stamp) return;
  el.dataset.stamp = stamp;
  el.dataset.period = p.day ? 'day' : 'night';
  const bn = lang() === 'bn';
  const compare = p.day ? (bn?'গতকালের তুলনায়':'Compared with yesterday') : (bn?'গত রাতের তুলনায়':'Compared with the previous night');
  el.innerHTML = periodText(p,bn).map(([label,value],i) =>
    `<span${i===2 ? ' title="'+compare+'"' : ''}><small>${label}</small><strong>${value}</strong></span>`).join('');
}
function buildRingClock() {
  if (rc.built || !$('clockDial')) return;
  $('analogSvg').setAttribute('viewBox', RC.VIEW);
  $('clockDefs').innerHTML = '';
  rc.refreshSurface = dialSurface($('analogSvg'));
  rc.built = true;
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { rc.view = null; }).observe($('analogClockButton'));
}
function rcFontStack() { return getComputedStyle(document.documentElement).getPropertyValue('--app-font').trim() || 'sans-serif'; }
/* Text measurer in SVG user units, with the app font (so English fonts measure Bangla in Hind Siliguri, as they draw it). */
function rcMeasure() {
  const stack = rcFontStack();
  if (rc.measureStack !== stack) { rc.cache.clear(); rc.measureStack = stack; }
  rc.measure ||= document.createElement('canvas').getContext('2d');
  const ctx = rc.measure;
  const get = (text, fs, weight) => {
    const key = text + '|' + fs + '|' + weight;
    let m = rc.cache.get(key);
    if (!m) {
      if (ctx) { ctx.font = weight + ' 100px ' + stack; ctx.textRendering = 'geometricPrecision'; const t = ctx.measureText(String(text)); m = {
        w: t.width / 100, asc: (t.actualBoundingBoxAscent ?? 72) / 100,
        desc: (t.actualBoundingBoxDescent ?? 0) / 100,
        left: (t.actualBoundingBoxLeft ?? 0) / 100, right: (t.actualBoundingBoxRight ?? t.width) / 100
      }; }
      else m = { w: String(text).length * 0.55, asc: 0.72, desc: 0 };
      rc.cache.set(key, m);
    }
    return { w: m.w * fs, asc: m.asc * fs, desc: m.desc * fs, left: (m.left ?? 0) * fs, right: (m.right ?? m.w) * fs };
  };
  return { width: (t, fs, w = 400) => get(t, fs, w).w, ink: (t, fs, w = 400) => { const m = get(t, fs, w); return { asc: m.asc, desc: m.desc, left:m.left, right:m.right }; } };
}
/* Main-ring segments for the days around now: Fajr, forbidden sunrise, the Duha span (Ishraq, Duha and the Eid prayer
   inside), forbidden zawal, Dhuhr, Asr, forbidden before sunset, Maghrib (Awwabin), Isha (Witr, Qiyam, Tarawih, Tahajjud). */
function clockSegments(now) {
  const today = startOfDay(now);
  const key = dateKey(today) + '|' + JSON.stringify(state.profile) + '|' + JSON.stringify(state.adjustments) + '|' + state.lat + '|' + state.lon + '|' + shiaMode();
  if (rc.segKey === key) return rc.segs;
  const segs = [];
  rc.stops = [];
  for (const off of [-1, 0, 1, 2]) {
    const day = addDays(today, off), times = getTimes(day), next = getTimes(addDays(day, 1));
    if (!times || !next) continue;
    rc.stops.push(...skyStops(times,next));
    const fb = prohibitedIntervals(times);
    const vol = getVoluntaryEvents(day, times, next);
    const v = k => vol.filter(e => e.key === k).map(e => ({ k: e.key, start: e.start.getTime(), end: e.end.getTime(), earlyEnd: e.earlyEnd?.getTime() }));
    const sr = fb.find(x => x.key === 'sunrise'), zw = fb.find(x => x.key === 'zawal'), ss = fb.find(x => x.key === 'sunset');
    const t = d => d.getTime();
    segs.push({ k: 'fajr', start: t(times.fajr), end: t(times.sunrise) });
    if (sr) segs.push({ k: 'fbsunrise', fb: true, start: t(sr.start), end: t(sr.end) });
    segs.push({ k: 'morning', start: t(sr ? sr.end : times.sunrise), end: t(zw ? zw.start : times.dhuhr), inside: [...v('duha'), ...v('eid_prayer')] });
    if (zw) segs.push({ k: 'fbzawal', fb: true, start: t(zw.start), end: t(zw.end) });
    segs.push({ k: 'dhuhr', start: t(times.dhuhr), end: t(times.asr) });
    segs.push({ k: 'asr', start: t(times.asr), end: t(ss ? ss.start : times.maghrib) });
    if (ss) segs.push({ k: 'fbsunset', fb: true, start: t(ss.start), end: t(ss.end) });
    segs.push({ k: 'maghrib', start: t(times.maghrib), end: t(times.isha), inside: v('awwabin') });
    const night = [...v('qiyam'), ...v('witr'), ...v('tarawih'), ...v('tahajjud')];
    const nightEnd = times.midnight && times.midnight > times.isha ? times.midnight : next.fajr;
    segs.push({ k:'isha', start:t(times.isha), end:t(nightEnd), inside:night });
    if (nightEnd < next.fajr) segs.push({ k:'nightOnly', start:t(nightEnd), end:t(next.fajr), inside:night });
  }
  rc.segKey = key; rc.segs = segs.filter(s => s.end > s.start);
  return rc.segs;
}
/* Position the full time and date stack by ink bounds, preserving the digit slots. */
function paintRingCentre(now) {
  const bn = lang() === 'bn';
  const L = bn ? 'bn' : 'en';
  const twelve = sanitizeClockFormat(state.clock) === '12h';
  const h = now.getHours(), m = pad(now.getMinutes()), s = pad(now.getSeconds());
  const hmText = twelve ? localDigitsFor(String(h % 12 || 12) + ':' + m, L) : localDigitsFor(pad(h) + ':' + m, L);
  const sec = localDigitsFor(s, L);
  const side = twelve && !bn ? [h < 12 ? 'AM' : 'PM', sec] : [sec];
  const above = twelve && bn ? bnDayPeriodWord(h) : null;
  const greg = ($('dateLabel')?.textContent || '').trim();
  const hijri = ($('hijriDateLabel')?.textContent || '').trim();
  const key = [L, twelve, hmText, side.length === 2 ? side[0] : null, above, greg, hijri, rcFontStack(), plateKey()].join('|');
  if (rc.centreKey !== key) {
    rc.centreKey = key;
    const lay = centreLayout({ hm: hmText, side, sideAlt: twelve && !bn ? ['AM', 'PM'] : [], above, dateLines: [greg, hijri !== '—' ? hijri : ''].filter(Boolean), measure: rcMeasure(), lang: L });
    rc.centre = lay;
    $('clockCentre').innerHTML = lay.glyphs.map((g, i) => '<text class="' + g.cls + '" data-i="' + i + '" x="' + g.x.toFixed(2) + '" y="' + g.y.toFixed(2) + '" font-size="' + g.fs + '" font-weight="' + g.weight + '" text-anchor="middle" dominant-baseline="alphabetic">' + escapeHtml(g.text) + '</text>').join('');
    $('clockCentre').dataset.lang = L;
    rc.centreTexts = [...$('clockCentre').querySelectorAll('text')];
  }
  // Each second reuses the existing digit slots.
  const chars = [...hmText];
  let i = 0;
  for (const g of rc.centreTexts || []) {
    if (g.classList.contains('rc-time')) { const c = chars[i++]; if (c != null && g.textContent !== c) g.textContent = c; }
  }
  const secEls = (rc.centreTexts || []).filter(g => g.classList.contains('rc-sec') || (g.classList.contains('rc-ampm') && side.length === 1));
  const secChars = [...sec];
  secEls.forEach((g, j) => { if (secChars[j] != null && g.textContent !== secChars[j]) g.textContent = secChars[j]; });
  const ampm = (rc.centreTexts || []).filter(g => g.classList.contains('rc-ampm') && side.length === 2);
  if (ampm.length) { const want = [...side[0]]; ampm.forEach((g, j) => { if (want[j] != null && g.textContent !== want[j]) g.textContent = want[j]; }); }
  // Fixed digit slots must not shift when the seconds change.
  const bounds = inkBounds(rc.centre.glyphs, rcMeasure());
  const dx = RC.C - (bounds.x0 + bounds.x1) / 2;
  const dy = RC.C - (bounds.y0 + bounds.y1) / 2;
  $('clockCentre').setAttribute('transform', `translate(${dx.toFixed(3)} ${dy.toFixed(3)})`);
}
function localDigitsFor(text, L) { return L === 'bn' ? localizeDigits(text) : text; }
function bnDayPeriodWord(h) { h = ((Math.floor(h) % 24) + 24) % 24; return h >= 4 && h < 6 ? 'ভোর' : h >= 6 && h < 12 ? 'সকাল' : h >= 12 && h < 15 ? 'দুপুর' : h >= 15 && h < 18 ? 'বিকাল' : h >= 18 && h < 20 ? 'সন্ধ্যা' : 'রাত'; }
function clockDigitsText(text) { return lang() === 'bn' ? localizeDigits(text) : text; }
function paintPrayerRing(now) {
  if (!hasLocation() || !plateT) { $('clockPrayerRing').innerHTML = ''; rc.ringKey = ''; rc.refreshSurface(); return; }
  const minute = Math.floor(now.getTime() / 60000);
  const segments=clockSegments(now);
  const boundary=segments.flatMap(s=>[s.start,s.end,...(s.inside||[]).flatMap(t=>[t.start,t.earlyEnd,t.end])]).filter(x=>x<=+now).length;
  const key = [boundary,state.lat,state.lon,JSON.stringify(state.adjustments)].join(',') + '|' + minute + '|' + lang() + '|' + rcFontStack() + '|' + plateKey() + '|' + state.clock + '|' + JSON.stringify(state.profile);
  if (rc.ringKey === key) return;
  rc.ringKey = key;
  const ms = now.getTime();
  $('clockRings').innerHTML=handMarkup(ms);
  const R = rollingRing(ms, plateT, lang() === 'bn' ? 'bn' : 'en', clockSegments(now), rcMeasure(), { uid: 'rc', separateHand:true, clock: sanitizeClockFormat(state.clock), labelScale: 1.5, stops: rc.stops });
  $('clockPrayerRing').innerHTML = R.svg;
  rc.refreshSurface();
  $('clockPrayerRing').dataset.lanes = String(R.lanes);
  rc.lastRing = R;
}
function paintAnalogClock(now = new Date(), force = false) {
  buildRingClock();
  if (!rc.built || !plateT) return;
  if (force) { rc.centreKey = ''; rc.ringKey = ''; rc.faceKey = ''; }
  const faceKey = lang() + '|' + plateKey() + '|' + rcFontStack();
  if (rc.faceKey !== faceKey) { rc.faceKey = faceKey; $('clockDial').innerHTML = faceMarkup(plateT, lang() === 'bn' ? 'bn' : 'en'); }
  const second = Math.floor(now.getTime() / 1000);
  if (force || second !== rc.lastSecond) {
    rc.lastSecond = second;
    paintSolarStrip(now,force);
    paintRingCentre(now);
    paintPrayerRing(now);
  }
}
function paintClockTicks() { rc.centreKey = ''; rc.ringKey = ''; rc.faceKey = ''; rc.cache.clear(); paintAnalogClock(new Date(), true); }
function paintClockNumerals() { paintClockTicks(); }
if (document.fonts?.ready) document.fonts.ready.then(() => paintClockTicks());
document.fonts?.addEventListener?.('loadingdone', () => {
  paintClockTicks();
  syncExpandedLayout();
});


/* Sky panel under the header/clock: the sun crosses a dashed arc from sunrise to sunset, the moon from
   moonrise to moonset in its current phase (faint while the sun is up); sky colour, stars and clouds follow the
   sun's altitude. Offline maths (src/sky.js) from the saved latitude/longitude; redrawn only when the minute
   changes or the panel is resized. Twinkle and drift are CSS (transform/opacity only). */
let lastSkyKey = '';
let skyGeom = null;
const PHASE_NAMES = {
  new: ['New moon', 'অমাবস্যা'], full: ['Full moon', 'পূর্ণিমা'],
  'first-quarter': ['First quarter', 'প্রথম অর্ধচন্দ্র'], 'last-quarter': ['Last quarter', 'শেষ অর্ধচন্দ্র'],
  'waxing-crescent': ['Waxing crescent', 'বর্ধমান সরু চাঁদ'], 'waxing-gibbous': ['Waxing gibbous', 'বর্ধমান, প্রায় পূর্ণ'],
  'waning-gibbous': ['Waning gibbous', 'ক্ষীয়মাণ, প্রায় পূর্ণ'], 'waning-crescent': ['Waning crescent', 'ক্ষীয়মাণ সরু চাঁদ']
};
function nextPhaseName(phase,bn) {
  const index = Math.floor(((phase.elongation % 360) + 360) % 360 / 90);
  return PHASE_NAMES[['first-quarter','full','last-quarter','new'][index]][bn ? 1 : 0];
}
const PHASE_SHORT = {
  new: ['New', 'নতুন'], full: ['Full', 'পূর্ণ'],
  'first-quarter': ['Quarter', 'অর্ধ'], 'last-quarter': ['Quarter', 'অর্ধ'],
  'waxing-crescent': ['Crescent', 'কলা'], 'waning-crescent': ['Crescent', 'কলা'],
  'waxing-gibbous': ['Gibbous', 'প্রায় পূর্ণ'], 'waning-gibbous': ['Gibbous', 'প্রায় পূর্ণ']
};
const avDial = new DialPhysics();
avDial.angle = state.astro.angle;
avDial.target = state.astro.angle;
let skyMotion = 0;
let skyMotionAt = 0;
/* True until the opening zoom has finished. The sky loop keeps its frame,
   but it does not rewrite the plate while the shell is scaling. */
let bootMotion = true;
/* True only during the opening zoom. Heavy updates wait, so the layer is not rebuilt mid-scale. */
let bootAnimating = false;
let ephemerisHold = false;
let skyPlaced = false;
let avArtKey = '';
let avStarList = [];
let avDetailed = false;
let avMirrored = false;
let avMoonRadiusKey = '';
let avSunRadiusKey = '';
const avEl = id => document.getElementById(id);
const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Static artwork (case, plate, rete, sun, rule) is rebuilt only when the language or latitude changes. All of it is
   English or Bangla (src/astrolabe-view.js); there is no other script anywhere on the instrument. */
/* ---- v4.1.0 astrolabe: live readouts, live ring, planets, sky colour and hover tips --------------------------------- */
const PLANET_NAMES = { mercury: ['Mercury', 'বুধ'], venus: ['Venus', 'শুক্র'], mars: ['Mars', 'মঙ্গল'], jupiter: ['Jupiter', 'বৃহস্পতি'], saturn: ['Saturn', 'শনি'] };
const SYNODIC = 29.530588;
let siPal = null, siSkyKey = '';
const siState = { key: '', sec: -1, data: null, planets: {} };
/** DE442S topocentric place when the kernel is loaded (same frame as the sun). Kepler otherwise. */
function planetAt(name, date) {
  if (ephemerisReady() && hasLocation()) {
    const sky = precisePlanetSky(name, date, state.lat, state.lon);
    if (sky && Number.isFinite(sky.dec) && Number.isFinite(sky.hourAngle) && Number.isFinite(sky.alt)) return sky;
  }
  const eq = planetEquatorial(name, date);
  const look = planetAngular(name, eq.dist);
  return { ...eq, ...altAzOf(eq.ra, eq.dec, localSiderealDegrees(date, state.lon), state.lat), ...look, illum: planetIllumination(name, date) };
}
const siDeg = (v, dp = 1) => { const t = `${v < 0 ? '\u2212' : '+'}${Math.abs(v).toFixed(dp)}°`; return lang() === 'bn' ? localizeDigits(t) : t; };
const siNum = (v, dp = 0) => { const t = Number(v).toFixed(dp); return lang() === 'bn' ? localizeDigits(t) : t; };

function siDuration(ms) {
  const m = Math.max(0, Math.round(ms / 60000)), h = Math.floor(m / 60), r = m % 60;
  const t = lang() === 'bn' ? `${localizeDigits(h)} ঘ ${localizeDigits(String(r).padStart(2, '0'))} মি` : `${h}h ${String(r).padStart(2, '0')}m`;
  return t;
}
const TWILIGHT_KINDS = [[-18, 'astronomical'], [-12, 'nautical'], [-6, 'civil'], [-0.833, 'horizon']];
const TWILIGHT_WORDS = { astronomical: ['Astronomical', 'জ্যোতির্বৈজ্ঞানিক'], nautical: ['Nautical', 'নৌ'], civil: ['Civil', 'বেসামরিক'], horizon: ['Sunrise/sunset', 'সূর্যোদয়/সূর্যাস্ত'] };
/** The next twilight boundary (dawn or dusk) from now, its kind, and how far through the current stretch we are. */
function nextTwilight(now) {
  const t = now.getTime();
  const alt = ms => sunPosition(new Date(ms), state.lat, state.lon).altitude;
  let best = null, prev = null;
  for (const [thr, kind] of TWILIGHT_KINDS) for (const rising of [true, false]) {
    const at = nextCrossing(alt, t, 30 * 3600000, thr, rising);
    if (at && (!best || at < best.at)) best = { at, kind, rising };
    const back = nextCrossing(alt, t - 30 * 3600000, 30 * 3600000, thr, rising);
    if (back && back <= t && (!prev || back > prev)) prev = back;
  }
  if (!best) return null;
  const from = prev && prev < best.at ? prev : t - 3600000;
  return { ...best, frac: (t - from) / Math.max(1, best.at - from) };
}
/** Sky colour above the horizon follows the sun: night below −18°, day above +6°, blended between. */
function siSkyColours(sunAlt) {
  if (!siPal) return;
  const n = Math.max(0, Math.min(1, (sunAlt + 18) / 24));
  const k = n.toFixed(2);
  if (k === siSkyKey) return;
  siSkyKey = k;
  const root = document.documentElement.style;
  root.setProperty('--si-sky-top', mixColour(siPal.skyNightZen, siPal.skyDayZen, n));
  root.setProperty('--si-sky-bottom', mixColour(siPal.skyNightHor, siPal.skyDayHor, n));
}
function updateSkyInstrument(now, sun) {
  siSkyColours(sun.altitude);
}
/* ---- v5.8.0 Sky Plate (final4 "Planetarium", src/sky-plate.js) ------------------------------------------------------
   One plate everywhere (home card, expanded page, header mini): stars from the Yale BSC5 pack to V 6.0, our own lines
   for all 88 constellations, Milky Way from the galactic plane, Sun, Moon and the five naked-eye planets from DE442S.
   It is redrawn once a minute; the live sky brightness fades stars and planets (sky-brightness.js). */
const SKY_VIEW = '0 0 1000 1000';
const plateData = { N: SKY_NAMES, lines: { lines: CONSTELLATION_LINES } };
let platePole=0;
const plateState = { key: '', S: null, N: null, starsXY: [] };
let plateHighlight = '';
function plateThresholds() {
  if (!hasLocation()) return [];
  const p = sanitizeProfile(state.profile);
  const m = CALCULATION_METHODS[p.method] || {};
  const out = [{ key: 'sunrise', alt: -0.833 }];
  if (Number.isFinite(m.fajr)) out.push({ key: 'fajr', alt: -m.fajr });
  if (Number.isFinite(m.isha)) out.push({ key: 'isha', alt: -m.isha });
  if (Number.isFinite(m.maghribAngle)) out.push({ key: 'maghrib', alt: -m.maghribAngle });
  const asr = asrAltitudeToday();
  if (Number.isFinite(asr)) out.push({ key: 'asr', alt: asr });
  out.push({ key: 'ishraq', alt: ishraqAltitude() });
  for (const a of [-6, -12, -18]) out.push({ key: 'tw' + (-a), alt: a });
  for (const v of skyThresholds()) if (v.key === 'zawal' || v.key === 'asrref') out.push({ key: v.key, alt: v.alt });
  return out;
}
/* Asr: the sun's altitude when a shadow is its noon length plus one (Shafi'i, Maliki, Hanbali, Ja'fari) or two (Hanafi) object lengths */
function asrFactor() { return sanitizeProfile(state.profile).school === 'hanafi' ? 2 : 1; }
function asrAltitudeToday(now = new Date()) {
  const noon = getTimes(startOfDay(now))?.dhuhr;
  if (!noon) return NaN;
  const dec = sunPosition(noon, state.lat, state.lon).declination;
  return Math.atan(1 / (asrFactor() + Math.tan(Math.abs(state.lat - dec) * Math.PI / 180))) * 180 / Math.PI;
}
function ishraqAltitude(now = new Date()) {
  const t = getTimes(startOfDay(now));
  if (!t?.sunrise) return 3.5;
  return sunPosition(t.ishraqStart, state.lat, state.lon).altitude;
}
function plateSkyN(sunAlt) { return Math.max(0, Math.min(1, (sunAlt + 12) / 18)); }
let refreshSkySurface;
function renderSkyPlate(now = new Date(), force = false) {
  const host = avEl('skyPlateArt');
  if (!host || !hasLocation() || !plateTheme) return;
  if (!kernelReady()) { host.dataset.state = 'waiting'; return; }
  const L = lang() === 'bn' ? 'bn' : 'en';
  const compact = !document.body.classList.contains('astro-expanded');
  const key = [Math.floor(now.getTime() / 15000), L, state.lat, state.lon, plateKey(), state.clock, state.astro.flipped ? 1 : 0, compact ? 1 : 0, JSON.stringify(state.profile)].join('|');
  if (!force && key === plateState.key) return;
  plateState.key = key;
  let S;
  try { S = skyAt(now.getTime(), state.lat, state.lon, BSC5_STARS); } catch (error) { console.warn('Sky Plate', error); return; }
  preparePlate(S, plateData);
  const N = { ...SKY_NAMES, lang: L, hm: ms => fmt(new Date(ms)) };
  plateData.N = N;
  const T = palette(plateTheme, plateSkyN(S.now.sun.alt));
  const out = plateSVG(S, T, PLATE_STYLES.B, plateData, { uid: 'sp', lang: L, inner: true, title: false, pole:platePole || (state.lat<0?-1:1), thresholds: [], textScale: 2, flipped: !!state.astro.flipped, compact });
  host.innerHTML = out.svg;
  smoothBodies(host);
  if(!host._sizes && typeof ResizeObserver==='function'){
    let resize;
    host._sizes=new ResizeObserver(()=>{clearTimeout(resize);resize=setTimeout(()=>smoothBodies(host),100);});
    host._sizes.observe(avEl('skySvg'));
  }
  host.dataset.state = 'ready';
  Object.assign(plateState, { S, N, starsXY: out.starsXY });
  if (plateHighlight) highlightPlateThreshold(plateHighlight);
  applyAstroMirror();
  sharpenAstrolabe(true);
  refreshSkySurface ??= dialSurface(avEl('skySvg'),true);
  refreshSkySurface();
  avEl('astroFlip').style.setProperty('--plate-turn',avDial.angle+'deg');
}
function highlightPlateThreshold(key) {
  plateHighlight = key || '';
  for (const el of document.querySelectorAll('#skyPlateArt .thr')) el.setAttribute('opacity', el.dataset.thr === plateHighlight ? '1' : '0');
}
/* v8.1.0 Hover cards for the astrolabe, clock and other instrument surfaces.
   Sky Plate priority stays strict: a body / sunrise-sunset marker first, then one star (nearest star within
   14 CSS px), then a constellation figure. Timing is universal (src/plate-tooltip.js): 120 ms appearance,
   120 ms switching, 0 ms dismissal and about 3 CSS pixels of movement tolerance. Only the targeted object
   is highlighted: a star no longer lights its whole constellation. */
let plateTipEl = null;
let plateTipController = null;
const tipPointer = { root: null, x: 0, y: 0 };

function clearPlateHover() {
  for (const g of document.querySelectorAll('#skyPlateArt .is-hovered, #skyPlateArt .is-soft-hovered')) g.classList.remove('is-hovered', 'is-soft-hovered');
}
function highlightPlateTarget(hit) {
  clearPlateHover();
  if (!hit?.domSelector) return;
  const scope = hit.scope || '#skyPlateArt';
  const el = document.querySelector(scope + ' ' + hit.domSelector);
  if (el) el.classList.add('is-hovered');
}
function plateTipHitAt(event) {
  const x = event.clientX, y = event.clientY;
  const target = event.target;
  const el = target?.closest?.('[data-tip]');
  const svg = target?.closest?.('#skySvg');
  const art = svg ? avEl('skyPlateArt') : null;
  const bdEl = el && el.closest?.('.bd');
  if (bdEl) {
    const isCross = bdEl.classList.contains('sun-cross');
    const id = isCross ? bdEl.dataset.cross : bdEl.dataset.body;
    if (id) {
      return {
        key: (isCross ? 'cross:' : 'body:') + id,
        scope: '#skyPlateArt',
        domSelector: (isCross ? '.sun-cross' : '.bd') + '[data-' + (isCross ? 'cross' : 'body') + '="' + id + '"]',
        lines: (bdEl.getAttribute('data-tip') || '').split('\n'), body: isCross ? null : bdEl.dataset.body, cross: isCross ? id : null, star: null, con: null
      };
    }
  }
  if (art && plateState.S && art.getScreenCTM && Array.isArray(plateState.starsXY)) {
    const m = art.getScreenCTM();
    if (m) {
      const p = new DOMPoint(x, y).matrixTransform(m.inverse());
      const cssPerUnit = (art.getBoundingClientRect().width / 1000) || 1;
      const reach = 14 / cssPerUnit; // 14 CSS px around the star centre
      let best = null, bd = reach * reach;
      for (const s of plateState.starsXY) {
        const d = (s[0] - p.x) ** 2 + (s[1] - p.y) ** 2;
        if (d < bd) { bd = d; best = s; }
      }
      if (best) {
        const star = plateState.S.stars[best[2]];
        const lines = tipStar(plateState.S, star, plateState.N);
        lines.push(lang() === 'bn' ? 'আনুমানিক নাক্ষত্রিক চিত্র' : 'Simulated stellar disc');
        return { key: 'star:' + best[2], scope: '#skyPlateArt', domSelector: '.sp-star[data-star="' + best[2] + '"]', star, lines, body: null, con: null };
      }
    }
  }
  if (el) {
    const conEl = el.closest?.('.con-hit');
    const con = conEl ? conEl.dataset.con : null;
    return {
      key: con ? 'con:' + con : 'tip:' + (el.dataset.k || el.dataset.cross || el.dataset.body || (el.getAttribute('data-tip') || '').slice(0, 48)),
      scope: '#skyPlateArt',
      domSelector: con ? '.sp-con[data-con="' + con + '"]' : (el.dataset.k && art ? '.rc-seg[data-k="' + el.dataset.k + '"]' : null),
      lines: (el.getAttribute('data-tip') || '').split('\n'), body: null, con, star: null
    };
  }
  return null;
}
function paintPlateTip(hit) {
  if (!plateTipEl) { plateTipEl = document.createElement('div'); plateTipEl.className = 'plate-tip'; plateTipEl.id = 'plateTip'; plateTipEl.setAttribute('role', 'tooltip'); document.body.append(plateTipEl); }
  if (!hit || !hit.lines || !hit.lines.length) { plateTipEl.hidden = true; return; }
  const signature = JSON.stringify([hit.body, hit.cross, hit.star?.hr, hit.lines]);
  if (plateTipEl._signature !== signature) {
    plateTipEl._signature = signature;
    const nodes = [];
    plateTipEl.classList.toggle('has-preview', !!(hit.body || hit.star));
    if (hit.body || hit.star) nodes.push(preview(hit, plateState.S));
    const bodyWrap = document.createElement('div');
    bodyWrap.className = 'plate-tip-lines';
    for (let i = 0; i < hit.lines.length; i++) {
      const d = document.createElement(i ? 'span' : 'b');
      d.textContent = hit.lines[i].replace(/(\d) (AM|PM)\b/g, '$1\u00a0$2');
      bodyWrap.append(d);
    }
    nodes.push(bodyWrap);
    plateTipEl.replaceChildren(...nodes);
  }
  plateTipEl.hidden = false;
}
function placePlateTip(x, y) {
  if (!plateTipEl || plateTipEl.hidden) return;
  const r = plateTipEl.getBoundingClientRect(), pad = 14;
  let px = x + pad, py = y + pad;
  if (px + r.width > innerWidth - 6) px = x - r.width - pad;
  if (py + r.height > innerHeight - 6) py = y - r.height - pad;
  plateTipEl.style.left = Math.round(Math.max(6, px)) + 'px';
  plateTipEl.style.top = Math.round(Math.max(6, py)) + 'px';
}
function plateTipTiming() { return { ...TIP_TIMING }; }
function ensurePlateTipController() {
  plateTipController ??= createTipController({
    onShow(hit, x, y) { highlightPlateTarget(hit); paintPlateTip(hit); placePlateTip(x, y); },
    onMove(hit, x, y) { if (hit) { highlightPlateTarget(hit); paintPlateTip(hit); placePlateTip(x, y); } },
    onHide() { clearPlateHover(); if (plateTipEl) plateTipEl.hidden = true; }
  });
  return plateTipController;
}
/* Re-test the target under the stationary pointer after a live redraw: the same target keeps its card,
   a changed target or empty space dismisses at once (0 ms). */
function recheckPlateTip() {
  if (!plateTipController?.shown) return;
  const root = tipPointer.root;
  if (!root || !root.isConnected) { plateTipController.dismiss(); return; }
  const target = document.elementFromPoint(tipPointer.x, tipPointer.y);
  if (!target || !root.contains(target)) { plateTipController.dismiss(); return; }
  plateTipController.refresh(plateTipHitAt({ target, clientX: tipPointer.x, clientY: tipPointer.y }), tipPointer.x, tipPointer.y);
}
function hidePlateTip() {
  if (plateTipController) plateTipController.dismiss();
  clearPlateHover();
  if (plateTipEl && !plateTipEl.hidden) plateTipEl.hidden = true;
}
window.addEventListener('scroll', hidePlateTip, { passive: true });
window.addEventListener('blur', hidePlateTip);
function initPlateTips(root) {
  if (!root || root.dataset.tipsReady) return;
  root.dataset.tipsReady = '1';
  const ctl = ensurePlateTipController();
  root.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    tipPointer.root = root; tipPointer.x = event.clientX; tipPointer.y = event.clientY;
    ctl.move(plateTipHitAt(event), event.clientX, event.clientY);
  });
  root.addEventListener('pointerleave', () => { if (tipPointer.root === root) hidePlateTip(); });
  root.addEventListener('pointerdown', hidePlateTip);
}
function initSkyTips(stage) { initPlateTips(stage); initPlateTips($('analogClockButton')); }
function compassPoint(az, L) { return skyCompass(az, { lang: L }); }
function buildAstrolabeArt(now) {
  const svg = avEl('skySvg');
  if (svg && svg.getAttribute('viewBox') !== SKY_VIEW) svg.setAttribute('viewBox', SKY_VIEW);
  renderSkyPlate(now);
}

function rotateAstrolabeRete() { /* v5.8.0: the Sky Plate draws the sky at local sidereal time */ }

/* The whole instrument turns as one piece under the user's hand; the sky inside it keeps its true positions. */
function applyAstrolabeAngle() {
  const spin = `rotate(${avDial.angle.toFixed(3)} ${AV.cx} ${AV.cy})`;
  const body = avEl('avBody');
  if (body) body.setAttribute('transform', spin);
  avEl('astroFlip')?.style.setProperty('--plate-turn',avDial.angle+'deg');
  const stage = avEl('astroStage');
  if (stage) stage.dataset.angle = avDial.angle.toFixed(2);
  placeStarLabels();
}

/* ---- v2.1.1: coin flip, saved orientation, enlarged detail ---------------------------------------------------------
   Flipping shows the instrument from the other side: its whole drawing is mirrored left to right (the printed words and
   numbers are turned back so they still read normally) and the drag direction follows the hand. Rotation and flip are
   independent and both are saved. */
function applyAstroMirror() {
  const mirror = avEl('avMirror');
  if (!mirror) return;
  const want = !!state.astro.flipped;
  const changed = avMirrored !== want;
  avMirrored = want;
  mirror.removeAttribute('transform');
  if (changed && avEl('skyPlateArt')?.dataset.state === 'ready') renderSkyPlate(new Date(), true);
  const stage = avEl('astroStage');
  if (stage) { stage.dataset.flipped = avMirrored ? '1' : '0'; stage.classList.toggle('is-flipped', avMirrored); }
  const btn = avEl('astroFlipBtn');
  if (btn) btn.setAttribute('aria-pressed', String(avMirrored));
  updateAstroToolLabels();
  placeStarLabels();
}

/* Named stars, kept upright. A name that would sit on another name is left off; the star and its hover tip stay. */
function placeStarLabels() { /* v5.8.0: names are in the hover cards */ }

let astroSaveHandle = 0;
function persistAstro() {
  window.clearTimeout(astroSaveHandle);
  astroSaveHandle = window.setTimeout(() => {
    state.astro = { angle: Number((((avDial.angle + 180) % 360 + 360) % 360 - 180).toFixed(2)), flipped: state.astro.flipped };
    save();
  }, 350);
}

/* (v2.2.0) Rotation is locked until the user turns on "Rotate astrolabe". The on/off state is never saved (it always starts off);
   the angle itself is saved as before.
   v4.6.4: the button cycles. First click turns rotation on, second turns it off, third returns the dial
   to upright. Opening the clock page or the astrolabe page turns rotation off and stops any spin. */
let avRotateOn = false;
let avRotateStep = 0; // 0 next click turns on, 1 turns off, 2 resets. Never saved.
function haltAstroMotion() {
  avDial.velocity = 0;
  avDial.mode = 'idle';
  avDial.last = null;
  avDial.target = avDial.angle;
  persistAstro();
}
function setAstroRotate(on) {
  avRotateOn = !!on;
  const stage = avEl('astroStage');
  if (stage) { stage.classList.toggle('rotate-on', avRotateOn); stage.dataset.rotate = avRotateOn ? '1' : '0'; }
  const btn = avEl('astroRotateBtn');
  if (btn) btn.setAttribute('aria-pressed', String(avRotateOn));
  updateAstroToolLabels();
}
function releaseAstroRotate() {
  avRotateStep = 0;
  haltAstroMotion();
  if (avRotateOn) setAstroRotate(false);
  else updateAstroToolLabels();
}
function cycleAstroRotate() {
  if (avRotateStep === 0) { avRotateStep = 1; setAstroRotate(true); return; }
  if (avRotateStep === 1) { avRotateStep = 2; setAstroRotate(false); haltAstroMotion(); return; }
  avRotateStep = 0;
  setAstroRotate(false);
  if (prefersReducedMotion()) {
    haltAstroMotion();
    avDial.angle = 0;
    avDial.target = 0;
    applyAstrolabeAngle();
    persistAstro();
    return;
  }
  avDial.reset();
}

/* (v2.3.0) Tooltip and aria-label of Rotate and Flip, in the chosen language and with the on/off state. The English text is also stored as the
   "original" the generic translator works from, so a language switch (or the expanded page re-translating the DOM) can never bring English back. */
function updateAstroToolLabels() {
  const bn = lang() === 'bn';
  const set = (id, en) => {
    const el = avEl(id);
    if (!el) return;
    const text = bn ? (BN_TEXT[en] || en) : en;
    el.dataset.originalTitle = en; el.dataset.originalAriaLabel = en;
    el.title = text; el.setAttribute('aria-label', text);
  };
  set('astroRotateBtn', avRotateOn
    ? 'Rotate the astrolabe: on (click to turn off)'
    : avRotateStep === 2
      ? 'Rotate the astrolabe: off (click to reset)'
      : 'Rotate the astrolabe: off (click to turn on)');
  set('astroFlipBtn', avMirrored ? 'Flip the astrolabe (flipped)' : 'Flip the astrolabe (not flipped)');
  // v8.1.0: the usage hint stays available to assistive technology (visually hidden) after the lower cards were rebuilt.
  const help = avEl('astroHelp') || document.getElementById('astroHelp');
  if (help) help.textContent = bn
    ? '“ঘোরান” চালু করুন, তারপর টানুন। উল্টাতে নিচে ডান দিকের বোতাম চাপুন।'
    : 'Turn on Rotate, then drag the astrolabe. Flip: Mirror left to right.';
  const rotate = avEl('astroRotateBtn'), reset = avRotateStep === 2;
  if (rotate) rotate.dataset.action = reset ? 'reset' : avRotateOn ? 'lock' : 'enable';
  const rLbl = avEl('astroRotateLbl'), fLbl = avEl('astroFlipLbl');
  if (rLbl) {
    rLbl.dataset.i18nLock = '1';
    rLbl.textContent = reset ? (bn ? 'রিসেট' : 'Reset') : (bn ? 'ঘোরান' : 'Rotate');
  }
  if (fLbl) { fLbl.dataset.i18nLock = '1'; fLbl.textContent = bn ? 'উল্টান' : 'Flip'; }
}

let flipBusy = false;
function flipAstrolabe() {
  if (flipBusy) return;
  const flip = avEl('astroFlip');
  const finish = () => {
    // Reflect the whole turned dial across the screen's vertical axis at the
    // edge-on frame. The projection and its scale mirror together at this point.
    avDial.angle = -avDial.angle;
    avDial.target = -avDial.target;
    avDial.velocity = -avDial.velocity;
    state.astro = { angle: avDial.angle, flipped: !state.astro.flipped };
    applyAstrolabeAngle();
    applyAstroMirror();
    persistAstro();
  };
  if (prefersReducedMotion() || typeof flip?.animate !== 'function') { finish(); return; }
  flipBusy = true;
  const stage = avEl('astroStage');
  stage.classList.add('is-flipping');
  // A coin toss: it lifts, turns edge-on (the view swaps there), and settles face-up from the other side.
  const half = flip.animate([
    { transform: 'perspective(900px) translateY(0) rotateY(0deg) scale(1)' },
    { transform: 'perspective(900px) translateY(-6%) rotateY(90deg) scale(1.04)' }
  ], { duration: 260, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
  half.onfinish = () => {
    finish();
    const rest = flip.animate([
      { transform: 'perspective(900px) translateY(-6%) rotateY(-90deg) scale(1.04)' },
      { transform: 'perspective(900px) translateY(0) rotateY(0deg) scale(1)' }
    ], { duration: 300, easing: 'cubic-bezier(.1,.5,.3,1)' });
    rest.onfinish = rest.oncancel = () => { half.cancel(); stage.classList.remove('is-flipping'); flipBusy = false; };
  };
}

/* (v2.2.0, polished in v5.6.0) Crispness. The plate stays in its own units, so tick
   weights, dashes, the rim and the grid keep the original design at every window size.
   A hairline thinner than one device pixel is lifted to one pixel. Degree numerals
   scale with the dial and never drop under 7px. */
let avSharpKey = '';
function sharpenAstrolabe(force = false) {
  const stage = avEl('astroStage'), svg = avEl('skySvg');
  if (!stage || !svg) return;
  const dpr = window.devicePixelRatio || 1;
  const css = stage.getBoundingClientRect().width || stage.offsetWidth;
  if (!css) return;
  const key = `${Math.round(css)}|${dpr}|${avArtKey}`;
  if (!force && key === avSharpKey) return;
  avSharpKey = key;
  const devicePerUnit = css * dpr / AV.size;
  const floor = 1 / devicePerUnit;
  for (const el of svg.querySelectorAll('[stroke-width]')) {
    if (el.dataset.sw0 === undefined) el.dataset.sw0 = el.getAttribute('stroke-width');
    const base = parseFloat(el.dataset.sw0);
    if (!(base > 0)) continue;
    el.setAttribute('stroke-width', Math.max(base, floor).toFixed(3));
  }
  const unit = css / AV.size;
  const factor = Math.max(unit, 7 / 4.6);
  stage.style.setProperty('--av-tf', factor.toFixed(3));
}
if (typeof matchMedia === 'function') {
  const watchScale = () => { const mq = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`); mq.addEventListener?.('change', () => { sharpenAstrolabe(true); paintClockTicks(); watchScale(); }, { once: true }); };
  watchScale();
}

function updateAstroDetail() {
  const stage = avEl('astroStage');
  if (!stage) return;
  sharpenAstrolabe();
  const size = stage.offsetWidth * (parseFloat(document.querySelector('.app-shell')?.style.zoom) || 1); // layout size: unaffected by the move animation
  const on = size >= 150; // the full plate — degree ring, 24 hours, grid, stars — on the home dial as well as the large page
  if (on === avDetailed && stage.classList.contains('is-detailed') === on) return;
  avDetailed = on;
  stage.classList.toggle('is-detailed', on);
  siState.sec = -1; // v4.1.0: refit the readouts for the new text sizes
  placeStarLabels();
}

function ensureSkyGlide() {
  if (skyMotion) return;
  let sampledSecond = -1;
  const step = stamp => {
    skyMotion = requestAnimationFrame(step);
    const dt = skyMotionAt ? Math.min(0.05, (stamp - skyMotionAt) / 1000) : 0;
    skyMotionAt = stamp;
    if (bootMotion) return;
    if (!dt) return;
    if (avDial.moving) { avDial.step(dt); applyAstrolabeAngle(); if (!avDial.moving) persistAstro(); }
    const panel = $('skyPanel');
    if (!panel || panel.hidden || !hasLocation() || !skyGeom) return;
    // Rotation uses every frame. The displayed sky readings change once per second.
    const second = Math.floor(Date.now() / 1000);
    if (sampledSecond === second) return;
    sampledSecond = second;
    placeSkyBodies(new Date(), dt);
  };
  skyMotion = requestAnimationFrame(step);
}

/* Mouse interaction: a vault-lock dial. 1:1 with the hand while held (grab near the rim for the finest control,
   Shift/Alt/right button for fine mode), momentum on release, wheel and arrow keys for small glides, double-click to reset. */
function initAstrolabeDial() {
  const stage = avEl('astroStage');
  if (!stage || stage.dataset.dialReady) return;
  stage.dataset.dialReady = '1';
  const svg = avEl('skySvg');
  // The sky is reflected before rotation. Pointer rotation stays in screen coordinates.
  const angleOf = event => {
    const r = svg.getBoundingClientRect();
    const dx = event.clientX - (r.left + r.width / 2), dy = event.clientY - (r.top + r.height / 2);
    return { angle: Math.atan2(dx, -dy) * 180 / Math.PI, radius: Math.hypot(dx, dy) / (r.width / 2) };
  };
  let active = null;
  let press = null;       // where and when the current press began, to tell a click from a drag
  let openTimer = 0;
  const isButton = event => !!event.target.closest?.('.astro-tools');
  stage.addEventListener('pointerdown', event => {
    if (isButton(event)) return;
    if (event.pointerType === 'mouse' && event.button > 2) return;
    press = { x: event.clientX, y: event.clientY, moved: false };
    if (!avRotateOn) return; // locked: dragging does nothing until Rotate is switched on
    const a = angleOf(event);
    if (a.radius < 0.06 || a.radius > 1.04) return;
    active = event.pointerId;
    stage.setPointerCapture?.(event.pointerId);
    stage.classList.add('is-turning');
    avDial.grab(a.angle, event.timeStamp);
    event.preventDefault();
  });
  stage.addEventListener('pointermove', event => {
    if (press && !press.moved && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 5) press.moved = true;
    if (active !== event.pointerId || !avRotateOn) return;
    const a = angleOf(event);
    if (a.radius < 0.06) return;
    avDial.drag(a.angle, event.timeStamp, event.shiftKey || event.altKey || (event.buttons & 2) === 2);
    applyAstrolabeAngle();
  });
  const end = event => {
    if (active !== event.pointerId) return;
    active = null;
    stage.classList.remove('is-turning');
    if (prefersReducedMotion()) avDial.velocity = 0;
    avDial.release(event.timeStamp);
    if (!avDial.moving) persistAstro();
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('contextmenu', event => event.preventDefault());
  // A plain click (no drag) opens the astrolabe page. It waits a moment so a double-click (reset) is not mistaken for it.
  stage.addEventListener('click', event => {
    if (isButton(event) || event.button > 0) return;
    if (press?.moved) { press = null; return; }
    press = null;
    if (currentPage === 'astro' || avRotateOn) return;
    window.clearTimeout(openTimer);
    openTimer = window.setTimeout(openAstroView, 260);
  });
  stage.addEventListener('dblclick', event => {
    if (isButton(event)) return;
    window.clearTimeout(openTimer);
    if (avRotateOn) avDial.reset();
  });
  stage.addEventListener('wheel', event => {
    if (!avRotateOn) return; // locked: the wheel scrolls the page as usual
    event.preventDefault();
    const delta = Math.max(-100, Math.min(100, event.deltaY || event.deltaX));
    avDial.nudge(delta * (event.shiftKey ? 0.05 : 0.005));
  }, { passive: false });
  stage.addEventListener('keydown', event => {
    if (event.target !== stage) return;
    const step = (event.shiftKey ? 5 : 0.5);
    if (!avRotateOn && event.key !== 'Enter') return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') avDial.nudge(-step);
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') avDial.nudge(step);
    else if (event.key === 'Home' || event.key === '0') avDial.reset();
    else if (event.key === 'Enter' && currentPage !== 'astro') openAstroView();
    else return;
    event.preventDefault();
    event.stopPropagation();
  });
  const rotateBtn = avEl('astroRotateBtn');
  if (rotateBtn) {
    rotateBtn.addEventListener('pointerdown', event => event.stopPropagation());
    rotateBtn.addEventListener('click', event => { event.stopPropagation(); cycleAstroRotate(); });
    rotateBtn.addEventListener('dblclick', event => event.stopPropagation());
  }
  const flipBtn = avEl('astroFlipBtn');
  if (flipBtn) {
    flipBtn.addEventListener('pointerdown', event => event.stopPropagation());
    flipBtn.addEventListener('click', event => { event.stopPropagation(); flipAstrolabe(); });
    flipBtn.addEventListener('dblclick', event => event.stopPropagation());
  }
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { updateAstroDetail();  }).observe(stage);
  initSkyTips(stage);
  updateAstroDetail();
  ensureSkyGlide();
}

// CSS uses the intrinsic size of each translated reading, including after a font loads.


function updateSky(force = false) {
  const panel = $('skyPanel');
  if (!panel) return;
  if (!hasLocation()) { panel.hidden = true; return; }
  panel.hidden = false;
  const now = new Date();
  const key = `${Math.floor(now.getTime() / 60000)}|${lang()}|${state.clock}|${state.lat}|${state.lon}|${state.adjustments.sunrise}`;
  if (!force && key === lastSkyKey) return;
  lastSkyKey = key;
  const bn = lang() === 'bn';
  const times = getTimes(startOfDay(now));
  const sun = sunPosition(now, state.lat, state.lon);
  const phase = moonPhase(now);
  const pass = moonPass(now, state.lat, state.lon);
  const priorMoon = moonPass(new Date(now.getTime() - 24 * 3600000), state.lat, state.lon);
  const okTimes = !!times && Number.isFinite(times.sunrise?.getTime()) && Number.isFinite(times.sunset?.getTime()) && times.sunset > times.sunrise;
  panel.dataset.mode = sun.altitude > -0.833 ? 'day' : 'night';
  buildAstrolabeArt(now);
  sharpenAstrolabe();
  rotateAstrolabeRete(now);
  initAstrolabeDial();

  const intervals = okTimes ? prohibitedIntervals(times) : [];
  const footer = $('skyObservatoryFooter');
  footer.innerHTML = intervals.map(item => {
    const label = PROHIBITED_LABELS[item.key][bn ? 'bn' : 'en'];
    const active = now >= item.start && now < item.end;
    return `<span class="sky-zone-chip${active ? ' is-active' : ''}"><i></i><b>${escapeHtml(label)}</b><small>${escapeHtml(fmt(item.start))}–${escapeHtml(fmt(item.end))}</small></span>`;
  }).join('');
  const percent = Math.round(phase.illumination * 100);
  const phaseText = PHASE_NAMES[phaseName(phase)][bn ? 1 : 0];
  const moon = moonPosition(now, state.lat, state.lon);
  const riseSet = sunRiseSet(now);
  const noon = okTimes && times.solarNoon ? fmt(times.solarNoon) : '';
  const age = (phase.elongation / 360) * 29.530588;
  const compass = az => compassPoint(az, bn ? 'bn' : 'en');
  const angle = (value, dp = 1) => {
    const n = Number(value);
    const text = `${n < 0 ? '\u2212' : ''}${Math.abs(n).toFixed(dp)}`;
    return bn ? localizeDigits(text) : text;
  };
  const signed = (value, dp = 1) => {
    const n = Number(value);
    const text = `${n < 0 ? '\u2212' : '+'}${Math.abs(n).toFixed(dp)}`;
    return bn ? localizeDigits(text) : text;
  };
  $('skyHeading').textContent = bn ? 'সূর্য' : 'SUN';
  const moonHead = $('skyMoonHeading');
  if (moonHead) moonHead.textContent = bn ? 'চাঁদ' : 'MOON';
  const sunNote = $('skySunNote');
  if (sunNote) sunNote.textContent = sun.altitude > -0.833 ? (bn ? 'দিন' : 'Day') : (bn ? 'রাত' : 'Night');
  const moonNote = $('skyMoonNote');
  const shortPhase = (PHASE_SHORT[phaseName(phase)] || PHASE_NAMES[phaseName(phase)])[bn ? 1 : 0];
  if (moonNote) moonNote.textContent = `${shortPhase} · ${bn ? localizeDigits(percent) : percent}%`;
  const posEl = $('skyPosition');
  const factCard = (label, value, more = false, fact = '') => {
    const line = document.createElement('span');
    line.className = more ? 'sky-pos-line sky-pos-more' : 'sky-pos-line';
    if (fact) line.dataset.skyFact = fact;
    const name = document.createElement('b');
    name.textContent = label;
    const reading = document.createElement('small');
    reading.textContent = value;
    line.append(name, reading);
    return line;
  };
  const dash = '—';
  const distance = v => Number.isFinite(v) ? Math.round(v).toLocaleString(bn ? 'bn-BD' : 'en-US') + (bn ? ' কিমি' : ' km') : dash;
  const sunRows = [
    [bn ? 'উচ্চতা' : 'Altitude', `${angle(sun.altitude)}°`, false, 'sun-alt'],
    [bn ? 'দিগংশ' : 'Azimuth', `${angle(sun.azimuth)}° ${compass(sun.azimuth)}`, false, 'sun-az'],
    [bn ? 'বিষুবলম্ব' : 'Declination', `${signed(sun.declination)}°`, true, 'sun-dec'],
    [bn ? 'মধ্যাহ্ন' : 'Noon', noon || dash, false, ''],
    [bn ? 'ওঠে' : 'Rise', riseSet?.sunrise ? fmt(riseSet.sunrise) : dash, true, ''],
    [bn ? 'ডোবে' : 'Set', riseSet?.sunset ? fmt(riseSet.sunset) : dash, true, ''],
    [bn ? 'দূরত্ব' : 'Distance', distance(sun.distance)],
    [bn ? 'আকাশ' : 'Sky phase', SKY_STATE_WORDS[skyStateOf(sun.altitude)][bn ? 1 : 0]]
  ];
  const moonRows = [
    [bn ? 'উচ্চতা' : 'Altitude', `${angle(moon.altitude)}°`, false, 'moon-alt'],
    [bn ? 'দিগংশ' : 'Azimuth', `${angle(moon.azimuth)}° ${compass(moon.azimuth)}`, false, 'moon-az'],
    [bn ? 'বিষুবলম্ব' : 'Declination', `${signed(moon.declination)}°`, true, 'moon-dec'],
    [bn ? 'বয়স' : 'Age', `${angle(age, 1)} ${bn ? 'দিন' : 'd'}`, false, ''],
    [bn ? 'ওঠে' : 'Rise', pass?.rise ? fmt(pass.rise) : dash, true, ''],
    [bn ? 'ডোবে' : 'Set', pass?.set ? fmt(pass.set) : dash, true, ''],
    [bn ? 'দূরত্ব' : 'Distance', distance(moon.distance)],
    [bn ? 'পরবর্তী দশা' : 'Next phase', nextPhaseName(phase,bn)]
  ];
  posEl.replaceChildren(...sunRows.map(([label, value, more, fact]) => factCard(label, value, more, fact)));
  posEl.setAttribute('aria-label', sunRows.map(([label, value]) => `${label} ${value}`).join(', '));
  const moonElFacts = $('skyMoonFacts');
  if (moonElFacts) {
    moonElFacts.replaceChildren(...moonRows.map(([label, value, more, fact]) => factCard(label, value, more, fact)));
    moonElFacts.setAttribute('aria-label', moonRows.map(([label, value]) => `${label} ${value}`).join(', '));
  }
  const parts = [
    bn ? 'আসট্রোলেব' : 'Astrolabe',
    bn ? `সূর্যের উচ্চতা ${localizeDigits(Math.round(sun.altitude))}° দিগন্ত ${localizeDigits(Math.round(sun.azimuth))}°` : `Sun altitude ${Math.round(sun.altitude)}° azimuth ${Math.round(sun.azimuth)}°`,
    bn ? `চাঁদ ${localizeDigits(percent)}% আলোকিত, ${phaseText}` : `Moon ${percent}% lit, ${phaseText}`
  ];
  if (okTimes) parts.push(`${bn ? 'সূর্যোদয়' : 'Sunrise'} ${fmt(riseSet?.sunrise)}`, `${bn ? 'সূর্যাস্ত' : 'Sunset'} ${fmt(riseSet?.sunset)}`);
  if (pass.rise && pass.set) parts.push(`${bn ? 'চাঁদ ওঠে' : 'Moonrise'} ${fmt(pass.rise)}`, `${bn ? 'চাঁদ ডোবে' : 'Moonset'} ${fmt(pass.set)}`);
  if (priorMoon?.set && moon.altitude < 0) parts.push(bn ? 'চাঁদ দিগন্তের নিচে' : 'Moon below the horizon');
  updateAstroToolLabels();
  avEl('astroStage').setAttribute('aria-label', bn ? 'আসট্রোলেব: ঘোরাতে টানুন, সূক্ষ্ম সমন্বয়ে শিফট ধরুন, তীর কী ও মাউস হুইলে অল্প ঘোরান, ডাবল-ক্লিকে রিসেট, ক্লিক করে বড় করুন' : 'Astrolabe: drag to rotate, hold Shift for fine adjustment, arrow keys and mouse wheel for small steps, double-click to reset, click to open the large page');
  panel.setAttribute('aria-label', parts.join(' · '));
  panel.removeAttribute('title'); // [changed in v4.1.0] every part has its own hover tip now; one big native tooltip would cover them
  skyGeom = { cx: AV.cx, cy: AV.cy, plateR: AV.plateR, times, okTimes, pass, priorMoon, phase, lat: state.lat, lang: lang(), day: dateKey(now) };
  if (!skyPlaced) { placeSkyBodies(now, 0); skyPlaced = true; }
  applyAstrolabeAngle();
  sharpenAstrolabe(true); // the sun, moon and trails are redrawn here: give them the same hairline floor
  ensureSkyGlide();
}

/* Sun, moon, rule and trails at their calculated places. Disc sizes follow the ephemeris
   angular diameters (IAU radius over DE442S distance) when the kernel is loaded, and the
   mean formulas until then. The ratio is refreshed every few seconds, not every frame. */
let skySizeCache = { hold: 0, value: null };
function liveSkyDiameters(now) {
  const t = now.getTime();
  if (t < skySizeCache.hold) return skySizeCache.value;
  let value = null;
  if (ephemerisReady() && hasLocation()) {
    try { value = preciseAngularDiameters(now, state.lat, state.lon); } catch { value = null; }
  }
  skySizeCache = { hold: t + (value ? 5000 : 1000), value };
  return value;
}
let liveFactSec = -1;
function paintLiveSkyFacts(sun, moon) {
  const sec = Math.floor(Date.now() / 1000);
  if (sec === liveFactSec) return;
  liveFactSec = sec;
  const bn = lang() === 'bn';
  const write = (fact, text) => {
    const node = document.querySelector(`[data-sky-fact="${fact}"] small`);
    if (node && node.textContent !== text) node.textContent = text;
  };
  const angle = (value, dp = 1) => {
    const n = Number(value);
    const text = `${n < 0 ? '\u2212' : ''}${Math.abs(n).toFixed(dp)}`;
    return `${bn ? localizeDigits(text) : text}°`;
  };
  const signed = value => {
    const n = Number(value);
    const text = `${n < 0 ? '\u2212' : '+'}${Math.abs(n).toFixed(1)}`;
    return `${bn ? localizeDigits(text) : text}°`;
  };
  write('sun-alt', angle(sun.altitude));
  write('sun-az', `${angle(sun.azimuth)} ${compassPoint(sun.azimuth, bn ? 'bn' : 'en')}`);
  write('sun-dec', signed(sun.declination));
  write('moon-alt', angle(moon.altitude));
  write('moon-az', `${angle(moon.azimuth)} ${compassPoint(moon.azimuth, bn ? 'bn' : 'en')}`);
  write('moon-dec', signed(moon.declination));
  const sunNote = $('skySunNote');
  if (sunNote) sunNote.textContent = sun.altitude > -0.833 ? (bn ? 'দিন' : 'Day') : (bn ? 'রাত' : 'Night');
}
function placeSkyBodies(now = new Date()) {
  const panel = $('skyPanel');
  if (!skyGeom || !panel) return;
  const sun = sunPosition(now, state.lat, state.lon);
  const moon = moonPosition(now, state.lat, state.lon);
  paintLiveSkyFacts(sun, moon);
  updateSkyInstrument(now, sun);
  renderSkyPlate(now);
}

function fardDisplayName(event) {
  return slotName(event.key, event.date);
}

/* Tray tooltip: the same countdown the card shows (hours, minutes and seconds,
   rounded up). A one-second timer keeps writing it while the window is hidden.
   The tray API is called only when the text changes. */
let trayIcon = null;
let trayLookup = null;
let lastTrayTooltip = '';
function getTray() {
  if (trayIcon) return Promise.resolve(trayIcon);
  if (!window.__TAURI_INTERNALS__) return Promise.resolve(null);
  if (!trayLookup) {
    trayLookup = TrayIcon.getById('main')
      .then(icon => { trayIcon = icon; return icon; })
      .catch(() => null)
      .finally(() => { trayLookup = null; });
  }
  return trayLookup;
}

function occurrenceName(event) {
  return event.phase ? morningName(event.phase,lang()) : slotName(event.key,event.date);
}
function scheduleOptions(){
  return {lang:lang(),shia:shiaMode(),fmt:t=>formatClock(new Date(t),{lang:lang(),clock:state.clock,seconds:true}),
    name:e=>e.kind==='midnight'?(lang()==='bn'?'মধ্যরাত':'Midnight'):slotName(e.key,e.date||new Date(e.at))};
}
function upcomingTransition(now){
  return dayTimelineFor(now).find(e=>e.at>+now);
}
function updateTrayTooltip(now = new Date()) {
  let payload = { lang: lang() };
  if (hasLocation()) {
    const available = getActiveEvents(now).map(e=>morningView(e,now)).map(event => ({
      name: event.kind === 'fard' ? fardDisplayName(event) : occurrenceName(event),
      msLeft: event.end.getTime() - now.getTime(),
      kind: event.kind
    })).sort((a, b) => (a.kind === 'fard' ? 0 : 1) - (b.kind === 'fard' ? 0 : 1));
    const opts=scheduleOptions(),next=upcomingTransition(now);
    for(const pause of activeProhibited(now))available.unshift({name:transitionName({...pause,kind:'prohibited'},opts),msLeft:pause.end-now,kind:'pause'});
    payload={lang:lang(),available,next:next?{name:transitionName(next,opts),ms:next.at-now}:null};
  }
  const text = trayTooltipText(payload);
  if (text === lastTrayTooltip) return;
  lastTrayTooltip = text;
  getTray()
    .then(icon => icon?.setTooltip(text))
    .catch(() => { lastTrayTooltip = ''; });
}

/* Windows toasts (v5.0.1). v1.3.3 sent the toast with the app id only when a Start Menu shortcut
   file existed, and otherwise with the PowerShell identity. Neither is a registered AppUserModelID
   on a normal Windows 10/11 install: the shortcut often lacks the id, and Windows 11 mutes
   PowerShell toasts. The shell now registers HKCU\Software\Classes\AppUserModelId\<identifier>
   and shows the toast on an STA thread (`notify_native` in src-tauri/src/main.rs). The plugin
   remains the fallback only when that command is missing (older shell, browser preview).
   Resolves to { ok, how, error }. */
function playNotificationSound() {
  if (state.sound) playCues([{ type: 'notify' }], state.tickStyle, window); // v1.3.4: louder, stronger version of the tick
}

async function deliverNotification(title, body) {
  try {
    const how = await invoke('notify_native', { title, body });
    playNotificationSound();
    return { ok: true, how: typeof how === 'string' ? how : '' };
  } catch (error) {
    const message = String((error && error.message) || error || '');
    if (!/not found|unknown command|not allowed/i.test(message)) return { ok: false, error: message };
  }
  try {
    // sendNotification() from the plugin returns nothing (not a Promise); tolerate both forms.
    const result = sendNotification({ title, body });
    if (result && typeof result.then === 'function') await result;
    playNotificationSound();
    return { ok: true, how: 'plugin' };
  } catch (error) {
    return { ok: false, error: String((error && error.message) || error || '') };
  }
}

function sendReminder(id, title, body, alsoForget = []) {
  const forget = () => {
    delete state.reminderSent[id];
    for (const extra of alsoForget) delete state.reminderSent[extra];
    save();
  };
  deliverNotification(title, body).then(result => { if (!result.ok) forget(); }, forget);
}

async function sendTestNotification() {
  const status = $('notificationStatus');
  const bn = lang() === 'bn';
  const say = message => { status.textContent = message; };
  say(bn ? 'পাঠানো হচ্ছে…' : 'Sending…');
  try {
    if (!(await isPermissionGranted())) await requestPermission();
  } catch { /* desktop always grants; ignore */ }
  const result = await deliverNotification(bn ? 'প্রার্থনার সময়' : 'Prayer Times', bn ? 'এটি একটি পরীক্ষামূলক বিজ্ঞপ্তি।' : 'This is a test notification. Prayer reminders will look like this.');
  let details = [];
  try { const lines = await invoke('notification_diagnostics'); if (Array.isArray(lines)) details = lines; } catch { /* browser preview */ }
  if (result.ok) say(`${bn ? 'পাঠানো হয়েছে। দেখতে না পেলে উইন্ডোজ সেটিংসে Notifications ও Focus assist (Do not disturb) পরীক্ষা করুন।' : 'Sent. If you do not see it, check Windows Settings > System > Notifications and Focus assist (Do not disturb).'}${result.how ? `\n${result.how}` : ''}${details.length ? `\n${details.join('\n')}` : ''}`);
  else say(`${bn ? 'পাঠানো যায়নি: ' : 'Could not send: '}${result.error || ''}${details.length ? `\n${details.join('\n')}` : ''}`);
}

function checkNotifications() {
  if (!state.notifications || !liveTimes || !hasLocation()) return;
  const now = Date.now();
  const today = startOfDay(new Date());
  const dates = [addDays(today, -1), today, addDays(today, 1)];
  const events = [],intervals=[];
  for (const date of dates) {
    const times = getTimes(date);
    const nextTimes = getTimes(addDays(date, 1));
    if (!times || !nextTimes) continue;
    intervals.push(...prohibitedIntervals(times).map(e=>({...e,date,kind:"prohibited"})));
    events.push(...getFardEvents(date, times, nextTimes));
    events.push(...getVoluntaryEvents(date, times, nextTimes));
  }
  const occurrences=reminderOccurrences(events);
  for (const event of occurrences) {
    const leadMinutes = Number(state.reminders[event.key] || 0);
    if (!leadMinutes) continue;
    const record = dayRecord(event.date, false);
    if (event.phase ? (record.morning?.[event.phase] || (!record.morning && record.voluntary?.duha)) : record[event.kind]?.[event.key]) continue;
    const id = `${dateKey(event.date)}:${event.key}`;
    const fireAt = preReminderFireAt(event.end, leadMinutes);
    // Never notify before a short event has actually begun.
    if (fireAt < event.start.getTime()) continue;
    // A short grace window prevents missed reminders after a brief sleep/wake or app resume.
    // The grace window covers sleep/wake, app resume and the roughly once-a-minute
    // timer throttling of a window hidden to the tray (see reminder-schedule.js).
    if (isReminderDue(now, fireAt, event.end.getTime()) && !state.reminderSent[id]) {
      state.reminderSent[id] = Date.now();
      const title = lang() === 'bn' ? `${occurrenceName(event)}-এর সময় শেষ হচ্ছে` : `${occurrenceName(event)} period is ending`;
      const body = lang() === 'bn'
        ? `আর ${localizeDigits(leadMinutes)} মিনিট বাকি। ${occurrenceName(event)} সম্পন্ন করুন।`
        : `${leadMinutes} minutes remain before the ${occurrenceName(event)} period ends.`;
      sendReminder(id, title, body);
      save();
    }
  }
  // Reminders before a scheduled prayer begins: one per event per day.
  for (const event of occurrences) {
    const minutes = Number(state.preReminders[event.key] || 0);
    if (!minutes) continue;
    const id = `${dateKey(event.date)}:${event.key}:before`;
    const startAt = event.start.getTime();
    const fireAt = preReminderFireAt(event.start, minutes);
    if (!isReminderDue(now, fireAt, startAt) || state.reminderSent[id]) continue;
    state.reminderSent[id] = Date.now();
    const name = event.kind === 'fard' ? fardDisplayName(event) : occurrenceName(event);
    const left = Math.max(1, Math.ceil((startAt - now) / 60000));
    const title = lang() === 'bn' ? `${name} ${localizeDigits(left)} মিনিট পরে` : `${name} in ${left} minute${left === 1 ? '' : 's'}`;
    const body = lang() === 'bn' ? `${name}-এর সময় শুরু হবে ${fmt(event.start)}-এ।` : `${name} begins at ${fmt(event.start)}.`;
    sendReminder(id, title, body);
    save();
  }
  // Preferred-time reminders (two independent kinds). Deduplicated by prayer and day, persisted across restarts.
  for (const due of dueReminders({ now, events, config: state.prefReminders, sent: state.reminderSent, school: state.profile.school, dayKeyOf: dateKey })) {
    state.reminderSent[due.id] = Date.now();
    const bnNow = lang() === 'bn';
    const text = reminderText(due, { bn: bnNow, name: due.key==="duha"||due.key==="ishraq"?morningName(due.key,lang()):prayerName(due.key), time: fmt, num: localizeDigits });
    sendReminder(due.id, text.title, text.body);
    save();
  }
  pruneSent(state.reminderSent, Date.now());
  const edges=scheduleEdges(events,intervals,now,state.reminderSent,dateKey);
  if(edges.ids.length){
    for(const id of edges.ids)state.reminderSent[id]=now;
    const body=scheduleMessage(edges,upcomingTransition(new Date(now)),scheduleOptions());
    const title=lang()==='bn'?'নামাজের সময়':'Prayer times';
    const edgeIds=edges.ids;
    sendReminder(`edge:${Date.now()}`, title, body, edgeIds);
    save();
  }
  // Keep the local sent-marker map bounded while retaining recent duplicate protection.
  const cutoff = Date.now() - 10 * 86400000;
  for (const [key, timestamp] of Object.entries(state.reminderSent)) if (timestamp < cutoff) delete state.reminderSent[key];
}

/* The plugin page shim can report permission "denied" on Windows even though the desktop
   backend is always granted (tauri-apps/plugins-workspace #3512). A living native shell is
   enough: Windows has no separate prayer-app prompt. */
async function shellCanNotify() {
  try {
    await invoke('notification_diagnostics');
    return true;
  } catch {
    return false;
  }
}

function requestPrayerNotifications(enabled) {
  if (!enabled) {
    state.notifications = false;
    save();
    showToast('Prayer reminders disabled');
    return;
  }
  (async () => {
    let allowed = false;
    try {
      let granted = await isPermissionGranted();
      if (!granted) granted = (await requestPermission()) === 'granted';
      allowed = !!granted;
    } catch { allowed = false; }
    if (!allowed) allowed = await shellCanNotify();
    if (!allowed) {
      state.notifications = false;
      $('notificationsToggle').checked = false;
      showToast('Windows notification permission was not granted');
      return;
    }
    state.notifications = true;
    save();
    const bn = lang() === 'bn';
    const ping = await deliverNotification(
      bn ? 'প্রার্থনার সময়' : 'Prayer Times',
      bn ? 'নামাজের বিজ্ঞপ্তি চালু আছে। ওয়াক্ত শুরু বা শেষ হলে এভাবে জানানো হবে।' : 'Prayer reminders are on. A notification like this appears when a prayer begins or ends.'
    );
    if (!state.notifications) return;
    if (!ping.ok) {
      const status = $('notificationStatus');
      if (status) status.textContent = `${bn ? 'পাঠানো যায়নি: ' : 'Could not send: '}${ping.error || ''}`;
      showToast('Could not show a Windows notification');
      return;
    }
    showToast('Prayer reminders enabled');
  })();
}

function updateCountdownWidgets() {
  if (bootAnimating) return;
  const now = new Date();
  paintPrefStatuses(now);
  document.querySelectorAll('[data-event-countdown]').forEach(button => {
    const start = Number(button.dataset.start), end = Number(button.dataset.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return;
    const t = now.getTime();
    const until = t < start ? start : end;
    const strong = button.querySelector('[data-live-countdown]');
    if (strong) strong.dataset.until = String(until);
    const span = button.querySelector('span');
    if (span && !button.classList.contains('prayer-eta')) span.textContent = t < start ? (lang() === 'bn' ? 'শুরু হতে' : 'OPENS IN') : (lang() === 'bn' ? 'বাকি সময়' : 'TIME LEFT');
    const pref = preferredWindow(button.dataset.key, new Date(start), new Date(end), state.profile.school, { friday: button.dataset.key === 'dhuhr' && new Date(start).getDay() === 5, eid: button.dataset.eid || '' });
    button.classList.toggle('is-best', !!(pref && t >= pref.start.getTime() && t < pref.end.getTime()));
  });
  document.querySelectorAll('[data-live-countdown]').forEach(element => {
    setDigits(element, countdown(Number(element.dataset.until) - Date.now()));
  });
  document.querySelectorAll('.forbidden-progress').forEach(bar => {
    const start = Number(bar.dataset.start), end = Number(bar.dataset.end);
    const pct = Math.min(100, Math.max(0, ((Date.now() - start) / Math.max(1, end - start)) * 100));
    const fill = bar.firstElementChild;
    if (fill) fill.style.width = `${pct.toFixed(2)}%`;
    bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  });
  updateTopCountdown();
  updateCountdownViewLive(now);
  updateTimeViewLive();
  if(currentPage==='prayer' && prayerPageKey==='duha' && !fixedPhase &&
      $('prayerViewBody').dataset.phase!==infoPhase(infoDay))renderPrayerPage();
  updateAstroViewLive();
    if (!document.hidden && !$('astroStage').matches(':active') && $('skySvg')?.getClientRects().length) renderSkyPlate(now);
}

function updateTimeViewLive() {
  if (currentPage !== 'time') return;
  const now = new Date();
  const { active, next } = focusPrayer(now);
  if ($('clockHeroRight').dataset.day !== dateKey(now)) { renderTimeView(); return; }
  const count = $('timeMainCount');
  const paused = activeProhibited(now)[0] || null;
  const until = paused ? paused.end : (active ? active.end.getTime() : next?.start?.getTime());
  if (count && Number.isFinite(until)) {
    // The main target changes when a prayer starts or ends: rebuild the page then, otherwise just tick the numbers.
    if (count.dataset.until && Number(count.dataset.until) !== until) { renderTimeView(); return; }
    setDigits(count, countdown(until - now.getTime()));
  }
  const status = $('clockStatusCount');
  if (status) setDigits(status, countdown(Number(status.dataset.timeUntil) - now.getTime()));
  paintPreferred(now);
}

/* v3.0.3 Settings › Time adjustments: "Hijri date adjustment" / "হিজরি তারিখ সমন্বয়", -2..+2 days. */
function renderHijriAdjust() {
  const select = $('hijriAdjustSelect');
  if (!select) return;
  const bn = lang() === 'bn';
  const label = $('hijriAdjustLabel');
  if (label) label.textContent = bn ? 'হিজরি তারিখ সমন্বয়' : 'Hijri date adjustment';
  const note = $('hijriAdjustNote');
  if (note) note.textContent = bn
    ? 'স্থানীয় চাঁদ দেখার সঙ্গে মেলাতে অ্যাপের সব হিজরি তারিখ পুরো দিন হিসেবে সরায়। নামাজের সময় বদলায় না।'
    : 'Moves every Hijri date in the app by whole days to match your local moon sighting. Prayer times do not change.';
  const text = n => {
    const d = bn ? localizeDigits(Math.abs(n)) : String(Math.abs(n));
    if (n === 0) return bn ? '০ (হিসাব অনুযায়ী)' : '0 (as calculated)';
    const sign = n < 0 ? '−' : '+';
    return bn ? `${sign}${d} দিন` : `${sign}${d} day${Math.abs(n) === 1 ? '' : 's'}`;
  };
  select.innerHTML = HIJRI_ADJUST_OPTIONS.map(n => `<option value="${n}"${n === sanitizeHijriAdjust(state.hijriAdjust) ? ' selected' : ''}>${escapeHtml(text(n))}</option>`).join('');
  select.value = String(sanitizeHijriAdjust(state.hijriAdjust));
}

function renderAdjustmentControls() {
  const grid = $('adjustmentGrid');
  const fields = [
    ['fajr', 'Fajr'], ['sunrise', 'Sunrise'], ['dhuhr', 'Dhuhr'],
    ['asr', 'Asr'], ['maghrib', 'Maghrib'], ['isha', 'Isha']
  ];
  grid.innerHTML = fields.map(([key, label]) => `<label class="adjustment-item"><span>${label}</span><input id="adjust-${key}" type="number" min="-30" max="30" step="1" value="${Number(state.adjustments[key]) || 0}" aria-label="${label} adjustment in minutes"></label>`).join('');
  for (const [key] of fields) $(`adjust-${key}`).addEventListener('change', event => {
    const value = Number(event.target.value);
    if (!Number.isFinite(value) || value < -30 || value > 30) {
      event.target.value = state.adjustments[key];
      showToast('Adjustment must be between −30 and +30 minutes');
      return;
    }
    state.adjustments[key] = value;
    save();
    render();
  });
}

/* Every window start/end around now (yesterday, today, tomorrow), so the view is
   rebuilt the moment a prayer opens or closes (src/prayer-boundary.js). */
let boundaryAt = null;
let boundaryTimer = null;
let lastTickAt = null;
let lastRenderedDay = dateKey(new Date());

function boundaryEvents(now) {
  const today = startOfDay(now);
  const events = [];
  for (const offset of [-1, 0, 1]) {
    const date = addDays(today, offset);
    const times = getTimes(date);
    const nextTimes = getTimes(addDays(date, 1));
    if (!times || !nextTimes) continue;
    const fard = getFardEvents(date, times, nextTimes);
    const voluntary = getVoluntaryEvents(date, times, nextTimes);
    events.push(...fard, ...voluntary.flatMap(splitMorning), ...prohibitedIntervals(times));
    for (const event of [...fard, ...voluntary]) {
      const pref = preferredWindow(event.key, event.start, event.end, state.profile.school, { friday: event.key === 'dhuhr' && date.getDay() === 5, eid: event.eid || '' });
      if (pref) events.push({ start: pref.start, end: pref.start }, { start: pref.end, end: pref.end });
    }
    if (times.midnight) events.push({ start: times.midnight, end: times.midnight });
    // heads-up moments for the progress line (the 20-45 minute window before each prayer, every 5 minutes; 10 minutes before Duha/Awwabin)
    for (const f of getFardEvents(date, times, nextTimes)) for (let lead = 20; lead <= 45; lead += 5) { const at = addMinutes(f.start, -lead); events.push({ start: at, end: at }); }
    for (const v of getVoluntaryEvents(date, times, nextTimes)) if (v.key === 'duha' || v.key === 'awwabin') { const at = addMinutes(v.start, -VOLUNTARY_HEADS_UP_MINUTES); events.push({ start: at, end: at }); }
  }
  return events;
}

function armBoundary() {
  clearTimeout(boundaryTimer);
  const now = new Date();
  lastRenderedDay = dateKey(now);
  boundaryAt = hasLocation() ? nextBoundary(boundaryEvents(now), now) : null;
  boundaryTimer = setTimeout(refreshIfStale, boundaryDelay(boundaryAt, now.getTime()));
}

/** Rebuild the view when a boundary, a day change, a sleep/wake or a clock jump made it stale. */
function refreshIfStale() {
  if (bootAnimating) {
    clearTimeout(boundaryTimer);
    boundaryTimer = setTimeout(refreshIfStale, 400);
    return;
  }
  const now = Date.now();
  if (needsRefresh({ now, boundaryAt, lastTickAt, todayKey: dateKey(new Date(now)), lastDateKey: lastRenderedDay })) {
    const todayKey = dateKey(new Date(now));
    if (todayKey !== lastScheduleDate) {
      const wasFollowingToday = dateKey(selectedDate) === lastScheduleDate;
      lastScheduleDate = todayKey;
      if (wasFollowingToday) selectedDate = startOfDay(new Date(now));
    }
    lastTickAt = now;
    render();
    checkNotifications();
  } else {
    lastTickAt = now;
    clearTimeout(boundaryTimer);
    boundaryTimer = setTimeout(refreshIfStale, boundaryDelay(boundaryAt, now));
  }
}

function startVisibleTick() {
  if (tickHandle || document.hidden) return;
  updateClock();
  updateCountdownWidgets();
  lastTickAt = Date.now();
  tickHandle = setInterval(() => {
    refreshIfStale();
    updateClock();
    updateCountdownWidgets();
    if (currentPage === 'home') updateCardCountdowns(); // writes only when the minute text changes
  }, 1000);
}

function stopVisibleTick() {
  if (!tickHandle) return;
  clearInterval(tickHandle);
  tickHandle = null;
  lastTickAt = null;
}

/* One-time upgrade step (v2.0.1): events that were already fully ticked before the Mark completed rule
   existed stay closed instead of re-opening in "Prayer events". */
function seedClosedFlags() {
  if (state.closeFlagsSeeded) return;
  try {
    for (const event of getActiveEvents(new Date())) {
      if (eventComplete(event)) (dayRecord(event.date).closed ||= {})[`${event.kind}:${event.key}`] = true;
    }
  } catch { /* no location yet: nothing to seed */ }
  state.closeFlagsSeeded = true;
  save();
}

function init() {
  seedClosedFlags();
  const brandMark = $('brandMark');
  if (brandMark) brandMark.innerHTML = BRAND_MARK_SVG;
  paintVersionLabel();
  loadReading().then(() => { if (currentPage === 'home') renderProgress(); renderReadingSettings(); }).catch(() => {});
  switchAppearance(true,true);
  document.body.classList.toggle('compact-mode', !!state.compact);
  fillThemeSelect();
  renderAdjustmentControls();
  syncSettingsControls();

  bindAppearance();
  $('languageSelect').addEventListener('change', event => {
    state.language = event.target.value;
    $('backupStatus').textContent=pendingBackup?(lang()==='bn'?'ব্যাকআপ প্রস্তুত। প্রতিস্থাপন বা মিলিয়ে নিন বেছে নিন।':'Backup ready. Choose Replace or Merge.'):'';
    $('recoveryPanel').hidden=true;
    $('recoveryStatus').textContent='';
    applyUiFont();
    save();
    render();
    updateClock();
    syncSettingsControls();
    renderWeather(true);
    updateSky(true);
    translateRenderedText();
    syncExpandedLayout();
  });
  $('soundToggle').addEventListener('change', event => { state.sound = event.target.checked; save(); });
  const tickSoundToggle = $('tickSoundToggle');
  if (tickSoundToggle) tickSoundToggle.addEventListener('change', event => { state.tickSound = event.target.checked; save(); });

  $('clockFormatSelect').addEventListener('change', event => { state.clock = sanitizeClockFormat(event.target.value); save(); render(); updateClock(); });
  $('tempUnitSelect')?.addEventListener('change', event => { state.tempUnit = event.target.value === 'f' ? 'f' : 'c'; save(); renderWeather(true); });
  const changeProfile = patch => {
    state.profile = sanitizeProfile({ ...state.profile, ...patch });
    save();
    // Recompute immediately; history is keyed by date and is not touched.
    liveTimes = null;
    render();
    renderProfileSettings();
    showToast('Calculation profile updated');
  };
  $('methodSelect').addEventListener('change', event => changeProfile({ method: event.target.value }));
  $('schoolSelect').addEventListener('change', event => changeProfile({ school: event.target.value, method: presetForSchool(event.target.value, state.profile.method) }));
  $('highLatSelect').addEventListener('change', event => changeProfile({ highLatitude: event.target.value }));
  $('tickStyleSelect').addEventListener('change', event => {
    state.tickStyle = sanitizeTickStyle(event.target.value);
    save();
    // Preview the chosen style once (if sound is on).
    if (state.sound && state.tickSound !== false) playCues([{ type: 'tick', layer: 'sunnah', step: 1 }], state.tickStyle, window);
  });
  $('compactToggle').addEventListener('change', event => {
    state.compact = event.target.checked;
    document.body.classList.toggle('compact-mode', state.compact);
    save();
  });
  $('notificationsToggle').addEventListener('change', event => requestPrayerNotifications(event.target.checked));
  $('testNotification').addEventListener('click', () => { sendTestNotification(); });
  $('startupToggle').addEventListener('change', async event => {
    try {
      if (event.target.checked) await enableAutostart();
      else await disableAutostart();
      state.startup = event.target.checked;
      save();
      showToast(state.startup ? 'Will start with Windows' : 'Windows startup disabled');
    } catch {
      event.target.checked = false;
      showToast('Could not update Windows startup setting');
    }
  });
  $('locationLabel').addEventListener('click', () => {
    if (currentPage !== 'settings') openSettings();
    requestAnimationFrame(() => document.querySelector('.location-settings')?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' }));
  });
  $('settingsToggle').addEventListener('click', () => {
    if (currentPage === 'settings') openHome();
    else openSettings();
  });
  $('nextName').addEventListener('click', () => { if(nextPrayer?.marker)return openTimeView(); if (nextPrayer && (nextPrayer.kind === 'fard' || nextPrayer.kind === 'voluntary')) openPrayerPage(nextPrayer.phase||nextPrayer.key, nextPrayer.date,!!nextPrayer.phase); });
  $('nextCountdownOpen').addEventListener('click', openNextCountdown);
  $('countdownBack').addEventListener('click', openHome);
  $('parseMapLink').addEventListener('click', useMapLink);
  $('saveLocation').addEventListener('click', saveLocation);
  const runPlaceSearch = () => searchCityCountry();
  if ($('cityName')) {
    $('cityName').addEventListener('change', runPlaceSearch);
    $('cityName').addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); runPlaceSearch(); } });
  }
  if ($('countryName')) {
    $('countryName').addEventListener('change', runPlaceSearch);
    $('countryName').addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); runPlaceSearch(); } });
  }
  if ($('placeSearchGo')) $('placeSearchGo').addEventListener('click', runPlaceSearch);
  $('prevDay').addEventListener('click', () => { selectedDate = addDays(selectedDate, -1); render(); });
  $('nextDay').addEventListener('click', () => { selectedDate = addDays(selectedDate, 1); render(); });
  $('exportData').addEventListener('click', async () => {
    const blob = await exportRecords(state,readStore(),APP_VERSION);
    const anchor = document.createElement('a');
    const url = URL.createObjectURL(blob);
    anchor.href = url;
    anchor.download = blob.type==='application/json'?'prayer-times-backup.json':'prayer-times-backup.json.gz';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('analogClockButton')?.addEventListener('click', openTimeView);
  $('liveClock').addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openTimeView(); } });
  $('liveClock').tabIndex = -1; // v4.1.0: in the card the ring clock carries the time (the readout is for screen readers)
  paintClockTicks();
  initWeather(); // v4.1.0
  // v4.6.1: only the clock dial opens the clock page. Weather, the card and the readout do not.
  ensureAnalogSweep();
  $('timeBack').addEventListener('click', openHome);
  $('astroBack').addEventListener('click', openHome);
  for (const panel of [$('timeCards'), $('astroCards')]) {
    panel.addEventListener('click', event => {
      const button = event.target.closest('button.instrument-event');
      if (button) openEventCountdown(button.dataset);
    });
  }
  $('weeklyDayBack')?.addEventListener('click', openHome);
  bindHistory();
  $('prayerBack')?.addEventListener('click', openHome);
  if ($('voluntarySeconds')) {
    $('voluntarySeconds').value = state.recognitionPace.voluntary;
    const savePace = () => {
      const typed = $('voluntarySeconds').value;
      const voluntary = sanitizeVoluntarySeconds(typed, state.recognitionPace.voluntary);
      if (String(voluntary) !== String(typed).trim()) showToast(lang() === 'bn' ? 'এখানে ১ থেকে ১২০ পর্যন্ত পূর্ণসংখ্যা লিখুন' : 'Enter whole seconds from 1 to 120');
      $('voluntarySeconds').value = voluntary;
      state.recognitionPace = { ...state.recognitionPace, voluntary };
      save();
    };
    $('voluntarySeconds').addEventListener('change', savePace);
  }
  $('hijriAdjustSelect')?.addEventListener('change', event => {
    state.hijriAdjust = sanitizeHijriAdjust(event.target.value);
    save();
    clockDateStamp = '';
    render();
    renderReadingSettings();
  });
  if ($('blessedProgressToggle')) {
    $('blessedProgressToggle').checked = state.blessedProgress !== false;
    $('blessedProgressToggle').addEventListener('change', event => {
      state.blessedProgress = event.target.checked;
      save();
      renderProgress();
    });
  }
  $('portionClose')?.addEventListener('click', () => { const dialog = $('portionDialog'); if (dialog?.open) dialog.close(); else if (dialog) dialog.hidden = true; });
  if ($('showRewardText')) {
    $('showRewardText').checked = state.showRewardText !== false;
    $('showRewardText').addEventListener('change', event => {
      state.showRewardText = event.target.checked;
      save();
      renderProgress();
    });
  }
  initPrefReminderSettings();
  let pendingBackup = null;
  let recoveryHoldTimer = null;
  $('importFile').addEventListener('change', async () => {
    const file = $('importFile').files && $('importFile').files[0];
    if (!file) return;
    let parsed;
    pendingBackup=null;
    try {
      const value=await readRecords(file);
      parsed=value?.data && typeof value.data==='object' && !Array.isArray(value.data)
        ? {ok:true,backup:value} : {ok:false,error:'Invalid backup'};
    } catch { parsed={ok:false,error:'Invalid backup'}; }
    pendingBackup = parsed.ok ? parsed.backup : null;
    $('backupStatus').textContent = parsed.ok ? (lang() === 'bn' ? 'ব্যাকআপ প্রস্তুত। প্রতিস্থাপন বা মিলিয়ে নিন বেছে নিন। আগের তথ্যের একটি কপি রাখা হবে।' : 'Backup ready. Choose Replace or Merge. A safety copy is kept first.') : lang()==='bn' ? (parsed.error.includes('JSON')?'ফাইলটির জেসন বিন্যাস সঠিক নয়।':'এটি নামাজের সময় অ্যাপের ব্যাকআপ ফাইল নয়।') : parsed.error;
  });
  // Keep a single compressed snapshot. Never overwrite live records if the
  // safety snapshot or the incoming archive cannot fit in the local store.
  async function keepSafety(incoming) {
    const controls=['replaceBackup','mergeBackup','importFile','resetData'].map($);
    controls.forEach(b=>b.disabled=true);
    try {
      const file=await exportRecords(state,readStore(),APP_VERSION);
      const snapshot=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(file);
      });
      localStorage.setItem('prayer-times-safety',snapshot);
      const key='prayer-times-data';
      const previous=localStorage.getItem(key);
      const next=serializeLocal({...state,history:incoming},dateKey(addDays(new Date(),-45)));
      // Reserve additional space for the imported preferences without
      // duplicating the whole profile or writing a partial replacement.
      const extra=Math.max(0,next.length-(previous?.length||0))+8192;
      localStorage.setItem('prayer-times-space-check',' '.repeat(extra));
      localStorage.removeItem('prayer-times-space-check');
      return true;
    } catch {
      $('backupStatus').textContent=lang()==='bn'?'ব্যাকআপের জন্য পর্যাপ্ত জায়গা নেই। রেকর্ড পরিবর্তন হয়নি।':'Could not store the backup. Check available space. Records are unchanged.';
      return false;
    } finally { controls.forEach(b=>b.disabled=false); }
  }
  $('replaceBackup').addEventListener('click', async () => {
    if (!pendingBackup) { $('backupStatus').textContent = lang() === 'bn' ? 'আগে একটি ব্যাকআপ ফাইল বেছে নিন।' : 'Choose a backup file first.'; return; }
    const { unknown, clean } = splitBackup(pendingBackup.data);
    const incoming=clean.history?migrateHistory(clean.history):state.history;
    if(!await keepSafety(incoming))return;
    state.history=incoming;
    pendingBackup=null;
    for (const key of ['profile', 'language', 'theme', 'clock', 'notifications', 'reminders', 'preReminders', 'prefReminders', 'adjustments', 'recognitionPace', 'showRewardText', 'lat', 'lon', 'place', 'lockWatermark']) {
      if (key in clean) state[key] = clean[key];
    }
    Object.assign(state, settingsFromBackup(clean)); // v3.0.3: progress-line switch and Hijri adjustment (defaults when absent)
    // v5.9.0 patch: restored reminder timings go through the same 0–180 sanitising as saved data.
    state.reminders = sanitizeLeadMap(state.reminders, PRE_BEGIN_KEYS);
    state.preReminders = sanitizeReminderMap(clean.preReminders ? migrateMorningReminders(clean) : state.preReminders, PRE_BEGIN_KEYS);
    state.separateMorningAlerts=true;
    state.prefReminders = sanitizePrefReminders(state.prefReminders, PREF_ALL_KEYS);
    // v3.0.5: the single font; a backup from v3.0.4 or older carries uiFont (and maybe enFont) instead
    Object.assign(state,normalizeAppearance({language:state.language,...clean}));
    setCivilZone(locationTimeZone());
    selectedDate=startOfDay(new Date());
    switchAppearance(true,true);
    // v3.0.6 F: read marks travel with the backup; a backup without them (v3.0.5 or older) leaves them as they are
    if ('reading' in clean) { const reading = sanitizeReadingBackup(clean.reading); if (reading) writeStore(undefined, reading); }
    save();
    refreshTown(); // v3.0.7 C: the restored coordinates get their own town line
    $('backupStatus').textContent = lang()==='bn'
      ? `প্রতিস্থাপন সম্পন্ন হয়েছে। আগের তথ্যের একটি কপি রাখা হয়েছে।${unknown.length?' এই সংস্করণে নেই — '+unknown.join(', '):''}`
      : unknown.length
      ? `Replaced. Not available in this version: ${unknown.join(', ')}. The previous data is in the safety copy.`
      : 'Replaced. The previous data is in the safety copy.';
    syncSettingsControls();
    openHome();
  });
  $('mergeBackup').addEventListener('click', async () => {
    if (!pendingBackup) { $('backupStatus').textContent = lang() === 'bn' ? 'আগে একটি ব্যাকআপ ফাইল বেছে নিন।' : 'Choose a backup file first.'; return; }
    const { unknown, clean } = splitBackup(pendingBackup.data);
    const merged = mergeHistory(state.history, clean.history);
    const incoming=migrateHistory(merged.history);
    if(!await keepSafety(incoming))return;
    state.history=incoming;
    pendingBackup=null;
    // v3.0.6 F: a passage stays read if either side has it read
    if ('reading' in clean) { const reading = sanitizeReadingBackup(clean.reading); if (reading) writeStore(undefined, mergeReading(readStore(), reading)); }
    save();
    const conflictText = merged.conflicts.length ? ` Kept the existing record where ${merged.conflicts.length} item${merged.conflicts.length === 1 ? '' : 's'} disagreed.` : '';
    const unknownText = unknown.length ? ` Not available in this version: ${unknown.join(', ')}.` : '';
    $('backupStatus').textContent = lang()==='bn'
      ? `তথ্য মিলিয়ে নেওয়া হয়েছে।${merged.conflicts.length?' '+localizeDigits(merged.conflicts.length)+'টি অমিলের ক্ষেত্রে আগের রেকর্ড রাখা হয়েছে।':''}${unknown.length?' এই সংস্করণে নেই — '+unknown.join(', '):''} আগের তথ্যের একটি কপি রাখা হয়েছে।`
      : `Merged.${conflictText}${unknownText} A safety copy was kept.`;
    render();
  });
  $('recoveryHold').addEventListener('pointerdown', () => {
    clearTimeout(recoveryHoldTimer);
    recoveryHoldTimer = setTimeout(() => {
      const now = new Date();
      const events = fardLookback(now);
      const isRecorded = event => !!dayRecord(event.date, false).fard?.[event.key];
      const isLocked = event => {
        const lockAt = lockInstant({ kind: 'fard', key: event.key }, lockContext(event.date).events, lockContext(event.date).nextFajr)?.at;
        if (recordingOpen(event.start, event.end, lockAt, now)) return false;
        return lockState('fard', event.key, event.date, now).locked || (!!lockAt && now.getTime() >= lockAt);
      };
      const preceding = precedingFard(events, now); // v3.0.7 B: only the one Fard just before now
      if (!recoveryEligible(preceding, isRecorded)) {
        $('recoveryStatus').textContent = lang() === 'bn' ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`;
        $('recoveryPanel').hidden = true;
        return;
      }
      const list = recoveryItems(now, { events, isRecorded, isLocked }); // v3.0.7 G: Fard, Sunnah/Nafl parts, voluntary, other
      if (!list.length) {
        $('recoveryStatus').textContent = lang() === 'bn' ? 'লক হওয়া কোনো পুরনো নামাজ খালি নেই।' : 'There is no older locked prayer still unrecorded.';
        $('recoveryPanel').hidden = true;
        return;
      }
      $('recoverySelect').innerHTML = list.map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(lang()==='bn'?localizeDigits(item.label):item.label)}</option>`).join('');
      $('recoveryConfirm').checked = false;
      $('recoveryPanel').hidden = false;
      $('recoveryStatus').textContent = lang() === 'bn' ? RECOVERY_CONFIRM.bn : RECOVERY_CONFIRM.en;
    }, 3000);
  });
  const cancelRecoveryHold = () => clearTimeout(recoveryHoldTimer);
  $('recoveryHold').addEventListener('pointerup', cancelRecoveryHold);
  $('recoveryHold').addEventListener('pointerleave', cancelRecoveryHold);
  $('recoverySave').addEventListener('click', () => {
    if (!$('recoveryConfirm').checked) {
      $('recoveryStatus').textContent = lang() === 'bn' ? RECOVERY_CONFIRM.bn : RECOVERY_CONFIRM.en;
      return;
    }
    const picked = parseRecoveryItemId($('recoverySelect').value);
    if (!picked) return;
    // v3.0.7 G: a voluntary prayer, Sunnah/Nafl parts or Other voluntary prayers open on their normal card instead
    if (picked.type !== 'fard') { openRecoveryCard(picked); return; }
    const { day, key } = picked;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || '');
    if (!match || !key) return;
    const eventDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    const now = new Date();
    const event = findRecordableEvent('fard', key, eventDate);
    const lockAt = event ? lockInstant({ kind: 'fard', key }, lockContext(eventDate).events, lockContext(eventDate).nextFajr)?.at : null;
    if (dayRecord(eventDate, false).fard?.[key]) { $('recoveryStatus').textContent = lang() === 'bn' ? 'এই নামাজ আগেই রেকর্ড করা আছে।' : 'This prayer is already recorded.'; return; }
    if (!event || recordingOpen(event.start, event.end, lockAt, now) || !lockState('fard', key, eventDate, now).locked) {
      $('recoveryStatus').textContent = lang() === 'bn' ? 'রেকর্ডের নিয়ম এড়িয়ে যাওয়া যাবে না। খোলা জানালায় সাধারণ টিক ব্যবহার করুন।' : 'Recovery cannot bypass the recording rules. Use the normal tick while the window is open.';
      return;
    }
    const still = precedingFard(fardLookback(now), now);
    if (!recoveryEligible(still, item => !!dayRecord(item.date, false).fard?.[item.key])) {
      $('recoveryStatus').textContent = lang() === 'bn' ? `এখন আনা যাবে না। ${RECOVERY_RULE.bn}` : `Not available. ${RECOVERY_RULE.en}`;
      return;
    }
    const record = dayRecord(eventDate);
    record.fard = record.fard || {};
    record.fard[key] = true;
    save();
    $('recoveryPanel').hidden = true;
    $('recoveryConfirm').checked = false;
    $('recoveryStatus').textContent = lang() === 'bn' ? 'রেকর্ড হয়েছে। যোগ্যতা আবার দেখা হয়েছে।' : 'Recorded. Eligibility was checked again.';
    render();
  });
  $('resetData').addEventListener('click', async () => {
    if (!confirm(lang() === 'bn' ? 'এই ডিভাইসে সংরক্ষিত সব সেটিংস, অবস্থান ও নামাজের ইতিহাস মুছবেন? আবার Google Maps লিংক বা স্থানাঙ্ক দিতে হবে।' : 'Delete all locally stored settings, location and prayer history? You will need to enter a Google Maps link or coordinates again.')) return;
    try { await disableAutostart(); } catch { /* reset remains local even if Windows registration cannot be changed */ }
    localStorage.removeItem('prayer-times-data');
    localStorage.removeItem('prayer-times-safety');
    pendingBackup=null;
    Object.assign(state, DEFAULTS, { history: {}, reminders: {}, preReminders: {}, reminderSent: {}, adjustments: { ...DEFAULTS.adjustments }, profile: { ...DEFAULT_PROFILE } });
    Object.assign(state,normalizeAppearance(DEFAULTS));
    setCivilZone(null);
    save();
    syncSettingsControls();
    applyTheme();
    openSettings();
    showToast('Local data reset');
  });

  $('timezoneLabel').textContent = timezoneText();
  render();
  if (!hasLocation()) openSettings();
  beginBoot();
  startVisibleTick();
  // Small, deliberate keyboard set: navigation plus fullscreen and help.
  let desktopWindow = null;
  try { desktopWindow = getCurrentWindow(); } catch { desktopWindow = null; /* plain browser preview */ }
  const keyboardHelp = $('keyboardHelp');
  const toggleKeyboardHelp = () => { if (keyboardHelp.open) keyboardHelp.close(); else keyboardHelp.showModal(); };
  $('closeKeyboardHelp').addEventListener('click', () => keyboardHelp.close());
  keyboardHelp.addEventListener('click', event => { if (event.target === keyboardHelp) keyboardHelp.close(); });
  // Native <dialog> closes itself on Escape; keep our handler from also exiting fullscreen.
  let helpClosedByEscapeAt = 0;
  keyboardHelp.addEventListener('cancel', () => { helpClosedByEscapeAt = Date.now(); });
  const isFullscreen = async () => {
    if (desktopWindow) return desktopWindow.isFullscreen();
    return !!document.fullscreenElement;
  };
  const setFullscreen = async value => {
    if (desktopWindow) {
      // v1.3.4: Rust leaves the maximised state first (fixes the stuck/offset mouse after F11); the plugin call is the fallback
      try { await invoke('set_window_fullscreen', { fullscreen: value }); }
      catch { await desktopWindow.setFullscreen(value); }
      document.documentElement.classList.toggle('is-fullscreen', value);
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize'))); // re-measure and re-hit-test the page
      return;
    }
    if (value) return document.documentElement.requestFullscreen?.();
    return document.fullscreenElement ? document.exitFullscreen?.() : undefined;
  };
  // Sunnah (blue) / Nafl (gold) sub-ticks in the prayer list and live events.
  $('eventInfoClose')?.addEventListener('click', () => { const dialog = $('eventInfo'); if (dialog?.open) dialog.close(); else if (dialog) dialog.hidden = true; });
  document.addEventListener('click', event => {
    const tick = event.target instanceof Element ? event.target.closest('[data-sub-layer]') : null;
    if (!tick || tick.disabled) return;
    toggleSubPrayer(tick.dataset.subLayer, tick.dataset.subKey, tick.dataset.subPrayer, tick.dataset.subDate);
  });
  document.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('[data-carousel-step]') : null;
    if (!button) return;
    stepCarousel(button.closest('[data-carousel]'), Number(button.dataset.carouselStep) || 0);
  });
  document.addEventListener('keydown', async event => {
    const target = event.target;
    // Left/Right page a carousel when focus is on the card or its buttons.
    const carouselHost = target instanceof Element ? target.closest('[data-carousel].has-carousel') : null;
    const arrowDelta = carouselHost ? carouselArrowDelta(event) : 0;
    if (arrowDelta) {
      event.preventDefault();
      stepCarousel(carouselHost, arrowDelta);
      return;
    }
    const action = shortcutFor(event, { helpOpen: keyboardHelp.open });
    if (!action) return;
    if (action === 'fullscreen') {
      event.preventDefault();
      try { await setFullscreen(!(await isFullscreen())); } catch { showToast('Fullscreen mode is unavailable'); }
      return;
    }
    if (action === 'escape') {
      if (keyboardHelp.open) { keyboardHelp.close(); return; }
      if (Date.now() - helpClosedByEscapeAt < 250) return;
      try {
        if (await isFullscreen()) { await setFullscreen(false); return; }
      } catch { /* ignore outside fullscreen */ }
      // Existing Back behaviour: leave the countdown screen; Settings returns home.
      const typing = target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      if ($('eventInfo')?.open) { $('eventInfo').close(); return; }
      if ($('portionDialog')?.open) { $('portionDialog').close(); return; }
      if (currentPage === 'countdown' || currentPage === 'time' || currentPage === 'astro' || currentPage === 'weekly-day' || currentPage === 'prayer') openHome();
      else if (currentPage === 'settings' && !typing && hasLocation()) openHome();
      return;
    }
    event.preventDefault();
    if (action === 'help') {
      toggleKeyboardHelp();
    } else if (action === 'home') {
      // Home goes to the home page (from Settings or a countdown) and to its top.
      if (currentPage !== 'home' && hasLocation()) {
        openHome();
        window.setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
      } else window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'pageUp') {
      window.scrollBy({ top: -pageScrollDistance(window.innerHeight), behavior: 'smooth' });
    } else if (action === 'pageDown') {
      window.scrollBy({ top: pageScrollDistance(window.innerHeight), behavior: 'smooth' });
    } else if (action === 'end') {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
  });
  document.addEventListener('visibilitychange', () => { document.documentElement.classList.toggle('page-hidden', document.hidden); });
  window.addEventListener('resize', () => requestAnimationFrame(() => { sharpenAstrolabe(); scheduleFoldFit(); matchExpandedSides(); if (recognitionShow && Date.now() <= recognitionShow.until + REWARD_FADE_MS) renderProgress(); })); // v4.1.0: the reward line refits its two lines
  // v4.1.0: the column can change width without a window resize (a scrollbar appearing, a font loading): refit then too
  if (typeof ResizeObserver === 'function' && $('voluntaryReward')?.parentElement) {
    let lastW = 0;
    new ResizeObserver(entries => { const w = Math.round(entries[0].contentRect.width); if (w === lastW) return; lastW = w; if (recognitionShow && Date.now() <= recognitionShow.until + REWARD_FADE_MS) renderProgress(); }).observe($('voluntaryReward').parentElement);
  }
  document.fonts?.addEventListener?.('loadingdone', () => { rewardFitCache.key = ''; if (recognitionShow && Date.now() <= recognitionShow.until + REWARD_FADE_MS) renderProgress(); }); // v4.1.0: refit once a font has loaded
  window.addEventListener('focus', () => onWindowReopened('focus'));
  try { // Rust-side signals from src-tauri/src/main.rs (tray click, tray menu, second launch, close-to-tray)
    listen('main-window-hidden', () => { windowWasHidden = true; }).catch(() => {});
    listen('main-window-shown', () => onWindowReopened('rust')).catch(() => {});
  } catch { /* browser preview: no Tauri event bridge */ }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      windowWasHidden = true;
      stopVisibleTick();
    } else {
      onWindowReopened('visibility'); // a new Today's Progress line once per reopen (before render() re-reads the lock)
      render(); // Refresh after a tray restore or Windows wake.
      startVisibleTick();
      checkNotifications();
    }
  });
  checkNotifications();
  renderHandle = setInterval(() => {
    const todayKey = dateKey(new Date());
    if (todayKey !== lastScheduleDate) {
      const wasFollowingToday = dateKey(selectedDate) === lastScheduleDate;
      lastScheduleDate = todayKey;
      if (wasFollowingToday) selectedDate = startOfDay(new Date());
      render();
    } else {
      if (currentPage === 'home') {
        const sig = liveEventsSignature();
        if (sig !== liveEventsSig) renderLiveEvents();
        renderProgress();
        updateCardCountdowns();
      }
    }
    checkNotifications();
    updateTrayTooltip();
  }, 15000);
  setInterval(() => updateTrayTooltip(), 1000);
  isAutostartEnabled().then(enabled => { state.startup = enabled; $('startupToggle').checked = enabled; }).catch(() => {});
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

/* The reward line and the progress sentences share one mark, chosen from the local hour. */
function currentDaypart() {
  const now = new Date();
  if (hasLocation()) clockSegments(now);
  return daypartKind(now,hasLocation()?rc.stops:[]);
}
function setProgressSentence(el, text) {
  if (!el) return;
  let span = el.querySelector('.progress-copy-text');
  if (!span) {
    el.textContent = '';
    span = document.createElement('span');
    span.className = 'progress-copy-text';
    el.appendChild(span);
  }
  if (span.textContent !== (text||'')) span.textContent = text || '';
  let icon = el.querySelector('.daypart-icon');
  if (!text) {
    if (icon) icon.remove();
    el.hidden = true;
    return;
  }
  if (!icon) {
    icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'daypart-icon');
    icon.setAttribute('viewBox', '0 0 32 32');
    icon.setAttribute('aria-hidden', 'true');
    el.insertBefore(icon, span);
  }
  const kind = currentDaypart();
  if (icon.dataset.kind !== kind || icon.dataset.language !== lang() || icon.dataset.theme !== state.theme) {
    icon.dataset.theme = state.theme;
    icon.dataset.language = lang();
    icon.dataset.kind = kind;
    icon.innerHTML = `<title>${daypartLabel(kind,lang())}</title>${daypartIconMarkup(kind,plateT?.dark,el.id)}`;
  }
  el.hidden = false;
}

/* Tell the shell the first screen is painted. The window stays hidden until then. */
function signalUiReady() {
  if (signalUiReady.sent) return;
  signalUiReady.sent = true;
  const fire = () => { emit('ui-ready').catch(() => {}); };
  requestAnimationFrame(fire);
}

/* v5.7.0: no opening animation. There is no splash, no zoom and no fade. The shell stays
   hidden (opacity 0, no transition) only while the desktop window is still being fitted
   off-screen, so a half-sized or corner-only first paint is never seen; the moment the
   window reports it is in place at its final size ("window-presented"), the shell is shown
   in one frame at that size. In a plain browser there is no window to fit, so it is shown
   at once. The integrity of the first screen is unchanged: ui-ready is still sent only after
   the page has painted, and the Rust side still waits for it (with its own fallback). */
function beginBoot() {
  const shell = document.querySelector('.app-shell');
  document.getElementById('bootVeil')?.remove();
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    bootMotion = false;
    bootAnimating = false;
    document.documentElement.classList.remove('is-booting');
    if (shell) {
      shell.classList.remove('is-opening');
      shell.style.willChange = 'auto';
    }
    const held = ephemerisHold;
    ephemerisHold = false;
    if (held) onEphemerisReady();
    paintAnalogClock(new Date(), true);
  };
  if (!window.__TAURI_INTERNALS__) {
    finish();
    signalUiReady();
    return;
  }
  const fallback = setTimeout(finish, 800);
  listen('window-presented', () => {
    clearTimeout(fallback);
    finish();
  }).then(() => signalUiReady()).catch(() => { signalUiReady(); finish(); });
}

// v3.0.6: the first screen is drawn at once (prayer times, clock, countdown). The bundled ephemeris
// is then read in the background; the Hijri date and the sun and moon switch to the precise values when it is ready.
clearLegacyReading(); // C: the reminder's old automatic read counts are cleared
init();
startEphemerisAfterPaint();
// v3.0.7 C: town name for the saved coordinates. v4.0.0: the place list is requested only after the first
// paint (the clock is already filled), when the browser is idle, so its parse never holds up the first screen.
{
  const loadTownAfterPaint = () => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => refreshTown(), { timeout: 2000 }) : setTimeout(() => refreshTown(), 300));
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(loadTownAfterPaint, 0));
  else setTimeout(loadTownAfterPaint, 0);
}
