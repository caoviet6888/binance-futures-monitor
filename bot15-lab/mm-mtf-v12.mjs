// BOT15 V0.7: multi-timeframe orchestration; watch signals only.
import {scanLive} from './mm-live-v12.mjs';
import {scanPatterns} from './mm-patterns.mjs';
import {scan} from './mm-core.mjs';
import {fuse} from './mm-fusion-v12.mjs';
export const frames=['4h','1h','15m','5m','3m','1m'];
export function assessMTF(results){
 const by=Object.fromEntries(results.map(r=>[r.interval,r]));
 const valid=r=>r?.coverage>=80&&!r.conflicts?.length;
 const bias=r=>!valid(r)?0:r.long-r.short>=25?1:r.short-r.long>=25?-1:0;
 const big=[bias(by['4h']),bias(by['1h'])];
 const candidates=[];
 for(const setup of ['15m','5m']){
 const s=by[setup];if(!valid(s)||!['LONG_WATCH','SHORT_WATCH'].includes(s.signal))continue;
 const d=s.signal==='LONG_WATCH'?1:-1;
 if(big.includes(-d))continue;
 for(const entry of ['3m','1m']){
 const e=by[entry];if(!valid(e)||e.signal!==s.signal)continue;
 if(Math.abs(s.observedAt-e.observedAt)>30000)continue;
 candidates.push({signal:s.signal,setup,entry,context:big.includes(d)?'aligned':'neutral_or_missing',score:Math.min(s.long*(d===1)+s.short*(d===-1),e.long*(d===1)+e.short*(d===-1))});
 }}
 candidates.sort((a,b)=>b.score-a.score);
 const opposing=candidates.some(x=>x.signal!==candidates[0]?.signal);
 return {signal:opposing?'WAIT':candidates[0]?.signal||'WAIT',candidate:opposing?null:candidates[0]||null,frames:results,conflict:opposing,warning:'Provisional watch only; missing higher timeframe is not confirmation.'};
}
export async function scanMTF(symbol='BTCUSDT',signal){
 const core=await scan(symbol,signal).catch(e=>{if(signal?.aborted)throw e;return null});
 const results=[];
 for(const batch of [frames.slice(0,2),frames.slice(2,4),frames.slice(4)]){
 const r=await Promise.all(batch.map(async interval=>{
 try{const [live,closed]=await Promise.all([scanLive(symbol,interval,signal),scanPatterns(symbol,interval,signal)]);
 return {...fuse({live,closed,core}),interval};
 }catch(e){if(signal?.aborted)throw e;return {interval,status:'unavailable',coverage:0,error:String(e.message)};}
 }));
 results.push(...r);
 }
 return {...assessMTF(results),symbol,observedAt:Date.now()};
}
