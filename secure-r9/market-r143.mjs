// R143: public market context only; no credentials, orders or extra sockets.
export function marketEngineR143(){
 const num=x=>x===null||x===undefined||x===''?NaN:Number(x),finite=Number.isFinite;
 function oi(rows,sym,now){if(!Array.isArray(rows)||rows.length<13)return null;const a=rows.slice(-13).map(r=>({t:num(r.timestamp),q:num(r.sumOpenInterest),sym:r.symbol}));if(a.some((r,i)=>r.sym!==sym||!finite(r.t)||!finite(r.q)||r.q<=0||i&&r.t-a[i-1].t!==300000)||a.at(-1).t>now+1000||now-a.at(-1).t>600000)return null;return {at:a.at(-1).t,pct:100*(a.at(-1).q/a[0].q-1)};}
 function funding(r,sym,now){const t=num(r?.time),f=num(r?.lastFundingRate),m=num(r?.markPrice),i=num(r?.indexPrice);if(r?.symbol!==sym||!finite(t)||t>now+1000||now-t>120000||!finite(f)||!(m>0&&i>0))return null;return {at:t,pct:f*100,basis:100*(m/i-1),next:num(r.nextFundingTime)};}
 function cvd(rows,now){if(!Array.isArray(rows))return null;const a=rows.filter(r=>Array.isArray(r)&&num(r[6])<now).slice(-12);if(a.length!==12)return null;let q=0,d=0;for(let i=0;i<a.length;i++){const r=a[i],t=num(r[0]),c=num(r[6]),v=num(r[7]),b=num(r[10]);if(![t,c,v,b].every(finite)||c!==t+299999||i&&t-num(a[i-1][0])!==300000||v<0||b<0||b>v)return null;q+=v;d+=2*b-v;}const at=num(a.at(-1)[6]);return q>0&&now-at<=600000?{at,pct:100*d/q,delta:d,volume:q}:null;}
 // Approximate bar-based volume profile: allocate each closed candle's quote volume evenly over its price range.
 function profile(rows){if(!Array.isArray(rows)||rows.length<20)return null;const low=Math.min(...rows.map(r=>r[3])),high=Math.max(...rows.map(r=>r[2])),width=(high-low)/32;if(!(width>0))return null;const bins=Array(32).fill(0);for(const r of rows){const l=r[3],h=r[2],v=r[6];if(![l,h,v].every(finite)||h<l||v<0)return null;const idx=x=>Math.min(31,Math.max(0,Math.floor((x-low)/width)));if(h===l){bins[idx(l)]+=v;continue;}for(let j=idx(l);j<=idx(h);j++){const overlap=Math.max(0,Math.min(h,low+(j+1)*width)-Math.max(l,low+j*width));bins[j]+=v*overlap/(h-l);}}const total=bins.reduce((s,x)=>s+x,0);if(!(total>0))return null;const p=bins.indexOf(Math.max(...bins));let l=p,h=p,sum=bins[p];while(sum<.7*total&&(l>0||h<31)){if(h<31&&(l===0||bins[h+1]>bins[l-1]))sum+=bins[++h];else sum+=bins[--l];}return {poc:low+(p+.5)*width,val:low+l*width,vah:low+(h+1)*width,bars:rows.length};}
 return {oi,funding,cvd,profile};
}
export function marketBrowserR143(make){
 const E=make(),cache=new Map(),active=new Map();let next=0,paused=0,requests=0;const TTL=90000;
 const valid=s=>/^[A-Z0-9_]{2,30}USDT$/.test(s);
 async function get(url){if(Date.now()<paused)throw Error('API nghỉ');requests++;const r=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(4500)});if(r.status===429||r.status===418){paused=Date.now()+Math.max(60000,Number(r.headers.get('Retry-After')||0)*1000||0);throw Error('API '+r.status);}if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
 function cached(sym,now=Date.now()){const x=cache.get(sym);return x&&now-x.at<=TTL?x:null;}
 function ensure(sym,now=Date.now()){if(!valid(sym))return null;const v=cached(sym,now);if(v)return v;if(active.has(sym))return null;if(active.size||now<next||now<paused)return null;next=now+12000;const s=encodeURIComponent(sym),f='https://fapi.binance.com';const endpoints=[f+'/futures/data/openInterestHist?symbol='+s+'&period=5m&limit=13',f+'/fapi/v1/premiumIndex?symbol='+s,'https://data-api.binance.vision/api/v3/klines?symbol='+s+'&interval=5m&limit=13'];
 const job=Promise.allSettled(endpoints.map(get)).then(a=>{const t=Date.now(),val=i=>a[i].status==='fulfilled'?a[i].value:null,x={at:t,oi:E.oi(val(0),sym,t),funding:E.funding(val(1),sym,t),spot:E.cvd(val(2),t),errors:a.map(z=>z.status==='rejected'?String(z.reason?.message||'lỗi'):null)};cache.delete(sym);cache.set(sym,x);if(cache.size>60)cache.delete(cache.keys().next().value);}).finally(()=>active.delete(sym));active.set(sym,job);return null;}
 window.vietMarketR143=Object.freeze({ensure,cached,pending:s=>active.has(s),stats:()=>({requests,active:active.size,cache:cache.size,paused:Date.now()<paused})});
}
export function marketSelfTestR143(){
 const E=marketEngineR143(),now=1700000400000,rows=Array.from({length:13},(_,i)=>({symbol:'BTCUSDT',timestamp:now-(12-i)*300000,sumOpenInterest:100+i}));if(Math.abs(E.oi(rows,'BTCUSDT',now).pct-12)>1e-8||E.oi(rows,'ETHUSDT',now)!==null||E.oi(rows, 'BTCUSDT',now+900000)!==null)throw Error('R143 OI fixture');
 const k=Array.from({length:12},(_,i)=>[now-(12-i)*300000,100,101,99,100,1,now-(11-i)*300000-1,100,1,1,70]);if(E.cvd(k,now).pct!==40||E.cvd(k.slice(1),now)!==null)throw Error('R143 CVD fixture');
 const p=E.profile(Array.from({length:30},()=>[0,100,101,99,100,0,100,50]));if(!p||p.val>p.poc||p.poc>p.vah||p.bars!==30)throw Error('R143 profile fixture');
 return true;
}
export function applyMarketR143(html){marketSelfTestR143();const js='('+marketBrowserR143.toString()+')('+marketEngineR143.toString()+');';new Function(js);return html+'<script id="vietMarketR143Script">'+js+'</script>';}
