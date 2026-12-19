"""Independent volatility-adaptive swing labels; causal feature snapshots."""
import argparse,json,math,statistics
from pathlib import Path
from history import fetch,INTERVALS
from wave_multiscale_train import model
from entry_policy import score
from entry_bottom_audit import END

def samples(rows,scale=3):
    out=[]; pending=[]; var=1e-6; prev=None; peak=None; trough=None; start=None; flow=0.;vol=0.;trend=0
    for r in rows:
        t=int(r[6]);p=float(r[4]);v=float(r[5]);buy=float(r[9])
        if p<=0:raise ValueError("invalid price")
        if prev is None:prev=p;peak=p;continue
        ret=math.log(p/prev);sigma=math.sqrt(max(var,1e-10));var=.97*var+.03*ret*ret
        if trend==0:
            peak=max(peak,p)
            if math.log(peak/p)>=scale*sigma:
                trend=1;start=t;trough=p;flow=vol=0.;pending=[]
        if trend==1:
            trough=min(trough,p);flow+=2*buy-v;vol+=v
            span=max(float(r[2])-float(r[3]),1e-12)
            f=dict(depth=math.log(peak/p)/sigma,rebound=math.log(p/trough)/sigma,velocity=ret/sigma,flow=flow/max(vol,1e-12),bar_flow=(2*buy-v)/max(v,1e-12),rejection=(p-float(r[3]))/span,age=math.log1p((t-start)/60000))
            pending.append(dict(t=t,start=start,price=p,features=f))
            if math.log(p/trough)>=scale*sigma:
                # Label proximity to the resolved trough; weak and early snapshots are negatives.
                for q in pending:
                    q["y"]=int(math.log(q["price"]/trough)<=sigma and math.log(peak/trough)>=2*scale*sigma)
                    q["end"]=t;out.append(q)
                trend=0;peak=p;pending=[]
        prev=p
    return out,len(pending)

def run(symbol,days):
    result={}
    for tf in ("15m","30m","1h","4h"):
        try:
            rows=sorted(fetch("usdm",symbol,tf,END-days*86400000,END),key=lambda r:int(r[0]))
            rows=[r for r in rows if int(r[6])<END]
            if any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("gap")
            for scale in (2,4,8):
                s,unresolved=samples(rows,scale)
                a=END-int(days*.45*86400000);b=END-int(days*.25*86400000)
                tr=[r for r in s if r["end"]<a];va=[r for r in s if r["start"]>=a and r["end"]<b];te=[r for r in s if r["start"]>=b]
                z=dict(train=len(tr),validation=len(va),test=len(te),unresolved_snapshots=unresolved)
                key=tf+"/"+str(scale)
                if min(len(tr),len(va),len(te))<100 or len({r["y"] for r in tr})<2:result[key]=dict(z,status="insufficient");continue
                m=model(tr,va,list(tr[0]["features"]))
                base=statistics.mean(r["y"] for r in tr)
                def metrics(data,t):
                    chosen={}
                    for r in data:
                        if score(m,r)>=t:chosen.setdefault(r["start"],r)
                    n=len(chosen);return dict(entries=n,precision=sum(r["y"] for r in chosen.values())/n if n else None)
                opts=[]
                for t in (.3,.4,.5,.6,.7,.8):
                    v=metrics(va,t)
                    if v["entries"]>=30 and v["precision"]>base:opts.append((v["precision"],t))
                z.update(brier=statistics.mean((score(m,r)-r["y"])**2 for r in te),baseline_brier=statistics.mean((base-r["y"])**2 for r in te))
                if opts:
                    _,t=max(opts);z.update(status="research_only",threshold=t,test_metrics=metrics(te,t))
                else:z.update(status="abstain_calibration")
                result[key]=z
        except Exception as e:result[tf]=dict(status="error",error=str(e))
    return dict(symbol=symbol,models=result,execution="disabled",note="Adaptive close-price trough proxy; resolved waves only; not PnL or independent unseen history.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    r=run(a.symbol,a.days);Path(a.out).write_text(json.dumps(r));print(json.dumps(r))
    assert any(v["status"] in ("research_only","abstain_calibration") for v in r["models"].values())
