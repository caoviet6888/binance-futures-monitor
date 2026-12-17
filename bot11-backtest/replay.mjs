// R183 BOT11 / offline independent signal replay prototype.
// Observations are timestamped price samples, not OHLC or actual exchange fills.
// Entry only after signal timestamp; limit fills are approximations (no queue or depth).
// SL/TP fill on first subsequent observed price with adverse slippage.
// No exchange credentials, fetch, order placement, funding, leverage/liquidation, or shared portfolio capital.
// Times in milliseconds; fee/slippage in basis points per side. Each trade replay is independent.
// Run selfTest() from a local ES module import.

export function replaySignal(signal, observations, config = {}) {
  const { side, time, entry, stop, target, expiry = Infinity } = signal;
  const { notional = 100, feeBps = 5, slipBps = 2, latencyMs = 0 } = config;
  const nums = [time, stop, target, notional, feeBps, slipBps, latencyMs];
  if (!nums.every(Number.isFinite) || !["LONG","SHORT"].includes(side) || stop <= 0 || target <= 0 || notional <= 0 || feeBps < 0 || slipBps < 0 || slipBps >= 10000 || latencyMs < 0 || !(expiry > time) || (side === "LONG" ? stop >= target : stop <= target)) throw new Error("Invalid signal/config");
  if (entry != null && (!Number.isFinite(entry) || entry <= 0 || !(Math.min(stop,target) < entry && entry < Math.max(stop,target)))) throw new Error("Invalid entry");
  const dir = side === "LONG" ? 1 : -1;
  let fill = null, lastTime = -Infinity;
  for (const tick of observations) {
    const { time: t, price } = tick;
    if (!Number.isFinite(t) || t <= lastTime || !Number.isFinite(price) || price <= 0) throw new Error("Observations must be strictly chronological, positive and finite");
    lastTime = t;
    if (!fill) {
      if (t <= time || t < time + latencyMs) continue;
      if (t >= expiry) return { status: "EXPIRED", bot: signal.bot };
      if (entry != null && dir * (price-entry) > 0) continue;
      const p = price * (1 + dir * slipBps / 10000);
      const fillPrice = entry == null ? p : dir === 1 ? Math.min(entry,p) : Math.max(entry,p);
      if (dir*(fillPrice-stop) <= 0 || dir*(target-fillPrice) <= 0) return { status:"INVALIDATED_BEFORE_ENTRY", bot:signal.bot };
      fill = { time:t, price:fillPrice, qty:notional/fillPrice };
      continue;
    }
    const reason = dir*(price-stop) <= 0 ? "SL" : dir*(price-target) >= 0 ? "TP" : null;
    if (!reason) continue;
    const exitPrice = price*(1-dir*slipBps/10000);
    const gross = dir*(exitPrice-fill.price)*fill.qty;
    const fees = (fill.price+exitPrice)*fill.qty*feeBps/10000;
    return {status:"CLOSED",bot:signal.bot,side,reason,entryTime:fill.time,entryPrice:fill.price,exitTime:t,exitPrice,grossPnl:gross,fees,netPnl:gross-fees,returnOnNotional:(gross-fees)/notional};
  }
  return fill ? {status:"OPEN",bot:signal.bot,entryTime:fill.time,entryPrice:fill.price} : {status:lastTime >= expiry ? "EXPIRED":"UNFILLED",bot:signal.bot};
}

export function summarize(results) {
  const groups = {};
  for (const r of results) {
    const key = String(r.bot ?? "UNKNOWN");
    if (!Object.hasOwn(groups,key)) Object.defineProperty(groups,key,{value:{signals:0,closed:0,wins:0,grossWins:0,grossLosses:0,netPnl:0,statuses:{}},enumerable:true});
    const g = groups[key];
    g.signals++;
    g.statuses[r.status] = (g.statuses[r.status] || 0)+1;
    if (r.status !== "CLOSED") continue;
    g.closed++;
    g.netPnl += r.netPnl;
    if (r.netPnl>0) {g.wins++;g.grossWins+=r.netPnl;}
    if (r.netPnl<0) g.grossLosses-=r.netPnl;
  }
  for (const g of Object.values(groups)) {
    g.winRate = g.closed ? g.wins/g.closed : null;
    g.profitFactor = g.grossLosses ? g.grossWins/g.grossLosses : null;
    g.expectancy = g.closed ? g.netPnl/g.closed : null;
  }
  return groups;
}

export function selfTest() {
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  const s={bot:"04",side:"LONG",time:10,entry:100,stop:95,target:105,expiry:50};
  const c={notional:100,feeBps:0,slipBps:0};
  const tick=(time,price)=>({time,price});
  let r=replaySignal(s,[tick(10,99),tick(11,100),tick(12,106)],c);
  assert(r.status==="CLOSED"&&r.entryTime===11&&r.reason==="TP"&&r.netPnl===6,"causal long");
  r=replaySignal(s,[tick(11,100),tick(12,90)],c);
  assert(r.reason==="SL"&&r.netPnl===-10,"gap stop");
  r=replaySignal({...s,side:"SHORT",stop:105,target:95},[tick(11,100),tick(12,94)],c);
  assert(r.netPnl===6,"short");
  r=replaySignal(s,[tick(11,100),tick(12,106)],{...c,feeBps:5,slipBps:2});
  assert(r.netPnl<6&&r.fees>0,"costs");
  assert(replaySignal(s,[tick(11,101),tick(50,99)],c).status==="EXPIRED","expiry");
  assert(replaySignal(s,[tick(11,100)],c).status==="OPEN","no forced close");
  assert(replaySignal(s,[tick(11,100)],{...c,latencyMs:2}).status==="UNFILLED","latency");
  let rejected=false;try{replaySignal(s,[tick(11,101),tick(10,100)],c)}catch{rejected=true}assert(rejected,"chronology");
  assert(summarize([r])["04"].closed===1,"summary");
  return "9 assertions passed";
}
