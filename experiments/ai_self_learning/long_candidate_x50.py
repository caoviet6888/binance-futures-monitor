import argparse,json,time,math
from pathlib import Path
from collections import defaultdict
from history import fetch,INTERVALS
from wave_exhaustion import observations
from long_x50 import simulate

def run(symbol,days):
    end=int(time.time()*1000);groups=defaultdict(list);errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            step=INTERVALS[tf]
            rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<300 or any(int(b[0])-int(a[0])!=step for a,b in zip(rows,rows[1:])):raise ValueError("insufficient or discontinuous history")
            index={int(r[6]):i for i,r in enumerate(rows)}
            cut=int(rows[int(.8*len(rows))][0])
            for scale in (2,4,6,8):
                seen=set()
                for e in observations(rows,scale):
                    if e["direction"]!="LONG" or e["status"]!="watch" or e["completed_waves"]<10:continue
                    i=index[e["observed_at"]]
                    if i<14 or i+12>=len(rows):continue
                    f=e["features"];rank=float(f["depth_rank"])
                    band=min(4,max(0,int(rank*5)))
                    key=(e["wave_start"],band)
                    if key in seen:continue
                    seen.add(key)
                    atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                    result=simulate(rows[i+1:i+13],atr,equity=1000.)
                    start=int(e["wave_start"]);finish=int(rows[i+12][6])
                    split="train" if finish<cut else "holdout" if start>=cut else "purged"
                    if split=="purged":continue
                    groups[tf+"/"+str(scale)+"/"+str(band)+"/"+split].append(dict(asof=int(rows[i+1][0]),wave_start=start,end=finish,features=f,**result))
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    summary={}
    for k,v in groups.items():
        p=[r["pnl"] for r in v if r["status"]=="simulated"]
        summary[k]=dict(candidates=len(v),simulated=len(p),excluded=len(v)-len(p),wins=sum(x>0 for x in p),mean_pnl=sum(p)/len(p) if p else None,tp1=sum(any(e["reason"]=="TP1" for e in r.get("exits",[])) for r in v),entry_stop=sum(any(e["reason"].startswith("entry_stop") for e in r.get("exits",[])) for r in v))
    return dict(symbol=symbol,mode="exploratory_candidate_outcomes",summary=summary,records=dict(groups),errors=errors,execution="disabled",note="Independent fixed-capital hypothetical outcomes, overlapping waves; not portfolio PnL. No funding or actual liquidation. Bands are depth ranks, not calibrated probabilities.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(a.symbol,a.days)))
