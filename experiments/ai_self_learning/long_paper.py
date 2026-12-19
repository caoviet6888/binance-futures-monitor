import argparse,json,time,bisect
from pathlib import Path
from history import fetch,INTERVALS
from wave_adaptive_entry import evaluate
from paper_trade import replay

def run(symbols,days):
    end=int(time.time()*1000);candles={};signals=[];models={};errors=[]
    for s in symbols:
        for tf in ("15m","30m","1h","4h"):
            key=s+"/"+tf
            try:
                rows=sorted((r for r in fetch("usdm",s,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap or insufficient")
                candles[key]=rows;m=evaluate(rows,tf,"LONG");models[key]=m
                times=[int(r[6]) for r in rows]
                # Include every frozen calibration-selected signal, even if holdout fails.
                for sig in m.get("signals",[]):
                    i=bisect.bisect_left(times,sig["asof"])-1
                    if i<14:continue
                    atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                    signals.append(dict(symbol=s,interval=tf,direction="LONG",asof=sig["asof"],atr=atr,status="research_candidate",model=key))
            except Exception as e:errors.append(dict(key=key,error=str(e)))
    paper=replay(signals,candles,capital=1000.)
    return dict(mode="long_only_paper",models=models,errors=errors,signal_count=len(signals),paper=paper,execution="disabled",note="One shared unleveraged paper wallet, 1% risk, ATR exits, fees and slippage. Previously researched history, not independent validation. No funding.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(a.symbol,a.days),indent=2))
