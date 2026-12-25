// V0.9 bounded local recording of actual MTF observations; not tick replay.
import {scanMTF,assessMTF} from './mm-mtf-v12.mjs';
const KEY='bot15.observations.v12';
export function createRecorder({storage=globalThis.localStorage,maxRecords=300}={}){
 let records=[];let persistence='memory';
 try{const x=JSON.parse(storage?.getItem(KEY)||'[]');if(Array.isArray(x))records=x.slice(-maxRecords);if(storage)persistence='localStorage';}catch{}
 const save=()=>{try{storage?.setItem(KEY,JSON.stringify(records));}catch{persistence='memory';}};
 return {
 append(snapshot){if(!snapshot||!Number.isFinite(snapshot.observedAt)||!Array.isArray(snapshot.frames))throw Error('Invalid observation');records.push(JSON.parse(JSON.stringify(snapshot)));records=records.slice(-maxRecords);save();},
 list(){return JSON.parse(JSON.stringify(records));},
 export(){return JSON.stringify({version:'0.9',scope:'MTF observations only',records},null,2);},
 status(){return {count:records.length,persistence,maxRecords};},
 clear(){records=[];save();}
 };
}
export function replayObservations(records){
 return records.map(r=>{const replay=assessMTF(r.frames);return {symbol:r.symbol,time:r.observedAt,original:r.signal,replayed:replay.signal,match:r.signal===replay.signal,candidate:replay.candidate};});
}
export function startRecording({symbol='BTCUSDT',intervalMs=60000,recorder=createRecorder(),onResult=()=>{},onError=()=>{}}={}){
 if(!Number.isFinite(intervalMs)||intervalMs<30000)throw Error('Minimum interval 30 seconds');
 let stopped=false,timer,controller;
 async function tick(){
 if(stopped)return;
 controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),25000);
 try{const r=await scanMTF(symbol,controller.signal);if(!stopped){recorder.append(r);onResult(r);}}
 catch(e){if(!stopped)onError(String(e.message));}
 finally{clearTimeout(timeout);if(!stopped)timer=setTimeout(tick,intervalMs);}
 }
 tick();
 return {recorder,stop(){stopped=true;clearTimeout(timer);controller?.abort();}};
}
