"""Exploratory net-return regression; no orders or promotion."""
import argparse,json,math
from pathlib import Path
from collections import defaultdict
from history import fetch,INTERVALS
from wave_exhaustion import observations
from wave_early_train import KEYS

def run(report):
    groups=defaultdict(list);records=[];errors=[]
    for t in report["bands"]["D"]["paper"]["trades"]:groups[t["symbol"],t["interval"]].append(t)
    for (s,tf),ts in groups.items():
        try:
            end=max(t["asof"] for t in ts);start=min(t["asof"] for t in ts)-365*86400000
            rows=sorted((r for r in fetch("usdm",s,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap")
            obs={int(o["observed_at"]):o for o in observations(rows,3)}
            for t in ts:
                o=obs.get(t["asof"]-1)
                if not o or o["direction"]!=t["direction"]:continue
                notional=float(t["entry"])*float(t["quantity"])
                if notional<=0:continue
                x=[float(o["features"][k]) for k in KEYS];y=float(t["pnl"])/notional
                if not all(math.isfinite(v) for v in x+[y]):continue
                records.append(dict(symbol=s,direction=t["direction"],t=t["asof"],start=o["wave_start"],end=t["closed_at"],x=x,y=y))
        except Exception as e:errors.append(dict(symbol=s,interval=tf,error=str(e)))
    results={}
    for d in ("LONG","SHORT"):
        z=sorted((r for r in records if r["direction"]==d),key=lambda r:r["t"])
        if len(z)<300:results[d]=dict(status="insufficient");continue
        a=z[int(.6*len(z))]["t"];b=z[int(.8*len(z))]["t"]
        tr=[r for r in z if r["end"]<a];va=[r for r in z if r["start"]>=a and r["end"]<b];te=[r for r in z if r["start"]>=b]
        if min(len(tr),len(va),len(te))<60:results[d]=dict(status="insufficient_split");continue
        n=len(KEYS);mu=[sum(r["x"][i] for r in tr)/len(tr) for i in range(n)]
        sd=[max(1e-8,math.sqrt(sum((r["x"][i]-mu[i])**2 for r in tr)/len(tr))) for i in range(n)]
        def x(r):return [max(-5,min(5,(v-m)/s)) for v,m,s in zip(r["x"],mu,sd)]
        base=sum(r["y"] for r in tr)/len(tr);w=[0.]*n;bias=base
        for _ in range(150):
            g=[0.]*n;gb=0.
            for r in tr:
                xx=x(r);e=bias+sum(v*k for v,k in zip(w,xx))-r["y"];gb+=e
                for i in range(n):g[i]+=e*xx[i]
            w=[v-.01*(g[i]/len(tr)+.01*v) for i,v in enumerate(w)];bias-=.01*gb/len(tr)
        def pred(r):return bias+sum(v*k for v,k in zip(w,x(r)))
        opts=[]
        for threshold in (0,.0005,.001,.002,.003,.005):
            q=[r["y"] for r in va if pred(r)>=threshold]
            if len(q)>=30 and sum(q)>0:opts.append((sum(q)/len(q),len(q),threshold))
        threshold=max(opts)[2] if opts else None
        q=[r["y"] for r in te if threshold is not None and pred(r)>=threshold]
        results[d]=dict(status="research_only",train=len(tr),validation=len(va),test=len(te),features=list(KEYS),mean=mu,std=sd,weights=w,bias=bias,threshold=threshold,selected=len(q),selected_mean_return=sum(q)/len(q) if q else None,baseline_mean_return=sum(r["y"] for r in te)/len(te),mse=sum((pred(r)-r["y"])**2 for r in te)/len(te),baseline_mse=sum((base-r["y"])**2 for r in te)/len(te))
    return dict(mode="net_return_research",matched=len(records),errors=errors,models=results,execution="disabled",promotion="disabled",note="Previously reviewed trades only; selected mean return is not portfolio PnL. Reconstructed features, selection bias and overlapping events remain limitations.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(json.loads(Path(a.input).read_text())),indent=2))
