import {CivilDate as Date} from './civil-time.js';
// The system clock supplies an approximate phase until a location is available.
import { skyPhase } from './sky-cycle.js';
const phases = {
  "midnight": [
    "Midnight",
    "মধ্যরাত"
  ],
  "third": [
    "Last third of the night",
    "রাতের শেষ তৃতীয়াংশ"
  ],
  "predawn": [
    "Pre-dawn",
    "ভোরের আগে"
  ],
  "fajr": [
    "Fajr",
    "ফজর"
  ],
  "dawn": [
    "Dawn",
    "ভোর"
  ],
  "sunrise": [
    "Sunrise",
    "সূর্যোদয়"
  ],
  "ishraq": [
    "Ishraq",
    "ইশরাক"
  ],
  "duha": [
    "Duha",
    "দুহা"
  ],
  "noon": [
    "Solar noon",
    "সৌর মধ্যাহ্ন"
  ],
  "afternoon": [
    "Afternoon",
    "বিকেল"
  ],
  "asr": [
    "Asr",
    "আসর"
  ],
  "golden": [
    "Golden hour",
    "সোনালি বিকেল"
  ],
  "maghrib": [
    "Maghrib",
    "মাগরিব"
  ],
  "twilight": [
    "Twilight",
    "গোধূলি"
  ],
  "isha": [
    "Isha",
    "ইশা"
  ],
  "late": [
    "Late night",
    "গভীর রাত"
  ]
};
const hours = [0,1,4.5,5,5.6,6,6.5,8,11.5,13,15.5,16.8,18,18.5,19.5,21];
export function daypartKind(date = new Date(), stops = []) {
  const h = date.getHours() + date.getMinutes()/60;
  return skyPhase(stops,+date) || Object.keys(phases)[hours.findLastIndex(x=>h>=x)] || 'midnight';
}
export function daypartLabel(kind,lang='en') {
  return (phases[kind]||phases.midnight)[lang==='bn'?1:0];
}
const marks = {
  midnight: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#6B7CE5"/><stop offset="100%" stop-color="#193082"/></linearGradient></defs><g transform="translate(14 17) rotate(1) scale(1)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g><g transform="translate(23 8.5) scale(0.5599999999999999)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#F59A15"/></g><circle cx="28" cy="15.8" r="1.45" fill="#4359AB"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#6B7CE5"/><stop offset="100%" stop-color="#627BD1"/></linearGradient></defs><g transform="translate(14 17) rotate(1) scale(1)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g><g transform="translate(23 8.5) scale(0.5599999999999999)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#FFE196"/></g><circle cx="28" cy="15.8" r="1.45" fill="#9DBEFF"/>'
  ],
  third: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#8E99FA"/><stop offset="100%" stop-color="#3F3FA3"/></linearGradient></defs><g transform="translate(16 7.6) scale(0.53)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#F59A15"/></g><g transform="translate(4 4) scale(0.22999999999999998)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#825AC1"/></g><g transform="translate(28 4) scale(0.22999999999999998)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#825AC1"/></g><g transform="translate(16 15.7) rotate(-45) scale(1.0999999999999999)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#8E99FA"/><stop offset="100%" stop-color="#8873D6"/></linearGradient></defs><g transform="translate(16 7.6) scale(0.53)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#FFE196"/></g><g transform="translate(4 4) scale(0.22999999999999998)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#CCADFF"/></g><g transform="translate(28 4) scale(0.22999999999999998)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#CCADFF"/></g><g transform="translate(16 15.7) rotate(-45) scale(1.0999999999999999)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g>'
  ],
  predawn: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#9F9FF6"/><stop offset="100%" stop-color="#6648A6"/></linearGradient></defs><g transform="translate(12 12.8) rotate(15) scale(0.7666666666666666)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g><g transform="translate(24 9) scale(0.42000000000000004)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#F59A15"/></g><path d="M3 25H22" stroke="#825AC1" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M26 25H29" stroke="#E45A78" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M10 29H23" stroke="#E45A78" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#9F9FF6"/><stop offset="100%" stop-color="#9269C9"/></linearGradient></defs><g transform="translate(12 12.8) rotate(15) scale(0.7666666666666666)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g><g transform="translate(24 9) scale(0.42000000000000004)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#FFE196"/></g><path d="M3 25H22" stroke="#CCADFF" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M26 25H29" stroke="#FF9EAE" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M10 29H23" stroke="#FF9EAE" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  fajr: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#AE86E8"/><stop offset="100%" stop-color="#F985AC"/></linearGradient></defs><g transform="translate(16 8) scale(0.54)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#825AC1"/></g><circle cx="6.2" cy="11" r="1.4" fill="#4359AB"/><circle cx="25.8" cy="11" r="1.4" fill="#4359AB"/><path d="M2 22 Q16 10 30 22Z" fill="url(#__ID__)"/><path d="M3 25H29" stroke="#4359AB" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M10 29H22" stroke="#E45A78" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#AE86E8"/><stop offset="100%" stop-color="#F985AC"/></linearGradient></defs><g transform="translate(16 8) scale(0.54)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#CCADFF"/></g><circle cx="6.2" cy="11" r="1.4" fill="#9DBEFF"/><circle cx="25.8" cy="11" r="1.4" fill="#9DBEFF"/><path d="M2 22 Q16 10 30 22Z" fill="url(#__ID__)"/><path d="M3 25H29" stroke="#9DBEFF" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M10 29H22" stroke="#FF9EAE" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  dawn: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FD93AB"/><stop offset="100%" stop-color="#FFAE51"/></linearGradient></defs><path d="M7.5 21a8.5 8.5 0 0 1 17 0Z" fill="url(#__ID__)"/><path d="M4.97 17.42L2.11 16.49M9.18 11.62L7.42 9.19M16 9.4L16 6.4M22.82 11.62L24.58 9.19M27.03 17.42L29.89 16.49" stroke="#E45A78" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M2.7 24H29.3" stroke="#825AC1" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M10 28H22" stroke="#E45A78" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FD93AB"/><stop offset="100%" stop-color="#FFAE51"/></linearGradient></defs><path d="M7.5 21a8.5 8.5 0 0 1 17 0Z" fill="url(#__ID__)"/><path d="M4.97 17.42L2.11 16.49M9.18 11.62L7.42 9.19M16 9.4L16 6.4M22.82 11.62L24.58 9.19M27.03 17.42L29.89 16.49" stroke="#FF9EAE" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M2.7 24H29.3" stroke="#CCADFF" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M10 28H22" stroke="#FF9EAE" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  sunrise: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFCD53"/><stop offset="100%" stop-color="#FF771D"/></linearGradient></defs><path d="M7 19a9 9 0 0 1 18 0Z" fill="url(#__ID__)"/><path d="M4.87 14.5L2.46 13.53M9.29 9.05L7.84 6.9M16 7L16 4.4M22.71 9.05L24.16 6.9M27.13 14.5L29.54 13.53" stroke="#F6831A" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M2 22H30" stroke="#F6831A" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M8 26H24" stroke="#F59A15" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M13 29.5H19" stroke="#F6831A" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFCD53"/><stop offset="100%" stop-color="#FF771D"/></linearGradient></defs><path d="M7 19a9 9 0 0 1 18 0Z" fill="url(#__ID__)"/><path d="M4.87 14.5L2.46 13.53M9.29 9.05L7.84 6.9M16 7L16 4.4M22.71 9.05L24.16 6.9M27.13 14.5L29.54 13.53" stroke="#FFC770" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M2 22H30" stroke="#FFC770" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M8 26H24" stroke="#FFE196" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M13 29.5H19" stroke="#FFC770" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  ishraq: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFDA5C"/><stop offset="100%" stop-color="#FF9317"/></linearGradient></defs><circle cx="16" cy="13" r="7.4" fill="url(#__ID__)"/><path d="M5.76 14.81L3.79 15.15M7.48 7.03L5.84 5.89M16 2.6L16 0.6M24.52 7.03L26.16 5.89M26.24 14.81L28.21 15.15" stroke="#F6831A" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M3 24H29" stroke="#258FCB" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M10 28H22" stroke="#F6831A" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFDA5C"/><stop offset="100%" stop-color="#FF9317"/></linearGradient></defs><circle cx="16" cy="13" r="7.4" fill="url(#__ID__)"/><path d="M5.76 14.81L3.79 15.15M7.48 7.03L5.84 5.89M16 2.6L16 0.6M24.52 7.03L26.16 5.89M26.24 14.81L28.21 15.15" stroke="#FFC770" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M3 24H29" stroke="#62DBF9" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M10 28H22" stroke="#FFC770" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  duha: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFE26B"/><stop offset="100%" stop-color="#FF9F19"/></linearGradient></defs><circle cx="12.5" cy="12.5" r="6.45" fill="url(#__ID__)"/><path d="M5.82 19.18L4.26 20.74M3.05 12.5L0.85 12.5M5.82 5.82L4.26 4.26M12.5 3.05L12.5 0.85M19.18 5.82L20.74 4.26M21.95 12.5L24.15 12.5M19.18 19.18L20.74 20.74M12.5 21.95L12.5 24.15" stroke="#F6831A" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M19 27.5H29M26 21.5H29" stroke="#258FCB" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFE26B"/><stop offset="100%" stop-color="#FF9F19"/></linearGradient></defs><circle cx="12.5" cy="12.5" r="6.45" fill="url(#__ID__)"/><path d="M5.82 19.18L4.26 20.74M3.05 12.5L0.85 12.5M5.82 5.82L4.26 4.26M12.5 3.05L12.5 0.85M19.18 5.82L20.74 4.26M21.95 12.5L24.15 12.5M19.18 19.18L20.74 20.74M12.5 21.95L12.5 24.15" stroke="#FFC770" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M19 27.5H29M26 21.5H29" stroke="#62DBF9" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  noon: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFDC50"/><stop offset="100%" stop-color="#FF880B"/></linearGradient></defs><circle cx="16" cy="16" r="8" fill="url(#__ID__)"/><path d="M16 5L16 1.5M27 16L30.5 16M16 27L16 30.5M5 16L1.5 16" stroke="#F6831A" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M23.78 8.22L25.26 6.74M23.78 23.78L25.26 25.26M8.22 23.78L6.74 25.26M8.22 8.22L6.74 6.74" stroke="#F6831A" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFDC50"/><stop offset="100%" stop-color="#FF880B"/></linearGradient></defs><circle cx="16" cy="16" r="8" fill="url(#__ID__)"/><path d="M16 5L16 1.5M27 16L30.5 16M16 27L16 30.5M5 16L1.5 16" stroke="#FFC770" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M23.78 8.22L25.26 6.74M23.78 23.78L25.26 25.26M8.22 23.78L6.74 25.26M8.22 8.22L6.74 6.74" stroke="#FFC770" stroke-width="2.4" stroke-linecap="round" fill="none"/>'
  ],
  afternoon: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFDE65"/><stop offset="100%" stop-color="#FF9420"/></linearGradient></defs><circle cx="19.5" cy="12.5" r="6.45" fill="url(#__ID__)"/><path d="M12.82 19.18L11.26 20.74M10.05 12.5L7.85 12.5M12.82 5.82L11.26 4.26M19.5 3.05L19.5 0.85M26.18 5.82L27.74 4.26M28.95 12.5L31.15 12.5M26.18 19.18L27.74 20.74M19.5 21.95L19.5 24.15" stroke="#F6831A" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M3 27.5H13M3 21.5H6" stroke="#258FCB" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFDE65"/><stop offset="100%" stop-color="#FF9420"/></linearGradient></defs><circle cx="19.5" cy="12.5" r="6.45" fill="url(#__ID__)"/><path d="M12.82 19.18L11.26 20.74M10.05 12.5L7.85 12.5M12.82 5.82L11.26 4.26M19.5 3.05L19.5 0.85M26.18 5.82L27.74 4.26M28.95 12.5L31.15 12.5M26.18 19.18L27.74 20.74M19.5 21.95L19.5 24.15" stroke="#FFC770" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M3 27.5H13M3 21.5H6" stroke="#62DBF9" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  asr: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFCF58"/><stop offset="100%" stop-color="#FF831E"/></linearGradient></defs><circle cx="16" cy="15.4" r="7.3" fill="url(#__ID__)"/><path d="M7.08 20.55L4.66 21.95M5.86 13.61L3.1 13.13M9.38 7.51L7.58 5.36M16 5.1L16 2.3M22.62 7.51L24.42 5.36M26.14 13.61L28.9 13.13M24.92 20.55L27.34 21.95" stroke="#F6831A" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M3 27H29" stroke="#536DB9" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFCF58"/><stop offset="100%" stop-color="#FF831E"/></linearGradient></defs><circle cx="16" cy="15.4" r="7.3" fill="url(#__ID__)"/><path d="M7.08 20.55L4.66 21.95M5.86 13.61L3.1 13.13M9.38 7.51L7.58 5.36M16 5.1L16 2.3M22.62 7.51L24.42 5.36M26.14 13.61L28.9 13.13M24.92 20.55L27.34 21.95" stroke="#FFC770" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M3 27H29" stroke="#8CC5FD" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  golden: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFBB47"/><stop offset="100%" stop-color="#F86426"/></linearGradient></defs><circle cx="15" cy="16" r="9" fill="url(#__ID__)"/><g transform="translate(26 5.9) scale(0.42000000000000004)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#F59A15"/></g><path d="M2 21H5M25 21H29M7 27H25" stroke="#F6831A" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FFBB47"/><stop offset="100%" stop-color="#F86426"/></linearGradient></defs><circle cx="15" cy="16" r="9" fill="url(#__ID__)"/><g transform="translate(26 5.9) scale(0.42000000000000004)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#FFE196"/></g><path d="M2 21H5M25 21H29M7 27H25" stroke="#FFC770" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  maghrib: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FF9D49"/><stop offset="100%" stop-color="#E03E59"/></linearGradient></defs><path d="M6.800000000000001 20a9.2 9.2 0 0 1 18.4 0Z" fill="url(#__ID__)"/><path d="M4 9L6.3 11.3M16 4V7M28 9L25.7 11.3" stroke="#E45A78" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M2 23H30" stroke="#E45A78" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M9 27H23" stroke="#825AC1" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FF9D49"/><stop offset="100%" stop-color="#E03E59"/></linearGradient></defs><path d="M6.800000000000001 20a9.2 9.2 0 0 1 18.4 0Z" fill="url(#__ID__)"/><path d="M4 9L6.3 11.3M16 4V7M28 9L25.7 11.3" stroke="#FF9EAE" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M2 23H30" stroke="#FF9EAE" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M9 27H23" stroke="#CCADFF" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  twilight: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FF92A8"/><stop offset="100%" stop-color="#7741BA"/></linearGradient></defs><g transform="translate(21 8) scale(0.5900000000000001)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#825AC1"/></g><circle cx="9" cy="10" r="1.65" fill="#E45A78"/><path d="M2 21Q12 9 30 21Z" fill="url(#__ID__)"/><path d="M3 24H29" stroke="#825AC1" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M9 28H23" stroke="#4359AB" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#FF92A8"/><stop offset="100%" stop-color="#7741BA"/></linearGradient></defs><g transform="translate(21 8) scale(0.5900000000000001)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#CCADFF"/></g><circle cx="9" cy="10" r="1.65" fill="#FF9EAE"/><path d="M2 21Q12 9 30 21Z" fill="url(#__ID__)"/><path d="M3 24H29" stroke="#CCADFF" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M9 28H23" stroke="#9DBEFF" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  isha: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#B889F6"/><stop offset="100%" stop-color="#5846BA"/></linearGradient></defs><g transform="translate(18.5 12.2) rotate(-4) scale(0.7916666666666666)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g><g transform="translate(6 8.5) scale(0.38)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#F59A15"/></g><path d="M3 25H29" stroke="#4359AB" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M11 29H21" stroke="#825AC1" stroke-width="2.25" stroke-linecap="round" fill="none"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#B889F6"/><stop offset="100%" stop-color="#5846BA"/></linearGradient></defs><g transform="translate(18.5 12.2) rotate(-4) scale(0.7916666666666666)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g><g transform="translate(6 8.5) scale(0.38)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#FFE196"/></g><path d="M3 25H29" stroke="#9DBEFF" stroke-width="2.25" stroke-linecap="round" fill="none"/><path d="M11 29H21" stroke="#CCADFF" stroke-width="2.25" stroke-linecap="round" fill="none"/>'
  ],
  late: [
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#7EBEFC"/><stop offset="100%" stop-color="#434BAE"/></linearGradient></defs><g transform="translate(13 16) rotate(6) scale(0.9833333333333334)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g><g transform="translate(15.9 5) scale(0.32)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#F59A15"/></g><g transform="translate(22 11) scale(0.44000000000000006)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#4359AB"/></g><circle cx="27" cy="5" r="1.35" fill="#F59A15"/>',
    '<defs><linearGradient id="__ID__" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="#7EBEFC"/><stop offset="100%" stop-color="#434BAE"/></linearGradient></defs><g transform="translate(13 16) rotate(6) scale(0.9833333333333334)"><path d="M0 -12 A12 12 0 1 0 12 0 C3.9 3.1 -3.1 -3.9 0 -12Z" fill="url(#__ID__)"/></g><g transform="translate(15.9 5) scale(0.32)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#FFE196"/></g><g transform="translate(22 11) scale(0.44000000000000006)"><path d="M0 -11 C1.9 -3.4 3 -2 10 0 C3 2 1.9 3.4 0 11 C-1.9 3.4 -3 2 -10 0 C-3 -2 -1.9 -3.4 0 -11Z" fill="#9DBEFF"/></g><circle cx="27" cy="5" r="1.35" fill="#FFE196"/>'
  ],
};
export function daypartIconMarkup(kind,dark=false,id='progress') {
  return (marks[kind]||marks.midnight)[dark?1:0].replaceAll('__ID__','phase-'+id);
}
