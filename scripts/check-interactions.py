"""V8 interaction smoke tests. Uses only isolated, synthetic records."""
from datetime import datetime
from pathlib import Path
import argparse,runpy
ui=runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
args=argparse.ArgumentParser()
args.add_argument('--chromium')
args.add_argument('--lang',default='en')
a=args.parse_args()
with ui['sync_playwright']() as pw:
 b=pw.chromium.launch(executable_path=a.chromium)
 p=b.new_page(viewport=dict(width=1366,height=768),timezone_id='Asia/Dhaka')
 p.set_default_timeout(90000)
 p.on('pageerror',lambda e:print('ERROR',e,e.stack[:300],flush=True))
 def now(time):p.clock.set_fixed_time(datetime.fromisoformat('2026-12-22T'+time+':00+06:00'))
 def click(s):p.locator(s).first.evaluate('(e)=>e.click()')
 now('08:05')
 ui['fixture'](p,a.lang,'inter','Abyss')
 title='#liveEvents [data-live-description="voluntary:duha"]'
 click(title)
 def phase(key):
  p.wait_for_function("k=>document.querySelector('#prayerViewBody').dataset.phase===k",arg=key)
  assert p.locator('#prayerViewBody [data-kind]').evaluate_all('a=>a.map(e=>e.dataset.kind)')[:2]==['quran','hadith']
  print('PASS',p.locator('#prayerViewTitle').inner_text(),flush=True)
 phase('ishraq')
 now('09:32')
 phase('duha')
 click('#prayerBack')
 p.locator('#recordScale').select_option('all')
 assert p.locator('.record-stats').count()
 p.locator('#recordScale').select_option('week')
 print('PASS record controls',flush=True)
 click('#settingsToggle')
 p.locator('#preferencesIndex').wait_for()
 p.evaluate('document.fonts.ready')
 p.wait_for_timeout(300)
 for i in range(10):
  btn=p.locator('#preferencesIndex button').nth(i)
  btn.evaluate('e=>e.click()')
  p.wait_for_timeout(150)
  diff=btn.evaluate("""e=>{const el=document.getElementById(e.getAttribute('aria-controls'));return el.getBoundingClientRect().top-parseFloat(getComputedStyle(el).scrollMarginTop)}""")
  assert abs(diff)<3,(i,diff)
  assert btn.get_attribute('aria-current')=='location',i
 print('PASS 10 destinations',flush=True)
 assert not p.locator('#themeMode,#themeFade,#enSample,#bnSample').count()
 click('#preferencesIndex button:nth-child(3)')
 for lang in ('bn','en'):
  p.select_option('#languageSelect',lang)
  p.wait_for_timeout(250)
  assert p.locator('#uiFontSelect').is_visible()==(lang=='bn')
  assert p.locator('#enFontSelect').is_visible()==(lang=='en')
  assert p.locator('#themePreview button').count()==20
 print('PASS language, font and theme controls',flush=True)
 assert not ui['errors'],ui['errors']
 b.close()
