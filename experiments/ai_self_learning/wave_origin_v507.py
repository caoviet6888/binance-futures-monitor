"""V5.07 research: causal candidates, variable-length structural outcomes."""
import argparse,json,math,time
from wave_exhaustion import observations
from history import fetch,INTERVALS
from wave_multiscale_train import model

KEYS=["depth_rank","depth_volatility","deceleration","directional_flow","flow_recovery","wave_flow","absorption_proxy","rejection","rebound_volatility"]
def dataset(rows):
    events=list(observations(rows,3))
    out=[]; pending=[]; peak=None; floor=None; last=None; seen=set()
    for e in events:
        t=e["observed_at"]; key=(e["wave_start"],e["direction"])
        if key!=last:
            last=key
        # A completed rising leg is evaluated against its preceding falling leg.
        if e["direction"]=="LONG" and e["status"]=="reversal_observed":
            floor=e["depth_log"]; peak=e["reversal_log"]
        if e["direction"]=="SHORT" and e["status"]=="reversal_observed" and floor is not None:
            # Outcome: subsequent rising leg recovers at least half the preceding decline.
            y=int(e["depth_log"]>=.5*floor)
            for q in pending:
                out.append(dict(q,end=t,y=y))
            pending=[]; floor=None
        if e["direction"]=="LONG" and e["status"]=="watch" and e["completed_waves"]>=10:
            f=e["features"]
            if not all(f.get(k) is not None and math.isfinite(f[k]) for k in KEYS): continue
            band=min(4,int(f["depth_rank"]*5))
            k=(e["wave_start"],band)
            if k not in seen:
                seen.add(k);pending.append(dict(start=e["wave_start"],t=t,features=f))
    return out
def run(symbol,days):
    end=int(time.time()*1000); start=end-days*86400000; cut=start+int(.6*(end-start)); cut2=start+int(.8*(end-start))
    result={}
    for tf in ("15m","30m","1h","4h"):
        rows=fetch("usdm",symbol,tf,start,end)
        if any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])): raise ValueError("gap "+tf)
        d=dataset(rows)
        tr=[q for q in d if q["end"]<cut]; va=[q for q in d if q["start"]>=cut and q["end"]<cut2]; te=[q for q in d if q["start"]>=cut2]
        z=dict(train=len(tr),validation=len(va),test=len(te),status="insufficient")
        if len(tr)>=100 and len(va)>=30 and len(te)>=30 and len({q["y"] for q in tr})==2:
            base=KEYS[:2]; a=model(tr,va,base); b=model(tr,va,KEYS); keys=KEYS if b["brier"]<a["brier"] else base
            m=model(tr,te,keys); p=sum(q["y"] for q in tr)/len(tr)
            z.update(status="research_only",features=keys,test_brier=m["brier"],baseline_brier=sum((q["y"]-p)**2 for q in te)/len(te),test_positive=sum(q["y"] for q in te))
        result[tf]=z
    return dict(symbol=symbol,models=result,execution="disabled",label="next completed rising leg recovers half preceding falling leg; censored unresolved")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    z=run(a.symbol,a.days);open(a.out,"w").write(json.dumps(z));print(json.dumps(z))
