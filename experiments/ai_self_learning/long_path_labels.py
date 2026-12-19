import argparse,json,time
from pathlib import Path
from collections import Counter
from history import fetch,INTERVALS
from wave_exhaustion import observations
from long_x50 import simulate

def run(symbol,days):
    end=int(time.time()*1000);records=[];errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            step=INTERVALS[tf]
            rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<300 or any(int(b[0])-int(a[0])!=step for a,b in zip(rows,rows[1:])):raise ValueError("history gap")
            idx={int(r[6]):i for i,r in enumerate(rows)};cut=int(rows[int(.8*len(rows))][0])
            for scale in (2,4,6,8):
                seen=set()
                for e in observations(rows,scale):
                    if e["direction"]!="LONG" or e["status"]!="watch" or e["completed_waves"]<10:continue
                    i=idx[e["observed_at"]]
                    if i<14 or i+12>=len(rows):continue
                    key=(e["wave_start"],min(4,int(e["features"]["depth_rank"]*5)))
                    if key in seen:continue
                    seen.add(key)
                    atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                    if atr<=0:continue
                    future=rows[i+1:i+13];entry=float(future[0][1]);hit=False;retest=False;label="unresolved"
                    for r in future:
                        hi,lo,close=map(float,r[2:5])
                        if lo<=entry-atr:
                            label="ambiguous" if hi>=entry+atr else "bounce_failure" if hit else "continued_decline";break
                        if hit and lo<=entry:retest=True
                        if hi>=entry+atr:hit=True
                        if hi>=entry+3*atr and close>=entry+2*atr:
                            label="ambiguous" if lo<=entry else "retest_recovery" if retest else "strong_reversal";break
                    if label=="unresolved" and hit:label="weak_bounce"
                    start=int(e["wave_start"]);finish=int(future[-1][6]);split="train" if finish<cut else "holdout" if start>=cut else "purged"
                    if split=="purged":continue
                    result=simulate(future,atr)
                    records.append(dict(symbol=symbol,interval=tf,scale=scale,wave_start=start,asof=int(future[0][0]),end=finish,split=split,features=e["features"],label=label,paper=result))
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    counts=Counter(r["split"]+"/"+r["label"] for r in records)
    return dict(records=records,counts=dict(counts),errors=errors,execution="disabled",note="Future path labels are research targets only. 12-bar outcome horizon, not a fixed wave detection window. ATR thresholds are provisional; overlapping samples are not independent.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(a.symbol,a.days)))
