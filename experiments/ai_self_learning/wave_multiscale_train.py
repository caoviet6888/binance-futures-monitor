import math,json,argparse,time
from pathlib import Path
from wave_multiscale import describe
from wave_early_train import samples
from history import fetch,INTERVALS

def model(train,test,keys):
    w=[0.]*len(keys);b=0.
    def x(r):return [max(-10,min(10,float(r["features"][k]))) for k in keys]
    tr=[(x(r),r["y"]) for r in train];te=[(x(r),r["y"]) for r in test]
    def p(v):return 1/(1+math.exp(-max(-35,min(35,b+sum(a*c for a,c in zip(w,v))))))
    for _ in range(100):
        g=[0.]*len(w);gb=0.
        for v,y in tr:
            e=p(v)-y;gb+=e
            for j,z in enumerate(v):g[j]+=e*z
        for j in range(len(w)):w[j]-=.05*(g[j]/len(tr)+.01*w[j])
        b-=.05*gb/len(tr)
    return dict(brier=sum((p(v)-y)**2 for v,y in te)/len(te),weights=w,bias=b,features=keys)
def compare(rows,tf,d):
    # Match identical timestamps and direction to the existing label definition.
    labels={(r["t"],r["direction"]):r for r in samples(rows,tf)}
    z=[]
    for e in describe(rows):
        r=labels.get((e["observed_at"],d))
        if r and e["direction"]==d:z.append(dict(e,y=r["y"],end=r["end"]))
    if len(z)<200:return dict(status="insufficient_data",count=len(z))
    cut=z[int(.7*len(z))]["observed_at"]
    tr=[r for r in z if r["end"]<cut];te=[r for r in z if r["context_start"]>=cut]
    if len(tr)<100 or len(te)<60 or len({r["y"] for r in tr})<2:return dict(status="insufficient_split",fit_count=len(tr),test_count=len(te))
    keys=sorted(z[0]["features"]);small=[k for k in keys if k.startswith("s2_") and not k.endswith(("_agreement","_confirmed"))]
    base=sum(r["y"] for r in tr)/len(tr)
    a=model(tr,te,small);b=model(tr,te,keys)
    return dict(status="research_only",fit_count=len(tr),test_count=len(te),single=a,multi=b,baseline_brier=sum((base-r["y"])**2 for r in te)/len(te),improved=b["brier"]<a["brier"],execution="disabled")
def run(symbols,days):
    end=int(time.time()*1000);out={};errors=[]
    for s in symbols:
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=sorted((r for r in fetch("usdm",s,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<200 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gaps or insufficient data")
                for d in ("LONG","SHORT"):out[f"{s}/{tf}/{d}"]=compare(rows,tf,d)
            except Exception as e:errors.append(dict(symbol=s,interval=tf,error=str(e)))
    return dict(models=out,errors=errors,trained=sum(m["status"]=="research_only" for m in out.values()),execution="disabled",promotion="disabled")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(a.symbol,a.days),indent=2))
