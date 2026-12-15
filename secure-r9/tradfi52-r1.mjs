// BOT09 R1: isolated TradFi 52-week radar. No order execution.
export function tradfi52Engine(){
 const DAY=86400000, WINDOW=364*DAY;
 const valid=n=>Number.isFinite(n)&&n>0;
 const universe=info=>(Array.isArray(info?.symbols)?info.symbols:[]).filter(s=>s.status==='TRADING'&&s.quoteAsset==='USDT'&&['TRADIFI_PERPETUAL','TRADFI_PERPETUAL'].includes(String(s.contractType||'').toUpperCase())&&/^[A-Z0-9_]{2,30}USDT$/.test(s.symbol));
 function sessionMove(open,price,at,now=Date.now()){const day=Math.floor(now/DAY)*DAY;if(!open||open.day!==day||!valid(open.price)||!valid(price)||!Number.isFinite(at)||at<day||!quoteFresh(at,now))return null;return 100*(price/open.price-1);}
 function bounds(rows,now=Date.now()){
  const end=Math.floor(now/DAY)*DAY,start=end-WINDOW,days=new Map();
  for(const r of Array.isArray(rows)?rows:[]){if(!Array.isArray(r))continue;const t=Number(r[0]),h=Number(r[2]),l=Number(r[3]),close=Number(r[4]);if(t>=start&&t<end&&t%DAY===0&&valid(h)&&valid(l)&&valid(close)&&h>=close&&close>=l)days.set(t,{h,l});}
  if(days.size!==364)return {ok:false,count:days.size,start,end};
  for(let t=start;t<end;t+=DAY)if(!days.has(t))return {ok:false,count:days.size,start,end};
  const high=Math.max(...Array.from(days.values(),r=>r.h)),low=Math.min(...Array.from(days.values(),r=>r.l));
  return {ok:true,high,low,count:days.size,start,end};
 }
 function adaptiveBounds(rows,now=Date.now()){
  const end=Math.floor(now/DAY)*DAY,start=end-WINDOW,days=new Map(),conflicts=new Set();
  for(const r of Array.isArray(rows)?rows:[]){
   if(!Array.isArray(r))continue;
   const t=Number(r[0]),o=Number(r[1]),h=Number(r[2]),l=Number(r[3]),c=Number(r[4]);
   if(!Number.isFinite(t)||t<start||t>=end||t%DAY!==0||![o,h,l,c].every(valid)||h<Math.max(o,c)||l>Math.min(o,c))continue;
   const old=days.get(t);if(old&&(old.h!==h||old.l!==l||old.o!==o||old.c!==c))conflicts.add(t);
   days.set(t,{h,l,o,c});
  }
  for(const t of conflicts)days.delete(t);
  const a=[];for(let t=end-DAY;t>=start&&days.has(t);t-=DAY)a.push(days.get(t));
  const count=a.length,windows={};
  const extrema=list=>({high:Math.max(...list.map(r=>r.h)),low:Math.min(...list.map(r=>r.l))});
  for(const n of [7,30,90,180,364])if(count>=n)windows[n]=extrema(a.slice(0,n));
  const d=new Date(end),month=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1);
  const n=Math.min(count,Math.max(0,(end-month)/DAY)),tail=a.slice(0,n);
  return {ok:count>0,count,start:end-count*DAY,end,full52:count===364,partial:count>0&&count<364,watchOnly:count<7,observed:days.size,windows,monthTail:n?{count:n,...extrema(tail)}:null,...(count?extrema(a):{})};
 }
 function listingAge(s,now=Date.now()){
  const t=Number(s?.onboardDate);return Number.isFinite(t)&&t>=Date.UTC(2017,0,1)&&t<=now?Math.floor((now-t)/DAY):null;
 }
 function ageOrder(a,b,now=Date.now()){
  return (listingAge(b,now)??-1)-(listingAge(a,now)??-1)||String(a.symbol).localeCompare(String(b.symbol));
 }
 function eventEnabled(e,cfg){
  return (e==='NEAR HIGH'&&cfg.nearHigh)||(e==='TOUCH HIGH'&&(cfg.touchHigh??cfg.nearHigh))||(e==='NEAR LOW'&&cfg.nearLow)||(e==='TOUCH LOW'&&(cfg.touchLow??cfg.nearLow))||(e==='BREAK HIGH'&&cfg.breakHigh)||(e==='BREAK LOW'&&cfg.breakLow)||((e.startsWith('FALSE')||e.startsWith('REJECT')||e.startsWith('RECOVER'))&&cfg.reject);
 }
 function monthlyRange(rows,daily,listed,now=Date.now()){
  const t=Number(listed),d=new Date(now),month=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1),end=Math.floor(now/DAY)*DAY;
  const monthOf=x=>{const q=new Date(x);return Date.UTC(q.getUTCFullYear(),q.getUTCMonth(),1)};
  const next=x=>{const q=new Date(x);return Date.UTC(q.getUTCFullYear(),q.getUTCMonth()+1,1)};
  if(!Number.isFinite(t)||t<Date.UTC(2017,0,1)||t>now||!Array.isArray(rows))return {ok:false,reason:'Chưa xác minh ngày niêm yết / nến tháng'};
  const start=monthOf(t),map=new Map();let open=null;
  for(const r of rows){if(!Array.isArray(r))continue;const a=Number(r[0]),o=Number(r[1]),h=Number(r[2]),l=Number(r[3]),c=Number(r[4]),z=Number(r[6]);
   if(!Number.isFinite(a)||a<start||a>month||a!==monthOf(a)||![o,h,l,c].every(valid)||h<Math.max(o,c)||l>Math.min(o,c)||z!==next(a)-1)continue;
   if(a===month){open={high:h,low:l,at:now};continue}
   if(map.has(a))return {ok:false,reason:'Nến tháng trùng'};
   map.set(a,{high:h,low:l});
  }
  const values=[];for(let x=start;x<month;x=next(x)){if(!map.has(x))return {ok:false,reason:'Thiếu tháng lịch sử',open};values.push(map.get(x))}
  const from=Math.max(month,Math.floor(t/DAY)*DAY),n=Math.max(0,(end-from)/DAY);
  if(n){if(!daily?.ok||daily.start>from||daily.end!==end||!daily.monthTail||daily.monthTail.count!==n)return {ok:false,reason:'Thiếu ngày tháng hiện tại',open};values.push(daily.monthTail)}
  if(!values.length)return {ok:false,reason:'Chưa có nến đóng',open};
  return {ok:true,high:Math.max(...values.map(x=>x.high)),low:Math.min(...values.map(x=>x.low)),months:map.size,days:n,open,end};
 }
 // All-history verification independent of exchangeInfo.onboardDate.
 function fullHistoryRange(monthly,weekly,daily,now=Date.now()){
  const end=Math.floor(now/DAY)*DAY,monthOf=t=>{const d=new Date(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)},
   nextMonth=t=>{const d=new Date(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)},
   weekOf=t=>Math.floor((t-4*DAY)/(7*DAY))*7*DAY+4*DAY;
  const bad=reason=>({ok:false,reason});
  function parse(rows,bucket,next){
   if(!Array.isArray(rows)||!rows.length)throw Error('Thiếu chuỗi nến');
   const map=new Map();
   for(const r of rows){
    const t=Number(r?.[0]),o=Number(r?.[1]),h=Number(r?.[2]),l=Number(r?.[3]),c=Number(r?.[4]),z=Number(r?.[6]);
    if(!Number.isSafeInteger(t)||t<0||t>now||bucket(t)!==t||z!==next(t)-1||![o,h,l,c].every(valid)||h<Math.max(o,c)||l>Math.min(o,c)||map.has(t))throw Error('Nến không hợp lệ / trùng');
    map.set(t,{t,h,l});
   }
   const a=[...map.values()].sort((a,b)=>a.t-b.t);
   for(let i=1;i<a.length;i++)if(next(a[i-1].t)!==a[i].t)throw Error('Lịch sử bị gián đoạn');
   if(a.at(-1).t!==bucket(now)&&next(a.at(-1).t)!==bucket(now))throw Error('Thiếu nến mới nhất');
   return a;
  }
  const equal=(a,b)=>Math.abs(a-b)<=Math.max(1e-10,Math.max(Math.abs(a),Math.abs(b))*1e-9);
  try{
   const d=parse(daily,t=>Math.floor(t/DAY)*DAY,t=>t+DAY),m=parse(monthly,monthOf,nextMonth),w=parse(weekly,weekOf,t=>t+7*DAY);
   const closed=d.filter(x=>x.t<end),first=d[0].t;
   if(!closed.length||closed.at(-1).t!==end-DAY)return bad('Chưa có D1 đóng mới nhất');
   function verify(series,bucket,next,name){
    if(series[0].t!==bucket(first))throw Error(name+' lệch ngày đầu lịch sử D1');
    const grouped=new Map();
    for(const x of closed){const t=bucket(x.t),g=grouped.get(t);grouped.set(t,{h:Math.max(g?.h??-Infinity,x.h),l:Math.min(g?.l??Infinity,x.l)})}
    const by=new Map(series.map(x=>[x.t,x]));
    for(const [t,g] of grouped){
     if(next(t)>end)continue;
     const x=by.get(t);
     if(!x||!equal(x.h,g.h)||!equal(x.l,g.l))throw Error(name+' lệch HIGH/LOW so D1 '+new Date(t).toISOString().slice(0,10));
    }
    for(const x of series)if(next(x.t)<=end&&!grouped.has(x.t))throw Error(name+' có lịch sử không khớp D1');
   }
   verify(m,monthOf,nextMonth,'MN1');verify(w,weekOf,t=>t+7*DAY,'W1');
   const hi=closed.reduce((a,b)=>b.h>a.h?b:a),lo=closed.reduce((a,b)=>b.l<a.l?b:a),open=d.find(x=>x.t===end);
   return {ok:true,verified:true,high:hi.h,low:lo.l,highAt:hi.t,lowAt:lo.t,first,end,days:closed.length,months:m.filter(x=>nextMonth(x.t)<=end).length,weeks:w.filter(x=>x.t+7*DAY<=end).length,chartHigh:Math.max(hi.h,open?.h??hi.h),chartLow:Math.min(lo.l,open?.l??lo.l),openDay:!!open,at:now};
  }catch(e){return bad(String(e.message||e))}
 }
 function chartStructure(rows,now=Date.now()){
  const a=(Array.isArray(rows)?rows:[]).filter(r=>Array.isArray(r)&&Number(r[6])<now&&Number.isFinite(Number(r[6]))&&[r[1],r[2],r[3],r[4]].every(x=>valid(Number(x)))&&Number(r[2])>=Math.max(Number(r[1]),Number(r[4]))&&Number(r[3])<=Math.min(Number(r[1]),Number(r[4]))).sort((x,y)=>Number(x[0])-Number(y[0]));
  if(a.length<7)return null;
  const hi=[],lo=[];for(let i=2;i<a.length-2;i++){const h=Number(a[i][2]),l=Number(a[i][3]),neighbors=[a[i-2],a[i-1],a[i+1],a[i+2]];
   if(neighbors.every(r=>h>Number(r[2])))hi.push({p:h,t:Number(a[i][0])});
   if(neighbors.every(r=>l<Number(r[3])))lo.push({p:l,t:Number(a[i][0])});
  }
  const h=hi.at(-1),hp=hi.at(-2),l=lo.at(-1),lp=lo.at(-2),last=Number(a.at(-1)[4]),prev=Number(a.at(-2)[4]);
  const trend=h&&hp&&l&&lp?(h.p>hp.p&&l.p>lp.p?'HH/HL · TĂNG':h.p<hp.p&&l.p<lp.p?'LH/LL · GIẢM':'HỖN HỢP'):'Chưa đủ swing';
  const event=h&&prev<=h.p&&last>h.p?'Đóng vượt swing high':l&&prev>=l.p&&last<l.p?'Đóng dưới swing low':'';
  return {trend,high:h?.p??null,low:l?.p??null,event,at:Number(a.at(-1)[6])};
 }
 function extremeRange(b,mo,mode='history'){
  if(b?.source!=='Binance Futures'||!b.ok)return {ok:false,source:'Binance Futures',count:b?.count||0,reason:'Chưa có lịch sử Futures hợp lệ'};
  if(mode==='history'){
   if(mo?.ok&&mo.verified)return {...b,high:mo.high,low:mo.low,monthly:true,verified:true,scope:'history',watchOnly:mo.days<7,historyFirst:mo.first,historyDays:mo.days};
   return {...b,ok:false,high:undefined,low:undefined,scope:'history',provisional:true,reason:mo?.reason||'Chờ xác minh toàn biểu đồ'};
  }
  const n=Number(mode),w=b.windows?.[n];
  if(![7,30,90,180,364].includes(n)||!w)return {...b,ok:false,scope:mode,high:undefined,low:undefined,reason:'Chưa đủ '+mode+' ngày Futures'};
  return {...b,...w,scope:mode,monthly:false,provisional:false};
 }
 function extremeEvents(price,b,threshold){
  const q=liveClassify(price,b,threshold);return q?.events||[];
 }
 function nativeHit(r,contracts,selected=()=>true,now=Date.now()){
  return r?.b?.source==='Binance Futures'&&!r.liveRef&&futuresHit(r,contracts,selected,now);
 }
 function eventLabel(e){return ({'NEAR HIGH':'GẦN ĐỈNH','TOUCH HIGH':'CHẠM ĐỈNH','BREAK HIGH':'PHÁ ĐỈNH','NEAR LOW':'GẦN ĐÁY','TOUCH LOW':'CHẠM ĐÁY','BREAK LOW':'THỦNG ĐÁY','FALSE BREAK HIGH':'PHÁ ĐỈNH GIẢ','FALSE BREAK LOW':'THỦNG ĐÁY GIẢ','RECOVER LOW':'LẤY LẠI ĐÁY','RECOVER HIGH':'TRỞ LẠI DƯỚI ĐỈNH','REJECT HIGH':'TỪ CHỐI ĐỈNH','REJECT LOW':'TỪ CHỐI ĐÁY'})[e]||e}
 function priorityOrder(items,hit=()=>false,last=()=>0){
  return items.slice().sort((a,b)=>Number(hit(b))-Number(hit(a))||(last(a)||0)-(last(b)||0));
 }
 function analysisKey(b,tf){
  return [b?.scope,b?.source,b?.high,b?.low,tf].join('|');
 }
 function analysisFresh(c,b,tf,now=Date.now()){
  return !!c&&c.key===analysisKey(b,tf)&&Number.isFinite(c.at)&&c.at<=now&&now-c.at<90000;
 }
 function zoneStage(z,price,b,now=Date.now(),period=900000){
  if(!z?.fresh||!Number.isFinite(z.at)||z.at>now||now-z.at>2*period||!valid(price)||z.level!==(z.side==='LOW'?b?.low:b?.high))return 'CHƯA ĐỦ XÁC NHẬN';
  const inside=z.side==='LOW'?price>=z.level:price<=z.level;
  if(!inside)return z.continuation?'TIẾP DIỄN QUA MỐC':'VƯỢT MỐC LIVE · CHỜ XÁC NHẬN';
  if(z.confirmed)return 'PHỤC HỒI / TỪ CHỐI ĐƯỢC CỦNG CỐ';
  if(z.sweep||z.reclaimed)return 'PHÁ GIẢ / LẤY LẠI MỐC';
  if(z.absorption)return 'DẤU HIỆU HẤP THỤ';
  return 'TIẾP CẬN · CHƯA XÁC NHẬN ĐẢO CHIỀU';
 }
 function extremeColor(events){
  if(events.includes('BREAK LOW'))return 'breaklow';
  if(events.includes('BREAK HIGH'))return 'breakhigh';
  if(events.some(e=>e.endsWith('HIGH')))return 'high';
  if(events.some(e=>e.endsWith('LOW')))return 'low';
  return '';
 }
 function rangeLabel(b){
  if(!b?.ok)return b?.reason||'Chưa có mốc hợp lệ';
  if(b.scope&&b.scope!=='history')return 'Futures '+(b.scope==='364'?'52W (364 ngày)':b.scope+' ngày');
  if(b.provisional)return 'Chờ xác minh toàn biểu đồ MN1/W1/D1';
  if(b.source==='Binance Futures'&&b.monthly)return 'ATH/ATL toàn lịch sử MN1 + W1 + D1 (đến hết hôm qua UTC)';
  if(b.source==='Binance Futures'&&b.partial)return 'Futures '+b.count+' ngày (không phải 52W)';
  if(b.source==='Binance Futures')return 'Futures 52W (364 ngày)';
  return b.source==='Binance Index (tham chiếu)'?'52W Binance Index (tham chiếu)':'52W tham chiếu tài sản gốc';
 }
 function classify(price,b,threshold=3,reaction=[]){
  if(!valid(price)||!b?.ok||!valid(b.high)||!valid(b.low)||b.high<b.low||!(threshold>0&&threshold<=10))return null;
  const dh=100*(b.high-price)/b.high,dl=100*(price-b.low)/b.low,events=[];
  if(price>b.high)events.push('BREAK HIGH');else if(dh<=threshold)events.push('NEAR HIGH');
  if(price<b.low)events.push('BREAK LOW');else if(dl<=threshold)events.push('NEAR LOW');
  const r=Array.isArray(reaction)?reaction.at(-1):null;
  if(r&&[r[1],r[2],r[3],r[4]].every(x=>valid(Number(x)))){
   const o=Number(r[1]),h=Number(r[2]),l=Number(r[3]),c=Number(r[4]);
   if(h>=b.high&&o<=b.high&&c<b.high&&price<b.high&&dh<=threshold)events.push(h>b.high?'FALSE BREAK HIGH':'REJECT HIGH');
   if(l<=b.low&&o>=b.low&&c>b.low&&price>b.low&&dl<=threshold)events.push(l<b.low?'FALSE BREAK LOW':'REJECT LOW');
  }
  return {dh,dl,events};
 }
 function flow(rows){
  if(!Array.isArray(rows)||!rows.length)return null;
  const q=rows.map(r=>[Number(r[5]),Number(r[9])]).filter(([v,t])=>Number.isFinite(v)&&Number.isFinite(t)&&v>=0&&t>=0&&t<=v);
  if(q.length!==rows.length)return null;const v=q.reduce((a,r)=>a+r[0],0),buy=q.reduce((a,r)=>a+r[1],0);
  return v>0?100*(2*buy-v)/v:null;
 }
 function quoteFresh(t,now=Date.now()){return Number.isFinite(t)&&t<=now+10000&&now-t<=120000}
 function referenceCheck(ref,indexRows){
  if(!ref?.ok||!ref.official||!Array.isArray(ref.recent)||!Array.isArray(indexRows))return {ok:false,reason:'Chưa đối chiếu tài sản'};
  const daily=new Map(indexRows.filter(r=>Array.isArray(r)&&valid(Number(r[4]))).map(r=>[new Date(Number(r[0])).toISOString().slice(0,10),Number(r[4])]));
  const dif=ref.recent.filter(r=>valid(r.close)&&daily.has(r.date)).map(r=>Math.abs(daily.get(r.date)/r.close-1)*100).sort((a,b)=>a-b);
  if(dif.length<3||dif[Math.floor(dif.length/2)]>1.5||dif.at(-1)>4)return {ok:false,reason:'Chưa khớp thang giá lịch sử',count:dif.length};
  return {ok:true,count:dif.length,median:dif[Math.floor(dif.length/2)],max:dif.at(-1)};
 }
 function crossGate(ref,s,check,price,at,index,now=Date.now()){
  if(!ref?.ok||!ref.official||s?.baseAsset!==ref.underlying||s?.quoteAsset!=='USDT'||s?.symbol!==ref.underlying+'USDT'||!check?.ok)return {ok:false,reason:check?.reason||'Chưa xác minh cùng tài sản'};
  if(!quoteFresh(at,now)||!quoteFresh(Number(index?.time),now)||!valid(price)||!valid(Number(index?.indexPrice)))return {ok:false,reason:'Giá Futures/index chưa đủ mới'};
  if(!Number.isFinite(Date.parse(ref.asOf+'T00:00:00Z'))||now-Date.parse(ref.asOf+'T00:00:00Z')>6*DAY)return {ok:false,reason:'Lịch sử gốc đã cũ'};
  const basis=100*(price/Number(index.indexPrice)-1);
  if(Math.abs(basis)>1)return {ok:false,reason:'Chênh Futures/index > 1%',basis};
  return {ok:true,basis};
 }
 function liveClassify(price,b,threshold,closed=[],previous=null){
  const q=classify(price,b,threshold,closed);if(!q)return null;
  let events=q.events.slice();
  if(events.includes('NEAR HIGH')&&q.dh<=0.05)events=events.filter(x=>x!=='NEAR HIGH').concat('TOUCH HIGH');
  if(events.includes('NEAR LOW')&&q.dl<=0.05)events=events.filter(x=>x!=='NEAR LOW').concat('TOUCH LOW');
  if(valid(previous)&&previous<b.low&&price>=b.low&&q.dl<=threshold)events.push('RECOVER LOW');
  if(valid(previous)&&previous>b.high&&price<=b.high&&q.dh<=threshold)events.push('RECOVER HIGH');
  // One state per side, prioritize reaction over touch/near.
  const rank=e=>e.startsWith('RECOVER')?5:e.startsWith('FALSE')?4:e.startsWith('REJECT')?3:e.startsWith('BREAK')?2:e.startsWith('TOUCH')?1:0;
  events=['HIGH','LOW'].flatMap(side=>events.filter(e=>e.endsWith(side)).sort((a,b)=>rank(b)-rank(a)).slice(0,1));
  return {...q,events};
 }
 function oiChange(rows,now=Date.now(),period=300000){
  if(!Array.isArray(rows))return null;
  const a=rows.map(x=>({t:Number(x.timestamp),v:Number(x.sumOpenInterest)})).filter(x=>valid(x.v)&&Number.isFinite(x.t)&&x.t<=now).sort((a,b)=>a.t-b.t);
  const last=a.at(-1),prev=a.at(-2);if(!last||!prev||last.t-prev.t!==period||now-last.t>2*period)return null;
  return 100*(last.v/prev.v-1);
 }
 function stockSnapshot(message,now=Date.now()){
  const msg=message?.data??message;if(msg?.e!=='price'||!Array.isArray(msg.rates))return null;
  const map=new Map();
  for(const r of msg.rates){
   const sym=String(r.s||''),price=Number(r.p),t=r.t==null?null:Number(r.t),phase=String(r.mp||'');
   if(!/^[A-Z][A-Z0-9.]{0,14}$/.test(sym)||r.ac&&r.ac!=='EQ_'+sym||!valid(price)||!['C','ON','PRE','O','POST'].includes(phase)||t!==null&&(!Number.isFinite(t)||t>now+10000||t<=0))continue;
   map.set(sym,{symbol:sym,price,t,phase,lrc:valid(Number(r.lrc))?Number(r.lrc):null,received:now});
  }return map;
 }
 function stockRadar(ref,contract,stock,threshold,now=Date.now()){
  if(!ref?.ok||!stock||!contract||ref.underlying!==stock.symbol||contract.baseAsset!==stock.symbol||contract.symbol!==stock.symbol+'USDT'||contract.quoteAsset!=='USDT')return null;
  const d=Date.parse(ref.asOf+'T00:00:00Z');
  if(!Number.isFinite(d)||d>now||now-d>6*DAY||!quoteFresh(stock.t,now)||now-stock.received>15000||stock.phase==='C')return null;
  // Recent completed RTH close cross-check where available, otherwise do not classify.
  // During POST the provider may have advanced lrc to today's close, so conservatively withhold if inconsistent.
  if(!valid(stock.lrc)||!valid(ref.price)||Math.abs(stock.lrc/ref.price-1)>0.015)return null;
  const q=liveClassify(stock.price,ref,threshold);return q?{...q,price:stock.price,phase:stock.phase,time:stock.t,source:'Binance Stocks / Twelve Data'}:null;
 }
 function mergeStocks(prior,patch,now=Date.now()){
  const out=new Map(prior);for(const [k,v] of patch){const old=out.get(k);if(old&&Number.isFinite(old.t)&&Number.isFinite(v.t)&&v.t<old.t)continue;out.set(k,v)}
  for(const [k,v] of out)if(now-v.received>120000)out.delete(k);return out;
 }
 function sideRank(r,side,selected=()=>true){
  const d=side==='HIGH'?'dh':'dl',dist=[];
  if(!r.error&&r.events?.some(e=>e.endsWith(side)&&selected(e))&&Number.isFinite(r[d]))dist.push(Math.abs(r[d]));
  if(r.stockHit?.events?.some(e=>e.endsWith(side)&&selected(e))&&Number.isFinite(r.stockHit[d]))dist.push(Math.abs(r.stockHit[d]));
  return dist.length?Math.min(...dist):Infinity;
 }
 function reactionSummary(rows,now=Date.now()){
  const closed=(Array.isArray(rows)?rows:[]).filter(r=>Array.isArray(r)&&Number(r[6])<now&&[r[1],r[2],r[3],r[4]].every(v=>valid(Number(v)))).sort((a,b)=>a[0]-b[0]);
  const last=closed.at(-1),prior=closed.slice(-21,-1);if(!last||prior.length<5)return null;
  const avg=prior.reduce((s,r)=>s+Number(r[5]),0)/prior.length;
  return {direction:Number(last[4])>Number(last[1])?'TĂNG':Number(last[4])<Number(last[1])?'GIẢM':'NGANG',change:100*(Number(last[4])/Number(last[1])-1),cvd:flow(closed.slice(-20)),vol:avg>0?Number(last[5])/avg:null,at:Number(last[6])};
 }
 function futuresHit(r,contracts,selected=()=>true,now=Date.now()){
  return contracts.has(r?.sym)&&!r.error&&r.b?.ok&&!r.b.watchOnly&&!r.reference&&(r.b.source==='Binance Futures'||r.liveRef===true)&&quoteFresh(r.quoteAt,now)&&Array.isArray(r.events)&&r.events.some(selected);
 }
 function futuresRank(r,side,contracts,selected=()=>true,now=Date.now()){
  const d=side==='HIGH'?'dh':'dl';
  return futuresHit(r,contracts,selected,now)&&r.events.some(e=>e.endsWith(side)&&selected(e))&&Number.isFinite(r[d])?Math.abs(r[d]):Infinity;
 }
 function focusStocks(snapshot,contracts){
  const allowed=new Set([...contracts.values()].filter(s=>s.symbol===s.baseAsset+'USDT').map(s=>s.baseAsset));
  return new Map([...snapshot].filter(([k])=>allowed.has(k)));
 }
 function smartReaction(frames,now=Date.now()){
  const periods={'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000},weights={'1m':1,'5m':1,'15m':2,'1h':3,'4h':3};
  let total=0,up=0,down=0,count=0;
  for(const [tf,w] of Object.entries(weights)){
   const f=frames?.[tf];if(!f||!Number.isFinite(f.change)||!Number.isFinite(f.cvd)||!Number.isFinite(f.vol)||f.vol<=0||!Number.isFinite(f.at)||f.at>now||now-f.at>2*periods[tf])continue;
   count++;total+=w;
   const direction=f.change>0&&f.cvd>=2?1:f.change<0&&f.cvd<=-2?-1:0,vote=w*Math.min(1,f.vol/1.5);
   if(direction>0)up+=vote;else if(direction<0)down+=vote;
  }
  if(count<3)return {ok:false,count};
  const net=up-down,score=Math.round(100*Math.abs(net)/10);
  return {ok:true,count,score,bias:score<20?'CHƯA HỘI TỤ':net>0?'ÁP LỰC MUA':'ÁP LỰC BÁN',coverage:Math.round(total*10)};
 }
 function zoneReaction(rows,b,side,price,threshold,period,now=Date.now()){
  if(!b?.ok||!valid(price)||!valid(period)||!['HIGH','LOW'].includes(side))return null;
  const low=side==='LOW',level=low?b.low:b.high;if(!valid(level))return null;
  const direction=low?1:-1,offset=v=>direction*(v/level-1)*100,dist=offset(price);
  if(dist>threshold)return null;
  const byTime=new Map();
  for(const r of Array.isArray(rows)?rows:[]){
   if(!Array.isArray(r))continue;const t=Number(r[6]),o=Number(r[1]),h=Number(r[2]),l=Number(r[3]),c=Number(r[4]),v=Number(r[5]),buy=Number(r[9]);
   if(!Number.isFinite(t)||t>=now||![o,h,l,c].every(valid)||h<Math.max(o,c)||l>Math.min(o,c)||!Number.isFinite(v)||v<0||!Number.isFinite(buy)||buy<0||buy>v)continue;
   byTime.set(t,{t,o,h,l,c,v,buy});
  }
  const a=[...byTime.values()].sort((x,y)=>x.t-y.t).slice(-20),last=a.at(-1),prev=a.at(-2);
  const base={side,level,stage:dist<0?'VƯỢT MỐC LIVE':dist<=0.05?'CHẠM VÙNG':'TIẾP CẬN',fresh:false,at:last?.t??null};
  if(a.length<10||!last||now-last.t>2*period||a.some((r,i)=>i&&r.t-a[i-1].t!==period))return base;
  const avg=a.slice(0,-1).reduce((s,r)=>s+r.v,0)/(a.length-1),vol=avg>0?last.v/avg:null,imb=last.v>0?100*(2*last.buy-last.v)/last.v:null;
  const inside=r=>offset(r.c)>=0,outside=r=>offset(r.c)<0;
  const wick=r=>offset(low?r.l:r.h),body=last.h-last.l,closePos=body>0?(low?(last.c-last.l):(last.h-last.c))/body:0;
  const crossed=wick(last)<0&&offset(last.o)>=0&&inside(last),reclaimed=outside(prev)&&inside(last);
  const twoOutside=outside(prev)&&outside(last)&&dist<0;
  const prevSweep=wick(prev)<0&&inside(prev)&&offset(prev.o)>=0;
  const confirms=inside(last)&&dist>=0&&(prevSweep||outside(a.at(-3))&&inside(prev))&&direction*(last.c-prev.c)>0&&imb!==null&&direction*imb>=5&&vol!==null&&vol>=1;
  const absorption=wick(last)<=0.15&&inside(last)&&dist>=0&&closePos>=0.65&&imb!==null&&direction*imb<=-10&&vol!==null&&vol>=1.2;
  const block=x=>{const volume=x.reduce((s,r)=>s+r.v,0);return {ext:low?Math.min(...x.map(r=>r.l)):Math.max(...x.map(r=>r.h)),delta:volume>0?100*x.reduce((s,r)=>s+2*r.buy-r.v,0)/volume:null}};
  const old=block(a.slice(-10,-5)),recent=block(a.slice(-5));
  const divergence=old.delta!==null&&recent.delta!==null&&direction*(recent.ext-old.ext)<0&&direction*(recent.delta-old.delta)>=8;
  let stage=base.stage;
  if(twoOutside)stage='TIẾP DIỄN QUA MỐC (2 NẾN)';
  else if(dist<0)stage='VƯỢT MỐC LIVE · CHỜ NẾN';
  else if(confirms)stage='PHẢN ỨNG ĐƯỢC CỦNG CỐ';
  else if(crossed||reclaimed)stage='RÚT RÂU / LẤY LẠI MỐC';
  else if(absorption)stage='DẤU HIỆU HẤP THỤ';
  return {...base,stage,fresh:true,at:last.t,vol,imb,absorption,divergence,sweep:crossed,reclaimed,confirmed:confirms,continuation:twoOutside};
 }
 function relayGate09(){
  let verified='',blocked='',next=0,revision=0,busy=false;
  return {
   reset(){verified='';blocked='';revision++},
   ready(key,now=Date.now()){return !!key&&verified===key&&now>=next&&!busy},
   begin(key,manual=false,now=Date.now()){
    if(!key||busy||now<next||(!manual&&blocked===key))return null;
    busy=true;return {key,revision};
   },
   success(ticket){if(ticket.revision===revision){verified=ticket.key;blocked=''}},
   fail(ticket,status,now=Date.now()){
    if(status===429)next=Math.max(next,now+60000);
    else if(status!==401&&status!==403&&status!==503)next=Math.max(next,now+15000);
    if(ticket.revision!==revision)return;
    verified='';
    if([401,403,503].includes(status))blocked=ticket.key;
   },
   finish(){busy=false},
   delay(now=Date.now()){return Math.max(0,Math.ceil((next-now)/1000))}
  };
 }
 function relayKey09(value){const k=typeof value==='string'?value.trim().toLowerCase():'';return /^[a-f0-9]{64}$/i.test(k)?k:''}
 function scenario09(r,event,frames,structures,tf,now=Date.now()){
  const wait=reason=>({side:'WAIT',reason}),periods={'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000,'1w':604800000},ms=periods[tf];
  if(!r?.b?.ok||r.b.provisional||r.b.watchOnly||r.error||r.reference||r.liveRef||r.b.source!=='Binance Futures'||!quoteFresh(r.quoteAt,now)||!valid(r.price)||!ms)return wait('Chưa đủ dữ liệu Futures mới');
  if(!r.analysisReady||r.reactionTf!==tf||!Number.isFinite(r.reactionAt)||r.reactionAt>now||now-r.reactionAt>90000)return wait('Chờ phân tích phản ứng');
  const side=event.endsWith('LOW')?'LOW':event.endsWith('HIGH')?'HIGH':null;
  if(!side)return wait('Chưa có vùng giá');
  const level=side==='LOW'?r.b.low:r.b.high,z=(r.zones||[]).find(x=>x.side===side&&x.tf===tf&&x.level===level&&x.fresh&&Number.isFinite(x.at)&&x.at<=now&&now-x.at<=2*ms);
  if(!z||!valid(level))return wait('Chưa đủ nến phản ứng');
  const outside=side==='LOW'?r.price<level:r.price>level;
  const dir=outside?(side==='HIGH'?1:-1):(side==='LOW'?1:-1);
  if(outside&&!z.continuation)return wait('Vượt mốc LIVE, chờ xác nhận');
  if(!outside&&!(z.confirmed||z.sweep||z.reclaimed))return wait('Chưa có phản ứng rõ tại mốc');
  if(!Number.isFinite(r.cvd)||dir*r.cvd<5||!Number.isFinite(r.volRatio)||r.volRatio<1)return wait('CVD/Volume chưa xác nhận');
  const smart=smartReaction(frames,now);
  if(!smart.ok||smart.score<20||smart.bias!==(dir>0?'ÁP LỰC MUA':'ÁP LỰC BÁN'))return wait('Đa khung chưa đồng thuận');
  const active=Object.entries({...structures,'1d':r.native?.structure||structures?.['1d']}).filter(([k,x])=>x&&Number.isFinite(x.at)&&x.at<=now&&periods[k]&&now-x.at<=2*periods[k]&&['1h','4h','1d'].includes(k)).map(([,x])=>x);
  if(!active.length)return wait('Chưa có cấu trúc H1/H4/D1 mới');
  const bias=x=>x.event==='Đóng vượt swing high'?1:x.event==='Đóng dưới swing low'?-1:x.trend?.startsWith('HH/HL')?1:x.trend?.startsWith('LH/LL')?-1:0;
  const votes=active.map(bias);
  if(!votes.some(x=>x===dir)||votes.some(x=>x===-dir))return wait('Cấu trúc giá chưa đồng thuận');
  return {side:dir>0?'LONG':'SHORT',reason:outside?'Hai nến qua mốc, dòng tiền và cấu trúc đồng thuận':'Phản ứng lấy lại/từ chối mốc, dòng tiền và cấu trúc đồng thuận'};
 }
 function telegramText09(r,event,scenario,tf,frames,now=Date.now()){
  const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(8)).toString():'—',pct=n=>Number.isFinite(n)?(n>0?'+':'')+n.toFixed(2)+'%':'—';
  const q=classify(r.price,r.b,2),smart=smartReaction(frames,now),ath=r.b?.scope==='history';
  const distance=(n,side)=>Number.isFinite(n)?(n<0?(side==='HIGH'?'Vượt đỉnh: ':'Thủng đáy: '):'Cách '+(side==='HIGH'?'đỉnh: ':'đáy: '))+Math.abs(n).toFixed(2)+'%':'Khoảng cách: —';
  const tag=scenario.side==='LONG'?'🟢 LONG':scenario.side==='SHORT'?'🔴 SHORT':'🟡 CHỜ';
  return r.sym+' · BOT 09 · ATH/ATL\n'+event+'\n'+eventLabel(event)+'\n'+(ath?'ATH/ATL toàn biểu đồ':rangeLabel(r.b))+
    '\n🔴 Đỉnh: '+fmt(r.b.high)+'\n🟢 Đáy: '+fmt(r.b.low)+'\n🟡 Giá hiện tại: '+fmt(r.price)+
    '\n'+distance(q?.dh,'HIGH')+'\n'+distance(q?.dl,'LOW')+
    '\nCVD '+tf+': '+pct(r.cvd)+' · Vol x'+fmt(r.volRatio)+'\nOI '+(r.oiPeriod||'')+': '+pct(r.oi)+
    '\nHội tụ: '+(smart.ok?smart.bias+' '+smart.score+'/100':'chưa đủ dữ liệu')+
    '\nKỊCH BẢN: '+tag+'\n'+scenario.reason+'\nTheo dõi, không phải lệnh.';
 }
 function alertId09(baseId,scenario,seen,now=Date.now()){
  const sent=id=>Number.isFinite(seen[id])&&now-seen[id]<86400000;
  if(scenario.side==='LONG'||scenario.side==='SHORT'){
   const id=baseId+':'+scenario.side;return sent(id)?null:id;
  }
  return sent(baseId)||sent(baseId+':LONG')||sent(baseId+':SHORT')?null:baseId;
 }
 function zoneOpinion(r,frames,tf,now=Date.now(),threshold=3){
  if(!r?.b?.ok)return 'Chưa có lịch sử hợp lệ để xác định đỉnh/đáy.';
  if(r.b.watchOnly)return 'Lịch sử dưới 7 ngày: chỉ theo dõi, không phát tín hiệu.';
  if(r.reference||r.error||!quoteFresh(r.quoteAt,now)||!(r.liveRef||r.b?.source==='Binance Futures'))return 'Chưa có giá Futures đủ điều kiện đối chiếu mốc.';
  const smart=smartReaction(frames,now),periods={'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000};
  const zones=(r.zones||[]).filter(z=>z.tf===tf&&z.fresh&&now-z.at<=2*periods[tf]&&now-z.at>=0&&z.level===(z.side==='LOW'?r.b.low:r.b.high)&&(z.side==='LOW'?r.dl:r.dh)<=threshold);
  const out=zones.map(z=>{
   const low=z.side==='LOW',opp=smart.ok&&smart.score>=20&&smart.bias===(low?'ÁP LỰC BÁN':'ÁP LỰC MUA');
   const notes=[(low?'ĐÁY: ':'ĐỈNH: ')+zoneStage(z,r.price,r.b,now,periods[tf])];
   if(z.divergence)notes.push('phân kỳ giá / delta ước tính');
   if(z.absorption)notes.push('dấu hiệu hấp thụ, chưa chứng minh dòng lệnh thụ động');
   if(opp)notes.push('đa khung vẫn áp lực '+(low?'bán':'mua'));
   if(z.continuation)notes.push('chưa lấy lại mốc');
   else if(z.confirmed&&!opp)notes.push('có phản ứng theo nến, chưa xác nhận đảo chiều xu hướng');
   else notes.push('chưa xác nhận đảo chiều');
   return notes.join(' · ');
  });
  if(!out.length)out.push((r.events||[]).length?'Đang theo dõi '+rangeLabel(r.b)+'; chưa đủ nến phản ứng mới.':'Ngoài vùng lọc '+rangeLabel(r.b)+'.');
  if(Number.isFinite(r.oi)&&r.reactionTf===tf)out.push('OI '+(r.oi>0?'tăng':r.oi<0?'giảm':'không đổi')+' '+Math.abs(r.oi).toFixed(2)+'%; không tự xác định chiều vị thế.');
  return out.join('\n');
 }
 return {DAY,WINDOW,universe,sessionMove,bounds,classify,flow,quoteFresh,referenceCheck,crossGate,liveClassify,oiChange,stockSnapshot,stockRadar,mergeStocks,sideRank,reactionSummary,futuresHit,futuresRank,focusStocks,smartReaction,zoneReaction,zoneOpinion,adaptiveBounds,rangeLabel,listingAge,ageOrder,eventEnabled,monthlyRange,chartStructure,extremeRange,extremeEvents,nativeHit,eventLabel,extremeColor,priorityOrder,analysisKey,analysisFresh,zoneStage,fullHistoryRange,relayKey09,scenario09,telegramText09,alertId09,relayGate09};
}
export function bot09Browser(engine){
 'use strict';
 const E=engine(), STORE='vrBot09TradFi52R1', SEEN=STORE+'Seen', KEYSTORE=STORE+'Relay09Remember', API='https://fapi.binance.com';
 const defaults={threshold:2,nearHigh:true,nearLow:true,touchHigh:true,touchLow:true,scope:'history',extremeVersion:3,breakout:true,breakHigh:true,breakLow:true,sort:'age',monthly:true,reject:true,tf:'1h',telegram:false,view:'hits',liveRef:true,stockFeed:true,stockTelegram:false,mtf:true,sessionUp:false,sessionDown:false,sessionThreshold:20};
 let cfg={...defaults},seen={};try{cfg={...cfg,...JSON.parse(localStorage.getItem(STORE)||'{}')};seen=JSON.parse(localStorage.getItem(SEEN)||'{}')||{}}catch{}
 try{const old=JSON.parse(localStorage.getItem(STORE)||'{}');if(typeof old.breakHigh!=='boolean')cfg.breakHigh=old.breakout!==false;if(typeof old.breakLow!=='boolean')cfg.breakLow=old.breakout!==false}catch{}
 try{const old=JSON.parse(localStorage.getItem(STORE)||'{}');if(old.extremeVersion!==3){cfg.view='hits';cfg.touchHigh=old.nearHigh!==false;cfg.touchLow=old.nearLow!==false;cfg.sort='age';cfg.scope='history'}}catch{}
 if(cfg.athVersion!==1){cfg.scope='history';cfg.view='hits';cfg.athVersion=1}if(cfg.telegramVersion!==1){cfg.telegram=false;cfg.telegramVersion=1}cfg.extremeVersion=3;cfg.stockTelegram=false;cfg.liveRef=false;cfg.monthly=true;if(!['history','364','180','90','30','7'].includes(cfg.scope))cfg.scope='history';if(cfg.view==='stock')cfg.view='hits';
 if(![0.5,1,2,3,5,10].includes(Number(cfg.threshold)))cfg.threshold=3;
 if(!['1m','5m','15m','1h','4h','1d'].includes(cfg.tf))cfg.tf='1h';
 if(!['age','new','signal'].includes(cfg.sort))cfg.sort='age';
 const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(cfg));localStorage.setItem(SEEN,JSON.stringify(seen))}catch{}};
 const root=document.createElement('details');root.id='vrBot09TradFi52';
 root.innerHTML='<summary>BOT 09 · R3.4.2 TELEGRAM FIX <span data-status>OFF</span></summary><div class="b09controls"><button type="button" data-run>BẬT QUÉT</button><button type="button" data-once>QUÉT 1 LƯỢT</button><button type="button" data-session-up>🟢 TĂNG ≥20%</button><button type="button" data-session-down>🔴 GIẢM ≥20%</button><label>Biến động phiên <select data-session-th><option>5</option><option>10</option><option>15</option><option>20</option><option>30</option><option>50</option></select>%</label><label>Ngưỡng <select data-th><option>0.5</option><option>1</option><option>2</option><option>3</option><option>5</option><option>10</option></select>%</label><label>Phản ứng <select data-tf><option>1m</option><option>5m</option><option>15m</option><option>1h</option><option>4h</option><option>1d</option></select></label><label><input type="checkbox" data-nearhigh> Gần đỉnh</label><label><input type="checkbox" data-nearlow> Gần đáy</label><label><input type="checkbox" data-touchhigh> Chạm đỉnh</label><label><input type="checkbox" data-touchlow> Chạm đáy</label><label><input type="checkbox" data-breakhigh> Phá đỉnh</label><label><input type="checkbox" data-breaklow> Thủng đáy</label><button type="button" data-group="low">NHÓM ĐÁY</button><button type="button" data-group="high">NHÓM ĐỈNH</button><button type="button" data-group="all">CẢ HAI</button><label>Mốc <select data-scope><option value="history">ATH/ATL toàn biểu đồ</option><option value="364">52 tuần</option><option value="180">180 ngày</option><option value="90">90 ngày</option><option value="30">30 ngày</option><option value="7">7 ngày</option></select></label><label><input type="checkbox" data-reject> Hiện phản ứng/phá giả</label><label><input type="checkbox" data-stockfeed> Giá CP đối chiếu</label><label><input type="checkbox" data-mtf> Đa khung</label><label><input type="checkbox" data-telegram> Telegram riêng BOT09</label><button type="button" data-tgtest>KIỂM TRA CẤU HÌNH</button><button type="button" data-tgsend>GỬI TIN THỬ 09</button><label>Relay Key 09<input data-key type="password" autocomplete="off" maxlength="64" placeholder="64 ký tự"></label><label><input type="checkbox" data-keyremember> Ghi nhớ Key trên thiết bị này</label><button type="button" data-keysave>LƯU KHÓA</button><button type="button" data-keyclear>XÓA KHÓA</button><p data-keystatus>Chỉ lưu trên thiết bị tin cậy; không mã hóa trong trình duyệt.</p></div><p data-info>Chỉ Futures: gần/chạm/vượt cực trị; dưới 7 ngày chỉ theo dõi. Chỉ lọc ATH/ATL đã đối chiếu MN1/W1/D1. Không dùng ngày onboardDate để cắt lịch sử.</p><p data-tg></p><div class="b09controls"><label>Kết quả <select data-view><option value="hits">Chỉ vùng cực trị</option><option value="low">Nhóm đáy</option><option value="high">Nhóm đỉnh</option><option value="touchlow">Chỉ chạm đáy</option><option value="touchhigh">Chỉ chạm đỉnh</option><option value="breakhigh">Chỉ phá đỉnh</option><option value="breaklow">Chỉ thủng đáy</option><option value="valid">Đủ 52W</option><option value="partial">Futures dưới 52W</option><option value="reference">Chờ xác minh LIVE</option><option value="all">Tất cả</option></select></label><label>Sắp xếp <select data-sort><option value="age">Niêm yết lâu → mới</option><option value="new">Niêm yết mới → lâu</option><option value="signal">Ưu tiên tín hiệu</option></select></label><button type="button" data-ext>NẠP LỊCH SỬ GỐC</button></div><p data-stockstatus>Binance Stocks: chưa chạy</p><p data-source>Đang kiểm tra nguồn ngoài</p><section data-session-panel hidden><strong>BIẾN ĐỘNG PHIÊN D1 UTC · FUTURES</strong><small data-session-info style="display:block"></small><div data-session-list class="b09scroll" style="white-space:pre-wrap;min-height:0"></div></section><div data-sides><details open class="b09section"><summary data-lowtitle>GẦN ĐÁY</summary><div class="b09scroll" data-low></div></details><details open class="b09section"><summary data-hightitle>GẦN ĐỈNH</summary><div class="b09scroll" data-high></div></details></div><div class="b09scroll" data-body></div>';
 const $=s=>root.querySelector(s),status=$('[data-status]'),body=$('[data-body]'),info=$('[data-info]'),tg=$('[data-tg]'),run=$('[data-run]');
 const keyInput=$('[data-key]'),remember=$('[data-keyremember]'),keyStatus=$('[data-keystatus]'),relayGate=E.relayGate09();
 function clearSavedKey(){try{localStorage.removeItem(KEYSTORE);return true}catch{return false}}
 function saveLocalKey(){
  const k=E.relayKey09(keyInput.value);
  if(!remember.checked){keyStatus.textContent='Chưa bật ghi nhớ; chỉ dùng RAM.';return}
  if(!k){clearSavedKey();keyStatus.textContent='Key phải đúng 64 ký tự HEX.';return}
  try{localStorage.setItem(KEYSTORE,k);keyStatus.textContent='Đã lưu Key trên thiết bị này (không mã hóa).'}catch{keyStatus.textContent='Trình duyệt không cho lưu Key; chỉ dùng RAM.'}
 }
 remember.checked=true;try{remember.checked=localStorage.getItem(KEYSTORE+'Preference')!=='0';const k=remember.checked?E.relayKey09(localStorage.getItem(KEYSTORE)):'';if(k){keyInput.value=k;keyStatus.textContent='Đã khôi phục Key trên thiết bị này.'}}catch{}
 remember.onchange=()=>{try{localStorage.setItem(KEYSTORE+'Preference',remember.checked?'1':'0')}catch{}if(remember.checked)saveLocalKey();else keyStatus.textContent=clearSavedKey()?'Đã bỏ ghi nhớ; Key hiện tại chỉ dùng RAM.':'Không xóa được dữ liệu lưu; kiểm tra quyền trình duyệt.'};
 keyInput.addEventListener('input',()=>{relayGate.reset();tg.textContent='Key 09 thay đổi · cần xác minh';if(remember.checked){clearSavedKey();saveLocalKey()}});
 $('[data-keysave]').onclick=()=>{remember.checked=true;remember.onchange()};
 $('[data-keyclear]').onclick=()=>{const ok=clearSavedKey();keyInput.value='';relayGate.reset();tg.textContent='Đã xóa Key 09 · ngừng gửi Telegram';remember.checked=false;try{localStorage.setItem(KEYSTORE+'Preference','0')}catch{}keyStatus.textContent=ok?'Đã xóa Key đã lưu và Key trong RAM.':'Không xóa được dữ liệu lưu; kiểm tra quyền trình duyệt.'};
 const style=document.createElement('style');style.textContent='#vrBot09TradFi52{box-sizing:border-box;width:100%;grid-column:1/-1;background:#13202b;color:#dce9f5;border:1px solid #46758b;border-radius:8px;padding:8px;font:13px system-ui}#vrBot09TradFi52 summary{cursor:pointer;font-weight:800;color:#9ee5ff;padding:5px}#vrBot09TradFi52 [data-status]{float:right;color:#ffb4a9}#vrBot09TradFi52[data-running="1"] [data-status]{color:#70e9a4}#vrBot09TradFi52 .b09controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#vrBot09TradFi52 button,#vrBot09TradFi52 select,#vrBot09TradFi52 input:not([type=checkbox]){background:#203746;color:#e8f4ff;border:1px solid #597587;border-radius:5px;min-height:32px;max-width:100%}#vrBot09TradFi52[data-running="1"] [data-run]{background:#176347}#vrBot09TradFi52 .b09scroll{overflow:auto;max-height:360px;min-height:140px}#vrBot09TradFi52 table{width:100%;border-collapse:collapse;white-space:nowrap;font:12px system-ui}#vrBot09TradFi52 td,#vrBot09TradFi52 th{padding:5px;border-bottom:1px solid #314650;text-align:left}#vrBot09TradFi52 th{position:sticky;top:0;background:#203746}#vrBot09TradFi52 tr[data-kind=high] td:nth-child(7){color:#ffb0a7}#vrBot09TradFi52 tr[data-kind=low] td:nth-child(7){color:#78e4ae}';
 style.textContent+=' #vrBot09TradFi52 [data-source]{white-space:pre-wrap;overflow-wrap:anywhere}#vrBot09TradFi52 .b09scroll{overflow-y:auto;overflow-x:hidden;max-height:360px;min-height:100px}#vrBot09TradFi52 .b09row{border-bottom:1px solid #314650;padding:6px 3px;min-width:0}#vrBot09TradFi52 .b09row summary{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:12px}#vrBot09TradFi52 .b09row p{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0;color:#b9cbd9;font-size:12px}#vrBot09TradFi52 .b09row[data-kind=high] summary{color:#ffb0a7}#vrBot09TradFi52 .b09row[data-kind=low] summary{color:#78e4ae}';style.textContent+='#vrBot09TradFi52 .b09section{border:1px solid #314650;border-radius:6px;margin:6px 0}#vrBot09TradFi52 [data-lowtitle]{color:#78e4ae}#vrBot09TradFi52 [data-hightitle]{color:#ffb0a7}#vrBot09TradFi52 .b09close{width:100%;margin:4px 0 6px;background:#34495b;min-height:36px;position:sticky;top:0;z-index:2;font-weight:700}#vrBot09TradFi52 .b09scroll:has(.b09row[open]){overflow-anchor:none}';style.textContent+='#vrBot09TradFi52 .b09row[data-kind=breaklow] summary{color:#ff8d83}#vrBot09TradFi52 .b09row[data-kind=breakhigh] summary{color:#70e9a4}#vrBot09TradFi52 .b09row[data-kind=high] summary{color:#f5c66d}';document.head.append(style);
 $('[data-sort]').value=cfg.sort;$('[data-sort]').onchange=()=>{cfg.sort=$('[data-sort]').value;save();render()};
 $('[data-view]').value=['hits','low','high','touchlow','touchhigh','breakhigh','breaklow','valid','partial','reference','all'].includes(cfg.view)?cfg.view:'hits';$('[data-view]').onchange=()=>{cfg.view=$('[data-view]').value;save();render()};$('[data-th]').value=String(cfg.threshold);$('[data-tf]').value=cfg.tf;
 for(const k of ['nearHigh','nearLow','touchHigh','touchLow','breakHigh','breakLow','reject','stockFeed','mtf','telegram'])$('[data-'+k.toLowerCase()+']').checked=!!cfg[k];
 let running=false,busy=false,timer=0,generation=0,univ=[],univAt=0,abort=null,scanOffset=0;
 const deepCache=new Map(),monthlyCache=new Map(),history=new Map(),lastRows=new Map(),rowNodes=new Map(),external=new Map(),compat=new Map(),previousPrices=new Map();let externalBusy=false,externalTimer=0,mapped=new Set(),externalReady=false,manualExternal=false,externalDiag='',externalPaused=false,attempted=0;const source=$('[data-source]'),stockStatus=$('[data-stockstatus]');let stockQuotes=new Map(),contracts=new Map(),stockSocket=null,stockRetry=0,stockWatch=0,stockOnce=0,stockState='OFF',stockLast=0,stockDelay=3000;const mtfCache=new Map(),mtfQueue=new Set();let mtfBusy=false,mtfNext=0,renderPending=0;
 const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(8)).toString():'—',pct=n=>Number.isFinite(n)?n.toFixed(2)+'%':'—';
 for(const k of ['nearHigh','nearLow','touchHigh','touchLow','breakHigh','breakLow','reject','stockFeed','mtf','telegram','th','tf'])$('[data-'+k.toLowerCase()+']').addEventListener('change',()=>{cfg[k==='th'?'threshold':k]=k==='th'?Number($('[data-th]').value):k==='tf'?$('[data-tf]').value:$('[data-'+k.toLowerCase()+']').checked;save();if(k==='stockFeed'){if(cfg.stockFeed&&(running||stockOnce))startStocks();else stopStocks()}render()});
 const six=['nearHigh','nearLow','touchHigh','touchLow','breakHigh','breakLow'];
 $('[data-scope]').value=cfg.scope;
 $('[data-scope]').onchange=()=>{cfg.scope=$('[data-scope]').value;save();render();if(running&&!busy){clearTimeout(timer);void scan(generation)}};
 for(const btn of root.querySelectorAll('[data-group]'))btn.onclick=()=>{const side=btn.dataset.group;for(const k of six){cfg[k]=side==='all'||k.toLowerCase().endsWith(side);$('[data-'+k.toLowerCase()+']').checked=cfg[k]}cfg.view='hits';$('[data-view]').value='hits';save();render()};
 function mount(){const host=document.querySelector('#vr249controls .vr249grid')||document.getElementById('vr249controls')||document.getElementById('vr295botStatus');if(host&&!root.isConnected)host.append(root)}
 mount();let tries=0;const wait=setInterval(()=>{mount();if(root.isConnected||++tries>30)clearInterval(wait)},500);
 async function get(path,params,signal){const u=new URL(path,API);for(const [k,v] of Object.entries(params||{}))u.searchParams.set(k,String(v));const r=await fetch(u,{signal,cache:'no-store'});if(!r.ok)throw Error('Binance HTTP '+r.status);const j=await r.json();if(j?.code<0)throw Error('Binance '+j.code);return j}
 async function range(s,now,signal){
  const day=Math.floor(now/E.DAY)*E.DAY,old=history.get(s.symbol);
  if(old&&old.day===day&&now-old.at<(old.b.ok?3600000:600000))return old.b;
  const params={interval:'1d',startTime:day-E.WINDOW,endTime:now,limit:365};
  const daily=await get('/fapi/v1/klines',{...params,symbol:s.symbol},signal);let b=E.adaptiveBounds(daily,now);b.source='Binance Futures';b.structure=E.chartStructure(daily,now);const today=Array.isArray(daily)?daily.find(r=>Array.isArray(r)&&Number(r[0])===day&&Number(r[6])===day+E.DAY-1):null;const op=Number(today?.[1]);b.sessionOpen=op>0&&Number.isFinite(op)?{day,price:op}:null;

  history.set(s.symbol,{day,at:now,b});return b;
 }
 async function historyPages(symbol,interval,now,signal){
  const limit=499,all=[];let cursor=now;
  // Walk backwards until API returns no earlier candles, not onboardDate or 52W.
  for(let page=0;page<128;page++){
   const rows=await get('/fapi/v1/klines',{symbol,interval,endTime:cursor,limit},signal);
   if(!Array.isArray(rows))throw Error('Phản hồi lịch sử không hợp lệ '+interval);
   if(!rows.length)return all;
   const first=Math.min(...rows.map(r=>Number(r?.[0])));
   if(!Number.isSafeInteger(first)||first<=0||first>cursor||rows.some(r=>Number(r?.[0])>cursor))throw Error('Phân trang không tiến '+interval);
   all.push(...rows);cursor=first-1;
  }
  throw Error('Lịch sử vượt ngân sách phân trang '+interval+' · chưa xác minh');
 }
 async function monthly(s,b,now,signal,allowFetch){
  const day=Math.floor(now/E.DAY)*E.DAY;let c=monthlyCache.get(s.symbol);
  const due=!c||c.day!==day||(!c.result.ok&&now-c.at>300000);
  if(allowFetch&&due){
   try{
    const [m,w,d]=await Promise.all(['1M','1w','1d'].map(tf=>historyPages(s.symbol,tf,now,signal)));
    const result=E.fullHistoryRange(m,w,d,now);
    c={day,at:Date.now(),result};monthlyCache.set(s.symbol,c);
   }catch(e){if(signal.aborted||/HTTP (418|429)/.test(String(e.message)))throw e;
    c={day,at:Date.now(),result:{ok:false,reason:'Chưa xác minh ATH/ATL: '+String(e.message||e)}};monthlyCache.set(s.symbol,c);
   }
  }
  return c?.day===day?c.result:{ok:false,reason:'Chờ tải toàn bộ MN1/W1/D1'};
 }
 const phaseName=x=>({C:'Đóng cửa',ON:'Qua đêm',PRE:'Trước phiên',O:'Chính phiên',POST:'Sau phiên'}[x]||'—');
 function stockActive(){return cfg.stockFeed&&(running||stockOnce>0)}
 function stopStocks(){clearTimeout(stockRetry);clearTimeout(stockOnce);clearInterval(stockWatch);stockRetry=stockOnce=stockWatch=0;const ws=stockSocket;stockSocket=null;if(ws){try{ws.close()}catch{}}stockQuotes.clear();stockLast=0;stockState='OFF';render()}
 function reconnectStocks(){if(!stockActive()||stockRetry)return;stockRetry=setTimeout(()=>{stockRetry=0;startStocks()},stockDelay);stockDelay=Math.min(60000,stockDelay*2)}
 function startStocks(){
  if(!stockActive()||stockSocket)return;
  stockState='Đang kết nối';render();
  try{const ws=new WebSocket('wss://nbstream.binance.com/equity/ws/price');stockSocket=ws;let started=Date.now();
   ws.onopen=()=>{if(stockSocket!==ws)return;stockState='Chờ dữ liệu';render()};
   ws.onmessage=ev=>{if(stockSocket!==ws||!stockActive())return;try{const snapshot=E.stockSnapshot(JSON.parse(ev.data));if(!snapshot||!snapshot.size)return;stockQuotes=E.mergeStocks(stockQuotes,E.focusStocks(snapshot,contracts));stockLast=Date.now();stockDelay=3000;stockState='ON';queueRender()}catch{}};
   ws.onerror=()=>{if(stockSocket===ws){stockState='Lỗi kết nối';render();try{ws.close()}catch{}}};
   ws.onclose=()=>{if(stockSocket!==ws)return;stockSocket=null;clearInterval(stockWatch);stockWatch=0;stockQuotes.clear();stockLast=0;stockState='Mất kết nối · tự nối lại';render();reconnectStocks()};
   clearInterval(stockWatch);stockWatch=setInterval(()=>{if(stockSocket!==ws)return;if(Date.now()-(stockLast||started)>20000){stockState='Quá hạn dữ liệu';try{ws.close()}catch{};render()}},5000);
  }catch{stockState='Không mở được WebSocket';render();reconnectStocks()}
 }
 function queueRender(){if(renderPending)return;renderPending=setTimeout(()=>{renderPending=0;render()},500)}
 function selected(e){return /^(NEAR|TOUCH|BREAK) (HIGH|LOW)$/.test(e)&&E.eventEnabled(e,cfg)}
 function effectiveBase(r){
  if(r.rangeMode!==cfg.scope)return {...r,error:'Đã đổi mốc · quét lại',events:[]};
  if(!r.b?.ok)return {...r,events:[]};
  if(r.b.source!=='Binance Futures'||r.error||!E.quoteFresh(r.quoteAt))return {...r,events:[],error:r.error||'Giá cũ / thiếu LIVE'};
  const q=E.classify(r.price,r.b,Number(cfg.threshold)),cached=deepCache.get(r.sym),ok=E.analysisFresh(cached,r.b,cfg.tf);
  const data=ok?cached.data:{cvd:null,volRatio:null,oi:null,oiPeriod:'',zones:[],reactions:[],reactionTf:null,reactionAt:null};
  return {...r,...data,analysisReady:ok,dh:q?.dh,dl:q?.dl,events:r.b.watchOnly?[]:E.extremeEvents(r.price,r.b,Number(cfg.threshold))};
 }
 function effective(r){
  const base=effectiveBase(r),s=contracts.get(r.sym),stock=cfg.stockFeed&&s?.symbol===s?.baseAsset+'USDT'?stockQuotes.get(s.baseAsset):null;
  const ref=external.get(r.sym),freshRef=ref?.ok&&Date.now()-(ref.at||0)<24*3600000?ref:null;
  const stockHit=E.stockRadar(freshRef,s,stock,Number(cfg.threshold));
  return {...base,stock,stockHit};
 }
 const sessionThresholds=[5,10,15,20,30,50];if(!sessionThresholds.includes(Number(cfg.sessionThreshold)))cfg.sessionThreshold=20;
 $('[data-session-th]').value=String(cfg.sessionThreshold);$('[data-session-th]').onchange=()=>{cfg.sessionThreshold=Number($('[data-session-th]').value);save();renderSession();};
 function sessionRows(rows,now=Date.now()){return [...rows].filter(r=>contracts.has(r.sym)).map(r=>({sym:r.sym,price:r.futuresPrice,open:r.native?.sessionOpen,at:r.quoteAt,move:E.sessionMove(r.native?.sessionOpen,r.futuresPrice,r.quoteAt,now)})).filter(r=>Number.isFinite(r.move));}
 function sessionHits(rows,now=Date.now()){const th=Number(cfg.sessionThreshold);return sessionRows(rows,now).filter(r=>cfg.sessionUp&&r.move>=th-1e-9||cfg.sessionDown&&r.move<=-th+1e-9).map(r=>({...r,th,dir:r.move>=0?'UP':'DOWN'}));}
 function renderSession(){
  const up=$('[data-session-up]'),down=$('[data-session-down]'),panel=$('[data-session-panel]');for(const [btn,flag,color] of [[up,!!cfg.sessionUp,'#176b46'],[down,!!cfg.sessionDown,'#932e38']]){btn.setAttribute('aria-pressed',String(flag));btn.style.background=flag?color:'#203746';btn.style.opacity='1';}
  const th=Number(cfg.sessionThreshold);up.textContent='🟢 TĂNG ≥'+th+'%';down.textContent='🔴 GIẢM ≥'+th+'%';panel.hidden=!cfg.sessionUp&&!cfg.sessionDown;if(panel.hidden)return;
  const now=Date.now(),rows=[...lastRows.values()].filter(r=>contracts.has(r.sym)).map(r=>({sym:r.sym,price:r.futuresPrice,open:r.native?.sessionOpen,move:E.sessionMove(r.native?.sessionOpen,r.futuresPrice,r.quoteAt,now)})),valid=rows.filter(r=>Number.isFinite(r.move)),u=valid.filter(r=>r.move>=th-1e-9).sort((a,b)=>b.move-a.move),v=valid.filter(r=>r.move<=-th+1e-9).sort((a,b)=>a.move-b.move);
  const line=r=>r.sym+' · '+(r.move>0?'+':'')+r.move.toFixed(2)+'% · LIVE '+fmt(r.price)+' · mở '+fmt(r.open.price);
  const txt=[...(cfg.sessionUp?['🟢 TĂNG ≥'+th+'% · '+u.length,...u.map(line)]:[]),...(cfg.sessionDown?['🔴 GIẢM ≥'+th+'% · '+v.length,...v.map(line)]:[])].join('\n');
  const info=$('[data-session-info]'),out=$('[data-session-list]'),msg='Từ 00:00 UTC (09:00 Hàn Quốc) · có giá mới '+valid.length+'/'+contracts.size+' mã · không phải 24h trượt hay phiên cổ phiếu.';
  if(info.textContent!==msg)info.textContent=msg;if(out.textContent!==txt)out.textContent=txt;
 }
 $('[data-session-up]').onclick=()=>{cfg.sessionUp=!cfg.sessionUp;save();renderSession()};$('[data-session-down]').onclick=()=>{cfg.sessionDown=!cfg.sessionDown;save();renderSession()};
 root.addEventListener('toggle',()=>{if(root.open)render()});setInterval(()=>{if(root.open&&(cfg.sessionUp||cfg.sessionDown))renderSession()},5000);
 function render(){
  if(!root.open)return;renderSession();
  stockQuotes=E.mergeStocks(stockQuotes,new Map());
  const all=[...lastRows.values()].filter(r=>contracts.has(r.sym)).map(effective),hasHit=r=>E.nativeHit(r,contracts,selected),hits=all.filter(hasHit),valid=all.filter(r=>r.native?.full52&&!r.error),partial=all.filter(r=>r.native?.partial),sideRank=(r,side)=>E.futuresRank(r,side,contracts,selected);
  const chartAge=r=>r.monthly?.ok?Math.floor((Date.now()-r.monthly.first)/E.DAY):E.listingAge(contracts.get(r.sym))??-1;
  const ageRank=(a,b)=>chartAge(b)-chartAge(a)||a.sym.localeCompare(b.sym);
  const rank=(a,b)=>cfg.sort==='age'?ageRank(a,b):cfg.sort==='new'?-ageRank(a,b):Number(hasHit(b))-Number(hasHit(a))||Math.min(sideRank(a,'HIGH'),sideRank(a,'LOW'))-Math.min(sideRank(b,'HIGH'),sideRank(b,'LOW'))||Number(!!b.b?.ok)-Number(!!a.b?.ok)||a.sym.localeCompare(b.sym);
  const lows=hits.filter(r=>Number.isFinite(sideRank(r,'LOW'))).sort((a,b)=>cfg.sort==='signal'?sideRank(a,'LOW')-sideRank(b,'LOW')||a.sym.localeCompare(b.sym):rank(a,b));
  const highs=hits.filter(r=>Number.isFinite(sideRank(r,'HIGH'))).sort((a,b)=>cfg.sort==='signal'?sideRank(a,'HIGH')-sideRank(b,'HIGH')||a.sym.localeCompare(b.sym):rank(a,b));
  const split=cfg.view==='hits';$('[data-sides]').hidden=!split;body.hidden=split;
  $('[data-lowtitle]').textContent='NHÓM ĐÁY · '+lows.length;$('[data-hightitle]').textContent='NHÓM ĐỈNH · '+highs.length;
  const keep=new Set();
  function fill(host,rows,side){
   let prev=null;const oldEmpty=host.querySelector('[data-empty]');if(oldEmpty&&rows.length)oldEmpty.remove();
   const frozen=!!host.querySelector('.b09row[open]');
   for(const r of rows){
    const k=side+':'+r.sym;keep.add(k);let tr=rowNodes.get(k);
    if(!tr){tr=document.createElement('details');tr.className='b09row';const close=document.createElement('button');close.type='button';close.className='b09close';close.textContent='✕ ĐÓNG '+r.sym;close.onclick=e=>{e.preventDefault();e.stopPropagation();tr.open=false;queueRender()};tr.append(document.createElement('summary'),close,document.createElement('p'));tr.addEventListener('toggle',()=>{queueRender();if(tr.open&&cfg.mtf&&running&&E.nativeHit(effective(r),contracts,selected)){mtfQueue.add(r.sym);void loadMtf()}});rowNodes.set(k,tr)}
    const ev=(r.error?[]:r.events||[]).filter(selected),stockEvents=(r.stockHit?.events||[]).filter(selected),sideEv=x=>side==='ALL'?x:x.filter(e=>e.endsWith(side));
    const sig=r.error||(!r.b?.ok?(r.b?.reason||'CHƯA CÓ MỐC '+(r.b?.count??0)+'/364'):r.b.watchOnly?'THEO DÕI (<7 ngày)':sideEv(ev).map(E.eventLabel).join(' · ')||'Không thuộc bộ lọc');
    const distances=sideEv(ev).map(e=>Math.abs(e.endsWith('HIGH')?r.dh:r.dl)).filter(Number.isFinite);const distance=distances.length?Math.min(...distances):Infinity;
    const age=E.listingAge(contracts.get(r.sym)),label=r.sym+' · '+(r.monthly?.ok?'Chart '+chartAge(r)+'D · ':age===null?'List ? · ':'List '+age+'D · ')+(r.b?.provisional?'Chờ xác minh · ':'')+sig+(Number.isFinite(distance)?' · '+pct(distance):'');
    const sessionPct=E.sessionMove(r.native?.sessionOpen,r.futuresPrice,r.quoteAt,Date.now());const stockDetail=r.stock?'\nCổ phiếu Binance: '+fmt(r.stock.price)+' USD · '+phaseName(r.stock.phase)+' · '+(E.quoteFresh(r.stock.t)&&Date.now()-r.stock.received<=15000?'giá mới':'giá cũ/không rõ giờ')+(r.stockHit?'\nCP so mốc gốc: đỉnh '+pct(r.stockHit.dh)+' / đáy '+pct(r.stockHit.dl)+' · '+(stockEvents.join(' / ')||'Giữa biên'):'\nCP: chưa đủ lịch sử hoặc chưa khớp giá đóng cửa'):'';
    const m=mtfCache.get(r.sym),opinion=E.zoneOpinion(r,cfg.mtf&&m&&Date.now()-m.at<300000?m.frames:null,cfg.tf,Date.now(),Number(cfg.threshold)),smart=E.smartReaction(m&&Date.now()-m.at<300000?m.frames:null),smartText=cfg.mtf?'\nHội tụ Futures: '+(smart.ok?smart.bias+' · '+smart.score+'/100 · '+smart.count+'/5 khung (không phải xác suất thắng)':'chưa đủ dữ liệu '+smart.count+'/5 khung'):'',mtfText=cfg.mtf?'\nĐa khung Futures (nến đã đóng): '+(m&&Date.now()-m.at<300000?Object.entries(m.frames).map(([tf,f])=>'\n'+tf+' '+(f?f.direction+' '+pct(f.change)+' · CVD '+pct(f.cvd)+' · Vol '+(Number.isFinite(f.vol)?'x'+f.vol.toFixed(2):'—'):'—')).join(''):'chờ phân tích'):'';
    const ref=external.get(r.sym),refFresh=ref?.ok&&Date.now()-ref.at<24*3600000;
    const coverage=r.native?.ok?'\nLịch sử: '+r.b.count+'/364 ngày UTC liên tục · '+(100*r.b.count/364).toFixed(1)+'% độ phủ'+(r.b.observed>r.b.count?' · có gián đoạn, chỉ dùng đoạn mới nhất':'')+'\n'+Object.entries(r.native.windows||{}).map(([n,w])=>n+'D: đỉnh '+fmt(w.high)+' / đáy '+fmt(w.low)).join('\n'):'';
    const underlying=r.b?.source==='Binance Futures'&&refFresh?'\n52W tài sản gốc (đối chiếu): đỉnh '+fmt(ref.high)+' / đáy '+fmt(ref.low)+' · '+ref.asOf+' · '+ref.source:'';
    const listing=age===null?'Chưa xác minh':new Date(Number(contracts.get(r.sym).onboardDate)).toISOString().slice(0,10)+' UTC · '+age+' ngày';
    const mo=r.monthly,dayText=t=>Number.isFinite(t)?new Date(t).toISOString().slice(0,10):'—',monthText=cfg.scope==='history'?'\nATH/ATL: '+(mo?.ok?'Đã khớp MN1/W1/D1 · '+mo.days+' ngày đóng · '+mo.months+' tháng / '+mo.weeks+' tuần đóng\nNến đầu: '+dayText(mo.first)+' · ATH ngày '+dayText(mo.highAt)+' · ATL ngày '+dayText(mo.lowAt)+'\nĐỉnh/đáy cả biểu đồ lúc nạp (gồm D1 đang chạy nếu có): '+fmt(mo.chartHigh)+' / '+fmt(mo.chartLow)+(mo.first+E.DAY<Number(contracts.get(r.sym).onboardDate)?'\nLịch sử biểu đồ có trước onboardDate; dùng nến thực tế.':''):mo?.reason||'Chờ nạp'):'';

    const chartText=cfg.mtf&&m&&Date.now()-m.at<300000?'\nCấu trúc biểu đồ: '+Object.entries(m.structures||{}).filter(([,x])=>x).map(([tf,x])=>'\n'+tf+' '+x.trend+' · H '+fmt(x.high)+' / L '+fmt(x.low)+(x.event?' · '+x.event:'')).join(''):'';
    const st=r.native?.structure,structure=st?'\nCấu trúc D1: '+st.trend+' · swing H '+fmt(st.high)+' / L '+fmt(st.low)+(st.event?' · '+st.event:''):'';
    const reactionText=cfg.reject&&r.reactionTf===cfg.tf&&r.reactions?.length&&Date.now()-(r.reactionAt||0)<180000?'\nPhản ứng quan sát: '+r.reactions.map(E.eventLabel).join(' · '):'';
    const currentScenario=sideEv(ev).length?E.scenario09(r,sideEv(ev)[0],cfg.mtf&&m&&Date.now()-m.at<300000?m.frames:null,cfg.mtf&&m&&Date.now()-m.at<300000?m.structures:null,cfg.tf):{side:'WAIT',reason:'Chưa có tín hiệu'};
    const detail='KỊCH BẢN: '+(currentScenario.side==='WAIT'?'CHỜ':currentScenario.side)+' · '+currentScenario.reason+'\nNiêm yết Futures: '+listing+monthText+structure+reactionText+chartText+'\nFutures (giá lúc quét): '+fmt(r.futuresPrice)+'\n'+(r.liveRef?'Futures LIVE so mốc gốc':r.reference?'Đóng cửa tài sản gốc '+r.b.asOf:'Giá so sánh')+': '+fmt(r.price)+'\nMốc: '+E.rangeLabel(r.b)+'\nĐỉnh: '+fmt(r.b?.high)+' ('+pct(r.dh)+')\nĐáy: '+fmt(r.b?.low)+' ('+pct(r.dl)+')'+coverage+underlying+'\nNguồn: '+(r.b?.source||'—')+(r.externalReason?' · '+r.externalReason:'')+'\nCVD (Futures): '+pct(r.cvd)+(Number.isFinite(r.volRatio)?' · Vol x'+r.volRatio.toFixed(2):'')+'\nOI '+(r.oiPeriod||'')+': '+pct(r.oi)+(r.liveRef?'\nMốc gốc đến '+r.b.asOf+' · basis '+pct(r.basis)+' · '+r.matches+' phiên đối chiếu. Không phải phá đỉnh/đáy cổ phiếu.':r.reference?'\nTC: giá đóng cửa, không phải LIVE.':'')+'\nNHẬN ĐỊNH FUTURES:\n'+(r.analysisReady?'':'Đang chờ phân tích ưu tiên / dữ liệu cũ.\n')+opinion+stockDetail+smartText+mtfText;
    tr.dataset.kind=E.extremeColor(sideEv(ev));
    const fullLabel=label+(Number.isFinite(sessionPct)?' · Phiên '+(sessionPct>0?'+':'')+pct(sessionPct):' · Phiên —');if(tr.children[0].textContent!==fullLabel)tr.children[0].textContent=fullLabel;
    if(tr.open&&tr.children[2].textContent!==detail)tr.children[2].textContent=detail;
    if(!tr.isConnected||tr.parentNode!==host){host.append(tr)}
    if(!frozen){if(!prev){if(host.firstChild!==tr)host.prepend(tr)}else if(prev.nextSibling!==tr)prev.after(tr)}prev=tr;
   }
   if(!rows.length&&!oldEmpty){const empty=document.createElement('p');empty.dataset.empty='1';empty.textContent='Chưa có mã phù hợp.';host.append(empty)}
  }
  if(split){fill($('[data-low]'),lows,'LOW');fill($('[data-high]'),highs,'HIGH')}
  else fill(body,(cfg.view==='all'?all:cfg.view==='low'?lows:cfg.view==='high'?highs:cfg.view==='touchlow'?hits.filter(r=>r.events.includes('TOUCH LOW')&&cfg.touchLow):cfg.view==='touchhigh'?hits.filter(r=>r.events.includes('TOUCH HIGH')&&cfg.touchHigh):cfg.view==='breakhigh'?hits.filter(r=>r.events.includes('BREAK HIGH')&&cfg.breakHigh):cfg.view==='breaklow'?hits.filter(r=>r.events.includes('BREAK LOW')&&cfg.breakLow):cfg.view==='valid'?valid:cfg.view==='partial'?partial:all.filter(r=>!hasHit(r)&&(r.b?.provisional||r.reference||r.b?.ok&&r.b.source!=='Binance Futures'&&!r.liveRef))).sort(rank),'ALL');
  for(const [k,tr] of rowNodes)if(!keep.has(k)){if(tr.open&&tr.isConnected&&((split&&k.startsWith('LOW:'))||(split&&k.startsWith('HIGH:'))||(!split&&k.startsWith('ALL:')))){tr.children[0].textContent=k.split(':')[1]+' · Không còn trong bộ lọc';tr.children[2].textContent='Tín hiệu đã rời bộ lọc hoặc giá không còn đủ mới. Đóng để xem danh sách cập nhật.';continue}tr.remove();rowNodes.delete(k)}
  const matched=all.filter(r=>r.stock),stockFresh=matched.filter(r=>E.quoteFresh(r.stock.t)&&Date.now()-r.stock.received<=15000&&r.stock.phase!=='C').length;stockStatus.textContent='Stocks đối chiếu: '+stockState+' · '+stockQuotes.size+' mã có Futures · '+stockFresh+' giá mới · '+all.filter(r=>r.stockHit).length+' đủ đối chiếu CP. Không dùng CP riêng để xếp hạng hoặc gửi cảnh báo.';
  source.textContent=(externalReady?'Nguồn ngoài: '+[...external].filter(([k,x])=>contracts.has(k)&&x.ok&&Date.now()-x.at<24*3600000).length+'/'+univ.filter(s=>mapped.has(s.symbol)).length+' mã ánh xạ có dữ liệu':'Nguồn ngoài: cần TWELVE_DATA_API_KEY trong Cloudflare')+(externalBusy?' · đang nạp':'')+' · đã thử '+attempted+' · có phản hồi '+external.size+' · Tín hiệu FUTURES '+hits.length+' · đủ 52W '+valid.length+' · Futures dưới 52W '+partial.length+' · CVD '+hits.filter(r=>Number.isFinite(r.cvd)).length+'/'+hits.length+' · OI '+hits.filter(r=>Number.isFinite(r.oi)).length+'/'+hits.length+' · TC = chỉ đối chiếu'+(externalDiag?'\nAPI: '+externalDiag:'');
 }
 async function externalStatus(){
  try{const r=await fetch('/bot09/history/status',{credentials:'same-origin',cache:'no-store'}),j=await r.json();externalReady=r.ok&&j.configured===true;if(!externalReady)externalDiag=r.status===401?'Phiên đăng nhập hết hạn':'Chưa nhận cấu hình API';mapped=new Set(Array.isArray(j.mapped)?j.mapped:[]);render()}catch{externalReady=false;externalDiag='Không đọc được trạng thái API';render()}
 }
 async function loadExternal(){
  externalTimer=0;if(externalBusy||!externalReady||externalPaused||!univ.length)return;externalBusy=true;render();
  const retryAfter=x=>x?.ok||['PROVIDER_404','PROVIDER_403'].includes(x?.code)?12*3600000:15*60000;
  const needs=s=>mapped.has(s.symbol)&&(lastRows.get(s.symbol)?.b?.source!=='Binance Futures'||!lastRows.get(s.symbol)?.b?.ok||lastRows.get(s.symbol)?.b?.partial)&&(!external.has(s.symbol)||Date.now()-(external.get(s.symbol).at||0)>retryAfter(external.get(s.symbol)));
  try{const todo=univ.filter(needs).sort((a,b)=>Number(stockQuotes.has(b.baseAsset))-Number(stockQuotes.has(a.baseAsset))).slice(0,6);
   for(const s of todo){try{
    externalDiag='Đang lấy '+s.symbol;attempted++;render();
    const r=await fetch('/bot09/history?symbol='+encodeURIComponent(s.symbol),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000)});
    let j;try{j=await r.json()}catch{externalDiag=s.symbol+' · phản hồi không hợp lệ HTTP '+r.status;break}
    if(r.status===429){externalDiag=s.symbol+' · '+(j.reason||'Giới hạn API')+' · tự thử lại';break}
    if(r.status===401){externalDiag=s.symbol+' · '+(j.reason||'Phiên đăng nhập hết hạn / API Key sai');externalPaused=true;break}
    if(r.status===503){externalDiag=s.symbol+' · '+(j.reason||'Chưa cấu hình nguồn');externalReady=false;break}
    if(r.status>=500){externalDiag=s.symbol+' · '+(j.reason||'Lỗi máy chủ')+' ['+(j.code||r.status)+']';if(j.code==='FETCH_INVOCATION'||j.code==='FETCH_HEADER'||j.code==='VALIDATION_RUNTIME')externalPaused=true;break}
    external.set(s.symbol,{...j,at:Date.now()});externalDiag=s.symbol+' · '+(j.ok?'OK '+j.count+' phiên · '+j.asOf:(j.reason||'Không có dữ liệu')+' ['+(j.code||r.status)+']'+(Number.isFinite(j.count)?' · '+j.count+' phiên':''));render();
   }catch(e){externalDiag=s.symbol+' · không nhận được phản hồi';break}}
  }finally{externalBusy=false;const pending=univ.some(needs);if(!pending)manualExternal=false;if((running||manualExternal)&&externalReady&&!externalPaused&&pending){clearTimeout(externalTimer);externalTimer=setTimeout(()=>void loadExternal(),65000)}render()}
 }
 $('[data-ext]').onclick=async()=>{manualExternal=true;externalPaused=false;clearTimeout(externalTimer);externalTimer=0;await externalStatus();if(!univ.length){externalDiag='Bấm BẬT QUÉT để lấy danh sách TradFi trước';render();return}await loadExternal()};
 void externalStatus();
 root.addEventListener('toggle',render);
 async function telegramCheck(send,manual=true){
  const key=E.relayKey09(keyInput.value);
  if(!key){tg.textContent='Telegram BOT09: cần Relay Key 09 riêng';return false}
  const ticket=relayGate.begin(key,manual);if(!ticket){if(manual&&relayGate.delay())tg.textContent='Telegram BOT09: tạm nghỉ '+relayGate.delay()+' giây do giới hạn gửi';return false}
  const btn=$('[data-'+(send?'tgsend':'tgtest')+']');if(manual)btn.disabled=true;
  try{
   tg.textContent=send?'BOT09: đang gửi tin kiểm tra…':'BOT09: đang xác minh Key 09…';
   const r=await fetch('/relay09/'+(send?'test':'status'),{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Relay-Key':key},body:'{}',signal:AbortSignal.timeout(15000)}),j=await r.json();
   if(!r.ok||!j.ok){relayGate.fail(ticket,r.status);tg.textContent='Telegram BOT09: '+String(j.error||'HTTP '+r.status)+([401,403,503].includes(r.status)?' · dừng tự gửi, kiểm tra Secret 09 và bấm kiểm tra lại':r.status===429?' · tạm nghỉ 60 giây':'');return false}
   if(E.relayKey09(keyInput.value)!==key)return false;
   relayGate.success(ticket);tg.textContent=send?'Telegram BOT09: đã gửi tin thử':'Telegram BOT09: cấu hình hợp lệ · sẵn sàng';return true;
  }catch{relayGate.fail(ticket,0);tg.textContent='Telegram BOT09: lỗi kết nối · tạm nghỉ 15 giây';return false}finally{relayGate.finish();if(manual)btn.disabled=false}
 }
 $('[data-tgtest]').onclick=()=>telegramCheck(false,true);$('[data-tgsend]').onclick=()=>telegramCheck(true,true);
 let autoRev146=0;$('[data-telegram]').addEventListener('change',()=>{autoRev146++});
 async function autoTelegram146(){const k=E.relayKey09(keyInput.value),rev=autoRev146;if(!k)return;cfg.telegram=false;$('[data-telegram]').checked=false;save();if(await telegramCheck(false,true)&&rev===autoRev146&&k===E.relayKey09(keyInput.value)){cfg.telegram=true;$('[data-telegram]').checked=true;save();}}
 const oldSave146=$('[data-keysave]').onclick;$('[data-keysave]').onclick=()=>{oldSave146();void autoTelegram146()};
 setTimeout(()=>void autoTelegram146(),1200);

 async function notifySession147(rows,token,signal){
  const hits=sessionHits(rows).sort((a,b)=>Math.abs(b.move)-Math.abs(a.move));
  for(const x of hits){try{window.vietDecisionR141?.ingestSession(x,cfg.tf)}catch{}}
  if(!cfg.telegram||!hits.length||signal.aborted||token!==generation)return;
  const key=E.relayKey09(keyInput.value);if(!key||!relayGate.ready(key)&&!await telegramCheck(false,false))return;
  let count=0;
  for(const x of hits){
   const id='bot09:'+x.sym+':SESSION_'+x.dir+':'+x.open.day+':'+x.th;
   if(seen[id])continue;if(count>=5||signal.aborted||token!==generation||!cfg.telegram||E.relayKey09(keyInput.value)!==key||Number(cfg.sessionThreshold)!==x.th||!(x.dir==='UP'?cfg.sessionUp:cfg.sessionDown)||!E.quoteFresh(x.at))break;
   const ticket=relayGate.begin(key);if(!ticket)break;count++;
   const message=x.sym+' · BOT 09 · BIẾN ĐỘNG PHIÊN\n'+(x.dir==='UP'?'🟢 TĂNG':'🔴 GIẢM')+' '+x.move.toFixed(2)+'% · ngưỡng '+x.th+'%\nLIVE '+fmt(x.price)+' | Mở D1 '+fmt(x.open.price)+'\nPhiên UTC '+new Date(x.open.day).toISOString().slice(0,10)+' · cảnh báo biến động, không phải lệnh.';
   try{const r=await fetch('/relay09/alert',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Relay-Key':key},body:JSON.stringify({id,text:message}),signal}),j=await r.json();if(!r.ok||!j.ok){relayGate.fail(ticket,r.status);tg.textContent='Telegram phiên: '+(j.error||'HTTP '+r.status);break;}relayGate.success(ticket);seen[id]=Date.now();for(const k of Object.keys(seen))if(Date.now()-seen[k]>86400000)delete seen[k];save();tg.textContent='Telegram BOT09: '+(j.duplicate?'đã gửi trước ':'đã gửi biến động ')+x.sym;}catch(e){if(!signal.aborted)relayGate.fail(ticket,0);break;}finally{relayGate.finish();}
  }
 }
 async function notify(r,token,signal){
  if(!cfg.telegram||r.rangeMode!==cfg.scope||r.b?.provisional||(cfg.scope==='history'&&!r.b?.verified)||!E.nativeHit(r,contracts,selected))return;
  // Futures and index prices are different instruments: index reference is displayed but not alerted.
  if(r.b.source!=='Binance Futures'&&!r.liveRef)return;
  if(!E.quoteFresh(r.quoteAt)||r.liveRef&&!cfg.liveRef)return;
  const key=E.relayKey09(keyInput.value);if(!key){tg.textContent='Telegram BOT09: cần Relay Key 09 riêng';return}
  if(!relayGate.ready(key)&&!await telegramCheck(false,false))return;
  if(!relayGate.ready(key)||E.relayKey09(keyInput.value)!==key)return;
  const baseEvents=(effectiveBase(r).events||[]).filter(selected),reactionEvents=cfg.reject&&r.analysisReady?(r.reactions||[]).filter(e=>/^(FALSE|REJECT|RECOVER)/.test(e)&&baseEvents.some(x=>x.endsWith(e.split(' ').at(-1)))&&r.zones?.some(z=>e.endsWith(z.side)&&z.fresh&&(z.sweep||z.reclaimed)&& (z.side==='LOW'?r.price>=z.level:r.price<=z.level))):[];
  const enabled=e=>selected(e)||cfg.reject&&reactionEvents.includes(e);
  for(const event of [...baseEvents,...reactionEvents]){
   if(token!==generation||signal.aborted||!cfg.telegram||r.rangeMode!==cfg.scope||!enabled(event)||!contracts.has(r.sym)||!E.quoteFresh(r.quoteAt))return;
   const kind=event.replaceAll(' ','_'),level=event.endsWith('HIGH')?r.b.high:r.b.low,baseId='bot09:'+r.sym+':'+kind+':'+String(level);
   const now=Date.now();
   const cached=mtfCache.get(r.sym),freshMtf=cfg.mtf&&cached&&now-cached.at<300000?cached:null,frames=freshMtf?.frames||null;
   const scenario=E.scenario09(r,event,frames,freshMtf?.structures,cfg.tf,now),id=E.alertId09(baseId,scenario,seen,now);if(!id)continue;
   const message=E.telegramText09(r,event,scenario,cfg.tf,frames,now);
   if(!relayGate.ready(key)||E.relayKey09(keyInput.value)!==key)return;
   const ticket=relayGate.begin(key);if(!ticket)return;
   try{const res=await fetch('/relay09/alert',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Relay-Key':key},body:JSON.stringify({id,text:message}),signal});const j=await res.json();if(!res.ok||!j.ok){relayGate.fail(ticket,res.status);tg.textContent='Telegram BOT09: '+String(j.error||'HTTP '+res.status)+([401,403,503].includes(res.status)?' · dừng tự gửi, kiểm tra lại cấu hình':res.status===429?' · tạm nghỉ 60 giây':' · tạm nghỉ 15 giây');return}relayGate.success(ticket);seen[id]=now;for(const k of Object.keys(seen))if(now-seen[k]>86400000)delete seen[k];save();tg.textContent='Telegram BOT09: '+(j.duplicate?'đã gửi trước':'đã gửi '+r.sym)}catch(e){if(!signal.aborted){relayGate.fail(ticket,0);tg.textContent='Telegram BOT09: '+String(e.message||e)+' · tạm nghỉ 15 giây'}return}finally{relayGate.finish()}
  }
 }
 async function scan(token){
  if(busy||token!==generation)return;busy=true;abort=new AbortController();const signal=abort.signal, timeout=setTimeout(()=>abort?.abort(),90000);
  status.textContent='ĐANG QUÉT';
  try{
   const now=Date.now();if(!univAt||now-univAt>600000){univ=E.universe(await get('/fapi/v1/exchangeInfo',{},signal)).sort((a,b)=>E.ageOrder(a,b,now));contracts=new Map(univ.map(s=>[s.symbol,s]));stockQuotes=E.focusStocks(stockQuotes,contracts);for(const cache of [lastRows,history,monthlyCache,external,compat,previousPrices,mtfCache,deepCache])for(const k of cache.keys())if(!contracts.has(k))cache.delete(k);univAt=now}
   const quotes=await get('/fapi/v2/ticker/price',{},signal);if(!Array.isArray(quotes))throw Error('Ticker không hợp lệ');
   const q=new Map(quotes.map(x=>[x.symbol,x]));let idxPromise=null;async function indexQuote(symbol){if(!idxPromise)idxPromise=get('/fapi/v1/premiumIndex',{},signal).then(items=>{if(!Array.isArray(items))throw Error('Index ticker không hợp lệ');return new Map(items.map(x=>[x.symbol,x]))});return (await idxPromise).get(symbol)}const fresh=new Map();let cursor=0,fail=null;const tf=cfg.tf,scope=cfg.scope,scanList=univ.slice();
   async function work(){while(cursor<scanList.length&&!signal.aborted&&!fail){const s=scanList[cursor++];let row={sym:s.symbol,rangeMode:scope};try{
    const quote=q.get(s.symbol);row.futuresPrice=Number(quote?.price);row.quoteAt=Number(quote?.time);let price=row.futuresPrice,at=row.quoteAt;
    row.native=await range(s,now,signal);
    if(scope==='history'&&row.native.source==='Binance Futures')row.monthly=await monthly(s,row.native,now,signal,false);
    row.b=E.extremeRange(row.native,row.monthly,scope);row.price=price;
    if(!Number.isFinite(price)||price<=0||!E.quoteFresh(at,Date.now()))row.error='Giá cũ / thiếu LIVE';
    else if(row.b.ok){const result=E.classify(price,row.b,Number(cfg.threshold));Object.assign(row,result);row.events=row.b.watchOnly?[]:E.extremeEvents(price,row.b,Number(cfg.threshold))}
   }catch(e){if(signal.aborted)return;row.error=String(e.message||e);if(/HTTP (418|429)/.test(row.error))fail=row.error}fresh.set(s.symbol,row)}}
   await Promise.all([work(),work(),work()]);if(signal.aborted||token!==generation||scope!==cfg.scope)return;
   if(fail)throw Error(fail+' · tạm dừng 2 phút');
   const hit=r=>E.nativeHit(r,contracts,selected),candidate=r=>!r.error&&r.native?.ok&&E.extremeEvents(r.price,r.native,Number(cfg.threshold)).some(selected),monthDue=r=>{const c=monthlyCache.get(r.sym);return !c||c.day!==Math.floor(now/E.DAY)*E.DAY||(!c.result.ok&&now-c.at>300000)};
   // Reserve two monthly slots for the rest of the universe so it cannot starve.
   if(scope==='history'){
    const due=[...fresh.values()].filter(r=>r.native?.ok&&monthDue(r)),ordered=E.priorityOrder(due,candidate,r=>monthlyCache.get(r.sym)?.at||0);
    const priority=ordered.filter(candidate).slice(0,6),other=ordered.filter(r=>!priority.includes(r));const chosen=[...priority,...other.slice(0,8-priority.length)];
    for(const r of chosen){if(signal.aborted||token!==generation||scope!==cfg.scope)return;
     r.monthly=await monthly(contracts.get(r.sym),r.native,now,signal,true);r.b=E.extremeRange(r.native,r.monthly,scope);
     if(!r.error&&r.b.ok){Object.assign(r,E.classify(r.price,r.b,Number(cfg.threshold)));r.events=r.b.watchOnly?[]:E.extremeEvents(r.price,r.b,Number(cfg.threshold))}
    }
   }
   if(signal.aborted||token!==generation||scope!==cfg.scope)return;
   // Publish the whole filtered list before expensive reaction/OI requests.
   for(const [k,v] of fresh)lastRows.set(k,v);render();
   const todo=E.priorityOrder([...fresh.values()].filter(hit),()=>true,r=>deepCache.get(r.sym)?.at||0).filter(r=>!E.analysisFresh(deepCache.get(r.sym),r.b,tf)).slice(0,16);
   let dc=0;async function deepWork(){while(dc<todo.length&&!signal.aborted&&!fail&&token===generation&&scope===cfg.scope&&tf===cfg.tf){
    const r=todo[dc++],s=contracts.get(r.sym),data={reactionTf:tf,cvd:null,volRatio:null,oi:null,zones:[],reactions:[]};
    const ms={'1m':60000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000}[tf];
    try{const candles=await get('/fapi/v1/klines',{symbol:r.sym,interval:tf,limit:22},signal),at=Date.now(),closed=candles.filter(x=>Number(x[6])<at),last=closed.at(-1),prior=closed.slice(-21,-1);
     if(last&&at-Number(last[6])<=2*ms){data.cvd=E.flow(closed.slice(-20));const avg=prior.length?prior.reduce((sum,x)=>sum+Number(x[5]),0)/prior.length:0;if(avg>0)data.volRatio=Number(last[5])/avg;
      const prev=previousPrices.get(r.sym),same=prev&&prev.high===r.b.high&&prev.low===r.b.low&&prev.src===r.b.source&&at-prev.at<180000?prev.price:null;
      data.reactions=(E.liveClassify(r.price,r.b,Number(cfg.threshold),closed,same)?.events||[]).filter(e=>/^(FALSE|REJECT|RECOVER)/.test(e));data.reactionAt=at;
      data.zones=['LOW','HIGH'].filter(side=>r.events.some(e=>e.endsWith(side)&&selected(e))).map(side=>E.zoneReaction(closed,r.b,side,r.price,Number(cfg.threshold),ms,at)).filter(Boolean).map(z=>({...z,tf}));
     }
    }catch(e){if(/HTTP (418|429)/.test(String(e.message)))fail=String(e.message);if(signal.aborted||fail)return}
    const period=tf==='1m'?'5m':tf,oiMs={'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000}[period];data.oiPeriod=period;
    try{data.oi=E.oiChange(await get('/futures/data/openInterestHist',{symbol:r.sym,period,limit:3},signal),Date.now(),oiMs)}catch(e){if(/HTTP (418|429)/.test(String(e.message)))fail=String(e.message)}
    if(signal.aborted||fail||token!==generation||scope!==cfg.scope||tf!==cfg.tf)return;
    deepCache.set(r.sym,{key:E.analysisKey(r.b,tf),at:Date.now(),data});queueRender();
   }}
   await Promise.all([deepWork(),deepWork()]);if(signal.aborted||token!==generation||scope!==cfg.scope)return;
   if(fail)throw Error(fail+' · tạm dừng 2 phút');
   for(const r of fresh.values())if(!r.error&&r.b?.ok)previousPrices.set(r.sym,{price:r.price,high:r.b.high,low:r.b.low,src:r.b.source,at:now});
   lastRows.clear();for(const [k,v] of fresh)lastRows.set(k,v);render();if(externalReady&&!externalBusy&&!externalTimer)void loadExternal();
   const good=[...fresh.values()].filter(r=>r.b?.ok&&!r.b.watchOnly&&!r.error&&E.quoteFresh(r.quoteAt)&&r.b.source==='Binance Futures').length, full=[...fresh.values()].filter(r=>r.native?.full52&&!r.error&&E.quoteFresh(r.quoteAt)).length, short=[...fresh.values()].filter(r=>r.native?.partial).length, hits=[...fresh.values()].filter(r=>E.nativeHit(r,contracts,selected)).length;
   info.textContent='TradFi '+univ.length+' · phân tích LIVE '+good+' · 52W LIVE '+full+' · lịch sử ngắn '+short+' · ATH/ATL xác minh '+[...fresh.values()].filter(r=>r.monthly?.ok).length+'/'+univ.length+' · tín hiệu '+hits+' · phản ứng '+[...fresh.values()].filter(r=>hit(r)&&E.analysisFresh(deepCache.get(r.sym),r.b,tf)&&Number.isFinite(deepCache.get(r.sym)?.data?.cvd)).length+'/'+hits+' · '+new Date().toLocaleTimeString()+' · LIVE = giá lúc quét; CP chỉ đối chiếu.';
   status.textContent=running?'ON':'OFF';void loadMtf();await notifySession147(fresh.values(),token,signal);for(const r of fresh.values()){if(signal.aborted||token!==generation)break;await notify(effective(r),token,signal)}
  }catch(e){if(token===generation){info.textContent='Lỗi quét: '+String(e.message||e);status.textContent='LỖI';if(/418|429/.test(String(e.message)))backoff=120000}}
  finally{clearTimeout(timeout);busy=false;abort=null;if(running&&token===generation)schedule(token)}
 }
 let backoff=0;
 async function loadMtf(){
  if(!cfg.mtf||!running||mtfBusy||Date.now()<mtfNext)return;
  const candidates=[...lastRows.values()].map(effective).filter(r=>E.nativeHit(r,contracts,selected));
  candidates.sort((a,b)=>(mtfCache.get(a.sym)?.at||0)-(mtfCache.get(b.sym)?.at||0)||E.ageOrder(contracts.get(a.sym),contracts.get(b.sym)));
  const ids=[...new Set([...candidates.map(r=>r.sym),...mtfQueue])].filter(s=>candidates.some(r=>r.sym===s)&&(!mtfCache.has(s)||Date.now()-mtfCache.get(s).at>180000)).slice(0,3);
  if(!ids.length)return;mtfBusy=true;mtfNext=Date.now()+20000;const token=generation;
  try{for(const sym of ids){const frames={},structures={};for(const tf of ['1m','5m','15m','1h','4h','1w']){if(!running||token!==generation||!cfg.mtf||!E.nativeHit(effective(lastRows.get(sym)||{}),contracts,selected))break;try{const bars=await get('/fapi/v1/klines',{symbol:sym,interval:tf,limit:['1h','4h','1w'].includes(tf)?90:22},AbortSignal.timeout(10000));if(tf!=='1w')frames[tf]=E.reactionSummary(bars);if(['1h','4h','1w'].includes(tf))structures[tf]=E.chartStructure(bars)}catch(e){if(/418|429/.test(String(e.message))){mtfNext=Date.now()+120000;return}if(tf!=='1w')frames[tf]=null}}if(token!==generation||!running)return;mtfCache.set(sym,{at:Date.now(),frames,structures});mtfQueue.delete(sym);queueRender()}}finally{mtfBusy=false}
 }
 function schedule(token){clearTimeout(timer);timer=setTimeout(()=>{backoff=0;void scan(token)},backoff||30000)}
 run.onclick=()=>{running=!running;generation++;clearTimeout(timer);if(!running){stopStocks();manualExternal=false;abort?.abort();clearTimeout(externalTimer);externalTimer=0;}root.dataset.running=running?'1':'0';run.textContent=running?'DỪNG QUÉT':'BẬT QUÉT';status.textContent=running?'ON':'OFF';if(running){startStocks();const t=generation;if(busy)schedule(t);else void scan(t)}};
 $('[data-once]').onclick=()=>{if(!busy){if(!running&&cfg.stockFeed){clearTimeout(stockOnce);stockOnce=setTimeout(()=>{stockOnce=0;if(!running)stopStocks()},90000);startStocks()}clearTimeout(timer);void scan(generation)}};
 window.addEventListener('pagehide',stopStocks);
}
export function applyTradfi52R1(html){
 if(!html.includes('vr249controls'))throw Error('BOT09 dashboard anchor missing');
 if(html.includes('id="bot09Tradfi52R1"'))throw Error('Duplicate BOT09');
 const js='('+bot09Browser.toString()+')('+tradfi52Engine.toString()+');';new Function(js);
 return html+'<script id="bot09Tradfi52R1">'+js+'</script>';
}
