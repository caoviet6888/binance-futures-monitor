import argparse,json,math,time
from pathlib import Path
from bisect import bisect_left,bisect_right
from collections import Counter
from bottom_states import label
from history import fetch,INTERVALS
from dynamic_bottom import samples,score
from control_transfer import transfer
from wave_multiscale_train import model
CLASSES=("false_bottom","accumulation","reversal")
def collect(symbol,end,days):
    start=end-days*86400000;out=[]
    for tf in ("15m","30m","1h","4h"):
        rows=sorted((r for r in fetch("usdm",symbol,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
        if len(rows)<200 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gaps")
        times=[int(r[6]) for r in rows]
        for scale in (2,4,8):
            f=transfer(rows,scale);seen=set()
            for r in sorted(samples(rows,scale),key=lambda r:r["t"]):
                if r["start"] in seen:continue
                seen.add(r["start"]);r["features"].update(f[r["t"]])
                r["state"]=label(r,rows[bisect_left(times,r["t"]):bisect_right(times,r["end"])])
                r.update(symbol=symbol,interval=tf,scale=scale);out.append(r)
    return out
def metrics(q,pred):
    cm={c:{d:0 for d in (*CLASSES,"abstain")} for c in CLASSES}
    for r,d in zip(q,pred):cm[r["state"]][d]+=1
    stats={}
    for c in CLASSES:
        tp=cm[c][c];n=sum(cm[c].values());m=sum(cm[a][c] for a in CLASSES)
        stats[c]=dict(precision=tp/m if m else 0,recall=tp/n if n else 0,f1=2*tp/(n+m) if n+m else 0,support=n,selected=m)
    return dict(confusion=cm,classes=stats,macro_f1=sum(x["f1"] for x in stats.values())/3)
def evaluate(rows,cuts):
    a,b=cuts;tr=[r for r in rows if r["end"]<a];va=[r for r in rows if r["start"]>=a and r["end"]<b];te=[r for r in rows if r["start"]>=b]
    counts=[dict(Counter(r["state"] for r in q)) for q in (tr,va,te)]
    if any(min(c.get(k,0) for k in CLASSES)<30 for c in counts):return dict(status="insufficient",counts=counts)
    keys=sorted(tr[0]["features"]);result={}
    for balanced in (False,True):
        models={};thresholds={}
        for c in CLASSES:
            fit=[dict(r,y=int(r["state"]==c)) for r in tr];val=[dict(r,y=int(r["state"]==c)) for r in va]
            if balanced:
                pos=[r for r in fit if r["y"]];neg=[r for r in fit if not r["y"]]
                n=max(len(pos),len(neg));fit=[pos[i%len(pos)] for i in range(n)]+[neg[i%len(neg)] for i in range(n)]
            m=model(fit,val,keys);models[c]=m
            opts=[]
            for i in range(5,96,5):
                t=i/100;selected=[r for r in val if score(m,r)>=t];tp=sum(r["y"] for r in selected);actual=sum(r["y"] for r in val)
                if len(selected)>=30:opts.append((2*tp/(len(selected)+actual),t))
            thresholds[c]=max(opts)[1] if opts else None
        def predict(r):
            p={c:score(models[c],r) for c in CLASSES}
            eligible=[c for c in CLASSES if thresholds[c] is not None and p[c]>=thresholds[c]]
            return max(eligible,key=lambda c:p[c]-thresholds[c]) if eligible else "abstain"
        result["balanced" if balanced else "unbalanced"]=dict(thresholds=thresholds,validation=metrics(va,[predict(r) for r in va]),holdout=metrics(te,[predict(r) for r in te]))
    return dict(status="research_only",counts=counts,**result)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol");p.add_argument("--end",type=int,required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--inputs",nargs="+");a=p.parse_args()
    if a.symbol:
        Path("balanced-samples.json").write_text(json.dumps(collect(a.symbol,a.end,a.days)))
    else:
        rows=[r for f in a.inputs for r in json.loads(Path(f).read_text())]
        start=a.end-a.days*86400000;cuts=[start+int((a.end-start)*x) for x in (.6,.8)]
        out={f"{tf}/{s}":evaluate([r for r in rows if r["interval"]==tf and r["scale"]==s],cuts) for tf in ("15m","30m","1h","4h") for s in (2,4,8)}
        report=dict(results=out,execution="disabled",note="Training-only class oversampling; scores not calibrated probabilities; thresholds selected by validation F1; reused historical data; proxy labels; no PnL.")
        Path("balanced-report.json").write_text(json.dumps(report));print(json.dumps(report))
