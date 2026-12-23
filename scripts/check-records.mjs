import { exportRecords,readRecords,serializeLocal,restoreArchive } from '../src/record-store.js';
import { strict as assert } from 'node:assert';
const history={};
let seed=32;
const rand=n=>((seed=(1664525*seed+1013904223)>>>0)%n);
function daily(){
  const r={fard:{},voluntary:{},sunnah:{},nafl:{},at:{},rakahs:{},rakahSets:{},closed:{}};
  for(const [i,k] of ['fajr','dhuhr','asr','maghrib','isha'].entries()){
    const m=rand(64);
    r.fard[k]=true;r.sunnah[k+'After']=true;r.nafl[k]=true;
    r.at['fard:'+k]=[m,[300,740,950,1080,1200][i]+m];r.closed['fard:'+k]=true;
  }
  for(const [i,k] of ['duha','awwabin','qiyam','witr','tahajjud'].entries()){
    r.voluntary[k]=true;r.rakahs[k]=k==='witr'?3:4;
    r.rakahSets[k]=[true,true,false,false,false,false];
    const m=rand(45);
    r.at['voluntary:'+k]=[m,[450,1100,1300,1320,225][i]+m];r.closed['voluntary:'+k]=true;
  }
  return r;
}
for(let y=2000;y<2100;y++){
  for(let t=Date.UTC(y,0,1);t<Date.UTC(y+1,0,1);t+=86400000)
    history[new Date(t).toISOString().slice(0,10)]=daily();
  if([2000,2009,2049,2099].includes(y)){
    const file=await exportRecords({history},{},'8.0.0');
    const restored=await readRecords(file);
    const local=serializeLocal({history},'2100-01-01');
    const parsed=JSON.parse(local);
    const fromDisk=restoreArchive(parsed.history,parsed.archive);
    assert.equal(Object.keys(restored.data.history).length,Object.keys(history).length);
    for(const k in history){
      assert.deepEqual(restored.data.history[k],history[k]);
      assert.deepEqual(fromDisk[k],history[k]);
    }
    console.log(y-1999,'years',Object.keys(history).length,'days',file.size,'gzip bytes',local.length,'local characters · both restores exact');
  }
}
