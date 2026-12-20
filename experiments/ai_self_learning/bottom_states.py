import argparse,json,math,time
from pathlib import Path
from history import fetch,INTERVALS
from dynamic_bottom import samples,score
from control_transfer import transfer
from wave_multiscale_train import model

def label(r, segment):
    # Retrospective proxy only; never included in model features.
    if not r["y"]: return "false_bottom"
    lows=[float(x[3]) for x in segment]
    floor=min(lows)
    tolerance=max(floor*.001, r["price"]*r["features"]["depth"]*.05)
    visits=0; away=True
    for x in segment:
        if float(x[3])<=floor+tolerance and away:
            visits+=1;away=False
        if float(x[4])>floor+2*tolerance:away=True
    return "accumulation" if visits>=2 else "reversal"

def evaluate(z,cuts):
    a,b=cuts
    tr=[r for r in z if r["end"]<a];va=[r for r in z if r["start"]>=a and r["end"]<b];te=[r for r in z if r["start"]>=b]
    def first(q):
        seen=set();out=[]
        for r in sorted(q,key=lambda r:r["t"]):
            if r["start"] not in seen:seen.add(r["start"]);out.append(r)
        return out
    tr,va,te=map(first,(tr,va,te))
    counts=list(map(len,(tr,va,te)))
    if min(counts)<40:return dict(status="insufficient",counts=counts)
    classes=("false_bottom","accumulation","reversal")
    keys=sorted(tr[0]["features"]);models={}
    for c in classes:
        fit=[dict(r,y=int(r["state"]==c)) for r in tr]
        val=[dict(r,y=int(r["state"]==c)) for r in va]
        if min(sum(r["y"] for r in fit),sum(1-r["y"] for r in fit))<10:return dict(status="insufficient_classes",counts=counts)
        models[c]=model(fit,val,keys)
    prior={c:sum(r["state"]==c for r in tr)/len(tr) for c in classes}
    def probs(r):
        p={c:score(models[c],r) for c in classes};s=sum(p.values())
        return {c:v/s for c,v in p.items()}
    def metrics(q):
        confusion={c:{d:0 for d in classes} for c in classes}
        loss=base=0.
        for r in q:
            p=probs(r);actual=r["state"];pred=max(p,key=p.get);confusion[actual][pred]+=1
            loss+=sum((p[c]-(actual==c))**2 for c in classes)
            base+=sum((prior[c]-(actual==c))**2 for c in classes)
        return dict(confusion=confusion,accuracy=sum(confusion[c][c] for c in classes)/len(q),brier=loss/len(q),baseline_brier=base/len(q))
    return dict(status="research_only",counts=counts,prior=prior,validation=metrics(va),holdout=metrics(te),models=models)

def run(symbol,days):
    from bisect import bisect_left,bisect_right
    end=int(time.time()*1000);start=end-days*86400000;cuts=[start+int((end-start)*x) for x in (.6,.8)]
    out={};errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            rows=sorted((r for r in fetch("usdm",symbol,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<200 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gaps")
            times=[int(r[6]) for r in rows]
            for scale in (2,4,8):
                f=transfer(rows,scale);z=samples(rows,scale)
                for r in z:
                    r["features"].update(f[r["t"]])
                    r["state"]=label(r,rows[bisect_left(times,r["t"]):bisect_right(times,r["end"])])
                out[f"{tf}/{scale}"]=evaluate(z,cuts)
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,results=out,errors=errors,execution="disabled",note="Three retrospective proxy classes; first candidate per wave; 60/20/20 chronological purge; reused history; unresolved waves excluded; no PnL or live orders.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);a=p.parse_args()
    r=run(a.symbol,a.days);Path("bottom-states.json").write_text(json.dumps(r,indent=2));print(json.dumps(r));assert not r["errors"],r["errors"]
