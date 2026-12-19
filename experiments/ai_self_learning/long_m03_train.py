import argparse,json,math
from pathlib import Path
from collections import defaultdict
from wave_early_train import KEYS
from wave_multiscale_train import model

def fit(rows):
    rows=sorted(rows,key=lambda r:r["asof"])
    unique={}
    for r in rows:unique.setdefault(r["wave_start"],r)
    z=list(unique.values())
    if len(z)<300:return dict(status="insufficient_data",count=len(z))
    a,b=[z[int(len(z)*f)]["asof"] for f in (.6,.8)]
    tr=[r for r in z if r["end"]<a];va=[r for r in z if r["wave_start"]>=a and r["end"]<b];te=[r for r in z if r["wave_start"]>=b]
    if min(map(len,(tr,va,te)))<60 or len({r["y"] for r in tr})<2:return dict(status="insufficient_split",counts=list(map(len,(tr,va,te))))
    m=model(tr,va,list(KEYS))
    def score(r):
        return 1/(1+math.exp(-max(-35,min(35,m["bias"]+sum(w*max(-10,min(10,float(r["features"][k]))) for w,k in zip(m["weights"],KEYS))))))
    base=sum(r["y"] for r in tr)/len(tr)
    opts=[]
    for t in [i/100 for i in range(5,91,5)]:
        p=[r for r in va if score(r)>=t and r["paper"]["status"]=="simulated"]
        if len(p)>=30 and sum(r["paper"]["pnl"] for r in p)>0:opts.append((sum(r["paper"]["pnl"] for r in p)/len(p),len(p),t))
    t=max(opts)[2] if opts else None
    p=[r for r in te if t is not None and score(r)>=t and r["paper"]["status"]=="simulated"]
    return dict(status="exploratory_only" if t is not None else "abstain_calibration",counts=list(map(len,(tr,va,te))),test_brier=sum((score(r)-r["y"])**2 for r in te)/len(te),baseline_brier=sum((base-r["y"])**2 for r in te)/len(te),threshold=t,selected=len(p),mean_pnl=sum(r["paper"]["pnl"] for r in p)/len(p) if p else None,model=m)
def run(root):
    out={};symbols=set()
    for path in Path(root).rglob("paths.json"):
        r=json.loads(path.read_text());assert not r["errors"]
        groups=defaultdict(list)
        for z in r["records"]:
            symbols.add(z["symbol"])
            if z["split"]=="train" and z["label"]!="ambiguous":
                groups[(z["symbol"],z["interval"],z["scale"])].append(dict(z,y=int(z["label"]=="strong_reversal")))
        for k,v in groups.items():out["/".join(map(str,k))]=fit(v)
    assert len(symbols)==16
    return dict(models=out,execution="disabled",promotion="disabled",note="Original holdout untouched. Calibration uses hypothetical x50 PnL, not portfolio returns. No automatic promotion.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(a.root),indent=2))
