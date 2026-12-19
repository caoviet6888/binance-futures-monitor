"""Adaptive entry research: select model and threshold before final holdout."""
import math
from wave_sensitivity import dataset,SCALES
from wave_multiscale_train import model
from wave_early_train import KEYS
from wave_entry_gate import wilson
from history import INTERVALS

def evaluate(rows,tf,d):
    if len(rows)<300:return dict(status="insufficient_history")
    if any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):return dict(status="history_gap")
    cuts=[int(rows[int(f*len(rows))][6]) for f in (.5,.65,.8)]
    a,b,c=cuts
    options=[]
    def predict(m,r):
        x=[max(-10,min(10,float(r["features"][k]))) for k in m["features"]]
        return 1/(1+math.exp(-max(-35,min(35,m["bias"]+sum(u*v for u,v in zip(m["weights"],x))))))
    def picks(m,z,t):
        seen=set();out=[]
        for r in z:
            if r["start"] not in seen and predict(m,r)>=t:seen.add(r["start"]);out.append(r)
        return out
    for scale in SCALES:
        z=dataset(rows,tf,d,scale)
        tr=[r for r in z if r["end"]<a];va=[r for r in z if r["start"]>=a and r["end"]<b]
        if len(tr)<100 or len(va)<60 or len({r["y"] for r in tr})<2:continue
        m=model(tr,va,list(KEYS));base=sum(r["y"] for r in tr)/len(tr)
        baseline=sum((base-r["y"])**2 for r in va)/len(va)
        if baseline>0:options.append((1-m["brier"]/baseline,scale,m,z))
    if not options:return dict(status="insufficient_data")
    skill,scale,m,z=max(options,key=lambda q:(q[0],-q[1]))
    if skill<=0:return dict(status="abstain_scale")
    val=[r for r in z if r["start"]>=b and r["end"]<c];test=[r for r in z if r["start"]>=c]
    thresholds=[]
    for t in [i/100 for i in range(20,91,5)]:
        p=picks(m,val,t);n=len(p);lower=wilson(sum(r["y"] for r in p),n)
        if n>=30 and lower>1/3:thresholds.append((lower,n,t))
    if not thresholds:return dict(status="abstain_threshold",scale=scale)
    _,_,t=max(thresholds);p=picks(m,test,t);n=len(p);wins=sum(r["y"] for r in p)
    return dict(status="research_review_only" if n>=30 and wilson(wins,n)>1/3 else "abstain_holdout",scale=scale,threshold=t,model=m,selected=n,wins=wins,holdout_start=c,execution="disabled",promotion="disabled",signals=[dict(asof=r["t"]+1,direction=d) for r in p],note="Gross barrier labels; no cost or independence guarantee.")
