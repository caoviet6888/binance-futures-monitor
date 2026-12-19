import argparse,json,math
from pathlib import Path
from collections import Counter
from wave_multiscale_train import model
CLASSES=("weak_recovery","partial_recovery","strong_reversal")
def run(root):
    files=list(Path(root).rglob("comparison.json"));reports=[json.loads(p.read_text()) for p in files]
    assert len(reports)==16 and len({r["symbol"] for r in reports})==16,"incomplete or duplicate artifacts"
    out={}
    for report in reports:
        assert not report["errors"]
        for key,g in report["models"].items():
            unique={}
            for r in sorted(g["records"],key=lambda r:r["observed_at"]):
                unique.setdefault(r["wave_start"],r)
            dev=[r for r in unique.values() if r["split"]=="train"]
            k=report["symbol"]+"/"+key
            if len(dev)<300:out[k]=dict(status="insufficient_data",count=len(dev));continue
            cut=dev[int(.7*len(dev))]["observed_at"]
            tr=[r for r in dev if r["resolved_at"]<cut];te=[r for r in dev if r["wave_start"]>=cut]
            if min(len(tr),len(te))<60 or len({r["label"] for r in tr})<3:out[k]=dict(status="insufficient_split");continue
            keys=list(tr[0]["features"]);models={};probs=[];base=[]
            for cls in CLASSES:
                a=[dict(r,y=int(r["label"]==cls)) for r in tr];b=[dict(r,y=int(r["label"]==cls)) for r in te]
                m=model(a,b,keys);models[cls]=m;base.append(sum(r["y"] for r in a)/len(a))
            for r in te:
                p=[]
                for cls in CLASSES:
                    m=models[cls];z=m["bias"]+sum(w*max(-10,min(10,r["features"][f])) for w,f in zip(m["weights"],keys));p.append(1/(1+math.exp(-max(-35,min(35,z)))))
                probs.append([v/sum(p) for v in p])
            loss=sum(sum((p[i]-int(r["label"]==cls))**2 for i,cls in enumerate(CLASSES)) for p,r in zip(probs,te))/len(te)
            baseline=sum(sum((base[i]-int(r["label"]==cls))**2 for i,cls in enumerate(CLASSES)) for r in te)/len(te)
            out[k]=dict(status="research_only",train=len(tr),test=len(te),classes=dict(Counter(r["label"] for r in te)),brier=loss,baseline_brier=baseline,models=models,accuracy=sum(CLASSES[max(range(3),key=lambda i:p[i])]==r["label"] for p,r in zip(probs,te))/len(te))
    return dict(models=out,execution="disabled",note="Earliest candidate per wave within each symbol/timeframe/scale; development split only; cross-scale events not independent; normalized one-vs-rest scores.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.root);Path(a.out).write_text(json.dumps(r));print(json.dumps({k:{f:v for f,v in m.items() if f!="models"} for k,m in r["models"].items()}))
