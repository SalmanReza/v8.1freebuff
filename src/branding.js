/* Author, copyright and version metadata shown in the interface. */
export const APP_VERSION = '8.1.0';
export const AUTHOR = { en: 'Salman Reza Amit', bn: 'সালমান রেজা অমিত' };
export const COPYRIGHT = {
  en: '© 2026–2027 Salman Reza Amit',
  bn: '© ২০২৬–২০২৭ সালমান রেজা অমিত'
};

export function copyrightText(language = 'en') {
  return language === 'bn' ? COPYRIGHT.bn : COPYRIGHT.en;
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export function versionLabel(language = 'en') {
  const value = `v${APP_VERSION}`;
  return language === 'bn' ? value.replace(/[0-9]/g, d => BN_DIGITS[Number(d)]) : value;
}

/* v5.9.0 mark: the Interlaced khatam. Two squares woven over and under each other (girih strapwork) inside a double ring,
   with an octagon and a dot at the centre. The header mark is drawn in currentColor, and .brand-mark sets color to the theme
   accent, so it follows all 20 themes. The taskbar, tray and favicon use the same drawing in gold on a fixed dark tile
   (src-tauri/icons and public/favicon.svg). */
export const BRAND_MARK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none" stroke="currentColor" stroke-linejoin="miter" focusable="false" class="khatam-mark"><circle cx="256.0" cy="256.0" r="236" stroke-width="5"/><circle cx="256.0" cy="256.0" r="223" stroke-width="2"/><path d="M239.03,70.00 L286.88,117.85 L303.85,100.88 L256.00,53.03 Z" fill="currentColor" stroke="none"/><path d="M317.10,148.07 L442.00,272.97 L458.97,256.00 L334.07,131.10 Z" fill="currentColor" stroke="none"/><path d="M442.00,239.03 L394.15,286.88 L411.12,303.85 L458.97,256.00 Z" fill="currentColor" stroke="none"/><path d="M363.93,317.10 L239.03,442.00 L256.00,458.97 L380.90,334.07 Z" fill="currentColor" stroke="none"/><path d="M272.97,442.00 L225.12,394.15 L208.15,411.12 L256.00,458.97 Z" fill="currentColor" stroke="none"/><path d="M194.90,363.93 L70.00,239.03 L53.03,256.00 L177.93,380.90 Z" fill="currentColor" stroke="none"/><path d="M70.00,272.97 L117.85,225.12 L100.88,208.15 L53.03,256.00 Z" fill="currentColor" stroke="none"/><path d="M148.07,194.90 L272.97,70.00 L256.00,53.03 L131.10,177.93 Z" fill="currentColor" stroke="none"/><path d="M375.52,112.48 L375.52,180.15 L399.52,180.15 L399.52,112.48 Z" fill="currentColor" stroke="none"/><path d="M375.52,222.89 L375.52,399.52 L399.52,399.52 L399.52,222.89 Z" fill="currentColor" stroke="none"/><path d="M399.52,375.52 L331.85,375.52 L331.85,399.52 L399.52,399.52 Z" fill="currentColor" stroke="none"/><path d="M289.11,375.52 L112.48,375.52 L112.48,399.52 L289.11,399.52 Z" fill="currentColor" stroke="none"/><path d="M136.48,399.52 L136.48,331.85 L112.48,331.85 L112.48,399.52 Z" fill="currentColor" stroke="none"/><path d="M136.48,289.11 L136.48,112.48 L112.48,112.48 L112.48,289.11 Z" fill="currentColor" stroke="none"/><path d="M112.48,136.48 L180.15,136.48 L180.15,112.48 L112.48,112.48 Z" fill="currentColor" stroke="none"/><path d="M222.89,136.48 L399.52,136.48 L399.52,112.48 L222.89,112.48 Z" fill="currentColor" stroke="none"/><path d="M269.01,224.59 L287.41,242.99 L287.41,269.01 L269.01,287.41 L242.99,287.41 L224.59,269.01 L224.59,242.99 L242.99,224.59 Z" stroke-width="3"/><circle cx="256.0" cy="256.0" r="9" fill="currentColor" stroke="none"/></svg>';
