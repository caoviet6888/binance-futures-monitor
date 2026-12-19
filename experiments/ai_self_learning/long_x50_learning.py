import argparse,json,math
from pathlib import Path
from collections import defaultdict
from wave_early_train import KEYS

def fit(records):
    records=sorted(records,key=lambda r:r["asof"])
    if len(records)<300:return dict(status="insufficient_data",count=len(records))
    a,b=[records[int(len(records)*f)]["asof"] for f in (.6,.8)]
    tr=[r for r in records if r["end"]<a];va=[r for r in records if r["wave_start"]>=a and r["end"]<b];te=[r for r in records if r["wave_start"]>=b]
    if min(map(len,(tr,va,te)))<60:return dict(status="insufficient_split",counts=list(map(len,(tr,va,te))))
    def raw(r):return [max(-10,min(10,float(r["features"][k]))) for k in KEYS]
    def y(r):return r["pnl"]/1000
    mu=[sum(raw(r)[i] for r in tr)/len(tr) for i in range(len(KEYS))]
    sd=[max(.0001,math.sqrt(sum((raw(r)[i]-mu[i])**2 for r in tr)/len(tr))) for i in range(len(KEYS))]
    def x(r):return [max(-5,min(5,(v-m)/s)) for v,m,s in zip(raw(r),mu,sd)]
    bias=sum(map(y,tr))/len(tr);w=[0.]*len(KEYS);data=[(x(r),y(r)) for r in tr]
    for _ in range(150):
        g=[0.]*len(w);gb=0.
        for z,v in data:
            err=bias+sum(i*j for i,j in zip(w,z))-v;gb+=err
            for i in range(len(w)):g[i]+=err*z[i]
        bias-=.01*gb/len(data)
        w=[v-.01*(g[i]/len(data)+.01*v) for i,v in enumerate(w)]
    def pred(r):return bias+sum(i*j for i,j in zip(w,x(r)))
    def pick(z,t):
        seen=set();out=[]
        for r in z:
            if r["wave_start"] not in seen and pred(r)>=t:seen.add(r["wave_start"]);out.append(r)
        return out
    opts=[]
    for t in (0,.005,.01,.02,.04,.08):
        p=pick(va,t)
        if len(p)>=30 and sum(map(y,p))>0:opts.append((sum(map(y,p))/len(p),len(p),t))
    if not opts:return dict(status="abstain_calibration",counts=list(map(len,(tr,va,te))))
    _,_,t=max(opts);p=pick(te,t)
    return dict(status="exploratory_only",counts=list(map(len,(tr,va,te))),threshold=t,selected=len(p),mean_return=sum(map(y,p))/len(p) if p else None,baseline_mean_return=sum(map(y,te))/len(te),weights=w,bias=bias,mean=mu,std=sd,features=list(KEYS))
def run(root):
    groups={};symbols=set()
    for path in Path(root).rglob("candidates.json"):
        r=json.loads(path.read_text());assert not r["errors"];s=r["symbol"];symbols.add(s)
        bucket=defaultdict(list)
        for k,v in r["records"].items():
            tf,scale,band,split=k.split("/")
            if split=="train":bucket[tf+"/"+scale].extend(z for z in v if z["status"]=="simulated")
        for k,v in bucket.items():
            # One earliest feasible observation per wave, avoiding repeated depth bands.
            unique={}
            for z in sorted(v,key=lambda z:z["asof"]):unique.setdefault(z["wave_start"],z)
            groups[s+"/"+k]=fit(list(unique.values()))
    assert len(symbols)==3
    return dict(models=groups,execution="disabled",promotion="disabled",note="Only original training portion used; original holdout untouched. Independent hypothetical returns, not portfolio performance.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(a.root),indent=2))
