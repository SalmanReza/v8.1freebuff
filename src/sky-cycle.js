// All times are absolute milliseconds. The same stops drive both rings and the
// little progress glyphs. Interpolate between actual local events, even on DST days.
const H = 3600000;
export function skyStops(t, next) {
  const f=+t.fajr, rise=+t.sunrise, noon=+t.solarNoon, set=+t.sunset, end=+next.fajr;
  const between=(a,b,x)=>x>a&&x<b?x:(a+b)/2;
  const ish=between(rise,noon,+t.ishraqStart);
  const asr=between(noon,set,+t.asr);
  const isha=between(set,end,+t.isha);
  const tah=between(isha,end,end-(end-(+t.maghrib||set))/3);
  const dark=between(isha,tah,(set+end)/2);
  const dawn=between(tah,end,end-50*60000);
  return [
    [f,'#9485CF','fajr'], [f+.54*(rise-f),'#F4A7AD','dawn'],
    [rise,'#FFBC6B','sunrise'], [ish,'#FFDE9D','ishraq'],
    [ish+.13*(noon-ish),'#B5E2F2'], [ish+.38*(noon-ish),'#75CDF7','duha'],
    [noon-Math.min(.5*H,(noon-ish)/6),'#40ABEA','noon'], [noon,'#3499E4'],
    [noon+.28*(asr-noon),'#62BCED','afternoon'], [noon+.73*(asr-noon),'#A0D4E5'],
    [asr,'#F4CB75','asr'], [set-Math.min(.8*H,(set-asr)/2),'#FF9E47','golden'],
    [set,'#F25D4D','maghrib'], [set+.4*(isha-set),'#B55491','twilight'],
    [isha,'#50429C','isha'], [isha+.44*(dark-isha),'#2A3775','late'],
    [dark,'#162347','midnight'], [tah,'#222F5C','third'],
    [tah+.62*(dawn-tah),'#354579'], [dawn,'#575595','predawn'], [end,'#9485CF','fajr']
  ].filter(([x])=>Number.isFinite(x)).sort(([a],[b])=>a-b);
}

export function skyPhase(stops, time) {
  return stops.findLast(([at,,kind])=>kind&&at<=time)?.[2];
}

// OKLab interpolation avoids grey bands at the warm-to-cool transitions.
const lab = hex => {
  const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
  const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
  const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
};
function rgb([L,a,b]) {
  const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  return '#'+[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]
    .map(x=>x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)
    .map(x=>Math.round(255*Math.max(0,Math.min(1,x))).toString(16).padStart(2,'0')).join('');
}
export function skySampler(stops) {
  const pts=stops.map(([t,c])=>[t,lab(c),c]);
  return t=>{
    let i=pts.findIndex(([at])=>at>t);
    if (i<=0) return pts[i===0?0:pts.length-1]?.[2]||'#162347';
    const [a,U]=pts[i-1], [b,V]=pts[i];
    return rgb(U.map((x,j)=>x+(V[j]-x)*((t-a)/(b-a))));
  };
}
