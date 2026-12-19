"""Offline sensitivity search; common calendar splits, no orders."""
import math
from wave_exhaustion import observations
from wave_early_train import KEYS
from wave_multiscale_train import model
from history import INTERVALS

SCALES=(1.5,2,3,4,6,8,12)
def dataset(rows,tf,d,scale):
    step=INTERVALS[tf];idx={int(r[6]):i for i,r in enumerate(rows)}
    seen=set();out=[]
    for e in observations(rows,scale):
        if e["direction"]!=d or e["status"]!="watch" or e["completed_waves"]<10:continue
        i=idx[e["observed_at"]];key=(e["wave_start"],min(4,int(e["historical_rank"]*5)))
        if key in seen or i<15 or i+12>=len(rows):continue
        seen.add(key)
        atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
        entry=float(rows[i+1][1]);sign=1 if d=="LONG" else -1
        if atr<=0 or entry<=0:continue
        y=0
        for r in rows[i+1:i+13]:
            stop=sign*(float(r[3] if sign==1 else r[2])-entry)<=-atr
            target=sign*(float(r[2] if sign==1 else r[3])-entry)>=2*atr
            if stop or target:y=int(target and not stop);break
        out.append(dict(start=e["wave_start"],t=e["observed_at"],end=int(rows[i+12][6]),features=e["features"],y=y))
    return out
def select(rows,tf,d):
    if len(rows)<300:return dict(status="insufficient_history")
    step=INTERVALS[tf]
    if any(int(b[0])-int(a[0])!=step for a,b in zip(rows,rows[1:])):return dict(status="history_gap")
    a=int(rows[int(.6*len(rows))][6]);b=int(rows[int(.8*len(rows))][6]);candidates=[]
    for scale in SCALES:
        z=dataset(rows,tf,d,scale)
        tr=[r for r in z if r["end"]<a];va=[r for r in z if r["start"]>=a and r["end"]<b];te=[r for r in z if r["start"]>=b]
        if len(tr)<100 or len(va)<60 or len({r["y"] for r in tr})<2:continue
        m=model(tr,va,list(KEYS));base=sum(r["y"] for r in tr)/len(tr)
        vb=sum((base-r["y"])**2 for r in va)/len(va)
        if vb<=0:continue
        candidates.append((1-m["brier"]/vb,scale,m,base,te,len(tr),len(va)))
    if not candidates:return dict(status="insufficient_data")
    skill,scale,m,base,te,n,v=max(candidates,key=lambda c:(c[0],-c[1]))
    if skill<=0 or len(te)<60:return dict(status="abstain",scale=scale,validation_skill=skill,test_count=len(te))
    def p(r):
        x=[max(-10,min(10,float(r["features"][k]))) for k in m["features"]]
        return 1/(1+math.exp(-max(-35,min(35,m["bias"]+sum(a*b for a,b in zip(m["weights"],x))))))
    loss=sum((p(r)-r["y"])**2 for r in te)/len(te);baseline=sum((base-r["y"])**2 for r in te)/len(te)
    return dict(status="research_review_only" if loss<baseline else "abstain",scale=scale,validation_skill=skill,test_brier=loss,baseline_brier=baseline,fit_count=n,validation_count=v,test_count=len(te),model=m,execution="disabled",promotion="disabled",note="Different scales generate different events; relative Brier skill is not a matched profitability comparison.")
