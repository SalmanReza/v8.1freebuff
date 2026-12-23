"""Verify real rendered labels on a device set 14 hours behind the saved location."""
from datetime import datetime
from pathlib import Path
import argparse,runpy,re
parser=argparse.ArgumentParser()
parser.add_argument('--chromium')
parser.add_argument('--screens',type=Path)
args=parser.parse_args()
ui=runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
def at(hm):
    return datetime.fromisoformat('2026-12-22T'+hm+':00+06:00')
with ui['sync_playwright']() as pw:
    b=pw.chromium.launch(executable_path=args.chromium)
    for language in ['en','bn']:
        p=b.new_page(viewport=dict(width=1920,height=1080),timezone_id='America/Los_Angeles')
        p.set_default_timeout(90000)
        p.clock.set_fixed_time(at('05:22'))
        ui['fixture'](p,language,'inter' if language=='en' else 'hind','Sunrise' if language=='en' else 'Evergreen')
        p.wait_for_timeout(1000)
        def shot(name,sel=None):
            if args.screens:
                (p.locator(sel) if sel else p).screenshot(path=args.screens/(name+'-'+language+'.png'),animations='disabled')
        assert p.locator('#liveEvents [data-mark-key=fajr]').count()==1
        expected=['Shurūq','Ishraq','Duha'] if language=='en' else ['শুরূক','ইশরাক','দুহা']
        assert all(k in v for k,v in zip(expected,p.locator('#upcomingSchedule span').all_text_contents(),strict=True))
        shot('Fajr-card','#liveEvents .event-grid>.live-event:first-child')
        shot('Schedule','.hero-row')
        for hm,key in [('06:46','sunrise'),('08:05','ishraq'),('09:30','duha'),('11:57','zawal'),('17:05','sunset')]:
            p.clock.set_fixed_time(at(hm))
            p.wait_for_timeout(1850)
            if key in ('ishraq','duha'):
                title=p.locator('#liveEvents [data-live-description="voluntary:duha"]')
                title.wait_for()
                assert title.inner_text()==expected[1 if key=='ishraq' else 2],title.inner_text()
                assert p.locator('#liveEvents [data-vol-tick=duha]').count()==2
                if key=='ishraq':
                    target=p.locator('#liveEvents [data-event-countdown][data-key=duha]').get_attribute('data-end')
                    shot('Morning')
                    p.locator('#analogClockButton').press('Enter')
                    p.wait_for_timeout(1050)
                    assert p.locator('#clockPrayerRing .rc-seg[data-k=ishraq]').count()==1
                    assert p.locator('#clockPrayerRing .rc-sub[data-k=ishraq]').count()==0
                    assert target and p.locator('#timeMainCount').get_attribute('data-until')==target
                    shot('Morning-Clock')
                    p.locator('#timeBack').click()
                    p.wait_for_timeout(450)
            else:
                p.locator('[data-prohibited="'+key+'"]').first.wait_for()
                line=p.locator('#progressStatus .progress-copy-text').inner_text()
                print(language,key,line,flush=True)
                assert re.search(r'[0-9০-৯]+:[0-9০-৯]{2}:[0-9০-৯]{2}',line),line
                if key=='sunrise': shot('Pause','.hero-row')
            p.evaluate('scrollTo(0,0)')
        p.close()
    assert not ui['errors'],ui['errors']
    b.close()
    ui['server'].shutdown()
    print('PASS schedule, language, time zone and prohibited intervals')
