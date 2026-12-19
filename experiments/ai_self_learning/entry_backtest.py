"""One-shot historical research, no live orders or promotion."""
import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from multiframe import FRAMES
from replay_pipeline import run
from entry_comparison import compare
from sl_sensitivity import evaluate as evaluate_sl

def execute(symbols,days,capital):
    end=int(time.time()*1000); start=end-days*86400000
    data={"symbols":{}}; errors=[]
    for s in symbols:
        frames={}
        for tf in FRAMES:
            try:
                rows=fetch("usdm",s,tf,start-120*INTERVALS[tf],end)
                frames[tf]=[r for r in rows if int(r[6])<end]
                if len(frames[tf])<144: raise ValueError("Insufficient history")
            except Exception as e: errors.append(dict(symbol=s,interval=tf,error=str(e)))
        if all(len(frames.get(t,[]))>=144 for t in FRAMES): data["symbols"][s]=frames
    signals,_=run(data,capital)
    signals=[s for s in signals if start<=s["asof"]<end]
    candles={s+"/"+t:rows for s,frames in data["symbols"].items() for t,rows in frames.items()}
    result=compare(signals,candles,capital)
    result['sl_diagnostic']=evaluate_sl(signals,candles,margin=100,leverage=100)
    result['leverage_sensitivity']={str(l):evaluate_sl(signals,candles,margin=100,leverage=l)['summary'] for l in (10,20,50)}
    result.update(requested_symbols=symbols,covered_symbols=list(data["symbols"]),errors=errors,start=start,end=end,status="incomplete" if errors or not signals else "research_only")
    return result
def main():
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=90);p.add_argument("--capital",type=float,default=1000);p.add_argument("--out",required=True);a=p.parse_args()
    if not 30<=a.days<=365 or not 1<=len(a.symbol)<=7: p.error("30–365 days, 1–7 symbols")
    Path(a.out).write_text(json.dumps(execute(list(dict.fromkeys(a.symbol)),a.days,a.capital),indent=2))
if __name__=="__main__": main()
