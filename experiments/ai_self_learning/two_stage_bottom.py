import argparse,json
from pathlib import Path
from dynamic_bottom import score
from wave_multiscale_train import model
from collections import Counter

def evaluate(rows,cuts):
    a,b,c=cuts
    fit=[r for r in rows if r["end"]<a]
    hard=[r for r in rows if r["start"]>=a and r["end"]<b]
    val=[r for r in rows if r["start"]>=b and r["end"]<c]
    test=[r for r in rows if r["start"]>=c]
    def binary(q):return [dict(r,y=int(r["state"]=="reversal")) for r in q]
    fit,hard,val,test=map(binary,(fit,hard,val,test))
    counts=[dict(Counter(r["y"] for r in q)) for q in (fit,hard,val,test)]
    if any(min(x.get(0,0),x.get(1,0))<30 for x in counts):return dict(status="insufficient",counts=counts)
    keys=sorted(fit[0]["features"])
    pos=[r for r in fit if r["y"]];neg=[r for r in fit if not r["y"]]
    n=max(len(pos),len(neg))
    first=model([pos[i%len(pos)] for i in range(n)]+[neg[i%len(neg)] for i in range(n)],hard,keys)
    # Stage-one threshold selected only on intermediate training period.
    opts=[]
    for i in range(5,96,5):
        t=i/100;q=[r for r in hard if score(first,r)>=t]
        recall=sum(r["y"] for r in q)/sum(r["y"] for r in hard)
        if recall>=.7 and sum(r["y"] for r in q)>=30 and sum(not r["y"] for r in q)>=30:opts.append(t)
    if not opts:return dict(status="abstain_stage1",counts=counts)
    t1=max(opts);q=[r for r in hard if score(first,r)>=t1]
    second=model(q,val,keys)
    def stats(q,threshold=None):
        selected=[r for r in q if score(first,r)>=t1 and (threshold is None or score(second,r)>=threshold)]
        tp=sum(r["y"] for r in selected);n=len(selected);actual=sum(r["y"] for r in q)
        return dict(selected=n,tp=tp,fp=n-tp,precision=tp/n if n else None,recall=tp/actual if actual else None,support=actual)
    base=stats(val);opts=[]
    for i in range(5,96,5):
        t=i/100;s=stats(val,t)
        if s["selected"]>=30 and s["recall"]>=.2 and s["precision"]>base["precision"]:opts.append((s["precision"],s["recall"],t))
    t2=max(opts)[2] if opts else None
    return dict(status="research_only" if t2 is not None else "abstain_stage2",counts=counts,stage1_threshold=t1,stage2_threshold=t2,hard_negatives=sum(not r["y"] for r in q),validation_stage1=base,validation_stage2=stats(val,t2) if t2 is not None else None,holdout_stage1=stats(test),holdout_stage2=stats(test,t2) if t2 is not None else None)

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--inputs",nargs="+",required=True);p.add_argument("--end",type=int,required=True);a=p.parse_args()
    rows=[r for f in a.inputs for r in json.loads(Path(f).read_text())]
    start=a.end-365*86400000;cuts=[start+int((a.end-start)*x) for x in (.4,.6,.8)]
    out={f"{tf}/{s}":evaluate([r for r in rows if r["interval"]==tf and r["scale"]==s],cuts) for tf in ("15m","30m","1h","4h") for s in (2,4,8)}
    report=dict(results=out,execution="disabled",note="40/20/20/20 chronological split; stage2 learns stage1 candidates including false positives; reused historical holdout; no PnL; scores not calibrated probabilities.")
    Path("two-stage-report.json").write_text(json.dumps(report));print(json.dumps(report))
