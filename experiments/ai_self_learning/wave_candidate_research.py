"""Offline candidate collection, separate from approved entry signals."""
import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from wave_sensitivity import dataset,SCALES

def run(symbols,days):
    end=int(time.time()*1000);groups={};errors=[]
    for symbol in symbols:
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("insufficient or gapped history")
                cut=int(rows[int(.8*len(rows))][6])
                for d in ("LONG","SHORT"):
                    for scale in SCALES:
                        z=dataset(rows,tf,d,scale)
                        train=[r for r in z if r["end"]<cut]
                        holdout=[r for r in z if r["start"]>=cut]
                        key=f"{symbol}/{tf}/{d}/{scale}"
                        groups[key]=dict(train_count=len(train),train_positive=sum(r["y"] for r in train),train_negative=sum(1-r["y"] for r in train),holdout_count=len(holdout),samples=train,holdout=holdout)
            except Exception as e:errors.append(dict(symbol=symbol,interval=tf,error=str(e)))
    return dict(mode="unfiltered_wave_candidate_research",groups=groups,errors=errors,execution="disabled",promotion="disabled",note="Overlapping scales and timeframes are not independent. Negative labels include stop and timeout, not necessarily false reversals. Existing historical holdout is diagnostic only.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(a.symbol,a.days),separators=(",",":")))
