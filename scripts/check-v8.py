"""Run against a local Vite build with Playwright and an offline weather fixture."""
import argparse, runpy
from pathlib import Path
from datetime import datetime
ui=runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
parser=argparse.ArgumentParser()
parser.add_argument('--chromium')
parser.add_argument('--lang',default='en')
parser.add_argument('--modes',default='HAC')
args=parser.parse_args()
sizes=[(800,600,1),(1024,768,1.25),(1280,720,1.5),(1366,768,1),(1440,900,1.25),(1536,864,1.75),(1920,1080,1.25),(1920,1200,1),(2560,1440,1.5),(2560,1600,1),(2560,1080,1),(3440,1440,1.25),(3840,2160,2)]
fail=[]
with ui['sync_playwright']() as pw:
 b=pw.chromium.launch(executable_path=args.chromium)
 p=b.new_page(viewport=dict(width=1536,height=864),timezone_id='Asia/Dhaka')
 p.set_default_timeout(90000)
 p.clock.set_fixed_time(datetime.fromisoformat('2026-12-22T19:26:00+06:00'))
 ui['fixture'](p,args.lang,'inter','Abyss' if args.lang=='en' else 'Sunrise')
 cdp=p.context.new_cdp_session(p)
 def resize(w,h,ratio):
  cdp.send('Emulation.setDeviceMetricsOverride',dict(width=w,height=h,deviceScaleFactor=ratio,mobile=False))
  p.wait_for_timeout(350)
 for mode in args.modes:
  resize(1536,864,1)
  if mode=='A':p.locator('#astroStage').press('Enter')
  if mode=='C':
   if p.locator('#astroBack').is_visible():p.locator('#astroBack').click()
   p.locator('#analogClockButton').click()
  for w,h,r in sizes:
   resize(w,h,r)
   m,pos,errors,bad=ui['check'](p)
   assert m==mode
   if errors or bad:fail.append((mode,w,errors,bad))
   print(mode,w,errors,bad,flush=True)
 b.close()
assert not ui['errors'],ui['errors']
assert not fail,fail
