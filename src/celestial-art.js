// Source sprites are bundled with the app. Build small mip levels from the
// original once per body and size, keeping opacity at the limb and rings.
import { bvColor } from './sky-plate.js';
const originals = new Map(), levels=new Map();
function canvas(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c;
}
function sprite(name,width) {
  const size=Math.min(768,Math.max(16,Math.ceil(width/8)*8));
  const key=name+size;
  if(levels.has(key))return levels.get(key);
  if(!originals.has(name)){
    const image=new Image();
    image.src='./sky/'+name+'-3d.png';
    originals.set(name,image.decode().then(()=>image));
  }
  const ready=originals.get(name).then(img=>{
    let source=img;
    while(source.width>size) {
      const w=Math.max(size,Math.floor(source.width/2));
      const c=canvas(w,Math.round(w*img.height/img.width));
      const g=c.getContext('2d');
      g.imageSmoothingEnabled=true;
      g.imageSmoothingQuality='high';
      g.drawImage(source,0,0,c.width,c.height);
      source=c;
    }
    return source===img?img.src:source.toDataURL();
  });
  if(levels.size>=56)levels.delete(levels.keys().next().value);
  levels.set(key,ready);
  return ready;
}
export function smoothBodies(host){
  const scale=host.getScreenCTM?.();
  if(!scale)return;
  const ratio=Math.hypot(scale.a,scale.b)*devicePixelRatio;
  for(const el of host.querySelectorAll('.bd image')){
    const name=el.closest('.bd').dataset.body;
    const w=+el.getAttribute('width')*ratio;
    if(!w)continue;
    const token=el.dataset.resolution=String(w);
    sprite(name,w*1.65).then(url=>{
      if(el.isConnected && token===el.dataset.resolution && el.getAttribute('href')!==url)el.setAttribute('href',url);
    }).catch(()=>{}); // Keep original when accelerated decoding is unavailable.
  }
}
// Original simulated photosphere. B−V sets the base colour. Apparent
// surface texture is illustrative, never a resolved image of the star.
function starGlobe(star) {
  const c=canvas(384,384),ctx=c.getContext('2d');
  const tint=bvColor(star.bv).match(/\w\w/g).map(x=>parseInt(x,16));
  const im=ctx.createImageData(384,384);
  let seed=star.hr;
  for(let y=0;y<384;y++)for(let x=0;x<384;x++){
    const r=Math.hypot(x-191.5,y-191.5)/151;
    const z=Math.sqrt(Math.max(0,1-r*r));
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const flux=.47+.60*z+.125*(seed/4294967296-.5);
    const at=4*(x+y*384);
    for(let k=0;k<3;k++)im.data[at+k]=tint[k]*(r<=1?flux:.94);
    im.data[at+3]=r<=1?255:106*Math.exp(-14*(r-1));
  }
  ctx.putImageData(im,0,0);return c;
}
export function preview(hit,sky){
  const box=document.createElement('div');box.className='plate-tip-preview';
  box.setAttribute('aria-hidden','true');
  if(hit.star)box.append(starGlobe(hit.star));
  else {
    const img=new Image();img.alt='';img.src='./sky/'+hit.body+'-3d.png';box.append(img);
    sprite(hit.body,138*devicePixelRatio).then(src=>img.src=src).catch(()=>{});
    if(hit.body==='moon' && sky?.now?.moon){
      const {illum,east}=sky.now.moon;
      const mask=canvas(320,320),g=mask.getContext('2d');
      g.fillStyle='rgba(1,5,13,.83)';
      for(let y=0;y<320;y++){
        const w=Math.sqrt(160**2-(y+.5-160)**2);
        g.fillRect(160+(east?-w:(2*illum-1)*w),y,w*2*(1-illum),1);
      }
      box.append(mask);
    }
  }
  return box;
}
