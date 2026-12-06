/* V43.2 journal, immutable confirmation levels, conservative OHLC outcome tracking */
window.patternLedger432 = function makeLedger(initial=[]){
 const terminal=new Set(['HIT TP','HIT SL','FAILED','AMBIGUOUS','EXPIRED']);
 const records=new Map((Array.isArray(initial)?initial:[]).filter(r=>r&&typeof r.id==='string'&&Number.isFinite(r.confirmTime+r.pivot+r.target+r.sl+r.atr+r.lastCheckedEnd)&&[1,-1].includes(r.d)).map(r=>[r.id,r]));
 let changed=false;
 function ingest(key,result,source='live'){
  const a=result.a, candle=a.at(-1);if(!candle)return;
  for(const x of result.rows){
   if(x.state!=='BREAKOUT'||x.hitTime!==candle.t||x.score<55||!Number.isFinite(x.atr+x.pivot+x.target+x.sl)||x.d*(x.target-x.hitClose)<=0||x.d*(x.hitClose-x.sl)<=0)continue;
   const id=[key,x.d,x.label,x.startTime,x.hitTime].join('|');
   if(records.has(id))continue;
   if([...records.values()].some(r=>r.key===key&&r.d===x.d&&r.family===x.family&&r.scale===x.scale&&r.endTime>=x.startTime&&r.startTime<=x.endTime&&Math.abs(r.pivot-x.pivot)<=Math.max(x.atr,r.atr)*1.5&&r.confirmTime>=x.startTime))continue;
   const record={...x,id,key,symbol:key.split('|')[0],tf:key.split('|')[1],confirmTime:candle.t,confirmedEnd:candle.end,lastCheckedEnd:candle.end,source,steps:0,retTime:null,outcomeTime:null,gap:false,entryReference:x.hitClose,lines:x.lines.map(l=>({t:a[l.i].t,u:a[l.j].t,v:l.v,w:l.w})),swings:x.swings.map(p=>({t:a[p.i].t,v:p.v}))};
   records.set(id,record);changed=true;
  }
 }
 function advance(key,a){
  if(!a?.length)return;
  for(const r of records.values()){
   if(r.key!==key||terminal.has(r.state))continue;
   const next=a.filter(c=>c.end>r.lastCheckedEnd);if(!next.length)continue;
   if(next[0].t!==r.lastCheckedEnd+1){if(!r.gap){r.gap=true;changed=true}continue}
   if(r.gap){r.gap=false;changed=true}
   for(const c of next){
    if(c.t!==r.lastCheckedEnd+1||![c.t,c.end,c.o,c.h,c.l,c.c].every(Number.isFinite)||c.end<c.t||c.l<=0||c.h<Math.max(c.o,c.c)||c.l>Math.min(c.o,c.c)){r.gap=true;changed=true;break}
    const favorable=r.d===1?c.h:-c.l,adverse=r.d===1?c.l:-c.h,entry=r.d*r.pivot,sl=r.d*r.sl,tp=r.d*r.target,close=r.d*c.c;
    const hitTP=favorable>=tp,hitSL=adverse<=sl;
    r.lastCheckedEnd=c.end;r.steps++;changed=true;
    if(hitTP&&hitSL)r.state='AMBIGUOUS';
    else if(hitSL)r.state='HIT SL';
    else if(hitTP)r.state='HIT TP';
    else if(close<entry-r.atr*.35)r.state='FAILED';
    else if(adverse<=entry+r.atr*.25&&adverse>=entry-r.atr*.45&&close>=entry+r.atr*.08&&r.d*(c.c-c.o)>0){r.state='RETEST';r.retTime=c.t}
    if(!terminal.has(r.state)&&r.steps>=80)r.state='EXPIRED';
    if(terminal.has(r.state)){r.outcomeTime=c.t;break}
   }
  }
 }
 function process(key,raw,now,previousStamp){
  const closed=raw.filter(x=>+x[6]<now),last=closed.at(-1);if(!last)return {a:[],rows:[]};
  // Replay at most four recent closes on first observation; each detection receives only its own prefix.
  const first=previousStamp==null?Math.max(79,closed.length-4):closed.findIndex(x=>+x[0]>previousStamp);
  const start=first<0?closed.length-1:Math.max(first,closed.length-8,79);
  let result;
  for(let i=start;i<closed.length;i++){
   result=window.patternRadar433(closed.slice(0,i+1),+closed[i][6]+1);
   advance(key,result.a);ingest(key,result,i===closed.length-1&&previousStamp!=null?'live':'replay');
  }
  if(!result)result=window.patternRadar433(closed,now);
  advance(key,result.a);
  // Do not expose untracked confirmations (below fixed journal floor or invalid levels).
  result.rows=result.rows.filter(x=>x.hit<0);
  return result;
 }
 function list(){return [...records.values()].sort((a,b)=>b.confirmTime-a.confirmTime)}
 function prune(){const done=list().filter(r=>terminal.has(r.state));for(const r of done.slice(400)){records.delete(r.id);changed=true}}
 function consume(){prune();if(!changed)return false;changed=false;return true}
 return {ingest,advance,process,list,consume,isTerminal:r=>terminal.has(r.state)};
};
