import { replaySignal, summarize, selfTest } from './replay.mjs';
export function runBatch(data, cfg, bot='ALL') {
  if (!data || !Array.isArray(data.signals) || !data.prices || typeof data.prices !== 'object' || data.signals.length>500) throw Error('JSON cần signals (tối đa 500) và prices theo mã.');
  const prices=new Map(); let count=0;
  for(const [symbol, ticks] of Object.entries(data.prices)){
    if(!/^[A-Z0-9_]{2,30}USDT$/.test(symbol)||!Array.isArray(ticks)) throw Error('Mã hoặc chuỗi giá không hợp lệ');
    count+=ticks.length; if(count>200000)throw Error('Tối đa 200.000 mẫu giá');
    let last=-Infinity;
    for(const t of ticks){if(!Number.isSafeInteger(t?.time)||t.time<=last||!Number.isFinite(t.price)||t.price<=0)throw Error('Giá phải dương và thời gian tăng nghiêm ngặt: '+symbol);last=t.time;}
    prices.set(symbol,ticks);
  }
  const ids=new Set(), selected=[];
  for(const s of data.signals){
    if(typeof s?.id!=='string'||!s.id||ids.has(s.id)||typeof s.bot!=='string'||!s.bot||!Number.isSafeInteger(s.time)||!prices.has(s.symbol))throw Error('Tín hiệu thiếu id/bot/time/symbol hoặc bị trùng');
    ids.add(s.id);if(bot==='ALL'||s.bot===bot)selected.push(s);
  }
  let work=0;
  const results=selected.map(s=>{
    const ticks=prices.get(s.symbol);work+=ticks.length;if(work>3000000)throw Error('Khối lượng quá lớn; chia nhỏ dữ liệu');
    const r=replaySignal(s,ticks,cfg);
    return {...r,id:s.id,symbol:s.symbol,frame:s.frame??null,side:s.side,signalTime:s.time};
  });
  const groups=summarize(results);
  return {results,groups,signals:selected.length,observations:count,mode:'INDEPENDENT_SIGNAL_REPLAY',limitations:['Không mô phỏng funding, thanh lý, độ sâu sổ lệnh, vốn dùng chung hoặc sinh tín hiệu lịch sử.','PnL chỉ tính lệnh đã đóng; OPEN không được tính là lãi/lỗ.','Mẫu giá không phải khớp lệnh thực tế; kết quả chỉ để nghiên cứu.']};
}
export function testBatch(){
 const data={signals:[{id:'1',bot:'04',symbol:'BTCUSDT',side:'LONG',time:10,entry:100,stop:95,target:105}],prices:{BTCUSDT:[{time:11,price:100},{time:12,price:106}],ETHUSDT:[{time:11,price:10},{time:12,price:1}]}};
 const cfg={notional:100,feeBps:0,slipBps:0,latencyMs:0};
 if(runBatch(data,cfg).results[0].netPnl!==6)throw Error('symbol isolation');
 if(runBatch(data,cfg,'07').signals!==0)throw Error('bot filter');
 let fail=false;try{runBatch({...data,signals:[...data.signals,...data.signals]},cfg)}catch{fail=true}if(!fail)throw Error('duplicate ID');
 fail=false;try{runBatch({...data,prices:{BTCUSDT:[{time:12,price:100},{time:11,price:106}]}},cfg)}catch{fail=true}if(!fail)throw Error('chronology');
 return selfTest()+'; 4 batch checks passed';
}
