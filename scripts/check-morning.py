"""Exercise morning logging with synthetic weather and an isolated browser profile."""
from datetime import datetime
from pathlib import Path
import argparse
import runpy
ui = runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
fixture, sync_playwright = ui['fixture'], ui['sync_playwright']
parser = argparse.ArgumentParser()
parser.add_argument('--chromium', help='Optional Chromium executable')
args = parser.parse_args()


def at(s):
    return datetime.fromisoformat('2026-12-21T'+s+':00+06:00')


with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=args.chromium)
    for i,scale in enumerate([1,1.25,1.5,2]):
        p=b.new_page(viewport=dict(width=1440,height=900),timezone_id='Asia/Dhaka',device_scale_factor=scale)
        p.set_default_timeout(30000)
        p.clock.set_fixed_time(at(['07:07','09:15','09:21','22:00'][i]))
        fixture(p,['en','bn'][i%2])
        p.wait_for_timeout(400)
        print('start',scale,p.locator('#solarStrip').inner_text(),flush=True)
        print(p.locator('#liveEvents .live-name').all_text_contents(),flush=True)
        assert p.locator('#clockPrayerRing [data-lane="2"]').count()==0
        assert p.locator('.topbar').bounding_box()['y']==8
        hour=p.locator('.wx-hour').first.bounding_box()
        clock=p.locator('#analogClockButton').bounding_box()
        assert hour['x'] >= clock['x']+clock['width']-1
        if i==3:
            assert p.locator('#solarStrip').get_attribute('data-period')=='night'
            assert 'তাহাজ্জুদ' in p.locator('#clockPrayerRing [data-k="wq"]').first.get_attribute('data-tip')
            p.close()
            continue
        # In the morning, only the early portion has a second arc.
        assert p.locator('#clockPrayerRing .rc-seg[data-k="morning"]').count()==1
        assert p.locator('#clockPrayerRing .rc-sub[data-k="duha"]').count()==0
        assert p.locator('#clockPrayerRing .rc-seg[data-k="ishraq"]').count()==int(i<2)
        title=p.locator('#liveEvents [data-live-description="voluntary:duha"]')
        complete=p.locator('#liveEvents [data-mark-key="duha"]')
        def log():
            return p.evaluate("JSON.parse(localStorage.getItem('prayer-times-data')).history['2026-12-21']")
        def mark():
            p.locator('#liveEvents [data-vol-tick="duha"]').first.click()
            complete.click()
            p.wait_for_timeout(280)

        assert title.count()==1
        if i<2:
            assert title.inner_text() in ('Ishraq','ইশরাক')
            assert p.locator('#liveEvents [data-vol-tick=duha]').count()==2
            mark()
            assert 'ishraq' in log()['morning']
            p.reload()
            p.wait_for_function("document.querySelectorAll('.sp-bezel text').length===24")
            title.wait_for()
            assert 'ishraq' in log()['morning']
            assert '/' not in title.inner_text()
            assert p.locator('#liveEvents [data-vol-tick=duha]').count()==0
            assert p.locator('#liveEvents .upcoming-morning').count()==1
            p.clock.set_fixed_time(at('10:25'))
            p.wait_for_timeout(1350)
        assert '/' not in title.inner_text()
        assert title.inner_text() in ('Duha','দুহা')
        assert p.locator('#liveEvents [data-vol-tick=duha]').count()==2
        mark()
        r=log()
        assert r['voluntary']=={'duha':True}
        assert r['rakahs']['duha']==(4 if i<2 else 2)
        assert len(r['morning'])==(2 if i<2 else 1) and 'duha' in r['morning']
        assert title.count()==0
        p.reload()
        p.wait_for_function("document.querySelectorAll('.sp-bezel text').length===24")
        assert log()['morning']==r['morning'] and title.count()==0
        p.close()
    assert not ui['errors'], ui['errors']
    b.close()
    ui['server'].shutdown()
    print("PASS morning, reload and scale",flush=True)
