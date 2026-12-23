"""Smoke test for the sky popovers, dial, countdown and record imports."""
from datetime import datetime
from pathlib import Path
import argparse,runpy,json,gzip
ui=runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
args=argparse.ArgumentParser()
args.add_argument('--chromium')
args.add_argument('--screens',type=Path)
a=args.parse_args()
with ui['sync_playwright']() as pw:
 b=pw.chromium.launch(executable_path=a.chromium)
 p=b.new_page(viewport=dict(width=1536,height=864),timezone_id='Asia/Dhaka')
 p.set_default_timeout(90000)
 p.on('pageerror',lambda e:print('ERROR',e,e.stack[:280],flush=True))
 def click(s):p.locator(s).first.evaluate('(e)=>e.click()')
 p.clock.set_fixed_time(datetime.fromisoformat('2026-12-22T19:26:00+06:00'))
 ui['fixture'](p,'en','inter','Abyss')
 def shot(id,name):
  if a.screens:p.locator(id).screenshot(path=a.screens/(name+'.png'),animations='disabled')
 p.wait_for_selector('#analogSvg.has-dial-surface')
 assert p.locator('#analogSvg .rc-hand').count()==1
 shot('#analogClockButton','pointer8')
 for sel,tag in [('.sp-stars circle','canvas'),('.bd[data-horizon=below] circle','img')]:
  p.locator(sel).first.evaluate("""e=>{
    const r=e.getBoundingClientRect()
    e.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}))
  }""")
  p.locator('#plateTip .plate-tip-preview '+tag).wait_for()
  print('PASS',p.locator('#plateTip').inner_text()[:58],flush=True)
  shot('#plateTip',tag+'8')
 click('#liveEvents .event-countdown')
 p.locator('#eventCompletionCard').wait_for()
 assert p.locator('#plateTip').is_hidden()
 assert p.locator('#eventCompletionCard .mark-event-complete').evaluate('e=>e.offsetWidth>e.offsetHeight*2 && parseFloat(getComputedStyle(e).fontSize)>=14')
 assert p.locator('#eventCompletionCard .completion-actions').evaluate('e=>Math.abs(e.firstElementChild.offsetTop-e.lastElementChild.offsetTop)<2')
 shot('#countdownView','count8')
 print('Countdown',p.evaluate("""()=>['#eventCompletionCard','.completion-row','.completion-actions','#eventTimingCard'].map(s=>{
 const e=document.querySelector('#countdownView '+s),r=e.getBoundingClientRect();
 return [Math.round(r.x),Math.round(r.right),Math.round(r.bottom)]})"""),flush=True)
 click('#countdownBack')
 click('#settingsToggle')
 p.locator('#preferencesIndex').wait_for()
 data={'version':1,'data':{'history':{'2001-03-01':{'fard':{'fajr':True},'at':{'fard:fajr':[7,312]}}}}}
 p.locator('#importFile').set_input_files(dict(name='test.json',mimeType='application/json',buffer=json.dumps(data).encode()))
 p.wait_for_function("document.querySelector('#backupStatus').textContent.includes('Backup ready')")
 click('#mergeBackup')
 p.wait_for_function("JSON.parse(localStorage.getItem('prayer-times-data')).archive?.days?.['2001-03-01']")
 assert p.evaluate("localStorage.getItem('prayer-times-safety').startsWith('data:')")
 with p.expect_download() as received:click('#exportData')
 downloaded=received.value.path().read_bytes()
 restored=json.loads(gzip.decompress(downloaded))
 assert '2001-03-01' in restored['data']['archive']['days']
 print('PASS legacy import, safety copy and compressed re-export',flush=True)
 assert not ui['errors'],ui['errors']
 b.close()
