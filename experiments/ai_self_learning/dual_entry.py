"""Research-only dual excursion regression, chronological wave splits."""
import argparse,json,math,bisect
from pathlib import Path
from entry_policy import waves
from entry_bottom_audit import measure,END,STEP
from history import fetch
def collect(samples,symbol):
    rows=sorted(fetch("usdm",symbol,"15m",END-366*86400000,END),key=lambda r:int(r[0]))
    times=[int(r[0]) for r in rows];out=[]
    for g in waves(samples):
        end=max(r["end"] for r in g)
        for r in g:
            i=bisect.bisect_right(times,r["t"]);j=bisect.bisect_right(times,end-STEP+1)
            if i>=j or times[i]-r["t"]>STEP:continue
            m=measure(rows[i:j],r["t"],end)
            if m:out.append(dict(r,end=end,down=m["adverse_pct"],up=m["upside_pct"]))
    return out
def fit(rows,keys,target):
    x=[[max(-10,min(10,float(r["features"][k]))) for k in keys] for r in rows]
    y=[math.log1p(max(0,r[target])) for r in rows];w=[0.]*len(keys);b=sum(y)/len(y)
    for _ in range(80):
        grad=[0.]*len(w);gb=0.
        for a,v in zip(x,y):
            e=b+sum(i*j for i,j in zip(a,w))-v;gb+=e
            for k,z in enumerate(a):grad[k]+=e*z
        b-=.005*gb/len(x)
        w=[v-.005*(g/len(x)+.01*v) for v,g in zip(w,grad)]
    return dict(keys=keys,w=w,b=b)
def predict(m,r):
    return max(0,math.expm1(max(-5,min(5,m["b"]+sum(w*max(-10,min(10,float(r["features"][k]))) for k,w in zip(m["keys"],m["w"]))))))
def evaluate(groups,up,down,threshold):
    chosen=[]
    for g in groups:
        for r in g:
            if predict(up,r)-2*predict(down,r)>=threshold:
                chosen.append((g[0],r));break
    n=len(chosen)
    return dict(waves=len(groups),entries=n,first_down=sum(a["down"] for a,b in chosen)/n if n else None,first_up=sum(a["up"] for a,b in chosen)/n if n else None,down=sum(b["down"] for a,b in chosen)/n if n else None,up=sum(b["up"] for a,b in chosen)/n if n else None,utility=sum(b["up"]-2*b["down"] for a,b in chosen)/n if n else None)
def learn(rows):
    a=END-int(365*.45*86400000);b=END-int(365*.25*86400000)
    g=waves(rows);tr=[r for x in g if max(r["end"] for r in x)<a for r in x];va=[x for x in g if min(r["start"] for r in x)>=a and max(r["end"] for r in x)<b];te=[x for x in g if min(r["start"] for r in x)>=b]
    if len(tr)<100 or min(len(va),len(te))<60:return dict(status="insufficient")
    keys=list(tr[0]["features"]);up=fit(tr,keys,"up");down=fit(tr,keys,"down")
    options=[]
    for t in (0,.1,.25,.5,1,2):
        v=evaluate(va,up,down,t)
        if v["entries"]>=max(30,.1*len(va)) and v["utility"]>0:options.append((v["utility"],t,v))
    result=dict(train=len(tr),validation=len(va),test=len(te),execution="disabled",note="Resolved events only; excursions are not executable returns; reused historical holdout.")
    if not options:return dict(result,status="abstain_calibration")
    _,t,v=max(options,key=lambda x:x[0]);return dict(result,status="research_only",threshold=t,validation_metrics=v,test_metrics=evaluate(te,up,down,t),up_model=up,down_model=down)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);p.add_argument("--symbol");a=p.parse_args()
    if a.symbol:r=collect(json.loads(Path(a.input).read_text())["samples"],a.symbol)
    else:
        files=list(Path(a.input).rglob("dual.json"));assert len(files)==16
        r=learn([x for f in files for x in json.loads(f.read_text())]);print(json.dumps(r))
    Path(a.out).write_text(json.dumps(r))
