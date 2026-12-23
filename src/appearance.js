import { APP_THEMES } from './plate-theme.js';
import { sanitizeUiFont, sanitizeEnFont, isEnglishFont, migrateFont } from './ui-fonts.js';

const legacy = new Map(Object.entries({
  Forest:'Evergreen', Ivory:'Parchment', 'Mist Blue':'Glacier', Rose:'Sakura',
  'Desert Night':'Arabian Night','Indigo Dusk':'Imperial','Emerald Night':'Abyss',
  'Charcoal Copper':'Carbon','Deep Plum':'Eclipse','Pearl Mint':'Lagoon',
  Linen:'Platinum','Dawn Peach':'Sunrise','Sky Lilac':'Lavender'
}));
const find = (name, mode) => APP_THEMES.find(t=>t[0]===(legacy.get(name)||name)&&(!mode||t[1]===mode))?.[0];
export function normalizeAppearance(s={}) {
  const old = migrateFont(s);
  const theme=find(s.theme)||'Obsidian';
  const fontEn=sanitizeEnFont(s.fontEn ?? (isEnglishFont(old)?old:s.enFont));
  const fontBn=sanitizeUiFont(s.fontBn ?? (!isEnglishFont(old)&&old!=='system'?old:s.uiFont));
  // Preserve the last visible palette of profiles using legacy schedules.
  return { theme, manualTheme:theme, fontEn, fontBn, font:s.language==='bn'?fontBn:fontEn };
}
