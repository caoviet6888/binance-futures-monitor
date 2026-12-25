// R182.2 Wyckoff lab: transport-independent, disabled by default.
export function createWyckoffAdapter(send) {
  if (typeof send !== 'function') throw new TypeError('send required');
  let enabled=false, busy=false;
  const last=new Map();
  return Object.freeze({
    enable(value){enabled=value===true;},
    async feed(snapshot, now=Date.now()){
      if(!enabled) return {status:'DISABLED'};
      if(busy) return {status:'BUSY'};
      const {symbol,ts,candles,flow}=snapshot||{};
      const keys=['price','previous_delta','delta','spot_delta','volume_ratio','absorption_move','oi_change'];
      if(!['BTCUSDT','ETHUSDT'].includes(symbol)||!Number.isSafeInteger(ts)||!Number.isSafeInteger(now)||ts<0||ts>now||now-ts>5000||!Array.isArray(candles)||candles.length<21||candles.length>120||!flow||flow.ts!==ts||!keys.every(k=>Number.isFinite(flow[k]))||flow.price<=0||flow.volume_ratio<0||['previous_delta','delta','spot_delta'].some(k=>Math.abs(flow[k])>1)) return {status:'INVALID'};
      if(ts<=(last.get(symbol)??-1)) return {status:'IGNORED'};
      if(!candles.every((r,i)=>Array.isArray(r)&&r.length>=7&&Number.isSafeInteger(r[0])&&r[6]===r[0]+899999&&r[6]<ts&&r.slice(1,6).every(v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v)))&&r.slice(1,5).every(v=>Number(v)>0)&&Number(r[5])>=0&&(!i||r[0]-candles[i-1][0]===900000))||ts-candles.at(-1)[6]>901000) return {status:'INVALID'};
      busy=true;
      try {
        const result=await send(JSON.parse(JSON.stringify(snapshot)));
        if(!result||result.symbol!==symbol||result.ts!==ts||result.mode!=='SHADOW_ONLY') throw new Error('unverified response');
        last.set(symbol,ts);return result;
      } catch(e){enabled=false;return {status:'FAULT',reason:String(e)};}
      finally{busy=false;}
    }
  });
}
