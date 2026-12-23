"""Optional desktop layout checks. See TEST-RESULTS.md for setup.
Run in a fresh Chromium context using a local forecast and a fixed location.
The website only sees test storage. No live weather API is contacted.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import argparse, functools, http.server, json, threading
DIST = Path(__file__).resolve().parents[1] / "dist"
if not (DIST / 'index.html').is_file():
    raise SystemExit('Run npm run web:build first.')
errors = []

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(DIST)))
threading.Thread(target=server.serve_forever,daemon=True).start()

def fixture(page,language='en',font='inter',theme='Burgundy',weather=True,clock='12h',motion=False):
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route('https://**/*',lambda route:route.abort())
    page.add_init_script("""(()=>{
 if (localStorage.getItem("prayer-times-data")) return;
 const lat=23.9181,lon=90.2507,now=Date.now(),start=Math.floor(now/3600000)*3600000;
 const loc={lat,lon,place:'near Savar, BD',..."""+json.dumps(dict(language=language,font=font,theme=theme,clock=clock))+"""};
 localStorage.setItem('prayer-times-data',JSON.stringify(loc));
 const h={t:start,temp:15,feels:15,rh:87,wind:6,gust:9,windDir:320,dew:13,code:1,day:false,cloud:33,pressure:1016,precip:0,pop:0,vis:5900,uv:0};
 const daily=Array.from({length:7},(_,i)=>({...h,t:start+i*86400000,date:new Date(now+21600000+i*86400000).toISOString().slice(0,10),sunrise:start+25200000,sunset:start+66000000,min:12,max:23,uv:5.2,code:i===2?96:3}));
 const hourly=Array.from({length:39},(_,i)=>({...h,t:start+i*3600000,code:i%6,temp:15+i%8}));
 if("""+json.dumps(weather)+""") localStorage.setItem('prayer-times-weather',JSON.stringify({v:1,lat,lon,offset:21600,fetchedAt:now,current:h,hourly,daily,air:{us:157,eu:54,pm25:75.4,pm10:81.1,no2:32.9,o3:41,co:871.7,so2:5.8}}));
 })()""")
    page.emulate_media(reduced_motion='no-preference' if motion else 'reduce')
    page.goto('http://127.0.0.1:%d/'%server.server_port,timeout=90000)
    page.wait_for_function("document.querySelectorAll('.sp-bezel text').length===24",timeout=90000)
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(250)


def check(p):
    return p.evaluate('''()=>{
 const rect=e=>Object.values(e.getBoundingClientRect().toJSON()).slice(0,4).map(Math.round);
 const data=id=>rect(document.getElementById(id));
 const bad=[]
 const zones='#skyPanel,#clockCard,#topbarClock,#clockHero,#clockWeatherSlot,#astroHero,#astroSkyPanel,#astroCards,#timeCards';
 for(const parent of document.querySelectorAll(zones)){
 if(!parent.offsetWidth)continue
 for(const e of parent.querySelectorAll('*')){
 if(!(e instanceof HTMLElement)||!e.clientWidth||e.closest('.clock-readout')) continue;
 let s=getComputedStyle(e),w=e.scrollWidth-e.clientWidth,h=e.scrollHeight-e.clientHeight;
 if(w>2||h>2&&s.overflowY!='visible')bad.push([e.id||e.className,w,h,e.textContent.slice(0,30)])
 }}
 const mode=document.body.classList.contains('clock-expanded')?'C':document.body.classList.contains('astro-expanded')?'A':'H';
 const a=data('astroStage'),c=data('analogClockButton'),t=data('astroTools'),s=data('skyPanel');
 const errors=[];
 if(mode!=='C' && document.querySelector('.wx-readings')) {
   const wx=document.querySelector('.wx-readings'), hours=Array.from(wx.querySelectorAll('.wx-hour'));
   if(!wx.querySelector('.wx-title')||hours.length!==12) errors.push(['forecast',hours.length]);
   if(innerWidth>570 && new Set(hours.map(el=>rect(el)[1])).size!==2) errors.push('forecast rows');
   if(wx.scrollHeight>wx.clientHeight+2) errors.push(['weather height',wx.scrollHeight,wx.clientHeight]);
 }
 if(mode==='C'&&getComputedStyle(document.querySelector('.time-voluntary span'),'::before').content!=='none') errors.push('marker');
 if(mode!=='H'&&innerWidth>=640&&innerHeight>=480){
    const dial=mode==='A'?a:c;
    if(dial[1]+scrollY+dial[3]>innerHeight+1) errors.push(['cropped dial',dial,innerHeight]);
 }
 if(document.documentElement.scrollWidth>innerWidth+1)errors.push('overflow');
 if(document.querySelectorAll('.sp-bezel text').length!=24)errors.push('bezel');
 if(mode!=='C'&&(t[0]+t[2]>s[0]+s[2]+1||t[1]+t[3]>s[1]+s[3]+1||s[0]+s[2]-t[0]-t[2]>28||s[1]+s[3]-t[1]-t[3]>32))errors.push(['controls',t,s]);
 if(mode==='H'&&(a[2]!==c[2]||Math.abs(s[3]-data('clockCard')[3])>1||innerWidth>=1120&&Math.abs(a[1]-c[1])>1))errors.push(['home',s,data('clockCard'),a,c]);
 if(mode==='A'&&document.querySelectorAll('#astroHero .xp-table li').length!==24)errors.push('sun');
 if(mode==='C'&&(document.querySelectorAll('.time-fard').length!==5||document.querySelectorAll('.time-voluntary').length<5||document.querySelectorAll('.time-pause').length!==3))errors.push('events');
 if(mode==='C') for(const id of ['clockHeroLeft','clockHeroRight']) {
   const side=data(id);
   if(innerWidth>=1000&&innerHeight>590) {
     const limit=innerHeight-scrollY-10-parseFloat(getComputedStyle(document.getElementById('clockHero')).paddingBottom);
     const target=Math.min(side[1]+side[3]/2,limit-c[3]/2);
     if(Math.abs(target-c[1]-c[3]/2)>3) errors.push(['center',side,c,target]);
   } else if(side[1]<c[1]+c[3]-1) errors.push('overlapping clock panel');
 }
 return [mode,mode==='C'?[data('topbarAstro'),data('clockHero'),a,c]:mode==='A'?[data('topbarClock'),data('astroHero'),c,a]:[],errors,bad.slice(0,4)]
}''')


def bezel_geometry(p, flipped):
    # Check the actual SVG screen transform, including any manual rotation.
    return p.evaluate("""flipped => {
        const stage = document.querySelector('#astroStage');
        if (stage.dataset.flipped !== (flipped?'1':'0')) throw Error('Wrong flip state');
        const bezel = stage.querySelector('.sp-bezel'), m=bezel.getScreenCTM();
        const center=new DOMPoint(500,500).matrixTransform(m), scale=Math.hypot(m.a,m.b);
        const coords=(el,x,y)=>{
            const pos=new DOMPoint(+el.getAttribute(x),+el.getAttribute(y)).matrixTransform(el.getScreenCTM());
            return [(pos.x-center.x)/scale,(pos.y-center.y)/scale];
        };
        const hours=[...bezel.querySelectorAll('text')], ticks=[...bezel.querySelectorAll('line')];
        if(hours.length!==24 || ticks.length!==96) throw Error('Incomplete bezel');
        const points=[];
        for(const t of hours) {
            const [x,y]=coords(t,'x','y'), a=t.getScreenCTM();
            if (a.a*a.d-a.b*a.c<=0 || Math.abs(x-470*a.b/scale)>.02 || Math.abs(y+470*a.a/scale)>.02)
                throw Error('Reflected or inward-facing hour '+t.dataset.hour);
            points.push([t.textContent,x,y]);
        }
        for (const t of ticks) {
            points.push(['tick-in',...coords(t,'x1','y1')],['tick-out',...coords(t,'x2','y2')]);
        }
        for(const t of stage.querySelectorAll('.sp-card text')) points.push([t.textContent,...coords(t,'x','y')]);
        return points;
    }""",flipped)


def turn_over(p, flipped):
    before=bezel_geometry(p,flipped)
    p.locator('#astroFlipBtn').click()
    p.wait_for_function('v=>document.querySelector("#astroStage").dataset.flipped===v && !document.querySelector(".is-flipping")',arg='0' if flipped else '1')
    after=bezel_geometry(p,not flipped)
    assert len(before)==len(after)
    for a,b in zip(before,after):
        assert a[0]==b[0] and abs(a[1]+b[1])<.03 and abs(a[2]-b[2])<.03,(a,b)
    print('All 24 labels, 96 ticks and compass positions mirrored',flush=True)


def actions(p, flipped):
    p.set_default_timeout(60000)
    r=p.locator('#astroRotateBtn')
    f=p.locator('#astroFlipBtn')
    st=p.locator('#astroStage')
    def attr(b,k):
        return b.get_attribute(k)
    assert p.locator('#astroTools button').count()==2
    assert attr(r,'aria-pressed')=='false'
    turn_over(p,flipped)
    r.click()
    assert attr(r,'aria-pressed')=='true'
    st.scroll_into_view_if_needed()
    box=st.bounding_box()
    x=box['x']+box['width']/2
    y=box['y']+box['height']/2
    rad=box['width']*.37
    p.mouse.move(x,y-rad)
    p.mouse.down()
    p.mouse.move(x+rad,y,steps=3)
    p.wait_for_timeout(180)
    p.mouse.up()
    r.click()
    assert attr(r,'data-action')=='reset' and attr(r,'aria-pressed')=='false'
    angle=float(attr(st,'data-angle'))
    print('locked',angle,flush=True)
    assert 60<angle<120
    st.press('ArrowRight')
    p.wait_for_timeout(230)
    assert float(attr(st,'data-angle'))==angle
    turn_over(p,not flipped)
    assert float(attr(st,'data-angle'))==-angle
    turn_over(p,flipped)
    assert float(attr(st,'data-angle'))==angle
    r.click()
    p.wait_for_function("document.querySelector('#avBody').getAttribute('transform').startsWith('rotate(0.000 ')",timeout=60000)
    assert attr(f,'aria-pressed')==str(not flipped).lower() and attr(r,'data-action')=='enable'
    print('reset kept flip',flush=True)


def controls(b):
    p=b.new_page(viewport=dict(width=1450,height=980),timezone_id='Asia/Dhaka')
    fixture(p,'en','inter','Midnight',False,motion=True)
    assert p.locator('.wx-empty').count()==1
    actions(p,False)
    p.locator('#astroStage').press('Enter')
    p.wait_for_timeout(1100)
    p.emulate_media(reduced_motion='reduce')
    actions(p,True)
    p.locator('#astroBack').click()
    p.locator('#settingsToggle').click()
    assert p.locator('#settingsToggle.is-home svg').get_attribute('stroke-width')=='1.65'
    p.locator('#settingsToggle').click()
    assert p.locator('#homeView').is_visible()
    print("PASS both control sequences, animation, reduced motion, weather offline and settings navigation")
    p.close()


def settle(page):
    page.evaluate("document.body.offsetHeight")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(400)


def run_matrix(browser, language, quick):
    p = browser.new_page(viewport=dict(width=1440, height=900), timezone_id='Asia/Dhaka')
    p.set_default_timeout(90000)
    fixture(p, language)
    font_id='uiFontSelect' if language=='bn' else 'enFontSelect'
    themes, fonts = p.evaluate("""font_id=>['themeSelect',font_id].map(id =>
        Array.from(document.getElementById(id).options, x=>x.value))""",font_id)
    assert len(themes)==20 and len(fonts)==11
    widths = [640,1120,1366,1920,1280,2560,768,1000,1220,1440,1600,1024,820,640,1281,1536,3840,1199,1200,1119,1500]
    for i in range(max(len(themes),len(fonts))):
        if quick and i not in (0,3,16):
            continue
        w, theme, font = widths[i%len(widths)], themes[i%len(themes)], fonts[i%len(fonts)]
        print(language, w, theme, font, flush=True)
        p.set_viewport_size(dict(width=w, height=max(480,round(w*.5625))))
        # Keep the cursor outside the two instruments while measuring their resting sizes.
        p.mouse.move(1, 1)
        p.evaluate("""([font,theme,i,fontId])=>{
            const settings={[fontId]:font,themeSelect:theme,clockFormatSelect:i%3===2?'24h':'12h',tempUnitSelect:i%2?'f':'c'};
            for(const [id,v] of Object.entries(settings)){
                const e=document.getElementById(id);
                e.value=v;
                e.dispatchEvent(new Event('change'));
            }
        }""", [font, theme, i,font_id])
        positions = []
        for mode, target in [('H',None), ('C','#analogClockButton'), ('A','#astroStage')]:
            if target:
                p.locator(target).press('Enter')
            settle(p)
            actual, rects, warnings, clipping = check(p)
            assert actual == mode and not warnings and not clipping, (mode,actual,warnings,clipping)
            if rects:
                positions.append(rects)
        assert all(abs(a-b)<=1 for r,s in zip(*positions) for a,b in zip(r,s)), positions
        p.locator('#astroBack').click()
        p.locator('#homeView').wait_for(state='visible')
        assert p.locator('#analogClockButton').is_visible()
    p.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--quick', action='store_true', help='Check three widths in each language')
    parser.add_argument('--chromium', help='Optional Chromium executable')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium)
        try:
            controls(browser)
            for language in ('en','bn'):
                run_matrix(browser, language, args.quick)
            assert not errors, errors
        finally:
            browser.close()
            server.shutdown()
    print('PASS browser layout and interactions')
