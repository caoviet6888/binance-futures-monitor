import math,json,time,argparse,statistics
from pathlib import Path
from seed_exhaustion import describe
from history import fetch,INTERVALS
from wave_multiscale_train import model

def samples(rows,scale):
    prices={int(r[6]):float(r[4]) for r in rows}
    pending={};out=[]
    for e in describe(rows,scale):
        k=e["wave_start"];t=e["observed_at"]
        if e["completed_waves"]<10:continue
        s=pending.setdefault(k,dict(events=[],first=dict(e["features"]),low=e["low"],low_time=t))
        if e["low"]<s["low"]:s["low"]=e["low"];s["low_time"]=t
        if e["status"]=="watch" and e["historical_rank"]>=.5:
            f=dict(e["features"],depth_rank=e["historical_rank"],depth=e["depth_log"],age=math.log1p(e["n"]),off_low=math.log(prices[t]/s["low"]))
            f.update({a+"_change":v-s["first"][a] for a,v in e["features"].items()})
            s["events"].append(dict(t=t,start=k,price=prices[t],features=f))
        if e["status"]=="reversal_observed":
            for a in s["events"]:
                a.update(end=t,y=int(math.log(prices[t]/a["price"])>=.5*a["features"]["depth"]),bottom=s["low"],bottom_time=s["low_time"])
            out.extend(s["events"]);pending.pop(k,None)
    return out

def score(m,r):
    z=m["bias"]+sum(w*max(-10,min(10,r["features"][k])) for w,k in zip(m["weights"],m["features"]))
    return 1/(1+math.exp(-max(-35,min(35,z))))
def select(m,rows,threshold):
    seen=set();out=[]
    for r in rows:
        if r["start"] not in seen and score(m,r)>=threshold:
            seen.add(r["start"]);out.append(r)
    return out
def evaluate(rows,cuts):
    a,b=cuts
    tr=[r for r in rows if r["end"]<a];va=[r for r in rows if r["start"]>=a and r["end"]<b];te=[r for r in rows if r["start"]>=b]
    counts=[len({r["start"] for r in z}) for z in (tr,va,te)]
    if min(counts)<40 or len({r["y"] for r in tr})<2:return dict(status="insufficient",waves=counts)
    # Bound training influence of long waves by deterministic subsampling.
    by={}
    for r in tr:by.setdefault(r["start"],[]).append(r)
    fit=[r for z in by.values() for r in z[::max(1,math.ceil(len(z)/8))]]
    keys=sorted(fit[0]["features"]);m=model(fit,va,keys)
    base=sum(r["y"] for r in fit)/len(fit)
    options=[]
    for i in range(5,96,5):
        q=i/100;z=select(m,va,q);n=len(z)
        if n<30:continue
        p=sum(r["y"] for r in z)/n
        lower=(p+1.96**2/(2*n)-1.96*math.sqrt(p*(1-p)/n+1.96**2/(4*n*n)))/(1+1.96**2/n)
        if lower>base:options.append((lower,n,q))
    threshold=max(options)[2] if options else None
    z=select(m,te,threshold) if threshold is not None else []
    tp=sum(r["y"] for r in z);positive=len({r["start"] for r in te if r["y"]})
    return dict(status="research_only" if threshold is not None else "abstain_calibration",waves=counts,threshold=threshold,signals=len(z),tp=tp,fp=len(z)-tp,positive_waves=positive,precision=tp/len(z) if z else None,median_entry_above_low_pct=statistics.median(100*(r["price"]/r["bottom"]-1) for r in z) if z else None,median_minutes_from_low=statistics.median((r["t"]-r["bottom_time"])/60000 for r in z) if z else None,baseline_brier=sum((base-r["y"])**2 for r in te)/len(te),brier=sum((score(m,r)-r["y"])**2 for r in te)/len(te))
def run(symbol,days):
    end=int(time.time()*1000);start=end-days*86400000;cuts=[start+int((end-start)*x) for x in (.6,.8)];out={};errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            rows=sorted((r for r in fetch("usdm",symbol,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<200 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gaps")
            for scale in (2,4,8):out[f"{tf}/{scale}"]=evaluate(samples(rows,scale),cuts)
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,results=out,errors=errors,execution="disabled",note="Closed candle research; variable wave duration; unresolved waves excluded; retrospective trough only for evaluation; 50% depth recovery proxy retained; reused historical period not independent external validation.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);a=p.parse_args()
    r=run(a.symbol,a.days);Path("dynamic-bottom.json").write_text(json.dumps(r,indent=2));print(json.dumps(r));assert not r["errors"],r["errors"]
