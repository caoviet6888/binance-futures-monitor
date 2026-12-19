"""V4.93: causal trajectory augmentation and risk sensitivity, research only."""
import argparse,json,math,statistics
from pathlib import Path
from collections import defaultdict
from entry_policy import waves
from dual_entry import fit,predict,END

def augment(rows):
    out=[]
    for g in waves(rows):
        state={}
        for r in g:
            route=str(r["route"]); f=r["features"]
            first,prev,n=state.get(route,(f,f,0))
            z=dict(f)
            for k,v in f.items():
                z["stage_change_"+k]=float(v)-float(first[k])
                z["stage_step_"+k]=float(v)-float(prev[k])
            z["stage_age"]=math.log1p(n)
            state[route]=(first,f,n+1)
            out.append(dict(r,features=z))
    return out

def metrics(groups,up,down,penalty,threshold):
    pairs=[]
    for g in groups:
        for r in g:
            if predict(up,r)-penalty*predict(down,r)>=threshold:
                pairs.append((g[0],r));break
    n=len(pairs)
    if not n:return dict(entries=0,waves=len(groups))
    avg=lambda f:statistics.mean(f(a,b) for a,b in pairs)
    return dict(entries=n,waves=len(groups),down=avg(lambda a,b:b["down"]),up=avg(lambda a,b:b["up"]),first_down=avg(lambda a,b:a["down"]),first_up=avg(lambda a,b:a["up"]),utility=avg(lambda a,b:b["up"]-2*b["down"]),delta=avg(lambda a,b:b["up"]-2*b["down"]-a["up"]+2*a["down"]))

def learn(rows):
    a=END-int(365*.45*86400000);b=END-int(365*.25*86400000)
    groups=waves(augment(rows))
    tr=[r for g in groups if max(r["end"] for r in g)<a for r in g]
    va=[g for g in groups if min(r["start"] for r in g)>=a and max(r["end"] for r in g)<b]
    te=[g for g in groups if min(r["start"] for r in g)>=b]
    result=dict(train=len(tr),validation=len(va),test=len(te))
    if len(tr)<100 or min(len(va),len(te))<60:return dict(result,status="insufficient")
    keys=sorted(set.intersection(*(set(r["features"]) for r in tr)))
    if not keys or any(not set(keys)<=set(r["features"]) for g in va+te for r in g):return dict(result,status="feature_mismatch")
    up=fit(tr,keys,"up");down=fit(tr,keys,"down")
    grid=[];options=[]
    for p in (.5,1,1.5,2,3):
        for t in (0,.25,.5,1):
            v=metrics(va,up,down,p,t);grid.append(dict(penalty=p,threshold=t,**v))
            if v["entries"]>=max(30,.1*len(va)) and v["utility"]>0 and v["delta"]>0:options.append((v["utility"],p,t,v))
    result["calibration"]=grid
    if not options:return dict(result,status="abstain_calibration")
    _,p,t,v=max(options,key=lambda x:x[0])
    return dict(result,status="research_only",penalty=p,threshold=t,validation_metrics=v,test_metrics=metrics(te,up,down,p,t))

def run(rows):
    groups=defaultdict(list)
    for r in rows:
        groups["symbol/"+r["symbol"]].append(r)
        groups["route/"+str(r["route"])].append(r)
    groups["pooled"]=rows
    return dict(execution="disabled",note="Trajectory proxies, not verified four-state labels. Fixed evaluation utility U-2D across all penalty choices. Reused resolved-event history; no PnL.",models={k:learn(v) for k,v in groups.items()})

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    files=list(Path(a.input).rglob("dual.json"));assert len(files)==16
    r=run([x for f in files for x in json.loads(f.read_text())]);Path(a.out).write_text(json.dumps(r,allow_nan=False))
    print(json.dumps({k:{x:y for x,y in v.items() if x!="calibration"} for k,v in r["models"].items()}))
