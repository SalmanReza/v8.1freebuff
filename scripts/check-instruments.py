"""v8.0.0 expanded prayer cards, event navigation, dial fit and rendering."""
from datetime import datetime
from pathlib import Path
import argparse
import runpy

ui = runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
parser = argparse.ArgumentParser()
parser.add_argument('--chromium', help='Optional Chromium executable')
args = parser.parse_args()


def at(hm):
    return datetime.fromisoformat('2026-12-21T'+hm+':21+06:00')


def open_instrument(page, clock):
    page.mouse.move(1, 1)
    page.locator('#analogClockButton' if clock else '#astroStage').press('Enter')
    root = '#timeCards'
    page.locator(root+' .instrument-next' if clock else '#astroSkyPanel .observing').wait_for()
    # This must be set synchronously, before a deferred frame can fit the dial.
    assert page.evaluate("document.querySelector('.app-shell').style.getPropertyValue('--dial-space')")
    page.wait_for_function('''() => {
        const c=document.querySelector('.dial-surface'), s=document.querySelector('#analogSvg.has-dial-surface');
        return s && document.querySelector('#skySvg.has-sky-surface') && Math.abs(c.width-s.getBoundingClientRect().width*devicePixelRatio*1.5)<2;
    }''')
    page.evaluate('document.fonts.ready')
    _, _, warnings, clipped = ui['check'](page)
    assert not warnings and not clipped, (warnings,clipped)
    page.wait_for_function("""() => {
        const c=document.querySelector('.dial-surface'), s=document.querySelector('#analogSvg');
        if(Math.abs(c.width-s.getBoundingClientRect().width*devicePixelRatio*1.5)>2||getComputedStyle(c).visibility!=='visible')return false;
        const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        let edges=0, solid=0;
        for(let i=3;i<pixels.length;i+=4){
            if(pixels[i]>0 && pixels[i]<255)edges++;
            if(pixels[i]===255)solid++;
        }
        return edges>c.width && solid>c.width*c.height*.25;
    }""")
    if not clock:
        assert page.locator('#astroSkyPanel tbody tr').count()==5
        assert not page.locator('#astroCards .astro-prayer-block').count()
        pole=page.locator('#changePole')
        before=pole.inner_text()
        pole.click()
        assert before!=pole.inner_text()
        pole.click()
        page.locator('#astroBack').click()
        return
    return page.locator(root+' .astro-prayer-pair')


def follow(page, block, name, key, date):
    button = block.locator('button.instrument-event')
    assert button.get_attribute('data-key') == key
    assert button.get_attribute('data-date') == date
    button.click()
    page.locator('#countdownView').wait_for()
    title = page.locator('#countdownTitle').inner_text().strip()
    assert title==name,(title,name)
    assert page.locator('#countdownLarge').inner_text().strip() not in ('','—')
    page.locator('#countdownBack').click()


with ui['sync_playwright']() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium)
    for lang, theme, font, scale in [('en','Porcelain','inter',1), ('bn','Evergreen','tiro',1.25)]:
        p = browser.new_page(viewport=dict(width=1366,height=702), timezone_id='Asia/Dhaka',device_scale_factor=scale)
        p.set_default_timeout(60000)
        p.clock.set_fixed_time(at('17:51'))
        ui['fixture'](p,lang,font,theme)
        # Only the isolated browser profile is changed.
        p.evaluate("""()=>{
            const data=JSON.parse(localStorage.getItem('prayer-times-data'));
            data.history={'2026-12-21':{fard:{maghrib:true},sunnah:{maghrib_after:true},
                  closed:{'fard:maghrib':true},voluntary:{}}};
            localStorage.setItem('prayer-times-data',JSON.stringify(data));
        }""")
        p.reload()
        p.wait_for_function("document.querySelectorAll('.sp-bezel text').length===24",timeout=60000)
        maghrib, isha, fajr = ('Maghrib','Isha','Fajr') if lang=='en' else ('মাগরিব','ইশা','ফজর')
        open_instrument(p,False)
        for clock in (True,):
            pair=open_instrument(p,clock)
            current=pair.locator('.astro-prayer-block').first
            upcoming=pair.locator('.instrument-next')
            assert current.locator('h3').inner_text()==maghrib
            assert upcoming.locator('h3').inner_text()==isha
            if clock:
                assert current.locator('.summary-lines li').count()==2
                assert current.locator('li').first.evaluate("e=>getComputedStyle(e).listStyleType")=='none'
            # Compare both columns in one animation frame, after the page opens.
            pair.scroll_into_view_if_needed()
            boxes=pair.evaluate("""row=>['.eyebrow','h3','.instrument-event'].map(sel=>
                [sel,...Array.from(row.querySelectorAll('.astro-prayer-block'),block=>{
                    const box=block.querySelector(sel).getBoundingClientRect();
                    return [box.y,box.width,box.height];
                })])""")
            for selector,left,right in boxes:
                assert min(*left[1:],*right[1:])>0 and abs(left[0]-right[0])<1,(selector,left,right)
            count=upcoming.locator('[data-live-countdown]')
            before=count.inner_text()
            p.clock.set_fixed_time(at('17:52'))
            p.wait_for_function("""([root,before])=>document.querySelector(root+' .instrument-next [data-live-countdown]').innerText!==before""",
                                arg=['#timeCards',before])
            await_ready = pair.locator('.instrument-event').first
            await_ready.wait_for()
            await_ready.scroll_into_view_if_needed()
            # CHECK_CAPTURE
            await_ready.wait_for()
            follow(p,current,maghrib,'maghrib','2026-12-21')
            pair=open_instrument(p,clock)
            follow(p,pair.locator('.instrument-next'),isha,'isha','2026-12-21')
            p.clock.set_fixed_time(at('17:51'))
            print(lang, 'clock' if clock else 'astro','current and next OK',flush=True)
        p.clock.set_fixed_time(at('23:15'))
        pair=open_instrument(p,True)
        follow(p,pair.locator('.instrument-next'),'Tahajjud' if lang=='en' else 'তাহাজ্জুদ','tahajjud','2026-12-21')
        p.clock.set_fixed_time(at('04:50'))
        pair=open_instrument(p,True)
        follow(p,pair.locator('.instrument-next'),fajr,'fajr','2026-12-21')
        p.clock.set_fixed_time(at('00:30'))
        pair=open_instrument(p,True)
        follow(p,pair.locator('.instrument-now'),isha,'isha','2026-12-20')
        print(lang,'midnight OK',flush=True)
        p.close()
    assert not ui['errors'],ui['errors']
    browser.close()
    ui['server'].shutdown()
    print('PASS expanded instruments')
