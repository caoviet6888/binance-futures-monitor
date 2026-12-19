"""Select scale feature groups on validation; no trading authorization."""
from wave_multiscale import describe
from wave_early_train import samples
from wave_multiscale_train import model
import math

def select(rows,tf,d):
    labels={(r["t"],r["direction"]):r for r in samples(rows,tf)}
    z=[]
    for e in describe(rows):
        r=labels.get((e["observed_at"],d))
        if r and e["direction"]==d:z.append(dict(e,y=r["y"],end=r["end"]))
    if len(z)<300:return dict(status="insufficient_data",count=len(z))
    a=z[int(.6*len(z))]["observed_at"];b=z[int(.8*len(z))]["observed_at"]
    tr=[r for r in z if r["end"]<a];va=[r for r in z if r["context_start"]>=a and r["end"]<b];te=[r for r in z if r["context_start"]>=b]
    if min(len(tr),len(va),len(te))<60 or len({r["y"] for r in tr})<2:return dict(status="insufficient_split")
    keys=sorted(z[0]["features"])
    candidates={}
    for group in ((2,),(4,),(8,),(2,4),(2,8),(4,8),(2,4,8)):
        ks=[k for k in keys if any(k.startswith(f"s{s}_") for s in group)]
        candidates[group]=model(tr,va,ks)
    group=min(candidates,key=lambda g:(candidates[g]["brier"],len(g),g))
    m=candidates[group]
    def predict(r):
        x=[max(-10,min(10,float(r["features"][k]))) for k in m["features"]]
        v=max(-35,min(35,m["bias"]+sum(a*b for a,b in zip(m["weights"],x))))
        return 1/(1+math.exp(-v))
    base=sum(r["y"] for r in tr)/len(tr)
    test=sum((predict(r)-r["y"])**2 for r in te)/len(te)
    baseline=sum((base-r["y"])**2 for r in te)/len(te)
    return dict(status="research_review_only" if test<baseline else "abstain",scales=group,fit_count=len(tr),validation_count=len(va),test_count=len(te),validation_brier=m["brier"],test_brier=test,baseline_brier=baseline,model=m,execution="disabled",promotion="disabled")
