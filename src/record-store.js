// Versioned, lossless shape dictionary. For each distinct record structure,
// keep the field names and boolean flags once. Numbers vary by date.
const datePattern=/^\d{4}-\d\d-\d\d$/;
const packed=new WeakMap();
const buffers=new WeakMap();

function encode(record) {
  const values=[];
  const shape=JSON.stringify(record,(_key,value)=>{
    if(typeof value==='number') {values.push(value);return null;}
    if(value==null){values.push(null);return null;}
    if(value && typeof value==='object' && !Array.isArray(value))
      return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0));
    return value;
  });
  return [shape,values];
}
function decode(shape,values) {
  let n=0;
  const result=JSON.parse(shape,(_,v)=>v===null?values[n++]:v);
  if(n!==values.length || !result || Array.isArray(result)||typeof result!=='object')throw Error('Invalid day');
  return result;
}
export function restoreArchive(recent,archive,validate=false) {
  if(!archive)return recent;
  const {version,shapes,days}=archive;
  if(version!==1 || !Array.isArray(shapes) || !days || typeof days!=='object')throw Error('Unknown record format');
  const source=new Map();
  for(const [key,row] of Object.entries(days)){
    if(!datePattern.test(key)||Object.hasOwn(recent,key)||!Array.isArray(row)||!Number.isInteger(row[0])||typeof shapes[row[0]]!=='string')throw Error('Invalid date or record');
    const shape=shapes[row[0]], values=row.slice(1);
    if(validate){
      if(values.some(x=>x!==null && !Number.isFinite(x)))throw Error('Invalid numeric field');
      decode(shape,values);
    }
    source.set(key,[shape,values]);
    // Convert the getter to a writable record on first access. Future edits
    // (including corrections and undo) will always use the current object.
    const write=value=>{
      source.delete(key);
      Object.defineProperty(recent,key,{value,writable:true,enumerable:true,configurable:true});
    };
    Object.defineProperty(recent,key,{enumerable:true,configurable:true,
      get(){const item=decode(shape,values);write(item);return item;},set:write});
  }
  packed.set(recent,source);
  return recent;
}
// Aggregate reports must not materialise every lazy day permanently.
export function inspectRecord(history,key) {
  const entry=packed.get(history)?.get(key);
  return entry?decode(...entry):history[key];
}
export function packRecords(history,cutoff='9999-12-31'){
  const recent={}, days={}, shapes=[],ids=new Map(), source=packed.get(history);
  for(const key of Object.keys(history)){
    if(!datePattern.test(key))continue;
    if(key>=cutoff){recent[key]=history[key];continue;}
    const [shape,nums]=source?.get(key)||encode(history[key]);
    if(!ids.has(shape)){ids.set(shape,shapes.length);shapes.push(shape);}
    days[key]=[ids.get(shape),...nums];
  }
  return {history:recent,...(shapes.length?{archive:{version:1,shapes,days}}:{})};
}
export function serializeLocal(state,cutoff) {
  // Avoid rewriting the entire mostly immutable date collection on each tick.
  const h=state.history, source=packed.get(h);
  let cache=buffers.get(h);
  if(!cache || !source || cache.size!==source.size || cache.cutoff!==cutoff){
    const days=packRecords(h,cutoff);
    if(!source || source.size!==Object.keys(days.archive?.days||{}).length)
      return JSON.stringify({...state,...days});
    cache={size:source.size,cutoff,keys:Object.keys(days.archive?.days||{}),json:JSON.stringify(days.archive)};
    buffers.set(h,cache);
  }
  if(cache.keys.some(k=>!Object.hasOwn(h,k)))return JSON.stringify({...state,...packRecords(h,cutoff)});
  const history={};
  for(const k of Object.keys(h))if(!source.has(k))history[k]=h[k];
  const json=JSON.stringify({...state,history});
  return cache.json ? json.slice(0,-1)+',"archive":'+cache.json+'}' : json;
}
export async function exportRecords(state,reading,appVersion){
  const data={...state,...packRecords(state.history),reading};
  // Weather and generated notification state are disposable and device-local.
  delete data.reminderSent;
  const file=new Blob([JSON.stringify({version:2,appVersion,exportedAt:new Date().toISOString(),data})],{type:'application/json'});
  if(!globalThis.CompressionStream)return file;
  return new Response(file.stream().pipeThrough(new CompressionStream('gzip'))).blob();
}
export async function readRecords(file){
  const sig=new Uint8Array(await file.slice(0,2).arrayBuffer());
  const stream=sig[0]===31 && sig[1]===139 ? file.stream().pipeThrough(new DecompressionStream('gzip')) : file.stream();
  let size=0;
  const limited=stream.pipeThrough(new TransformStream({transform(bytes,c){
    if((size+=bytes.length)>128*1024*1024)throw Error('Oversized import');
    c.enqueue(bytes);
  }}));
  const value=JSON.parse(await new Response(limited).text());
  if(value?.data?.archive){
    value.data.history=restoreArchive(value.data.history||{},value.data.archive,true);
    delete value.data.archive;
  }
  return value;
}
