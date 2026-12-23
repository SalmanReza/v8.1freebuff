"""Regression checks using isolated storage, simulated times and synthetic weather."""
from pathlib import Path
from datetime import datetime
import argparse,runpy
parser=argparse.ArgumentParser()
parser.add_argument('--chromium')
parser.add_argument('--matrix', action='store_true')
parser.add_argument('--language',choices=['en','bn'])
args=parser.parse_args()
ui=runpy.run_path(str(Path(__file__).with_name('check-layout.py')))
def at(t):
    return datetime.fromisoformat('2026-12-22T'+t+':00+06:00')
def record(p):
    return p.evaluate("JSON.parse(localStorage.getItem('prayer-times-data')).history?.['2026-12-22']||{}")
def advance(p,t):
    p.clock.set_fixed_time(at(t))
    p.wait_for_timeout(1750)
def matrix(p,lang):
    selector='enFontSelect' if lang=='en' else 'uiFontSelect'
    fonts=p.locator('#'+selector+' option').evaluate_all('els=>els.map(e=>e.value).slice(1)')
    assert len(fonts)==10,fonts
    for font in fonts:
        p.locator('#'+selector).evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('change'))}",font)
        p.evaluate("document.fonts.ready")
        result=p.evaluate("""async ([id,font,lang])=>{
          const sel=document.getElementById('themeSelect'),root=document.documentElement;
          const themes=Array.from(sel.options,o=>o.value);
          const issues=[];
          const family=getComputedStyle(root).getPropertyValue('--app-font').trim().split(',')[0];
          const faces=await document.fonts.load('16px '+family,lang==='en'?'Fajr':'ফজর');
          if(!faces.length)issues.push(['font',font]);
          const colors=new Set();
          for(const theme of themes){
             sel.value=theme;
             sel.dispatchEvent(new Event('change'));
             const state=JSON.parse(localStorage.getItem('prayer-times-data'));
             if(state.manualTheme!==theme || document.getElementById(id).value!==font)issues.push(['controls',theme,font]);
             const css=getComputedStyle(root);
             colors.add(['--bg','--surface','--accent'].map(k=>css.getPropertyValue(k)).join('/'));
             if(root.scrollWidth>innerWidth+1)issues.push(['overflow',theme,font]);
             for(const e of document.querySelectorAll('#liveEvents .live-event-footer button,#liveEvents .countdown-card-value,#liveEvents .live-name')){
               if(e.clientWidth&&e.scrollWidth>e.clientWidth+2) issues.push(['text',theme,font,e.innerText]);
             }
          }
          if(lang==='bn'){
             const timer=document.querySelector('#liveEvents .countdown-card-value');
             if(!timer)issues.push(['timer missing',font]);
             else {
               const reading=timer.textContent;
               for (const d of '০১২৩৪৫৬৭৮৯') {
                 timer.textContent=(d+d+':').repeat(2)+d+d;
                 if(timer.scrollWidth>timer.clientWidth+1)issues.push(['wide digit',d,font]);
               }
               timer.textContent=reading;
             }
          }
          return [themes.length,colors.size,issues.slice(0,3)];
        }""",[selector,font,lang])
        assert result==[20,20,[]],(font,result)
        print('PASS',lang,font,'20 themes',flush=True)
with ui['sync_playwright']() as pw:
    b=pw.chromium.launch(executable_path=args.chromium)
    for lang in ([args.language] if args.language else ['en','bn']):
        p=b.new_page(viewport=dict(width=1600,height=940),timezone_id='Asia/Dhaka')
        p.set_default_timeout(90000)
        p.clock.set_fixed_time(at('08:05'))
        ui['fixture'](p,lang,'inter' if lang=='en' else 'hind','Evergreen')
        if args.matrix:
            matrix(p,lang)
            p.close()
            continue
        ticks=p.locator('#liveEvents [data-vol-tick=duha]')
        mark=p.locator('#liveEvents [data-mark-key=duha]')
        title=p.locator('#liveEvents [data-live-description="voluntary:duha"]')
        title.click()
        page_title=p.locator('#prayerViewTitle')
        assert page_title.inner_text()==('Ishraq' if lang=='en' else 'ইশরাক')
        assert p.locator('#prayerViewBody [data-kind]').evaluate_all('a=>a.map(e=>e.dataset.kind)')[:2]==['quran','hadith']
        advance(p,'09:32')
        p.wait_for_function("document.querySelector('#prayerViewBody').dataset.phase==='duha'")
        assert page_title.inner_text()==('Duha' if lang=='en' else 'দুহা')
        advance(p,'08:05')
        p.locator('#prayerBack').click()
        print('PASS',lang,'morning description routing',flush=True)
        mark.click()
        assert not record(p).get('morning')
        assert ticks.count()==2
        p.locator('#liveEvents [data-ignore-key=duha]').click()
        assert record(p)['ignored']['voluntary:ishraq']
        assert not title.count()
        advance(p,'09:30')
        title.wait_for()
        assert title.inner_text()==('Duha' if lang=='en' else 'দুহা')
        advance(p,'08:06')
        p.locator('#liveEvents [data-unignore-key=duha]').click()
        ticks.first.click()
        advance(p,'09:31')
        mark.click()
        assert not record(p).get('morning')
        advance(p,'08:07')
        ticks.first.click()
        mark.click()
        assert record(p)['morning']['ishraq']['count']==2
        assert not ticks.count()
        p.locator('#analogClockButton').press('Enter')
        nxt=p.locator('#timeCards .instrument-next')
        nxt.wait_for()
        assert nxt.locator('h3').inner_text()==('Duha' if lang=='en' else 'দুহা')
        nxt.locator('button').click()
        assert p.locator('#countdownTitle').inner_text()==('Duha' if lang=='en' else 'দুহা')
        assert not p.locator('#eventCompletionCard [data-mark-key=duha]:visible').count()
        p.locator('#countdownBack').click()
        advance(p,'09:32')
        ticks.first.click()
        mark.click()
        assert record(p)['rakahs']['duha']==4
        names=['ishraq','duha']
        p.evaluate("""keys=>{for(const [i,key] of keys.entries()){
          for(const prefix of ['pre-reminder-','reminder-']){
            const el=document.getElementById(prefix+key);el.value=String(5+10*i);el.dispatchEvent(new Event('change'));
          }
        }}""",names)
        p.reload()
        p.wait_for_function("document.querySelectorAll('.sp-bezel text').length===24")
        for k in ['reminders','preReminders']:
            stored=p.evaluate("k=>JSON.parse(localStorage.getItem('prayer-times-data'))[k]",k)
            assert [stored[n] for n in names]==[5,15],stored
        print('PASS',lang,'ignore, drafts, empty, both completions, next navigation, saved reminders',flush=True)
        p.close()
    assert not ui['errors'],ui['errors']
    b.close()
    ui['server'].shutdown()
