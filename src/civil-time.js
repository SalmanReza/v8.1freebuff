// The host clock keeps real instants. Project only civil fields into the selected
// location. Do not patch Date, Intl, vendor ephemerides, or UTC methods.
const Native=globalThis.Date;
let zone, offsetReader;
const offsets=new Map();
export function setCivilZone(id) {
  let reader;
  try {
    if(id) reader=new Intl.DateTimeFormat('en-GB',{timeZone:id,timeZoneName:'longOffset',hour:'2-digit'});
  } catch { id=undefined; }
  zone=id||undefined;
  offsetReader=reader && id!==Intl.DateTimeFormat().resolvedOptions().timeZone?reader:null;
  offsets.clear();
}
export function civilFormat(locale,options={}) {
  return new Intl.DateTimeFormat(locale,{timeZone:zone,...options});
}
function offset(t) {
  const key=Math.floor(t/60000);
  if(!Number.isFinite(t)) return NaN;
  if(!offsets.has(key)) {
    const s=offsetReader.formatToParts(t).find(p=>p.type==='timeZoneName').value;
    const m=/([+-])(\d+):(\d+)/.exec(s);
    if(offsets.size>4000) offsets.clear();
    offsets.set(key,m?(m[1]==='-'?-1:1)*(Number(m[2])*60+Number(m[3])):0);
  }
  return offsets.get(key);
}
function instant(wall) {
  const a=wall-offset(wall)*60000;
  const b=wall-offset(a)*60000;
  return a===b || b+offset(b)*60000===wall?b:Math.max(a,b);
}
export class CivilDate extends Native {
  static [Symbol.hasInstance](obj){return obj instanceof Native;}
  constructor(...args) {
    if(!offsetReader)return new Native(...args);
    if(offsetReader && args.length>1) super(instant(Native.UTC(...args)));
    else if(offsetReader && args.length===1 && typeof args[0]==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?$/.test(args[0]))
      super(instant(Native.parse(args[0]+'Z')));
    else super(...args);
    // Some injected clocks construct a plain Date even when subclassed.
    if(Object.getPrototypeOf(this)!==new.target.prototype)Object.setPrototypeOf(this,new.target.prototype);
  }
  getTimezoneOffset(){return offsetReader?-offset(+this):super.getTimezoneOffset();}
}
for(const field of ['Date','Day','Month','FullYear','Hours','Minutes','Seconds','Milliseconds']) {
  const get='get'+field,set='set'+field;
  CivilDate.prototype[get]=function(){
    if(!offsetReader)return Native.prototype[get].call(this);
    return new Native(+this+offset(+this)*60000)['getUTC'+field]();
  };
  if(field!=='Day') CivilDate.prototype[set]=function(...values){
    if(!offsetReader)return Native.prototype[set].apply(this,values);
    const d=new Native(+this+offset(+this)*60000);
    return this.setTime(instant(d['setUTC'+field](...values)));
  };
}
