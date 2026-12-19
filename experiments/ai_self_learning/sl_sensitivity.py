"""Independent hypothetical trade diagnostics, not a portfolio or liquidation simulator."""
import argparse,json,math
from pathlib import Path
from bisect import bisect_left

def evaluate(signals,candles,margin=100,leverage=100,fee=.0005,slippage=.0005):
    if margin<=0 or not 1<=leverage<=100: raise ValueError("Invalid settings")
    results={k:[] for k in ("1ATR","1.5ATR","2ATR","3ATR","50pct_margin","structure")}
    for s in signals:
        if s.get("status")!="research_candidate": continue
        rows=sorted(candles.get(s["symbol"]+"/"+s["interval"],[]),key=lambda r:int(r[0]))
        i=bisect_left([int(r[0]) for r in rows],int(s["asof"]))
        if i<20 or i+12>len(rows): continue
        from history import INTERVALS
        step=INTERVALS[s["interval"]]
        if int(rows[i][0])-int(s["asof"])>=step or any(int(b[0])-int(a[0])!=step for a,b in zip(rows[i-20:i+12],rows[i-19:i+12])): continue
        d={"LONG":1,"SHORT":-1}[s["direction"]]; entry=float(rows[i][1])*(1+d*slippage); atr=float(s["atr"])
        if not math.isfinite(atr) or atr<=0 or entry<=0: continue
        qty=margin*leverage/entry; target=entry+d*2*atr
        structural=(entry-min(float(r[3]) for r in rows[i-20:i])) if d==1 else (max(float(r[2]) for r in rows[i-20:i])-entry)
        distances={"1ATR":atr,"1.5ATR":1.5*atr,"2ATR":2*atr,"3ATR":3*atr,"50pct_margin":entry*.5/leverage,"structure":max(atr*.1,structural+atr*.1)}
        for name,dist in distances.items():
            stop=entry-d*dist
            # Zero-equity boundary is an optimistic outer bound, not exchange liquidation.
            boundary=entry*(1-d/leverage)
            if d*(stop-boundary)<=0:
                results[name].append(dict(status="stop_beyond_zero_equity_bound"));continue
            reason="timeout"; price=float(rows[i+11][4]); hit=None
            for j,r in enumerate(rows[i:i+12]):
                adverse=float(r[3] if d==1 else r[2]); favorable=float(r[2] if d==1 else r[3])
                if d*(adverse-boundary)<=0: reason="liquidation_uncertain";hit=j;break
                if d*(adverse-stop)<=0: reason="stop";price=min(stop,float(r[1])) if d==1 else max(stop,float(r[1]));hit=j;break
                if d*(favorable-target)>=0: reason="target";price=target;hit=j;break
            if reason=="liquidation_uncertain": results[name].append(dict(status=reason));continue
            exit=price*(1-d*slippage); pnl=qty*d*(exit-entry)-qty*(entry+exit)*fee
            recovered=reason=="stop" and any(d*(float(r[2] if d==1 else r[3])-target)>=0 for r in rows[i+hit+1:i+12])
            results[name].append(dict(status="hypothetical",pnl=pnl,reason=reason,recovered=recovered,stop_pct=100*dist/entry))
    common=[i for i in range(len(results["1ATR"])) if all(items[i]["status"]=="hypothetical" for items in results.values())]
    summary={}
    for name,items in results.items():
        valid=[x for x in items if x["status"]=="hypothetical"]
        summary[name]=dict(candidates=len(items),evaluated=len(valid),excluded=len(items)-len(valid),stop_count=sum(x["reason"]=="stop" for x in valid),stop_then_target=sum(x["recovered"] for x in valid),hypothetical_pnl=sum(x["pnl"] for x in valid),common_count=len(common),common_pnl=sum(items[i]["pnl"] for i in common) if common else None,loss_over_half_margin=sum(x["pnl"]<-.5*margin for x in valid))
    return dict(mode="offline_sl_diagnostic",execution="disabled",margin=margin,leverage=leverage,summary=summary,common_count=len(common),note="Not comparable portfolio PnL: overlapping trades and unequal exclusions. Actual liquidation requires mark price, maintenance tiers and funding; no safety guarantee.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    d=json.loads(Path(a.input).read_text());Path(a.out).write_text(json.dumps(evaluate(d["signals"],d["candles"]),indent=2))
