"""Offline paper replay only. No exchange credentials, orders or leverage."""
import argparse,json,math
from pathlib import Path

def replay(signals,candles,capital=1000.,risk=.01,fee=.0005,slippage=.0005):
    if not all(math.isfinite(x) for x in (capital,risk,fee,slippage)) or capital<=0 or not 0<risk<=.02 or not 0<=fee<.01 or not 0<=slippage<.01: raise ValueError("Invalid paper settings")
    equity=capital; trades=[]; seen=set(); busy_until=-1; peak=capital; drawdown=0
    for s in sorted(signals,key=lambda x:x["asof"]):
        if s.get("status")!="research_candidate": continue
        key=(s["symbol"],s["interval"],s["direction"],s["asof"])
        if key in seen or s["asof"]<=busy_until: continue
        seen.add(key)
        d={"LONG":1,"SHORT":-1}[s["direction"]]
        atr=float(s["atr"])
        if not math.isfinite(atr) or atr<=0: continue
        rows=sorted([r for r in candles.get(s["symbol"]+"/"+s["interval"],[]) if int(r[0])>=s["asof"]],key=lambda r:int(r[0]))[:12]
        if len(rows)!=12: continue
        from history import INTERVALS
        step=INTERVALS[s["interval"]]
        if int(rows[0][0])-s["asof"]>=step or any(int(b[0])-int(a[0])!=step for a,b in zip(rows,rows[1:])): continue
        entry=float(rows[0][1])*(1+d*slippage)
        stop=entry-d*atr; target=entry+d*2*atr
        if min(entry,stop,target)<=0: continue
        qty=min(equity*risk/(atr+entry*(2*fee+2*slippage)),equity/(entry*(1+fee)))
        exit_price=float(rows[-1][4]); reason="timeout"; end=int(rows[-1][6])
        for r in rows:
            op,hi,lo=map(float,r[1:4])
            hit_stop=lo<=stop if d==1 else hi>=stop
            hit_target=hi>=target if d==1 else lo<=target
            if hit_stop or hit_target:
                if hit_stop:
                    exit_price=min(op,stop) if d==1 else max(op,stop)
                    reason="stop_ambiguous" if hit_target else "stop"
                else: exit_price=target;reason="target"
                end=int(r[6]);break
        exit_price*=1-d*slippage
        costs=qty*(entry+exit_price)*fee
        pnl=qty*d*(exit_price-entry)-costs
        equity+=pnl;peak=max(peak,equity);drawdown=max(drawdown,(peak-equity)/peak)
        busy_until=end
        trades.append(dict(symbol=s["symbol"],interval=s["interval"],direction=s["direction"],model=s.get("model","unknown"),asof=s["asof"],entry=entry,stop=stop,target=target,exit=exit_price,quantity=qty,fees=costs,pnl=pnl,reason=reason,equity=equity,closed_at=end))
        if equity<=0: break
    return dict(mode="offline_paper",execution="disabled",initial_capital=capital,equity=equity,pnl=equity-capital,max_drawdown=drawdown,trades=trades,wins=sum(t["pnl"]>0 for t in trades),losses=sum(t["pnl"]<0 for t in trades))
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);p.add_argument("--capital",type=float,default=1000);a=p.parse_args()
    data=json.loads(Path(a.input).read_text())
    Path(a.out).write_text(json.dumps(replay(data["signals"],data["candles"],capital=a.capital),indent=2))
if __name__=="__main__": main()
