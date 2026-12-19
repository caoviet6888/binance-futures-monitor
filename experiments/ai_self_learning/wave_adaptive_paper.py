"""Offline diagnostic only; no orders."""
import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from wave_adaptive_entry import evaluate
from paper_trade import replay
from adaptive_stop import assess

def run(data,capital=1000):
    signals=[];candles={};models={};stops=[]
    for symbol,frames in data["symbols"].items():
        for tf,rows in frames.items():
            candles[f"{symbol}/{tf}"]=rows
            idx={int(r[6])+1:i for i,r in enumerate(rows)}
            for d in ("LONG","SHORT"):
                key=f"{symbol}/{tf}/{d}";m=evaluate(rows,tf,d);models[key]=m
                # Replay all frozen-threshold holdout selections, including failed holdouts.
                for s in m.get("signals",[]):
                    i=idx[s["asof"]]
                    if i<20 or i+1>=len(rows):continue
                    atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                    if atr<=0:continue
                    signals.append(dict(symbol=symbol,interval=tf,direction=d,asof=s["asof"],atr=atr,status="research_candidate",model=key))
                    entry=float(rows[i+1][1])
                    stops.append(dict(symbol=symbol,interval=tf,direction=d,asof=s["asof"],diagnostic=assess(rows[:i+1],d,entry,atr,leverage=100,margin=100,loss_fraction=.5)))
    return dict(mode="adaptive_wave_paper_diagnostic",execution="disabled",promotion="disabled",models=models,signal_count=len(signals),paper=replay(signals,candles,capital=capital),structural_stop_diagnostics=stops,note="Paper uses original ATR stop and unleveraged risk sizing; structural x100 assessment is separate, not a liquidation simulation. Same holdout as entry evaluation.")
def historical(symbols,days):
    end=int(time.time()*1000);data={"symbols":{}};errors=[]
    for s in symbols:
        data["symbols"][s]={}
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=sorted((r for r in fetch("usdm",s,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap or insufficient data")
                data["symbols"][s][tf]=rows
            except Exception as e:errors.append(dict(symbol=s,interval=tf,error=str(e)))
    result=run(data);result["errors"]=errors;return result
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(historical(a.symbol,a.days),indent=2))
