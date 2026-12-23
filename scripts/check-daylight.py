"""Verify twilight and daytime planetary rendering in each instrument slot."""
from pathlib import Path
from datetime import datetime
import argparse, runpy
parser=argparse.ArgumentParser()
parser.add_argument("--chromium",help="Optional Chromium executable")
args=parser.parse_args()
ui=runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
with ui['sync_playwright']() as pw:
    b=pw.chromium.launch(executable_path=args.chromium)
    for lang in ('en','bn'):
        p=b.new_page(viewport=dict(width=1920,height=1120),timezone_id='Asia/Dhaka')
        def settime(s):
            p.clock.set_fixed_time(datetime.fromisoformat('2026-12-21T'+s+':00+06:00'))
        def result():
            return p.evaluate("""() => Object.fromEntries([...document.querySelectorAll('.bd[data-body]')].map(t=>[t.dataset.body, Number(getComputedStyle(t).opacity)]))""")
        settime('05:41')
        ui['fixture'](p,lang,'inter','Evergreen')
        print(lang,result(),flush=True)
        assert result()['jupiter']==1
        settime('06:15')
        p.wait_for_timeout(1600)
        print(lang,result(),flush=True)
        assert 0<result()['jupiter']<1
        settime('07:41')
        p.wait_for_timeout(1700)
        for target in [None,'#analogClockButton','#astroStage','#astroFlipBtn']:
            if target:
                p.locator(target).press('Enter')
                p.wait_for_timeout(600)
            print(lang,target,result(),flush=True)
            assert result()['sun']==1 and 'moon' in result()
            assert not set(result()).intersection({'mercury','mars','jupiter'})
            assert p.locator('.bd[data-body=saturn][data-horizon=below]').count()==1
        p.close()
    b.close()
    ui['server'].shutdown()
    assert not ui['errors'],ui['errors']
print('PASS')
