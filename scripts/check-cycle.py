"""Offline night-cycle, reopen, hover and display-scaling checks against dist."""
import argparse, runpy
from pathlib import Path
from datetime import datetime
parser=argparse.ArgumentParser()
parser.add_argument('--chromium')
parser.add_argument('--screens',type=Path,help='Optional screenshot destination')
args=parser.parse_args()
ui=runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
def wait(p):
    p.evaluate('document.fonts.ready')
    p.wait_for_function("""()=>['#analogSvg.has-dial-surface','#skySvg.has-sky-surface'].every(sel=>{
      const s=document.querySelector(sel);return s&&s.previousElementSibling.width===Math.round(s.clientWidth*devicePixelRatio)})""")
    p.wait_for_timeout(180)
    mode,_,bad,clip=ui['check'](p)
    assert not bad and not clip,(mode,bad,clip)
def save(p,name,selector=None):
    if args.screens:
        (p.locator(selector) if selector else p).screenshot(path=args.screens/(name+'.png'),animations='disabled')
def check_messages(p):
    line=p.locator('#progressStatus')
    texts=[line.inner_text()]
    for i in range(4):
        p.evaluate("""()=>{for(const value of [true,false]){
           Object.defineProperty(document,'hidden',{configurable:true,value});
           document.dispatchEvent(new Event('visibilitychange'));
        } delete document.hidden;}""")
        text=line.inner_text()
        assert text and text!=texts[-1],texts
        texts.append(text)
        p.evaluate("window.dispatchEvent(new Event('focus'))")
        assert line.inner_text()==text
    p.reload()
    wait(p)
    assert line.inner_text() and line.inner_text()!=texts[-1]
    print('messages',texts,flush=True)
with ui['sync_playwright']() as pw:
    b=pw.chromium.launch(executable_path=args.chromium)
    for scale,lang in [(1,'en'),(1.25,'bn'),(1.5,'en'),(1.75,'bn'),(2,'en')]:
        p=b.new_page(viewport=dict(width=1600,height=900),device_scale_factor=scale,timezone_id='Asia/Dhaka')
        p.set_default_timeout(60000)
        p.clock.set_fixed_time(datetime.fromisoformat('2026-12-21T22:07:53+06:00'))
        ui['fixture'](p,lang,'hind' if lang=='bn' else 'inter','Porcelain' if lang=='bn' else 'Evergreen')
        p.mouse.move(2,2)
        wait(p)
        if scale<=1.25:
            check_messages(p)
            p.evaluate("""()=>{const key='prayer-times-data',o=JSON.parse(localStorage.getItem(key));
              o.history={'2026-12-21':{fard:{fajr:true,dhuhr:true,asr:true,maghrib:true,isha:true},sunnah:{fajr_before:true,maghrib_after:true},voluntary:{}}};
              localStorage.setItem(key,JSON.stringify(o))}""")
            p.reload()
            wait(p)
            check_messages(p)
            if lang=='bn':
                p.wait_for_selector('#dailyNote .blessed-tr[lang=bn]')
                assert p.locator('#dailyNote .blessed-ref').count()==1
            save(p,'Progress-'+lang,'.progress-panel')
            p.evaluate('scrollTo(0,0)')
            save(p,'Home-'+lang)
        p.locator('#analogClockButton').press('Enter')
        wait(p)
        texts=p.locator('#clockPrayerRing textPath').all_text_contents()
        print(scale,lang,texts,flush=True)
        w,t=('Witr','Tahajjud') if lang=='en' else ('বিতর','তাহাজ্জুদ')
        assert sum(w in x for x in texts)==1 and not any(t in x for x in texts)
        assert not p.locator('.tahajjud-divider').count()
        for hour in ('02:15','04:50','05:15'):
            p.clock.set_fixed_time(datetime.fromisoformat('2026-12-22T'+hour+':00+06:00'))
            p.wait_for_timeout(1600)
            wait(p)
            texts=p.locator('#clockPrayerRing textPath').all_text_contents()
            print(hour,texts,flush=True)
            needle=t if hour=='02:15' else ('Q·W·T' if lang=='en' else 'কি·বি·তা')
            assert sum(needle in x for x in texts)==1
            if scale<=1.25:save(p,'Night-'+hour.replace(':','')+'-'+lang)
        p.clock.set_fixed_time(datetime.fromisoformat('2026-12-21T22:07:53+06:00'))
        p.wait_for_timeout(1550)
        if scale<=1.25:save(p,'Clock-'+lang)
        p.locator('#astroStage').press('Enter')
        wait(p)
        if scale<=1.25:
            if lang=='bn':
                p.locator('#astroFlipBtn').click()
                p.wait_for_timeout(750)
                wait(p)
            bodies=p.locator('#skyPlateArt .bd[data-body]').evaluate_all("els=>els.map(e=>e.dataset.body)")
            print(bodies,flush=True)
            frames=set()
            for key in bodies:
                p.locator('.bd[data-body="'+key+'"]').evaluate("""el=>{const r=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:r.x+r.width/2,clientY:r.y+r.height/2}))}""")
                size=p.locator('#plateTip img').evaluate("""async el=>{await el.decode();const r=el.getBoundingClientRect();return [r.width,r.height,getComputedStyle(el).borderRadius]}""")
                assert size[0]>size[1]>30,size
                frames.add(tuple(size))
                if key==('saturn' if lang=='en' else 'jupiter'):save(p,'Astrolabe-'+lang)
            assert len(frames)==1,frames
        p.close()
    b.close()
    ui['server'].shutdown()
assert not ui['errors'],ui['errors']
print('PASS display scales and night cycle')
