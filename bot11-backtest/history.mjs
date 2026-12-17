import {summarize} from './replay.mjs';
export const spans=Object.freeze({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'6h':21600000,'8h':28800000,'12h':43200000,'1d':86400000});
export const referenceBots=['REF_MACD','REF_EMA','REF_BOLL'];
export function planHistory(symbols,frames,days,now){
 if(!Array.isArray(symbols)||!symbols.length||symbols.length>5||symbols.some(s=>!/^[A-Z0-9_]{2,30}USDT$/.test(s))||new Set(symbols).size!==symbols.length)throw Error('Chọn 1–5 mã USDT không trùng');
 if(!Array.isArray(frames)||!frames.length||frames.some(f=>!Object.hasOwn(spans,f))||new Set(frames).size!==frames.length||![7,30,90,365].includes(days)||!Number.isSafeInteger(now))throw Error('Khung hoặc khoảng thời gian không hợp lệ');
 const jobs=symbols.flatMap(symbol=>frames.map(frame=>{const span=spans[frame],end=Math.floor(now/span)*span,start=Math.ceil((end-days*86400000)/span)*span,warm=start-150*span;return {symbol,frame,span,start,end,warm,count:(end-warm)/span}}));
 if(jobs.some(j=>j.count>20000)||jobs.reduce((s,j)=>s+j.count,0)>40000)throw Error('Giới hạn 20.000 nến/cặp và 40.000 nến/lượt. Giảm số mã, khung hoặc số ngày.');
 return jobs;
}
export function parseBars(raw,j){
 if(!Array.isArray(raw))throw Error('Binance trả dữ liệu không hợp lệ');
 const a=raw.map(r=>{
  if(!Array.isArray(r)||r.length<11||[0,1,2,3,4,6,7,10].some(i=>r[i]==null||r[i]===''||!Number.isFinite(+r[i])))throw Error('Nến thiếu dữ liệu');
  const [t,o,h,l,c,,,v]=r.map(Number),end=+r[6],buy=+r[10];
  if(!Number.isSafeInteger(t)||t%j.span!==0||end!==t+j.span-1||l<=0||h<Math.max(o,c)||l>Math.min(o,c)||v<0||buy<0||buy>v)throw Error('OHLCV không hợp lệ');
  return {t,o,h,l,c,end,v,buy};
 });
 if(a.length!==j.count||a.some((b,i)=>b.t!==j.warm+i*j.span||b.end>=j.end))throw Error('Thiếu nến lịch sử hoặc mã chưa đủ tuổi; không tự điền dữ liệu');
 return a;
}
export function generateReference(bars,j,bots,rr=2){
 if(!Number.isFinite(rr)||rr<1||rr>5||!Array.isArray(bots)||!bots.length||bots.some(b=>!referenceBots.includes(b)))throw Error('Cấu hình chiến lược không hợp lệ');
 let e9,e20,e12,e26,dea=0,prevE=0,prevM=0,prevB=null;
 const out=[],close=[],tr=[];
 for(let i=0;i<bars.length;i++){
  const b=bars[i],p=b.c,ema=(v,k)=>v===undefined?p:v+(p-v)*2/(k+1);
  e9=ema(e9,9);e20=ema(e20,20);e12=ema(e12,12);e26=ema(e26,26);
  const dif=e12-e26;dea+=(dif-dea)*.2;const e=e9-e20,m=dif-dea;
  close.push(p);if(close.length>20)close.shift();
  tr.push(Math.max(b.h-b.l,i?Math.abs(b.h-bars[i-1].c):0,i?Math.abs(b.l-bars[i-1].c):0));if(tr.length>14)tr.shift();
  let band=null;if(close.length===20){const mean=close.reduce((a,v)=>a+v,0)/20,sd=Math.sqrt(close.reduce((a,v)=>a+(v-mean)**2,0)/20);band={u:mean+2.2*sd,l:mean-2.2*sd};}
  if(i>=150&&b.t>=j.start&&b.end<j.end){
   const cross=(a,z)=>a>0&&z<=0?1:a<0&&z>=0?-1:0;
   const dirs={REF_MACD:cross(m,prevM),REF_EMA:cross(e,prevE),REF_BOLL:band&&prevB?(p>band.u&&bars[i-1].c<=prevB.u?1:p<band.l&&bars[i-1].c>=prevB.l?-1:0):0};
   const atr=tr.reduce((a,v)=>a+v,0)/14;
   for(const bot of bots){const d=dirs[bot];if(!d||!(atr>0))continue;const risk=Math.max(atr, d===1?p-b.l:b.h-p),stop=p-d*risk,target=p+d*risk*rr;if(stop<=0||target<=0)continue;
    out.push({id:[j.symbol,j.frame,bot,b.t].join(':'),bot,symbol:j.symbol,frame:j.frame,side:d===1?'LONG':'SHORT',time:b.end,stop,target,index:i});
   }
  }
  prevE=e;prevM=m;prevB=band;
 }
 return out;
}
export function replayBar(s,bars,cfg){
 const {notional,feeBps,slipBps,latencyMs}=cfg;
 if(![notional,feeBps,slipBps,latencyMs].every(Number.isFinite)||notional<=0||feeBps<0||slipBps<0||slipBps>=10000||latencyMs<0)throw Error('Chi phí không hợp lệ');
 const d=s.side==='LONG'?1:-1,slip=slipBps/10000,fee=feeBps/10000;
 let fill=null,qty=0,entryTime=null;
 const meta={id:s.id,bot:s.bot,symbol:s.symbol,frame:s.frame,side:s.side,signalTime:s.time};
 for(let i=s.index+1;i<bars.length;i++){
  const b=bars[i];
  if(fill===null){if(b.t<=s.time||b.t<s.time+1+latencyMs)continue;fill=b.o*(1+d*slip);if(d*(fill-s.stop)<=0||d*(s.target-fill)<=0)return {...meta,status:'INVALIDATED_BEFORE_ENTRY'};qty=notional/fill;entryTime=b.t;}
  const hitStop=d===1?b.l<=s.stop:b.h>=s.stop,hitTarget=d===1?b.h>=s.target:b.l<=s.target;
  if(!hitStop&&!hitTarget)continue;
  // If the open itself crosses a level, its ordering is known. Otherwise SL first if both touched.
  const gapStop=d*(b.o-s.stop)<=0,gapTarget=d*(b.o-s.target)>=0;
  const reason=gapStop?'SL':gapTarget?'TP':hitStop?'SL':'TP';
  const raw=reason==='SL'?(gapStop?b.o:s.stop):s.target;
  const exitPrice=raw*(1-d*slip),grossPnl=d*(exitPrice-fill)*qty,fees=(fill+exitPrice)*qty*fee;
  return {...meta,status:'CLOSED',reason,entryTime,entryPrice:fill,exitTime:b.end,exitPrice,grossPnl,fees,netPnl:grossPnl-fees,ambiguous:hitStop&&hitTarget&&!gapStop&&!gapTarget,returnOnNotional:(grossPnl-fees)/notional};
 }
 return fill===null?{...meta,status:'UNFILLED'}:{...meta,status:'OPEN',entryTime,entryPrice:fill};
}
export async function runHistory(opts,cfg,fetchPage,progress=()=>{}){
 const jobs=planHistory(opts.symbols,opts.frames,opts.days,opts.now),results=[],coverage=[];
 let total=0;
 for(const j of jobs){
  let raw=[];
  for(let t=j.warm;t<j.end;){
   const limit=Math.min(1000,(j.end-t)/j.span);progress(j.symbol+' '+j.frame+' · '+raw.length+'/'+j.count+' nến');
   const page=await fetchPage({symbol:j.symbol,interval:j.frame,startTime:t,endTime:t+limit*j.span-1,limit});
   if(!Array.isArray(page)||page.length!==limit)throw Error(j.symbol+' '+j.frame+': dữ liệu không đủ ('+(page?.length??0)+'/'+limit+')');
   raw.push(...page);t+=limit*j.span;
  }
  const bars=parseBars(raw,j),signals=generateReference(bars,j,opts.bots,opts.rr);
  if(results.length+signals.length>10000)throw Error('Quá 10.000 tín hiệu; chia nhỏ khoảng thời gian');
  for(const s of signals)results.push(replayBar(s,bars,cfg));
  total+=bars.length;coverage.push({symbol:j.symbol,frame:j.frame,start:j.start,endExclusive:j.end,warmup:150,bars:bars.length,signals:signals.length});
 }
 return {results,groups:summarize(results),signals:results.length,observations:total,coverage,mode:'CLOSED_BAR_REFERENCE',limitations:['REF_MACD/EMA/BOLL là chiến lược tham chiếu nến đóng, không phải thuật toán LIVE gốc BOT 04/05/06.','Vào ở giá mở nến tiếp theo sau độ trễ; nếu TP và SL cùng nến và không rõ thứ tự, ưu tiên SL.','TP/SL cố định theo ATR và RR; không có funding, thanh lý, sổ lệnh, vốn dùng chung; OPEN không tính PnL.','Không phải hiệu suất danh mục hay xác suất thắng tương lai.']};
}
export function historyTests(){
 const assert=(v,m)=>{if(!v)throw Error(m)},cfg={notional:100,feeBps:0,slipBps:0,latencyMs:0},s={index:0,time:59,side:'LONG',stop:95,target:105},b=[{t:0,end:59,o:100,h:100,l:100,c:100},{t:60,end:119,o:100,h:106,l:94,c:103}];
 assert(replayBar(s,b,cfg).reason==='SL','ambiguous stop first');
 assert(replayBar(s,b,{...cfg,latencyMs:1}).status==='UNFILLED','delay');
 assert(replayBar(s,[b[0],{...b[1],o:90,l:89}],cfg).status==='INVALIDATED_BEFORE_ENTRY','gap invalidation');
 assert(replayBar({...s,side:'SHORT',stop:105,target:95},b,cfg).reason==='SL','short ambiguous');
 assert(replayBar(s,[b[0],{...b[1],l:99}],cfg).netPnl===5,'TP');
 assert(planHistory(['BTCUSDT'],['1m'],7,1800000000000)[0].count===10230,'plan');
 let rejected=false;try{planHistory(['BTCUSDT'],['1m'],365,1800000000000)}catch{rejected=true}assert(rejected,'budget');
 rejected=false;try{parseBars([],{count:1,span:60,warm:0,end:60})}catch{rejected=true}assert(rejected,'coverage');
 const j={symbol:'BTCUSDT',frame:'1m',span:60000,start:150*60000,end:190*60000};const bars=Array.from({length:190},(_,i)=>{const c=100+Math.sin(i/3)*5;return {t:i*60000,end:(i+1)*60000-1,o:c,h:c+1,l:c-1,c,v:1,buy:.5}});
 const all=generateReference(bars,j,referenceBots,2),prefix=generateReference(bars.slice(0,170),j,referenceBots,2);
 assert(prefix.length>0&&JSON.stringify(prefix)===JSON.stringify(all.filter(x=>x.index<170)),'no lookahead');
 return '9 history checks passed';
}
