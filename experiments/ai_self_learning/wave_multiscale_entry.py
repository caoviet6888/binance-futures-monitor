"""Offline multiscale entry research with four chronological partitions."""
import math
from wave_multiscale import describe
from wave_early_train import samples
from wave_multiscale_train import model
from wave_entry_gate import wilson
from wave_structural_stop import assess_wave
from history import INTERVALS

def evaluate(rows,tf,d):
    if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):return dict(status="insufficient_or_gapped_history")
    labels={(r["t"],r["direction"]):r for r in samples(rows,tf)}
    z=[dict(e,y=labels[e["observed_at"],d]["y"],end=labels[e["observed_at"],d]["end"]) for e in describe(rows) if e["direction"]==d and (e["observed_at"],d) in labels and not e["features"]["s2_confirmed"]]
    if len(z)<300:return dict(status="insufficient_samples",count=len(z))
    a,b,c=[int(rows[int(f*len(rows))][6]) for f in (.5,.65,.8)]
    tr=[r for r in z if r["end"]<a];va=[r for r in z if r["context_start"]>=a and r["end"]<b];cal=[r for r in z if r["context_start"]>=b and r["end"]<c];te=[r for r in z if r["context_start"]>=c]
    if min(len(tr),len(va),len(cal),len(te))<60 or len({r["y"] for r in tr})<2:return dict(status="insufficient_split")
    keys=sorted(z[0]["features"]);opts=[]
    for g in ((2,),(4,),(8,),(2,4),(2,8),(4,8),(2,4,8)):
        m=model(tr,va,[k for k in keys if any(k.startswith(f"s{s}_") for s in g)])
        opts.append((m["brier"],len(g),g,m))
    _,_,g,m=min(opts,key=lambda x:x[:3])
    base=sum(r["y"] for r in tr)/len(tr)
    if m["brier"]>=sum((base-r["y"])**2 for r in va)/len(va):return dict(status="abstain_model")
    def p(r):
        x=[max(-10,min(10,float(r["features"][k]))) for k in m["features"]]
        return 1/(1+math.exp(-max(-35,min(35,m["bias"]+sum(u*v for u,v in zip(m["weights"],x))))))
    def pick(data,t):
        seen=set();out=[]
        for r in data:
            if r["wave_start"] not in seen and p(r)>=t:seen.add(r["wave_start"]);out.append(r)
        return out
    opts=[]
    for t in [i/100 for i in range(20,91,5)]:
        q=pick(cal,t);n=len(q);lower=wilson(sum(r["y"] for r in q),n)
        if n>=30 and lower>1/3:opts.append((lower,n,t))
    if not opts:return dict(status="abstain_threshold",scales=g)
    _,_,t=max(opts);q=pick(te,t);n=len(q);wins=sum(r["y"] for r in q)
    idx={int(r[6]):i for i,r in enumerate(rows)};signals=[]
    for r in q:
        i=idx[r["observed_at"]]
        stop=assess_wave(rows[:i+1],d,2,r["observed_at"]+1,float(rows[i+1][1]))
        signals.append(dict(asof=r["observed_at"]+1,direction=d,score=p(r),stop_diagnostic=stop))
    return dict(status="research_review_only" if n>=30 and wilson(wins,n)>1/3 else "abstain_holdout",scales=g,threshold=t,model=m,selected=n,wins=wins,signals=signals,execution="disabled",promotion="disabled",note="Scale 2 anchors entry and stop; labels retain original scale-3 matched events. Gross barrier labels, not net profitability.")
