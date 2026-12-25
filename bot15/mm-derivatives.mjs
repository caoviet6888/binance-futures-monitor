// BOT15 V0.4 public derivatives observations; no dealer positioning inference.
export function summarizeOptions(instruments,summaries,now=Date.now()){
 const byName=new Map(summaries.map(x=>[x.instrument_name,x]));
 const groups=new Map();
 for(const i of instruments){
 if(i.expiration_timestamp<=now)continue;
 const s=byName.get(i.instrument_name),oi=Number(s?.open_interest);
 if(!s||!Number.isFinite(oi)||oi<0)continue;
 const g=groups.get(i.expiration_timestamp)||{expiry:i.expiration_timestamp,callOI:0,putOI:0,notionalUSD:0,priced:0,count:0,strikes:{}};
 const type=i.option_type==='call'?'call':'put';
 g[type+'OI']+=oi;g.count++;
 const u=Number(s.underlying_price);
 if(Number.isFinite(u)&&u>0){g.notionalUSD+=oi*u;g.priced++}
 const k=g.strikes[i.strike]||{call:0,put:0};k[type]+=oi;g.strikes[i.strike]=k;
 groups.set(g.expiry,g);
 }
 return [...groups.values()].sort((a,b)=>a.expiry-b.expiry).map(g=>({...g,hoursToExpiry:(g.expiry-now)/3600000,putCallRatio:g.callOI?g.putOI/g.callOI:null,notionalPartial:g.priced!==g.count}));
}
export async function scanOptions(currency='BTC',signal){
 if(!['BTC','ETH'].includes(currency))throw Error('Unsupported currency');
 const get=async method=>{const r=await fetch('https://www.deribit.com/api/v2/public/'+method,{signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j.error||!Array.isArray(j.result))throw Error('Deribit response');return j.result};
 const q='?currency='+currency+'&kind=option';
 const [i,s]=await Promise.all([get('get_instruments'+q+'&expired=false'),get('get_book_summary_by_currency'+q)]);
 return {currency,observedAt:Date.now(),expiries:summarizeOptions(i,s),dealerGamma:null,warning:'Gross OI is not dealer net exposure; USD notional assumes coin-denominated OI.'};
}
export function observeLiquidations(symbol,onEvent,onStatus=()=>{}){
 if(!['BTCUSDT','ETHUSDT'].includes(symbol))throw Error('Unsupported symbol');
 const ws=new WebSocket('wss://fstream.binance.com/ws/'+symbol.toLowerCase()+'@forceOrder');
 ws.onopen=()=>onStatus('connected');
 ws.onerror=()=>onStatus('error');
 ws.onclose=()=>onStatus('closed');
 ws.onmessage=e=>{try{const o=JSON.parse(e.data).o;if(!o||o.s!==symbol)return;const qty=+o.z,price=+o.ap;if(!(qty>0&&price>0))return;onEvent({symbol,time:o.T,side:o.S==='BUY'?'SHORT':'LONG',observedOrderFilledNotional:qty*price,orderStatus:o.X,coverage:'sampled stream; not complete liquidation totals'});}catch{onStatus('invalid_message')}};
 return ()=>ws.close();
}
