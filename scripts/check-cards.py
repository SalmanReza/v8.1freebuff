"""Bilingual card alignment and interaction checks, with test data only."""
import argparse,runpy
from datetime import datetime
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument('--chromium')
parser.add_argument('--screens',type=Path)
args=parser.parse_args()
ui=runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
def shot(name,el=None):
    if args.screens:
        (p.locator(el) if el else p).screenshot(path=args.screens/(name+'-'+lang+'.png'),animations='disabled')
def examine():
    p.evaluate('document.fonts.ready')
    errors=p.evaluate("""()=>{
      const issues=[],rows=new Map()
      if(document.documentElement.scrollWidth>innerWidth+1)issues.push('horizontal scrollbar')
      for(const card of document.querySelectorAll('#liveEvents .event-grid>.live-event')){
        if(!card.clientWidth||card.closest('details:not([open])'))continue;
        const top=card.getBoundingClientRect().top
        const offsets=['.live-event-head','.live-event-evidence','cite','.part-tick i','.live-event-footer'].map(selector=>{
          const el=card.querySelector(selector);return el?Math.round(el.getBoundingClientRect().top-top):null
        })
        if(!rows.has(top))rows.set(top,offsets)
        else if(rows.get(top).some((n,i)=>n!=null&&offsets[i]!=null&&Math.abs(n-offsets[i])>1))issues.push([rows.get(top),offsets])
        for(const el of [card,...card.querySelectorAll('q,cite,button,.live-event-tracking,.live-event-footer')]){
          if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)issues.push([el.className,el.scrollWidth,el.clientWidth])
        }
      }
      return issues;
    }""")
    assert not errors,(lang,p.viewport_size,errors)
with ui['sync_playwright']() as pw:
    browser=pw.chromium.launch(executable_path=args.chromium)
    for lang in ['en','bn']:
        p=browser.new_page(viewport=dict(width=1920,height=1080),timezone_id='Asia/Dhaka')
        p.set_default_timeout(45000)
        p.clock.set_fixed_time(datetime.fromisoformat('2026-12-21T22:07:53+06:00'))
        ui['fixture'](p,lang,'inter' if lang=='en' else 'hind','Evergreen' if lang=='en' else 'Porcelain')
        p.wait_for_selector('#analogSvg.has-dial-surface')
        p.mouse.move(2,2)
        p.wait_for_timeout(320)
        print(lang,p.locator('#liveEvents .live-name').all_text_contents(),flush=True)
        shot('Dashboard')
        shot('Events','.live-events-section')
        examine()
        for w in (1536,1366,1050,800,480,1920):
            p.set_viewport_size(dict(width=w,height=1080 if w==1920 else 850))
            p.wait_for_timeout(150)
            examine()
        assert p.locator('#liveEvents .late-event').first.is_visible()
        p.locator('#liveEvents [data-ignore-key="qiyam"]').first.click()
        assert not p.locator('#liveEvents [data-mark-key=qiyam]').count()
        hidden=p.locator('.undo-list[data-group=ignored]')
        assert hidden.bounding_box()['height']<62
        shot('Ignored','.live-events-section')
        hidden.locator('[data-unignore-key=qiyam]').click()
        p.locator('#liveEvents [data-mark-key=qiyam]').wait_for()
        p.locator('#liveEvents details[data-group^=total-qiyam] summary').first.click()
        f=p.locator('#liveEvents input[data-rakah-input=qiyam]').first
        f.fill('14')
        f.press('Enter')
        p.wait_for_timeout(200)
        print('custom',p.locator('#liveEvents [data-vol-count=qiyam]').first.inner_text(),flush=True)
        assert any(n in p.locator('#liveEvents [data-vol-count=qiyam]').first.inner_text() for n in ('14','১৪'))
        p.locator('#liveEvents [data-event-countdown][data-key=witr]').first.click()
        p.locator('#countdownView').wait_for()
        shot('EventPage')
        p.locator('#countdownBack').click()
        p.locator('#dailyNote [data-blessed-portion]').first.click()
        p.locator('#portionDialog').wait_for()
        shot('Reading')
        p.locator('#portionClose').click()
        p.locator('#settingsToggle').press('Enter')
        p.locator('#preferencesIndex').wait_for()
        assert p.locator('#preferencesIndex button').count()==10
        shot('Settings')
        p.locator('#preferencesIndex button').nth(2).click()
        p.wait_for_timeout(350)
        assert 0<=p.locator('#themePreview').bounding_box()['y']<p.viewport_size['height']
        p.keyboard.press('Escape')
        p.locator('#homeView').wait_for()
        p.locator('#weeklyReview').scroll_into_view_if_needed()
        shot('Week')
        p.close()
        print(lang,'PASS cards, drawers, custom totals, event, settings and reader',flush=True)
    browser.close()
    ui['server'].shutdown()
assert not ui['errors'],ui['errors']
