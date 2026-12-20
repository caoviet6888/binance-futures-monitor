import argparse,json,math,time,statistics
from pathlib import Path
from dynamic_bottom import samples,score
from history import fetch,INTERVALS
from wave_multiscale_train import model

def evaluate(rows,cuts):
    a,b=cuts
    tr=[r for r in rows if r["end"]<a]
    va=[r for r in rows if r["start"]>=a and r["end"]<b]
    te=[r for r in rows if r["start"]>=b]
    counts=[len({r["start"] for r in z}) for z in (tr,va,te)]
    if min(counts)<40:return dict(status="insufficient",waves=counts)
    # Remaining downside normalized by depth already observed, not fixed candle count.
    by={}
    for r in tr:by.setdefault(r["start"],[]).append(r)
    fit=[r for z in by.values() for r in z[::max(1,math.ceil(len(z)/8))]]
    ratios=[math.log(r["price"]/r["bottom"])/max(r["features"]["depth"],1e-8) for r in fit]
    limit=statistics.quantiles(ratios,n=4)[0]
    def safe(r):return int(math.log(r["price"]/r["bottom"])/max(r["features"]["depth"],1e-8)<=limit)
    def relabel(z):return [dict(r,y=safe(r)) for r in z]
    if len({r["y"] for r in fit})<2 or len({safe(r) for r in fit})<2:return dict(status="insufficient_classes",waves=counts)
    keys=sorted(fit[0]["features"])
    recovery=model(fit,va,keys);maturity=model(relabel(fit),relabel(va),keys)
    def pick(z,q,s):
        seen=set();out=[]
        for r in sorted(z,key=lambda r:r["t"]):
            if r["start"] not in seen and score(recovery,r)>=q and score(maturity,r)>=s:
                seen.add(r["start"]);out.append(r)
        return out
    def metrics(z):
        n=len(z);tp=sum(r["y"] for r in z);joint=sum(r["y"] and safe(r) for r in z)
        return dict(signals=n,tp=tp,joint=joint,precision=tp/n if n else None,joint_precision=joint/n if n else None,median_gap_pct=statistics.median(100*(r["price"]/r["bottom"]-1) for r in z) if n else None,median_minutes_from_low=statistics.median((r["t"]-r["bottom_time"])/60000 for r in z) if n else None)
    def calibrate(dual):
        opts=[]
        for q in (.05,.1,.15,.2,.25,.3,.4,.5,.6,.7,.8,.9):
            for s in ((.1,.2,.3,.4,.5,.6,.7,.8,.9) if dual else (0,)):
                z=pick(va,q,s);n=len(z)
                if n<30:continue
                p=sum(r["y"] and safe(r) for r in z)/n
                lower=(p+1.96**2/(2*n)-1.96*math.sqrt(p*(1-p)/n+1.96**2/(4*n*n)))/(1+1.96**2/n)
                opts.append((lower,n,q,s))
        if not opts:return dict(status="abstain_calibration")
        _,_,q,s=max(opts)
        return dict(status="research_only",thresholds=[q,s],validation=metrics(pick(va,q,s)),holdout=metrics(pick(te,q,s)))
    return dict(status="research_only",waves=counts,relative_downside_limit=limit,recovery_only=calibrate(False),dual=calibrate(True),execution="disabled")

def run(symbol,days):
    end=int(time.time()*1000);start=end-days*86400000;cuts=[start+int((end-start)*x) for x in (.6,.8)]
    out={};errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            rows=sorted((r for r in fetch("usdm",symbol,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<200 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gaps")
            for scale in (2,4,8):out[f"{tf}/{scale}"]=evaluate(samples(rows,scale),cuts)
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,results=out,errors=errors,execution="disabled",note="Research proxy; completed waves only; reused historical period; no PnL or live orders.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);a=p.parse_args()
    r=run(a.symbol,a.days);Path("bottom-maturity.json").write_text(json.dumps(r,indent=2));print(json.dumps(r));assert not r["errors"],r["errors"]
