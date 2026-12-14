// R2: conservative US-listed mapping. Do not infer unknown symbols.
const NASDAQ='AAPL MSFT NVDA TSLA AMZN GOOG GOOGL META AMD AVGO INTC QCOM MU AMAT LRCX ASML ADI KLAC ARM PLTR COIN MSTR HOOD APP NFLX ADBE CRWD PANW SNPS CDNS AMGN GILD REGN VRTX MRNA PEP COST SBUX MDLZ PYPL ABNB ROKU SOFI RIVN LCID SMCI MAR BKNG MELI JD BIDU PDD TCOM NTES BILI IQ ZS DDOG TEAM OKTA MDB DOCU AFRM UPST ALAB AAOI AKAM CRDO MRVL ON WDC STX SNDK BNTX GTLB NVDL IBIT IBKR ASTS AXTI DJT IREN ONDS AMDL DUOL INTU ISRG TXN WMT USAR LITE CSCO'.split(' ');
const NYSE='ABBV ACN BABA BA BAC C CAT CVX DIS DELL EBAY EQT F GM GS HD IBM JNJ JPM KO LLY MA MCD MRK NKE ORCL PFE PG RTX T TM UBER UNH V VZ XOM AMC CRM NOW SPOT TSM SAP NVO NIO SHOP NET RBLX CRCL CCJ ETN RDDT HIMS GLW MDT ABT BLK BX DHR MS SCHW SNOW WFC'.split(' ');
const ETF='SPY IWM DIA VOO VTI EFA EEM EWJ EWT EWY EWZ GLD SLV USO UNG XLE XLF XLK XLU XLY XLP XLV XLI XLB XLC XLRE ARTY TSLL ARKK IEFA JEPI SCHD TLT VEA VUG VWO'.split(' ');
const NASDAQ_ETF='QQQ QQQM TQQQ SQQQ SOXX JEPQ SMH'.split(' ');
const MAP=new Map();
for(const [list,exchange,type] of [[NASDAQ,'NASDAQ','stock'],[NYSE,'NYSE','stock'],[ETF,'NYSE Arca','etf'],[NASDAQ_ETF,'NASDAQ','etf']])for(const s of list)MAP.set(s.replace('.','')+'USDT',{symbol:s,exchange,type});
// Official Binance announcements/academy: Feb 9, Mar 26, Apr 6/20, Sep 2, Nov 18 2026.
// Candidate symbol mapping alone never authorizes LIVE cross-source alerts.
// XLE is catalogued under NYSE by Twelve Data; keep its identity separate from other listings.
MAP.set('XLEUSDT',{symbol:'XLE',exchange:'NYSE',type:'etf'});
const VERIFIED=new Set('MSTR AMZN CRCL COIN PLTR META NVDA GOOGL QQQ SPY AAPL TSM MSFT AVGO BABA TSLA DDOG TEAM MDB ZS GTLB NVDL TSLL SOXX IBIT ARTY CCJ ETN DELL IBM NOW CRM IREN ONDS ADBE GLW STX ASML IBKR MDT JNJ AMDL NIO AMD QCOM USAR LITE ORCL DIS UBER CSCO HD INTC HOOD'.split(' '));
export function mapping09(symbol){const m=MAP.get(symbol);return m?{...m,official:VERIFIED.has(m.symbol)}:null}
export function verified09(){return [...MAP.keys()].filter(s=>mapping09(s).official)}
const DAY=86400000;
export function summarizeUnderlying09(payload,expected,now=Date.now()){
 const meta=payload?.meta||{}, sym=String(meta.symbol||'').toUpperCase(),exchange=String(meta.exchange||'').toUpperCase().replace(/[^A-Z0-9]/g,''),wanted=expected.exchange.toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(sym!==expected.symbol.toUpperCase()||String(meta.currency||'').toUpperCase()!=='USD'||exchange!==wanted)return {ok:false,code:'IDENTITY',reason:'Không khớp mã/sàn/USD'};
 if(!Array.isArray(payload.values))return {ok:false,code:'NO_SERIES',reason:'Thiếu lịch sử'};
 // Daily timestamps are exchange-local. Exclude today's US session even if currently closed.
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));const today=parts.year+'-'+parts.month+'-'+parts.day;
 const t=Date.parse(today+'T00:00:00Z'),start=t-364*DAY,days=new Map();
 if(!Number.isFinite(t))return {ok:false,code:'DATE_PARSE',reason:'Không xác định ngày giao dịch'};
 for(const r of payload.values){const date=String(r.datetime||''),at=Date.parse(date+'T00:00:00Z'),h=Number(r.high),l=Number(r.low),c=Number(r.close);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(at)||at>=t||![h,l,c].every(x=>Number.isFinite(x)&&x>0)||h<c||l>c)continue;
  days.set(at,{h,l,c,date});}
 const all=[...days].sort((a,b)=>a[0]-b[0]),inWindow=all.filter(([at])=>at>=start);
 const last=inWindow.at(-1),first=inWindow[0];
 // Require an older observation to prove listing history spans the boundary; tolerate exchange holidays.
 if(!all.some(([at])=>at<=start)||inWindow.length<220||!first||first[0]-start>7*DAY||!last||t-last[0]>5*DAY)return {ok:false,code:'COVERAGE',reason:'Chưa đủ độ phủ 52 tuần giao dịch',count:inWindow.length};
 for(let i=1;i<inWindow.length;i++)if(inWindow[i][0]-inWindow[i-1][0]>7*DAY)return {ok:false,code:'GAP',reason:'Lịch sử gián đoạn',count:inWindow.length};
 return {ok:true,high:Math.max(...inWindow.map(x=>x[1].h)),low:Math.min(...inWindow.map(x=>x[1].l)),price:last[1].c,asOf:last[1].date,count:inWindow.length,source:'Twelve Data · '+expected.symbol+' / '+expected.exchange,reference:true,underlying:expected.symbol,official:expected.official===true,recent:inWindow.slice(-5).map(x=>({date:x[1].date,close:x[1].c}))};
}
export async function history09(request,env,storage,fetcher=(url,opts)=>globalThis.fetch(String(url),opts),now=Date.now()){
 const symbol=new URL(request.url).searchParams.get('symbol')||'',m=mapping09(symbol);
 const out=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 if(!m)return out({ok:false,reason:'Chưa ánh xạ tài sản gốc'},404);
 const apiKey=typeof env.TWELVE_DATA_API_KEY==='string'?env.TWELVE_DATA_API_KEY.trim():'';
 if(!apiKey)return out({ok:false,code:'NO_KEY',reason:'Thiếu TWELVE_DATA_API_KEY'},503);
 if(!/^[\x21-\x7e]+$/.test(apiKey))return out({ok:false,code:'KEY_FORMAT',reason:'API Key có khoảng trắng hoặc ký tự không hợp lệ'},401);
 const cacheKey=(symbol==='XLEUSDT'?'hist:r5-xle-nyse:':symbol==='WMTUSDT'?'hist:r5-wmt-nasdaq:':'hist:r5:')+symbol,cached=await storage.get(cacheKey);
 if(cached&&now<cached.until)return out(cached.data?.ok?{...cached.data,official:m.official===true}:cached.data);
 const minute=Math.floor(now/60000),day=Math.floor(now/DAY);
 const permit=await storage.transaction(async tx=>{const p=await tx.get('historyBudget')||{};const mc=p.minute===minute?p.mc:0,dc=p.day===day?p.dc:0;if(mc>=6||dc>=300)return false;await tx.put('historyBudget',{minute,day,mc:mc+1,dc:dc+1});return true});
 if(!permit)return out({ok:false,code:'LOCAL_LIMIT',reason:'Giới hạn lượt của BOT09'},429);
 let stage='URL',timer;const controller=new AbortController();
 try{
  const url=new URL('https://api.twelvedata.com/time_series');for(const [k,v] of Object.entries({symbol:m.symbol,exchange:m.exchange,interval:'1day',outputsize:'300',adjust:'splits'}))url.searchParams.set(k,v);
  stage='FETCH';timer=setTimeout(()=>controller.abort(),15000);
  const r=await fetcher(url,{headers:{Authorization:'apikey '+apiKey,Accept:'application/json'},redirect:'manual',signal:controller.signal});
  stage='RESPONSE';if(r.status>=300&&r.status<400)return out({ok:false,code:'REDIRECT',reason:'Twelve Data trả chuyển hướng HTTP '+r.status+'; đã chặn để bảo vệ API Key'},502);
  let payload;try{payload=await r.json()}catch{return out({ok:false,code:'NON_JSON',reason:'Nguồn ngoài trả dữ liệu không phải JSON (HTTP '+r.status+')'},502)}
  const code=Number(payload?.code)||r.status;
  if(code===429||r.status===429)return out({ok:false,code:'PROVIDER_429',reason:'Twelve Data: hết hạn mức API'},429);
  if(code===401||r.status===401)return out({ok:false,code:'PROVIDER_401',reason:'Twelve Data: API Key không hợp lệ (401)'},401);
  if(code===403||r.status===403){const data={ok:false,code:'PROVIDER_403',reason:'Twelve Data: chưa có quyền truy cập mã (403)'};await storage.put(cacheKey,{data,until:now+12*3600000});return out(data)}
  if(code>=500||r.status>=500)return out({ok:false,code:'PROVIDER_5XX',reason:'Twelve Data: lỗi máy chủ ('+r.status+')'},502);
  if(!r.ok||payload?.status==='error'){const data={ok:false,code:'PROVIDER_'+(Number.isInteger(code)&&code>=400&&code<500?code:'ERROR'),reason:'Twelve Data: yêu cầu bị từ chối ('+(Number.isInteger(code)&&code>=400&&code<500?code:'không rõ')+')'};await storage.put(cacheKey,{data,until:now+(code===404?12*3600000:15*60000)});return out(data)}
  stage='VALIDATION';const data=summarizeUnderlying09(payload,m,now);stage='CACHE';await storage.put(cacheKey,{data,until:now+(data.ok?12*3600000:15*60000)});return out(data);
 }catch(e){const msg=String(e?.message||'');const kind=controller.signal.aborted||e?.name==='TimeoutError'?'TIMEOUT':/illegal invocation/i.test(msg)?'INVOCATION':/invalid header|header value/i.test(msg)?'HEADER':/dns|resolve|enotfound/i.test(msg)?'DNS':/tls|ssl|certificate/i.test(msg)?'TLS':/network|fetch failed|connection|internal error/i.test(msg)?'CONNECTION':e?.name==='TypeError'?'TYPE_ERROR':'RUNTIME';return out({ok:false,code:stage+'_'+kind,reason:'Twelve Data: lỗi bước '+stage+' / '+kind},502)}finally{if(timer)clearTimeout(timer)}
}
export function mapped09(){return [...MAP.keys()]}
