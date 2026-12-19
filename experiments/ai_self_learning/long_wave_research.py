import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from wave_sensitivity import select

def run(symbols,days):
    end=int(time.time()*1000);out={};errors=[]
    for s in symbols:
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=sorted((r for r in fetch("usdm",s,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("insufficient or discontinuous history")
                out[s+"/"+tf]=select(rows,tf,"LONG")
            except Exception as e:errors.append(dict(symbol=s,interval=tf,error=str(e)))
    return dict(mode="long_only_adaptive_wave_research",models=out,errors=errors,execution="disabled",promotion="disabled",note="Scale selection on historical candidates, not independent portfolio profitability; no SHORT training.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(a.symbol,a.days),indent=2))
