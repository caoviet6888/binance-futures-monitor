import argparse,json,math
from pathlib import Path
from collections import Counter
from dynamic_bottom import score
from wave_multiscale_train import model

def lower(k,n):
    if not n:return 0.
    p=k/n;z=1.96
    return (p+z*z/(2*n)-z*math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/(1+z*z/n)

def evaluate(rows,a,b):
    tr=[dict(r,y=int(r["state"]=="reversal")) for r in rows if r["end"]<a]
    va=[dict(r,y=int(r["state"]=="reversal")) for r in rows if r["start"]>=a and r["end"]<b]
    te=[dict(r,y=int(r["state"]=="reversal")) for r in rows if r["start"]>=b]
    if any(len(q)<100 or sum(r["y"] for r in q)<30 or sum(not r["y"] for r in q)<30 for q in (tr,va,te)):return dict(status="insufficient",counts=list(map(len,(tr,va,te))))
    keys=sorted(tr[0]["features"]);out={}
    for name,ks in (("old",[k for k in keys if not k.startswith("handoff_")]),("combined",keys)):
        m=model(tr,va,ks)
        bad=model([dict(r,y=int(r["state"]=="false_bottom")) for r in tr],[dict(r,y=int(r["state"]=="false_bottom")) for r in va],ks)
        def scored(q):return [(r,score(m,r),score(bad,r)) for r in q]
        v=scored(va);test=scored(te)
        def metrics(q,t,f):
            selected=[r for r,p,n in q if p>=t and n<=f]
            c=Counter(r["state"] for r in selected);n=len(selected);k=c["reversal"]
            return dict(selected=n,states=dict(c),precision=k/n if n else None,recall=k/sum(r["y"] for r,_,_ in q),wilson_lower=lower(k,n))
        base=sum(r["y"] for r in va)/len(va)
        opts=[]
        for i in range(5,96,5):
            for j in range(10,101,10):
                t,f=i/100,j/100;q=metrics(v,t,f)
                if q["selected"]>=30 and q["wilson_lower"]>max(base,.35):opts.append((q["wilson_lower"],q["selected"],t,f))
        if not opts:out[name]=dict(status="abstain",validation_base=base,holdout=metrics(test,2,0));continue
        _,_,t,f=max(opts)
        out[name]=dict(status="research_only",threshold=t,false_ceiling=f,validation=metrics(v,t,f),holdout=metrics(test,t,f))
    return dict(status="research_only",counts=list(map(len,(tr,va,te))),**out)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--end",type=int,required=True);p.add_argument("--inputs",nargs="+",required=True);a=p.parse_args()
    rows=[r for f in a.inputs for r in json.loads(Path(f).read_text())];start=a.end-365*86400000
    out={f"{tf}/{s}":evaluate([r for r in rows if r["interval"]==tf and r["scale"]==s],start+int((a.end-start)*.6),start+int((a.end-start)*.8)) for tf in ("15m","30m","1h","4h") for s in (2,4,8)}
    report=dict(results=out,execution="disabled",note="Validation Wilson screen heuristic, not independent confidence interval due to correlated waves. Reused history; proxy labels; no PnL.")
    Path("handoff-gate.json").write_text(json.dumps(report));print(json.dumps(report))
