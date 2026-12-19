"""Offline sequential entry policy on resolved trajectory samples only."""
import json,math,argparse
from pathlib import Path
from wave_multiscale_train import model
def score(m,r):
    z=m["bias"]+sum(w*max(-10,min(10,float(r["features"][k]))) for k,w in zip(m["features"],m["weights"]))
    return 1/(1+math.exp(-max(-35,min(35,z))))
def waves(rows):
    g={}
    for r in sorted(rows,key=lambda r:(r["t"],r["route"])):
        g.setdefault((r["symbol"],r["start"]),[]).append(r)
    return list(g.values())
def evaluate(groups,m,threshold):
    n=wins=wait=0;delay=0
    for g in groups:
        for i,r in enumerate(g):
            if score(m,r)>=threshold:
                n+=1;wins+=r["y"];wait+=int(i>0);delay+=r["t"]-g[0]["t"];break
    return dict(waves=len(groups),entries=n,skipped=len(groups)-n,wins=wins,rate=wins/n if n else None,delayed=wait,mean_delay_minutes=delay/n/60000 if n else None)
def run(rows,end):
    a=end-int(365*.45*86400000);b=end-int(365*.25*86400000)
    g=waves(rows)
    tr=[r for x in g if max(r["end"] for r in x)<a for r in x]
    va=[x for x in g if min(r["start"] for r in x)>=a and max(r["end"] for r in x)<b]
    te=[x for x in g if min(r["start"] for r in x)>=b]
    if len(tr)<100 or len(va)<60 or len(te)<60 or len({r["y"] for r in tr})<2:return dict(status="insufficient",train=len(tr),validation=len(va),test=len(te))
    keys=list(tr[0]["features"]);m=model(tr,[r for x in va for r in x],keys)
    base=sum(x[0]["y"] for x in va)/len(va)
    options=[]
    for t in [i/100 for i in range(25,81,5)]:
        v=evaluate(va,m,t);n=v["entries"]
        if n>=max(30,.1*len(va)):
            p=v["rate"];lower=(p+1.96**2/(2*n)-1.96*math.sqrt(p*(1-p)/n+1.96**2/(4*n*n)))/(1+1.96**2/n)
            if lower>base:options.append((lower,t,v))
    first=sum(x[0]["y"] for x in te)
    result=dict(status="research_only",train=len(tr),validation_waves=len(va),test_waves=len(te),first_entry=dict(entries=len(te),wins=first,rate=first/len(te)),execution="disabled",note="Resolved events only; missing ambiguous/unresolved events may bias timing. No PnL.")
    if not options:return dict(result,status="abstain_calibration",threshold=None)
    _,t,v=max(options,key=lambda x:x[0]);return dict(result,threshold=t,validation=v,test=evaluate(te,m,t),model=m)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);p.add_argument("--end",type=int,required=True);a=p.parse_args()
    files=list(Path(a.input).rglob("samples.json"));assert len(files)==16
    r=run([x for f in files for x in json.loads(f.read_text())["samples"]],a.end);Path(a.out).write_text(json.dumps(r));print(json.dumps(r))
